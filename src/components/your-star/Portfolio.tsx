"use client";

/**
 * One quiet sentence for a stranger: what this page belongs to. It is a link into the
 * site, and it says that there is a person behind it before anybody follows it.
 */

import type { MouseEvent } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { InlineLink } from "@/components/ui/primitives";
import { StarId } from "@/lib/graph/types";
import { starPath } from "@/lib/seo/routes";

import { leaveYourStar } from "./view";

/** Follows a real address without letting go of the sky. A new tab is still a new tab. */
export function followed(go: () => void) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go();
  };
}

export function Portfolio() {
  const { language, yourStar } = useCopy();
  const { before, link, after } = yourStar.portfolio;
  return (
    <p className="type-caption portfolio">
      {before}
      <InlineLink href={starPath(StarId.Sirius, language)} onClick={followed(leaveYourStar)}>
        {link}
      </InlineLink>
      {after}
    </p>
  );
}
