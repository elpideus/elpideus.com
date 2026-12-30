"use client";

/**
 * The browser's Back button, on a page that never navigates. Used by both builds.
 *
 * Scrolling from scene to scene rewrites the address and leaves no trail. A click or a
 * tap is a step: it gets an entry of its own, so Back undoes it, and on a phone lands on
 * the pixel the tap was made from. The map is a step as well, because Back is how
 * anything that fills the screen is put away.
 *
 * The addresses themselves are still written by `usePathRoute`. This only has to be
 * there first, and it is: whoever mounts both calls this one before the other.
 */

import { useLayoutEffect } from "react";

import { getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { spokenLanguage } from "@/lib/i18n/language";
import { starFromPath, starPath } from "@/lib/seo/routes";
import { TravelIntent, useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";

/** What an entry of the history remembers, next to what Next.js keeps in there. */
interface Step {
  /** How far down the page was when the visitor left it. */
  readonly top?: number;
  /** The scene the tap was made in. */
  readonly from?: StarId;
  /** This entry is the map, open over the scene of the entry before. */
  readonly map?: boolean;
}

const KEY = "step";

function stepIn(state: unknown): Step {
  if (typeof state !== "object" || state === null || !(KEY in state)) return {};
  return (state as { [KEY]?: Step })[KEY] ?? {};
}

function pathOf(star: StarId): string {
  return `${starPath(star, spokenLanguage())}${window.location.search}`;
}

/** Notes the place on the entry about to be left. Its address stays what it is. */
function rememberTop(): void {
  const { history, scrollY } = window;
  const step: Step = { ...stepIn(history.state), top: Math.round(scrollY) };
  history.replaceState({ ...history.state, [KEY]: step }, "");
}

/**
 * Whether the address is one of the map's. Behind `/your-star` the map is opened as a
 * backdrop, and what is written into the history there is somebody else's.
 */
function isOurs(): boolean {
  return starFromPath(window.location.pathname) !== null;
}

let returnTo: number | null = null;

/** The place Back is returning to, once. Null for any other way of getting somewhere. */
export function takeReturn(): number | null {
  const top = returnTo;
  returnTo = null;
  return top;
}

export function useSteps(): void {
  useLayoutEffect(() => {
    const { history } = window;
    /** The browser is moving through its own history, so nothing may be added to it. */
    let popping = false;
    /** A step back was asked for here, and the browser has not taken it yet. */
    let returning = false;
    let mapOver: StarId | null = null;

    const goBack = () => {
      returning = true;
      history.back();
    };
    const stepOntoMap = () => {
      rememberTop();
      history.pushState({ [KEY]: { map: true } }, "");
    };

    // A reload comes back with the map put away. What Next.js keeps in the entry has to
    // stay: it has not begun to look after these calls yet, and reloads without it.
    if (stepIn(history.state).map) history.replaceState({ ...history.state, [KEY]: {} }, "");

    const onFocus = (focus: StarId, before: StarId, intent: TravelIntent) => {
      if (popping || intent === TravelIntent.Deeplink) return;
      const step = stepIn(history.state);
      const parent = getStar(before).parent;
      if (parent === focus && step.from === focus) {
        // The way back is a way back, however it was asked for, and not one more step on.
        returnTo = null;
        goBack();
        return;
      }
      if (intent !== TravelIntent.Pointer) return;

      returnTo = null;
      if (step.map) history.replaceState({ [KEY]: { from: before } }, "", pathOf(focus));
      else if (parent && getStar(focus).parent) {
        // From one project to the next is still one step away from the list.
        history.replaceState({ [KEY]: { from: step.from } }, "", pathOf(focus));
      } else {
        rememberTop();
        history.pushState({ [KEY]: { from: before } }, "", pathOf(focus));
      }
    };

    const onMap = (open: boolean) => {
      const { focus } = useJourney.getState();
      if (open) {
        mapOver = focus;
        if (!popping && !returning && isOurs()) stepOntoMap();
        return;
      }
      // Put away with nothing picked. A pick turns this entry into its own, above.
      if (!popping && !returning && focus === mapOver && stepIn(history.state).map) goBack();
      mapOver = null;
    };

    const onPop = (event: PopStateEvent) => {
      const asked = returning;
      returning = false;
      if (!isOurs()) return;
      const step = stepIn(event.state);
      if (asked) {
        // Opened again while the browser was still on its way.
        if (useMap.getState().open && !step.map) stepOntoMap();
        return;
      }
      const target = starFromPath(window.location.pathname);
      const { focus } = useJourney.getState();
      returnTo = target !== null && target !== focus ? (step.top ?? null) : null;
      popping = true;
      useMap.getState().setOpen(step.map === true);
      popping = false;
    };

    const stops = [
      useJourney.subscribe((state, previous) => {
        if (state.focus !== previous.focus) onFocus(state.focus, previous.focus, state.intent);
      }),
      useMap.subscribe((state, previous) => {
        if (state.open !== previous.open) onMap(state.open);
      }),
    ];
    window.addEventListener("popstate", onPop);
    return () => {
      stops.forEach((stop) => stop());
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
