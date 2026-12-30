/**
 * One star of the map, or one companion of one, ready to draw.
 *
 * All of them share a card, a shader and a program; what differs is the look
 * they are given and where they stand. The orientation work happens here: the
 * shader wants to know which part of the star each pixel shows, so the camera's
 * rotation is carried into the star's own turning frame once per frame.
 */

import {
  Color,
  LinearSRGBColorSpace,
  Matrix3,
  Matrix4,
  Mesh,
  Quaternion,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import type { PerspectiveCamera, PlaneGeometry, ShaderMaterial } from "three";

import { sceneFrame } from "../frame";
import { damp, hashNoise, lerp, smootherstep } from "../math";
import { MOST_PLUMES, writePlumes } from "../plumes";
import { STAR_FRAGMENT, STAR_VERTEX } from "../shaders/star";
import type { StarLook } from "../starLooks";
import { cardGeometry } from "./card";
import { Laying, layerMaterial } from "./materials";
import { DrawOrder } from "./order";

export interface StarSetting {
  readonly look: StarLook;
  readonly radius: number;
  readonly seed: number;
  /** Smallest disc in CSS pixels, which is what a distant star is drawn as. */
  readonly pointPx: number;
  /** Radius in CSS pixels of the glow around that point. */
  readonly haloPx: number;
  readonly direct: boolean;
}

/** How far the corona's card reaches, in star radii. */
const REACH = 2.9;
const REACH_DIRECT = 2.5;
/** Seconds a flare takes to die to a third. */
const FLARE_DECAY = 1.9;

/** How much larger a star's point is on the map than in passing. */
const MAP_GROWTH = 0.75;

/** Disc radius in CSS pixels from which the shader draws any surface at all. */
const SURFACE_FROM_PX = 3;

/** The light every star is metered to when the lens is stopped down on it. */
const METERED = 0.25;
/**
 * How much further its colour is carried then, as a power on top of the first: by how pale
 * it is, less a little. In the dark the film deepens every colour by itself, and what is
 * vivid already, like a red giant, would end as blood.
 */
const DEEPER = 1.9;
const HELD_BACK = 0.3;
/** How much of the difference between its surface and its hottest places goes. */
const HEAT_LOST = 0.72;
/** The share of its grain that is left. Under a line of text it is only noise. */
const CALMER = 0.62;
/** The corona is far fainter than the disc, and would be the first thing to be lost. */
const CORONA_KEPT = 2.4;
/** What is left of a small star on top of that: it is mostly glow, and shines through a letter. */
const SMALL_KEPT = 0.5;
/** Radii in CSS pixels at which a star counts as small, and as large. */
const SMALL_PX = 12;
const LARGE_PX = 48;

const RIGHT = new Vector3(1, 0, 0);
const UP = new Vector3(0, 1, 0);
const BACK = new Vector3(0, 0, 1);
const toView = new Quaternion();
const turn = new Quaternion();
const axis = new Vector3();
const eye = new Vector3();
const deep = new Color();
const hot = new Color();
const matrix = new Matrix4();

/**
 * The curve through a star's three colours, as the powers of e the shader raises:
 * `deep` at a heat of -1, `mid` at 0, `hot` at 1. Straight lines between them
 * would show a crease wherever the surface passes through the middle one.
 */
function bendThrough(cool: Color, mid: Color, warm: Color, slope: Vector3, bend: Vector3): void {
  const log = (value: number) => Math.log(Math.max(value, 0.002));
  const from = [log(cool.r), log(cool.g), log(cool.b)];
  const at = [log(mid.r), log(mid.g), log(mid.b)];
  const to = [log(warm.r), log(warm.g), log(warm.b)];
  slope.fromArray(from.map((value, i) => (to[i] - value) / 2));
  bend.fromArray(from.map((value, i) => (to[i] + value) / 2 - at[i]));
}

/** Its own colour, more so: a power leaves the strongest channel and takes from the others. */
function deepen(colour: Color, amount: number): Color {
  const most = Math.max(colour.r, colour.g, colour.b, 1e-6);
  const pale = Math.min(colour.r, colour.g, colour.b) / most;
  const power = (pale * DEEPER - HELD_BACK) * amount;
  const taken = (value: number) => value * Math.pow(Math.max(value, 1e-6) / most, power);
  return colour.setRGB(taken(colour.r), taken(colour.g), taken(colour.b), LinearSRGBColorSpace);
}

export class StarBody extends Mesh<PlaneGeometry, ShaderMaterial> {
  /** Orientation the star stands in, before its own tilt and spin. */
  readonly frame = new Quaternion();
  readonly radius: number;
  /** Set from outside: lights the star up under the pointer. */
  hovered = false;
  /** Set from outside: scales all of its light. */
  level = 1;
  /** Set from outside: 1 when the star is a mark on the map and should read as one. */
  grown = 0;
  /** Set from outside: how far the lens is stopped down on it, because words are passing over it. */
  stopped = 0;

  private look: StarLook;
  private readonly tilt = new Quaternion();
  private seed: number;
  private readonly pointPx: number;
  private readonly haloPx: number;
  private hover = 0;
  /** What of `stopped` the colours below have been worked out for, and the light that is left. */
  private stoppedTo = 0;
  private left = 1;
  private nextFlare: number;
  private flare = 0;

  constructor(setting: StarSetting) {
    super(
      cardGeometry(),
      layerMaterial({
        vertexShader: STAR_VERTEX,
        fragmentShader: STAR_FRAGMENT,
        laying: Laying.Cover,
        direct: setting.direct,
        uniforms: {
          uRadius: { value: setting.radius },
          uReach: { value: setting.direct ? REACH_DIRECT : REACH },
          uPointPx: { value: setting.pointPx },
          uHaloPx: { value: setting.haloPx },
          uMid: { value: new Color() },
          uHot: { value: new Color() },
          uSlope: { value: new Vector3() },
          uBend: { value: new Vector3() },
          uCoronaColor: { value: new Color() },
          uBody: { value: new Matrix3() },
          uAxis: { value: new Vector2(0, 1) },
          uOblate: { value: 0 },
          uPlumes: { value: Array.from({ length: MOST_PLUMES }, () => new Vector4()) },
          uWarmth: { value: new Float32Array(MOST_PLUMES) },
          uPlumeCount: { value: 0 },
          uSharpness: { value: 1 },
          uSpan: { value: 1 },
          uWhole: { value: new Vector2() },
          uRelief: { value: 0 },
          uDrift: { value: 0 },
          uGranules: { value: 1 },
          uGrain: { value: 0 },
          uClouds: { value: 1 },
          uHaze: { value: 0 },
          uChurn: { value: 0 },
          uPlage: { value: 0 },
          uLimb: { value: new Vector3() },
          uFloor: { value: 0 },
          uEven: { value: 0 },
          uSpill: { value: 0 },
          uFray: { value: 0 },
          uCorona: { value: 0 },
          uExtent: { value: 1 },
          uTwist: { value: 0 },
          uThreads: { value: 1 },
          uGlint: { value: 0 },
          uSeed: { value: setting.seed },
          uLevel: { value: 1 },
          uHover: { value: 0 },
          uFlare: { value: new Vector4(0, 0, 1, 0) },
        },
      }),
    );
    this.look = setting.look;
    this.radius = setting.radius;
    this.seed = setting.seed;
    this.pointPx = setting.pointPx;
    this.haloPx = setting.haloPx;
    this.wear(setting.look, setting.seed);
    this.nextFlare = 4 + setting.seed * 3;
    this.frustumCulled = false;
    this.renderOrder = DrawOrder.Bodies;
  }

  /** Dresses the star. One body stands in for every star a visitor may ask for. */
  wear(look: StarLook, seed: number): void {
    this.look = look;
    this.seed = seed;
    this.tilt
      .setFromAxisAngle(BACK, -look.tilt[1])
      .multiply(turn.setFromAxisAngle(RIGHT, look.tilt[0]));

    const { uniforms } = this.material;
    this.develop();
    uniforms.uOblate.value = look.oblate;
    uniforms.uSharpness.value = look.seam * look.plumes;
    uniforms.uSpan.value = 2 / Math.sqrt(look.plumes);
    // Measured: how undivided a patch of surface is on average, and how far that
    // strays, both follow the seam. Taken out, relief means the same on every star.
    uniforms.uWhole.value.set(0.02 + 0.33 * look.seam, 2.9 / look.seam);
    uniforms.uRelief.value = look.relief;
    uniforms.uDrift.value = look.drift;
    uniforms.uGranules.value = look.granules;
    // Weather a little larger than a cell, at a ratio that never falls into step.
    uniforms.uClouds.value = 0.0931 * Math.sqrt(look.plumes) + 0.137;
    uniforms.uHaze.value = look.haze;
    uniforms.uChurn.value = look.churn;
    uniforms.uPlage.value = look.plage;
    uniforms.uLimb.value.set(1 - look.limbTint, 1, 1 + look.limbTint).multiplyScalar(look.limb);
    uniforms.uFloor.value = look.floor;
    uniforms.uEven.value = look.even;
    uniforms.uSpill.value = look.spill;
    uniforms.uFray.value = look.fray;
    uniforms.uCorona.value = look.coronaGain;
    uniforms.uExtent.value = look.extent;
    uniforms.uTwist.value = look.twist;
    uniforms.uThreads.value = look.threads;
    uniforms.uGlint.value = look.glint;
    uniforms.uSeed.value = seed;
  }

  /**
   * Its colours, for how far the lens is stopped down. At full exposure they are its own.
   *
   * Less exposure instead of less picture. A disc that is white is only too bright for
   * the film, and a dark laid over it can turn it into nothing but grey. Exposed for less,
   * it shows the colour it has had all along. The light is taken away in stops, like a
   * lens does it, and from every star down to the same reading.
   */
  private develop(): void {
    const { look, stopped } = this;
    const { uniforms } = this.material;
    this.stoppedTo = stopped;
    const mid = uniforms.uMid.value.set(look.mid);
    // Its hottest places are nearly white, and would be the grey that is left.
    hot.set(look.hot).lerp(mid, HEAT_LOST * stopped);
    deepen(mid, stopped);
    deepen(hot, stopped);
    bendThrough(deepen(deep.set(look.deep), stopped), mid, hot, uniforms.uSlope.value, uniforms.uBend.value);
    mid.multiplyScalar(look.gain);
    uniforms.uHot.value.copy(hot).multiplyScalar(look.gain);
    deepen(uniforms.uCoronaColor.value.set(look.corona), stopped).multiplyScalar(lerp(1, CORONA_KEPT, stopped));
    uniforms.uGrain.value = look.grain * lerp(1, CALMER, stopped);
    const reading = mid.r * 0.2126 + mid.g * 0.7152 + mid.b * 0.0722;
    this.left = Math.pow(METERED / reading, stopped);
  }

  update(camera: PerspectiveCamera): void {
    const { time, delta } = sceneFrame;
    const { uniforms } = this.material;
    if (this.stopped !== this.stoppedTo) this.develop();

    this.hover = damp(this.hover, this.hovered ? 1 : 0, 0.0008, delta);
    uniforms.uHover.value = this.hover;
    uniforms.uLevel.value = this.level * this.left;
    uniforms.uPointPx.value = this.pointPx * (1 + this.grown * MAP_GROWTH);
    uniforms.uHaloPx.value = this.haloPx * (1 + this.grown * MAP_GROWTH);

    // Camera space to the star's own turning frame.
    toView.copy(this.frame).multiply(this.tilt);
    toView.multiply(turn.setFromAxisAngle(UP, this.seed + time * this.look.spin));
    toView.invert().multiply(camera.quaternion);
    uniforms.uBody.value.setFromMatrix4(matrix.makeRotationFromQuaternion(toView));

    // Too small to have a surface, a star has no use for its plumes.
    const away = this.position.distanceTo(camera.position);
    if (this.stopped > 0) {
      const small = 1 - smootherstep(SMALL_PX, LARGE_PX, (this.radius * sceneFrame.focal) / away);
      uniforms.uLevel.value *= lerp(1, SMALL_KEPT, this.stopped * small);
    }
    if (this.radius * sceneFrame.focal > SURFACE_FROM_PX * away) {
      const { plumes, seam, churn, spots } = this.look;
      uniforms.uPlumeCount.value = writePlumes(
        { count: plumes, seam, churn, spots, seed: this.seed },
        time,
        eye.copy(BACK).applyQuaternion(toView),
        uniforms.uPlumes.value,
        uniforms.uWarmth.value,
      );
    }

    axis.copy(UP).applyQuaternion(toView.invert());
    uniforms.uAxis.value.set(axis.x, axis.y);

    if (this.look.flares) this.burn(this.look.flares, time, delta);
  }

  /** Flares rise in a moment and die slowly, at places that are never announced. */
  private burn(every: number, time: number, delta: number): void {
    const flare = this.material.uniforms.uFlare.value as Vector4;
    if (time >= this.nextFlare) {
      const roll = hashNoise(this.seed + this.nextFlare);
      const across = (hashNoise(roll * 91.7) - 0.5) * 1.3;
      const up = (hashNoise(roll * 47.3) - 0.5) * 1.2;
      axis.set(across, up, 0.8).normalize().applyQuaternion(toView.invert());
      flare.set(axis.x, axis.y, axis.z, flare.w);
      this.flare = 0.7 + roll * 0.9;
      this.nextFlare = time + every * (0.45 + roll * 1.1);
    }
    this.flare *= Math.exp(-delta / FLARE_DECAY);
    flare.w = damp(flare.w, this.flare, 0.00001, delta);
  }

  dispose(): void {
    this.material.dispose();
  }
}
