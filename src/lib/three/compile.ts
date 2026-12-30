/**
 * Links the programs of an object without holding the page up.
 *
 * Three's own `compileAsync` does this too, but it cannot be called off: when the sky is
 * taken down while it waits, it asks a program that is gone whether it is ready, throws
 * from a timer and never resolves. Here a program that is gone is one to stop waiting for.
 */

import type { Camera, Object3D, Scene, WebGLRenderer } from "three";

/** Between two looks at whether the driver is done. */
const PATIENCE_MS = 10;

interface Compiled {
  readonly currentProgram?: { isReady(): boolean };
}

export async function compile(
  renderer: WebGLRenderer,
  object: Object3D,
  camera: Camera,
  scene: Scene | null = null,
): Promise<void> {
  const waiting = renderer.compile(object, camera, scene);
  for (;;) {
    for (const material of waiting) {
      const { currentProgram } = renderer.properties.get(material) as Compiled;
      if (currentProgram?.isReady() ?? true) waiting.delete(material);
    }
    if (waiting.size === 0) return;
    await new Promise((resolve) => window.setTimeout(resolve, PATIENCE_MS));
  }
}
