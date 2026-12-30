"use client";

/**
 * What the camera is doing right now, for everything that is not the camera.
 *
 * A flight is felt in four places at once: the letterbox closes, the year rolls,
 * the sky stretches and the sound passes by. They only read as one event if they
 * read one number, so the rig writes that number here once per frame and nobody
 * else keeps a clock of their own.
 *
 * Plain mutable object, never React state: it changes on every frame.
 */

import { StarId } from "@/lib/graph/types";

export interface FlightSignal {
  /** True from the moment a flight starts until the star has filled its place. */
  active: boolean;
  from: StarId;
  to: StarId;
  /** 0 at departure, 1 on arrival. Linear in time; ease it where it is used. */
  progress: number;
  /** Camera speed, 0 at rest and 1 at full warp. Smoothed. */
  speed: number;
  /** Which way the camera is turning, -1 left to 1 right. For stereo and bank. */
  turn: number;
}

export const flight: FlightSignal = {
  active: false,
  from: StarId.Sirius,
  to: StarId.Sirius,
  progress: 1,
  speed: 0,
  turn: 0,
};

type FlightListener = (signal: FlightSignal) => void;

const listeners = new Set<FlightListener>();

/**
 * Called at the end of every canvas frame, after `flight` has been written, so
 * chrome moves in the same frame as the sky. Same contract as `flushAnchors`.
 */
export function flushFlight(): void {
  for (const listener of listeners) listener(flight);
}

export function subscribeFlight(listener: FlightListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
