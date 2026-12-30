/**
 * How loud the music is right now, as a few bars.
 *
 * Read by whoever draws them, on their own animation frame. Values rise at once
 * and fall slowly, which is what makes a meter look like it is listening rather
 * than flickering.
 */

import { engine } from "./engine";
import { useSound } from "./store";

/**
 * Edges of the bands in hertz. Spaced by ear, and low, because that is where this
 * score lives: there is next to nothing in it above 800.
 */
const EDGES = [50, 130, 240, 400, 900] as const;
export const BANDS = EDGES.length - 1;

/** Each band is weighed to move as much as the others. */
const WEIGHTS: readonly number[] = [1, 1.08, 0.96, 0.92];
/** Above 1, quiet moments sink further and the loud ones stand out. */
const CONTRAST = 1.2;
const FALL_PER_SECOND = 1.6;

const levels = new Float32Array(BANDS);
let spectrum: Uint8Array<ArrayBuffer> | null = null;

/** Updates and returns the bars, each 0 to 1. The array is reused between calls. */
export function readLevels(delta: number): Float32Array {
  const desk = engine();
  if (!desk) return levels.fill(0);
  const { meter, context } = desk;
  spectrum ??= new Uint8Array(meter.frequencyBinCount);
  meter.getByteFrequencyData(spectrum);

  const perBin = context.sampleRate / meter.fftSize;
  // A quiet slider gives a quiet meter, but never one that looks broken.
  const { volume } = useSound.getState();
  const presence = volume === 0 ? 0 : 0.45 + 0.55 * Math.sqrt(volume / 100);
  for (let band = 0; band < BANDS; band += 1) {
    const first = Math.max(Math.round(EDGES[band] / perBin), 1);
    const last = Math.max(Math.round(EDGES[band + 1] / perBin), first + 1);
    let peak = 0;
    for (let bin = first; bin < last; bin += 1) peak = Math.max(peak, spectrum[bin]);
    const value = Math.min((peak / 255) ** CONTRAST * WEIGHTS[band], 1) * presence;
    levels[band] = Math.max(value, levels[band] - FALL_PER_SECOND * delta);
  }
  return levels;
}
