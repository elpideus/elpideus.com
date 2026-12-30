import type { NextConfig } from "next";

import { Build } from "@/lib/build";
import { StarId } from "@/lib/graph/types";
import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "@/lib/i18n/language";
import {
  CURRICULUM_FILE,
  ORIGIN_PATH,
  STAR_WORDS,
  curriculumPath,
  lostPath,
  readPath,
  starPath,
  yourStarPath,
} from "@/lib/seo/routes";

/*
 * Addresses.
 *
 * Every page is made ahead of time, once for each build and language, and stored under an
 * inner address (`src/app/[build]/[language]`, so `/touch/it/progetti`). The public one
 * (`/it/progetti`) is written over to it here, from the table in `lib/seo/routes.ts` and
 * from who is asking. This is a list of rules and not a proxy, so a CDN follows it by
 * itself and no server has to wake up for a page.
 */

type Rewrite = { source: string; destination: string };
type Condition = { type: "header"; key: string; value: string };

const OTHERS = LANGUAGES.map(({ id }) => id).filter((id) => id !== DEFAULT_LANGUAGE);
const oneOf = (words: readonly string[]) => `(${[...new Set(words)].join("|")})`;

const userAgent = (words: readonly string[]): Condition => ({
  type: "header",
  key: "user-agent",
  value: `.*(?:${words.join("|")}).*`,
});

/**
 * Phones and tablets. An iPad that says it is a Mac is not among them, and neither is a small
 * window: the browser corrects those once it can measure the screen (`useHandheld`).
 */
const TOUCH = userAgent([
  "iPhone",
  "iPad",
  "iPod",
  "Android",
  "Mobile",
  "Silk/",
  "Kindle",
  "PlayBook",
  "BlackBerry",
  "BB10",
  "Opera Mini",
  "Windows Phone",
  "KAIOS",
]);

/** Android as well, but across a room or on a head, where nothing is touched. */
const NOT_TOUCH = userAgent(["TV", "BRAVIA", "AFT[A-Z]", "CrKey", "Quest", "OculusBrowser"]);

/** The parts of an address after the language that lead to a page of the map. */
const [SECTIONS, PROJECTS] = [1, 2].map((depth) =>
  STAR_WORDS.map((words) => words.split("/")).filter((parts) => parts.length === depth),
);
const SECTION = `/:star${oneOf(SECTIONS.map(([section]) => section))}`;
const PROJECT = `/:list${oneOf(PROJECTS.map(([list]) => list))}/:project${oneOf(PROJECTS.map(([, slug]) => slug))}`;

/**
 * The pages of a build, from the most particular to everything else.
 *
 * A star is found under any language's word for it, and under capitals, because the page
 * itself sends those on to the right address. So what was typed is handed over as it is.
 */
function pagesOf(build: Build): Rewrite[] {
  const languages = [
    { prefix: "", inner: `/${build}/${DEFAULT_LANGUAGE}` },
    { prefix: `/:language${oneOf(OTHERS)}`, inner: `/${build}/:language` },
  ];
  const stars = languages.flatMap(({ prefix, inner }) => [
    { source: prefix || ORIGIN_PATH, destination: inner },
    { source: `${prefix}${SECTION}`, destination: `${inner}/:star` },
    { source: `${prefix}${PROJECT}`, destination: `${inner}/:list/:project` },
  ]);
  const yours = LANGUAGES.flatMap(({ id }) =>
    ["", "/:slug"].map((slug) => ({
      source: `${yourStarPath(id)}${slug}`,
      destination: `/${build}/${id}/your-star${slug}`,
    })),
  );
  return [...stars, ...yours];
}

/** Pictures and documents, which are the same file for everybody. */
const FILES: readonly Rewrite[] = LANGUAGES.flatMap(({ id }) => [
  { source: `${yourStarPath(id)}/card`, destination: `/${Build.Desktop}/${id}/your-star/card` },
  { source: `${yourStarPath(id)}/:slug/card`, destination: `/${Build.Desktop}/${id}/your-star/:slug/card` },
  { source: curriculumPath(id), destination: `/${Build.Desktop}/${id}/${CURRICULUM_FILE}` },
]);

/** Whatever is left. All of it is one page, so that nothing is drawn for a robot trying doors. */
function lostIn(language: Language): Rewrite {
  const destination = `/${Build.Desktop}/${language}/${readPath(lostPath(language)).rest}`;
  if (language !== DEFAULT_LANGUAGE) return { source: `/${language}/(.*)`, destination };
  return { source: "/((?!_next/|_vercel/).*)", destination };
}

function rewrites() {
  return [
    ...FILES,
    ...pagesOf(Build.Touch).map((rule) => ({ ...rule, has: [TOUCH], missing: [NOT_TOUCH] })),
    ...pagesOf(Build.Desktop),
    // English last, because its addresses start with nothing and so do everybody's.
    ...OTHERS.map(lostIn),
    lostIn(DEFAULT_LANGUAGE),
  ];
}

/** Everything that has one right address and is reached under another. All of them for good. */
function redirects() {
  const inner = `(${Object.values(Build).join("|")})`;
  return [
    {
      source: "/:path*",
      has: [{ type: "host" as const, value: "www.elpideus.com" }],
      destination: "https://elpideus.com/:path*",
    },
    ...[`/${DEFAULT_LANGUAGE}`, `/${inner}/${DEFAULT_LANGUAGE}`].flatMap((prefix) => [
      { source: prefix, destination: ORIGIN_PATH },
      { source: `${prefix}/:path+`, destination: "/:path+" },
    ]),
    { source: `/${inner}`, destination: ORIGIN_PATH },
    { source: `/${inner}/:language${oneOf(OTHERS)}/:path*`, destination: "/:language/:path*" },
    // The old address of the curriculum.
    { source: "/api/cv", destination: curriculumPath(DEFAULT_LANGUAGE) },
    // "Your star" in the words of another language.
    ...LANGUAGES.flatMap(({ id }) =>
      LANGUAGES.filter((other) => other.id !== id).map((other) => ({
        source: `${starPath(StarId.Sirius, id)}/${readPath(yourStarPath(other.id)).rest}/:rest*`.replace("//", "/"),
        destination: `${yourStarPath(id)}/:rest*`,
      })),
    ),
  ].map((rule) => ({ ...rule, permanent: true }));
}

/**
 * The folders of `public`. Their names stay the same when what is in them does not, so a
 * browser may keep them for a day, and for a week more while it asks for the new one behind
 * the visitor's back. Everything Next.js builds has a name that changes, and is kept forever.
 */
const PUBLIC_FOLDERS = ["audio", "brand", "eclipse", "media", "previews", "sky"];

function headers() {
  return [
    {
      source: `/:folder${oneOf(PUBLIC_FOLDERS)}/:file*`,
      headers: [
        { key: "cache-control", value: "public, max-age=86400, stale-while-revalidate=604800" },
      ],
    },
  ];
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "yt3.ggpht.com" },
    ],
  },
  outputFileTracingExcludes: {
    "*": ["./prototype/**", "./docs/**"],
  },
  allowedDevOrigins: ["192.168.1.60", "192.168.1.71", "localhost", "demido-v0-0-1"],
  rewrites: async () => rewrites(),
  redirects: async () => redirects(),
  headers: async () => headers(),
};

export default nextConfig;
