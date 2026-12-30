/**
 * The shape of what a page says to a machine, in any language: titles and descriptions
 * for search results, and the labels of the readable twin.
 *
 * None of it is sent to a browser. A search result or an AI answer gets one line and has
 * to decide from it, so these lines are written for that reader: what is here, by whom.
 */

import type { ProjectSlug, ProjectLinkKind } from "./projects";
import type { SectionId } from "./sections";

export interface SectionPage {
  /** The line under the title of a search result. One or two sentences, at most 155 characters. */
  readonly description: string;
  /** Heading of the readable twin. */
  readonly heading: string;
  /** Opening paragraph, for a reader that wants a single quotable line. */
  readonly summary: string;
  /** After its name in the list of all pages. */
  readonly line: string;
}

export interface Pages {
  /** What the whole site is, for its manifest and its entry in a search engine. */
  readonly site: string;
  readonly sections: Readonly<Record<SectionId, SectionPage>>;
  /** Descriptions of the project pages, at most 155 characters. */
  readonly projects: Readonly<Record<ProjectSlug, string>>;
  readonly lost: { readonly title: string; readonly description: string };

  readonly yourStar: {
    readonly title: string;
    readonly description: string;
    /** For readers of the plain text, who cannot be asked. */
    readonly how: string;
    readonly cardLine: string;
    /** The one mention of it in the readable site. */
    readonly mention: string;
    /** "Vega, 25 light-years away". The distance comes with its unit. */
    readonly starTitle: (star: string, distance: string) => string;
    /** Under the name on a card: "25 light-years away". */
    readonly away: (distance: string) => string;
    readonly starDescription: (star: string, constellation: string, distance: string) => string;
  };

  /** Labels of the readable twin and of the structured data. */
  readonly labels: {
    readonly home: string;
    readonly sections: string;
    readonly languages: string;
    readonly name: string;
    readonly knownAs: string;
    readonly role: string;
    readonly age: string;
    readonly coding: string;
    readonly years: (years: number) => string;
    readonly location: string;
    readonly status: string;
    readonly period: string;
    readonly client: string;
    readonly stack: string;
    readonly tools: string;
    readonly channelOpened: (date: string) => string;
    readonly onYouTube: (name: string) => string;
    /** What the video in the studio is about, for search engines that list videos. */
    readonly reel: string;
    readonly curriculum: (name: string) => string;
    readonly projectsBy: (name: string) => string;
    readonly links: Readonly<Record<ProjectLinkKind, string>>;
    /** What he is good at besides the tools: "Full stack web development". */
    readonly crafts: readonly string[];
  };
}
