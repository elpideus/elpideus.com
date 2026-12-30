/**
 * What the head of every page says.
 *
 * Each star is a document of its own in three languages, so each has its own title,
 * description, canonical address, translations and card. Written once here, and applied by
 * the one route all of them share.
 *
 * There is no list of keywords. Search engines stopped reading it long ago, and the ones
 * that still do only use it to find spam.
 */

import type { Metadata } from "next";

import { SITE } from "@/lib/content/links";
import { PROFILE } from "@/lib/content/profile";
import { pagesIn } from "@/lib/content/server";
import { StarId } from "@/lib/graph/types";
import { LANGUAGES, languageInfo, type Language } from "@/lib/i18n/language";

import { absolute, translationsOf } from "./addresses";
import { starPageCopy } from "./pages";
import { previewOf } from "./previews";
import { starPath } from "./routes";

/** `og:locale` of a page, and of its other languages. */
export function localesOf(language: Language) {
  return {
    locale: languageInfo(language).openGraph,
    alternateLocale: LANGUAGES.filter(({ id }) => id !== language).map(({ openGraph }) => openGraph),
  };
}

/** What holds for every page of a language, until the page says otherwise. */
export function siteMetadata(language: Language): Metadata {
  return {
    metadataBase: new URL(SITE.url),
    title: {
      default: starPageCopy(StarId.Sirius, language).title,
      template: `%s - ${SITE.name}`,
    },
    description: pagesIn(language).site,
    applicationName: SITE.name,
    authors: [{ name: PROFILE.name, url: SITE.url }],
    creator: PROFILE.name,
    publisher: PROFILE.name,
    category: "technology",
    // The site is full of years and distances, and a phone that takes one for a telephone
    // number underlines it.
    formatDetection: { telephone: false, date: false, address: false, email: false },
    robots: {
      index: true,
      follow: true,
      // Results and AI answers only quote what they are allowed to show, so nothing is capped.
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  };
}

/** The two pages that are about a person rather than about something they made. */
const ABOUT_THE_PERSON: ReadonlySet<StarId> = new Set([StarId.Sirius, StarId.Vega]);

export function starMetadata(id: StarId, language: Language): Metadata {
  const { title, description } = starPageCopy(id, language);
  const url = absolute(starPath(id, language));
  const images = [previewOf(id, language)];
  const shared = { url, title, description, siteName: SITE.name, images, ...localesOf(language) };

  return {
    // The front door has the name in it already.
    title: id === StarId.Sirius ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: translationsOf((each) => starPath(id, each)) },
    openGraph: ABOUT_THE_PERSON.has(id)
      ? {
          type: "profile",
          firstName: PROFILE.firstName,
          lastName: PROFILE.lastName,
          username: PROFILE.handle,
          ...shared,
        }
      : { type: "website", ...shared },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** A page that does not exist should not be found either. */
export function lostMetadata(language: Language): Metadata {
  const { title, description } = pagesIn(language).lost;
  return { title, description, robots: { index: false, follow: true } };
}
