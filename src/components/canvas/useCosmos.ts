"use client";

/**
 * Mounts the sky and sees it through loading. Used by both builds.
 *
 * It reports what the loader is counting, and calls it done after long enough,
 * so a visitor whose connection drops the sky map gets a dark sky and a site that
 * works. It does not open the site: the visitor does, and the loader says when.
 */

import { useEffect, useLayoutEffect, useState } from "react";
import type { WebGLRenderer } from "three";

import { useView } from "./SkyCanvas";
import { finishLoading, LoadPart, reportLoad } from "@/lib/state/opening";
import { Cosmos, type CosmosSetting } from "@/lib/three/cosmos";

/** Everything counts as loaded after this long, whatever is still missing. */
const PATIENCE_MS = 9000;

/** `prepare` compiles whatever else the build needs before its first frame. */
export function useCosmos(
  setting: CosmosSetting,
  prepare?: (renderer: WebGLRenderer) => Promise<unknown>,
): Cosmos {
  const { renderer, scene, camera } = useView();
  const [cosmos] = useState(() => new Cosmos(setting));

  useLayoutEffect(() => {
    scene.add(cosmos);
    return () => {
      scene.remove(cosmos);
    };
  }, [cosmos, scene]);

  useEffect(() => {
    const load = () => {
      const lab = prepare?.(renderer);
      return Promise.all([
        cosmos.load(renderer, camera, scene, {
          sky: (part) => reportLoad(LoadPart.Sky, part),
          shaders: (part) => reportLoad(LoadPart.Shaders, part),
        }),
        lab,
      ]).catch((error) => console.error("The scene could not be prepared.", error));
    };

    // Not in this very moment: in development React takes the first effect back at once to
    // test it, and drivers now and then fail to link a program again right after losing it.
    const start = window.setTimeout(load);
    void document.fonts.ready.then(() => reportLoad(LoadPart.Type, 1));
    const patience = window.setTimeout(finishLoading, PATIENCE_MS);

    // Everything drawn by the GPU for itself is gone after a lost context.
    const canvas = renderer.domElement;
    const restore = () => {
      cosmos.dispose();
      void load();
    };
    canvas.addEventListener("webglcontextrestored", restore);

    return () => {
      window.clearTimeout(start);
      window.clearTimeout(patience);
      canvas.removeEventListener("webglcontextrestored", restore);
      cosmos.dispose();
    };
  }, [camera, cosmos, prepare, renderer, scene]);

  return cosmos;
}
