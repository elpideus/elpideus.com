/**
 * Makes `src/app/favicon.ico` from `src/app/icon.svg`.
 *
 * Browsers take the SVG. This is for everything that asks for `/favicon.ico` without
 * reading the page first: feed readers, chat previews, some search engines. Run it again
 * if the mark changes:
 *
 *   node scripts/favicon.mjs
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

/** Google wants a multiple of 48. The others are what a tab and a bookmark are drawn at. */
const SIZES = [16, 32, 48];
const HEADER = 6;
const ENTRY = 16;

const app = join(import.meta.dirname, "..", "src", "app");
const mark = await readFile(join(app, "icon.svg"));
const pictures = await Promise.all(
  SIZES.map((size) => sharp(mark, { density: 96 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()),
);

const directory = Buffer.alloc(HEADER + ENTRY * SIZES.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(SIZES.length, 4);

let offset = directory.length;
pictures.forEach((picture, i) => {
  const at = HEADER + ENTRY * i;
  directory.writeUInt8(SIZES[i], at);
  directory.writeUInt8(SIZES[i], at + 1);
  directory.writeUInt16LE(1, at + 4);
  directory.writeUInt16LE(32, at + 6);
  directory.writeUInt32LE(picture.length, at + 8);
  directory.writeUInt32LE(offset, at + 12);
  offset += picture.length;
});

await writeFile(join(app, "favicon.ico"), Buffer.concat([directory, ...pictures]));
