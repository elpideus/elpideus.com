/**
 * What "Your star" knows without a language: how far back it can answer, and how the
 * names in the catalogue are set. Its sentences are in each language's `sky.ts`.
 *
 * This module knows nothing of the list of stars, only the shape of one, because the
 * question is asked in places that must not load the list.
 */

import { decimalYear } from "@/lib/content/starlight";

/** The oldest year the stars can answer for. */
export const FIRST_YEAR = 1916;
/** Where the figure starts. Not a guess about whoever is looking at it. */
export const START_YEAR = 1995;

/** The name as it is set: the list has it as the catalogue does, with a typewriter's apostrophe. */
export function catalogueName(name: string): string {
  return name.replaceAll("'", "\u2019");
}

/** A moment without a time zone in it: which year it is, for the figure to stop at. */
export function thisYear(now: Date = new Date()): number {
  return Math.floor(decimalYear(now));
}

/** When the light that left a star in somebody's first year gets here, for whoever is too young. */
export function arrivesForBirth(birthYear: number, lightYears: number): number {
  // Somebody is born in the middle of their year, give or take, and so was that light.
  return Math.round(birthYear + 0.5 + lightYears);
}
