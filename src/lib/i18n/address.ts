/**
 * The address of the open page, put into another language without going anywhere.
 *
 * It is needed in two places: when somebody picks a language, and when the Back button
 * returns to an address that was written before they did. Either way the entry of the
 * history stays the same one, with everything the site keeps in it.
 */

import { canonicalPath } from "@/lib/seo/routes";

import type { Language } from "./language";

/** What the site keeps in the history entry. Next.js puts its own back by itself. */
function ownHistoryState(): Record<string, unknown> {
  const state = (window.history.state ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(state).filter(([key]) => !key.startsWith("__") && key !== "_N"),
  );
}

export function moveAddress(language: Language): void {
  const { pathname, search, hash } = window.location;
  const path = canonicalPath(pathname, language);
  if (!path || path === pathname) return;
  window.history.replaceState(ownHistoryState(), "", `${path}${search}${hash}`);
}
