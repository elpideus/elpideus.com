"use client";

/**
 * The ending: one clock that the camera, the words, the year and the music share.
 *
 * It is cut to a finished piece of music, so its times are not tuned by feel in
 * four places: they are the constants below, in seconds from the start, and
 * everything that happens in the ending happens at one of them. The clock is the
 * wall clock and not the audio's, so the ending runs the same with sound off.
 *
 * Always leaving is allowed. `stop()` at any moment hands the camera back to
 * Canopus, and moving anywhere else on the map does the same on its own.
 */

import { create } from "zustand";

import { JOURNEY } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";

export enum FinalePhase {
  Idle = "idle",
  /** Falling back through the journey, and then all of it at once. */
  Playing = "playing",
  /** The picture is gone and the music is not. */
  Black = "black",
  /** Still black. Names, and the way to get in touch. Lasts until `stop`. */
  Credits = "credits",
}

/** Seconds from the start. The music decides these; see `public/audio/CREDITS.md`. */
export const FINALE_AT = {
  /** The camera lets go of Canopus, over a soft swell. */
  release: 0,
  /** Nearly silent. The slow part of the fall. */
  drift: 14,
  /** The basses return and the fall gathers speed. */
  build: 28,
  /** Past the last star, rising. */
  lift: 33.2,
  /** The opening chord. The whole constellation under the core: the widest frame. */
  opening: 35.7,
  /** The chord resolves and the light starts to go. */
  resolve: 45,
  black: 50,
  credits: 51.5,
  /** The last of the sound. */
  silence: 58.5,
  end: 59.5,
} as const;

/** When the camera passes each star on the way back. Canopus is where it starts. */
export const FINALE_PASSES: readonly { readonly star: StarId; readonly at: number }[] = [
  { star: StarId.Canopus, at: FINALE_AT.release },
  { star: StarId.Proxima, at: 13.2 },
  { star: StarId.Aldebaran, at: 18.6 },
  { star: StarId.Antares, at: 23.8 },
  { star: StarId.Rigel, at: 28.2 },
  { star: StarId.Betelgeuse, at: 30 },
  { star: StarId.Polaris, at: 31.3 },
  { star: StarId.Vega, at: 32.3 },
  { star: StarId.Sirius, at: FINALE_AT.lift },
];

export interface FinaleSignal {
  /** Seconds since the start. The master clock. Keeps counting in the credits. */
  elapsed: number;
  /** `elapsed` as a share of the whole, 0 to 1. */
  progress: number;
  /** The last star the camera has passed. */
  passed: StarId;
  /** How far it is to the next one, 0 to 1. Stays 1 after the last. */
  towards: number;
  /** Brightness of the picture, 0 when it is black. */
  light: number;
}

export const finale: FinaleSignal = {
  elapsed: 0,
  progress: 0,
  passed: StarId.Canopus,
  towards: 0,
  light: 1,
};

interface FinaleState {
  phase: FinalePhase;
  /** `performance.now()` of the start, to line the music up with. */
  startedAt: number;
  start: () => void;
  /** Leaves, at once, from anywhere in it. */
  stop: () => void;
  /** From the top, without going back to Canopus first. */
  replay: () => void;
}

export const useFinale = create<FinaleState>((set, get) => ({
  phase: FinalePhase.Idle,
  startedAt: 0,
  start() {
    if (get().phase !== FinalePhase.Idle) return;
    // The ending falls back from the last star, wherever it was asked for.
    useMap.getState().setOpen(false);
    useJourney.getState().goToIndex(JOURNEY.length - 1);
    get().replay();
  },
  stop() {
    if (get().phase !== FinalePhase.Idle) set({ phase: FinalePhase.Idle });
  },
  replay() {
    finale.elapsed = 0;
    finale.progress = 0;
    finale.passed = StarId.Canopus;
    finale.towards = 0;
    set({ phase: FinalePhase.Playing, startedAt: performance.now() });
  },
}));

useJourney.subscribe((state, previous) => {
  if (state.focus !== previous.focus) useFinale.getState().stop();
});
useMap.subscribe((state) => {
  if (state.open) useFinale.getState().stop();
});

function phaseAt(elapsed: number): FinalePhase {
  if (elapsed >= FINALE_AT.credits) return FinalePhase.Credits;
  if (elapsed >= FINALE_AT.black) return FinalePhase.Black;
  return FinalePhase.Playing;
}

/** Moves the clock. Called by the canvas at the top of every frame. */
export function advanceFinale(now: number): void {
  const { phase, startedAt } = useFinale.getState();
  if (phase === FinalePhase.Idle) return;
  const elapsed = Math.max((now - startedAt) / 1000, 0);
  finale.elapsed = elapsed;
  finale.progress = Math.min(elapsed / FINALE_AT.end, 1);

  let at = 0;
  while (at < FINALE_PASSES.length - 1 && elapsed >= FINALE_PASSES[at + 1].at) at += 1;
  finale.passed = FINALE_PASSES[at].star;
  const next = FINALE_PASSES[at + 1];
  finale.towards = next ? (elapsed - FINALE_PASSES[at].at) / (next.at - FINALE_PASSES[at].at) : 1;

  const due = phaseAt(elapsed);
  if (due !== phase) useFinale.setState({ phase: due });
}

type FinaleListener = (signal: FinaleSignal) => void;

const listeners = new Set<FinaleListener>();

let live = false;

/**
 * Called at the end of every canvas frame, after `finale` has been written. Same
 * contract as `flushFlight`, except that listeners only hear about it while the
 * ending plays, and once more when it has been left.
 */
export function flushFinale(): void {
  const playing = useFinale.getState().phase !== FinalePhase.Idle;
  if (!playing && !live) return;
  live = playing;
  for (const listener of listeners) listener(finale);
}

export function subscribeFinale(listener: FinaleListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
