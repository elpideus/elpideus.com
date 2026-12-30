/**
 * A year that is turned by hand.
 *
 * It has a place between years and a speed, like the camera: a flick keeps it going
 * for a moment, a key moves it by one, and either way it comes to rest exactly on a
 * year. What is shown is where it is, what is meant is where it is going to stop.
 */

import { clamp } from "@/lib/three/math";

/** How firmly it is drawn to the year it will stop at, in radians per second. */
const PULL = 13;
/** How far a flick carries, in seconds at the speed it was let go. */
const COAST = 0.3;
/** Close enough to be there: years, and years per second. */
const THERE = 0.02;
const STILL = 0.2;
/** The longest step of time worth following. A hidden tab comes back in one. */
const LONGEST_STEP = 1 / 20;

export interface YearDialOptions {
  readonly least: number;
  readonly most: number;
  readonly start: number;
  /** The year to draw. Called only when it is another one. */
  readonly onTurn: (year: number) => void;
  /** The year that is meant, as soon as it is known. */
  readonly onAim: (year: number) => void;
}

export class YearDial {
  private place: number;
  private speed = 0;
  private aim: number;
  private shown: number;
  private held = false;
  private frame = 0;
  private before = 0;

  constructor(private readonly options: YearDialOptions) {
    this.place = this.aim = this.shown = this.within(options.start);
  }

  get year(): number {
    return this.aim;
  }

  /** On by a number of years, from wherever it was already going. */
  turn(by: number): void {
    this.aimAt(this.aim + by);
  }

  /** There at once, for a year that was typed and is on the screen already. */
  jump(year: number): void {
    this.aimAt(year);
    this.land();
  }

  grab(): void {
    this.held = true;
    this.speed = 0;
    this.stop();
  }

  /** Follows the hand. `speed` is in years per second, for when it lets go. */
  drag(by: number, speed: number): void {
    this.place = clamp(this.place + by, this.options.least, this.options.most);
    this.speed = speed;
    this.draw();
    this.setAim(Math.round(this.place));
  }

  release(): void {
    this.held = false;
    this.aimAt(Math.round(this.place + this.speed * COAST));
  }

  stop(): void {
    window.cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private aimAt(year: number): void {
    this.setAim(this.within(year));
    if (this.frame || this.held) return;
    this.before = performance.now();
    this.frame = window.requestAnimationFrame(this.follow);
  }

  private setAim(year: number): void {
    if (year === this.aim) return;
    this.aim = year;
    this.options.onAim(year);
  }

  private readonly follow = (now: number): void => {
    const step = clamp((now - this.before) / 1000, 0, LONGEST_STEP);
    this.before = now;
    // Critically damped: it arrives as fast as it can without going past.
    this.speed += (PULL * PULL * (this.aim - this.place) - 2 * PULL * this.speed) * step;
    this.place += this.speed * step;
    if (Math.abs(this.aim - this.place) < THERE && Math.abs(this.speed) < STILL) {
      this.land();
      return;
    }
    this.draw();
    this.frame = window.requestAnimationFrame(this.follow);
  };

  private land(): void {
    this.stop();
    this.place = this.aim;
    this.speed = 0;
    this.draw();
  }

  private draw(): void {
    const year = this.within(this.place);
    if (year === this.shown) return;
    this.shown = year;
    this.options.onTurn(year);
  }

  private within(year: number): number {
    return Math.round(clamp(year, this.options.least, this.options.most));
  }
}
