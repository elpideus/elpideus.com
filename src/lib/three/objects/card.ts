/** The unit square every camera facing body is drawn on. Shared, never disposed. */

import { PlaneGeometry } from "three";

let geometry: PlaneGeometry | null = null;

export function cardGeometry(): PlaneGeometry {
  geometry ??= new PlaneGeometry(2, 2);
  return geometry;
}
