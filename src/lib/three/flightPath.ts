/**
 * The shape of one flight.
 *
 * A flight crosses a scale of about a hundred to one: it leaves a star that
 * fills a third of the frame, crosses hundreds of its radii, and ends in front
 * of another one. Moving evenly along that line would show nothing for most of
 * it and then slam into the star. So speed follows distance: the camera covers
 * the same share of what is left in every instant, which makes a star grow
 * steadily from a point into a place. Going away from a star is the same thing
 * run backwards, and the two halves meet in the middle at full speed.
 *
 * Three beats come out of it: align (the camera turns to face where it is going
 * and starts to drift), warp (the middle), brake (the swell). The path itself is
 * one cubic curve, steered clear of the star it leaves and straight on arrival.
 *
 * Sampled by time on desktop and by scroll position on a phone, so it holds no
 * clock and can be run in either direction.
 */

import { Quaternion, Vector3 } from "three";

import { clamp, lerp, smootherstep } from "./math";
import { orientation } from "./orientation";
import { allPlaces } from "./world";

/** Angle to keep between the departing camera and the star it leaves. */
const CLEARANCE = (34 * Math.PI) / 180;
/** Length of the curve's handles, as a share of the distance. */
const HANDLE = 0.32;
/** The camera has turned to face its destination by this share of the flight. */
const ALIGNED_AT = 0.44;
/** Radii to stay away from everything along the way, the destination included. */
const KEEP_OUT = 1.75;
/** World units within which something counts as being beside the camera. */
const NEARBY = 30;
/** How finely a planned curve is checked against that. */
const PROBES = 40;
/** Bends to try, in sizes of the thing in the way, and directions round the path. */
const BENDS = [0.7, 1.3, 2, 2.8, 3.8] as const;
const DIRECTIONS = 10;
/** A flight no longer than this many times the scale it starts at is a hop. */
const HOP = 9;
/** Behind this the way ahead is so far round that a turn needs a horizon to keep. */
const FAR_ROUND = -0.5;
/** How far past its mark the camera drifts before it settles, in log distance. */
const OVERSHOOT = 0.045;

/** Accelerates late, brakes long: the feel of something heavy being moved well. */
export function travelEase(t: number): number {
  const x = clamp(t, 0, 1);
  const rise = Math.pow(x, 2.25);
  return rise / (rise + Math.pow(1 - x, 2.75));
}

const sigmoid = (u: number) => 1 / (1 + Math.exp(-u));

export interface FlightPlan {
  readonly fromPosition: Vector3;
  readonly fromRotation: Quaternion;
  readonly toPosition: Vector3;
  readonly toRotation: Quaternion;
  /** Star the camera must not brush against on the way out, if it is beside one. */
  readonly leaving: Vector3 | null;
  /** Star to hold in place on arrival. Null when the end is a view, not a star. */
  readonly target: Vector3 | null;
  /** Scale of the scene at each end: roughly the distance to the star there. */
  readonly fromScale: number;
  readonly toScale: number;
}

const heading = new Vector3();
const toStar = new Vector3();
const axis = new Vector3();
const forward = new Vector3();
const facing = new Quaternion();
const probe = new Vector3();
const away = new Vector3();
const start = new Vector3();
const end = new Vector3();
const sideways = new Vector3();
const chosen = new Vector3();
const arriving = new Quaternion();
const bend = new Quaternion();
const LEVEL = new Quaternion();
const FORWARD = new Vector3(0, 0, -1);

/**
 * Turns from one orientation to another without ever changing its mind about
 * which way round. The library's version takes the shorter way on every call,
 * so a destination that wanders across the point directly behind the camera
 * would throw the view to the other side within a single frame.
 */
function turnBetween(from: Quaternion, to: Quaternion, t: number, out: Quaternion): Quaternion {
  const cos = clamp(from.dot(to), -1, 1);
  const angle = Math.acos(cos);
  const sin = Math.sin(angle);
  if (sin < 1e-4) return out.copy(t < 0.5 ? from : to);
  const a = Math.sin((1 - t) * angle) / sin;
  const b = Math.sin(t * angle) / sin;
  return out.set(
    from.x * a + to.x * b,
    from.y * a + to.y * b,
    from.z * a + to.z * b,
    from.w * a + to.w * b,
  );
}

/** Picks the sign of a quaternion that lies nearer to another. */
function match(rotation: Quaternion, other: Quaternion): void {
  if (rotation.dot(other) >= 0) return;
  rotation.set(-rotation.x, -rotation.y, -rotation.z, -rotation.w);
}

