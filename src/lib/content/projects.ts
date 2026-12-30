/**
 * The projects: what can be checked about them. What they are for and how they work is
 * told in each language's `projects.ts`, under the same slug.
 *
 * What a project is written in and how far along it is come from its public
 * repository, last checked in December 2026.
 */

/** Lifecycle of a project, for structured data. People read `standing` instead. */
export enum ProjectStatus {
  Active = "active",
  Shipped = "shipped",
  UnderNda = "under-nda",
}

/** What a project link points at. */
export enum ProjectLinkKind {
  Repository = "repository",
  Website = "website",
}

/** What kind of thing it is, for search engines that show software differently from a site. */
export enum ProjectKind {
  Application = "application",
  Website = "website",
}

export interface ProjectLink {
  readonly kind: ProjectLinkKind;
  readonly href: string;
}

interface MediaFacts {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Drawn on white, or to stand on it. It is dimmed until someone looks at it. */
  readonly light?: boolean;
  /**
   * The round piece of it that crosses in front of the star in the list of projects: its
   * middle, and its width, as shares of the picture. One thing that can be read, not the
   * whole window. The first picture with one is the one that is shown.
   */
  readonly crop?: { readonly x: number; readonly y: number; readonly width: number };
  /** Stands for the project in the phone's list, where the picture is wide, instead of the one with a `crop`. */
  readonly wide?: boolean;
}

export interface ProjectMedia extends MediaFacts {
  readonly alt: string;
}

export interface ProjectFacts {
  /** Matches `StarNode.ref` of its satellite star. */
  readonly slug: ProjectSlug;
  readonly name: string;
  readonly kind: ProjectKind;
  readonly status: ProjectStatus;
  /** First and, once it is finished, last month: `2026-03`. */
  readonly from: string;
  readonly to?: string;
  readonly stack: readonly string[];
  readonly links: readonly ProjectLink[];
  readonly media: readonly MediaFacts[];
  readonly client?: string;
}

export type ProjectSlug =
  | "orither"
  | "greenlit"
  | "demido-studio"
  | "lispizzicusi"
  | "agrisense"
  | "televault"
  | "peakplay"
  | "breakout-schematics";

/** What a language says about a project. */
export interface ProjectWords {
  /** "November 2026 to now". */
  readonly period: string;
  readonly summary: string;
  /** The summary again, short enough for the first scene. */
  readonly brief: string;
  readonly body: readonly string[];
  /** How far along it is, in plain words. */
  readonly standing: string;
  /** The stack as a sentence. */
  readonly madeWith: string;
  /** What each picture shows, in the order of `media`. */
  readonly pictures: readonly string[];
}

/** A project with its words. */
export interface Project extends Omit<ProjectFacts, "media">, Omit<ProjectWords, "pictures"> {
  readonly media: readonly ProjectMedia[];
}

