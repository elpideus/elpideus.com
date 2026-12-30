"use client";

/**
 * Root of the desktop 3D layer.
 *
 * One canvas that fills the viewport and sits behind the interface. It owns no
 * content and shows no text: it renders the sky and publishes where things are.
 */

import { SkyCanvas } from "./SkyCanvas";
import { Stage } from "./Stage";
import { useAsleep } from "./useAsleep";
import { runWithoutSky } from "@/lib/state/skyless";

export function StarMap() {
  const asleep = useAsleep();

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <SkyCanvas asleep={asleep} onFail={runWithoutSky}>
        <Stage />
      </SkyCanvas>
    </div>
  );
}
