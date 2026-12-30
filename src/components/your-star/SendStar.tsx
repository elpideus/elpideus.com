"use client";

/**
 * Sends a star to someone: through the share sheet where there is one, and otherwise
 * by putting its address on the clipboard. What is sent names the star. It never says
 * which year it was found with, because that is the sender's to tell.
 */

import { useState } from "react";

import { useCopied } from "@/components/ending/useCopied";
import { useCopy } from "@/components/language/LanguageProvider";
import { Button, ButtonTone } from "@/components/ui/primitives";
import type { YourStar } from "@/lib/content/yourStars";
import { yourStarPath } from "@/lib/seo/routes";

/** True once the share sheet has dealt with it, closing it again included. */
async function shared(data: ShareData): Promise<boolean> {
  if (typeof navigator.share !== "function") return false;
  if (typeof navigator.canShare === "function" && !navigator.canShare(data)) return false;
  try {
    await navigator.share(data);
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError";
  }
}

export function SendStar({ star }: { readonly star: YourStar }) {
  const { language, yourStar } = useCopy();
  const { copied, copy } = useCopied();
  const [refused, setRefused] = useState(false);

  async function send() {
    const url = `${window.location.origin}${yourStarPath(language, star.slug)}`;
    if (await shared({ title: yourStar.nameOf(star), text: yourStar.shareText(star), url })) return;
    setRefused(!(await copy(url)));
  }

  return (
    <>
      <Button tone={ButtonTone.Solid} onClick={send} className="min-w-[11.5rem]">
        <span aria-live="polite">{copied ? yourStar.sent : yourStar.send}</span>
      </Button>
      {refused ? (
        <p role="status" className="type-caption basis-full">
          {yourStar.unsent}
        </p>
      ) : null}
    </>
  );
}
