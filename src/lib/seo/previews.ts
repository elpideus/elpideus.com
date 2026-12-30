/**
 * The picture a link shows in a chat or a post.
 *
 * One finished JPEG per star and language, photographed from the site itself with the
 * title set in the site's own type (`scripts/previews.mjs`). They are files and not drawn
 * on request because a real frame of sky weighs about a megabyte as the PNG that
 * `ImageResponse` returns, and messengers drop previews that heavy.
 */

import type { StarId } from "@/lib/graph/types";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/i18n/language";

import { starPageCopy } from "./pages";
import { starPath } from "./routes";

export const PREVIEW_SIZE = { width: 1200, height: 630 } as const;

/** `/projects/televault` is `projects-televault.jpg` in every language, and the front door is `home.jpg`. */
function previewName(id: StarId): string {
  return starPath(id, DEFAULT_LANGUAGE).slice(1).replaceAll("/", "-") || "home";
}

export function previewOf(id: StarId, language: Language) {
  const folder = language === DEFAULT_LANGUAGE ? "" : `/${language}`;
  return {
    url: `/previews${folder}/${previewName(id)}.jpg`,
    ...PREVIEW_SIZE,
    type: "image/jpeg",
    alt: starPageCopy(id, language).title,
  };
}
