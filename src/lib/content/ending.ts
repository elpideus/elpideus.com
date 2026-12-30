/**
 * The script of the ending: when each line is spoken and where it stands. What it says is
 * in each language's `sky.ts`, cut into rows by hand.
 *
 * Until here light has been arriving from the past. The ending turns that round,
 * and it only works because it is true, so the years are worked out from the
 * distances on the night it is watched, and the two claims about the past are
 * tested against them and have something true to fall back on.
 *
 * Times are seconds on the clock in `state/finale.ts`: when a line starts to
 * expose, and when it is dark again. No line is on screen together with another.
 */

import { BIRTH_DATE } from "@/lib/content/profile";
import { decimalYear, lightArrivesYear, lightLeftBefore } from "@/lib/content/starlight";
import { JOURNEY } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { FINALE_AT } from "@/lib/state/finale";

/** Where a line stands. Chosen for what the camera is showing at that moment. */
export enum LinePlace {
  /** In the right half, level with the middle. */
  Beside = "beside",
  /** Where the opening has its name: under the star on a phone. */
  Under = "under",
  /** High in the frame, so that it is read looking up. */
  Above = "above",
  /** Along the bottom, under the constellation. */
  Below = "below",
}

/** A sentence, cut into rows by hand: at this size a bad break is a mistake. */
export interface Rows {
  readonly rows: readonly string[];
  /** For a phone held upright, where the rows above would not fit. */
  readonly narrowRows?: readonly string[];
}

export interface LinePart extends Rows {
  /** Seconds after the line has started. */
  readonly after: number;
}

export interface EndingLine {
  readonly from: number;
  readonly to: number;
  readonly parts: readonly LinePart[];
  readonly place: LinePlace;
  /** The same on a phone held upright, where the stars stand elsewhere. */
  readonly narrowPlace: LinePlace;
}

/** What a language has to say, line by line. */
export interface EndingScript {
  readonly oldLight: Rows;
  readonly beforeBirth: Rows;
  /** Instead of it, once no star here is older than Stefan. */
  readonly yearsAgo: Rows;
  readonly beforeBooks: Rows;
  readonly centuriesAgo: Rows;
  readonly newLight: Rows;
  readonly takesYears: Rows;
  readonly reachesOstuni: (year: number) => Rows;
  readonly lookingUp: Rows;
}

/** About when Gutenberg finished his Bible, as early as anyone puts it. */
const FIRST_PRINTED_BOOKS = 1450;

/** True when the light of at least one star of the journey set off before a moment. */
function anyLeftBefore(moment: number, now: Date): boolean {
  return JOURNEY.some((id) => lightLeftBefore(id, moment, now));
}

/** The whole script, true on the night of `now`. */
export function endingLines(script: EndingScript, now: Date): readonly EndingLine[] {
  const beforeBirth = anyLeftBefore(decimalYear(BIRTH_DATE), now);
  const beforeBooks = anyLeftBefore(FIRST_PRINTED_BOOKS, now);

  return [
    {
      from: 2,
      to: 7.2,
      parts: [{ after: 0, ...script.oldLight }],
      place: LinePlace.Beside,
      narrowPlace: LinePlace.Under,
    },
    {
      from: 8.4,
      to: 13.4,
      parts: [
        { after: 0, ...(beforeBirth ? script.beforeBirth : script.yearsAgo) },
        { after: 1.5, ...(beforeBooks ? script.beforeBooks : script.centuriesAgo) },
      ],
      place: LinePlace.Beside,
      narrowPlace: LinePlace.Under,
    },
    {
      from: 15.6,
      to: 20.2,
      parts: [{ after: 0, ...script.newLight }],
      place: LinePlace.Beside,
      narrowPlace: LinePlace.Above,
    },
    {
      from: 22,
      to: 27.2,
      parts: [{ after: 0, ...script.takesYears }],
      place: LinePlace.Beside,
      narrowPlace: LinePlace.Under,
    },
    {
      from: 39.2,
      to: 43.8,
      parts: [{ after: 0, ...script.reachesOstuni(lightArrivesYear(StarId.Vega, now)) }],
      place: LinePlace.Below,
      narrowPlace: LinePlace.Below,
    },
    {
      from: 44.6,
      to: 49.4,
      parts: [{ after: 0, ...script.lookingUp }],
      place: LinePlace.Above,
      narrowPlace: LinePlace.Above,
    },
  ];
}

/** A line as a sentence, for whoever is listening. */
export function spokenLine(line: EndingLine): string {
  return line.parts.map((part) => part.rows.join(" ")).join(" ");
}

/** The stretch without words, in which the stars going by say their own years. */
export const PASSING = { from: FINALE_AT.build, to: 35.2 } as const;

/** When each part of the last screen exposes. Black comes first, then the name alone. */
export const CREDITS_AT = {
  name: FINALE_AT.credits,
  role: 52.7,
  actions: 53.6,
  /** The first group. The rest follow it, one at a time. */
  groups: 54.4,
  groupStep: 0.7,
} as const;
