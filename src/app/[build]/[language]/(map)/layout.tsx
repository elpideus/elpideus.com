import type { ReactNode } from "react";

import { SiteRoot } from "@/components/SiteRoot";
import { Build } from "@/lib/build";

import type { PageParams } from "../params";

export interface MapLayoutProps {
  readonly params: Promise<PageParams>;
  readonly children: ReactNode;
}

/**
 * Mounts the map once, for every star.
 *
 * Each star owns a route, and a route change must never tear the scene down.
 * This layout is the one part of the tree Next.js keeps across a navigation, so
 * the canvas is built here and each page below contributes only the readable
 * twin of its star. Moving between stars does not navigate at all: the journey
 * store rewrites the URL through the history API instead.
 *
 * Which of the two builds a visitor gets is decided from the user agent before this is
 * asked for (`next.config.ts`), so a phone never starts loading the desktop scene, and the
 * client is free to correct the verdict once it can measure the screen.
 */
export default async function MapLayout({ params, children }: MapLayoutProps) {
  const { build } = await params;
  return (
    <>
      <SiteRoot handheld={build === Build.Touch} />
      {children}
    </>
  );
}
