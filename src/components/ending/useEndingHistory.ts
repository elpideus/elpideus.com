"use client";

/**
 * Makes the ending something the browser's Back button can leave.
 *
 * Starting it adds an entry with the same address, so Back returns to Contact and
 * not to the page before the site. Leaving it any other way takes that entry away
 * again, unless the visitor has already gone somewhere else, in which case the map
 * has written over it.
 */

import { useEffect } from "react";

import { yourStarView } from "@/components/your-star/view";
import { JOURNEY } from "@/lib/graph/nodes";
import { FinalePhase, useFinale } from "@/lib/state/finale";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";

/** Which showing an entry belongs to. Entries outlive the page, so a plain count would not do. */
function showingOf(state: unknown): number | undefined {
  return (state as { readonly ending?: number } | null)?.ending;
}

export function useEndingHistory(): void {
  useEffect(() => {
    let showing = 0;

    const onPopState = (event: PopStateEvent) => {
      if (useFinale.getState().phase === FinalePhase.Idle) return;
      // Forward to a star that was found from the credits, or back to the credits from it.
      if (yourStarView(window.location.pathname).open || showingOf(event.state) === showing) return;
      showing = 0;
      useFinale.getState().stop();
    };

    const unsubscribe = useFinale.subscribe((state, previous) => {
      const was = previous.phase !== FinalePhase.Idle;
      const is = state.phase !== FinalePhase.Idle;
      if (is === was) return;
      if (is) {
        showing = Date.now();
        window.history.pushState({ ending: showing }, "");
        return;
      }
      const stayed =
        useJourney.getState().focus === JOURNEY[JOURNEY.length - 1] && !useMap.getState().open;
      if (stayed && showing > 0 && showingOf(window.history.state) === showing) window.history.back();
      showing = 0;
    });

    window.addEventListener("popstate", onPopState);
    return () => {
      unsubscribe();
      window.removeEventListener("popstate", onPopState);
    };
  }, []);
}
