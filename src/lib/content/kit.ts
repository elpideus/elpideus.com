/**
 * The toolkit scene, set as a credits roll.
 *
 * The list is what Stefan says he works with. Which projects a tool is in is not written
 * here: it is read from what each project says it is made with, so neither can claim
 * something the other does not.
 */

import { PROJECT_FACTS, type ProjectFacts } from "./projects";

/** Groups of the stack. */
export enum KitGroup {
  Languages = "languages",
  Frameworks = "frameworks",
  Data = "data",
  Systems = "systems",
  Design = "design",
}

/** In the order they are rendered. */
export const KIT_ITEMS: Readonly<Record<KitGroup, readonly string[]>> = {
  [KitGroup.Languages]: ["TypeScript", "JavaScript", "Java", "Kotlin", "Python", "Rust", "PHP", "Bash", "HTML", "CSS", "Sass"],
  [KitGroup.Frameworks]: ["Node", "Bun", "Next.js", "React", "Express", "Tailwind", "discord.js"],
  [KitGroup.Data]: ["PostgreSQL", "MySQL", "SQLite", "MongoDB", "Prisma"],
  [KitGroup.Systems]: ["Linux", "Fedora", "Arch", "Debian", "Ubuntu", "Kali", "Windows", "Nginx", "Vercel", "Git", "GitHub"],
  [KitGroup.Design]: ["DaVinci Resolve", "Premiere Pro", "After Effects", "Photoshop", "Illustrator", "Figma"],
};

export interface KitSection {
  readonly id: KitGroup;
  readonly group: string;
  readonly note: string;
  readonly items: readonly string[];
}

/** What a project calls a tool that goes by another name here. SCSS is how Sass is written. */
const ALIASES: Readonly<Record<string, string>> = { SCSS: "Sass" };

const IN_PROJECTS = new Map<string, ProjectFacts[]>();
for (const project of PROJECT_FACTS) {
  for (const part of project.stack) {
    const tool = ALIASES[part] ?? part;
    IN_PROJECTS.set(tool, [...(IN_PROJECTS.get(tool) ?? []), project]);
  }
}

/** The projects a tool is in, strongest first. None for most: he uses it, and it is not in one of these. */
export function projectsWith(tool: string): readonly ProjectFacts[] {
  return IN_PROJECTS.get(tool) ?? [];
}

/** Every project that something in the kit was used for. */
export const KIT_PROJECTS: readonly ProjectFacts[] = PROJECT_FACTS.filter((project) =>
  Object.values(KIT_ITEMS).some((items) => items.some((tool) => projectsWith(tool).includes(project))),
);
