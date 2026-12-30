"use client";

/**
 * How far somebody has pulled past the last line of the site, 0 to 1. At 1 the ending starts.
 *
 * Same contract as `flight` and `reading`: written by whoever knows (`EndingDoor`, from the
 * scroll of the phone page) and read by whoever shows it (`EndingInvitation`, whose line is
 * drawn by it). It changes with every pixel scrolled, so it is never React state.
 */

type PullListener = (drawn: number) => void;

const listeners = new Set<PullListener>();
let drawn = 0;

export function writePull(next: number): void {
  if (next === drawn) return;
  drawn = next;
  for (const listener of listeners) listener(drawn);
}

export function subscribePull(listener: PullListener): () => void {
  listeners.add(listener);
  if (drawn > 0) listener(drawn);
  return () => {
    listeners.delete(listener);
  };
}
