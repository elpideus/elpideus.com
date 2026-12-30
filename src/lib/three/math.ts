/** Small frame rate independent math helpers shared by the canvas layer. */

/** Clamp a number into a range. */
export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/** Linear interpolation. */
export function lerp(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha;
}

/**
 * Exponential smoothing that behaves the same at any frame rate.
 *
 * `smoothing` is the fraction of the remaining distance left after one second,
 * so smaller values converge faster.
 */
export function damp(current: number, target: number, smoothing: number, delta: number): number {
  return lerp(current, target, 1 - Math.pow(smoothing, delta));
}

/** Eased 0 to 1 between two edges, with no acceleration at either end. */
export function smootherstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Deterministic pseudo random in the 0..1 range, seeded by a number. */
export function hashNoise(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
