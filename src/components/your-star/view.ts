"use client";

/**
 * Where a visitor is in "Your star", and how they move through it.
 *
 * The address is the state: `/your-star` asks, `/your-star/altair` shows Altair (in
 * another language, its words for them), and anything else means this is closed. The browser's own buttons therefore work, and
 * there is no second idea of where we are to keep in step with the first. Addresses
 * are written through the history API, like those of the map, so the sky is never
 * torn down.
 *
 * The year a visitor was born is personal. It is kept here, in the memory of this
 * page, next to what the sky answered, and nowhere else: not in the address, not in
 * the history entry, not in storage.
 */

import { create } from "zustand";

import { START_YEAR } from "@/lib/content/yourStarCopy";
import type { YourStar } from "@/lib/content/yourStars";
import { spokenLanguage } from "@/lib/i18n/language";
import { starPath, yourStarFromPath, yourStarPath } from "@/lib/seo/routes";
import { useJourney } from "@/lib/state/journey";
import type { StarMatch } from "@/lib/yourStar";

export interface YourStarView {
  readonly open: boolean;
  /** The star in the address, if there is one. */
  readonly slug: string | null;
}

const CLOSED: YourStarView = { open: false, slug: null };

export function yourStarView(path: string): YourStarView {
  const place = yourStarFromPath(path);
  return place ? { open: true, slug: place.slug } : CLOSED;
}

export interface Answer extends StarMatch {
  readonly birthYear: number;
}

interface YourStarState {
  /** Every star this page has met, so that an address can be turned back into one. */
  readonly known: ReadonlyMap<string, YourStar>;
  /** What the figure shows. */
  readonly year: number;
  readonly answer: Answer | null;
  meet: (...stars: readonly YourStar[]) => void;
  setYear: (year: number) => void;
  setAnswer: (answer: Answer) => void;
}

export const useYourStar = create<YourStarState>((set, get) => ({
  known: new Map(),
  year: START_YEAR,
  answer: null,
  meet(...stars) {
    const { known } = get();
    if (stars.every((star) => known.has(star.slug))) return;
    set({ known: new Map([...known, ...stars.map((star) => [star.slug, star] as const)]) });
  },
  setYear(year) {
    if (get().year !== year) set({ year });
  },
  setAnswer(answer) {
    get().meet(...answer.stars);
    set({ answer });
  },
}));

/* ------------------------------------------------------------- history --- */

/**
 * What an entry remembers: how many steps back the site is. Nothing for somebody who
 * came in through a link, who has no site behind them yet.
 */
interface Entry {
  readonly steps?: number;
}

function entry(): Entry {
  return (window.history.state as Entry | null) ?? {};
}

/** Marks an entry the router made, when the visitor came here from somewhere on the site. */
export function rememberWayBack(): void {
  if (entry().steps !== undefined) return;
  window.history.replaceState({ ...window.history.state, steps: 1 }, "");
}

function go(path: string): void {
  if (path === window.location.pathname) return;
  const { open } = yourStarView(window.location.pathname);
  const { steps } = entry();
  const next: Entry = !open ? { steps: 1 } : steps === undefined ? {} : { steps: steps + 1 };
  window.history.pushState(next, "", path);
}

export function askBirthYear(): void {
  go(yourStarPath(spokenLanguage()));
}

export function showStar(star: YourStar): void {
  useYourStar.getState().meet(star);
  go(yourStarPath(spokenLanguage(), star.slug));
}

/** Back to wherever this was opened from, or into the site for whoever came straight here. */
export function leaveYourStar(): void {
  const { steps } = entry();
  if (steps) window.history.go(-steps);
  else window.history.pushState(null, "", starPath(useJourney.getState().focus, spokenLanguage()));
}
