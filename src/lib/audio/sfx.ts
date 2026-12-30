"use client";

/**
 * The one thing other components need to know about sound.
 *
 *   sfx.play(Cue.Press)
 *   sfx.step(4)          a note of the scale, for the scene track
 *
 * Both do nothing at all when sound is off, so nobody has to ask first. Most
 * components do not even need these: every link and button already answers to the
 * pointer through `director.ts`. An element says otherwise with a data attribute:
 * `data-sound="off"` for silence, `data-sound-step="4"` for its place on the scale.
 */

import { Cue, scaleRate, type SampleCue } from "./cues";
import { engine, type Playing, type SampleOptions } from "./engine";
import { SoundStatus, useSound } from "./store";

/** Shortest time between two hovers, so a sweep across a list is a ripple and not a rattle. */
const HOVER_REST_MS = 70;
/** Hovers closer than this get quieter the more of them there are. */
const HOVER_CROWD_MS = 320;

let lastHover = -Infinity;
let crowd = 0;

function audible(): boolean {
  return useSound.getState().status === SoundStatus.On;
}

/** Level for the next hover, or null when it has come too soon. */
function hoverLevel(): number | null {
  const now = performance.now();
  const since = now - lastHover;
  if (since < HOVER_REST_MS) return null;
  crowd = since < HOVER_CROWD_MS ? Math.min(crowd + 1, 6) : 0;
  lastHover = now;
  return 0.9 ** crowd;
}

export const sfx = {
  play(cue: SampleCue, options: SampleOptions = {}): Playing | null {
    if (!audible()) return null;
    if (cue !== Cue.Hover) return engine()?.sampler.play(cue, options) ?? null;
    const level = hoverLevel();
    if (level === null) return null;
    return engine()?.sampler.play(cue, { ...options, level: level * (options.level ?? 1) }) ?? null;
  },

  /** A note of E flat minor pentatonic, the key of the score. Step 0 is the lowest. */
  step(index: number): void {
    sfx.play(Cue.Hover, { rate: scaleRate(index), level: 1.5 });
  },
} as const;
