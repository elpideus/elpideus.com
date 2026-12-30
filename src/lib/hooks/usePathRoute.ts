"use client";

/**
 * Keeps the address bar and the map in step.
 *
 * Every star owns a real path (`/about`, `/projects/televault`), so each one is
 * a document a search engine can index rather than a fragment it has to guess
 * at. Arriving at one flies straight there, and moving around rewrites the URL.
 *
 * The rewrite goes through the history API rather than the router on purpose:
 * the map is one continuous scene, and a router navigation would tear the
 * canvas down and rebuild it mid flight. Next.js listens to `replaceState`, so
 * its own idea of the current URL stays correct without any of that.
 *
 * History entries are replaced rather than pushed, because scrolling through a
 * place should not leave a stack of pages behind. What a visitor chose with a click
 * does get an entry, which is the business of `useSteps`. On a back press the
 * `popstate` listener flies to whatever the path now names.
 *
 * Fragments from the old scheme (`#about`) still arrive from links shared
 * before this existed, so they are translated to their path once on entry and
 * never written again.
 *
 * What is written is always in the language being spoken. An entry from before somebody
 * chose another one keeps its old address until it is returned to, and is put right then:
 * going back is going back to a place, not to a language.
 */

import { useEffect } from "react";

import { starFromFragment } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { moveAddress } from "@/lib/i18n/address";
import { spokenLanguage } from "@/lib/i18n/language";
import { starFromPath, starPath } from "@/lib/seo/routes";
import { TravelIntent, useJourney } from "@/lib/state/journey";

export function usePathRoute(): void {
  useEffect(() => {
    const { focusStar } = useJourney.getState();

    /** Fly to whatever the current path names, from a cold load or a back press. */
    function travelToPath() {
      const target = starFromPath(window.location.pathname);
      if (!target || target === useJourney.getState().focus) return;
      focusStar(target, TravelIntent.Deeplink);
    }

    function onPop() {
      travelToPath();
      moveAddress(spokenLanguage());
    }

    const legacy = starFromFragment(window.location.hash);
    if (legacy) {
      const path = starPath(legacy, spokenLanguage());
      // Next.js starts to listen in an effect of its own, after this one. Any earlier and
      // it would go on believing in the front door, and so would the title of the window.
      queueMicrotask(() => window.history.replaceState(null, "", path));
      focusStar(legacy, TravelIntent.Deeplink);
    } else {
      travelToPath();
    }

    /*
     * Write the path on every change of focus. The first state the store ever
     * reports is the origin, and rewriting the URL for a visit nobody asked for
     * would be noise, so the origin only claims the URL once the visitor has
     * actually been somewhere else.
     */
    let written = false;

    const unsubscribe = useJourney.subscribe((state, previous) => {
      if (state.focus === previous.focus) return;

      if (state.focus === StarId.Sirius && !written) return;
      written = true;

      const next = `${starPath(state.focus, spokenLanguage())}${window.location.search}`;
      if (next === `${window.location.pathname}${window.location.search}`) return;
      window.history.replaceState(null, "", next);
    });

    window.addEventListener("popstate", onPop);

    return () => {
      unsubscribe();
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
