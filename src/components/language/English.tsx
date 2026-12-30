"use client";

/** The page in English. One file per language, so that a browser is sent only this one. */

import type { ReactNode } from "react";

import { composeCopy } from "@/lib/content/copy";
import { ENGLISH } from "@/lib/content/en";

import { LanguageProvider } from "./LanguageProvider";

const COPY = composeCopy(ENGLISH);

export function English({ children }: { readonly children: ReactNode }) {
  return <LanguageProvider first={COPY}>{children}</LanguageProvider>;
}
