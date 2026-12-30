"use client";

/**
 * The page in the language of its address, and the day it was made on.
 *
 * Each language is a file of its own behind a dynamic import, so that a browser is sent
 * one of the three. The server writes the page out all the same, and names the file in the
 * head of it, so the words are on their way before the first script asks for them.
 */

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";

import { MadeOn } from "@/lib/hooks/useToday";
import { Language } from "@/lib/i18n/language";

const PAGES: Readonly<Record<Language, ComponentType<{ readonly children: ReactNode }>>> = {
  [Language.English]: dynamic(() => import("./English").then((it) => it.English)),
  [Language.Italian]: dynamic(() => import("./Italian").then((it) => it.Italian)),
  [Language.Romanian]: dynamic(() => import("./Romanian").then((it) => it.Romanian)),
};

export interface SpokenProps {
  readonly language: Language;
  /** The number of the day (`lib/day.ts`). */
  readonly madeOn: number;
  readonly children: ReactNode;
}

export function Spoken({ language, madeOn, children }: SpokenProps) {
  const Page = PAGES[language];
  return (
    <MadeOn value={madeOn}>
      <Page>{children}</Page>
    </MadeOn>
  );
}
