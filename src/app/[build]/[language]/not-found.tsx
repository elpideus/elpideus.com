import type { Metadata } from "next";

import { LostPage } from "@/components/lost/LostPage";
import { lostMetadata } from "@/lib/seo/metadata";

import { languageOf, type PageParams } from "./params";

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  return lostMetadata(await languageOf(params));
}

/** A 404 that stays inside the fiction of the map, and hides a small game. */
export default function NotFound() {
  return <LostPage />;
}
