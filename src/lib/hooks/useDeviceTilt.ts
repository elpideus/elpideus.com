"use client";

/**
 * Device tilt, turned into two numbers the phone build can use.
 *
 * Two sensors can supply it. `deviceorientation` is the good one, but a browser
 * only fires it when the hardware can be fused into a pose, which takes a
 * gyroscope or a magnetometer. Plenty of phones ship neither and carry an
 * accelerometer alone, so `devicemotion` is attached alongside and the gravity
 * vector it reports is turned into the same pitch and roll. Both are armed
 * together and the first one to speak owns the stream; orientation may take it
 * over from motion later, never the other way round.
 *
 * Where the browser just answers, the sensor is on from the start. Where it asks
 * the visitor first, which only iOS does, nothing is asked until they tap the words
 * that offer it: a question about motion sensors must never be the first thing this
 * site says. Everything is complete without it. The first sample becomes the neutral
 * pose, so however the phone is being held at that moment counts as level. Reduced
 * motion keeps it off.
 *
 * The values are published in `telemetry`, for the camera and for the title in view.
 */

import { useEffect } from "react";

import { subscribeFlight } from "@/lib/state/flight";
import { TiltStatus, telemetry, useMobileUi } from "@/lib/state/mobile";
import { clamp, damp } from "@/lib/three/math";

/** Beyond this much rotation the effect is already at full strength. */
const RANGE_DEG = 22;
/** How far the camera leans at full tilt, in radians. */
export const CAMERA_TILT = 0.085;
/** A device that never reports a sample within this long has no sensor. */
const SAMPLE_TIMEOUT_MS = 1200;
/** How long a phone that may ask first is given to answer without being asked. */
const ASK_AFTER_MS = 600;
/** How often to re-register after silence, and how many times to bother. */
const RETRY_MS = 2000;
const RETRY_LIMIT = 20;

/** iOS exposes a permission gate on the constructor; nothing else does. */
interface OrientationPermissionApi {
  requestPermission?: () => Promise<"granted" | "denied">;
}

/** Which sensor is feeding the pose, once one has spoken. */
type TiltSource = "orientation" | "motion";

/** How much of the running gravity estimate each raw sample leaves in place. */
const GRAVITY_SMOOTHING = 0.82;
/** Below this magnitude the sample is freefall or noise, not a direction. */
const GRAVITY_FLOOR = 1.5;

/** Raw, unsmoothed target in the -1..1 range, written by the sensor. */
const target = { x: 0, y: 0 };
/** Smoothed value, written once per frame of the canvas. */
const current = { x: 0, y: 0 };

let neutral: { beta: number; gamma: number } | null = null;
let source: TiltSource | null = null;
let gravity: { x: number; y: number; z: number } | null = null;
let listening = false;
let sampleTimer = 0;
let askTimer = 0;
let retries = 0;

/**
 * Screen rotation swaps the meaning of the two axes, so a phone held sideways
 * still leans the way it is physically leaning.
 */
function screenAngle(): number {
  return window.screen?.orientation?.angle ?? 0;
}

/**
 * The one place a pose becomes the two published numbers, whichever sensor
 * measured it. Angles arrive in the `deviceorientation` convention: beta is the
 * front to back lean, gamma the side to side one, both in degrees.
 */
function applyPose(beta: number, gamma: number, from: TiltSource): void {
  // Orientation is the better reading, so it is allowed to take the stream off
  // motion. Motion is never allowed to take it back, or a phone with both would
  // flicker between two slightly disagreeing poses.
  if (source !== from) {
    if (source !== null && from === "motion") return;
    source = from;
    neutral = null;
  }

  window.clearTimeout(sampleTimer);
  window.clearTimeout(askTimer);
  retries = 0;
  useMobileUi.getState().setTilt(TiltStatus.Live);

  neutral ??= { beta, gamma };

  let pitch = beta - neutral.beta;
  let roll = gamma - neutral.gamma;

  const angle = screenAngle();
  if (angle === 90) [pitch, roll] = [-roll, pitch];
  else if (angle === 270 || angle === -90) [pitch, roll] = [roll, -pitch];
  else if (angle === 180) [pitch, roll] = [-pitch, -roll];

  target.x = clamp(pitch / RANGE_DEG, -1, 1);
  target.y = clamp(roll / RANGE_DEG, -1, 1);
}

