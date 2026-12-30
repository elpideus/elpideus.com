"use client";

/**
 * Turning sound on and off, for the control and for anything else that is allowed to.
 */

import { Cue, type SampleCue } from "./cues";
import { engine, startEngine } from "./engine";
import { sfx } from "./sfx";
import { SoundStatus, useSound } from "./store";

/** Everything short, in the order it is likely to be needed. */
const SAMPLE_ORDER: readonly SampleCue[] = [
  Cue.Ignite,
  Cue.Press,
  Cue.Hover,
  Cue.Flight,
  Cue.Arrive,
  Cue.Open,
  Cue.Close,
];

/**
 * Must run inside a click, a tap or a key press, all the way down: browsers let a
 * page make its first sound only while that event is being handled.
 */
export function turnSoundOn(): void {
  const { volume, setStatus } = useSound.getState();
  const first = engine() === null;
  if (!startEngine(volume)) {
    setStatus(SoundStatus.Unavailable);
    return;
  }
  setStatus(SoundStatus.On);
  if (first) void loadSamples();
  else engine()?.open(false);
}

export function turnSoundOff(): void {
  useSound.getState().setStatus(SoundStatus.Off);
  engine()?.close();
}

/** One at a time, so the music and the scene keep the connection to themselves. */
async function loadSamples(): Promise<void> {
  for (const cue of SAMPLE_ORDER) await engine()?.sampler.load(cue);
}

/** Later than this the light has already been and gone, and its sound would be about nothing. */
const TOO_LATE_MS = 350;
/** The shortest run up to the loudest moment that is still a swell and not a bang. */
const LEAST_SWELL_SECONDS = 0.12;

/**
 * The sound of the eclipse breaking, loudest at `flareAt` on the page's clock. It may
 * be asked for in the same breath as the engine, so it waits for itself to be decoded.
 */
export async function igniteAt(flareAt: number): Promise<void> {
  await engine()?.sampler.load(Cue.Ignite);
  const left = flareAt - performance.now();
  if (left < -TOO_LATE_MS) return;
  sfx.play(Cue.Ignite, { peakIn: Math.max(left / 1000, LEAST_SWELL_SECONDS) });
}
