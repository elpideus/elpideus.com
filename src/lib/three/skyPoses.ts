/**
 * Where in the real sky each scene looks.
 *
 * The backdrop is one photograph of the whole Milky Way, and every scene is a
 * framing of it chosen by eye: the bright band runs behind or beside the star,
 * and the side that carries text falls into the dark halo. The first scene gets
 * the galactic centre. Where composition allowed it the framing is also true:
 * Betelgeuse has Orion's stretch of the band behind it, Antares sits beside the
 * core, Proxima has the southern Milky Way and Canopus the Magellanic Clouds.
 *
 * A pose is a point on the map (fractions from the top left of the image) and
 * how far the camera is rolled around it, in degrees.
 */

import { Quaternion, Vector3 } from "three";

import { StarId } from "@/lib/graph/types";

interface SkyFraming {
  readonly u: number;
  readonly v: number;
  readonly roll: number;
}

const FRAMING: Partial<Record<StarId, SkyFraming>> = {
  [StarId.Sirius]: { u: 0.755, v: 0.6, roll: 48 },
  [StarId.Vega]: { u: 0.6, v: 0.3, roll: 30 },
  [StarId.Polaris]: { u: 0.42, v: 0.13, roll: 60 },
  [StarId.Betelgeuse]: { u: 0.3, v: 0.36, roll: 100 },
  [StarId.Rigel]: { u: 0.17, v: 0.66, roll: 130 },
  [StarId.Antares]: { u: 0.8, v: 0.53, roll: 10 },
  [StarId.Aldebaran]: { u: 0.33, v: 0.25, roll: 110 },
  [StarId.Proxima]: { u: 0.95, v: 0.9, roll: 60 },
  [StarId.Canopus]: { u: 0.24, v: 0.86, roll: 30 },
};

/** The map view: the whole band lying across the frame, core in the middle. */
const MAP_FRAMING: SkyFraming = { u: 0.77, v: 0.665, roll: -52 };

const RIGHT = new Vector3(1, 0, 0);
const UP = new Vector3(0, 1, 0);
const BACK = new Vector3(0, 0, 1);
const RAD = Math.PI / 180;

/** Rotation from view space to sky space for a framing. */
function orient({ u, v, roll }: SkyFraming, extraRoll = 0): Quaternion {
  const longitude = (u - 0.5) * Math.PI * 2;
  const latitude = (0.5 - v) * Math.PI;
  return new Quaternion()
    .setFromAxisAngle(UP, -longitude)
    .multiply(new Quaternion().setFromAxisAngle(RIGHT, latitude))
    .multiply(new Quaternion().setFromAxisAngle(BACK, (roll + extraRoll) * RAD));
}

/** The point of the map at a right ascension and declination, both in degrees. */
export function skyDirection(ra: number, dec: number): Vector3 {
  const longitude = -ra * RAD;
  const across = Math.cos(dec * RAD);
  return new Vector3(Math.sin(longitude) * across, Math.sin(dec * RAD), -Math.cos(longitude) * across);
}

/** Looks at that point, north up. The map's middle is the vernal equinox. */
export function orientToward(ra: number, dec: number, out: Quaternion): Quaternion {
  return out.copy(orient({ u: 0.5 - ra / 360, v: 0.5 - dec / 180, roll: 0 }));
}

/** A project is part of its parent's scene, seen from a step to the side. */
function satelliteFraming(parent: SkyFraming, index: number): SkyFraming {
  const turn = index * 2.4;
  return {
    u: parent.u + Math.cos(turn) * 0.035,
    v: parent.v + Math.sin(turn) * 0.05,
    roll: parent.roll + Math.sin(turn * 1.7) * 16,
  };
}

const cache = new Map<StarId, Quaternion>();

/** Sky orientation of a star's scene. `index` separates satellites. */
export function skyPose(id: StarId, parent: StarId | undefined, index: number): Quaternion {
  const cached = cache.get(id);
  if (cached) return cached;

  const own = FRAMING[id];
  const base = parent ? FRAMING[parent] : undefined;
  const framing = own ?? (base ? satelliteFraming(base, index) : MAP_FRAMING);
  const pose = orient(framing);
  cache.set(id, pose);
  return pose;
}

/** How far above the constellation the galactic core stands in the ending, in degrees. */
const FINALE_CORE_ABOVE = 25;

/**
 * Sky orientation of the widest frame of the ending: the map's, looking lower,
 * so the constellation lies under the core instead of across it.
 */
export function finaleSkyPose(portrait: boolean): Quaternion {
  return mapSkyPose(portrait).multiply(
    new Quaternion().setFromAxisAngle(RIGHT, -FINALE_CORE_ABOVE * RAD),
  );
}

/** Sky orientation of the map. A portrait frame stands the band upright. */
export function mapSkyPose(portrait: boolean): Quaternion {
  return orient(MAP_FRAMING, portrait ? 90 : 0);
}

/** Sky orientation behind the hole of the 404: the core, crossing its disc at a slant. */
export function lostSkyPose(): Quaternion {
  return orient({ u: 0.765, v: 0.635, roll: 2 });
}
