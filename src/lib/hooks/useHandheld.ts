"use client";

/**
 * Decides which of the two builds a visitor gets.
 *
 * The server makes the first call from the user agent, so a phone never
 * downloads or starts the desktop scene at all. The client then only ever adds
 * to that verdict: a coarse pointer on a small screen is a handheld even when
 * the user agent claims otherwise, which is what makes device emulation and
 * odd in app browsers behave.
 */

import { useEffect, useState } from "react";

/**
 * No pointer to hover with, and a short edge of at most 1100 CSS pixels. Set above every
 * phone and through the tablet range on purpose: the desktop build is flown with hover
 * and drag, so a screen without either is better served by the phone build however large
 * it is.
 */
const HANDHELD = "(pointer: coarse) and (max-width: 1100px), (pointer: coarse) and (max-height: 1100px)";

/**
 * The same question for an element that is on screen before React is. An iPad says that it
 * is a Mac, and whatever is laid out for one would jump when the client finds out. This runs
 * as the first child of the element, while the page is still being read.
 */
export const MARK_HANDHELD = `if(matchMedia("${HANDHELD}").matches)document.currentScript.parentElement.dataset.build="handheld"`;

export function useHandheld(fromUserAgent: boolean): boolean {
  const [handheld, setHandheld] = useState(fromUserAgent);

  useEffect(() => {
    if (fromUserAgent) return;

    // Only the browser can say, so the first paint has to happen before the answer is known.
    const query = window.matchMedia(HANDHELD);
    const evaluate = () => setHandheld(query.matches);
    evaluate();

    query.addEventListener("change", evaluate);
    return () => query.removeEventListener("change", evaluate);
  }, [fromUserAgent]);

  return handheld;
}
