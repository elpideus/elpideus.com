/**
 * The camera as a physical thing.
 *
 * The rigs decide where the camera is; this decides what it is like to be
 * holding it there. It banks into a turn on a spring and swings a hair past
 * level before it settles, its lens opens a little at speed, and the hand that
 * holds it shifts the view: the pointer or the tilt of the phone moves it
 * sideways and turns it slightly, so near things slide more than far ones and
 * the sky, behind its wider lens, least of all.
 *
 * It is also the one place that publishes the frame to the shaders.
 */

import { Matrix4, Quaternion, Vector3, type PerspectiveCamera } from "three";

import { sceneUniforms } from "./frame";
import { applyLens } from "./lens";
import { clamp, damp } from "./math";

/** Open shutter time in seconds: a 180 degree shutter at 24 frames, as in film. */
const SHUTTER = 1 / 48;
/** Degrees the lens opens at full speed. */
const WIDEN = 13;
/** Bank per radian per second of turn, and its limit. */
const BANK = 0.1;
const BANK_LIMIT = 0.13;
const BANK_STIFFNESS = 34;
const BANK_DAMPING = 7;
/** Sideways shift for a full deflection, as a share of the distance to the star. */
const SHIFT = 0.021;
/** Turn for a full deflection, in radians. */
const GLANCE = 0.0075;

const BACK = new Vector3(0, 0, 1);
const side = new Vector3();
const view = new Quaternion();
const extra = new Quaternion();
const sky = new Quaternion();
const matrix = new Matrix4();

export interface Holding {
  readonly position: Vector3;
  readonly rotation: Quaternion;
  readonly velocity: Vector3;
  readonly spin: Vector3;
  /** Orientation of the sky for a camera held level in this scene. */
  readonly sky: Quaternion;
  /** Resting field of view in degrees. */
  readonly fov: number;
  readonly axisX: number;
  readonly axisY: number;
  readonly speed: number;
  /** Distance to the nearest star that matters, which scales the parallax. */
  readonly reach: number;
  /** Deflection from the pointer or the tilt, -1 to 1. */
  readonly glanceX: number;
  readonly glanceY: number;
  /** Extra widening of the sky alone, 1 for none. */
  readonly skyZoom: number;
}

export class CameraBody {
  speed = 0;
  turn = 0;
  private bank = 0;
  private bankSpeed = 0;
  private x = 0;
  private y = 0;
  private easedX = 0;
  private easedY = 0;

  /** Forgets all momentum, for a cut. */
  steady(): void {
    this.speed = 0;
    this.turn = 0;
    this.bank = 0;
    this.bankSpeed = 0;
  }

  hold(
    camera: PerspectiveCamera,
    held: Holding,
    width: number,
    height: number,
    delta: number,
  ): void {
    this.speed = damp(this.speed, held.speed, 0.00002, delta);

    const turning = clamp(-held.spin.y / 1.3, -1, 1);
    this.turn = damp(this.turn, turning, 0.0002, delta);

    const wanted = clamp(held.spin.y * BANK, -BANK_LIMIT, BANK_LIMIT);
    this.bankSpeed += ((wanted - this.bank) * BANK_STIFFNESS - this.bankSpeed * BANK_DAMPING) * delta;
    this.bank += this.bankSpeed * delta;

    // Twice damped, so the view leans into a move instead of jumping after it.
    this.x = damp(this.x, held.glanceX, 0.004, delta);
    this.y = damp(this.y, held.glanceY, 0.004, delta);
    this.easedX = damp(this.easedX, this.x, 0.004, delta);
    this.easedY = damp(this.easedY, this.y, 0.004, delta);

    side
      .set(this.easedX * SHIFT * held.reach, this.easedY * SHIFT * held.reach * 0.7, 0)
      .applyQuaternion(held.rotation);
    camera.position.copy(held.position).add(side);

    extra
      .set(this.easedY * GLANCE * 0.35, -this.easedX * GLANCE * 0.5, 0, 1)
      .normalize()
      .multiply(view.setFromAxisAngle(BACK, this.bank));
    camera.quaternion.copy(held.rotation).multiply(extra);
    camera.updateMatrixWorld();

    applyLens(
      camera,
      {
        fov: held.fov + WIDEN * Math.pow(this.speed, 1.3),
        axisX: held.axisX,
        axisY: held.axisY,
        skyZoom: held.skyZoom,
      },
      width,
      height,
    );

    sky.copy(held.sky).multiply(extra);
    sceneUniforms.uSkyRotation.value.setFromMatrix4(matrix.makeRotationFromQuaternion(sky));

    view.copy(camera.quaternion).invert();
    sceneUniforms.uMotion.value.copy(held.velocity).applyQuaternion(view).multiplyScalar(SHUTTER);
    sceneUniforms.uSpin.value.copy(held.spin).multiplyScalar(SHUTTER);
    sceneUniforms.uSpeed.value = this.speed;
  }
}
