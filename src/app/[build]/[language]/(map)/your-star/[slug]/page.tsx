import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { YourStarDocument } from "@/components/seo/YourStarDocument";
import { MeetStar } from "@/components/your-star/MeetStar";
import type { YourStar } from "@/lib/content/yourStars";
import type { Language } from "@/lib/i18n/language";
import { yourStarPath } from "@/lib/seo/routes";
import { yourStarMetadata } from "@/lib/seo/yourStar";
import { getYourStar } from "@/lib/yourStar";

import { languageOf, type PageParams } from "../../../params";

/**
 * One star, as somebody was sent it. The page hands the star to the sky, so that the
 * camera can be on its way before the list of all of them has been loaded.
 */
interface PageProps {
  readonly params: Promise<PageParams & { readonly slug: string }>;
}

/** Most of the 243 will never be asked for, so each is made when somebody first is, and kept. */
export function generateStaticParams(): { slug: string }[] {
  return [];
}

async function find(params: PageProps["params"]): Promise<{ star: YourStar; language: Language }> {
  const language = await languageOf(params);
  const { slug } = await params;
  const star = getYourStar(slug.toLowerCase());
  if (!star) notFound();
  if (star.slug !== slug) permanentRedirect(yourStarPath(language, star.slug));
  return { star, language };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { star, language } = await find(params);
  return yourStarMetadata(star, language);
}

export default async function StarPage({ params }: PageProps) {
  const { star, language } = await find(params);
  return (
    <>
      <MeetStar star={star} />
      <YourStarDocument language={language} star={star} />
    </>
  );
}
