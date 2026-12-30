/**
 * Photographs the site for its link previews: `public/previews/*.jpg`, and a folder of the
 * same for every other language.
 *
 * Run it against a running site after the sky, a title or the list of projects has
 * changed. It needs `playwright-core` and a Chromium with a real GPU, neither of
 * which is a dependency of the site:
 *
 *   node scripts/previews.mjs [http://localhost:3000] [English path ...]
 *   node scripts/previews.mjs [http://localhost:3000] --stars
 *
 * With `--stars` it takes the six stars behind the cards of "your star" instead,
 * `src/lib/seo/yourStarSky/*.jpg`, on which the words are set when a card is asked for.
 *
 * PLAYWRIGHT  where playwright-core is, if Node cannot find it by itself
 * CHROMIUM    the browser to use (default /usr/bin/chromium)
 */

import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

const SIZE = { width: 1200, height: 630 };
/** Messengers drop heavy previews, and this keeps every sky well below 200 KB. */
const QUALITY = 84;
/** The sky still drifts after the opening. This long, and it has come to rest. */
const REST_MS = 6500;

const [site = "http://localhost:3000", ...only] = process.argv.slice(2);
const root = join(import.meta.dirname, "..");

/** One star of each class, all of them far from the Milky Way: the words need a dark sky. */
const STARS = {
  B: "alkaid",
  A: "kappa-phoenicis",
  F: "beta-comae-berenices",
  G: "diphda",
  K: "alpha-piscis-austrini",
  M: "gliese-1",
};
const starTarget = join(root, "src", "lib", "seo", "yourStarSky");
/** Where the star stands on its card, rising out of the corner. */
const STAR = { x: 912, y: 716, r: 436 };
/** Large enough for the star to be photographed at the size it is printed. */
const STAR_FRAME = { width: 3000, height: 1650 };

const { chromium } = await import(
  process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : "playwright-core"
);

const read = async (address) => (await fetch(address)).text();
const pathOf = (address) => new URL(address).pathname;

/** Every page to photograph, as its path in each language, English first. */
async function pages() {
  const sitemap = await read(`${site}/sitemap.xml`);
  return [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)]
    .map(([entry]) => {
      const links = [...entry.matchAll(/hreflang="([a-z]{2})" href="([^"]+)"/g)];
      return {
        path: pathOf(entry.match(/<loc>([^<]+)/)[1]),
        languages: links.map(([, language, address]) => ({ language, path: pathOf(address) })),
      };
    })
    .filter(({ path, languages }) => languages.some((each) => each.language === "en" && each.path === path))
    .filter(({ path }) => !path.endsWith(".pdf") && !path.startsWith("/your-star"))
    .filter(({ path }) => only.length === 0 || only.includes(path));
}

/** What a page says about itself, from the data it carries for search engines. */
async function wordsOf(path) {
  const html = await read(site + path);
  const [, json] = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const nodes = JSON.parse(json)["@graph"];
  const person = nodes.find((node) => node["@type"] === "Person");
  const project = nodes.find((node) => node["@id"].endsWith("#project"));
  const trail = nodes[0].breadcrumb?.itemListElement;
  const [, image] = html.match(/<meta property="og:image" content="([^"]+)"/);
  return {
    file: pathOf(image),
    title: trail ? trail.at(-1).name : person.name.split(" ").join("\n"),
    line: project ? project.description : trail ? person.name : person.jobTitle,
    by: project ? person.name : null,
  };
}

/** The interface goes, whatever it says about its own visibility. */
const ONLY_SKY = `
  body * { visibility: hidden !important; }
  body canvas { visibility: visible !important; }`;

