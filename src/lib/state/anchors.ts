"use client";

/**
 * Screen space anchors for every star.
 *
 * The canvas projects each star once per frame and writes the result here; the
 * DOM overlay reads it in its own animation frame and moves panels and tooltips
 * with plain transforms. Nothing crosses React state, so a flight through the
 * map costs zero re-renders.
 */

/** A star id, or the id of anything else anchored to the canvas (e.g. an orbital body). */
type AnchorId = string;

export interface ScreenAnchor {
  /** Position in CSS pixels, origin at the top left of the viewport. */
  x: number;
  y: number;
  /** True when the star is in front of the camera and inside the frustum. */
  visible: boolean;
  /** Distance from the camera in world units, useful for scaling chrome. */
  distance: number;
  /** Radius of the visible disc in CSS pixels. Never below the point it is drawn as. */
  radius: number;
  /** How far to one side it is, -1 left to 1 right, in the frame or out of it. For the ear. */
  side: number;
}

const anchors = new Map<AnchorId, ScreenAnchor>();

/**
 * Subscribers that reposition DOM against the anchors.
 *
 * They are called by the canvas at the end of its own frame rather than from a
 * second animation frame loop of their own. Two independent loops read each
 * other's results one frame late, and whether a given frame lands before or
 * after the render is not stable, so anchored chrome would alternate between
 * zero and one frame of lag and appear to shake while the camera moves.
 */
type AnchorListener = () => void;

const listeners = new Set<AnchorListener>();

export function subscribeAnchors(listener: AnchorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Called once per rendered frame, after every anchor has been written. */
export function flushAnchors(): void {
  for (const listener of listeners) listener();
}

export function writeAnchor(
  id: AnchorId,
  x: number,
  y: number,
  visible: boolean,
  distance: number,
  radius: number,
  side: number,
): void {
  const existing = anchors.get(id);
  if (existing) {
    existing.x = x;
    existing.y = y;
    existing.visible = visible;
    existing.distance = distance;
    existing.radius = radius;
    existing.side = side;
    return;
  }
  anchors.set(id, { x, y, visible, distance, radius, side });
}

export function readAnchor(id: AnchorId): ScreenAnchor | undefined {
  return anchors.get(id);
}
