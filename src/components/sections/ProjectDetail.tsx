"use client";

/**
 * One project: what it is in a line, where to find it, what it looks like, and then
 * the longer answer. The pictures are the largest thing here because they are the
 * proof.
 *
 * On a phone they follow the line at once, as wide as the screen, in a row for the thumb. Those
 * rules ask for a container named `hand`, which only the phone build has (`hand.css`),
 * so none of them can apply on the desktop, however narrow its window is.
 */

import clsx from "clsx";
import Image from "next/image";
import { useState } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { PictureViewer } from "@/components/ui/PictureViewer";
import { ButtonLink, StarLink } from "@/components/ui/primitives";
import { ProjectLinkKind, type Project, type ProjectMedia } from "@/lib/content/projects";
import { starByRef } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";

/** A square logo or a small cover would be blown up past its own pixels at full width. */
const isLogo = (picture: ProjectMedia) => picture.width === picture.height;

function Pictures({ project }: { project: Project }) {
  const { project: words } = useCopy();
  const [open, setOpen] = useState<number | null>(null);
  if (project.media.length === 0) return null;
  return (
    <div className="@max-md/hand:-order-1">
      <ul
        className={clsx(
          "grid grid-cols-2 gap-x-3 gap-y-5",
          "@max-md/hand:-mx-6 @max-md/hand:flex @max-md/hand:snap-x @max-md/hand:snap-mandatory",
          "@max-md/hand:gap-x-2 @max-md/hand:overflow-x-auto @max-md/hand:[scrollbar-width:none]",
        )}
      >
        {project.media.map((picture, index) => (
          <li
            key={picture.src}
            className={clsx(
              index === 0 && "col-span-2",
              "@max-md/hand:shrink-0 @max-md/hand:snap-start",
              // A little of the next one shows, which is all the instruction a row needs.
              project.media.length > 1 ? "@max-md/hand:basis-[88%]" : "@max-md/hand:basis-full",
            )}
          >
            <figure>
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={words.enlarge(picture.alt)}
                className="picture"
                data-light={picture.light}
                style={{ aspectRatio: isLogo(picture) ? "16 / 10" : `${picture.width} / ${picture.height}` }}
              >
                <Image
                  src={picture.src}
                  alt=""
                  fill
                  sizes={
                    index === 0
                      ? "(min-width: 900px) 48vw, 100vw"
                      : "(min-width: 900px) 24vw, (min-width: 500px) 50vw, 88vw"
                  }
                  loading={index === 0 ? "eager" : "lazy"}
                  className={clsx(isLogo(picture) ? "object-contain p-6" : "object-cover")}
                />
                <span aria-hidden="true" className="picture-opens type-ui">
                  {words.opens}
                </span>
              </button>
              <figcaption className="mt-2 text-[0.875rem] leading-snug text-muted @max-md/hand:px-6">
                {picture.alt}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {open === null ? null : (
        <PictureViewer pictures={project.media} first={open} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

function Neighbour({ project, label, end }: { project: Project; label: string; end?: boolean }) {
  const star = starByRef(project.slug);
  if (!star) return null;
  return (
    <StarLink to={star.id} className={clsx("link flex-col gap-1", end ? "items-end text-right" : "items-start")}>
      <small className="text-[0.875rem] text-muted">{label}</small>
      <span className="type-heading">{project.name}</span>
    </StarLink>
  );
}

export function ProjectDetailSection({ slug }: { slug: string }) {
  const { project: words, projectOf, projects } = useCopy();
  const project = projectOf(slug);
  if (!project) return null;
  const at = projects.indexOf(project);
  const previous = projects[(at - 1 + projects.length) % projects.length];
  const next = projects[(at + 1) % projects.length];

  return (
    <div className="exposes space-y-8 @max-md/hand:flex @max-md/hand:flex-col">
      <div className="space-y-3 @max-md/hand:-order-2">
        <p className="type-lead">{project.summary}</p>
        <p className="type-caption">
          {project.standing}. {project.period}.
        </p>
      </div>

      {project.links.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {project.links.map((link) => (
            <ButtonLink key={link.href} href={link.href}>
              {link.kind === ProjectLinkKind.Website ? words.website : words.repository}
            </ButtonLink>
          ))}
        </div>
      ) : null}

      <Pictures project={project} />

      <div className="space-y-4">
        {project.body.map((paragraph, i) => (
          <p key={i} className="type-prose">
            {paragraph}
          </p>
        ))}
        <p className="type-prose">
          {project.madeWith}
          {project.client ? ` ${words.client(project.client)}` : null}
        </p>
      </div>

      <nav
        aria-label={words.others}
        className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6"
      >
        <Neighbour project={previous} label={words.previous} />
        <Neighbour project={next} label={words.next} end />
        <StarLink to={StarId.Betelgeuse} className="link type-ui col-span-2 min-h-11 justify-self-start">
          <span>{words.all}</span>
        </StarLink>
      </nav>
    </div>
  );
}
