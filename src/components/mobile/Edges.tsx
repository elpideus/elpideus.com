"use client";

/**
 * The two edges of the screen, and all there is to the frame.
 *
 * Along the top: how far the journey has come, whose site this is, and the year of the
 * light. Along the bottom, where the thumb is: the three things an employer came for,
 * and the map for everything else. The sound control stands at the right end of that
 * line and belongs to nobody here.
 */

import { useEffect, useRef, type MouseEvent } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { Mark } from "@/components/ui/Mark";
import { StarLink } from "@/components/ui/primitives";
import { JOURNEY, getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { curriculumPath } from "@/lib/seo/routes";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { clamp } from "@/lib/three/math";

import { subscribeReading } from "./reading";
import { useStage } from "./stage";
import { scrollToScene } from "./useJourneyScroll";
import { Year } from "./Year";

/** A word for the scene one is in goes back up to its title. For any other it flies. */
function backUpTo(star: StarId) {
  return (event: MouseEvent) => {
    if (scrollToScene(star)) event.preventDefault();
  };
}

/** Nine lengths of light, one for each scene, that fill as it is read. */
function Segments() {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fills = [...(row.current?.querySelectorAll<HTMLElement>("b") ?? [])];
    const drawn = fills.map(() => 0);
    return subscribeReading(({ index, through }) => {
      fills.forEach((fill, at) => {
        const full = Number(clamp(index + through - at, 0, 1).toFixed(3));
        if (drawn[at] === full) return;
        drawn[at] = full;
        fill.style.transform = `scaleX(${full})`;
      });
    });
  }, []);

  return (
    <div ref={row} className="hand-segments" aria-hidden="true">
      {JOURNEY.map((id) => (
        <i key={id}>
          <b />
        </i>
      ))}
    </div>
  );
}

/** Takes the place of the name once the title of the scene has been scrolled away. */
function Here() {
  const copy = useCopy();
  const inProject = useStage((state) => state.project !== null);
  const focus = useJourney((state) => state.focus);
  const mapOpen = useMap((state) => state.open);
  const scene = getStar(focus).parent ?? focus;

  if (inProject) {
    return (
      <StarLink to={scene} className="hand-here type-ui">
        {copy.project.all}
      </StarLink>
    );
  }
  return (
    <button
      type="button"
      className="hand-here type-ui"
      aria-expanded={mapOpen}
      onClick={() => useMap.getState().setOpen(true)}
    >
      {copy.star(scene).section}
      <span className="sr-only">, {copy.map.open}</span>
    </button>
  );
}

export function TopEdge() {
  const { frame, profile } = useCopy();
  return (
    <header className="hand-top">
      <Segments />
      <div className="hand-who">
        <StarLink to={StarId.Sirius} className="hand-home type-ui" onClick={backUpTo(StarId.Sirius)}>
          <span className="hand-mark">
            <Mark />
          </span>
          <span className="hand-owner">{profile.name}</span>
          <span className="sr-only">{frame.home}</span>
        </StarLink>
        <Here />
        <Year />
      </div>
    </header>
  );
}

function SceneWord({ to, children }: { to: StarId; children: string }) {
  const here = useJourney((state) => state.focus === to);
  return (
    <StarLink
      to={to}
      className="link"
      data-current={here}
      aria-current={here ? "location" : undefined}
      onClick={backUpTo(to)}
    >
      <span>{children}</span>
    </StarLink>
  );
}

export function BottomLine() {
  const { frame, language, map } = useCopy();
  const mapOpen = useMap((state) => state.open);
  return (
    <nav aria-label={frame.primary} className="hand-bottom">
      <ul className="hand-nav">
        <li>
          <SceneWord to={StarId.Betelgeuse}>{frame.projects}</SceneWord>
        </li>
        <li>
          <a href={curriculumPath(language)} download className="link">
            <span>{frame.curriculum}</span>
          </a>
        </li>
        <li>
          <SceneWord to={StarId.Canopus}>{frame.contact}</SceneWord>
        </li>
        <li>
          <button
            type="button"
            className="link"
            aria-expanded={mapOpen}
            onClick={() => useMap.getState().setOpen(true)}
          >
            <span>{map.open}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
