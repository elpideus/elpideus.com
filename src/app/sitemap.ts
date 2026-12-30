import type { MetadataRoute } from "next";

import { PROJECT_FACTS } from "@/lib/content/projects";
import { JOURNEY, getStar, satellitesOf } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { LANGUAGES, type Language } from "@/lib/i18n/language";
import { absolute, translationsOf } from "@/lib/seo/addresses";
import { REVISED } from "@/lib/seo/revised";
import { curriculumPath, starPath, yourStarPath } from "@/lib/seo/routes";

/**
 * One entry per page and language.
 *
 * The site is one continuous scene, but it is not one document: every star has
 * its own address, its own copy and its own social card, so every star belongs here, and
 * each entry names the same page in the other languages.
 *
 * There is no priority and no frequency. Search engines ignore both, and the one date they
 * do read is only worth something while it is true (see `REVISED`).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const inEveryLanguage = (pathIn: (language: Language) => string, images?: string[]) =>
    LANGUAGES.map(({ id }) => ({
      url: absolute(pathIn(id)),
      lastModified: REVISED,
      alternates: { languages: translationsOf(pathIn) },
      ...(images?.length && { images }),
    }));

  const stars = [...JOURNEY, ...satellitesOf(StarId.Betelgeuse).map(({ id }) => id)];

  return [
    ...stars.flatMap((id) => {
      const { ref } = getStar(id);
      const project = PROJECT_FACTS.find(({ slug }) => slug === ref);
      return inEveryLanguage(
        (language) => starPath(id, language),
        project?.media.map(({ src }) => absolute(src)),
      );
    }),
    // The question only. The stars that answer it are for whoever is sent one.
    ...inEveryLanguage((language) => yourStarPath(language)),
    ...inEveryLanguage(curriculumPath),
  ];
}
