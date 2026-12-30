/**
 * Pictures of a whole window, on a screen a fifth as wide as the window was.
 *
 * Shrunk to fit they are a texture: nobody can read a word. So the phone shows a part of
 * each, as large as it can be read, and a tap opens the whole of it. The part keeps the
 * shape of the picture, so nothing around it has to know.
 */

import type { ProjectMedia } from "@/lib/content/projects";

/** The middle of a part and its width, as shares of the picture. */
interface Part {
  readonly x: number;
  readonly y: number;
  readonly width: number;
}

/** What crosses the star on the desktop is round and small. A wide frame takes in more. */
const WIDER = 1.25;

/** Pictures without a `crop`, and those whose crop was chosen for something round. */
const PARTS: Readonly<Record<string, Part>> = {
  "/media/orither/home-page.webp": { x: 0.394, y: 0.555, width: 0.396 },
  "/media/orither/photos.webp": { x: 0.46, y: 0.28, width: 0.5 },
  "/media/orither/set-up.webp": { x: 0.76, y: 0.3, width: 0.46 },
  "/media/greenlit/library.webp": { x: 0.25, y: 0.4, width: 0.5 },
  "/media/greenlit/review.webp": { x: 0.69, y: 0.44, width: 0.56 },
  "/media/greenlit/editor.webp": { x: 0.36, y: 0.76, width: 0.46 },
  "/media/demido-studio/main-page-home-page.jpeg": { x: 0.605, y: 0.49, width: 0.46 },
  "/media/demido-studio/knowledge-graph-window.png": { x: 0.393, y: 0.438, width: 0.62 },
  "/media/demido-studio/side-by-side-view-and-skill-system.png": { x: 0.765, y: 0.32, width: 0.4 },
  "/media/demido-studio/code-reviewer-sub-agent-working.png": { x: 0.58, y: 0.36, width: 0.5 },
  "/media/demido-studio/market-analysis-window.png": { x: 0.5, y: 0.46, width: 0.54 },
  "/media/demido-studio/model-browser-window.png": { x: 0.24, y: 0.34, width: 0.42 },
  "/media/demido-studio/sub-agents-edit-window.png": { x: 0.55, y: 0.42, width: 0.5 },
  "/media/demido-studio/full-window-json-graph-explorer-viewer.png": { x: 0.72, y: 0.5, width: 0.5 },
  "/media/demido-studio/sources-details-panel-open.png": { x: 0.82, y: 0.26, width: 0.36 },
  "/media/lispizzicusi/lispizzicusi.it-home-page.png": { x: 0.49, y: 0.68, width: 0.66 },
};

/** How a picture is laid behind its frame so that only the part shows. */
export interface Laid {
  readonly scale: number;
  /** The custom properties `[data-part]` in `hand.css` asks for. */
  readonly style: Readonly<Record<`--part-${string}`, string>>;
}

/** Null for a picture that is best whole: a cover, a logo. */
export function laidOut({ src, crop }: ProjectMedia): Laid | null {
  const part = PARTS[src] ?? (crop ? { ...crop, width: crop.width * WIDER } : null);
  if (!part || part.width >= 1) return null;
  const { width } = part;
  // Never past an edge of the picture.
  const from = (middle: number) => Math.min(Math.max(middle - width / 2, 0), 1 - width);
  const scale = 1 / width;
  return {
    scale,
    style: {
      "--part-scale": scale.toFixed(3),
      "--part-x": `${(-from(part.x) * 100).toFixed(2)}%`,
      "--part-y": `${(-from(part.y) * 100).toFixed(2)}%`,
    },
  };
}

/**
 * The same for the pictures of a project's own page, which both builds share and which
 * knows nothing of this. Called before the first paint, so before any file is asked for.
 */
export function layOutPictures(scene: HTMLElement, media: readonly ProjectMedia[]): void {
  scene.querySelectorAll<HTMLElement>(".picture").forEach((frame, index) => {
    const laid = media[index] ? laidOut(media[index]) : null;
    if (!laid) return;
    frame.dataset.part = "";
    for (const [name, value] of Object.entries(laid.style)) frame.style.setProperty(name, value);
    const image = frame.querySelector("img");
    // Laid out larger than its box, it needs a larger file, or the part is a blur.
    if (image) image.sizes = `${Math.round(100 * laid.scale)}vw`;
  });
}