function handleOrientation(event: DeviceOrientationEvent): void {
  if (event.beta === null || event.gamma === null) {
    // One empty event is how a browser says that there is no sensor to ask about.
    if (!listening && useMobileUi.getState().tilt !== TiltStatus.Live) {
      window.clearTimeout(askTimer);
      useMobileUi.getState().setTilt(TiltStatus.Unsupported);
    }
    return;
  }
  applyPose(event.beta, event.gamma, "orientation");
}

/**
 * The accelerometer only path.
 *
 * `accelerationIncludingGravity` is the specific force on the device, which at
 * rest is a vector of one gravity pointing out of whichever face is up: flat on
 * a table it reads roughly `(0, 0, 9.8)`. That direction alone fixes pitch and
 * roll, which is everything this hook publishes; the yaw an accelerometer
 * cannot give is never asked for. Waving the phone about adds real acceleration
 * to the reading, so the vector is smoothed before the angles are taken, and
 * anything too short to point anywhere is dropped.
 */
function handleMotion(event: DeviceMotionEvent): void {
  const sample = event.accelerationIncludingGravity;
  if (!sample) return;

  const { x, y, z } = sample;
  if (x === null || y === null || z === null) return;
  if (Math.hypot(x, y, z) < GRAVITY_FLOOR) return;

  if (gravity === null) gravity = { x, y, z };
  else {
    const keep = GRAVITY_SMOOTHING;
    gravity = {
      x: gravity.x * keep + x * (1 - keep),
      y: gravity.y * keep + y * (1 - keep),
      z: gravity.z * keep + z * (1 - keep),
    };
  }

  // Both angles are negated on the way out. The vector Chrome reports here runs
  // along the reaction holding the device up rather than along gravity, which
  // is the opposite sense to the one `deviceorientation` uses for beta and
  // gamma, so reading it straight gives a sky that leans away from the phone
  // instead of with it. Near level the angles are small, so flipping the two of
  // them rather than the vector avoids the half turn negating `z` would add.
  const deg = 180 / Math.PI;
  const beta = -Math.atan2(gravity.y, gravity.z) * deg;
  const gamma = Math.atan2(gravity.x, Math.hypot(gravity.y, gravity.z)) * deg;

  applyPose(beta, gamma, "motion");
}

/** Attaches whichever of the two sensor events this browser defines. */
function attachSensors(): void {
  if (typeof DeviceOrientationEvent !== "undefined") {
    window.addEventListener("deviceorientation", handleOrientation);
  }
  if (typeof DeviceMotionEvent !== "undefined") {
    window.addEventListener("devicemotion", handleMotion);
  }
}

function detachSensors(): void {
  window.removeEventListener("deviceorientation", handleOrientation);
  window.removeEventListener("devicemotion", handleMotion);
}

/** What a permission gate had to say, once asked. */
type Verdict = "granted" | "denied" | "ungated" | "deferred";

/**
 * Asks the platform for one sensor, where it gates one behind a gesture.
 *
 * A refusal is final. A throw means the request was made outside a gesture the
 * platform accepts, so nothing was decided and it is worth asking again later.
 */
async function requestGate(ctor: unknown): Promise<Verdict> {
  if (typeof ctor === "undefined") return "ungated";

  const gate = ctor as OrientationPermissionApi;
  if (typeof gate.requestPermission !== "function") return "ungated";

  try {
    return (await gate.requestPermission()) === "granted" ? "granted" : "denied";
  } catch (error) {
    console.error("[tilt] permission request failed:", error);
    return "deferred";
  }
}

/**
 * Starts listening, asking first where the platform requires it. Safe to call
 * repeatedly: a second call while live simply recalibrates the neutral pose.
 */
export async function enableTilt(): Promise<TiltStatus> {
  const ui = useMobileUi.getState();

  const hasOrientation = typeof DeviceOrientationEvent !== "undefined";
  const hasMotion = typeof DeviceMotionEvent !== "undefined";

  if (!hasOrientation && !hasMotion) {
    ui.setTilt(TiltStatus.Unsupported);
    return TiltStatus.Unsupported;
  }

  if (listening) {
    neutral = null;
    return ui.tilt;
  }

  // Both gates are asked for, since a device may answer for one sensor and not
  // the other, and a single grant is enough to run on. Only the sensors this
  // browser actually has are counted, so an absent one cannot vote.
  const gates: Promise<Verdict>[] = [];
  if (hasOrientation) gates.push(requestGate(DeviceOrientationEvent));
  if (hasMotion) gates.push(requestGate(DeviceMotionEvent));
  const verdicts = await Promise.all(gates);

  if (!verdicts.some((verdict) => verdict === "granted" || verdict === "ungated")) {
    // Nothing was decided either way, so the status is left alone and the
    // caller is free to wait for a better moment and ask again.
    if (verdicts.some((verdict) => verdict === "deferred")) return TiltStatus.Idle;

    ui.setTilt(TiltStatus.Denied);
    return TiltStatus.Denied;
  }

  neutral = null;
  source = null;
  gravity = null;
  listening = true;
  // Again from the start, for a browser that turned the first listener away.
  detachSensors();
  attachSensors();

  retries = 0;
  waitForSample(SAMPLE_TIMEOUT_MS);

  return TiltStatus.Live;
}

