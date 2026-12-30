/**
 * What the folders of this route are called, for everything inside it.
 *
 * `[build]` and `[language]` are the inner address of a page (`/desktop/it/progetti`).
 * Nobody ever sees it: `next.config.ts` writes the public one over to it, which is how a
 * page can be made ahead of time although a phone and a laptop get different ones.
 */

import { BUILDS, Build } from "@/lib/build";
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguage, type Language } from "@/lib/i18n/language";

export interface PageParams {
  readonly build: string;
  readonly language: string;
}

/** Both builds in every language. */
export const PAGES: readonly PageParams[] = BUILDS.flatMap((build) =>
  LANGUAGES.map(({ id }) => ({ build, language: id })),
);

/** What is the same file for a phone and a laptop: pictures and documents. Made once. */
export const FILES: readonly PageParams[] = PAGES.filter(({ build }) => build === Build.Desktop);

/** `/IT` is not the address of anything, but whatever answers it has to speak some language. */
export async function languageOf(params: Promise<PageParams>): Promise<Language> {
  const language = (await params).language.toLowerCase();
  return isLanguage(language) ? language : DEFAULT_LANGUAGE;
}
