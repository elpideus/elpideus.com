"use client";

/**
 * One scene of the phone build: the title over the limb of its star, the line about
 * its light, and then what there is to say.
 *
 * The first one is set apart. Its title is the name, and the name was there before the
 * page was: the opening holds it in the same place, and hands it over.
 */

import { memo, useDeferredValue, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { gapBefore } from "@/components/ui/gapBefore";
import { Heading } from "@/components/ui/Heading";
import { StarLink } from "@/components/ui/primitives";
import { getStar } from "@/lib/graph/nodes";
import { PanelKind, StarId, type StarNode } from "@/lib/graph/types";
import { enableTilt } from "@/lib/hooks/useDeviceTilt";
import { useToday } from "@/lib/hooks/useToday";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { TiltStatus, useMobileUi } from "@/lib/state/mobile";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

import { layOutPictures } from "./legible";
import { panelBody } from "./panelBody";

function openMap(): void {
  useMap.getState().setOpen(true);
}

/**
 * Asked for only where the phone asks first, and only by whoever taps it: a question
 * about motion sensors on arrival is the wrong first thing to be asked by a stranger.
 */
function TiltOffer() {
  const { tilt } = useCopy();
  const gated = useMobileUi((state) => state.tilt === TiltStatus.Gated);
  if (!gated) return null;
  return (
    <button type="button" className="link type-ui hand-tilt" onClick={() => void enableTilt()}>
      <span>{tilt.offer}</span>
    </button>
  );
}

function OriginScene({ star }: { star: StarNode }) {
  const { profile } = useCopy();
  const name = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A visit that starts at another star has no name on screen for this one to take over.
    if (useJourney.getState().focus !== StarId.Sirius) name.current?.removeAttribute("data-name-successor");
  }, []);

  return (
    <>
      <div className="hand-lean">
        <div ref={name} data-name-successor="">
          <h1 data-title="" tabIndex={-1} className="hand-words hand-name type-title origin-name">
            {profile.name.split(" ").map((word) => (
              <span key={word}>
                {word}
                <br />
              </span>
            ))}
          </h1>
          <p className="hand-words hand-name origin-role">
            {profile.role}
            <span className="origin-place">{profile.whereabouts}</span>
          </p>
        </div>
      </div>
      <div className="hand-words hand-body">
        {panelBody(star)}
        <TiltOffer />
      </div>
    </>
  );
}

/**
 * What the nine scenes have to say under their titles comes once somebody is on their way
 * in. Until then the eclipse is in front of all of it, so a phone has that much less to
 * take in before the way in can be shown. And whoever never comes in, which is every
 * search engine, finds one page about one star at each address (`StarDocument`) and not
 * the same nine at all of them.
 */
function useComingIn(): boolean {
  const coming = useOpening((state) => state.asked || state.phase !== OpeningPhase.Loading);
  // The eclipse starts to move on the same click, and goes first.
  return useDeferredValue(coming);
}

/** `way` is the way back, for a scene that was gone into. The nine have the bar below. */
function StarScene({ star, way }: { star: StarNode; way?: ReactNode }) {
  const copy = useCopy();
  const today = useToday();
  const comingIn = useComingIn();
  const title = copy.star(star.id).section;
  return (
    <>
      <div className="hand-lean">
        {/* The tap is a shortcut for the map in the bottom line, which is the button. */}
        <Heading
          below={0}
          data-title=""
          tabIndex={-1}
          className="hand-words hand-title type-title"
          style={{ marginLeft: `-${gapBefore(title)}em` }}
          onClick={star.parent ? undefined : openMap}
        >
          {title}
        </Heading>
        <p className="hand-words hand-caption type-caption">
          {copy.light.caption(star.id, today)}
          {way ? <> {way}</> : null}
        </p>
      </div>
      <div className="hand-words hand-body">{way || comingIn ? panelBody(star) : null}</div>
    </>
  );
}

export const Scene = memo(function Scene({ id }: { id: StarId }) {
  const star = getStar(id);
  return (
    <section className="hand-scene" data-scene={id}>
      {star.panel === PanelKind.Origin ? <OriginScene star={star} /> : <StarScene star={star} />}
    </section>
  );
});

/** A project, on the page in place of the nine. */
export function ProjectScene({ id }: { id: StarId }) {
  const copy = useCopy();
  const star = getStar(id);
  const scene = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const project = copy.projectOf(star.ref);
    if (scene.current && project) layOutPictures(scene.current, project.media);
  }, [copy, star]);

  return (
    <section
      ref={scene}
      className="hand-scene"
      data-scene={id}
      data-project=""
      data-lit="true"
      data-dim="true"
    >
      <StarScene
        star={star}
        way={
          <StarLink to={star.parent ?? StarId.Betelgeuse} className="hand-word link-inline">
            {copy.project.all}
          </StarLink>
        }
      />
    </section>
  );
}
