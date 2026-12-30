"use client";

/**
 * Gives the page the colour of the star in view.
 *
 * The one accent on the site is `--star`, and it changes while the words are dark,
 * so nobody ever sees it switch.
 */

import { useEffect } from "react";

import { getStar } from "@/lib/graph/nodes";
import { useJourney } from "@/lib/state/journey";

const DARK_BY_MS = 420;

export function useAccent(): void {
  const color = useJourney((state) => getStar(state.focus).color);
  useEffect(() => {
    const { style } = document.documentElement;
    if (style.getPropertyValue("--star") === "") {
      style.setProperty("--star", color);
      return;
    }
    const timer = window.setTimeout(() => style.setProperty("--star", color), DARK_BY_MS);
    return () => window.clearTimeout(timer);
  }, [color]);
}
