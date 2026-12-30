"use client";

/**
 * One desktop frame, in the order it has to happen.
 *
 * The camera moves, the sky answers, the pointer is checked against where
 * things now are, the interface is told, and only then is anything drawn. All of
 * it in a single callback, because every one of those steps reads what the one
 * before it wrote and a frame of lag between them shows as jitter.
 */

import { useCallback, useEffect, useState } from "react";
import type { WebGLRenderer } from "three";

import { useDraw, useView, useViewSize } from "./SkyCanvas";
import { useCosmos } from "./useCosmos";
import { usePointer } from "./usePointer";
import { CursorMode, getCursorMode, setCursorMode } from "@/lib/state/cursor";
import { FinalePhase, advanceFinale, flushFinale, useFinale } from "@/lib/state/finale";
import { flushFlight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { useOrbitalHover } from "@/lib/state/orbitalHover";
import { pointerRests } from "@/lib/state/pointer";
import { publishAnchors, publishGuest } from "@/lib/three/anchorWriter";
import type { Cosmos, CosmosSetting } from "@/lib/three/cosmos";
import { DesktopRig } from "@/lib/three/desktopRig";
import { sceneFrame, sceneUniforms } from "@/lib/three/frame";
import { ResolutionGovernor } from "@/lib/three/governor";
import { ageOfScene } from "@/lib/three/lightAge";
import { Picker } from "@/lib/three/picker";
import { Pipeline } from "@/lib/three/pipeline";
import { shotOf } from "@/lib/three/shots";
import { SkyResolution } from "@/lib/three/skyMap";

const SETTING: CosmosSetting = {
  direct: false,
  sky: SkyResolution.Full,
  farStars: 9000,
  fieldShare: 1,
  volume: 128,
};

/** Pixels a canvas may have. A 4K display at 2x would ask for eight times this. */
const MOST_PIXELS = 4_200_000;
const MOST_RATIO = 2;
/** A frame longer than this is a pause, and nothing should leap across it. */
const LONGEST_STEP = 0.05;

/** The parts of a stage that live as long as the canvas. */
class Company {
  readonly governor = new ResolutionGovernor();
  readonly rig: DesktopRig;
  readonly picker: Picker;
  last = 0;
  hoveredStar: string | null = null;

  constructor(cosmos: Cosmos) {
    this.rig = new DesktopRig(() => cosmos.links.place());
    this.picker = new Picker(cosmos);
  }
}

export function Stage(): null {
  const view = useView();
  const { width, height } = useViewSize();
  const [pipeline] = useState(() => new Pipeline());
  const prepare = useCallback((renderer: WebGLRenderer) => pipeline.compile(renderer), [pipeline]);
  const cosmos = useCosmos(SETTING, prepare);
  const [company] = useState(() => new Company(cosmos));
  const pointer = usePointer(company.picker);

  useEffect(() => {
    const affordable = Math.sqrt(MOST_PIXELS / Math.max(width * height, 1));
    view.setRatio(Math.max(Math.min(window.devicePixelRatio, MOST_RATIO, affordable), 0.75));
  }, [height, view, width]);

  // The opening move starts when the disc slides away: before that nobody is looking.
  useEffect(() => {
    return useOpening.subscribe((state, before) => {
      if (state.phase === OpeningPhase.Breaking && before.phase !== state.phase) {
        company.rig.open(performance.now());
      }
    });
  }, [company]);

  useEffect(() => () => pipeline.dispose(), [pipeline]);

  useDraw(({ renderer, scene, camera, width: across, height: down }) => {
    const { rig, picker, governor } = company;
    const now = performance.now();
    const elapsed = (now - company.last) / 1000;
    // Coarse browser clocks can report the same instant twice. Nothing moved, so
    // the frame on screen, streaks included, is still the right one.
    if (elapsed <= 0) return;
    company.last = now;

    sceneFrame.delta = Math.min(Math.max(elapsed, 0.0001), LONGEST_STEP);
    sceneFrame.time += sceneFrame.delta;
    sceneUniforms.uTime.value = sceneFrame.time;

    advanceFinale(now);
    rig.update(camera, across, down, now);
    const { focus, ready } = useJourney.getState();
    sceneUniforms.uAge.value = ageOfScene(sceneUniforms.uAge.value, rig.guest);

    const reading =
      ready && !rig.flying && sceneFrame.map === 0 && useFinale.getState().phase === FinalePhase.Idle;
    cosmos.update({
      camera,
      hoveredStar: useJourney.getState().hovered,
      hoveredBody: picker.body,
      from: rig.origin,
      to: rig.destination,
      flying: rig.flying,
      lines: rig.lines,
      bold: rig.bold,
      skyLift: rig.skyLift,
      guest: rig.guest,
      words: reading ? shotOf(rig.destination).words : null,
    });
    publishAnchors(cosmos, camera);
    publishGuest(camera, rig.guest !== null, rig.arrival);
    flushFlight();
    flushFinale();

    picker.update(pointer, camera, focus, rig.flying || !ready || pointerRests());
    share(company);

    if (!cosmos.ready) return;
    const { domElement } = renderer;
    pipeline.setSize(domElement.width, domElement.height, renderer.getPixelRatio());
    if (ready) governor.watch(elapsed, rig.flying);
    pipeline.render(renderer, scene, camera, governor.scale);
  });

  return null;
}

/** Tells the rest of the site what the pointer is on, when that changes. */
function share(company: Company): void {
  const { picker } = company;
  useOrbitalHover.getState().setHovered(picker.body);

  if (picker.star === company.hoveredStar) return;
  company.hoveredStar = picker.star;
  useJourney.getState().setHovered(picker.star);
  if (getCursorMode() !== CursorMode.Grabbing) {
    setCursorMode(picker.star ? CursorMode.Target : CursorMode.Default);
  }
}
