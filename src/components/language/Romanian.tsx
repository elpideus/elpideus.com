"use client";

/** The page in Romanian. One file per language, so that a browser is sent only this one. */

import type { ReactNode } from "react";

import { composeCopy } from "@/lib/content/copy";
import { ROMANIAN } from "@/lib/content/ro";

import { LanguageProvider } from "./LanguageProvider";

const COPY = composeCopy(ROMANIAN);

export function Romanian({ children }: { readonly children: ReactNode }) {
  return <LanguageProvider first={COPY}>{children}</LanguageProvider>;
}
