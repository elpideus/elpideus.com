"use client";

/**
 * One handheld frame: the same order of events as the desktop stage, without a
 * pointer to look for or a pipeline to run.
 *
 * Every layer develops its own light on the way to the screen. That is a little
 * less faithful where glows overlap and a great deal cheaper, because a phone's
 * GPU pays for every full screen pass twice, once to write it and once to read.
 */

import { useEffect, useState } from "react";

import { useDraw, useView, useViewSize } from "@/components/canvas/SkyCanvas";
import { useCosmos } from "@/components/canvas/useCosmos";
import { FinalePhase, advanceFinale, flushFinale, useFinale } from "@/lib/state/finale";
import { flushFlight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { publishAnchors, publishGuest } from "@/lib/three/anchorWriter";
import type { CosmosSetting } from "@/lib/three/cosmos";
import { sceneFrame, sceneUniforms } from "@/lib/three/frame";
import { ResolutionGovernor } from "@/lib/three/governor";
import { HandheldRig } from "@/lib/three/handheldRig";
import { applyBuffer } from "@/lib/three/lens";
import { ageOfScene } from "@/lib/three/lightAge";
import { Words } from "@/lib/three/shots";
import { SkyResolution } from "@/lib/three/skyMap";

const SETTING: CosmosSetting = {
  direct: true,
  sky: SkyResolution.Half,
  farStars: 1900,
  fieldShare: 0.42,
  volume: 64,
};

/** Pixels the canvas may have. Three times sharper than this is not seen, only felt as heat. */
const MOST_PIXELS = 1_150_000;
const MOST_RATIO = 2;
const LONGEST_STEP = 0.05;

export function MobileStage(): null {
  const cosmos = useCosmos(SETTING);
  const [rig] = useState(() => new HandheldRig());
  const [governor] = useState(() => new ResolutionGovernor());
  const [clock] = useState(() => ({ last: 0, scale: 1 }));
  const view = useView();
  const { width, height } = useViewSize();

  useEffect(() => {
    const affordable = Math.sqrt(MOST_PIXELS / Math.max(width * height, 1));
    view.setRatio(Math.min(window.devicePixelRatio, MOST_RATIO, affordable) * clock.scale);
  }, [clock, height, view, width]);

  useEffect(() => {
    return useOpening.subscribe((state, before) => {
      if (state.phase === OpeningPhase.Breaking && before.phase !== state.phase) {
        rig.open(performance.now());
      }
    });
  }, [rig]);

  useDraw(({ renderer, scene, camera, width: across, height: down }) => {
    const now = performance.now();
    const elapsed = (now - clock.last) / 1000;
    // Coarse browser clocks can report the same instant twice. Nothing moved, so
    // the frame on screen, streaks included, is still the right one.
    if (elapsed <= 0) return;
    clock.last = now;

    sceneFrame.delta = Math.min(Math.max(elapsed, 0.0001), LONGEST_STEP);
    sceneFrame.time += sceneFrame.delta;
    sceneUniforms.uTime.value = sceneFrame.time;

    advanceFinale(now);
    rig.update(camera, across, down, now);
    sceneUniforms.uAge.value = ageOfScene(sceneUniforms.uAge.value, rig.guest);

    // Upright the words pass over every star, and the whole sky is stopped down for them. On its
    // side the phone has them in the right half, like the desktop.
    const beside = across > down && !rig.flying && sceneFrame.map === 0;
    const reading = beside && useFinale.getState().phase === FinalePhase.Idle && rig.guest === null;
    cosmos.update({
      camera,
      hoveredStar: null,
      hoveredBody: null,
      from: rig.origin,
      to: rig.destination,
      flying: rig.flying,
      lines: rig.lines,
      bold: rig.bold,
      skyLift: rig.skyLift,
      guest: rig.guest,
      stopped: rig.stopped,
      words: reading ? Words.Right : null,
    });
    publishAnchors(cosmos, camera);
    publishGuest(camera, rig.guest !== null, rig.arrival);
    flushFlight();
    flushFinale();

    if (!cosmos.ready) return;
    if (useJourney.getState().ready) governor.watch(elapsed, rig.flying);
    if (governor.scale !== clock.scale) {
      view.setRatio((renderer.getPixelRatio() / clock.scale) * governor.scale);
      clock.scale = governor.scale;
    }
    applyBuffer(renderer.domElement.width, renderer.domElement.height);
    renderer.render(scene, camera);
  });

  return null;
}
