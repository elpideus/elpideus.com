/**
 * How the sky turns while the camera flies.
 *
 * Every scene has its own framing of the Milky Way, chosen for composition, so
 * the sky cannot simply be fixed in the world: the turn a flight needs would
 * leave each star in front of whatever happens to be there. Instead a flight
 * starts with the sky turning exactly as the camera does, and by the time the
 * next star is swelling it has been eased into that star's own framing. Both
 * ends are honest, and the seam is in the warp where nobody can check.
 */

import { Quaternion } from "three";

const relative = new Quaternion();
const aim = new Quaternion();

export class SkyTurn {
  /** View space to the axes of the sky map. */
  readonly rotation = new Quaternion();
  private readonly start = new Quaternion();
  private readonly cameraStart = new Quaternion();
  private readonly eased = new Quaternion();

  cut(target: Quaternion): void {
    this.rotation.copy(target);
    this.eased.copy(target);
    this.start.copy(target);
  }

  /** Call when a flight leaves, with the camera's rotation at that moment. */
  leave(camera: Quaternion): void {
    this.start.copy(this.eased);
    this.cameraStart.copy(camera).invert();
  }

  /** `weight` is how much of the way to the next framing the flight has come. */
  follow(camera: Quaternion, target: Quaternion, weight: number, delta: number): void {
    if (weight >= 1) aim.copy(target);
    else {
      relative.copy(this.cameraStart).multiply(camera);
      aim.copy(this.start).multiply(relative).slerp(target, weight);
    }
    // Smoothed twice, which rounds the corners where one motion hands over to the other.
    const share = 1 - Math.pow(0.00001, delta);
    this.eased.slerp(aim, share);
    this.rotation.slerp(this.eased, share);
  }
}
