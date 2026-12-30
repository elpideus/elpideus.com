"use client";

/**
 * Puts a `View` on the page and lets the components inside it draw.
 *
 * It fills its parent and follows its size. What is inside renders nothing to the
 * page: it adds objects to the scene and hands over the callback that draws them.
 */

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { View, type Draw } from "@/lib/three/view";

interface Mounted {
  readonly view: View;
  readonly width: number;
  readonly height: number;
}

const MountedContext = createContext<Mounted | null>(null);

function useMounted(): Mounted {
  const mounted = useContext(MountedContext);
  if (!mounted) throw new Error("This has to be inside a SkyCanvas.");
  return mounted;
}

export const useView = (): View => useMounted().view;

/** The size of the canvas in CSS pixels, for whatever depends on it. */
export function useViewSize(): { readonly width: number; readonly height: number } {
  return useMounted();
}

/** Draws every frame. There is one of these to a canvas. */
export function useDraw(draw: Draw): void {
  const view = useView();
  useLayoutEffect(() => view.drawWith(draw));
}

/** How often a sleeping canvas still draws. */
const PULSE_MS = 1000;
/** What is on the graphics card is let go by its owners first, then the card itself. */
const GRACE_MS = 500;

interface SkyCanvasProps {
  /**
   * Nothing of the canvas can be seen. It is not stopped outright: one frame a
   * second keeps the star's place on screen true for the loader when the window
   * changes, and keeps the first frames after that from being the first in a minute.
   */
  readonly asleep?: boolean;
  /** There is no WebGL here. Called with the page still in one piece. */
  readonly onFail?: () => void;
  readonly children: ReactNode;
}

export function SkyCanvas({ asleep = false, onFail, children }: SkyCanvasProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState<Mounted | null>(null);
  const view = mounted?.view;

  useLayoutEffect(() => {
    const parent = frame.current;
    if (!parent) return;

    // A canvas can never be given a second context, so each view brings its own.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    let created: View;
    try {
      created = new View(canvas);
    } catch (error) {
      console.error("The sky cannot be drawn in this browser.", error);
      onFail?.();
      return;
    }
    parent.append(canvas);

    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = parent;
      if (width === 0 || height === 0) return;
      created.resize(width, height);
      setMounted((before) =>
        before?.view === created && before.width === width && before.height === height
          ? before
          : { view: created, width, height },
      );
    });
    observer.observe(parent);

    return () => {
      observer.disconnect();
      created.stop();
      canvas.remove();
      window.setTimeout(() => created.dispose(), GRACE_MS);
    };
  }, [onFail]);

  useEffect(() => {
    if (!view) return;
    view.sleep(asleep);
    if (!asleep) return;
    const pulse = window.setInterval(() => view.request(), PULSE_MS);
    return () => window.clearInterval(pulse);
  }, [asleep, view]);

  return (
    <>
      <div ref={frame} className="size-full" />
      {mounted ? <MountedContext value={mounted}>{children}</MountedContext> : null}
    </>
  );
}
