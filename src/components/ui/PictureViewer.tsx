"use client";

/**
 * A picture, alone in the dark.
 *
 * A native modal dialog, which brings the parts that are easy to get wrong: it is
 * drawn above everything whatever it was opened from, the rest of the page cannot be
 * reached while it is up, Escape closes it and focus goes back where it was.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { useMediaSound } from "@/lib/audio/media";
import type { ProjectMedia } from "@/lib/content/projects";

export interface PictureViewerProps {
  readonly pictures: readonly ProjectMedia[];
  readonly first: number;
  readonly onClose: () => void;
}

/**
 * As large as the room is, up to its own pixels. It cannot be left to the picture: a
 * browser takes the size of the file it was promised, and the server never makes one
 * larger than the original, so on a sharp screen it came out at half its size or less.
 */
function widthOf({ width, height }: ProjectMedia): string {
  const room = "(100dvh - 2 * var(--edge-y) - 3.25rem)";
  return `min(100%, ${width}px, ${room} * ${(width / height).toFixed(4)})`;
}

/** Mounted only while it is open. */
export function PictureViewer({ pictures, first, onClose }: PictureViewerProps) {
  const { viewer } = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(first);
  const picture = pictures[index];
  const several = pictures.length > 1;
  useMediaSound();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);

  const turn = (by: number) =>
    setIndex((now) => (now + by + pictures.length) % pictures.length);

  return (
    <dialog
      ref={dialog}
      data-modal
      aria-label={viewer.label}
      className="viewer"
      onClose={(event) => {
        // The event comes late. In development the dialog has been opened a second time by then.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      onKeyDown={(event) => {
        if (!several || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
        event.preventDefault();
        turn(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <figure className="viewer-figure">
        {/* The key starts the exposure again for every picture. */}
        <Image
          key={picture.src}
          src={picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          sizes="92vw"
          className="viewer-picture"
          style={{ width: widthOf(picture) }}
          data-light={picture.light}
        />
        <figcaption className="viewer-caption">
          <span aria-live="polite">{picture.alt}</span>
          <span className="flex gap-6">
            {several ? (
              <>
                <button type="button" className="link min-h-11" aria-label={viewer.previous} onClick={() => turn(-1)}>
                  <span>{viewer.back}</span>
                </button>
                <button type="button" className="link min-h-11" aria-label={viewer.next} onClick={() => turn(1)}>
                  <span>{viewer.forward}</span>
                </button>
              </>
            ) : null}
            <button type="button" className="link min-h-11" onClick={() => dialog.current?.close()}>
              <span>{viewer.close}</span>
            </button>
          </span>
        </figcaption>
      </figure>
    </dialog>
  );
}
