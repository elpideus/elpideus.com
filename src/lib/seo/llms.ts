/**
 * The site, written for a machine that reads markdown.
 *
 * `llms.txt` is the convention assistants look for when they want a map of a
 * site instead of a crawl of it, and `llms-full.txt` is the whole thing in one
 * file so a model can read the site in a single request. Both are generated
 * from `lib/content`, which means neither can go stale.
 *
 * The tone here is deliberately flat and factual. This file is not read by a
 * visitor: it is read by something that will paraphrase it, so every sentence
 * is written to survive being quoted out of context.
 */

import { JOURNEY, satellitesOf, starByRef } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import type { JourneyEntry } from "@/lib/content/journey";
import { SITE, SOCIALS } from "@/lib/content/links";
import { PROFILE, ageAt, yearsCoding } from "@/lib/content/profile";
import { copyIn, pagesIn } from "@/lib/content/server";
import { CHANNEL } from "@/lib/content/studio";
import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/i18n/language";

import { absolute } from "./addresses";
import { starPageCopy as pageCopy } from "./pages";
import { curriculumPath, starPath, yourStarPath } from "./routes";

/** Models read English best, and the other languages say the same things. */
const LANGUAGE = DEFAULT_LANGUAGE;

const COPY = copyIn(LANGUAGE);
const PAGES = pagesIn(LANGUAGE);

const starPageCopy = (id: StarId) => pageCopy(id, LANGUAGE);
const addressOf = (id: StarId) => absolute(starPath(id, LANGUAGE));
const CURRICULUM = absolute(curriculumPath(LANGUAGE));

/** "Italian at https://elpideus.com/it": where the same site is in another language. */
const TRANSLATIONS = LANGUAGES.filter(({ id }) => id !== LANGUAGE).map(
  ({ id, name }) => `- [${name}](${absolute(starPath(StarId.Sirius, id))})`,
);

function entryLine(entry: JourneyEntry): string {
  return `- **${entry.years}, ${entry.title}** (${entry.focus}): ${entry.body} Tags: ${entry.tags.join(", ")}.`;
}

/** The short index: what the site is, and where everything lives. */
export function llmsIndex(): string {
  const { profile, contact } = COPY;
  const sections = JOURNEY.map(
    (id) => `- [${COPY.star(id).section}](${addressOf(id)}): ${starPageCopy(id).description}`,
  );

  const projects = satellitesOf(StarId.Betelgeuse).map(({ id }) => {
    const { heading, summary } = starPageCopy(id);
    return `- [${heading}](${addressOf(id)}): ${summary}`;
  });

  return [
    `# ${PROFILE.name} (elpideus)`,
    "",
    `> ${starPageCopy(StarId.Sirius).summary}`,
    "",
    `${PROFILE.name} is ${ageAt()} years old, has been writing code for ${yearsCoding()} years and is based in ${profile.location}. ${contact.availability}`,
    "",
    "## Sections",
    "",
    ...sections,
    `- [Your star](${absolute(yourStarPath(LANGUAGE))}): ${PAGES.yourStar.description}`,
    "",
    "## Projects",
    "",
    ...projects,
    "",
    "## Elsewhere",
    "",
    ...SOCIALS.map((link) => `- [${link.label}](${link.href}): ${link.handle}`),
    `- [Curriculum vitae, PDF](${CURRICULUM})`,
    "",
    "## In other languages",
    "",
    ...TRANSLATIONS,
    "",
    "## Full text",
    "",
    `- [Everything on this site in one file](${SITE.url}/llms-full.txt)`,
    "",
  ].join("\n");
}

/** The whole site as one markdown document. */
export function llmsFull(): string {
  const { profile, contact, journal, channel, tracks } = COPY;
  const lines: string[] = [
    `# ${PROFILE.name} (elpideus)`,
    "",
    `Source: ${SITE.url}. Licence: GPL-3.0-or-later. Language: English, and the same in Italian and Romanian.`,
    "",
    `> ${starPageCopy(StarId.Sirius).summary}`,
    "",
    "## Identity",
    "",
    `- Full name: ${PROFILE.name}`,
    `- Known online as: ${PROFILE.handle}`,
    `- Role: ${profile.role}`,
    `- Age: ${ageAt()}`,
    `- Years writing code: ${yearsCoding()}`,
    `- Location: ${profile.location}. ${profile.locationNote}`,
    `- Email: ${PROFILE.email}`,
    `- Availability: ${contact.availability} ${contact.responseTime}`,
    ...profile.facts.map((fact) => `- ${fact.label}: ${fact.value}`),
    "",
    "## About",
    "",
    ...profile.intro.flatMap((paragraph) => [paragraph, ""]),
    "### Principles",
    "",
    ...profile.principles.flatMap((principle) => [`**${principle.title}.** ${principle.body}`, ""]),
    `**${profile.learning.title}.** ${profile.learning.body}`,
    "",
    "## Trajectory",
    "",
    ...tracks.flatMap(({ label, entries }) => [`### ${label}`, "", ...entries.map(entryLine), ""]),
    "## Projects",
    "",
  ];

  for (const project of COPY.projects) {
    lines.push(
      `### ${project.name}`,
      "",
      `- URL: ${addressOf(starByRef(project.slug)?.id ?? StarId.Betelgeuse)}`,
      `- Period: ${project.period}`,
      `- Status: ${project.standing}`,
      ...(project.client ? [`- Client: ${project.client}`] : []),
      `- Stack: ${project.stack.join(", ")}`,
      ...project.links.map((link) => `- ${PAGES.labels.links[link.kind]}: ${link.href}`),
      "",
      project.summary,
      "",
      ...project.body.flatMap((paragraph) => [paragraph, ""]),
    );
  }

  lines.push(
    "## Toolkit",
    "",
    ...COPY.kit.sections.map((section) => `- **${section.group}** (${section.note}) ${section.items.join(", ")}.`),
    "",
    "## Studio",
    "",
    ...channel.body.flatMap((paragraph) => [paragraph, ""]),
    `- Channel: ${CHANNEL.href}, opened ${channel.opened}`,
    `- Tools: ${CHANNEL.tools.join(", ")}`,
    "",
    "## Passions",
    "",
    ...COPY.passions.flatMap((passion) => [
      `### ${passion.title}`,
      "",
      ...passion.body.flatMap((paragraph) => [paragraph, ""]),
      `Notes: ${passion.notes.join(", ")}.`,
      "",
    ]),
    "## Journal",
    "",
    `${journal.badge}. ${journal.body.join(" ")}`,
    "",
    "## Contact",
    "",
    ...contact.body.flatMap((paragraph) => [paragraph, ""]),
    ...SOCIALS.map((link) => `- ${link.label}: ${link.href} (${link.handle})`),
    `- Curriculum vitae, PDF: ${CURRICULUM}`,
    "",
  );

  return lines.join("\n");
}
