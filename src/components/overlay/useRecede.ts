"use client";

/**
 * Lets the frame step back when nobody has touched anything for a while.
 *
 * Written straight to an attribute: a visitor sitting still is not a reason for
 * React to render. Someone who is using the keyboard has a control in focus, and a
 * control in focus is never dimmed.
 */

import { useEffect, type RefObject } from "react";

const QUIET_MS = 6000;
const SIGNS = ["pointermove", "pointerdown", "keydown", "wheel", "focusin", "touchstart"] as const;

export function useRecede(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let timer = 0;
    const isFocused = () => document.activeElement?.matches(":focus-visible:not([tabindex='-1'])") ?? false;
    const rest = () => {
      if (isFocused()) wait();
      else if (root.current) root.current.dataset.idle = "true";
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, QUIET_MS);
    };
    const wake = () => {
      if (root.current?.dataset.idle === "true") root.current.dataset.idle = "false";
      wait();
    };
    wait();
    for (const sign of SIGNS) window.addEventListener(sign, wake, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const sign of SIGNS) window.removeEventListener(sign, wake);
    };
  }, [root]);
}
