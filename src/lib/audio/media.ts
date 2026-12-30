"use client";

/**
 * Pictures and videos going full screen, and videos with a sound of their own.
 *
 * Anything that plays its own audio asks for quiet here. Several can ask at once
 * and the music comes back when the last of them is done.
 */

import { useEffect } from "react";

import { Cue } from "./cues";
import { engine } from "./engine";
import { sfx } from "./sfx";

const speakers = new Set<string>();

/** Turns the music down for as long as `who` is speaking. */
export function duckFor(who: string, speaking: boolean): void {
  if (speaking) speakers.add(who);
  else speakers.delete(who);
  engine()?.setDucked(speakers.size > 0);
}

/** Whether anyone is speaking, for an engine that starts while a video is already playing. */
export function isDucked(): boolean {
  return speakers.size > 0;
}

/**
 * The open and close sounds for something that goes full screen. Call it with nothing
 * from a component that exists only while it is open, or pass whether it is.
 */
export function useMediaSound(open = true): void {
  useEffect(() => {
    if (!open) return;
    sfx.play(Cue.Open);
    return () => {
      sfx.play(Cue.Close);
    };
  }, [open]);
}
