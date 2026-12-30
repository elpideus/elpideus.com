"use client";

/**
 * Where the sound control is: under the name, on its way, or in its corner.
 *
 * It leaves when the eclipse breaks, unless a hand is on it. Someone who has just
 * found the volume should not have to chase it, so it waits for them, within
 * reason, and goes once they have let go.
 */

import { useEffect, useState, type RefObject } from "react";

import { OpeningPhase, useOpening } from "@/lib/state/opening";

export enum Place {
  /** Under the name, with the words and the slider to its right. */
  Opening = "opening",
  /** Still there, folding itself up for the journey. */
  Leaving = "leaving",
  Travelling = "travelling",
  /** In the corner, opening out to the left. */
  Docked = "docked",
}

/** Folding up. Matches the quick fade in `sound.css`. */
const FOLD_MS = 160;
/** Matches the travel in `sound.css`. */
const TRAVEL_MS = 1100;
const LONGEST_WAIT_MS = 3500;
/** A pointer that is only resting on it is usually the one that just clicked to come in. */
const RESTING_WAIT_MS = 900;
const LOOK_EVERY_MS = 80;

/** True while a pointer is over the control or a finger is holding it. */
export function inHand(control: HTMLElement | null): boolean {
  if (!control) return false;
  const hovers = window.matchMedia("(hover: hover)").matches;
  return control.matches(hovers ? ":hover, :active" : ":active");
}

export function usePlace(control: RefObject<HTMLElement | null>): Place {
  const [place, setPlace] = useState(() =>
    useOpening.getState().phase === OpeningPhase.Open ? Place.Docked : Place.Opening,
  );
  const released = useOpening((state) => state.phase !== OpeningPhase.Loading);

  useEffect(() => {
    if (!released) return;
    let timer = 0;
    const later = (step: () => void, ms: number) => {
      timer = window.setTimeout(step, ms);
    };
    const since = performance.now();
    const leave = () => {
      const patience = control.current?.matches(":active") ? LONGEST_WAIT_MS : RESTING_WAIT_MS;
      if (inHand(control.current) && performance.now() - since < patience) {
        later(leave, LOOK_EVERY_MS);
        return;
      }
      setPlace((now) => (now === Place.Docked ? now : Place.Leaving));
      later(() => {
        setPlace((now) => (now === Place.Docked ? now : Place.Travelling));
        later(() => setPlace(Place.Docked), TRAVEL_MS);
      }, FOLD_MS);
    };
    leave();
    return () => window.clearTimeout(timer);
  }, [control, released]);

  return place;
}
