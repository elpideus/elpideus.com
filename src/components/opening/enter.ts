/**
 * Coming in.
 *
 * One click does two things: it opens the site and it starts the sound, because a
 * browser will not let a page be heard before one. Asking for both at the door means
 * nobody clicks on something else later and is startled by an orchestra.
 */

import { turnSoundOn } from "@/lib/audio/controls";
import { useSound } from "@/lib/audio/store";
import { useOpening } from "@/lib/state/opening";

/** With sound for a first visit and for whoever had it on. Without, if it was turned off last time. */
export function prefersSound(): boolean {
  return !useSound.getState().silentBefore;
}

/** Must run inside a click, a tap or a key press, or the browser will keep it silent. */
export function enter(withSound: boolean): void {
  const { asked, ask } = useOpening.getState();
  if (asked) return;
  if (withSound) turnSoundOn();
  else useSound.getState().decline();
  ask();
}
