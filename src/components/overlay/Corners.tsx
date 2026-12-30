"use client";

/**
 * The top of the frame: whose site this is, and the three things anyone hiring him
 * came for.
 */

import { useCopy } from "@/components/language/LanguageProvider";
import { Mark } from "@/components/ui/Mark";
import { ButtonTone, StarButton, StarLink, TextLink } from "@/components/ui/primitives";
import { getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { curriculumPath } from "@/lib/seo/routes";
import { useJourney } from "@/lib/state/journey";

export function Corners() {
  const { frame, language, profile } = useCopy();
  const all = useJourney((state) => state.focus === StarId.Betelgeuse);
  const one = useJourney((state) => getStar(state.focus).parent === StarId.Betelgeuse);
  return (
    <header className="chrome type-ui corners">
      <StarLink to={StarId.Sirius} className="link pointer-events-auto min-h-11 gap-3" title={frame.home}>
        <Mark size={15} className="shrink-0" />
        <span className="corners-name">{profile.name}</span>
      </StarLink>
      <nav aria-label={frame.primary} className="pointer-events-auto flex items-center gap-6">
        <StarLink
          to={StarId.Betelgeuse}
          className="link min-h-11"
          data-current={all || one}
          aria-current={all ? "page" : one ? "true" : undefined}
        >
          <span data-spoken="">{frame.projects}</span>
        </StarLink>
        {/* Two letters are too narrow to aim at. The margin gives back what the target takes. */}
        <TextLink href={curriculumPath(language)} download className="-mx-2.5 min-h-11 min-w-11 justify-center">
          {frame.curriculum}
        </TextLink>
        <StarButton to={StarId.Canopus} tone={ButtonTone.Solid} className="corners-contact">
          <span data-spoken="">{frame.contact}</span>
        </StarButton>
      </nav>
    </header>
  );
}
