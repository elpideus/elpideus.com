"use client";

/**
 * The projects for a thumb: a still as wide as the screen, the title over it, one line.
 * Of a window it shows the part that can be read there (`legible.ts`).
 *
 * A project without a still is its title and its line. Nothing is drawn in place of a
 * picture that does not exist.
 *
 * Text can run under the header and be gone. A picture there is a ghost behind his name,
 * so it goes out on the way up, by as much as has been scrolled and not on a clock.
 */

import Image from "next/image";
import { useEffect, useRef } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { StarLink } from "@/components/ui/primitives";
import type { Project } from "@/lib/content/projects";
import { starByRef } from "@/lib/graph/nodes";
import { smootherstep } from "@/lib/three/math";

import { laidOut } from "./legible";

/** Wider than this is a cover made for sharing, and near to square is a logo. */
const WIDEST_SCREEN = 1.8;
const NARROWEST_SCREEN = 1.2;

/**
 * A picture of the thing itself: the one chosen for this, the one the desktop holds in front
 * of the star, or else the first. A logo on white, this large, is only glare.
 */
function stillOf(project: Project) {
  const screens = project.media.filter(({ width, height }) => {
    const shape = width / height;
    return shape > NARROWEST_SCREEN && shape < WIDEST_SCREEN;
  });
  return screens.find((picture) => picture.wide) ?? screens.find((picture) => picture.crop) ?? screens[0];
}

/** How wide the browser has to think a still is, with only a part of it in its frame. */
function sizesFor(scale: number): string {
  const [side, column, phone] = [48, 46, 100].map((share) => `${Math.round(share * scale)}vw`);
  return `(orientation: landscape) ${side}, (min-width: 700px) ${column}, ${phone}`;
}

/** Pixels from the top of the screen that a picture never gets into with any light left. */
const HEADER = 96;
/** The share of it still below that line when it starts to go, and when it has gone. */
const GOES_FROM = 0.86;
const GONE_BY = 0.4;
const STEPS = Array.from({ length: 41 }, (_, i) => i / 40);

/** Takes the light out of every still that is on its way under the header. */
function useStillsGoOut() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio, boundingClientRect } of entries) {
          // Cut off by the bottom of the screen instead: it is arriving, and arrives lit.
          const leaving = boundingClientRect.top < HEADER;
          const light = leaving ? smootherstep(GONE_BY, GOES_FROM, intersectionRatio) : 1;
          (target as HTMLElement).style.opacity = light.toFixed(3);
        }
      },
      { rootMargin: `-${HEADER}px 0px 0px`, threshold: STEPS },
    );
    for (const still of list.current?.querySelectorAll(".hand-still") ?? []) watch.observe(still);
    return () => watch.disconnect();
  }, []);

  return list;
}

export function Works() {
  const { projects } = useCopy();
  const list = useStillsGoOut();
  return (
    <ul ref={list} className="hand-works">
      {projects.map((project) => {
        const star = starByRef(project.slug);
        if (!star) return null;
        const still = stillOf(project);
        const laid = still ? laidOut(still) : null;
        return (
          <li key={project.slug}>
            <StarLink to={star.id} className="hand-work">
              {still ? (
                <span className="hand-still block" data-part={laid ? "" : undefined} style={laid?.style}>
                  <Image
                    src={still.src}
                    alt=""
                    fill
                    sizes={sizesFor(laid?.scale ?? 1)}
                    className="object-cover object-top"
                  />
                </span>
              ) : null}
              <span className="hand-work-name">{project.name}</span>
              <span className="hand-work-line">{project.brief}</span>
            </StarLink>
          </li>
        );
      })}
    </ul>
  );
}
