/**
 * The words of any language, for code that runs on the server: the readable twin, search
 * metadata, previews, the curriculum.
 *
 * A browser must never import this. It has every language in it, and a visitor reads one.
 */

import "server-only";

import { Language } from "@/lib/i18n/language";

import { composeCopy, type Copy } from "./copy";
import { ENGLISH } from "./en";
import { PAGES as ENGLISH_PAGES } from "./en/pages";
import { ITALIAN } from "./it";
import { PAGES as ITALIAN_PAGES } from "./it/pages";
import type { Pages } from "./pages";
import { ROMANIAN } from "./ro";
import { PAGES as ROMANIAN_PAGES } from "./ro/pages";

const COPY: Readonly<Record<Language, Copy>> = {
  [Language.English]: composeCopy(ENGLISH),
  [Language.Italian]: composeCopy(ITALIAN),
  [Language.Romanian]: composeCopy(ROMANIAN),
};

const PAGES: Readonly<Record<Language, Pages>> = {
  [Language.English]: ENGLISH_PAGES,
  [Language.Italian]: ITALIAN_PAGES,
  [Language.Romanian]: ROMANIAN_PAGES,
};

export function copyIn(language: Language): Copy {
  return COPY[language];
}

export function pagesIn(language: Language): Pages {
  return PAGES[language];
}
