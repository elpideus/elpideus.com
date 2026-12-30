/**
 * Publishes where everything is on screen, once the camera is final.
 *
 * The interface hangs its labels, rings and captions on these, so they are
 * worked out with exactly the arithmetic the shaders use: same lens, same
 * minimum size, same frame.
 */

import { Vector3, type PerspectiveCamera } from "three";

import { STARS } from "@/lib/graph/nodes";
import { StarDepth } from "@/lib/graph/types";
import { flushAnchors, writeAnchor } from "@/lib/state/anchors";
import { flushGuestStar, guestStar } from "@/lib/state/guestStar";

import type { Cosmos } from "./cosmos";
import { sceneFrame } from "./frame";
import { GUEST_POSITION, GUEST_RADIUS } from "./guest";
import { DebrisDisc } from "./objects/DebrisDisc";
import { placeOf } from "./world";

/** How far outside the frame an anchor still counts as visible, in pixels. */
const MARGIN = 400;
/** Smallest radius an anchor reports: the size of a star that is only a point. */
const POINT_PRIMARY = 3;
const POINT_SMALL = 2;
/** Where on a ring its label goes: this share of its outer radius, at this angle. */
const RING_SHARE = 0.74;
const RING_ANGLE = Math.PI * 1.02;

const at = new Vector3();
/** What the last projection came to: pixels, and whether it is in the frame. */
const seen = { x: 0, y: 0, size: 0, distance: 0, side: 0, inside: false };

function project(
  position: Vector3,
  radius: number,
  smallest: number,
  camera: PerspectiveCamera,
): void {
  const { width, height, focal } = sceneFrame;
  const distance = position.distanceTo(camera.position);
  at.copy(position).applyMatrix4(camera.matrixWorldInverse);
  const depth = -at.z;
  seen.side = distance > 0 ? at.x / distance : 0;
  at.applyMatrix4(camera.projectionMatrix);
  const x = (at.x * 0.5 + 0.5) * width;
  const y = (0.5 - at.y * 0.5) * height;
  seen.x = x;
  seen.y = y;
  seen.size = depth > 0 ? Math.max((radius * focal) / depth, smallest) : smallest;
  // A star may be framed so that its middle is well outside and its edge is the picture.
  const margin = MARGIN + seen.size;
  const inside = x > -margin && x < width + margin && y > -margin && y < height + margin;
  seen.distance = distance;
  seen.inside = depth > 0 && inside;
}

function publish(
  id: string,
  position: Vector3,
  radius: number,
  smallest: number,
  shown: boolean,
  camera: PerspectiveCamera,
): void {
  project(position, radius, smallest, camera);
  writeAnchor(id, seen.x, seen.y, shown && seen.inside, seen.distance, seen.size, seen.side);
}

/** The visitor's own star. `arrival` is how far the camera has come to it. */
export function publishGuest(camera: PerspectiveCamera, shown: boolean, arrival: number): void {
  if (!shown && !guestStar.visible) return;
  project(GUEST_POSITION, GUEST_RADIUS, POINT_PRIMARY, camera);
  guestStar.visible = shown;
  guestStar.x = seen.x;
  guestStar.y = seen.y;
  guestStar.radius = seen.size;
  guestStar.arrival = arrival;
  flushGuestStar();
}

const ring = new Vector3();

export function publishAnchors(cosmos: Cosmos, camera: PerspectiveCamera): void {
  for (const star of STARS) {
    const place = placeOf(star.id);
    const body = cosmos.stars.get(star.id);
    const smallest = star.depth === StarDepth.Primary ? POINT_PRIMARY : POINT_SMALL;
    publish(star.id, place.position, place.radius, smallest, body?.visible ?? true, camera);
  }

  for (const { data, body } of cosmos.companions.bodies) {
    if (body instanceof DebrisDisc) {
      const reach = body.radius * RING_SHARE;
      ring
        .set(Math.cos(RING_ANGLE) * reach, 0, Math.sin(RING_ANGLE) * reach)
        .applyQuaternion(body.quaternion)
        .add(body.position);
      publish(data.id, ring, 0, POINT_SMALL, body.visible, camera);
    } else {
      publish(data.id, body.position, body.radius, POINT_SMALL, body.visible, camera);
    }
  }
  flushAnchors();
}
