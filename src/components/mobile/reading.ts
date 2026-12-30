"use client";

/**
 * Where the reader is, for the parts of the frame that follow the finger.
 *
 * Same contract as `flight`: one plain object, written by whoever knows (the scroll
 * engine) and read by whoever shows it (the line along the top). Never React state,
 * because it changes with every pixel scrolled.
 */

export interface ReadingSignal {
  /** The scene being read, or the one just left while between two. */
  index: number;
  /** How much of the way from the start of that scene to the next, 0 to 1. */
  through: number;
}

export const reading: ReadingSignal = { index: 0, through: 0 };

type ReadingListener = (signal: ReadingSignal) => void;

const listeners = new Set<ReadingListener>();

export function flushReading(): void {
  for (const listener of listeners) listener(reading);
}

/** Tells the listener once at the start, because the reader may not move for a while. */
export function subscribeReading(listener: ReadingListener): () => void {
  listeners.add(listener);
  listener(reading);
  return () => {
    listeners.delete(listener);
  };
}
