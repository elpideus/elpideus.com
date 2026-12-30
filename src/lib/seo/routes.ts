/**
 * The map's addresses, in every language.
 *
 * Every star owns a real path rather than a fragment, so each section and each
 * project is a document a search engine can index, quote and rank on its own.
 * The map itself does not navigate: paths are written with the history API and
 * read back on arrival, which keeps one canvas alive for the whole visit.
 *
 * English has the short paths it always had. Every other language starts with its code
 * and goes on in its own words (`/it/progetti`), because the address is the first line
 * of a search result somebody reads. A star is found under any language's word for it,
 * and `canonicalPath` says which address it should have had.
 *
 * Satellites nest under their parent (`/projects/televault`) because the parent
 * is genuinely a category of the child, and search engines read that hierarchy.
 */

import type { SectionId } from "@/lib/content/sections";

// `next.config.ts` reads this file too, and what loads it cannot follow "@/" from in here.
import { isBuild } from "../build";
import { STARS, getStar } from "../graph/nodes";
import { StarDepth, StarId } from "../graph/types";
import { DEFAULT_LANGUAGE, LANGUAGES, Language, isLanguage } from "../i18n/language";

/** Path of the origin star. Everything else hangs off it. */
export const ORIGIN_PATH = "/";

type Section = Exclude<SectionId, StarId.Sirius>;

interface Words {
  /** Hand written, so they read as words rather than star names. */
  readonly sections: Readonly<Record<Section, string>>;
  /** Where a visitor finds a star of their own. Not a star of the map. */
  readonly yourStar: string;
}

const WORDS: Readonly<Record<Language, Words>> = {
  [Language.English]: {
    sections: {
      [StarId.Vega]: "about",
      [StarId.Polaris]: "trajectory",
      [StarId.Betelgeuse]: "projects",
      [StarId.Rigel]: "studio",
      [StarId.Antares]: "toolkit",
      [StarId.Aldebaran]: "passions",
      [StarId.Proxima]: "journal",
      [StarId.Canopus]: "contact",
    },
    yourStar: "your-star",
  },
  [Language.Italian]: {
    sections: {
      [StarId.Vega]: "chi-sono",
      [StarId.Polaris]: "percorso",
      [StarId.Betelgeuse]: "progetti",
      [StarId.Rigel]: "studio",
      [StarId.Antares]: "strumenti",
      [StarId.Aldebaran]: "passioni",
      [StarId.Proxima]: "diario",
      [StarId.Canopus]: "contatti",
    },
    yourStar: "la-tua-stella",
  },
  [Language.Romanian]: {
    sections: {
      [StarId.Vega]: "despre-mine",
      [StarId.Polaris]: "parcurs",
      [StarId.Betelgeuse]: "proiecte",
      [StarId.Rigel]: "studio",
      [StarId.Antares]: "instrumente",
      [StarId.Aldebaran]: "pasiuni",
      [StarId.Proxima]: "jurnal",
      [StarId.Canopus]: "contact",
    },
    yourStar: "steaua-ta",
  },
};

/** The curriculum as a file, named the way somebody would save it. */
export const CURRICULUM_FILE = "stefan-narcis-cucoranu-cv.pdf";

/** A path in the default language, or under the code of another one. */
function under(language: Language, path: string): string {
  const prefix = language === DEFAULT_LANGUAGE ? "" : `/${language}`;
  return `${prefix}${path ? `/${path}` : ""}` || ORIGIN_PATH;
}

/** What comes after the language in a star's path. Empty for the origin. */
function wordsOf(id: StarId, language: Language): string {
  if (id === StarId.Sirius) return "";
  const star = getStar(id);
  if (star.depth === StarDepth.Satellite) {
    return `${wordsOf(star.parent ?? StarId.Betelgeuse, language)}/${star.ref ?? id}`;
  }
  return WORDS[language].sections[id as Section];
}

/** Canonical path of a star, always absolute and without a trailing slash. */
export function starPath(id: StarId, language: Language): string {
  return under(language, wordsOf(id, language));
}

export function yourStarPath(language: Language, slug?: string): string {
  return under(language, slug ? `${WORDS[language].yourStar}/${slug}` : WORDS[language].yourStar);
}

export function curriculumPath(language: Language): string {
  return under(language, CURRICULUM_FILE);
}

/**
 * An address with nothing at it. The black hole is the 404 and has no page of its own, so
 * whoever types the code for it lands where any wrong address would take them.
 */
export function lostPath(language: Language): string {
  return under(language, "404bh");
}

/** Trailing slashes and casing are noise; strip them before matching. */
function normalisePath(path: string): string {
  return path.replace(/\/+$/, "").toLowerCase();
}

export interface Place {
  readonly language: Language;
  /** What is left of the path without the language: `about`, `projects/orither`, or nothing. */
  readonly rest: string;
}

/**
 * Takes the language off the front of a path.
 *
 * While a page is being made its path is the inner one (`/desktop/en/about`), and in the
 * browser it is the one in the address bar (`/about`). React compares what both of them
 * drew, so both have to be read as the same place.
 */
export function readPath(path: string): Place {
  const parts = normalisePath(path).split("/").filter(Boolean);
  if (parts.length > 0 && isBuild(parts[0])) parts.shift();
  const [first, ...others] = parts;
  if (isLanguage(first)) return { language: first, rest: others.join("/") };
  return { language: DEFAULT_LANGUAGE, rest: parts.join("/") };
}

/** Every language's words for every star. The same word in two languages names the same star. */
const STAR_BY_WORDS: ReadonlyMap<string, StarId> = new Map(
  LANGUAGES.flatMap(({ id: language }) => STARS.map((star) => [wordsOf(star.id, language), star.id])),
);

/** The keys of that, without the front door: everything a server should expect to be asked for. */
export const STAR_WORDS: readonly string[] = [...STAR_BY_WORDS.keys()].filter(Boolean);

/** The star a path points at, if it points at one, whatever language its words are in. */
export function starFromPath(path: string): StarId | null {
  return STAR_BY_WORDS.get(readPath(path).rest) ?? null;
}

const YOUR_STAR_WORDS: ReadonlySet<string> = new Set(LANGUAGES.map(({ id }) => WORDS[id].yourStar));

/** Whether a path is the question, or one of the stars that answer it. */
export function yourStarFromPath(path: string): { readonly slug: string | null } | null {
  const [first, slug, ...more] = readPath(path).rest.split("/");
  if (!YOUR_STAR_WORDS.has(first) || more.length > 0) return null;
  return { slug: slug || null };
}

/**
 * The address a page should have, in a language: what a link in another language, an
 * English word under `/it` or a stray capital is sent on to. Null for no page at all.
 */
export function canonicalPath(path: string, language: Language): string | null {
  const star = starFromPath(path);
  if (star) return starPath(star, language);
  const theirs = yourStarFromPath(path);
  if (theirs) return yourStarPath(language, theirs.slug ?? undefined);
  return null;
}
