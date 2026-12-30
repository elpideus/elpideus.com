/**
 * Everything that is in the sky, for both builds.
 *
 * The two sites share no chrome, but there is one sky, and it would drift apart
 * within a week if it were written twice. So the scene is plain three.js objects
 * assembled here, and the builds differ only in what they ask for: the lean one
 * draws fewer points and develops its light in each shader instead of in a
 * pipeline afterwards.
 *
 * It is also where loading lives, because only the scene knows what it needs
 * before it may be seen: the map on the GPU, the noise baked, every program
 * linked. Nothing is drawn before that, since the first draw would wait for the
 * compiler with the main thread held.
 */

import { Group, Vector3, type PerspectiveCamera, type Scene, type WebGLRenderer } from "three";

import type { YourStar } from "@/lib/content/yourStars";
import { STARS } from "@/lib/graph/nodes";
import { StarDepth, StarId } from "@/lib/graph/types";

import { compile } from "./compile";
import { sceneFrame, sceneUniforms } from "./frame";
import { GUEST_FRAME, GUEST_POSITION, GUEST_RADIUS, guestLook, guestSeed } from "./guest";
import { clamp, damp, hashNoise, smootherstep } from "./math";
import { NoiseVolume } from "./noiseVolume";
import { Backdrop } from "./objects/Backdrop";
import { Companions } from "./objects/Companions";
import { FarStars, FIELD_DUST, FIELD_STARS, FieldStars } from "./objects/fieldStars";
import { Links } from "./objects/Links";
import { StarBody } from "./objects/StarBody";
import { Words } from "./shots";
import { SkyMap, type SkyResolution } from "./skyMap";
import { STAR_LOOKS } from "./starLooks";
import { placeOf } from "./world";

export interface CosmosSetting {
  /** Draw straight to the screen: every layer develops its own light. */
  readonly direct: boolean;
  readonly sky: SkyResolution;
  readonly farStars: number;
  /** Share of the field and dust to draw, 0 to 1. */
  readonly fieldShare: number;
  /** Edge of the baked noise volume, in texels. */
  readonly volume: number;
}

export interface LoadReport {
  readonly sky: (fraction: number) => void;
  readonly shaders: (fraction: number) => void;
}

export interface CosmosView {
  readonly camera: PerspectiveCamera;
  readonly hoveredStar: StarId | null;
  readonly hoveredBody: string | null;
  readonly from: StarId;
  readonly to: StarId;
  readonly flying: boolean;
  /** Brightness of the constellation's lines, 1 for normal. */
  readonly lines: number;
  /** Extra light in the sky, for the widest frames. */
  readonly skyLift: number;
  /** Size of the stars as marks on the map, 1 for normal. */
  readonly bold: number;
  /** The visitor's own star, when it is what the camera is on. */
  readonly guest: YourStar | null;
  /** How far the lens is stopped down on the stars, 0 to 1. Only a phone reads over them. */
  readonly stopped?: number;
  /** The part of the frame that is being read, while nothing moves. An upright phone has none. */
  readonly words?: Words | null;
}

/** A star shows its company once its disc is this large, as a share of the frame's height. */
const COMPANY_FROM = 0.0078;
/** Its projects have melted into it by the first, and stand clear by the second. */
const FAMILY_FAR = 0.0068;
const FAMILY_NEAR = 0.029;
/**
 * A neighbour that stands behind the words would shine through the dark they are on as a grey
 * blot, so it goes out: from here to there across the frame, where that dark sets in. Stars too
 * small to have a disc are part of the sky, and stay.
 */
const WORDS_FROM = 0.45;
const WORDS_BY = 0.53;
const DISC_FROM = 0.003;
const DISC_BY = 0.01;

const onFrame = new Vector3();

/** Seconds for a late sky to fade in, should the site have opened without it. */
const SKY_FADE = 0.02;

export class Cosmos extends Group {
  readonly farStars: FarStars;
  readonly companions: Companions;
  readonly links: Links;
  readonly stars = new Map<StarId, StarBody>();
  /** True once every program is linked and a frame may be drawn. */
  ready = false;

  private readonly map = new SkyMap();
  private readonly noise: NoiseVolume;
  private readonly backdrop: Backdrop;
  private readonly field: FieldStars;
  private readonly dust: FieldStars;
  private readonly guest: StarBody;
  private guestIs: YourStar | null = null;
  private skyIn = false;
  /** How far the neighbours behind the words have gone out, 0 to 1, and where those stand. */
  private hush = 0;
  private words = Words.Right;
  private run = 0;

  constructor(private readonly setting: CosmosSetting) {
    super();
    const { direct, fieldShare } = setting;
    this.noise = new NoiseVolume(setting.volume);
    this.backdrop = new Backdrop(this.map, direct);
    this.farStars = new FarStars(setting.farStars, direct);
    this.field = new FieldStars(FIELD_STARS, direct, fieldShare);
    this.dust = new FieldStars(FIELD_DUST, direct, fieldShare);
    this.links = new Links(direct);
    this.add(this.backdrop, this.farStars, this.field, this.links, this.dust);

    for (const node of STARS) {
      const primary = node.depth === StarDepth.Primary;
      const star = new StarBody({
        look: STAR_LOOKS[node.id],
        radius: node.radius,
        seed: hashNoise(node.position[2] * 0.37 + node.radius) * 6,
        pointPx: primary ? 1.9 : 1.6,
        haloPx: primary ? 34 : 22,
        direct,
      });
      this.stars.set(node.id, star);
      this.add(star);
    }
    this.companions = new Companions(this.stars, direct);
    this.add(this.companions);

    this.guest = new StarBody({
      look: STAR_LOOKS[StarId.Canopus],
      radius: GUEST_RADIUS,
      seed: 0,
      pointPx: 1.9,
      haloPx: 34,
      direct,
    });
    this.guest.position.copy(GUEST_POSITION);
    this.guest.frame.copy(GUEST_FRAME);
    this.guest.visible = false;
    this.add(this.guest);
  }

