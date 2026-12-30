/**
 * What each star says to a machine, in any language: the title and description of its
 * search result, and the heading and first lines of its readable twin.
 *
 * The words are in each language's `pages.ts` and `titles.ts`. A project brings its own,
 * so this is where the two kinds of page become one.
 */

import { pagesIn, copyIn } from "@/lib/content/server";
import type { SectionId } from "@/lib/content/sections";
import { getStar } from "@/lib/graph/nodes";
import { StarDepth, type StarId } from "@/lib/graph/types";
import type { Language } from "@/lib/i18n/language";

export interface StarPageCopy {
  /** Title tag, before the site template appends the brand. */
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly summary: string;
  /** After its name in a list of all pages. */
  readonly line: string;
}

export function starPageCopy(id: StarId, language: Language): StarPageCopy {
  const copy = copyIn(language);
  const pages = pagesIn(language);
  const { page: title } = copy.star(id);
  const { depth, ref } = getStar(id);

  if (depth !== StarDepth.Satellite) return { title, ...pages.sections[id as SectionId] };

  const project = copy.projectOf(ref);
  if (!project) throw new Error(`Satellite has no project: ${id}`);
  return {
    title,
    description: pages.projects[project.slug],
    heading: project.name,
    summary: project.summary,
    line: project.brief,
  };
}
