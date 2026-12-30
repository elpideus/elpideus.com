"use client";

/**
 * The first scene: a poster and a curriculum in one frame.
 *
 * This is everything under the name. Each build sets the name itself, because there it
 * takes over from the opening and has to land on the same pixels.
 */

import { useCopy } from "@/components/language/LanguageProvider";
import { ButtonLink, InlineLink, StarButton, StarLink } from "@/components/ui/primitives";
import { followed } from "@/components/your-star/Portfolio";
import { askBirthYear } from "@/components/your-star/view";
import { starByRef } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { useToday } from "@/lib/hooks/useToday";
import { curriculumPath, yourStarPath } from "@/lib/seo/routes";

function LeadingProjects() {
  const { leadingProjects, origin } = useCopy();
  return (
    <ul aria-label={origin.projects}>
      {leadingProjects.map((project) => {
        const star = starByRef(project.slug);
        if (!star) return null;
        return (
          <li key={project.slug}>
            <StarLink to={star.id} className="link origin-project">
              <span>{project.name}</span>
              <small>{project.brief}</small>
            </StarLink>
          </li>
        );
      })}
    </ul>
  );
}

export function OriginBody() {
  const { language, light, origin, profile, yourStar } = useCopy();
  const today = useToday();
  return (
    <div className="@container">
      <div className="origin-body exposes">
        <p className="origin-pitch">{profile.pitch}</p>
        <LeadingProjects />
        <div className="origin-actions">
          <ButtonLink href={curriculumPath(language)} download>
            {origin.curriculum}
          </ButtonLink>
          <StarButton to={StarId.Canopus}>{origin.contact}</StarButton>
        </div>
        {/* A second thought, and the only one on this screen that is about the visitor. */}
        <p className="origin-light">
          {light.caption(StarId.Sirius, today)}{" "}
          <InlineLink href={yourStarPath(language)} onClick={followed(askBirthYear)} className="origin-yours">
            {yourStar.findYours}
          </InlineLink>
        </p>
      </div>
    </div>
  );
}