  /** Resolves once the scene may be shown. Safe to call again after `dispose`. */
  async load(
    renderer: WebGLRenderer,
    camera: PerspectiveCamera,
    scene: Scene,
    report: LoadReport,
  ): Promise<void> {
    this.run += 1;
    const run = this.run;
    const current = () => run === this.run;

    const sky = this.map.load(renderer, this.setting.sky, (part) => {
      if (current()) report.sky(part);
    });

    // One of each kind, in the order they are missed most: the rest share programs.
    const kinds = [this.backdrop, this.farStars, this.field, this.links, this.companions];
    const jobs = [this.noise.mesh, ...kinds, ...this.stars.values()].map((object) =>
      compile(renderer, object, camera, scene),
    );
    let done = 0;
    await Promise.all(
      jobs.map((job) =>
        job.then(() => {
          done += 1;
          if (current()) report.shaders((done / jobs.length) * 0.8);
        }),
      ),
    );
    if (!current()) return;

    await this.noise.bake(renderer);
    if (!current()) return;
    sceneUniforms.uVolume.value = this.noise.texture;
    report.shaders(1);
    this.ready = true;

    this.skyIn = await sky;
    if (current()) report.sky(1);
  }

  /** Disc radius of a star on screen, as a share of the frame's height. */
  private span(id: StarId, camera: PerspectiveCamera): number {
    const place = placeOf(id);
    const distance = Math.max(camera.position.distanceTo(place.position), 0.01);
    return (place.radius * sceneFrame.focal) / distance / sceneFrame.height;
  }

  /** How much of a star would shine through the words, 0 to 1. */
  private behindWords(id: StarId, camera: PerspectiveCamera): number {
    const { x, z } = onFrame.copy(placeOf(id).position).project(camera);
    if (z > 1) return 0;
    const across = 0.5 + (this.words === Words.Left ? -x : x) / 2;
    return smootherstep(WORDS_FROM, WORDS_BY, across) * smootherstep(DISC_FROM, DISC_BY, this.span(id, camera));
  }

  update(view: CosmosView): void {
    const { camera } = view;
    const { map, delta } = sceneFrame;
    const stopped = view.stopped ?? 0;

    this.backdrop.reveal(this.skyIn, SKY_FADE, delta);
    this.backdrop.update(map, view.skyLift);
    // From far out the field is a box of points around the camera, and looks it.
    this.field.update(camera, 1 - 0.8 * map);
    this.dust.update(camera, 1 - map);
    this.links.follow(view.from, view.to, view.flying);
    // Seen from a visitor's star, this map is nowhere to be found.
    const alone = view.guest !== null;
    this.links.lines = alone ? 0 : view.lines;
    this.welcome(view.guest, camera);

    const words = view.words === Words.Across ? null : (view.words ?? null);
    if (words) this.words = words;
    this.hush = damp(this.hush, words ? 1 : 0, 0.002, delta);

    for (const [id, star] of this.stars) {
      const place = placeOf(id);
      star.position.copy(place.position);
      star.frame.copy(place.frame);
      star.hovered = view.hoveredStar === id;
      star.stopped = stopped;

      if (place.parent) {
        star.frame.copy(place.parent.frame);
        const family = clamp(
          (this.span(place.parent.id, camera) - FAMILY_FAR) / (FAMILY_NEAR - FAMILY_FAR),
          0,
          1,
        );
        star.level = family;
      } else star.level = 1;
      if (this.hush > 0.001 && id !== view.to) star.level *= 1 - this.hush * this.behindWords(id, camera);
      star.visible = star.level > 0.01 && !alone;
      star.grown = damp(star.grown, map * view.bold, 0.002, delta);
      if (star.visible) star.update(camera);
    }

    this.companions.update(
      camera,
      (id) => !alone && this.span(id, camera) > COMPANY_FROM,
      view.hoveredBody,
      stopped,
    );
  }

  private welcome(star: YourStar | null, camera: PerspectiveCamera): void {
    this.guest.visible = star !== null;
    if (!star) return;
    if (star !== this.guestIs) {
      this.guestIs = star;
      this.guest.wear(guestLook(star), guestSeed(star));
    }
    this.guest.update(camera);
  }

  dispose(): void {
    this.run += 1;
    this.ready = false;
    this.skyIn = false;
    this.map.dispose();
    this.noise.dispose();
    this.backdrop.dispose();
    this.farStars.dispose();
    this.field.dispose();
    this.dust.dispose();
    this.links.dispose();
    this.companions.dispose();
    for (const star of this.stars.values()) star.dispose();
    this.guest.dispose();
  }
}
