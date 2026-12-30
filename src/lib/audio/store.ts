"use client";

/**
 * Whether the site makes a sound, and how loud.
 *
 * Holds the visitor's choice and nothing that moves on its own: levels for the
 * meter are read straight from the engine by whoever draws them. The choice is
 * kept between visits, but a browser will not play anything until it has been
 * clicked, so a returning visitor who left it on starts out `Waiting`.
 */

import { create } from "zustand";

export enum SoundStatus {
  /** Never asked for, or turned off. */
  Off = "off",
  /** On last time. Starts again with the click that opens the site, and only with that one. */
  Waiting = "waiting",
  On = "on",
  /** The browser refused. The control says so and stays out of the way. */
  Unavailable = "unavailable",
}

const VOLUME_KEY = "elpideus.sound.volume";
const ON_KEY = "elpideus.sound.on";
export const DEFAULT_VOLUME = 70;
/** Below this, turning sound on would seem to have done nothing. */
export const FAINTEST_VOLUME = 5;
/** What it is turned on at instead. */
const AUDIBLE_VOLUME = 40;

interface SoundState {
  status: SoundStatus;
  /** 0 to 100. */
  volume: number;
  /** Whether the visitor has ever chosen, one way or the other, this visit or an earlier one. */
  met: boolean;
  /** Whether it was off when they last left. Fixed for the visit, unlike the rest. */
  silentBefore: boolean;
  setStatus: (status: SoundStatus) => void;
  setVolume: (volume: number) => void;
  /** They were asked and would rather not. Remembered, and not asked again. */
  decline: () => void;
  /** Reads what was chosen last time. Only possible in the browser, so not at creation. */
  recall: () => void;
}

function store(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode. The choice lasts for the visit, which is all it has to.
  }
}

function recalled(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const useSound = create<SoundState>((set, get) => ({
  status: SoundStatus.Off,
  volume: DEFAULT_VOLUME,
  met: false,
  silentBefore: false,

  setStatus(status) {
    const state = get();
    if (state.status === status) return;
    const silent = status === SoundStatus.On && state.volume < FAINTEST_VOLUME;
    set({
      status,
      met: state.met || status === SoundStatus.On,
      volume: silent ? AUDIBLE_VOLUME : state.volume,
    });
    if (status === SoundStatus.On) store(ON_KEY, "true");
    if (status === SoundStatus.Off) store(ON_KEY, "false");
  },

  setVolume(volume) {
    const next = Math.min(Math.max(Math.round(volume), 0), 100);
    if (get().volume === next) return;
    set({ volume: next });
    store(VOLUME_KEY, String(next));
  },

  decline() {
    set({ status: SoundStatus.Off, met: true });
    store(ON_KEY, "false");
  },

  recall() {
    const stored = recalled(VOLUME_KEY);
    const volume = stored === null || stored === "" ? NaN : Number(stored);
    const on = recalled(ON_KEY);
    set({
      volume: Number.isFinite(volume) ? Math.min(Math.max(volume, 0), 100) : DEFAULT_VOLUME,
      met: on !== null,
      silentBefore: on === "false",
      status: on === "true" ? SoundStatus.Waiting : get().status,
    });
  },
}));
