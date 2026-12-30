/** Turning directions into camera orientations, without allocating. */

import { Matrix4, Quaternion, Vector3 } from "three";

const ORIGIN = new Vector3();
const UP = new Vector3(0, 1, 0);
const basis = new Matrix4();

/** Orientation of a camera looking along `direction`, level unless told otherwise. */
export function orientation(direction: Vector3, out: Quaternion, up: Vector3 = UP): Quaternion {
  basis.lookAt(ORIGIN, direction, up);
  return out.setFromRotationMatrix(basis);
}
