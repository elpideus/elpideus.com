/**
 * Structured data for the whole map.
 *
 * Two audiences read this and neither of them can see the canvas: search
 * engines building an entity for the person, and language models answering a
 * question about him. Everything here is derived from `lib/content`, so the
 * graph can never drift from the copy on the site.
 *
 * One entity is declared once and referenced by `@id` everywhere else, which is
 * what lets Google merge the pages into a single person rather than nine
 * unrelated documents in three languages.
 *
 * Only what the site itself says is said here. That rules out what the richest results
 * would need, such as a rating of his software: nobody has rated it.
 */

import { KIT_ITEMS, KitGroup } from "@/lib/content/kit";
import { SITE, SOCIALS } from "@/lib/content/links";
import { PROFILE } from "@/lib/content/profile";
import { ProjectKind, ProjectLinkKind, ProjectStatus, type Project } from "@/lib/content/projects";
import { copyIn, pagesIn } from "@/lib/content/server";
import { CHANNEL } from "@/lib/content/studio";
import { getStar, starByRef } from "@/lib/graph/nodes";
import { StarDepth, StarId } from "@/lib/graph/types";
import { DEFAULT_LANGUAGE, LANGUAGES, Language } from "@/lib/i18n/language";

import { absolute } from "./addresses";
import { starPageCopy } from "./pages";
import { previewOf } from "./previews";
import { REVISED } from "./revised";
import { starPath } from "./routes";

/** A JSON-LD node. Values are whatever `JSON.stringify` accepts. */
export type JsonLdNode = Record<string, unknown>;

/** Stable identifiers, the same in every language, so every page points at the same entities. */
export const PERSON_ID = `${SITE.url}/#person`;
export const WEBSITE_ID = `${SITE.url}/#website`;

/** Chinese is left out: he is learning it. */
const SPEAKS: readonly Language[] = [Language.Italian, Language.English, Language.Romanian];

/** A server to join and a mail address are not pages about him. */
const NOT_PROFILES: readonly string[] = ["https://discord.gg", "mailto:"];

export function personNode(language: Language): JsonLdNode {
  const copy = copyIn(language);
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PROFILE.name,
    givenName: PROFILE.firstName,
    familyName: PROFILE.lastName,
    alternateName: [PROFILE.handle, "Stefan Cucoranu"],
    url: SITE.url,
    image: absolute(previewOf(StarId.Sirius, language).url),
    jobTitle: copy.profile.role,
    description: copy.profile.lede,
    email: `mailto:${PROFILE.email}`,
    knowsLanguage: SPEAKS,
    knowsAbout: [...pagesIn(language).labels.crafts, ...Object.values(KIT_ITEMS).flat()],
    homeLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ostuni",
        addressRegion: "Puglia",
        addressCountry: "IT",
      },
    },
    // The site says he is open to work, so the graph should say it too.
    seeks: { "@type": "Demand", name: copy.contact.availability },
    sameAs: SOCIALS.map(({ href }) => href).filter(
      (href) => !NOT_PROFILES.some((start) => href.startsWith(start)),
    ),
  };
}

function websiteNode(language: Language): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    alternateName: PROFILE.name,
    description: pagesIn(language).site,
    inLanguage: LANGUAGES.map(({ id }) => id),
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    license: "https://www.gnu.org/licenses/gpl-3.0.html",
  };
}

const CODE: ReadonlySet<string> = new Set([...KIT_ITEMS[KitGroup.Languages], "Pine Script"]);

const linkTo = (project: Project, kind: ProjectLinkKind) =>
  project.links.find((link) => link.kind === kind)?.href;

/**
 * What a project is. Open source is described by its source, which can be checked.
 * `SoftwareApplication` would fit some of them better and is avoided on purpose: Google
 * takes it for an entry in a shop and reports the missing price and ratings as errors.
 */
function projectType(project: Project): string {
  if (linkTo(project, ProjectLinkKind.Repository)) return "SoftwareSourceCode";
  return project.kind === ProjectKind.Website ? "WebSite" : "CreativeWork";
}

/** Its own page. Every project has a star, and one that lost it is still in the list. */
function projectUrl({ slug }: Project, language: Language): string {
  return absolute(starPath(starByRef(slug)?.id ?? StarId.Betelgeuse, language));
}

