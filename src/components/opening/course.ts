/**
 * How far round the rim the light is drawn to be, as pure functions of time.
 *
 * Real progress arrives in jumps and stalls, and the main thread that would
 * smooth it is the same one that is busy loading. So nothing is smoothed frame by
 * frame here. Each time something real arrives, a whole course is plotted from
 * where the light is now, at the speed it now has, to what has truly been loaded,
 * and handed to the compositor as finished keyframes. The light keeps gliding
 * even if the page then freezes, and it can never be ahead of the truth.
 */

export interface Point {
  /** Share of the way round, 0 to 1. */
  readonly at: number;
  /** Share per second. */
  readonly speed: number;
}

export interface Course {
  /** Seconds until it has arrived, near enough. */
  readonly duration: number;
  readonly sample: (seconds: number) => Point;
}

/** How eagerly the light follows what has loaded. Low, so that a stall is never seen as one. */
const PULL = 2.6;

/** Eases towards a target that may move again, without ever passing it. */
export function followCourse(from: Point, target: number): Course {
  const gap = Math.max(target - from.at, 0);
  // Any faster than this and a critically damped spring would overshoot.
  const speed = Math.min(Math.max(from.speed, 0), PULL * gap);
  const drive = PULL * gap - speed;
  return {
    duration: 8 / PULL,
    sample(seconds) {
      const fade = Math.exp(-PULL * seconds);
      return {
        at: target - (gap + drive * seconds) * fade,
        speed: (PULL * (gap + drive * seconds) - drive) * fade,
      };
    },
  };
}

/** Closes the ring in exactly `duration` seconds, arriving at rest. */
export function closingCourse(from: Point, duration: number): Course {
  const gap = 1 - from.at;
  // The steepest start that still rises all the way.
  const speed = Math.min(Math.max(from.speed, 0), (3 * gap) / duration);
  return {
    duration,
    sample(seconds) {
      const t = Math.min(Math.max(seconds / duration, 0), 1);
      const run = speed * duration;
      return {
        at: from.at + run * t + (3 * gap - 2 * run) * t ** 2 + (run - 2 * gap) * t ** 3,
        speed: (run + 2 * (3 * gap - 2 * run) * t + 3 * (run - 2 * gap) * t ** 2) / duration,
      };
    },
  };
}

/** Evenly spaced points of a course, for keyframes. */
export function plot(course: Course, steps: number): readonly number[] {
  return Array.from({ length: steps + 1 }, (_, i) =>
    Math.min(course.sample((course.duration * i) / steps).at, 1),
  );
}
