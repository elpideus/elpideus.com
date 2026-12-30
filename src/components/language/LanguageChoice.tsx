"use client";

/**
 * The languages of the site, to pick from.
 *
 * Each one is an ordinary link to the page the visitor is on, in that language, so it can
 * be opened in a new tab and works before the script has arrived. With the script it
 * changes the words where they stand and nothing is loaded again (see `LanguageProvider`).
 */

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";

import "@/styles/languages.css";

import { StarId } from "@/lib/graph/types";
import { LANGUAGES, type Language } from "@/lib/i18n/language";
import { canonicalPath, starPath } from "@/lib/seo/routes";

import { useCopy, useSpeak } from "./LanguageProvider";

/** Asked for a new tab or a new window. That is the browser's to answer. */
function wantsElsewhere(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function LanguageChoice() {
  const { language: spoken, languages } = useCopy();
  const speak = useSpeak();
  const path = usePathname();

  const choose = (event: MouseEvent, language: Language) => {
    if (wantsElsewhere(event)) return;
    event.preventDefault();
    void speak(language);
  };

  return (
    <nav aria-label={languages.label}>
      <ul className="languages">
        {LANGUAGES.map(({ id, name }) => (
          <li key={id}>
            <a
              href={canonicalPath(path, id) ?? starPath(StarId.Sirius, id)}
              hrefLang={id}
              lang={id}
              aria-current={id === spoken || undefined}
              onClick={(event) => choose(event, id)}
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