function projectNode(project: Project, language: Language): JsonLdNode {
  const url = projectUrl(project, language);
  const repository = linkTo(project, ProjectLinkKind.Repository);
  const languages = project.stack.filter((tool) => CODE.has(tool));

  return {
    "@type": projectType(project),
    "@id": `${projectUrl(project, DEFAULT_LANGUAGE)}#project`,
    name: project.name,
    url: linkTo(project, ProjectLinkKind.Website) ?? url,
    mainEntityOfPage: { "@id": `${url}#page` },
    description: project.summary,
    abstract: project.body.join(" "),
    author: { "@id": PERSON_ID },
    creator: { "@id": PERSON_ID },
    dateCreated: project.from,
    keywords: project.stack.join(", "),
    ...(repository && { codeRepository: repository, programmingLanguage: languages }),
    ...(project.media.length > 0 && { image: project.media.map(({ src }) => absolute(src)) }),
    ...(project.links.length > 0 && { sameAs: project.links.map(({ href }) => href) }),
    ...(project.client && { sponsor: { "@type": "Person", name: project.client } }),
    ...(project.status === ProjectStatus.Shipped && { creativeWorkStatus: "Published" }),
  };
}

/** Trail from the origin to a star, so results show a readable path. The origin has none. */
function breadcrumbNode(id: StarId, language: Language): JsonLdNode | null {
  if (id === StarId.Sirius) return null;
  const copy = copyIn(language);
  const { parent } = getStar(id);
  const trail = [parent, id].filter((step): step is StarId => Boolean(step) && step !== StarId.Sirius);
  const steps = [
    { name: pagesIn(language).labels.home, item: absolute(starPath(StarId.Sirius, language)) },
    ...trail.map((step) => ({
      name: copy.star(step).section,
      item: absolute(starPath(step, language)),
    })),
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...step,
    })),
  };
}

/** Page type that matches what the star actually holds. */
function pageType(id: StarId): string {
  switch (id) {
    case StarId.Sirius:
    case StarId.Vega:
      return "ProfilePage";
    case StarId.Canopus:
      return "ContactPage";
    case StarId.Betelgeuse:
      return "CollectionPage";
    case StarId.Antares:
    case StarId.Polaris:
      return "AboutPage";
    default:
      return "WebPage";
  }
}

/** The list on the projects page. Each project is described in full on its own page. */
function projectListNode(url: string, language: Language): JsonLdNode {
  const { projects } = copyIn(language);
  return {
    "@type": "ItemList",
    "@id": `${url}#projects`,
    name: pagesIn(language).labels.projectsBy(PROFILE.name),
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: project.name,
      url: projectUrl(project, language),
    })),
  };
}

/** The video the studio plays. */
function reelNode(url: string, language: Language): JsonLdNode {
  const { id, href, title, published, duration } = CHANNEL.featuredVideo;
  return {
    "@type": "VideoObject",
    "@id": `${url}#video`,
    name: title,
    description: pagesIn(language).labels.reel,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    uploadDate: published,
    duration,
    url: href,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    author: { "@id": PERSON_ID },
  };
}

/**
 * The full graph for one star's page: the page itself, the person, the site,
 * and whatever the star holds.
 */
export function starGraph(id: StarId, language: Language): JsonLdNode {
  const { title, description } = starPageCopy(id, language);
  const url = absolute(starPath(id, language));
  const type = pageType(id);

  const page: JsonLdNode = {
    "@type": type,
    "@id": `${url}#page`,
    url,
    name: title,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
    inLanguage: language,
    dateModified: REVISED,
    primaryImageOfPage: absolute(previewOf(id, language).url),
  };
  const breadcrumb = breadcrumbNode(id, language);
  if (breadcrumb) page.breadcrumb = breadcrumb;
  if (type === "ProfilePage") page.mainEntity = { "@id": PERSON_ID };

  const graph: JsonLdNode[] = [page, personNode(language), websiteNode(language)];

  if (id === StarId.Betelgeuse) {
    page.mainEntity = { "@id": `${url}#projects` };
    graph.push(projectListNode(url, language));
  }
  if (id === StarId.Rigel) {
    page.video = { "@id": `${url}#video` };
    graph.push(reelNode(url, language));
  }

  const { depth, ref } = getStar(id);
  const project = depth === StarDepth.Satellite ? copyIn(language).projectOf(ref) : undefined;
  if (project) {
    const node = projectNode(project, language);
    page.mainEntity = { "@id": node["@id"] };
    graph.push(node);
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

/** As the text of a script element, which one stray `<` in a sentence would otherwise close. */
export function scriptOf(node: JsonLdNode): string {
  return JSON.stringify(node).replaceAll("<", "\\u003c");
}
