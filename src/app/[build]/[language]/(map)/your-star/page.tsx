import type { Metadata } from "next";

import { YourStarDocument } from "@/components/seo/YourStarDocument";
import { askMetadata } from "@/lib/seo/yourStar";

import { languageOf, type PageParams } from "../../params";

/**
 * "When were you born?" The question itself is asked by `components/your-star`, over
 * the same sky as the rest of the site, which is why this route lives in the map's
 * group. What is here is what it says to whoever cannot be shown that.
 *
 * The folder has the English word. The other languages are led here from their own.
 */
interface PageProps {
  readonly params: Promise<PageParams>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return askMetadata(await languageOf(params));
}

export default async function YourStarPage({ params }: PageProps) {
  return <YourStarDocument language={await languageOf(params)} />;
}
