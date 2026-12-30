"use client";

/**
 * Toolkit: a credits roll, and nothing that pretends to measure how well each name in it
 * is known. What it can do is say where a tool was used, because the projects know.
 *
 * On the desktop it is set across the whole frame, with the projects as the last column.
 * Pointing at a tool leaves only it and its projects lit, and pointing at a project does
 * the same the other way round. A thumb cannot point, so on a phone the projects stand
 * where a credits roll has its names, to the right of the part, and are links already.
 */

import { useState } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { StarLink } from "@/components/ui/primitives";
import { KIT_PROJECTS, projectsWith } from "@/lib/content/kit";
import type { ProjectFacts } from "@/lib/content/projects";
import { starByRef } from "@/lib/graph/nodes";

/** A list longer than this is set in two columns, so that all of them end near each other. */
const TALL = 7;

function ProjectLink({ project, ...rest }: { project: ProjectFacts } & PointingProps & { className?: string }) {
  const star = starByRef(project.slug);
  if (!star) return null;
  return (
    <StarLink to={star.id} {...rest}>
      <span>{project.name}</span>
    </StarLink>
  );
}

interface PointingProps {
  readonly onPointerEnter?: () => void;
  readonly onPointerLeave?: () => void;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly "data-lit"?: boolean;
  readonly "data-next"?: boolean;
}

/** Whether a tool and a project belong together, whichever of the two is being pointed at. */
function belong(one: string, other: string): boolean {
  if (one === other) return true;
  const joined = (tool: string, slug: string) => projectsWith(tool).some((project) => project.slug === slug);
  return joined(one, other) || joined(other, one);
}

function Across() {
  const { kit } = useCopy();
  /** The name of a tool, or the slug of a project. */
  const [pointed, setPointed] = useState<string | null>(null);

  const pointing = (key: string): PointingProps => {
    const point = () => setPointed(key);
    const leave = () => setPointed((now) => (now === key ? null : now));
    return {
      onPointerEnter: point,
      onPointerLeave: leave,
      onFocus: point,
      onBlur: leave,
      "data-lit": pointed === null || belong(key, pointed),
    };
  };
  /** Where a click on the tool being pointed at leads: the strongest of its projects. */
  const next = pointed === null ? undefined : projectsWith(pointed)[0];

  return (
    <dl className="kit exposes" data-singled={pointed !== null}>
      {kit.sections.map((section) => (
        <div key={section.id} data-tall={section.items.length > TALL}>
          <dt>
            <span className="kit-group">{section.group}</span>
            <span className="kit-note">{section.note}</span>
          </dt>
          <dd>
            <ul>
              {section.items.map((tool) => {
                const [first, ...others] = projectsWith(tool);
                const star = first ? starByRef(first.slug) : undefined;
                return (
                  <li key={tool} data-lit={pointed === null || belong(tool, pointed)}>
                    {star ? (
                      <StarLink to={star.id} {...pointing(tool)} className="kit-tool">
                        <span>{tool}</span>
                        <sup aria-hidden="true">{others.length + 1}</sup>
                        <span className="sr-only">{kit.whereIs(tool)}</span>
                      </StarLink>
                    ) : (
                      tool
                    )}
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>
      ))}
      <div className="kit-projects">
        <dt>
          <span className="kit-group">{kit.projects}</span>
          <span className="kit-note">{kit.projectsNote}</span>
        </dt>
        <dd>
          <ul>
            {KIT_PROJECTS.map((project) => (
              <li key={project.slug}>
                <ProjectLink
                  project={project}
                  {...pointing(project.slug)}
                  data-next={project === next}
                  className="kit-project"
                />
              </li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

function Roll() {
  const { kit } = useCopy();
  return (
    <dl className="exposes space-y-12">
      {kit.sections.map((section) => {
        const proven = section.items.filter((tool) => projectsWith(tool).length > 0);
        const plain = section.items.filter((tool) => projectsWith(tool).length === 0);
        return (
          <div key={section.id} className="grid gap-y-3">
            <dt>
              <span className="block text-[1.0625rem] leading-7">{section.group}</span>
              <span className="block text-[0.9375rem] leading-normal text-balance text-muted">{section.note}</span>
            </dt>
            <dd className="space-y-3">
              {proven.length > 0 ? (
                <ul className="kit-roll">
                  {proven.map((tool) => (
                    <li key={tool}>
                      <span className="type-heading">{tool}</span>
                      <ul>
                        {projectsWith(tool).map((project) => (
                          <li key={project.slug}>
                            <ProjectLink project={project} className="link-inline" />
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              ) : null}
              <ul className="kit-plain type-heading">
                {plain.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ToolkitSection({ across = false }: { readonly across?: boolean }) {
  return across ? <Across /> : <Roll />;
}
