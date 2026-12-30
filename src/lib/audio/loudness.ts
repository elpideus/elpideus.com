/**
 * Turning a position on a slider into a level.
 *
 * The ear hears power laws: by Stevens' law loudness grows with amplitude to the
 * 0.6, so a slider wired straight to a gain spends most of its travel doing
 * nothing. Undoing the exponent makes half way sound half as loud.
 */

const STEVENS = 0.6;

export const LOUDEST = 100;

/** Slider position, 0 to 100, as a gain. */
export function volumeToGain(volume: number): number {
  const share = Math.min(Math.max(volume / LOUDEST, 0), 1);
  return share ** (1 / STEVENS);
}

export function decibelsToGain(decibels: number): number {
  return 10 ** (decibels / 20);
}

/**
 * Moves a parameter without a step, however often it is called.
 *
 * `setTargetAtTime` starts from whatever the value happens to be at that instant,
 * so a hand dragging a slider can send a new target every few milliseconds and
 * the curve simply bends. Scheduled ramps would have to be told where to start
 * from, and browsers disagree about what they report for that. It covers 95% of
 * the way in `seconds`.
 */
export function glide(
  param: AudioParam,
  target: number,
  seconds: number,
  context: BaseAudioContext,
): void {
  const now = context.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(target, now, Math.max(seconds / 3, 0.001));
}

const CURVE_POINTS = 64;
const RISE = Float32Array.from({ length: CURVE_POINTS }, (_, i) => {
  const t = i / (CURVE_POINTS - 1);
  return t * t * (3 - 2 * t);
});

/** Brings a gain up from silence once, slowly at first, like light. */
export function expose(gain: AudioParam, seconds: number, context: BaseAudioContext): void {
  const now = context.currentTime;
  gain.cancelScheduledValues(0);
  gain.setValueAtTime(0, now);
  gain.setValueCurveAtTime(RISE, now + 0.001, seconds);
}
