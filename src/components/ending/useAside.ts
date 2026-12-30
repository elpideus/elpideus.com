"use client";

/**
 * Whether the site itself has stepped aside: for the ending, or for a visitor's own
 * star. Both have the whole screen, and everything else goes dark and out of reach
 * while they do.
 */

import { usePathname } from "next/navigation";

import { yourStarView } from "@/components/your-star/view";
import { FinalePhase, useFinale } from "@/lib/state/finale";

export function useAside(): boolean {
  const path = usePathname();
  const ending = useFinale((state) => state.phase !== FinalePhase.Idle);
  return ending || yourStarView(path).open;
}