export class FlightPath {
  private readonly p0 = new Vector3();
  private readonly p1 = new Vector3();
  private readonly p2 = new Vector3();
  private readonly p3 = new Vector3();
  private readonly q0 = new Quaternion();
  private readonly q3 = new Quaternion();
  private readonly target = new Vector3();
  private hasTarget = false;
  /** Direction to the star at launch, and the view of it from the launch pose. */
  private readonly d0 = new Vector3();
  private readonly look0 = new Quaternion();
  private readonly d3 = new Vector3();
  /** Circle in on the star instead of crossing over to it. */
  private spiral = false;
  private low = -1;
  private high = 1;
  private base = 0;
  private spread = 1;
  /** Straight line length, in world units. */
  length = 0;

  plan(flight: FlightPlan): void {
    const { p0, p1, p2, p3 } = this;
    p0.copy(flight.fromPosition);
    p3.copy(flight.toPosition);
    this.q0.copy(flight.fromRotation);
    this.q3.copy(flight.toRotation);
    this.hasTarget = flight.target !== null;
    if (flight.target) this.target.copy(flight.target);

    heading.copy(p3).sub(p0);
    this.length = heading.length();
    heading.normalize();

    if (flight.leaving) this.steerPast(flight.leaving, CLEARANCE);
    for (const place of allPlaces()) {
      const distance = place.position.distanceTo(p0);
      if (distance > NEARBY || distance < 1e-3) continue;
      this.steerPast(place.position, Math.asin(Math.min((place.radius * KEEP_OUT) / distance, 0.98)));
    }
    if (flight.target) {
      p1.copy(p0).addScaledVector(heading, this.length * HANDLE);
      // Straight in along the line of sight, so the star swells in place.
      p2.copy(FORWARD).applyQuaternion(this.q3).multiplyScalar(-this.length * HANDLE).add(p3);
    } else {
      // Straight back from what is in view, so it shrinks in place.
      p1.copy(FORWARD).applyQuaternion(this.q0).multiplyScalar(-this.length * HANDLE).add(p0);
      p2.copy(p3).lerp(p0, HANDLE);
    }

    this.compose();

    const length = Math.max(this.length, 1e-3);
    this.low = -Math.log(Math.max(length / flight.fromScale, 1.5));
    this.high = Math.log(Math.max(length / flight.toScale, 1.5));
    this.base = sigmoid(this.low);
    this.spread = sigmoid(this.high) - this.base;
    // Passing close by a star and swinging round to face it is a whip. Circling
    // in on it is not, so a hop does that wherever there is room to.
    this.spiral = this.hasTarget && length < flight.fromScale * HOP;
    if (this.spiral && this.clearance() >= 1) return;
    this.spiral = false;
    this.detour();
  }

  /**
   * Prepares the two ways of looking at the star that a flight blends between.
   * One rotation is two quaternions, so the matching ones are picked here, once,
   * and never again on the way.
   */
  private compose(): void {
    const { q0, q3, d0, d3, look0 } = this;
    d3.copy(FORWARD).applyQuaternion(q3);
    if (!this.hasTarget) {
      match(q3, q0);
      return;
    }
    d0.copy(this.target).sub(this.p0).normalize();
    forward.copy(FORWARD).applyQuaternion(q0);
    if (forward.dot(d0) > FAR_ROUND) look0.setFromUnitVectors(forward, d0).multiply(q0);
    else orientation(d0, look0, axis.set(0, 1, 0).applyQuaternion(q0));
    match(look0, q0);
    facing.setFromUnitVectors(d0, d3).multiply(look0);
    match(q3, facing);
  }

  /** Turns the way out until it misses something by a given angle. */
  private steerPast(position: Vector3, clearance: number): void {
    toStar.copy(position).sub(this.p0).normalize();
    if (heading.angleTo(toStar) >= clearance) return;
    axis.crossVectors(toStar, heading);
    // Dead ahead has no side to prefer, so the camera passes on the right.
    if (axis.lengthSq() < 1e-6) axis.set(0, -1, 0);
    heading.copy(toStar).applyAxisAngle(axis.normalize(), clearance);
  }

