/**
 * The curriculum as a file, in any language.
 *
 * It is made from the words in this folder rather than kept as a PDF, so the document can
 * never drift from the repository, and it is made on the server, so no visitor downloads
 * a PDF engine.
 */

import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";

import { Language } from "@/lib/i18n/language";

import { CurriculumDocument } from "./document";
import { ENGLISH_CV } from "./en";
import { ITALIAN_CV } from "./it";
import { ROMANIAN_CV } from "./ro";
import type { Curriculum } from "./types";

const CURRICULA: Readonly<Record<Language, Curriculum>> = {
  [Language.English]: ENGLISH_CV,
  [Language.Italian]: ITALIAN_CV,
  [Language.Romanian]: ROMANIAN_CV,
};

export async function renderCurriculum(
  language: Language,
  generatedOn: Date = new Date(),
): Promise<Uint8Array<ArrayBuffer>> {
  const curriculum = CURRICULA[language];
  const document = createElement(CurriculumDocument, { language, curriculum, generatedOn });
  // The renderer is typed for its own `Document`, and this component returns one.
  const buffer = await renderToBuffer(document as unknown as ReactElement<DocumentProps>);
  return new Uint8Array(buffer);
}
