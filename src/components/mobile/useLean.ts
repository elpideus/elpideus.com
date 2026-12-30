"use client";

/**
 * Leans the title in view against the tilt of the phone, a few pixels, the way the
 * desktop leans it against the pointer: the sky is behind the words, not under them.
 *
 * Only what stands on the sky leans. The lines below are being read, and hold still.
 */

import { useEffect, type RefObject } from "react";

import type { StarId } from "@/lib/graph/types";
import { CAMERA_TILT } from "@/lib/hooks/useDeviceTilt";
import { onPixels } from "@/lib/pixels";
import { subscribeFlight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { telemetry } from "@/lib/state/mobile";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

/** Pixels at full tilt. Depth, not movement. */
const LEAN_X = 7;
const LEAN_Y = 5;

export function useLean(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let element: HTMLElement | null = null;
    let of: StarId | null = null;
    let x = 0;
    let y = 0;

    return subscribeFlight(() => {
      // The opening hands over the name in one exact place, and lets go of it after.
      if (useOpening.getState().phase !== OpeningPhase.Open) return;
      const { focus } = useJourney.getState();
      if (of !== focus || !element?.isConnected) {
        element?.style.removeProperty("transform");
        element = root.current?.querySelector<HTMLElement>(`[data-scene="${focus}"] .hand-lean`) ?? null;
        of = focus;
        x = 0;
        y = 0;
      }
      if (!element) return;
      const nextX = onPixels((-telemetry.tiltY / CAMERA_TILT) * LEAN_X);
      const nextY = onPixels((-telemetry.tiltX / CAMERA_TILT) * LEAN_Y);
      if (nextX === x && nextY === y) return;
      x = nextX;
      y = nextY;
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }, [root]);
}
