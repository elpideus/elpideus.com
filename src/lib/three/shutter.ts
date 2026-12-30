/**
 * How much light reaches the film.
 *
 * Every time the picture brightens, darkens or passes through black, it is done
 * here, so that two of those at once can never fight: the opening, the cut to and
 * from a visitor's own star, and coming back from the black at the end of the ending.
 */

import { clamp } from "./math";

/** The opening starts from this much light and takes this long, in seconds. */
const OPENING_FROM = 0.25;

export class Shutter {
  private openedAt: number | null = null;
  private openingMs = 1;
  private closedAt: number | null = null;
  private darkMs = 1;
  private lightMs = 1;
  private onDark: (() => void) | null = null;
  private raisedAt: number | null = null;
  private raisedFrom = 0;
  private raiseMs = 1;

  /** Brightens from the first frame of the site. */
  open(now: number, ms: number): void {
    this.openedAt = now;
    this.openingMs = ms;
  }

  /** Goes to black, calls `onDark` once there, and comes back. */
  close(now: number, darkMs: number, lightMs: number, onDark: () => void): void {
    this.closedAt = now;
    this.darkMs = darkMs;
    this.lightMs = lightMs;
    this.onDark = onDark;
  }

  /** Brings the light back from wherever it is. */
  raise(now: number, from: number, ms: number): void {
    this.raisedAt = now;
    this.raisedFrom = from;
    this.raiseMs = ms;
  }

  /** True until the dark has been reached and whatever waited for it has happened. */
  get closing(): boolean {
    return this.onDark !== null;
  }

  /** Call once a frame, before anything is placed: this is where `onDark` runs. */
  update(now: number): void {
    if (this.closedAt === null) return;
    const elapsed = now - this.closedAt;
    if (this.onDark && elapsed >= this.darkMs) {
      const act = this.onDark;
      this.onDark = null;
      act();
    }
    if (elapsed >= this.darkMs + this.lightMs) this.closedAt = null;
  }

  /** Exposure right now, 0 to 1. */
  light(now: number): number {
    let light = 1;
    if (this.openedAt !== null) {
      const t = clamp((now - this.openedAt) / this.openingMs, 0, 1);
      light = 1 - (1 - OPENING_FROM) * Math.pow(1 - t, 3);
    }
    if (this.raisedAt !== null) {
      const t = clamp((now - this.raisedAt) / this.raiseMs, 0, 1);
      light *= this.raisedFrom + (1 - this.raisedFrom) * t * t * (3 - 2 * t);
      if (t >= 1) this.raisedAt = null;
    }
    if (this.closedAt !== null) {
      const elapsed = now - this.closedAt;
      light *=
        elapsed < this.darkMs
          ? 1 - elapsed / this.darkMs
          : clamp((elapsed - this.darkMs) / this.lightMs, 0, 1);
    }
    return light;
  }
}
