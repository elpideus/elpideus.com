"use client";

/**
 * The way out, top right. It shows itself once at the start and then goes dark, because
 * it is never needed by anyone who is watching, and is always one movement away for
 * anyone who is not.
 */

import type { Ref } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { useFinale } from "@/lib/state/finale";

export function Leave({ ref }: { readonly ref: Ref<HTMLButtonElement> }) {
  const { ending } = useCopy();
  return (
    <button
      ref={ref}
      type="button"
      className="aside-leave link type-ui"
      onClick={() => useFinale.getState().stop()}
    >
      <span>{ending.leave}</span>
    </button>
  );
}
