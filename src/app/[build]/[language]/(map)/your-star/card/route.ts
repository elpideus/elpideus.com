import { pagesIn } from "@/lib/content/server";
import { SpectralClass } from "@/lib/content/yourStars";
import { starCard } from "@/lib/seo/yourStarCard";

import { FILES, languageOf, type PageParams } from "../../../params";

/** The card of the question. It never changes, so it is made once per language. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = false;

export function generateStaticParams(): PageParams[] {
  return [...FILES];
}

export async function GET(_request: Request, { params }: { params: Promise<PageParams> }): Promise<Response> {
  const { title, cardLine } = pagesIn(await languageOf(params)).yourStar;
  return starCard({ title, line: cardLine, spectralClass: SpectralClass.K });
}