  /**
   * Bends the curve out of the way of anything it would run into. Hopping
   * between two projects on opposite sides of Betelgeuse is the usual case: the
   * straight line goes through a red supergiant. Pushing the curve away from one
   * star tends to push it into the next, so a fan of bends is tried instead,
   * gentlest first, and the first one that misses everything is taken.
   */
  private detour(): void {
    let best = this.clearance();
    if (best >= 1) return;
    const size = this.blocker * KEEP_OUT;
    start.copy(this.p1);
    end.copy(this.p2);
    axis.copy(this.p3).sub(this.p0).normalize();
    // Straight up from the view on arrival, then round from there.
    sideways.set(0, 1, 0).applyQuaternion(this.q3).addScaledVector(axis, -away.set(0, 1, 0).applyQuaternion(this.q3).dot(axis));
    if (sideways.lengthSq() < 1e-4) sideways.set(1, 0, 0).applyQuaternion(this.q3);
    sideways.normalize();
    chosen.set(0, 0, 0);
    for (const reach of BENDS) {
      for (let i = 0; i < DIRECTIONS; i += 1) {
        away
          .copy(sideways)
          .applyAxisAngle(axis, (i / DIRECTIONS) * Math.PI * 2)
          .multiplyScalar(reach * size);
        this.p1.copy(start).add(away);
        this.p2.copy(end).add(away);
        const clear = this.clearance();
        if (clear <= best) continue;
        best = clear;
        chosen.copy(away);
      }
      if (best >= 1) break;
    }
    this.p1.copy(start).add(chosen);
    this.p2.copy(end).add(chosen);
  }

  /** Radius of whatever the last `clearance` found in the way. */
  private blocker = 0;

  /** Closest the curve comes to anything, 1 being exactly as close as allowed. */
  private clearance(): number {
    let closest = Infinity;
    for (const place of allPlaces()) {
      // The ends are where they are, so nothing closer than them can be asked for.
      const nearest =
        Math.min(place.position.distanceTo(this.p0), place.position.distanceTo(this.p3)) * 0.94;
      // The destination is never seen from closer than it will be at rest.
      const bound = this.hasTarget && place.position.distanceToSquared(this.target) < 1e-6;
      const keep = bound ? nearest : Math.min(place.radius * KEEP_OUT, nearest);
      for (let i = 1; i < PROBES; i += 1) {
        this.at(lerp(this.low, this.high, i / PROBES), probe).sub(place.position);
        const share = probe.length() / keep;
        if (share >= closest) continue;
        closest = share;
        this.blocker = place.radius;
      }
    }
    return closest;
  }

  /** How dramatic the change of scale is: about 1 between stars, less for a hop. */
  get range(): number {
    return clamp((this.high - this.low) / 10, 0.3, 1);
  }

  /** The camera's place at `u`, which runs evenly in log distance. */
  private at(u: number, out: Vector3): Vector3 {
    if (!this.spiral) return this.along((sigmoid(u) - this.base) / this.spread, out);
    const t = (u - this.low) / (this.high - this.low);
    const { p0, p3, target, d0, d3 } = this;
    const far = Math.log(p0.distanceTo(target));
    const near = Math.log(p3.distanceTo(target));
    bend.setFromUnitVectors(d0, d3);
    turnBetween(LEVEL, bend, t, bend);
    return out.copy(d0).applyQuaternion(bend).multiplyScalar(-Math.exp(lerp(far, near, t))).add(target);
  }

  private along(s: number, out: Vector3): Vector3 {
    const { p0, p1, p2, p3 } = this;
    const r = 1 - s;
    return out
      .copy(p0)
      .multiplyScalar(r * r * r)
      .addScaledVector(p1, 3 * r * r * s)
      .addScaledVector(p2, 3 * r * s * s)
      .addScaledVector(p3, s * s * s);
  }

  /** Camera at `t` from 0 to 1, linear in time or in scroll. */
  sample(t: number, position: Vector3, rotation: Quaternion): void {
    let u = lerp(this.low, this.high, travelEase(t));
    if (this.hasTarget) {
      const late = clamp((t - 0.66) / 0.34, 0, 1);
      u += OVERSHOOT * 16 * late * late * (1 - late) * (1 - late);
    }
    this.at(u, position);

    if (this.hasTarget) {
      // Seen from the launch pose, and seen from the arrival pose: both point at
      // the star, so going from one to the other is only a slow roll. Either
      // alone would lose its bearings with the star directly behind its own.
      toStar.copy(this.target).sub(position).normalize();
      facing.setFromUnitVectors(this.d0, toStar).multiply(this.look0);
      arriving.setFromUnitVectors(this.d3, toStar).multiply(this.q3);
      turnBetween(facing, arriving, smootherstep(0.12, 0.86, t), facing);
      turnBetween(this.q0, facing, smootherstep(0, ALIGNED_AT, t), rotation);
      return;
    }
    turnBetween(this.q0, this.q3, smootherstep(0.12, 0.94, t), rotation);
  }
}
