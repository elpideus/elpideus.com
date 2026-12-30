"use client";

/**
 * How hard the visitor is pulling at the end of a scene.
 *
 * Scrolling past the last line of a scene flies to the next one, but only after a
 * deliberate extra pull. This is that pull while it builds up, so that the scene
 * track can show it: the next segment starts to fill under the hand before
 * anything moves.
 *
 * Plain mutable object, never React state: it changes with every wheel event.
 */

export const pull = {
  /** -1 all the way back, 0 at rest, 1 all the way forward. */
  amount: 0,
};
