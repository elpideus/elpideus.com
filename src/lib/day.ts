/**
 * A day as a number, counted from 1970 and in UTC. Small enough to send along with a page,
 * and the same for whoever made the page and whoever reads it.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function dayOf(moment: number): number {
  return Math.floor(moment / DAY_MS);
}

export function today(): number {
  return dayOf(Date.now());
}

/** The first moment of it. */
export function momentOf(day: number): Date {
  return new Date(day * DAY_MS);
}
