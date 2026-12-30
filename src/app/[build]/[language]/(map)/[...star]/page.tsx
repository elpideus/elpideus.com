import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { StarDocument } from "@/components/seo/StarDocument";
import { isBuild } from "@/lib/build";
import { STARS } from "@/lib/graph/nodes";
import type { StarId } from "@/lib/graph/types";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "@/lib/i18n/language";
import { starMetadata } from "@/lib/seo/metadata";
import { canonicalPath, lostPath, readPath, starFromPath, starPath } from "@/lib/seo/routes";

import { languageOf, type PageParams } from "../../params";

/**
 * Every star of the map, as a page: its head, its structured data and its readable twin.
 *
 * There is one file for all of them because the addresses are words, and every language has
 * its own (`/projects`, `/it/progetti`). Which word belongs to which star is a table
 * (`lib/seo/routes.ts`), not a tree of folders.
 *
 * The front door has a file of its own beside this folder, which borrows what is here. It
 * must not be an optional segment of this one: Vercel builds such a page well the first
 * time, and on every later rebuild gets a "not found" for the address with nothing after
 * the language.
 */
interface StarParams extends PageParams {
  /** What comes after the language. Missing for the star of the front door. */
  readonly star?: string[];
}

interface StarPageProps {
  readonly params: Promise<StarParams>;
}

const partsOf = (path: string) => readPath(path).rest.split("/").filter(Boolean);

/**
 * All of them are made when the site is built, and with them one address that has nothing at
 * it. Every wrong address is answered with that one, so that nothing has to be drawn for a
 * robot trying doors.
 */
export function generateStaticParams({ params: { language } }: { params: PageParams }) {
  const own = isLanguage(language) ? language : DEFAULT_LANGUAGE;
  const paths = [...STARS.map(({ id }) => starPath(id, own)), lostPath(own)];
  return paths.map(partsOf).filter((parts) => parts.length > 0).map((star) => ({ star }));
}

interface Found {
  readonly id: StarId;
  readonly language: Language;
}

/** The star at an address, or somewhere else entirely. */
async function find(params: Promise<StarParams>): Promise<Found> {
  const { build, language: code, star = [] } = await params;
  const language = await languageOf(params);
  const path = `/${[...(code === DEFAULT_LANGUAGE ? [] : [code]), ...star].join("/")}`;

  const right = isBuild(build) ? canonicalPath(path, language) : null;
  if (!right) notFound();
  // A word from another language, or a capital: the page exists, at one address only.
  if (right !== path) permanentRedirect(right);

  const id = starFromPath(path);
  if (!id) notFound();
  return { id, language };
}

export async function generateMetadata({ params }: StarPageProps): Promise<Metadata> {
  const { id, language } = await find(params);
  return starMetadata(id, language);
}

export default async function StarPage({ params }: StarPageProps) {
  const { id, language } = await find(params);
  return <StarDocument id={id} language={language} />;
}
