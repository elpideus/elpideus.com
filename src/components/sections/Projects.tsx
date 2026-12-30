"use client";

/**
 * Projects: a filmography. Eight titles, a line and the years for each.
 *
 * Every title belongs to a star that is in the sky at that moment. Touching the
 * title lights the star, and touching the star lights the title, so the list and
 * the sky are two views of one thing.
 */

import clsx from "clsx";

import { useCopy } from "@/components/language/LanguageProvider";
import { StarLink } from "@/components/ui/primitives";
import { starByRef } from "@/lib/graph/nodes";
import { useJourney } from "@/lib/state/journey";

export function ProjectsSection() {
  const { projects } = useCopy();
  const hovered = useJourney((state) => state.hovered);
  const singled = projects.some((project) => starByRef(project.slug)?.id === hovered);

  return (
    <div className="@container">
      <ul className="exposes">
        {projects.map((project) => {
          const star = starByRef(project.slug);
          if (!star) return null;
          const lit = !singled || star.id === hovered;
          return (
            <li key={project.slug}>
              <StarLink
                to={star.id}
                lights
                className={clsx(
                  "block py-2.5 transition-colors duration-500 ease-expose",
                  lit ? "text-ink" : "text-[#96928b]",
                )}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <span className="wide -ml-[0.04em] text-[clamp(1.75rem,5.9cqi,2.875rem)] leading-[1.06] font-light tracking-[-0.03em] text-balance">
                    {project.name}
                  </span>
                  <span className={clsx("text-[0.9375rem]", lit && "text-muted")}>{project.period}</span>
                </span>
                <span className={clsx("mt-0.5 block text-[0.9375rem] leading-normal", lit && "text-muted")}>
                  {project.summary}
                </span>
              </StarLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
