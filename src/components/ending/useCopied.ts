"use client";

/** Copies something, and remembers for a moment that it did, so a button can say so. */

import { useCallback, useEffect, useRef, useState } from "react";

/** How long "Copied" stays before the button offers to do it again. As on Contact. */
const COPIED_MS = 2400;

export interface Copying {
  readonly copied: boolean;
  /** Resolves to false when the browser would not allow it. */
  readonly copy: (text: string) => Promise<boolean>;
}

export function useCopied(): Copying {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    return true;
  }, []);

  return { copied, copy };
}
