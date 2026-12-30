"use client";

/**
 * The background star under the pointer.
 *
 * The sky is drawn as points, which have no scene graph nodes to attach pointer
 * events to. `lib/three/picker.ts` searches them once per frame and publishes
 * what it finds here, for the tooltip.
 */

/** The currently hovered background star, if any. */
export interface SkyHover {
  /** Identity of the point, so the tooltip only re-renders on a real change. */
  key: string;
  /** The most familiar name of the object. */
  name: string;
  /** Its other catalogue identifiers, most familiar first. */
  aliases: readonly string[];
  /** Screen position in CSS pixels, refreshed every frame. */
  x: number;
  y: number;
}

const hover: SkyHover = { key: "", name: "", aliases: [], x: 0, y: 0 };

type SkyListener = (key: string) => void;
const listeners = new Set<SkyListener>();

export function subscribeSkyHover(listener: SkyListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Read the live hover record. Callers must not hold on to it across frames. */
export function readSkyHover(): Readonly<SkyHover> {
  return hover;
}

/**
 * Publishes the hovered point. Position updates are silent; only a change of
 * identity notifies subscribers, so the tooltip re-renders once per star rather
 * than once per frame.
 */
export function setSkyHover(
  key: string,
  name: string,
  aliases: readonly string[],
  x: number,
  y: number,
): void {
  const changed = key !== hover.key;
  hover.key = key;
  hover.name = name;
  hover.aliases = aliases;
  hover.x = x;
  hover.y = y;
  if (changed) for (const listener of listeners) listener(key);
}

export function clearSkyHover(): void {
  if (hover.key === "") return;
  hover.key = "";
  hover.name = "";
  hover.aliases = [];
  for (const listener of listeners) listener("");
}
