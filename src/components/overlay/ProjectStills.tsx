"use client";

/**
 * The project being pointed at crosses in front of Betelgeuse, the way a planet crosses
 * its star: a dark disc that comes from where the project stands in the sky, lit along one
 * edge from behind, with a piece of the project's own interface on the side turned to us.
 *
 * The projects stand in a ring around that star, so its disc is the one place in the
 * sky that is free for a picture and belongs to all of them. It works from both ends:
 * pointing at a title in the list or at the star in the sky.
 */

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { PROJECT_FACTS, type ProjectFacts } from "@/lib/content/projects";
import { starByRef } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { readAnchor, subscribeAnchors } from "@/lib/state/anchors";
import { useJourney } from "@/lib/state/journey";

/** A picture of a project. What it shows is said where it can be seen whole. */
type Picture = ProjectFacts["media"][number];

/** The disc against the star behind it: large enough to cover it, but for what is let past. */
const SIZE = 1.1;
/** How far the disc stops short of the middle, in radii of the star, so that one side stays lit. */
const SHORT_X = -0.15;
const SHORT_Y = 0.12;
/** Between two titles in the list there is nothing to point at, and the disc waits for the next. */
const LINGER_MS = 140;

const STILLS = PROJECT_FACTS.flatMap((project) => {
  const star = starByRef(project.slug);
  const picture = project.media.find((media) => media.crop) ?? project.media[0];
  return star && picture ? [{ star: star.id, picture }] : [];
});

/** True for a star whose project has a picture to hold up. */
export function hasStill(star: string | null): star is StarId {
  return STILLS.some((still) => still.star === star);
}

/** Where in the frame the disc is, as large as what it would keep a name away from. */
export function stillPlace(): { readonly x: number; readonly y: number; readonly radius: number } | undefined {
  const star = readAnchor(StarId.Betelgeuse);
  if (!star) return undefined;
  return {
    x: star.x + star.radius * SHORT_X,
    y: star.y + star.radius * SHORT_Y,
    radius: star.radius * SIZE,
  };
}

/** Lays the picture behind the round window so that its crop fills it. In shares of the window. */
function placed({ width, height, crop = { x: 0.5, y: 0.5, width: height / width } }: Picture): CSSProperties {
  const wide = 1 / crop.width;
  const high = (wide * height) / width;
  return {
    width: `${wide * 100}%`,
    height: `${high * 100}%`,
    left: `${(0.5 - crop.x * wide) * 100}%`,
    top: `${(0.5 - crop.y * high) * 100}%`,
  };
}

/** The share of the window's width a picture is drawn at, for choosing the file to load. */
const sizesOf = ({ crop }: Picture) => `${Math.round(27 / (crop?.width ?? 0.6))}vw`;

export interface ProjectStillsProps {
  /** False while the scene leaves. The picture then fades where it is, along with the words. */
  readonly lit: boolean;
}

/** Mounted with the projects scene, so that every picture is there before it is asked for. */
export function ProjectStills({ lit }: ProjectStillsProps) {
  const hovered = useJourney((state) => state.hovered);
  const pointed = lit && hasStill(hovered) ? hovered : null;
  const root = useRef<HTMLDivElement>(null);

  /** The project whose picture is up, or was the last to be: it fades with the disc. */
  const [shown, setShown] = useState<StarId | null>(null);
  const [up, setUp] = useState(false);
  if (pointed && (pointed !== shown || !up)) {
    setShown(pointed);
    setUp(true);
  }
  useEffect(() => {
    if (pointed) return;
    const timer = window.setTimeout(() => setUp(false), LINGER_MS);
    return () => window.clearTimeout(timer);
  }, [pointed]);

  useEffect(() => {
    if (!lit) return;
    let drawn = 0;
    return subscribeAnchors(() => {
      const place = stillPlace();
      if (!root.current || !place) return;
      const size = Math.round(place.radius * 2);
      if (size !== drawn) {
        drawn = size;
        root.current.style.width = root.current.style.height = `${size}px`;
      }
      const x = (place.x - size / 2).toFixed(2);
      const y = (place.y - size / 2).toFixed(2);
      root.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }, [lit]);

  // Where it sets out from. Read once, as it goes up, and before it is painted anywhere.
  useLayoutEffect(() => {
    const from = shown && up ? readAnchor(shown) : undefined;
    const place = stillPlace();
    if (!root.current || !from || !place) return;
    root.current.style.setProperty("--from-x", `${(from.x - place.x).toFixed(1)}px`);
    root.current.style.setProperty("--from-y", `${(from.y - place.y).toFixed(1)}px`);
    root.current.style.setProperty("--from-size", (from.radius / place.radius).toFixed(3));
    // Only as it goes up: from one project to the next the disc stays, and its face changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up]);

  return (
    <div ref={root} aria-hidden="true" className="transit">
      <div className="transit-disc" data-lit={lit && up}>
        <div className="transit-face">
          {STILLS.map(({ star, picture }) => (
            <div key={star} data-lit={star === shown} data-light={picture.light}>
              <Image
                src={picture.src}
                alt=""
                width={picture.width}
                height={picture.height}
                sizes={sizesOf(picture)}
                loading="eager"
                style={placed(picture)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
