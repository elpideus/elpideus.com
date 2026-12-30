/**
 * Romanian: what each page is called, in its scene and in the title of the window. The scene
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
  [StarId.Sirius]: { section: "Origine", page: `${PROFILE.name}, dezvoltator full stack și designer` },
  [StarId.Vega]: { section: "Despre mine", page: `Despre ${PROFILE.name}` },
  [StarId.Polaris]: { section: "Parcurs", page: "De la PHP pe o tabletă la agenți AI, an cu an" },
  [StarId.Betelgeuse]: { section: "Proiecte", page: `Proiectele lui ${PROFILE.name}` },
  [StarId.Rigel]: { section: "Studio", page: "Montaj video și canalul de YouTube elpideus" },
  [StarId.Antares]: { section: "Instrumente", page: "Instrumente: TypeScript, React, Next.js, Rust" },
  [StarId.Aldebaran]: { section: "Pasiuni", page: "Jocuri, muzică, montaj video și scris" },
  [StarId.Proxima]: { section: "Jurnal", page: "Jurnal, în curând" },
  [StarId.Canopus]: { section: "Contact", page: `Scrie-i lui ${PROFILE.name}` },
};

/** Of the page of a project: its name, and what somebody looking for such a thing would type. */
export const PROJECT_TITLES: Readonly<Record<ProjectSlug, string>> = {
  orither: "Orither: telefonul Android pe calculator",
  greenlit: "Greenlit: review și montaj video self-hosted",
  "demido-studio": "Demido Studio: un harness pentru modele AI mici",
  lispizzicusi: "LiSpizzicusi.it: site WordPress scris de mână",
  agrisense: "Agrisense: platformă web pentru IoT agricol",
  televault: "TeleVault: stocare în cloud peste Telegram",
  peakplay: "PeakPlay: cele mai ascultate 100 de melodii",
  "breakout-schematics": "Breakout Schematics: indicator TradingView",
};
