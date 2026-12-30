"use client";

/**
 * Changes the scene.
 *
 * Leaving takes a quarter of a second, and a scene that has begun to leave goes through
 * with it: a visitor who turns back at once has still sent the camera away, and the words
 * wait for it like any others. The next scene is then built at once, unseen,
 * while the camera is still turning: laying out a page in the middle of a flight
 * costs a frame exactly when frames are most visible. All that is left to do on
 * arrival is to flip one attribute, and the styles expose the title and then the rest.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { onPixels } from "@/lib/pixels";
import { flight, subscribeFlight } from "@/lib/state/flight";
import { TravelPhase, useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { restPointer } from "@/lib/state/pointer";
import { viewIntent } from "@/lib/state/view";
import { Words, shotOf } from "@/lib/three/shots";

import { ProjectStills } from "./ProjectStills";
import { ReadOn } from "./ReadOn";
import { SCENE_TITLE_ID, Scene } from "./scenes";

enum SceneState {
  Waiting = "waiting",
  Shown = "shown",
  Leaving = "leaving",
}

/** Matches the fade of a leaving scene in `globals.css`. */
const LEAVE_MS = 270;
/** The share of a flight after which the star is close enough to put its title up. */
const ARRIVED_AT = 0.86;
/** If no frames are being drawn there is no arrival either, and words matter more. */
const PATIENCE_MS = 900;

/** Pixels the words lean with the pointer. Depth, not movement. */
const LEAN_X = 7;
const LEAN_Y = 5;
const LEAN_FOLLOW = 0.055;

function hasArrived(at: StarId): boolean {
  if (flight.to !== at) return false;
  return flight.active ? flight.progress >= ARRIVED_AT : useJourney.getState().phase === TravelPhase.Settled;
}

/** Where the edge of a horizon runs, for the words that must not be written across it. */
function limbOf(star: StarId): CSSProperties | undefined {
  const { horizon, x, y, share } = shotOf(star);
  if (!horizon) return undefined;
  return {
    "--limb-x": `${x * 100}vw`,
    "--limb-y": `${y * 100}dvh`,
    "--limb-r": `calc(${share} * min(100dvh, 60vw))`,
  } as CSSProperties;
}

/** Leans the words against the pointer, once the opening has let go of the name. */
function useLean() {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let x = 0;
    let y = 0;
    let lean = "";
    return subscribeFlight(() => {
      if (!element.current || useOpening.getState().phase !== OpeningPhase.Open) return;
      // Aimed at a whole pixel as well, or the last step could come a second after the rest.
      const dx = onPixels(-viewIntent.pointerX * LEAN_X) - x;
      const dy = onPixels(viewIntent.pointerY * LEAN_Y) - y;
      if (Math.abs(dx) + Math.abs(dy) < 0.02) return;
      x += dx * LEAN_FOLLOW;
      y += dy * LEAN_FOLLOW;
      const transform = `translate3d(${onPixels(x)}px, ${onPixels(y)}px, 0)`;
      if (transform === lean) return;
      lean = transform;
      element.current.style.transform = transform;
    });
  }, []);
  return element;
}

/**
 * Puts a visitor who comes back from a project where they were in the list. Every
 * other arrival starts at the top, because it is a new scene.
 */
function useScrollMemory(star: StarId, leaving: boolean) {
  const scroller = useRef<HTMLDivElement>(null);
  const left = useRef<{ star: StarId; top: number } | null>(null);
  const before = useRef(star);
  // Read while the scene is still on the page: once taken out, it is scrolled to nowhere.
  useLayoutEffect(() => {
    // A project has no list to come back to, so it leaves the memory of one alone.
    if (!leaving || !scroller.current || getStar(star).parent) return;
    left.current = { star, top: scroller.current.scrollTop };
  }, [star, leaving]);
  useLayoutEffect(() => {
    const parent = getStar(before.current).parent;
    before.current = star;
    if (!scroller.current || parent !== star || left.current?.star !== star) return;
    scroller.current.scrollTop = left.current.top;
  }, [star]);
  return scroller;
}

export function SceneStage({ dark }: { dark: boolean }) {
  const focus = useJourney((state) => state.focus);
  const travelEnd = useJourney((state) => state.travelEnd);
  const mapOpen = useMap((state) => state.open);
  const opened = useOpening((state) => state.phase === OpeningPhase.Open);
  const [scene, setScene] = useState({ star: focus, state: SceneState.Shown, first: true });
  const { state } = scene;
  if (state === SceneState.Shown && scene.star !== focus) setScene({ ...scene, state: SceneState.Leaving });
  const lean = useLean();
  const scroller = useScrollMemory(scene.star, state === SceneState.Leaving);
  const covered = mapOpen || dark;
  const { words } = shotOf(scene.star);

  /** The scene in place is not the one to show next, or has to go before it may come back. */
  const due = state === SceneState.Leaving || scene.star !== focus;
  useEffect(() => {
    if (!due) return;
    const timer = window.setTimeout(() => {
      setScene({ star: useJourney.getState().focus, state: SceneState.Waiting, first: false });
    }, LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [due]);

  useEffect(() => {
    if (state !== SceneState.Waiting || due) return;
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      setScene((now) => ({ ...now, state: SceneState.Shown }));
    };
    const timer = window.setTimeout(show, Math.max(travelEnd - performance.now(), 0) + PATIENCE_MS);
    const stop = subscribeFlight(() => {
      if (hasArrived(scene.star)) show();
    });
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [scene.star, state, due, travelEnd]);

  // Something new is under the pointer, and it was not the pointer that went there. This has
  // to be so before the scene is painted, or whatever lies there lights up for one frame.
  useLayoutEffect(restPointer, [scene.star, state, covered, opened]);

  // Whoever is listening rather than looking is told where they are now. Only on
  // arrival: coming back from the map or the ending is their business.
  useEffect(() => {
    if (state !== SceneState.Shown || scene.first) return;
    if (document.activeElement?.closest("[data-sound-control], dialog")) return;
    document.getElementById(SCENE_TITLE_ID)?.focus({ preventScroll: true });
  }, [scene, state]);

  return (
    <>
      <div
        className="scrim"
        data-words={words}
        aria-hidden="true"
        data-interface=""
        data-lit={state === SceneState.Shown && !mapOpen}
      />
      {scene.star === StarId.Betelgeuse && state !== SceneState.Waiting ? (
        <ProjectStills lit={state === SceneState.Shown && !covered} />
      ) : null}
      <div className="scene-layer" data-covered={covered} inert={covered || state !== SceneState.Shown}>
        <div ref={lean} className="scene-lean">
          <div
            key={scene.star}
            className="scene"
            data-scene={scene.star}
            data-words={words}
            style={limbOf(scene.star)}
            data-state={state}
            data-inherits={scene.first && scene.star === StarId.Sirius}
          >
            <div ref={scroller} className="scene-scroll" data-native-scroll="" data-scene-scroll="" tabIndex={-1}>
              <Scene id={scene.star} />
            </div>
            <ReadOn scroller={scroller} behind={words === Words.Across} />
          </div>
        </div>
      </div>
    </>
  );
}
