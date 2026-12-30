"use client";

/**
 * Bridge between the page of the phone build and its sky.
 *
 * Two kinds of state live here for two different consumers. `telemetry` is a
 * plain mutable object the sky reads as it draws: scroll position and device tilt
 * change on every frame and must never reach React. `useMobileUi` is an
 * ordinary store for the one thing that genuinely re-renders, which changes at
 * most a few times per visit.
 */

import { create } from "zustand";

/** Whether the tilt sensor is usable, and whether the visitor allowed it. */
export enum TiltStatus {
  /** Not listening, and nothing to say about it. */
  Idle = "idle",
  /** The phone asks before it shares its sensors, and nobody has tapped for it yet. */
  Gated = "gated",
  /** Listening, values are flowing. */
  Live = "live",
  /** The device has no orientation sensor, or it never reported anything. */
  Unsupported = "unsupported",
  /** iOS asked and the visitor said no. */
  Denied = "denied",
}

/**
 * Everything the sky reads per frame.
 *
 * `progress` is a float index into `JOURNEY`: 2.5 means halfway between the
 * third and fourth star.
 */
export interface SkyTelemetry {
  progress: number;
  /** Tilt in radians, already smoothed and clamped. */
  tiltX: number;
  tiltY: number;
  /**
   * Where on the canvas the focused star should sit, as a fraction of it: 0.5 is
   * dead centre, 0 is the left or top edge. The page owns this, because the star is
   * placed by the same lengths as the words (`hand-lengths.css`). Upright, the rig moves
   * each star a little from here, so that no two scenes are framed alike.
   */
  focusX: number;
  focusY: number;
  /** How far the lens has to be stopped down, 0 to 1, because words are over the star. */
  stopped: number;
}

export const telemetry: SkyTelemetry = {
  progress: 0,
  tiltX: 0,
  tiltY: 0,
  focusX: 0.5,
  focusY: 0.28,
  stopped: 0,
};

export interface MobileUiState {
  tilt: TiltStatus;
  setTilt: (status: TiltStatus) => void;
}

export const useMobileUi = create<MobileUiState>((set, get) => ({
  tilt: TiltStatus.Idle,

  setTilt(status) {
    if (get().tilt === status) return;
    set({ tilt: status });
  },
}));
