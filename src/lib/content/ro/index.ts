/** Romanian, all of it that a browser needs. What only search engines read is in `pages.ts`. */

import { Language } from "@/lib/i18n/language";

import { INTERFACE } from "./interface";
import { PROJECTS } from "./projects";
import { SKY } from "./sky";
import { STORY } from "./story";
import { PROJECT_TITLES, TITLES } from "./titles";

export const ROMANIAN = {
  language: Language.Romanian,
  ...INTERFACE,
  ...STORY,
  ...SKY,
  titles: TITLES,
  projectTitles: PROJECT_TITLES,
  projects: PROJECTS,
};
