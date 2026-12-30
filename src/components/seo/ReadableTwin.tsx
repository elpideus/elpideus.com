"use client";

/**
 * The wrapper that decides who the readable twin of a star is for.
 *
 * On the server it is an ordinary article, so a browser without script, or one
 * the script never reached, can show it (`src/styles/opening.css` does that).
 * Once the map is running it repeats what the panels already say, so it is taken
 * away from the keyboard and from screen readers.
 */

import { useSyncExternalStore, type ReactNode } from "react";

/** The address that asks for the site as plain text. */
const TEXT_HASH = "#text";

function subscribe(changed: () => void): () => void {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
}

const isTwin = () => window.location.hash !== TEXT_HASH;
const onServer = () => false;

export function ReadableTwin({ children }: { children: ReactNode }) {
  const twin = useSyncExternalStore(subscribe, isTwin, onServer);
  return (
    <article
      id={TEXT_HASH.slice(1)}
      className="star-document sr-only"
      inert={twin}
      aria-hidden={twin || undefined}
    >
      {children}
    </article>
  );
}
