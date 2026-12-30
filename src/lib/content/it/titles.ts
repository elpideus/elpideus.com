/**
 * Italian: what each page is called, in its scene and in the title of the window. The scene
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
  [StarId.Sirius]: { section: "Origine", page: `${PROFILE.name}, sviluppatore full stack e designer` },
  [StarId.Vega]: { section: "Chi sono", page: `Chi è ${PROFILE.name}` },
  [StarId.Polaris]: { section: "Percorso", page: "Dal PHP su tablet agli agenti AI, anno per anno" },
  [StarId.Betelgeuse]: { section: "Progetti", page: `I progetti di ${PROFILE.name}` },
  [StarId.Rigel]: { section: "Studio", page: "Montaggio video e il canale YouTube elpideus" },
  [StarId.Antares]: { section: "Strumenti", page: "Strumenti: TypeScript, React, Next.js, Rust" },
  [StarId.Aldebaran]: { section: "Passioni", page: "Videogiochi, musica, montaggio e scrittura" },
  [StarId.Proxima]: { section: "Diario", page: "Diario, in arrivo" },
  [StarId.Canopus]: { section: "Contatti", page: `Contatta ${PROFILE.name}` },
};

/** Of the page of a project: its name, and what somebody looking for such a thing would type. */
export const PROJECT_TITLES: Readonly<Record<ProjectSlug, string>> = {
  orither: "Orither: il telefono Android sul computer",
  greenlit: "Greenlit: revisione e video editing self-hosted",
  "demido-studio": "Demido Studio: un harness per piccoli modelli AI",
  lispizzicusi: "LiSpizzicusi.it: un sito WordPress fatto a mano",
  agrisense: "Agrisense: piattaforma web per l’IoT agricolo",
  televault: "TeleVault: spazio cloud costruito su Telegram",
  peakplay: "PeakPlay: le 100 canzoni più ascoltate del mondo",
  "breakout-schematics": "Breakout Schematics: indicatore per TradingView",
};
