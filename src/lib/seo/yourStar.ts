/**
 * What search engines and chats are told about "Your star".
 *
 * The question is a page like any other. The stars that answer it are not: there are
 * hundreds of them saying almost the same thing, so they keep out of search results
 * and exist for the person a link was sent to. Each still has its own card, because in
 * a chat the card is the page.
 */

import type { Metadata } from "next";

import { SITE } from "@/lib/content/links";
import { copyIn, pagesIn } from "@/lib/content/server";
import type { YourStar } from "@/lib/content/yourStars";
import type { Language } from "@/lib/i18n/language";

import { absolute, translationsOf } from "./addresses";
import { localesOf } from "./metadata";
import { PREVIEW_SIZE } from "./previews";
import { yourStarPath } from "./routes";

interface Page {
  readonly title: string;
  readonly description: string;
  /** Of the star. None for the question. */
  readonly slug?: string;
}

function metadataOf({ title, description, slug }: Page, language: Language): Metadata {
  const path = yourStarPath(language, slug);
  const url = absolute(path);
  const images = [{ url: `${path}/card`, ...PREVIEW_SIZE, type: "image/jpeg", alt: title }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: translationsOf((each) => yourStarPath(each, slug)) },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: SITE.name,
      images,
      ...localesOf(language),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function askMetadata(language: Language): Metadata {
  const { title, description } = pagesIn(language).yourStar;
  return metadataOf({ title, description }, language);
}

export function yourStarMetadata(star: YourStar, language: Language): Metadata {
  const { yourStar: words } = pagesIn(language);
  const { nameOf, constellationOf, distanceOf } = copyIn(language).yourStar;
  const name = nameOf(star);
  const distance = distanceOf(star);
  return {
    ...metadataOf(
      {
        title: words.starTitle(name, distance),
        description: words.starDescription(name, constellationOf(star), distance),
        slug: star.slug,
      },
      language,
    ),
    robots: { index: false, follow: true },
  };
}
