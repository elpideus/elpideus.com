/**
 * Where the camera stands for each scene, for a given frame.
 *
 * A scene is defined by how large its star looks, not by how far away the camera
 * is, so the distance is worked out from the lens and the size of the window.
 * The size is measured against the shorter side of what is really available: a
 * squarish window gets a slightly smaller star rather than one that runs into
 * the words.
 */

import { Quaternion, Vector3 } from "three";

import { JOURNEY } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";

import { halfTangent } from "./lens";
import { placeOf } from "./world";

export interface Station {
  readonly position: Vector3;
  readonly rotation: Quaternion;
  /** Distance from the camera to the star's centre. */
  distance: number;
}

export function createStation(): Station {
  return { position: new Vector3(), rotation: new Quaternion(), distance: 1 };
}

/** Disc radius as a share of the frame's working size. */
export interface Framing {
  readonly primary: number;
  readonly satellite: number;
  readonly overrides: Partial<Record<StarId, number>>;
}

const FORWARD = new Vector3(0, 0, -1);

/** Writes the camera pose that shows `id` at its proper size. */
export function stationOf(
  id: StarId,
  framing: Framing,
  unit: number,
  height: number,
  fov: number,
  out: Station,
): Station {
  const place = placeOf(id);
  const share = framing.overrides[id] ?? (place.parent ? framing.satellite : framing.primary);
  const focal = (height * 0.5) / halfTangent(fov);
  out.distance = (place.radius * focal) / Math.max(share * unit, 1);
  out.rotation.copy(place.frame);
  out.position
    .copy(FORWARD)
    .applyQuaternion(place.frame)
    .multiplyScalar(-out.distance)
    .add(place.position);
  return out;
}

export interface MapView {
  readonly position: Vector3;
  readonly rotation: Quaternion;
  readonly centre: Vector3;
}

export function createMapView(): MapView {
  return { position: new Vector3(), rotation: new Quaternion(), centre: new Vector3() };
}

/** How much of the half frame the constellation may fill. */
export interface Fill {
  readonly x: number;
  readonly y: number;
}

/** On the map, leaving room for labels. */
const MAP_FILL: Fill = { x: 0.78, y: 0.62 };
/** Leaned back from straight overhead, so the constellation has depth. */
const MAP_LEAN = (24 * Math.PI) / 180;
const PORTRAIT_LEAN = MAP_LEAN * 0.6;

/** Looking straight down with the journey running to the right. */
const OVERHEAD_LANDSCAPE = new Quaternion(-0.5, 0.5, 0.5, 0.5);
/** Looking straight down with the journey running up the frame. */
const OVERHEAD_PORTRAIT = new Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);

const RIGHT = new Vector3(1, 0, 0);
const local = new Vector3();
const inverse = new Quaternion();
const lean = new Quaternion();

/**
 * The pose from which every section star fits in the frame.
 *
 * The camera looks down on the journey. A landscape frame reads it left to
 * right, a portrait one from the bottom up.
 */
export function mapViewOf(aspect: number, fov: number, out: MapView, fill = MAP_FILL): MapView {
  const landscape = aspect >= 1;
  out.rotation
    .copy(landscape ? OVERHEAD_LANDSCAPE : OVERHEAD_PORTRAIT)
    .multiply(lean.setFromAxisAngle(RIGHT, landscape ? MAP_LEAN : PORTRAIT_LEAN));

  inverse.copy(out.rotation).invert();
  let left = Infinity;
  let right = -Infinity;
  let top = -Infinity;
  let bottom = Infinity;
  let depth = 0;
  for (const id of JOURNEY) {
    local.copy(placeOf(id).position).applyQuaternion(inverse);
    left = Math.min(left, local.x);
    right = Math.max(right, local.x);
    bottom = Math.min(bottom, local.y);
    top = Math.max(top, local.y);
    depth += local.z / JOURNEY.length;
  }
  const middleX = (left + right) / 2;
  const middleY = (top + bottom) / 2;

  const tangent = halfTangent(fov);
  let distance = 0;
  for (const id of JOURNEY) {
    local.copy(placeOf(id).position).applyQuaternion(inverse);
    const ahead = local.z - depth;
    distance = Math.max(
      distance,
      Math.abs(local.x - middleX) / (tangent * aspect * fill.x) + ahead,
      Math.abs(local.y - middleY) / (tangent * fill.y) + ahead,
    );
  }

  out.centre.set(middleX, middleY, depth).applyQuaternion(out.rotation);
  out.position.set(0, 0, distance).applyQuaternion(out.rotation).add(out.centre);
  return out;
}
