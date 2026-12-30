/**
 * Where gas wells up on a star.
 *
 * The large convection cells are not a texture. Each is a plume with a place on
 * the sphere, a strength and a life: it rises, pushes its neighbours aside, and
 * is taken over by them as it dies. The shader divides the surface between them,
 * so the cells have real borders that move, are as soft as asked for, and can
 * never line up with the axes of anything. A noise volume can do none of that at
 * this size: with two of its lattice cells across a disc, the lattice is what
 * one sees.
 *
 * Every plume is a function of time alone, so a star looks the same however the
 * clock came to where it is, and a stopped clock stops it.
 */

import { Vector3, type Vector4 } from "three";

import { hashNoise, smootherstep } from "./math";

/** Size of the arrays in the shader. */
export const MOST_PLUMES = 32;

export interface PlumeHabit {
  /** How many there are over the whole sphere. */
  readonly count: number;
  /** How sudden the border between two of them is. */
  readonly seam: number;
  /** Lives per second. */
  readonly churn: number;
  /** Share of them held down by a magnetic field: these are the star's spots. */
  readonly spots: number;
  readonly seed: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** How far a plume may be born from its place in the pattern, in cell radii. */
const SCATTER = 0.85;
/** Warmth of a plume that is a spot: far outside what any other can have. */
const SPOT = -4;
/** Share of a life spent rising, and then dying. */
const RISE = 0.34;
/** Below this strength a plume has no part of the surface left, and is not sent. */
const GONE = 0.0005;
/** Plumes this far behind the edge, as a cosine, no longer reach the visible side. */
const HIDDEN = -0.5;
const HIDDEN_BY = -0.22;

const place = new Vector3();

/**
 * Writes the plumes that matter as seen from `eye`, a unit vector in the star's
 * own frame, and returns how many there are. `out` gets the direction times the
 * seam's sharpness and the log of the weight, so that one dot product in the
 * shader is a plume's whole say; `warmth` gets how hot each runs, -1 to 1, or far
 * below that for a spot.
 */
export function writePlumes(
  habit: PlumeHabit,
  time: number,
  eye: Vector3,
  out: readonly Vector4[],
  warmth: Float32Array,
): number {
  const { count, seam, churn, spots, seed } = habit;
  const sharpness = seam * count;
  const reach = 2 / Math.sqrt(count);
  let used = 0;

  for (let i = 0; i < count; i += 1) {
    const age = time * churn * (0.75 + 0.5 * hashNoise(i * 3.1 + seed)) + hashNoise(i * 1.7 + seed * 2.3);
    const born = Math.floor(age);
    const life = age - born;
    const alive = smootherstep(0, RISE, life) * (1 - smootherstep(1 - RISE, 1, life));
    if (alive < GONE) continue;

    const key = i * 7.13 + born * 1.91 + seed * 5.7;
    const height = 1 - (2 * (i + 0.5)) / count;
    const around = i * GOLDEN_ANGLE + seed;
    const flat = Math.sqrt(1 - height * height);
    place.set(
      Math.cos(around) * flat + (hashNoise(key) - 0.5) * 2 * SCATTER * reach,
      height + (hashNoise(key + 11.3) - 0.5) * 2 * SCATTER * reach,
      Math.sin(around) * flat + (hashNoise(key + 23.9) - 0.5) * 2 * SCATTER * reach,
    );
    place.normalize();

    const seen = smootherstep(HIDDEN, HIDDEN_BY, place.dot(eye));
    if (seen < GONE) continue;

    // Some are born to be large. The log is what makes weights a head start.
    const size = (hashNoise(key + 37.7) - 0.35) * 1.6 * seam;
    out[used].set(
      place.x * sharpness,
      place.y * sharpness,
      place.z * sharpness,
      size + 0.6 * seam * Math.log(alive * seen) - sharpness,
    );
    const held = hashNoise(key + 67.3) < spots;
    warmth[used] = held ? SPOT * alive : hashNoise(key + 51.1) * 1.4 - 0.9 + 0.5 * alive;
    used += 1;
  }
  return used;
}
