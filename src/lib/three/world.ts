/**
 * Where things stand, and where the camera stands to look at them.
 *
 * Every star keeps a frame: the orientation of a camera that has just arrived.
 * Its companions, its discs, its spin axis and, for Betelgeuse, its projects are
 * all placed in that frame rather than in the world, so a scene is composed once
 * and stays composed whichever direction it was reached from. The frame is only
 * ever turned while the star is a point too small to show it.
 */

import { Quaternion, Vector3 } from "three";

import { JOURNEY, STARS, getStar, satellitesOf } from "@/lib/graph/nodes";
import { StarDepth, StarId } from "@/lib/graph/types";

import { orientation } from "./orientation";

export interface Place {
  readonly id: StarId;
  readonly position: Vector3;
  readonly frame: Quaternion;
  /** How the frame lies before any arrival has turned it: facing the star before. */
  readonly home: Quaternion;
  readonly radius: number;
  readonly parent: Place | null;
  /** Offset from the parent, in the parent's frame. */
  readonly offset: Vector3;
  /** Direction the camera looks at this star in, in the parent's frame. */
  readonly approach: Vector3;
}

const DEG = Math.PI / 180;
/** Sirius has no star before it, so its frame is turned this far from the way out. */
const FIRST_TURN = 48 * DEG;
/**
 * A project is seen with its parent looming at the edge of the frame. This is
 * how far to the side the parent's centre sits, and how steep the view may get.
 */
const PARENT_ASIDE = 38 * DEG;
const PARENT_PITCH = 20 * DEG;

const UP = new Vector3(0, 1, 0);

/** Looks past the parent rather than away from it. */
function approachBeside(offset: Vector3): Vector3 {
  const inward = offset.clone().negate().normalize();
  const flat = Math.hypot(inward.x, inward.z);
  const pitch = Math.max(-PARENT_PITCH, Math.min(PARENT_PITCH, Math.atan2(inward.y, flat)));
  const heading = Math.atan2(inward.x, inward.z) - PARENT_ASIDE;
  return new Vector3(
    Math.sin(heading) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(heading) * Math.cos(pitch),
  );
}

const places = new Map<StarId, Place>();

function build(): void {
  for (const star of STARS) {
    if (star.depth !== StarDepth.Primary) continue;
    const at = JOURNEY.indexOf(star.id);
    const position = new Vector3(...star.position);
    const direction = new Vector3();
    if (at > 0) direction.copy(position).sub(new Vector3(...getStar(JOURNEY[at - 1]).position));
    else {
      direction
        .set(...getStar(JOURNEY[1]).position)
        .sub(position)
        .applyAxisAngle(UP, FIRST_TURN);
      direction.y = 0;
    }
    const home = orientation(direction.normalize(), new Quaternion());
    places.set(star.id, {
      id: star.id,
      position,
      frame: home.clone(),
      home,
      radius: star.radius,
      parent: null,
      offset: new Vector3(),
      approach: new Vector3(0, 0, -1),
    });
  }

  for (const star of STARS) {
    if (star.depth !== StarDepth.Satellite || !star.parent) continue;
    const parent = placeOf(star.parent);
    const offset = new Vector3(...star.position).sub(new Vector3(...getStar(star.parent).position));
    places.set(star.id, {
      id: star.id,
      position: new Vector3(),
      frame: new Quaternion(),
      home: new Quaternion(),
      radius: star.radius,
      parent,
      offset,
      approach: approachBeside(offset),
    });
  }
  for (const id of JOURNEY) settleSatellites(id);
}

export function placeOf(id: StarId): Place {
  const place = places.get(id);
  if (!place) throw new Error(`No place for star: ${id}`);
  return place;
}

export const allPlaces = (): Iterable<Place> => places.values();

/** The star the camera is nearest to, by its own measure: distance in radii. */
export function closestPlace(position: Vector3): Place {
  let best = placeOf(JOURNEY[0]);
  let least = Infinity;
  for (const place of places.values()) {
    const radii = place.position.distanceTo(position) / place.radius;
    if (radii >= least) continue;
    least = radii;
    best = place;
  }
  return best;
}

const scratch = new Vector3();

/** Carries a parent's satellites along after its frame has turned. */
function settleSatellites(id: StarId): void {
  const parent = placeOf(id);
  for (const satellite of satellitesOf(id)) {
    const place = placeOf(satellite.id);
    place.position.copy(place.offset).applyQuaternion(parent.frame).add(parent.position);
    orientation(scratch.copy(place.approach).applyQuaternion(parent.frame), place.frame);
  }
}

/**
 * Turns a star, and everything that belongs to it, to face an arriving camera.
 * For a project it is Betelgeuse that turns, by as much as brings the project's
 * own view round to where the camera is coming from.
 */
export function faceArrival(id: StarId, direction: Vector3): void {
  const place = placeOf(id);
  const root = place.parent ?? place;
  const { approach } = place;
  scratch.copy(direction).applyAxisAngle(UP, -Math.atan2(-approach.x, -approach.z));
  orientation(scratch, root.frame);
  settleSatellites(root.id);
}

/** Turns a star back to how it lies on the journey, for when it is cut to. */
export function faceHome(id: StarId): void {
  const place = placeOf(id);
  const root = place.parent ?? place;
  root.frame.copy(root.home);
  settleSatellites(root.id);
}

build();