/** Leaves the sky, takes the interface away and sets the title where it always is. */
function compose({ onlySky, title, line, by }) {
  document.querySelector(".preview")?.remove();

  // The words stand where the shot leaves room for them. See `src/lib/three/shots.ts`.
  const words = document.querySelector(".scene-title")?.closest("[data-words]")?.dataset.words ?? "right";
  const [inset, dark] = {
    right: ["0 48px 0 50%", "to right"],
    left: ["0 50% 0 48px", "to left"],
    across: ["0 50% 210px 48px", null],
  }[words];
  const shade = dark
    ? `linear-gradient(${dark}, transparent 26%, rgb(4 4 4 / 0.08) 34%, rgb(4 4 4 / 0.3) 43%,
        rgb(4 4 4 / 0.6) 52%, rgb(4 4 4 / 0.78) 61%, rgb(4 4 4 / 0.84) 72%)`
    : "none";

  const style = document.querySelector("#preview-style") ?? document.createElement("style");
  style.id = "preview-style";
  style.textContent = `
    ${onlySky}
    body .preview, body .preview * { visibility: visible !important; }
    .preview { position: fixed; inset: ${inset}; z-index: 999; display: flex; flex-direction: column;
      justify-content: center; font-family: var(--font-sans); color: var(--color-ink); }
    .preview::before { content: ""; position: fixed; inset: 0; z-index: -1;
      background: ${shade}; }
    .preview b { align-self: flex-start; font-weight: 300; font-stretch: 125%; line-height: 0.96; letter-spacing: -0.035em;
      margin-left: -0.05em; white-space: pre-line; }
    .preview p { margin: 30px 0 0; font-size: 29px; line-height: 1.35; text-wrap: balance; }
    .preview small { margin-top: 10px; font-size: 24px; color: var(--color-muted); }`;
  document.head.append(style);

  const card = document.createElement("div");
  card.className = "preview";
  const heading = document.createElement("b");
  heading.textContent = title;
  const sentence = document.createElement("p");
  // A browser may end a line on any hyphen, and "self-" at the end of one looks like a mistake.
  for (const part of line.split(/(\S+-\S+)/)) {
    const whole = document.createElement("span");
    whole.textContent = part;
    if (part.includes("-")) whole.style.whiteSpace = "nowrap";
    sentence.append(whole);
  }
  card.append(heading, sentence);
  if (by) {
    const author = document.createElement("small");
    author.textContent = by;
    card.append(author);
  }
  document.body.append(card);

  // As large as the longest word and the height allow.
  for (let size = 118; size > 48; size -= 2) {
    heading.style.fontSize = `${size}px`;
    const { top } = heading.getBoundingClientRect();
    const { bottom } = card.lastElementChild.getBoundingClientRect();
    if (heading.scrollWidth <= card.clientWidth && bottom - top <= 500) break;
  }
}

/** Finds the disc in a photograph: everything on it is brighter than anything around it. */
async function discOf(picture) {
  const { data, info } = await sharp(picture)
    .greyscale()
    .blur(6)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let brightest = 0;
  for (let i = 0; i < data.length; i += channels) brightest = Math.max(brightest, data[i]);
  const box = { left: width, right: 0, top: height, bottom: 0 };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * channels] < brightest * 0.55) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  return {
    x: (box.left + box.right) / 2,
    y: (box.top + box.bottom) / 2,
    r: (box.right - box.left + box.bottom - box.top) / 4,
  };
}

/** Opens a page of the site and waits until its sky has come to rest. */
async function visit(viewport, path) {
  const page = await browser.newPage({ viewport });
  await page.goto(site + path);
  await page.waitForSelector('.opening[data-ready="true"]', { timeout: 90000 });
  await page.keyboard.press("Escape");
  await page.waitForSelector(".opening", { state: "detached" });
  await page.waitForTimeout(REST_MS);
  return page;
}

async function photographStars() {
  await mkdir(starTarget, { recursive: true });
  for (const [spectralClass, slug] of Object.entries(STARS)) {
    const page = await visit(STAR_FRAME, `/your-star/${slug}`);
    await page.addStyleTag({ content: ONLY_SKY });
    await page.waitForTimeout(400);
    const picture = await page.screenshot({ type: "png" });
    const disc = await discOf(picture);
    const scale = disc.r / STAR.r;
    const file = join(starTarget, `${spectralClass}.jpg`);
    await sharp(picture)
      .extract({
        left: Math.max(Math.round(disc.x - STAR.x * scale), 0),
        top: Math.max(Math.round(disc.y - STAR.y * scale), 0),
        width: Math.round(SIZE.width * scale),
        height: Math.round(SIZE.height * scale),
      })
      .resize(SIZE)
      .jpeg({ quality: 92, mozjpeg: true })
      .toFile(file);
    console.log(spectralClass, slug, disc);
    await page.close();
  }
}

async function photographPages() {
  for (const { path, languages } of await pages()) {
    // One sky for all of them. Only the words are set again.
    const page = await visit(SIZE, path);
    for (const each of languages) {
      const { file, ...words } = await wordsOf(each.path);
      await page.evaluate(compose, { onlySky: ONLY_SKY, ...words });
      await page.waitForTimeout(200);
      const picture = join(root, "public", file);
      await mkdir(dirname(picture), { recursive: true });
      await page.screenshot({ path: picture, type: "jpeg", quality: QUALITY });
      console.log(file);
    }
    await page.close();
  }
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
  args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=vulkan", "--enable-features=Vulkan"],
});
await (only.includes("--stars") ? photographStars() : photographPages());
await browser.close();
