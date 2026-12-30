/**
 * Flies the camera along one path at a time, and lets go of it cleanly.
 *
 * A visitor may change their mind in the middle of a flight. The new path then
 * starts from wherever the camera would have coasted to, and what is left of the
 * old motion is carried on top of it and dies away: at the instant of the change
 * both position and velocity are exactly what they were, so there is nothing to
 * feel but a change of heading.
 */

import { Quaternion, Vector3 } from "three";

import { FlightPath, travelEase, type FlightPlan } from "./flightPath";
import { clamp } from "./math";
import type { Place } from "./world";

/** Share of a flight during which leftover motion from the last one fades. */
const CARRY_SHARE = 0.55;
/** Share of the way to a star ahead that an abandoned flight may still use up. */
const COAST_SHARE = 0.45;
/** Slope of `travelEase` at its steepest, which counts as full speed. */
const PEAK_SLOPE = 2.05;

export type Departure = Omit<FlightPlan, "fromPosition" | "fromRotation">;

const step = new Quaternion();
const turn = new Vector3();

export class Pilot {
  readonly position = new Vector3();
  readonly rotation = new Quaternion();
  /** World units per second. */
  readonly velocity = new Vector3();
  /** Radians per second, about the camera's own axes. */
  readonly spin = new Vector3();
  readonly path = new FlightPath();
  progress = 1;
  flying = false;

  private startedAt = 0;
  private duration = 1;
  /** Share of this flight in which the old motion dies away. */
  private carry = CARRY_SHARE;
  private readonly drift = new Vector3();
  private readonly twist = new Vector3();
  private readonly lastPosition = new Vector3();
  private readonly lastRotation = new Quaternion();
  private readonly launchPosition = new Vector3();
  private readonly launchRotation = new Quaternion();

  /** Puts the camera somewhere without a trace of how it got there. */
  cut(position: Vector3, rotation: Quaternion): void {
    this.flying = false;
    this.progress = 1;
    this.position.copy(position);
    this.rotation.copy(rotation);
    this.lastPosition.copy(position);
    this.lastRotation.copy(rotation);
    this.velocity.set(0, 0, 0);
    this.spin.set(0, 0, 0);
  }

  /**
   * Starts a flight from the pose the camera is in now. Times are milliseconds.
   * `ahead` is the star it was bound for, which it must not coast into.
   */
  launch(departure: Departure, startedAt: number, duration: number, ahead: Place | null): void {
    const room = ahead ? this.roomBefore(ahead) : Infinity;
    const speed = this.velocity.length();
    let seconds = (duration * CARRY_SHARE) / 1000;
    if (speed > 0) seconds = Math.min(seconds, (3 * room) / speed);
    this.carry = Math.max((seconds * 1000) / Math.max(duration, 1), 0.02);
    this.drift.copy(this.velocity).multiplyScalar(seconds / 3);
    this.twist.copy(this.spin).multiplyScalar(seconds / 3);

    this.launchPosition.copy(this.position).add(this.drift);
    this.launchRotation.copy(this.rotation).multiply(rotationOf(this.twist, step));
    this.path.plan({
      ...departure,
      fromPosition: this.launchPosition,
      fromRotation: this.launchRotation,
    });
    this.startedAt = startedAt;
    this.duration = Math.max(duration, 1);
    this.progress = 0;
    this.flying = true;
  }

  private roomBefore(place: Place): number {
    turn.copy(place.position).sub(this.position);
    if (turn.dot(this.velocity) <= 0) return Infinity;
    return Math.max(turn.length() - place.radius * 2.2, 0.2) * COAST_SHARE;
  }

  /** Moves along the current flight. Call `settle` afterwards on every frame. */
  fly(now: number): void {
    if (!this.flying) return;
    this.progress = clamp((now - this.startedAt) / this.duration, 0, 1);
    this.path.sample(this.progress, this.position, this.rotation);

    const left = 1 - clamp(this.progress / this.carry, 0, 1);
    if (left > 0) {
      const share = left * left * left;
      this.position.addScaledVector(this.drift, -share);
      this.rotation.multiply(rotationOf(turn.copy(this.twist).multiplyScalar(-share), step));
    }
    if (this.progress >= 1) this.flying = false;
  }

  /** Measures how the camera moved, once its pose for this frame is final. */
  settle(delta: number): void {
    if (delta <= 0) return;
    this.velocity.copy(this.position).sub(this.lastPosition).divideScalar(delta);
    step.copy(this.lastRotation).invert().multiply(this.rotation);
    if (step.w < 0) step.set(-step.x, -step.y, -step.z, -step.w);
    this.spin.set(step.x, step.y, step.z).multiplyScalar(2 / delta);
    this.lastPosition.copy(this.position);
    this.lastRotation.copy(this.rotation);
  }

  /** 0 at rest, 1 at full warp. A short hop never gets all the way there. */
  get speed(): number {
    if (!this.flying) return 0;
    const slope = (travelEase(this.progress + 0.01) - travelEase(this.progress - 0.01)) / 0.02;
    return clamp((slope / PEAK_SLOPE) * this.path.range, 0, 1);
  }
}

/** Rotation described by an axis whose length is the angle. */
function rotationOf(vector: Vector3, out: Quaternion): Quaternion {
  const angle = vector.length();
  if (angle < 1e-6) return out.identity();
  const half = Math.sin(angle / 2) / angle;
  return out.set(vector.x * half, vector.y * half, vector.z * half, Math.cos(angle / 2));
}
