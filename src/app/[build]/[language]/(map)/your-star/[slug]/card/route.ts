import { copyIn, pagesIn } from "@/lib/content/server";
import { starCard } from "@/lib/seo/yourStarCard";
import { getYourStar } from "@/lib/yourStar";

import { languageOf, type PageParams } from "../../../../params";

/**
 * The card of one star. Drawn the first time somebody sends it and kept from then on:
 * most of the 243 will never be asked for, so none of them is made at build time.
 */
export const dynamic = "force-static";
export const revalidate = false;

type CardParams = PageParams & { readonly slug: string };

export function generateStaticParams(): CardParams[] {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<CardParams> }): Promise<Response> {
  const language = await languageOf(params);
  const star = getYourStar((await params).slug);
  if (!star) return new Response(null, { status: 404 });
  const { nameOf, distanceOf } = copyIn(language).yourStar;
  return starCard({
    title: nameOf(star),
    line: pagesIn(language).yourStar.away(distanceOf(star)),
    spectralClass: star.spectralClass,
  });
}
