/**
 * The trajectory: which years there are, on two tracks. What happened in them is told in
 * each language's `story.ts`, under the same names.
 */

/** Which side of the story an entry belongs to. */
export enum Track {
  Engineering = "engineering",
  Craft = "craft",
}

/** Where the work sat on the stack at the time. */
export enum StackFocus {
  Backend = "backend",
  BackendLeaning = "backend-leaning",
  Balanced = "balanced",
  Agentic = "agentic",
  Media = "media",
}

/** Every chapter, named after what happened. */
export enum Chapter {
  Tablet = "tablet",
  Python = "python",
  Laptop = "laptop",
  Java = "java",
  School = "school",
  Web = "web",
  React = "react",
  Depth = "depth",
  Agents = "agents",
  MovieMaker = "movie-maker",
  Thousand = "thousand",
  Channel = "channel",
  Adobe = "adobe",
  Live = "live",
  Resolve = "resolve",
}

interface ChapterFacts {
  readonly chapter: Chapter;
  readonly from: number;
  /** Only for a chapter longer than a year. */
  readonly to?: number;
  readonly focus: StackFocus;
  readonly href?: string;
}

export const JOURNEY_TRACKS: Readonly<Record<Track, readonly ChapterFacts[]>> = {
  [Track.Engineering]: [
    { chapter: Chapter.Tablet, from: 2017, focus: StackFocus.Backend },
    { chapter: Chapter.Python, from: 2018, focus: StackFocus.Backend },
    { chapter: Chapter.Laptop, from: 2019, focus: StackFocus.BackendLeaning },
    {
      chapter: Chapter.Java,
      from: 2020,
      focus: StackFocus.Backend,
      href: "https://www.spigotmc.org/search/295023700/",
    },
    { chapter: Chapter.School, from: 2021, to: 2022, focus: StackFocus.Backend },
    { chapter: Chapter.Web, from: 2023, focus: StackFocus.BackendLeaning },
    { chapter: Chapter.React, from: 2024, focus: StackFocus.Balanced },
    { chapter: Chapter.Depth, from: 2025, focus: StackFocus.Balanced },
    { chapter: Chapter.Agents, from: 2026, focus: StackFocus.Agentic },
  ],
  [Track.Craft]: [
    { chapter: Chapter.MovieMaker, from: 2019, focus: StackFocus.Media },
    { chapter: Chapter.Thousand, from: 2020, focus: StackFocus.Media },
    { chapter: Chapter.Channel, from: 2021, focus: StackFocus.Media },
    { chapter: Chapter.Adobe, from: 2022, to: 2024, focus: StackFocus.Media },
    { chapter: Chapter.Live, from: 2024, focus: StackFocus.Media },
    { chapter: Chapter.Resolve, from: 2025, to: 2026, focus: StackFocus.Media },
  ],
};

/** A chapter with its words, as the scene shows it. */
export interface JourneyEntry {
  readonly chapter: Chapter;
  /** The year it began, set large. */
  readonly year: string;
  /** "to 2022", or nothing for a single year. */
  readonly until: string | null;
  /** Both, for a line of text: "2021 to 2022". */
  readonly years: string;
  readonly title: string;
  readonly body: string;
  /** "Mostly back end". */
  readonly focus: string;
  readonly track: Track;
  readonly tags: readonly string[];
  readonly href?: string;
}

export interface JourneyTrack {
  readonly track: Track;
  /** On the switch. */
  readonly label: string;
  readonly entries: readonly JourneyEntry[];
}
