/**
 * The camera lens, with a shifted axis.
 *
 * A star belongs on the left of the frame, but turning the camera away from it
 * would stretch it into an egg and leave the flight heading somewhere beside
 * it. A view camera solves this by sliding the lens rather than turning it, and
 * so does this: the axis of the projection meets the frame wherever the star
 * should sit. The star stays perfectly round there, and when the camera flies
 * towards it the whole sky streams out of the star itself.
 *
 * The sky gets a second, wider lens on the same axis. It keeps the Milky Way
 * near its native resolution, fits far more of it in the frame, and makes it
 * turn slower than everything in front of it, which is what reads as distance.
 */

import type { PerspectiveCamera } from "three";

import { sceneFrame, sceneUniforms } from "./frame";

const NEAR = 0.02;
const FAR = 60000;

/** How much wider the sky's lens is than the camera's, as a ratio of tangents. */
const SKY_WIDENING = 1.72;

const RAD = Math.PI / 180;

/** Half height tangent of a vertical field of view in degrees. */
export function halfTangent(fov: number): number {
  return Math.tan((fov * RAD) / 2);
}

export interface LensSetting {
  /** Vertical field of view in degrees. */
  fov: number;
  /** Where the axis meets the frame, as fractions from the top left. */
  axisX: number;
  axisY: number;
  /** Extra widening of the sky alone, 1 for none. */
  skyZoom: number;
}

/** Writes the projection and every uniform derived from it. */
export function applyLens(
  camera: PerspectiveCamera,
  lens: LensSetting,
  width: number,
  height: number,
): void {
  const aspect = width / Math.max(height, 1);
  const tangent = halfTangent(lens.fov);
  const x = lens.axisX * 2 - 1;
  const y = 1 - lens.axisY * 2;

  camera.fov = lens.fov;
  camera.aspect = aspect;
  camera.near = NEAR;
  camera.far = FAR;
  camera.updateProjectionMatrix();

  const projection = camera.projectionMatrix.elements;
  projection[8] = -x;
  projection[9] = -y;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

  sceneFrame.width = width;
  sceneFrame.height = height;
  sceneFrame.focal = (height * 0.5) / tangent;

  const sky = tangent * SKY_WIDENING * lens.skyZoom;
  sceneUniforms.uSkyLens.value.set(sky * aspect, sky, x, y);
}

/** Tells the shaders how large the buffer they are drawing into is. */
export function applyBuffer(width: number, height: number): void {
  const scale = height / Math.max(sceneFrame.height, 1);
  sceneUniforms.uBuffer.value.set(width, height);
  sceneUniforms.uPixel.value = scale;
  sceneUniforms.uFocal.value = sceneFrame.focal * scale;
}
