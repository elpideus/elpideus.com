"use client";

/**
 * The pointer, as the scene needs it: where it is, whether the sky or the
 * interface is under it, and clicks that were not drags.
 *
 * Listens on the window because the canvas sits under the whole interface, and
 * tells the two apart by what the event landed on.
 */

import { useEffect, useState } from "react";

import { useView } from "./SkyCanvas";
import { TravelIntent, useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { clearSkyHover } from "@/lib/state/sky";
import type { Picker, Pointer } from "@/lib/three/picker";

/** A press that travels further than this is an orbit, not a choice. */
const CLICK_SLOP = 6;

export function usePointer(picker: Picker): Pointer {
  const canvas = useView().renderer.domElement;
  const [pointer] = useState<Pointer>(() => ({ x: 0, y: 0, overCanvas: false }));

  useEffect(() => {
    let pressed = false;
    let pressX = 0;
    let pressY = 0;

    const move = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.overCanvas = event.target === canvas;
    };
    const down = (event: PointerEvent) => {
      pressed = event.button === 0 && event.target === canvas;
      pressX = event.clientX;
      pressY = event.clientY;
    };
    const up = (event: PointerEvent) => {
      if (!pressed) return;
      pressed = false;
      if (Math.hypot(event.clientX - pressX, event.clientY - pressY) > CLICK_SLOP) return;
      const { star } = picker;
      if (star === null) return;
      const journey = useJourney.getState();
      if (star === journey.focus) useMap.getState().setOpen(false);
      else journey.focusStar(star, TravelIntent.Pointer);
    };
    const leave = () => {
      pointer.overCanvas = false;
      pressed = false;
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      clearSkyHover();
    };
  }, [canvas, picker, pointer]);

  return pointer;
}
