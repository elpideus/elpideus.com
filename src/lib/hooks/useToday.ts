"use client";

/**
 * Which day it is, for every sentence with a year or an age in it.
 *
 * A page is made once a day and handed to everybody, so what it says may be a day older
 * than the browser that reads it, and on New Year's Eve that is a different year. While
 * React takes the page over it has to find the words the server wrote. So the first
 * answer is the day the page was made on, and straight after it is the real one, which
 * is the same on all but a handful of days in a year.
 *
 * A whole day at a time, in UTC, so that everything on the screen changes at once.
 */

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

import { momentOf, today } from "@/lib/day";

/** The day the page was made on. Set once, by the root layout. */
export const MadeOn = createContext<number | null>(null);

/** Nobody has to be woken at midnight: whoever draws next asks again. */
const subscribe = () => () => undefined;

export function useToday(): Date {
  const madeOn = useContext(MadeOn);
  const day = useSyncExternalStore(subscribe, today, () => madeOn ?? today());
  return useMemo(() => momentOf(day), [day]);
}
