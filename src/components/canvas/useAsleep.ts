"use client";

import { useOpening } from "@/lib/state/opening";

/**
 * Whether the sky may rest. Used by both builds.
 *
 * Once everything is in, the site waits behind the eclipse for the visitor's
 * click, for as long as they like, and nothing of the sky can be seen. Drawing it
 * sixty times a second there would only warm the machine.
 */
export function useAsleep(): boolean {
  return useOpening(({ ready, asked }) => ready && !asked);
}
