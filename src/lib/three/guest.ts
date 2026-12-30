/**
 * Where a visitor's star stands, what it looks like, and the sky behind it.
 *
 * It is not a place on the map, so it is put far outside it, where nothing of
 * the map is in the way. The sky is the honest part: the camera looks at the
 * star's own right ascension and declination, so the Milky Way beside it is the
 * one that is really there. Only the roll of the camera is chosen, to keep the
 * band on the side that carries no words.
 */

import { Quaternion, Vector3 } from "three";

import type { YourStar } from "@/lib/content/yourStars";
import { StarId } from "@/lib/graph/types";

import { halfTangent } from "./lens";
import { orientToward, skyDirection } from "./skyPoses";
import { COMPANION_LOOKS, STAR_LOOKS, type StarLook } from "./starLooks";
import type { Station } from "./stations";
import { OrbitalLook } from "@/lib/content/orbitals";

export const GUEST_POSITION = new Vector3(0, 0, 24000);
export const GUEST_FRAME = new Quaternion();
export const GUEST_RADIUS = 1;

type ClassKey = `${YourStar["spectralClass"]}`;

interface GuestKind {
  readonly look: StarLook;
  /** Disc radius against the frame's working size. Small stars look small. */
  readonly share: number;
}

const SUN_LIKE = COMPANION_LOOKS[OrbitalLook.SunLike] ?? STAR_LOOKS[StarId.Canopus];

/** Each class wears the look of the star of the map that is most like it. */
const KINDS: Record<ClassKey, GuestKind> = {
  B: { look: STAR_LOOKS[StarId.Rigel], share: 0.27 },
  A: { look: STAR_LOOKS[StarId.Sirius], share: 0.27 },
  F: { look: STAR_LOOKS[StarId.Canopus], share: 0.265 },
  G: { look: { ...SUN_LIKE, coronaGain: 0.8 }, share: 0.26 },
  // Dwarfs, not giants: the colour of Aldebaran on a much calmer, finer surface.
  K: { look: { ...STAR_LOOKS[StarId.Aldebaran], relief: 0.4, granules: 2.6, fray: 0 }, share: 0.25 },
  M: { look: STAR_LOOKS[StarId.Proxima], share: 0.2 },
};

export const guestLook = (star: YourStar): StarLook => KINDS[star.spectralClass].look;

/** A number that is always the same for the same star, for its surface. */
export const guestSeed = (star: YourStar): number => ((star.ra * 7.31 + star.dec * 3.17) % 6) + 6;

export function guestStation(
  star: YourStar,
  unit: number,
  height: number,
  fov: number,
  out: Station,
): Station {
  const focal = (height * 0.5) / halfTangent(fov);
  out.distance = (GUEST_RADIUS * focal) / Math.max(KINDS[star.spectralClass].share * unit, 1);
  out.rotation.copy(GUEST_FRAME);
  out.position.copy(GUEST_POSITION);
  out.position.z += out.distance;
  return out;
}

/** How far off and how far round the camera starts when it turns to the star. */
const APPROACH_FROM = 170;
const APPROACH_TURN = 0.5;
const UP = new Vector3(0, 1, 0);
const back = new Vector3();

/** Where the approach to a star begins: far off, looking slightly past it. */
export function guestApproach(position: Vector3, rotation: Quaternion): void {
  rotation.setFromAxisAngle(UP, APPROACH_TURN);
  back.set(0, 0, APPROACH_FROM).applyAxisAngle(UP, APPROACH_TURN * 0.6);
  position.copy(GUEST_POSITION).add(back);
}

/** North pole of the galaxy: the Milky Way lies a quarter turn from it. */
const GALACTIC_POLE = skyDirection(192.86, 27.13);
const BACK = new Vector3(0, 0, 1);
const towards = new Vector3();
const roll = new Quaternion();

/**
 * How the sky is turned behind a star. `bandAt` is the direction on screen, in
 * radians from the right, in which the Milky Way should lie from it.
 */
export function guestSky(star: YourStar, bandAt: number, out: Quaternion): Quaternion {
  orientToward(star.ra, star.dec, out);
  const direction = skyDirection(star.ra, star.dec);
  const height = GALACTIC_POLE.dot(direction);
  towards
    .copy(GALACTIC_POLE)
    .addScaledVector(direction, -height)
    .multiplyScalar(height > 0 ? -1 : 1)
    .applyQuaternion(roll.copy(out).invert());
  return out.multiply(roll.setFromAxisAngle(BACK, Math.atan2(towards.y, towards.x) - bandAt));
}
