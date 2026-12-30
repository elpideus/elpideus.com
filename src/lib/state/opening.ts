"use client";

/**
 * The opening: real loading progress in, one shared phase out.
 *
 * The scene, the fonts and the loader do not know about each other. Whatever has
 * something to load reports it here, the loader draws the total, and the scene
 * waits for `Breaking` to start its first move. Progress lives in a plain object
 * because it changes per frame; the phase is a store because components mount
 * and unmount on it.
 */

import { create } from "zustand";

/** Everything the first frame is waiting for, and its share of the wait. */
export enum LoadPart {
  /** The sky map image, decoded and on the GPU. */
  Sky = "sky",
  /** Every shader the first scene needs, compiled. */
  Shaders = "shaders",
  /** The typeface. */
  Type = "type",
}

const SHARE: Record<LoadPart, number> = {
  [LoadPart.Sky]: 0.5,
  [LoadPart.Shaders]: 0.35,
  [LoadPart.Type]: 0.15,
};

export enum OpeningPhase {
  /** The eclipse is up: tracking progress, then waiting for the visitor to come in. */
  Loading = "loading",
  /** They have. The disc is sliding off and the scene is being revealed. */
  Breaking = "breaking",
  /** The loader is gone. */
  Open = "open",
}

interface OpeningState {
  phase: OpeningPhase;
  /** Everything is in, and nothing happens until the visitor says so. */
  ready: boolean;
  /**
   * The visitor has asked to come in. Asking early counts: the site then opens as
   * soon as it can. A browser only lets a page make a sound after a click, and this
   * is that click, so nobody is surprised by one half way through the site.
   */
  asked: boolean;
  setPhase: (phase: OpeningPhase) => void;
  setReady: () => void;
  ask: () => void;
}

export const useOpening = create<OpeningState>((set, get) => ({
  phase: OpeningPhase.Loading,
  ready: false,
  asked: false,
  setPhase(phase) {
    if (get().phase !== phase) set({ phase });
  },
  setReady() {
    if (!get().ready) set({ ready: true });
  },
  ask() {
    if (!get().asked) set({ asked: true });
  },
}));

const loaded: Record<LoadPart, number> = {
  [LoadPart.Sky]: 0,
  [LoadPart.Shaders]: 0,
  [LoadPart.Type]: 0,
};

/** Reports how much of one part is in, 0 to 1. Never goes backwards. */
export function reportLoad(part: LoadPart, fraction: number): void {
  loaded[part] = Math.max(loaded[part], Math.min(Math.max(fraction, 0), 1));
}

/** Counts everything as loaded, whatever is still missing. The site has to open. */
export function finishLoading(): void {
  for (const part of Object.values(LoadPart)) reportLoad(part, 1);
}

/** Weighted total, 0 to 1. Exactly 1 only once every part is complete. */
export function loadProgress(): number {
  const parts = Object.values(LoadPart);
  if (parts.every((part) => loaded[part] >= 1)) return 1;
  return Math.min(
    parts.reduce((total, part) => total + loaded[part] * SHARE[part], 0),
    0.999,
  );
}
