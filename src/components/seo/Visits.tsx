"use client";

/**
 * Traffic, counted where the address is written. Moving between stars rewrites the
 * path through the history API, which Next.js reports to the router, so a star visit
 * is counted as the page view it now is.
 *
 * One thing is left out: which of the stars of "Your star" somebody was shown. Its
 * light has been travelling for as long as they have been alive, so its name is as
 * good as their year of birth, and that stays with them.
 *
 * The path is counted as its own route. Left to itself the counter would work the route
 * out of the parameters of the page, and all the stars of the map share one page.
 */

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

import { readPath, yourStarFromPath, yourStarPath } from "@/lib/seo/routes";

/** The path a visit is counted under. */
function counted(path: string): string {
  return yourStarFromPath(path)?.slug ? yourStarPath(readPath(path).language, "[slug]") : path;
}

function withoutStar(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.pathname = counted(url.pathname);
  return { ...event, url: url.href };
}

export function Visits() {
  const path = counted(usePathname());
  // The package takes both, and only its types for Next.js leave them out.
  const place = { path, route: path };
  return <Analytics beforeSend={withoutStar} {...place} />;
}
