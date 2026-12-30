/**
 * The real company the stars keep: companion stars, planets, one debris disc.
 *
 * `orbitals.ts` describes them for the old map, in its units and for its
 * camera. What is kept from it is the truth (who orbits whom, how far out
 * compared with its siblings, what it looks like) and the staging is redone
 * here: orbits stand nearly on end, because a star sits on the left of the frame
 * and there is room above and below it but not beside it, and they turn slowly
 * enough that a companion is a presence rather than a moving part.
 *
 * Only the star being visited has its company switched on. From anywhere else
 * they would be smaller than the star's own glow.
 */

import { Color, Group, Quaternion, Vector3, type PerspectiveCamera } from "three";

import { ORBITALS, OrbitalLook, type OrbitalBody } from "@/lib/content/orbitals";
import { StarId } from "@/lib/graph/types";

import { sceneFrame } from "../frame";
import { hashNoise } from "../math";
import { COMPANION_LOOKS, STAR_LOOKS } from "../starLooks";
import { placeOf } from "../world";
import { DebrisDisc } from "./DebrisDisc";
import { PlanetBody } from "./PlanetBody";
import { StarBody } from "./StarBody";

type Body = StarBody | PlanetBody | DebrisDisc;

/** Orbit radius in star radii: `ORBIT_BASE` plus the authored radius times this. */
const ORBIT_BASE = 1.16;
const ORBIT_SHARE = 0.19;
/** A pair orbits its own centre this close, in radii of the star it belongs to. */
const PAIR_SHARE = 0.14;
const PACE = 0.075;
/** Authored radii are for a map a third of this scale. */
const STAR_SCALE = 0.36;
const DWARF_SCALE = 0.16;
const PLANET_SCALE = 0.42;

/** Orbit planes stand this steep across the frame, and are opened by this much. */
const NODE = 1.05;
const OPENING = 0.3;

/** Vega's ring, in star radii, and how it is held in the frame. */
const RING_INNER = 1.42;
const RING_OUTER = 3.1;
const RING_NODE = 0.98;
const RING_OPENING = 0.3;

/** What the staging of one companion does differently from its siblings. */
interface Staging {
  /** Where on its orbit it is found. */
  readonly phase?: number;
  /** How steep its orbit stands across the frame, in place of `NODE`. */
  readonly node?: number;
  /** Orbit radius and body radius, in radii of its star. */
  readonly orbit?: number;
  readonly size?: number;
}

/**
 * A quarter turn behind its star the camera sees most of a planet's lit side, in
 * front of it only a black disc. Polaris B stands low and to the right, the one
 * place in that frame where nothing is written, and at its pace stays there. The
 * partners of the blue stars have their true share of the star's size: Spica is
 * two stars, and should look it.
 */
const STAGING: Readonly<Record<string, Staging>> = {
  "aldebaran-b": { phase: 5.6 },
  "proxima-b": { phase: 3.5 },
  "proxima-c": { phase: 5.5 },
  "proxima-d": { phase: 4.3 },
  "polaris-b": { phase: 0.12, node: -0.94, orbit: 1.6 },
  "alnitak-b": { phase: 0.5, orbit: 1.6, size: 0.33 },
  "mintaka-c": { phase: 3.9, orbit: 1.75, size: 0.22 },
  "spica-b": { phase: 0.2, orbit: 1.62, size: 0.46 },
};

const SURFACE: Partial<Record<OrbitalLook, { bands: number; rough: number; air: number }>> = {
  [OrbitalLook.GasGiant]: { bands: 1, rough: 0.1, air: 0.35 },
  [OrbitalLook.IceGiant]: { bands: 0.55, rough: 0.05, air: 0.6 },
  [OrbitalLook.Rocky]: { bands: 0, rough: 1, air: 0.12 },
};

interface Companion {
  readonly data: OrbitalBody;
  readonly body: Body;
  readonly plane: Quaternion;
  readonly orbit: number;
  readonly carrier: Companion | null;
}

/** Tilts a flat ring (its normal along y) so it stands in the frame. */
function standing(node: number, opening: number, out = new Quaternion()): Quaternion {
  return out
    .setFromAxisAngle(new Vector3(0, 0, 1), node)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), opening));
}

