/**
 * Decides how many pixels this machine can afford.
 *
 * Guessing from core counts and user agents is wrong in both directions, so the
 * scene starts at the display's own resolution and watches the clock. Frames
 * that keep arriving late lower it one step. Going back up is only tried after a
 * long quiet stretch and only in the middle of a flight, when nothing on screen
 * is still, and a step that failed once is not tried again.
 */

import { clamp } from "./math";

/** Shares of full resolution. Under half, softness costs more than it buys. */
const STEPS = [1, 0.86, 0.74, 0.62, 0.52] as const;
/** Frames judged together: long enough to forgive a hiccup, short enough to help. */
const WINDOW = 40;
/** A frame is late when it takes this much longer than the display's own. */
const LATE = 1.45;
const TOO_MANY_LATE = 0.3;
const QUIET_SECONDS = 9;
/** Fastest display this is tuned for: no one needs a star map at 240 frames. */
const FASTEST = 1 / 125;
const SLOWEST = 1 / 58;

export class ResolutionGovernor {
  private step = 0;
  private ceiling = 0;
  private frames = 0;
  private late = 0;
  private quiet = 0;
  private best = SLOWEST;
  private tested = false;

  get scale(): number {
    return STEPS[this.step];
  }

  /** `delta` is the raw time since the last frame, in seconds. */
  watch(delta: number, flying: boolean): void {
    // A long gap is a hidden tab or a breakpoint, not a slow GPU.
    if (delta <= 0 || delta > 0.25) return;

    // The shortest frames say how fast the display runs.
    this.best = clamp(Math.min(this.best * 1.0005, delta), FASTEST, SLOWEST);
    this.frames += 1;
    if (delta > Math.max(this.best, 1 / 75) * LATE) this.late += 1;
    if (this.frames < WINDOW) return;

    const share = this.late / this.frames;
    this.frames = 0;
    this.late = 0;

    if (share > TOO_MANY_LATE) {
      this.quiet = 0;
      if (this.step < STEPS.length - 1) {
        this.step += 1;
        // A step up that did not hold is the limit of this machine.
        if (this.tested) this.ceiling = this.step;
      }
      this.tested = false;
      return;
    }

    this.quiet += WINDOW * this.best;
    if (this.quiet > QUIET_SECONDS && flying && this.step > this.ceiling) {
      this.step -= 1;
      this.quiet = 0;
      this.tested = true;
    }
  }
}
