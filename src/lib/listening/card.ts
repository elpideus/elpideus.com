/**
 * The now playing card, drawn as a standalone SVG for the GitHub profile.
 *
 * It lives on GitHub rather than on the site, so the usual rules bend: there is
 * a light palette because GitHub has light themes, and nothing may load from
 * elsewhere because GitHub serves the card through an `<img>` tag. Motion is
 * CSS only (the one thing an image can still do).
 *
 * The record behind the cover is the eclipse from the site's opening: a black
 * disc with light along its rim. While something plays, a bead of light goes
 * round it. There is no frame, so the card sits on GitHub's page as text does.
 *
 * Long titles fade out at the right edge instead of being cut at a character
 * count, because the font that renders them depends on the viewer's machine.
 */

import { ListeningState, type Listening } from "./lastfm";

export enum CardTheme {
  Dark = "dark",
  Light = "light",
  /** Follows the viewer's colour scheme, dark first like the site. */
  Auto = "auto",
}

export function parseTheme(value: string | null): CardTheme {
  return Object.values(CardTheme).find((theme) => theme === value) ?? CardTheme.Auto;
}

export interface CardInput {
  readonly listening: Listening;
  /** Cover as a data URI, or null for the drawn placeholder. */
  readonly artwork: string | null;
  readonly theme: CardTheme;
  readonly now: Date;
}

const WIDTH = 540;
const HEIGHT = 128;
const COVER = { x: 0, y: 16, size: 96 } as const;
const RECORD_RADIUS = 47;
/** Peeks out behind a cover, and stands alone at the left edge without one. */
const RECORD_X = { behindCover: 88, alone: 64 } as const;
/** Room between the picture and the words. */
const GUTTER = 32;
const RIGHT = WIDTH - 8;

const PALETTES = {
  [CardTheme.Dark]: {
    title: "#f3f1ed",
    artist: "#aeaaa3",
    quiet: "#8d8a84",
    edge: "rgba(243,241,237,.12)",
    glow: ".5",
    margin: "0",
  },
  [CardTheme.Light]: {
    title: "#14130f",
    artist: "#4f4c46",
    quiet: "#6b6861",
    edge: "rgba(20,19,15,.12)",
    /** Light does not show on a white page, so the rim gets black around it instead. */
    glow: "0",
    margin: "1",
  },
} as const;

/** GitHub's own stack: no web font can load in here, and it matches the page. */
const FONT = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif`;

const SPOTIFY_GLYPH =
  "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Scrobble text is third party input: escape it and drop what XML forbids. */
function escape(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .slice(0, 160)
    .replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

const RELATIVE = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
] as const;

function timeAgo(then: Date, now: Date): string {
  const seconds = (now.getTime() - then.getTime()) / 1000;
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return RELATIVE.format(-Math.floor(seconds / size), unit);
  }
  return "just now";
}

function palette(theme: CardTheme): string {
  const declare = (values: Record<string, string>) =>
    `:root{${Object.entries(values).map(([key, value]) => `--${key}:${value}`).join(";")}}`;
  if (theme !== CardTheme.Auto) return declare(PALETTES[theme]);
  return `${declare(PALETTES[CardTheme.Dark])}@media (prefers-color-scheme:light){${declare(PALETTES[CardTheme.Light])}}`;
}

function styles(theme: CardTheme): string {
  return `${palette(theme)}
text{font-family:${FONT}}
.label{font-size:13px;fill:var(--quiet)}
.title{font-size:20px;font-weight:600;fill:var(--title)}
.artist{font-size:14px;fill:var(--artist)}
.album{font-size:13px;fill:var(--quiet)}
.mark{fill:var(--quiet)}
.edge{fill:none;stroke:var(--edge)}
.glow{opacity:var(--glow)}
.margin{opacity:var(--margin)}
.bead{transform:rotate(${BEAD_REST}deg)}
.live .bead{animation:orbit 9s linear infinite}
.live .record{animation:emerge 1.6s cubic-bezier(.16,1,.3,1) both}
@keyframes orbit{to{transform:rotate(${BEAD_REST + 360}deg)}}
@keyframes emerge{from{transform:translateX(-36px)}}`;
}

/** Where the bead rests: high on the right, as on the site. */
const BEAD_REST = -28;

function record(x: number): string {
  const grooves = [41, 36, 31, 26, 21]
    .map((radius) => `<circle r="${radius}"/>`)
    .join("");
  return `<g class="record"><g transform="translate(${x} ${HEIGHT / 2})">
