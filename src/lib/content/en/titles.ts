/**
 * English: what each page is called, in its scene and in the title of the window. The scene
 * of a project has its name, so it only needs the title of its window.
 *
 * A window title is also the headline of a search result, which is cut at about sixty
 * characters, " - elpideus" included.
 */

import { StarId } from "@/lib/graph/types";

import { PROFILE } from "../profile";
import type { ProjectSlug } from "../projects";
import type { SectionId } from "../sections";

export interface SectionTitle {
  /** The scene's own title, one or two words. */
  readonly section: string;
  readonly page: string;
}

export const TITLES: Readonly<Record<SectionId, SectionTitle>> = {
  [StarId.Sirius]: { section: "Origin", page: `${PROFILE.name}, Full Stack Developer & Designer` },
  [StarId.Vega]: { section: "About", page: `About ${PROFILE.name}` },
  [StarId.Polaris]: { section: "Trajectory", page: "From PHP on a tablet to AI agents, year by year" },
  [StarId.Betelgeuse]: { section: "Projects", page: `Projects by ${PROFILE.name}` },
  [StarId.Rigel]: { section: "Studio", page: "Video editing and the elpideus YouTube channel" },
  [StarId.Antares]: { section: "Toolkit", page: "Toolkit: TypeScript, React, Next.js, Rust" },
  [StarId.Aldebaran]: { section: "Passions", page: "Games, music, video editing and writing" },
  [StarId.Proxima]: { section: "Journal", page: "Journal, coming soon" },
  [StarId.Canopus]: { section: "Contact", page: `Contact ${PROFILE.name}` },
};

/** Of the page of a project: its name, and what somebody looking for such a thing would type. */
export const PROJECT_TITLES: Readonly<Record<ProjectSlug, string>> = {
  orither: "Orither: an Android phone on your computer",
  greenlit: "Greenlit: self hosted video review and editing",
  "demido-studio": "Demido Studio: a harness for small AI models",
  lispizzicusi: "LiSpizzicusi.it: a WordPress site made by hand",
  agrisense: "Agrisense: a web platform for farm IoT devices",
  televault: "TeleVault: cloud storage on top of Telegram",
  peakplay: "PeakPlay: the 100 most played songs, every day",
  "breakout-schematics": "Breakout Schematics: a TradingView indicator",
};
