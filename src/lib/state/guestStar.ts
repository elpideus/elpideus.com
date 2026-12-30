"use client";

/**
 * A star that is not on the map: the visitor's own.
 *
 * `show` turns the camera to it, from wherever the site is, and `hide` gives the
 * sky back to whatever was there before. The star itself is only data here, so
 * asking for one costs nothing until somebody does.
 */

import { create } from "zustand";

import type { YourStar } from "@/lib/content/yourStars";

interface GuestStarState {
  star: YourStar | null;
  show: (star: YourStar) => void;
  hide: () => void;
}

export const useGuestStar = create<GuestStarState>((set, get) => ({
  star: null,
  show(star) {
    if (get().star?.slug !== star.slug) set({ star });
  },
  hide() {
    if (get().star) set({ star: null });
  },
}));

export interface GuestStarSignal {
  /** True while the star is the subject of the frame. */
  visible: boolean;
  /** Centre of its disc in CSS pixels, from the top left of the viewport. */
  x: number;
  y: number;
  /** Radius of its disc in CSS pixels. */
  radius: number;
  /** 0 when the camera starts turning to it, 1 once it stands in its place. */
  arrival: number;
}

export const guestStar: GuestStarSignal = { visible: false, x: 0, y: 0, radius: 0, arrival: 0 };

type GuestStarListener = (signal: GuestStarSignal) => void;

const listeners = new Set<GuestStarListener>();

/** Called at the end of every canvas frame. Same contract as `flushAnchors`. */
export function flushGuestStar(): void {
  for (const listener of listeners) listener(guestStar);
}

export function subscribeGuestStar(listener: GuestStarListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
