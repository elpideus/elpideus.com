/** The sections of the site: every star that is not a project. */

import type { StarId } from "@/lib/graph/types";

export type SectionId =
  | StarId.Sirius
  | StarId.Vega
  | StarId.Polaris
  | StarId.Betelgeuse
  | StarId.Rigel
  | StarId.Antares
  | StarId.Aldebaran
  | StarId.Proxima
  | StarId.Canopus;
