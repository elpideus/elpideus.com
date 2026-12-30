"use client";

/**
 * What the native cursor should look like over the sky.
 *
 * The visitor's own cursor is always the one on screen. A canvas cannot give a
 * star drawn inside it a cursor of its own though, so whoever knows what is under
 * the pointer names it here, and `globals.css` turns the name into a hand.
 */

export enum CursorMode {
  /** Open sky. */
  Default = "default",
  /** Over something that can be chosen. */
  Target = "target",
  /** Turning the view. */
  Grabbing = "grabbing",
}

let currentMode: CursorMode = CursorMode.Default;

export function getCursorMode(): CursorMode {
  return currentMode;
}

export function setCursorMode(mode: CursorMode): void {
  if (mode === currentMode) return;
  currentMode = mode;
  document.documentElement.dataset.cursor = mode;
}
