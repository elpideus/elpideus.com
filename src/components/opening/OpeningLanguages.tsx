"use client";

/**
 * The languages, under the way in. They leave with it: whoever has asked to come in is not
 * reading them any more, and the map has them too.
 *
 * They come after the sound control in the document, so that Tab finds the way in first.
 */

import { LanguageChoice } from "@/components/language/LanguageChoice";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

export function OpeningLanguages() {
  const phase = useOpening((state) => state.phase);
  const asked = useOpening((state) => state.asked);
  if (phase === OpeningPhase.Open) return null;

  const leaving = asked || phase !== OpeningPhase.Loading;
  return (
    <div className="opening-languages" data-leaving={leaving} inert={leaving}>
      <LanguageChoice />
    </div>
  );
}