function createBody(data: OrbitalBody, around: StarBody, seed: number, direct: boolean): Body {
  const star = placeOf(data.star);

  if (data.look === OrbitalLook.DebrisDisc) {
    return new DebrisDisc({
      cool: data.color,
      warm: data.accent ?? data.color,
      star: around,
      inner: star.radius * RING_INNER,
      outer: star.radius * RING_OUTER,
      direct,
    });
  }

  const look = COMPANION_LOOKS[data.look];
  if (look) {
    const dwarf = data.look === OrbitalLook.WhiteDwarf;
    const size = STAGING[data.id]?.size;
    return new StarBody({
      look,
      radius: size
        ? size * star.radius
        : data.radius * (dwarf ? DWARF_SCALE : STAR_SCALE) * Math.max(star.radius, 0.5),
      seed,
      pointPx: 1.5,
      haloPx: 22,
      direct,
    });
  }

  const surface = SURFACE[data.look] ?? { bands: 0, rough: 1, air: 0.1 };
  const sun = STAR_LOOKS[data.star];
  return new PlanetBody({
    base: data.color,
    accent: data.accent ?? data.color,
    sun: new Color(sun.mid).lerp(new Color(sun.hot), 0.6).multiplyScalar(1.7),
    radius: data.radius * PLANET_SCALE * Math.max(star.radius, 0.6),
    seed,
    ...surface,
    direct,
  });
}

const offset = new Vector3();

export class Companions extends Group {
  private readonly all: Companion[] = [];

  constructor(stars: ReadonlyMap<StarId, StarBody>, direct: boolean) {
    super();
    ORBITALS.forEach((data, i) => {
      const around = stars.get(data.star);
      if (!around) return;
      const carrier = this.all.find((entry) => entry.data.id === data.parentBody) ?? null;
      const star = placeOf(data.star);
      const lean = data.tilt * 0.35;
      const disc = data.look === OrbitalLook.DebrisDisc;
      const staging = STAGING[data.id];
      const body = createBody(data, around, hashNoise(i + 3.3) * 6, direct);
      this.all.push({
        data,
        body,
        plane: disc
          ? standing(RING_NODE, RING_OPENING)
          : standing(staging?.node ?? NODE + lean, OPENING + Math.abs(lean) * 0.4),
        orbit: carrier
          ? data.orbitRadius * PAIR_SHARE * star.radius
          : disc
            ? 0
            : (staging?.orbit ?? ORBIT_BASE + data.orbitRadius * ORBIT_SHARE) * star.radius,
        carrier,
      });
      this.add(body);
    });
  }

  /** Bodies with an anchor and a tooltip, whether or not they are in view. */
  get bodies(): readonly { readonly data: OrbitalBody; readonly body: Body }[] {
    return this.all;
  }

  /** `stopped` is how far the lens is stopped down. A planet is dark enough as it is. */
  update(
    camera: PerspectiveCamera,
    isNear: (id: StarId) => boolean,
    hovered: string | null,
    stopped: number,
  ): void {
    for (const { data, body, plane, orbit, carrier } of this.all) {
      body.visible = isNear(data.star);
      if (!body.visible) continue;

      const star = placeOf(data.star);
      const centre = carrier ? carrier.body.position : star.position;
      const angle = (STAGING[data.id]?.phase ?? data.phase) + sceneFrame.time * data.speed * PACE;
      offset
        .set(Math.cos(angle) * orbit, 0, Math.sin(angle) * orbit)
        .applyQuaternion(plane)
        .applyQuaternion(star.frame);
      body.position.copy(centre).add(offset);
      body.hovered = hovered === data.id;

      if (body instanceof PlanetBody) {
        body.frame.copy(star.frame);
        body.update(camera, star.position);
      } else if (body instanceof DebrisDisc) {
        body.quaternion.copy(star.frame).multiply(plane);
        body.stopped = stopped;
        body.update(camera);
      } else {
        body.frame.copy(star.frame);
        body.stopped = stopped;
        body.update(camera);
      }
    }
  }

  dispose(): void {
    for (const { body } of this.all) body.dispose();
  }
}
