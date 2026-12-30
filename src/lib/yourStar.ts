/**
 * Finds the star whose light has been travelling for as long as someone has
 * been alive. Pure arithmetic over `YOUR_STARS`: nothing is stored or sent.
 */

import { decimalYear } from "@/lib/content/starlight";
import { YOUR_STARS, type YourStar } from "@/lib/content/yourStars";

/** How well the sky could answer. */
export enum StarMatchKind {
  /** The light arriving now left in the year asked for. */
  Exact = "exact",
  /** No star sits at exactly that distance; this one is the closest. */
  Nearest = "nearest",
  /** Born too recently for any star but the Sun and the ones on the map. */
  TooYoung = "too-young",
  /** Older than the list reaches; the farthest star answers. */
  Farther = "farther",
}

export interface StarMatch {
  readonly kind: StarMatchKind;
  /** Best first. More than one when several stars share the year. */
  readonly stars: readonly YourStar[];
}

/** Magnitude the eye can reach under a dark sky. */
const NAKED_EYE_LIMIT = 6;
/** Latitude of Ostuni, in degrees. */
const OSTUNI_LATITUDE = 40.73;

/** The year the light arriving now left the star. */
export function yearLightLeft(star: YourStar, now: Date = new Date()): number {
  return Math.floor(decimalYear(now) - star.lightYears);
}

/** The year the light leaving the star tonight will arrive. */
export function yearLightArrives(star: YourStar, now: Date = new Date()): number {
  return Math.floor(decimalYear(now) + star.lightYears);
}

/** Brightest first: a star that is easy to find makes the better gift. */
export function findYourStar(birthYear: number, now: Date = new Date()): StarMatch {
  const exact = YOUR_STARS.filter((star) => yearLightLeft(star, now) === birthYear);
  if (exact.length > 0) {
    return { kind: StarMatchKind.Exact, stars: exact.sort((a, b) => a.magnitude - b.magnitude) };
  }

  const age = decimalYear(now) - (birthYear + 0.5);
  const nearest = YOUR_STARS.reduce((best, star) =>
    Math.abs(star.lightYears - age) < Math.abs(best.lightYears - age) ? star : best,
  );
  if (nearest === YOUR_STARS[0] && age < nearest.lightYears) {
    return { kind: StarMatchKind.TooYoung, stars: [nearest] };
  }
  if (nearest === YOUR_STARS[YOUR_STARS.length - 1] && age > nearest.lightYears) {
    return { kind: StarMatchKind.Farther, stars: [nearest] };
  }
  return { kind: StarMatchKind.Nearest, stars: [nearest] };
}

export function getYourStar(slug: string): YourStar | undefined {
  return YOUR_STARS.find((star) => star.slug === slug);
}

/** Whether it can be seen without binoculars. */
export function isNakedEye(star: YourStar): boolean {
  return star.magnitude <= NAKED_EYE_LIMIT;
}

/** Whether it ever climbs above the horizon at Ostuni. */
export function risesOverOstuni(star: YourStar): boolean {
  return star.dec > OSTUNI_LATITUDE - 90;
}
