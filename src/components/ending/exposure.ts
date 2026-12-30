/**
 * How bright anything written in the ending is, worked out from the clock.
 *
 * Everywhere else on the site an arrival is a CSS animation that is started once.
 * Here nothing is started: a word that belongs to second 15.6 is asked for its
 * brightness on every frame, so it cannot drift from the music, and a tab that was
 * hidden for a minute comes back with the right words in it.
 *
 * An element says when it is lit with `data-from` and, if it goes dark again,
 * `data-to`, both in seconds.
 */

import { clamp } from "@/lib/three/math";

/** Seconds from dark to lit, and back. */
const RISE = 1.3;
const FALL = 0.75;

/** The curve of `--ease-expose` going up, and a plain dissolve coming down. */
export function exposureAt(elapsed: number, from: number, to = Infinity): number {
  const rising = clamp((elapsed - from) / RISE, 0, 1);
  const falling = clamp((to - elapsed) / FALL, 0, 1);
  return (1 - (1 - rising) ** 4) * falling * falling * (3 - 2 * falling);
}

/** Writes a brightness. What cannot be seen cannot be reached either. */
export function light(element: HTMLElement, amount: number): void {
  element.style.opacity = amount.toFixed(3);
  element.style.visibility = amount > 0 ? "" : "hidden";
}

interface Part {
  readonly element: HTMLElement;
  readonly from: number;
  readonly to: number;
  shown: number;
}

/** Every timed element under a root, written together. */
export class Exposures {
  private readonly parts: Part[];

  constructor(root: HTMLElement) {
    this.parts = [...root.querySelectorAll<HTMLElement>("[data-from]")].map((element) => ({
      element,
      from: Number(element.dataset.from),
      to: element.dataset.to ? Number(element.dataset.to) : Infinity,
      shown: -1,
    }));
  }

  write(elapsed: number): void {
    for (const part of this.parts) {
      const amount = exposureAt(elapsed, part.from, part.to);
      if (amount === part.shown) continue;
      part.shown = amount;
      light(part.element, amount);
    }
  }
}
