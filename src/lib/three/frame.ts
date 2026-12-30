/**
 * What every layer of the scene reads on every frame.
 *
 * The rig is the only writer. Sky, field, stars, bodies and links all need the
 * same handful of numbers (the lens, where the sky is turned, how fast the
 * camera moves), so they live here once as shared uniform objects: a material
 * keeps a reference to the ones it uses and the rig updates each of them a
 * single time, instead of every layer copying them into its own material.
 *
 * Plain mutable objects, never React state: all of it changes on every frame.
 */

import { Matrix3, Vector2, Vector3, Vector4, type Texture } from "three";

export const sceneUniforms = {
  /** Seconds since the scene started. */
  uTime: { value: 0 },
  /** Size of the buffer the scene is drawn into, in its own pixels. */
  uBuffer: { value: new Vector2(1, 1) },
  /** Buffer pixels per CSS pixel, so sizes can be authored in CSS pixels. */
  uPixel: { value: 1 },
  /** Buffer pixels per unit of tangent: world size over depth times this is pixels. */
  uFocal: { value: 1 },
  /** The sky's own, wider lens: half tangents in x and y, then its axis. */
  uSkyLens: { value: new Vector4(1, 1, 0, 0) },
  /** Rotation from view space to the axes of the sky map. */
  uSkyRotation: { value: new Matrix3() },
  /** Camera translation during one exposure, in view space. Draws the streaks. */
  uMotion: { value: new Vector3() },
  /** Camera rotation during one exposure, in view space. */
  uSpin: { value: new Vector3() },
  /** Flight speed, 0 at rest to 1 at full warp. */
  uSpeed: { value: 0 },
  /** 0 on a star, 1 with the whole constellation in view. */
  uMap: { value: 0 },
  /** Master exposure. */
  uExposure: { value: 1 },
  /** Age of the light in the frame, 0 to 1. Older is a little warmer and softer. */
  uAge: { value: 0 },
  /** The baked noise volume shared by every surface. */
  uVolume: { value: null as Texture | null },
};

/** The same frame in the units the CPU side works in. */
export interface SceneFrame {
  time: number;
  delta: number;
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  /** CSS pixels per unit of tangent. */
  focal: number;
  /** 0 on a star, 1 on the map. */
  map: number;
}

export const sceneFrame: SceneFrame = {
  time: 0,
  delta: 0,
  width: 1,
  height: 1,
  focal: 1,
  map: 0,
};
