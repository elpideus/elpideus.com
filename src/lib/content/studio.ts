/** The studio scene: the reel, and the channel behind it. Its story is in each language's `story.ts`. */

export const CHANNEL = {
  name: "elpideus",
  href: "https://youtube.com/@elpideus",
  /** Channel id used by the stats route. Public data only. */
  handle: "@elpideus",
  /** Fallbacks used when the YouTube API is unavailable. */
  fallback: {
    subscribers: 1400,
    views: 1_000_000,
    videos: 0,
  },
  featuredVideo: {
    id: "SrIuKrPx0ew",
    href: "https://www.youtube.com/watch?v=SrIuKrPx0ew",
    /** What it is called on YouTube, so it is the same everywhere. */
    title: "Genshin is NOT the game you think it is",
    /** As YouTube has them, for search engines that list videos. */
    published: "2026-01-01T00:00:48+01:00",
    duration: "PT55M11S",
  },
  tools: ["DaVinci Resolve", "After Effects", "Photoshop", "OBS"],
} as const;

/** Rounded down, so that "more than 1,400" stays true between updates. */
export function roundedDown(count: number, step: number): number {
  return Math.floor(count / step) * step;
}
