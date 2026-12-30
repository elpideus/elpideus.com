/**
 * The two builds, as the first part of an address nobody ever sees.
 *
 * Every page exists once for each, so that all of them can be finished files: a CDN picks
 * the right one from the user agent (`next.config.ts`), and no server has to be awake to
 * look at it. The address in the browser stays the short one.
 *
 * `next.config.ts` reads this file too, so it imports nothing.
 */

export enum Build {
  Desktop = "desktop",
  Touch = "touch",
}

export const BUILDS: readonly Build[] = Object.values(Build);

export function isBuild(name: string): name is Build {
  return BUILDS.some((build) => build === name);
}