<circle class="glow" r="${RECORD_RADIUS + 16}" fill="url(#corona)"/>
<circle class="margin" r="${RECORD_RADIUS + 3}" fill="#040404"/>
<circle r="${RECORD_RADIUS}" fill="#040404"/>
<g fill="none" stroke="#f3f1ed" stroke-opacity=".07" stroke-width=".7">${grooves}</g>
<circle r="${RECORD_RADIUS - 0.75}" fill="none" stroke="#f3f1ed" stroke-opacity=".55" stroke-width="1"/>
<g class="bead"><circle r="${RECORD_RADIUS - 0.75}" fill="none" stroke="url(#crescent)" stroke-width="1.6"/>
<circle cx="${RECORD_RADIUS - 0.75}" r="13" fill="url(#flare)"/><circle cx="${RECORD_RADIUS - 0.75}" r="2.2" fill="#fff"/></g>
</g></g>`;
}

interface Copy {
  readonly label: string;
  readonly title: string;
  readonly artist: string;
  readonly album: string;
  readonly summary: string;
}

function copyFor(listening: Listening, now: Date): Copy {
  switch (listening.state) {
    case ListeningState.Playing:
      return {
        label: "Playing now",
        ...listening.track,
        summary: `Now playing on Spotify: ${listening.track.title} by ${listening.track.artist}`,
      };
    case ListeningState.Recent: {
      const { track } = listening;
      const age = track.playedAt ? timeAgo(track.playedAt, now) : "a while ago";
      return {
        label: `Played ${age}`,
        ...track,
        summary: `Last played on Spotify: ${track.title} by ${track.artist}`,
      };
    }
    case ListeningState.Silent:
      return {
        label: "",
        title: "Quiet for now",
        artist: "The next song I play on Spotify shows up here.",
        album: "",
        summary: "Not listening to anything on Spotify right now",
      };
  }
}

export function renderCard({ listening, artwork, theme, now }: CardInput): string {
  const live = listening.state === ListeningState.Playing;
  const copy = copyFor(listening, now);
  const { x, y, size } = COVER;
  const recordX = artwork ? RECORD_X.behindCover : RECORD_X.alone;
  const textX = recordX + RECORD_RADIUS + GUTTER;

  const lines = [
    { className: "label", text: copy.label, height: 24 },
    { className: "title", text: copy.title, height: 26 },
    { className: "artist", text: copy.artist, height: 21 },
    { className: "album", text: copy.album, height: 20 },
  ].filter((line) => line.text !== "");
  let baseline = (HEIGHT - lines.reduce((sum, line) => sum + line.height, 0)) / 2 - 6;
  const words = lines
    .map(({ className, text, height }) => {
      baseline += height;
      return `<text class="${className}" x="${textX}" y="${baseline}">${escape(text)}</text>`;
    })
    .join("\n");

  const cover = artwork
    ? `<g clip-path="url(#cover)"><image href="${artwork}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice"/></g>
<rect class="edge" x="${x + 0.5}" y="${y + 0.5}" width="${size - 1}" height="${size - 1}" rx="3.5"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="summary">
<title id="summary">${escape(copy.summary)}</title>
<defs>
<style>${styles(theme)}</style>
<clipPath id="cover"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="4"/></clipPath>
<radialGradient id="corona"><stop offset=".72" stop-color="#f3f1ed" stop-opacity=".55"/><stop offset=".84" stop-color="#f3f1ed" stop-opacity=".14"/><stop offset="1" stop-color="#f3f1ed" stop-opacity="0"/></radialGradient>
<radialGradient id="flare"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="crescent"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="${RIGHT - 72}" y1="0" x2="${RIGHT - 32}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="overflow" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#fade)"/></mask>
</defs>
<g class="${live ? "live" : "idle"}">
${record(recordX)}
${cover}
<g mask="url(#overflow)">
${words}
</g>
<path class="mark" transform="translate(${RIGHT - 16} ${HEIGHT / 2 - 8}) scale(.6667)" d="${SPOTIFY_GLYPH}"/>
</g>
</svg>`;
}