/**
 * Watches for the first sample and, if none comes, registers again.
 *
 * Registering is what asks the browser to start the sensor, and a browser that
 * had nothing to give at that moment does not come back later on its own: a
 * desktop with no hardware answers no, and stays answering no to that listener
 * even once DevTools starts emulating one. Re-registering is the only way to
 * ask again, so silence is retried on a slow timer rather than treated as
 * final. On a real phone the first sample lands immediately and none of this
 * runs. The status says there is no sensor in the meantime, and any sample at all
 * flips it back to live.
 */
function waitForSample(delay: number): void {
  window.clearTimeout(sampleTimer);

  sampleTimer = window.setTimeout(() => {
    if (!listening || useMobileUi.getState().tilt === TiltStatus.Live) return;

    useMobileUi.getState().setTilt(TiltStatus.Unsupported);
    if (retries >= RETRY_LIMIT) return;

    retries += 1;
    detachSensors();
    attachSensors();
    waitForSample(RETRY_MS);
  }, delay);
}

/** Stops listening and eases everything back to level. */
function disableTilt(): void {
  window.clearTimeout(sampleTimer);
  window.clearTimeout(askTimer);
  detachSensors();
  listening = false;
  neutral = null;
  source = null;
  gravity = null;
  target.x = 0;
  target.y = 0;
  useMobileUi.getState().setTilt(TiltStatus.Idle);
}

/** Starts the silence retries over, for a moment worth a fresh attempt. */
function retrySamples(): void {
  if (!listening || useMobileUi.getState().tilt === TiltStatus.Live) return;
  retries = 0;
  waitForSample(RETRY_MS);
}

/** Whether this browser may want a tap before it answers. Only iOS really does. */
function isGated(): boolean {
  const sensors = [
    typeof DeviceOrientationEvent === "undefined" ? null : DeviceOrientationEvent,
    typeof DeviceMotionEvent === "undefined" ? null : DeviceMotionEvent,
  ];
  return sensors.some(
    (sensor) => sensor !== null && typeof (sensor as OrientationPermissionApi).requestPermission === "function",
  );
}

/**
 * Keeps the tilt running. Mount once, high in the phone build.
 *
 * It has no clock of its own: the smoothing moves with the frames of the canvas, which
 * is also the only thing that would show it, so a sky at rest costs nothing here.
 */
export function useTiltEngine(): void {
  useEffect(() => {
    const arm = () => {
      if (listening) retrySamples();
      else if (!isGated()) void enableTilt();
      else if (useMobileUi.getState().tilt !== TiltStatus.Live) {
        // Listening asks nobody anything. Chrome has the question and answers without it,
        // so it is only still open where nothing has been heard for a moment.
        attachSensors();
        window.clearTimeout(askTimer);
        askTimer = window.setTimeout(() => {
          const ui = useMobileUi.getState();
          if (ui.tilt === TiltStatus.Idle) ui.setTilt(TiltStatus.Gated);
        }, ASK_AFTER_MS);
      }
    };

    arm();

    // Coming back to the tab is a fair moment to start the retries over: the
    // visitor may have spent the time away turning a sensor on.
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (useMobileUi.getState().tilt !== TiltStatus.Denied) arm();
    };
    document.addEventListener("visibilitychange", onVisible);

    let last = performance.now();
    const stop = subscribeFlight(() => {
      const now = performance.now();
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      current.x = damp(current.x, target.x, 0.0008, delta);
      current.y = damp(current.y, target.y, 0.0008, delta);
      telemetry.tiltX = current.x * CAMERA_TILT;
      telemetry.tiltY = current.y * CAMERA_TILT;
    });

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisible);
      disableTilt();
    };
  }, []);
}
