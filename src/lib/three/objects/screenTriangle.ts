/**
 * One triangle that covers the frame.
 *
 * Cheaper than a quad for full screen passes, which shade the pixels along
 * their diagonal twice. Shared by every pass, so it is never disposed.
 */

import { BufferAttribute, BufferGeometry } from "three";

let geometry: BufferGeometry | null = null;

export function screenTriangle(): BufferGeometry {
  if (!geometry) {
    geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
  }
  return geometry;
}