export const PROJECT_FACTS: readonly ProjectFacts[] = [
  {
    slug: "orither",
    name: "Orither",
    kind: ProjectKind.Application,
    from: "2026-11",
    status: ProjectStatus.Active,
    stack: ["Rust", "Tauri", "TypeScript", "React", "Kotlin", "Jetpack Compose"],
    links: [
      { kind: ProjectLinkKind.Website, href: "https://elpideus.github.io/orither/" },
      { kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/orither" },
    ],
    media: [
      {
        src: "/media/orither/home-page.webp",
        width: 2560,
        height: 1600,
        // The code that arrived on the phone, with a button to copy it.
        crop: { x: 0.387, y: 0.49, width: 0.36 },
      },
      {
        src: "/media/orither/photos.webp",
        width: 2560,
        height: 1600,
      },
      {
        src: "/media/orither/set-up.webp",
        width: 2560,
        height: 1600,
      },
    ],
  },
  {
    slug: "greenlit",
    name: "Greenlit",
    kind: ProjectKind.Application,
    from: "2026-11",
    status: ProjectStatus.Active,
    stack: ["TypeScript", "React", "PostgreSQL", "MCP", "Docker", "Node", "Tailwind"],
    links: [
      { kind: ProjectLinkKind.Website, href: "https://elpideus.github.io/greenlit/" },
      { kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/greenlit" },
    ],
    media: [
      { src: "/media/greenlit/library.webp", width: 1600, height: 1000, wide: true },
      {
        src: "/media/greenlit/review.webp",
        width: 1600,
        height: 1000,
        // The green light itself.
        crop: { x: 0.866, y: 0.232, width: 0.275 },
      },
      { src: "/media/greenlit/editor.webp", width: 1600, height: 1000 },
    ],
  },
  {
    slug: "demido-studio",
    name: "Demido Studio",
    kind: ProjectKind.Application,
    from: "2026-06",
    status: ProjectStatus.Active,
    stack: ["Rust", "TypeScript", "React"],
    links: [{ kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/demido-studio" }],
    media: [
      { src: "/media/demido-studio/main-page-home-page.jpeg", width: 1247, height: 823 },
      {
        src: "/media/demido-studio/knowledge-graph-window.png",
        width: 1280,
        height: 800,
        // The graph is round already, a world of its own.
        crop: { x: 0.393, y: 0.438, width: 0.372 },
      },
      { src: "/media/demido-studio/side-by-side-view-and-skill-system.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/code-reviewer-sub-agent-working.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/market-analysis-window.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/model-browser-window.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/sub-agents-edit-window.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/full-window-json-graph-explorer-viewer.png", width: 1280, height: 800 },
      { src: "/media/demido-studio/sources-details-panel-open.png", width: 1280, height: 800 },
    ],
  },
  {
    slug: "lispizzicusi",
    name: "LiSpizzicusi.it",
    kind: ProjectKind.Website,
    from: "2026-08",
    status: ProjectStatus.Active,
    stack: ["WordPress", "PHP", "SCSS"],
    links: [{ kind: ProjectLinkKind.Website, href: "https://lispizzicusi.it" }],
    media: [
      {
        src: "/media/lispizzicusi/lispizzicusi.it-home-page.png",
        width: 2020,
        height: 1266,
        // The headline: the music that makes people dance.
        crop: { x: 0.403, y: 0.569, width: 0.54 },
      },
      { src: "/media/lispizzicusi/lispizzicusi.it-logo.png", width: 3096, height: 3096 },
    ],
  },
  {
    slug: "agrisense",
    name: "Agrisense",
    kind: ProjectKind.Application,
    from: "2026-02",
    status: ProjectStatus.UnderNda,
    stack: ["Next.js", "React", "Supabase", "PostgreSQL"],
    links: [],
    media: [],
    client: "Alessandro Zago",
  },
  {
    slug: "televault",
    name: "TeleVault",
    kind: ProjectKind.Application,
    from: "2026-03",
    status: ProjectStatus.Active,
    stack: ["TypeScript", "React", "Python", "FastAPI", "PostgreSQL", "MTProto", "Tailwind", "Nginx", "Docker"],
    links: [{ kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/TeleVault" }],
    media: [],
  },
  {
    slug: "peakplay",
    name: "PeakPlay",
    kind: ProjectKind.Website,
    from: "2026-02",
    to: "2026-04",
    status: ProjectStatus.Shipped,
    stack: ["TypeScript", "React", "Tailwind", "Express", "Vercel"],
    links: [
      { kind: ProjectLinkKind.Website, href: "https://peakplay.vercel.app" },
      { kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/peakplay" },
    ],
    media: [
      {
        src: "/media/peakplay/peakplay-og-image.png",
        width: 1200,
        height: 630,
        light: true,
        crop: { x: 0.53, y: 0.49, width: 1.02 },
      },
      { src: "/media/peakplay/peakplay-logo.png", width: 512, height: 512, light: true },
    ],
  },
  {
    slug: "breakout-schematics",
    name: "Breakout Schematics Indicator",
    kind: ProjectKind.Application,
    from: "2026-03",
    to: "2026-05",
    status: ProjectStatus.Shipped,
    stack: ["Pine Script"],
    links: [
      { kind: ProjectLinkKind.Repository, href: "https://github.com/elpideus/BreakoutSchematicsIndicator" },
    ],
    media: [],
    client: "Giovanni Roma",
  },
];

/** The four on the first scene, strongest first. */
export const LEADING_SLUGS: readonly ProjectSlug[] = ["orither", "greenlit", "demido-studio", "televault"];
