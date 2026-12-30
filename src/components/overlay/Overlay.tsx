"use client";

/**
 * Everything readable on the desktop build, laid over the sky.
 *
 * Bottom to top: the scene, the bars of the letterbox, and the frame, which stays
 * lit on them during a flight. In the document the frame is split around the scene,
 * so that the keyboard walks the screen the way the eye does. The layer itself never
 * takes a pointer event, only the things in it that do something, so every star that
 * can be seen can be chosen.
 */

import { useEffect, useRef } from "react";

import { useAside } from "@/components/ending/useAside";
import { useCopy } from "@/components/language/LanguageProvider";
import { useCheatCode } from "@/lib/hooks/useCheatCode";
import { useNavigationInput } from "@/lib/hooks/useNavigationInput";
import { usePathRoute } from "@/lib/hooks/usePathRoute";
import { useSteps } from "@/lib/hooks/useSteps";
import { watchPointer } from "@/lib/state/pointer";

import { Corners } from "./Corners";
import { Letterbox } from "./Letterbox";
import { MapView } from "./MapView";
import { SceneStage } from "./SceneStage";
import { SceneTrack } from "./SceneTrack";
import { SkyNames } from "./SkyNames";
import { YearReadout } from "./YearReadout";
import { SCENE_TITLE_ID } from "./scenes";
import { useAccent } from "./useAccent";
import { useRecede } from "./useRecede";

/** Hands focus back to whatever started the ending, once it is over. */
function useFocusAfterEnding(dark: boolean): void {
  const before = useRef<Element | null>(null);
  useEffect(() => {
    if (!dark) return;
    before.current = document.activeElement;
    return () => {
      const element = before.current;
      window.requestAnimationFrame(() => {
        const back = element instanceof HTMLElement && element.isConnected && element !== document.body;
        (back ? element : document.getElementById(SCENE_TITLE_ID))?.focus({ preventScroll: true });
      });
    };
  }, [dark]);
}

export function Overlay() {
  const { frame } = useCopy();
  const root = useRef<HTMLDivElement>(null);
  /** The ending, or a visitor's own star, has the screen to itself. */
  const dark = useAside();
  useNavigationInput();
  useEffect(watchPointer, []);
  useSteps();
  usePathRoute();
  useCheatCode();
  useAccent();
  useRecede(root);
  useFocusAfterEnding(dark);

  return (
    <div ref={root} className="interface pointer-events-none fixed inset-0 z-20" data-dark={dark} inert={dark}>
      <button
        type="button"
        className="skip button pointer-events-auto"
        onClick={() => document.getElementById(SCENE_TITLE_ID)?.focus()}
      >
        {frame.skip}
      </button>
      <div data-interface="" className="relative z-20">
        <Corners />
      </div>
      <div data-interface="" aria-hidden="true" className="frame-shade" />
      <SceneStage dark={dark} />
      <SkyNames />
      <MapView />
      <Letterbox />
      <div data-interface="" className="relative z-20">
        <YearReadout />
        <SceneTrack />
      </div>
    </div>
  );
}
