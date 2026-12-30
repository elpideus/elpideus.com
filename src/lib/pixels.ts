/**
 * A whole pixel of the screen. The browser draws a moving layer in tiles, not all of them in
 * the same frame, and each keeps the fraction of a pixel the layer stood at in its own. At rest
 * two of them then disagree, and there is a step through the letters where they meet. With no
 * fraction to keep they always agree, and the words are as sharp as if they had never moved.
 */
export function onPixels(value: number): number {
  return Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;
}
