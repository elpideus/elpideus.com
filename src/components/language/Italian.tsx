"use client";

/** The page in Italian. One file per language, so that a browser is sent only this one. */

import type { ReactNode } from "react";

import { composeCopy } from "@/lib/content/copy";
import { ITALIAN } from "@/lib/content/it";

import { LanguageProvider } from "./LanguageProvider";

const COPY = composeCopy(ITALIAN);

export function Italian({ children }: { readonly children: ReactNode }) {
  return <LanguageProvider first={COPY}>{children}</LanguageProvider>;
}
