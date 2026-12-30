"use client";

/**
 * Says that a scene goes on below the frame, in the place where the words go dark.
 *
 * The fade alone can be read as the end. This is there from the moment the scene has been
 * exposed until the visitor reads on by any means, and after that the scene has nothing
 * more to explain. It is also a way to do it, for a hand that has no wheel.
 */

import { useEffect, useState, type RefObject } from "react";

import { useCopy } from "@/components/language/LanguageProvider";

/** Less than this below the frame is a last line on its way into the dark, which can still be read. */
const LEAST = 72;
/** Over a horizon the words go behind the star instead, and there any line that is short of room is lost. */
const LEAST_BEHIND = 16;
/** Scrolled this far, whoever is reading knows. */
const KNOWN = 24;
/** The same share of the view that the page keys scroll. */
const PAGE_SHARE = 0.8;

export interface ReadOnProps {
  readonly scroller: RefObject<HTMLDivElement | null>;
  /** The scene is set over a horizon. */
  readonly behind: boolean;
}

export function ReadOn({ scroller, behind }: ReadOnProps) {
  const { scene } = useCopy();
  const [needed, setNeeded] = useState(false);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    let known = false;
    const look = () => {
      known ||= element.scrollTop > KNOWN;
      setNeeded(!known && element.scrollHeight - element.clientHeight > (behind ? LEAST_BEHIND : LEAST));
    };
    // Pictures and live numbers arrive late, and either may be what makes a scene too long.
    const sizes = new ResizeObserver(look);
    sizes.observe(element);
    for (const part of element.children) sizes.observe(part);
    element.addEventListener("scroll", look, { passive: true });
    return () => {
      sizes.disconnect();
      element.removeEventListener("scroll", look);
    };
  }, [scroller, behind]);

  const readOn = () => {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({ top: element.clientHeight * PAGE_SHARE, behavior: "smooth" });
    // The button is about to go, and whoever pressed it with a key should not be left nowhere.
    element.focus({ preventScroll: true });
  };

  return (
    <button type="button" onClick={readOn} className="read-on link type-ui" data-lit={needed}>
      <i aria-hidden="true" />
      <span>{scene.readOn}</span>
    </button>
  );
}
