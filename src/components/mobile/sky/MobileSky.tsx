"use client";

/**
 * Root of the handheld 3D layer.
 *
 * The canvas is inert to touch: the whole surface belongs to the column
 * scrolling above it, and stars are chosen from the map instead.
 */

import { MobileStage } from "./MobileStage";
import { SkyCanvas } from "@/components/canvas/SkyCanvas";
import { useAsleep } from "@/components/canvas/useAsleep";
import { runWithoutSky } from "@/lib/state/skyless";

export function MobileSky() {
  const asleep = useAsleep();

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <SkyCanvas asleep={asleep} onFail={runWithoutSky}>
        <MobileStage />
      </SkyCanvas>
    </div>
  );
}
