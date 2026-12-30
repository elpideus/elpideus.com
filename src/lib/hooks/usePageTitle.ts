"use client";

/**
 * Keeps the title of the window on the star in front, in the language being spoken.
 *
 * A page arrives with the right one, and moving through the map loads no other page, so
 * from then on this writes it. Only where the address is a star's: "Your star" and the 404
 * have titles of their own.
 */

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { SITE } from "@/lib/content/links";
import { StarId } from "@/lib/graph/types";
import { starFromPath } from "@/lib/seo/routes";

export function usePageTitle(): void {
  const { star } = useCopy();
  const front = starFromPath(usePathname());

  useEffect(() => {
    if (!front) return;
    const { page } = star(front);
    // As in the head of the page itself: the front door has the name in it already.
    document.title = front === StarId.Sirius ? page : `${page} - ${SITE.name}`;
  }, [front, star]);
}
