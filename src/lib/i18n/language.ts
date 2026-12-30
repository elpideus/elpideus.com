/**
 * The languages of the site: the ones Stefan speaks, and nobody else had to be asked.
 *
 * English is the default and keeps the short addresses it always had. The others live
 * under their own code (`/it`, `/ro`), so that every page exists once per language for a
 * search engine and a link always opens in the language it was sent in.
 *
 * Nothing here chooses for a visitor. Which language they get is what the address says,
 * unless they picked another one on the loading screen before.
 */

export enum Language {
  English = "en",
  Italian = "it",
  Romanian = "ro",
}

export const DEFAULT_LANGUAGE = Language.English;

export interface LanguageInfo {
  readonly id: Language;
  /** In its own language, which is the only one its reader is sure to know. */
  readonly name: string;
  /** For numbers and dates. */
  readonly locale: string;
  /** What Open Graph calls it. */
  readonly openGraph: string;
}

/** In the order they are offered. */
export const LANGUAGES: readonly LanguageInfo[] = [
  { id: Language.English, name: "English", locale: "en-US", openGraph: "en_US" },
  { id: Language.Italian, name: "Italiano", locale: "it-IT", openGraph: "it_IT" },
  { id: Language.Romanian, name: "Română", locale: "ro-RO", openGraph: "ro_RO" },
];

const BY_ID: ReadonlyMap<string, LanguageInfo> = new Map(LANGUAGES.map((info) => [info.id, info]));

export function isLanguage(code: string | null | undefined): code is Language {
  return code !== null && code !== undefined && BY_ID.has(code);
}

export function languageInfo(language: Language): LanguageInfo {
  const info = BY_ID.get(language);
  if (!info) throw new Error(`Unknown language: ${language}`);
  return info;
}

/** The language of the page as it is now. For code that runs outside React, in a browser only. */
export function spokenLanguage(): Language {
  const { lang } = document.documentElement;
  return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
}

/** Writes numbers the way a language does: "1,400" and "8.6", or "1.400" and "8,6". */
export function numbersIn(language: Language): (value: number) => string {
  const format = new Intl.NumberFormat(languageInfo(language).locale, {
    maximumFractionDigits: 1,
    // Italian leaves a four digit number whole unless it is asked.
    useGrouping: true,
  });
  return (value) => format.format(value);
}
