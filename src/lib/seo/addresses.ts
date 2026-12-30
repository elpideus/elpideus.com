/**
 * Absolute addresses, and the same page in every language.
 *
 * Each page names itself as canonical and names its other languages, and they name it
 * back. A pair where only one side does is ignored by search engines, so both sides are
 * made here from the same table. `x-default` is English: what somebody is shown whose
 * language is none of the three.
 */

import { SITE } from "@/lib/content/links";
import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "@/lib/i18n/language";

import { ORIGIN_PATH } from "./routes";

export function absolute(path: string): string {
  return path === ORIGIN_PATH ? SITE.url : `${SITE.url}${path}`;
}

/** `pathIn` is where the page is in a language. */
export function translationsOf(pathIn: (language: Language) => string): Record<string, string> {
  return {
    ...Object.fromEntries(LANGUAGES.map(({ id }) => [id, absolute(pathIn(id))])),
    "x-default": absolute(pathIn(DEFAULT_LANGUAGE)),
  };
}
