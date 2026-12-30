/**
 * The card of a visitor's star: what a friend sees in the chat before they tap it.
 *
 * It is a poster, and it is mostly seen three hundred pixels wide, so it says two
 * things: the name, as large as it will go, and how far away that is. The star rises
 * out of the bottom corner, too large to fit. There is no year on it, because cards
 * are kept for months by whoever shows them and the year moves on.
 *
 * The star is a photograph of the site's own sky, one for each spectral class
 * (`scripts/previews.mjs --stars`). The words are drawn over it on request, and the
 * whole is sent as a JPEG: the PNG that `ImageResponse` returns would weigh a megabyte,
 * and messengers drop a preview that heavy without a word. The typeface is a cut of the
 * site's own, kept in the repository: nobody is asked for anything when a card is made.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import type { YourStar } from "@/lib/content/yourStars";

import { PREVIEW_SIZE } from "./previews";

const WIDTH = PREVIEW_SIZE.width;
/** Well under what messengers accept, and no blocks in the dark. */
const QUALITY = 86;
const INK = "#f3f1ed";
const MUTED = "#c4c0b9";

const MARGIN = 64;

const TITLE = { name: "Card Title", weight: 300 } as const;
const TEXT = { name: "Card Text", weight: 400 } as const;

type ClassKey = `${YourStar["spectralClass"]}`;

/** Whole paths and no variables in them, so that the build knows to bring the files along. */
const PICTURES: Record<ClassKey, () => Promise<Buffer>> = {
  B: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/B.jpg")),
  A: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/A.jpg")),
  F: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/F.jpg")),
  G: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/G.jpg")),
  K: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/K.jpg")),
  M: () => readFile(join(process.cwd(), "src/lib/seo/yourStarSky/M.jpg")),
};

const fonts = () =>
  Promise.all([
    readFile(join(process.cwd(), "src/lib/seo/yourStarFont/title.ttf")),
    readFile(join(process.cwd(), "src/lib/seo/yourStarFont/text.ttf")),
  ]);

/** The widest a letter of the title gets on average, against its size. */
const LETTER = 0.575;
const LARGEST = { one: 188, two: 132 } as const;

/** Breaks a name so that its longest row is as short as possible, in two rows at the most. */
function rowsOf(title: string): readonly string[] {
  const words = title.split(" ");
  if (words.length === 1 || title.length <= 9) return [title];
  const breaks = words.slice(1).map((_, i) => [
    words.slice(0, i + 1).join(" "),
    words.slice(i + 1).join(" "),
  ]);
  const widest = (rows: readonly string[]) => Math.max(...rows.map((row) => row.length));
  return breaks.reduce((best, rows) => (widest(rows) < widest(best) ? rows : best));
}

function sizeOf(rows: readonly string[]): number {
  const letters = Math.max(...rows.map((row) => row.length));
  const largest = rows.length === 1 ? LARGEST.one : LARGEST.two;
  return Math.floor(Math.min(largest, (WIDTH - 2 * MARGIN) / (letters * LETTER)));
}

export interface CardOptions {
  readonly title: string;
  readonly line: string;
  readonly spectralClass: ClassKey;
}

/** The name and the line under it, on nothing. */
async function words(title: string, line: string): Promise<Buffer> {
  const [titleFont, textFont] = await fonts();
  const rows = rowsOf(title);
  const size = sizeOf(rows);

  const drawn = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: `${MARGIN - 14}px ${MARGIN}px`,
          color: INK,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            // Letters this large have a visible gap before their first stem.
            marginLeft: -0.055 * size,
            fontFamily: TITLE.name,
            fontSize: size,
            letterSpacing: -0.035 * size,
            lineHeight: 0.98,
          }}
        >
          {rows.map((row) => (
            <div key={row} style={{ display: "flex", whiteSpace: "nowrap" }}>
              {row}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 560,
            marginTop: 26,
            color: MUTED,
            fontFamily: TEXT.name,
            fontSize: 42,
            letterSpacing: -0.4,
            lineHeight: 1.25,
          }}
        >
          {line}
        </div>
      </div>
    ),
    {
      ...PREVIEW_SIZE,
      fonts: [
        { name: TITLE.name, data: titleFont, weight: TITLE.weight, style: "normal" },
        { name: TEXT.name, data: textFont, weight: TEXT.weight, style: "normal" },
      ],
    },
  );
  return Buffer.from(await drawn.arrayBuffer());
}

export async function starCard({ title, line, spectralClass }: CardOptions): Promise<Response> {
  const [sky, text] = await Promise.all([PICTURES[spectralClass](), words(title, line)]);
  const card = await sharp(sky)
    .composite([{ input: text }])
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(card), { headers: { "content-type": "image/jpeg" } });
}
