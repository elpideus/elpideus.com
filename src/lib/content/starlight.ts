/**
 * How old the light on this map is.
 *
 * Every star here is a real one, so its light really did set off in a year that
 * can be named. That single fact is what the captions, the year readout and the
 * flights between stars are built on, which is why the distances live here with
 * their sources instead of being typed into copy.
 *
 * Distances are in light-years, from the parallaxes and distances listed on
 * each star's Wikipedia article in December 2026. Nearby stars are known well
 * enough to name a year. Further out the measurement itself is off by decades,
 * so those are rounded and introduced with "around": a precise year would be a
 * made up one.
 *
 * Only the numbers are here. The sentences around them are in each language's `sky.ts`.
 */

import { BIRTH_DATE, CODING_SINCE } from "@/lib/content/profile";
import { StarId } from "@/lib/graph/types";

/** How finely the year a star's light left can honestly be stated. */
export enum LightPrecision {
  /** Known to within a year. */
  Year = "year",
  /** Known to within a decade or a few. */
  Decade = "decade",
  /** Known to within a century or so. */
  Century = "century",
}

interface StarDistance {
  readonly lightYears: number;
  readonly precision: LightPrecision;
}

export const STAR_DISTANCE: Record<StarId, StarDistance> = {
  [StarId.Sirius]: { lightYears: 8.6, precision: LightPrecision.Year },
  [StarId.Vega]: { lightYears: 25.04, precision: LightPrecision.Year },
  [StarId.Polaris]: { lightYears: 446.5, precision: LightPrecision.Decade },
  [StarId.Betelgeuse]: { lightYears: 548, precision: LightPrecision.Century },
  [StarId.Rigel]: { lightYears: 848, precision: LightPrecision.Century },
  [StarId.Antares]: { lightYears: 554, precision: LightPrecision.Century },
  [StarId.Aldebaran]: { lightYears: 66.6, precision: LightPrecision.Decade },
  [StarId.Proxima]: { lightYears: 4.247, precision: LightPrecision.Year },
  [StarId.Canopus]: { lightYears: 309, precision: LightPrecision.Decade },
  [StarId.Bellatrix]: { lightYears: 252, precision: LightPrecision.Decade },
  [StarId.Saiph]: { lightYears: 647, precision: LightPrecision.Century },
  [StarId.Alnitak]: { lightYears: 1262, precision: LightPrecision.Century },
  [StarId.Alnilam]: { lightYears: 1252, precision: LightPrecision.Century },
  [StarId.Mintaka]: { lightYears: 1246, precision: LightPrecision.Century },
  [StarId.Deneb]: { lightYears: 2029, precision: LightPrecision.Century },
  [StarId.Spica]: { lightYears: 250, precision: LightPrecision.Decade },
  [StarId.Arcturus]: { lightYears: 36.7, precision: LightPrecision.Year },
};

const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

/** A moment as a decimal year, so half of 2026 is 2026.5. */
export function decimalYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return date.getUTCFullYear() + (date.getTime() - start) / MS_PER_YEAR;
}

/**
 * The year a star's light left it, as a number for the readout to roll to.
 * Rounded to what the measurement supports.
 */
export function lightLeftYear(id: StarId, now: Date = new Date()): number {
  const { lightYears, precision } = STAR_DISTANCE[id];
  return statedYear(decimalYear(now) - lightYears, precision);
}

/**
 * The other end of the same journey: the year in which the light leaving a star
 * tonight reaches us. The ending is built on this one.
 */
export function lightArrivesYear(id: StarId, now: Date = new Date()): number {
  const { lightYears, precision } = STAR_DISTANCE[id];
  return statedYear(decimalYear(now) + lightYears, precision);
}

/** A year as finely as the distance behind it is known. */
function statedYear(year: number, precision: LightPrecision): number {
  return precision === LightPrecision.Year ? Math.floor(year) : Math.round(year / 10) * 10;
}

/** How many years either way a distance may be wrong, at the most. */
const DOUBT: Record<LightPrecision, number> = {
  [LightPrecision.Year]: 1,
  [LightPrecision.Decade]: 30,
  [LightPrecision.Century]: 150,
};

/**
 * Whether the light arriving tonight certainly left before a moment, given as a
 * decimal year. For sentences that have to be true whatever the measurement hides.
 */
export function lightLeftBefore(id: StarId, moment: number, now: Date = new Date()): boolean {
  const { lightYears, precision } = STAR_DISTANCE[id];
  return decimalYear(now) - lightYears + DOUBT[precision] < moment;
}

/** How a star's year can be said. */
export enum YearKind {
  /** "2001". */
  Exact = "exact",
  /** "around 1480". */
  Around = "around",
  /** "2,000 years ago", for light older than any year people have a picture of. */
  Ago = "ago",
}

const FIRST_NAMED_YEAR = 100;

export function yearKind(id: StarId, now: Date = new Date()): YearKind {
  if (lightLeftYear(id, now) < FIRST_NAMED_YEAR) return YearKind.Ago;
  return STAR_DISTANCE[id].precision === LightPrecision.Year ? YearKind.Exact : YearKind.Around;
}

/** What a year has to do with Stefan, when it is close enough to be worth saying. */
export type PersonalNote =
  | { readonly kind: "before-birth"; readonly years: number }
  | { readonly kind: "born" }
  | { readonly kind: "first-code" }
  | { readonly kind: "after-first-code"; readonly years: number };

/**
 * Ties a year to something that happened to him. Computed, never written down, because
 * the light arriving next year left a year later.
 */
export function personalNote(year: number): PersonalNote | null {
  const beforeBirth = BIRTH_DATE.getUTCFullYear() - year;
  if (beforeBirth > 0 && beforeBirth <= 15) return { kind: "before-birth", years: beforeBirth };
  if (beforeBirth === 0) return { kind: "born" };

  const coding = year - CODING_SINCE;
  if (coding === 0) return { kind: "first-code" };
  if (coding > 0 && coding <= 3) return { kind: "after-first-code", years: coding };
  return null;
}

/** A distance rounded to what the measurement is good for, so no digit claims too much. */
export function roundedDistance(id: StarId): number {
  const { lightYears } = STAR_DISTANCE[id];
  if (lightYears < 100) return Number(lightYears.toFixed(1));
  const step = lightYears < 1000 ? 10 : 100;
  return Math.round(lightYears / step) * step;
}

/** From here on a distance is introduced with "about". */
export function isRoughDistance(id: StarId): boolean {
  return STAR_DISTANCE[id].lightYears >= 100;
}
