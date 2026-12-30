/**
 * The eclipse: a stack of photographs of the same corona, and what moves them.
 *
 * A camera sees the corona by leaving its shutter open, and each longer exposure
 * finds fainter light further out. The layers in `public/eclipse` are those
 * exposures, so fading them in one after another is not a fade at all: it is the
 * picture developing. On top of that a shade turns with the light on the rim, so
 * the corona is only lit where the light has already been.
 *
 * Every animation here is a transform or an opacity on a picture that has already
 * been drawn, written as keyframes in advance. That is the whole trick: it runs on
 * the compositor, which goes on painting while the page compiles its shaders.
 */

import type { ScreenAnchor } from "@/lib/state/anchors";

import type { Course } from "./course";
import { plot } from "./course";

/** Degrees from twelve o'clock at which the light starts, and where the ring closes. */
export const CONTACT_ANGLE = 66.6;
/** The angle the disc leaves at: straight away from the point that lit first. */
const ECLIPTIC = ((CONTACT_ANGLE - 90) * Math.PI) / 180;
/** Degrees over which the shade gives way to lit corona. Matches the pictures. */
const SHADE_SOFTNESS = 60;
/** Degrees by which each half of it covers more than its own half, so no light gets between. */
const MARGIN = 8;

/** Keyframes per course. Between them the compositor draws straight lines too short to see. */
const STEPS = 36;

/** How long a picture takes to come up once it is here. */
const ARRIVE_MS = 420;
/** Moving the eclipse repaints its ground, so it is not done for less than this, in pixels. */
const NOTICEABLE = 0.3;

/** The layers, by the names they carry in the markup. */
export enum Layer {
  Inner = "inner",
  Middle = "middle",
  Outer = "outer",
  ShadeRight = "shade-right",
  ShadeLeft = "shade-left",
  Shades = "shades",
  Hole = "hole",
  Head = "head",
  Limb = "limb",
  Glare = "glare",
  Burn = "burn",
  Disc = "disc",
  Rim = "rim",
}

/** Seconds, all counted from the moment the ring closes. */
export interface BreakTiming {
  /** Until the disc has left. */
  readonly slide: number;
  /** Until the last bead of light is at its brightest. */
  readonly flare: number;
}

/** Someone has just clicked to see this, so it takes the time it deserves. */
export const FULL_BREAK: BreakTiming = { slide: 1.5, flare: 0.38 };
export const SHORT_BREAK: BreakTiming = { slide: 0.6, flare: 0.15 };

/** One breath of the light while it waits, there or back. */
const BREATH_MS = 1700;
/** How the light answers someone who turns the wheel at it. */
const STIR_MS = 720;

function smoothstep(from: number, to: number, x: number): number {
  const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

type Look = (progress: number) => Keyframe;

/** Leading edge of the light in the shade's own degrees, which run past a full turn. */
function edge(progress: number): number {
  return (360 + SHADE_SOFTNESS) * progress;
}

/**
 * What each layer looks like at a given progress. The shade is two halves because a
 * single wedge cannot open further than half a turn: the right half clears first,
 * then the left. A third piece softens the edge where the turn began, and goes with it.
 */
const LOOKS: Partial<Record<Layer, Look>> = {
  [Layer.Inner]: (p) => ({ opacity: smoothstep(0, 0.12, p) * (0.6 + 0.4 * p) }),
  [Layer.Middle]: (p) => ({
    opacity: smoothstep(0.08, 1, p) ** 1.15,
    transform: `scale(${0.975 + 0.025 * p})`,
  }),
  [Layer.Outer]: (p) => ({
    opacity: smoothstep(0.3, 1, p),
    transform: `scale(${0.93 + 0.07 * smoothstep(0.3, 1, p)})`,
  }),
  [Layer.ShadeRight]: (p) => ({
    opacity: 1 - smoothstep(180, 180 + SHADE_SOFTNESS, edge(p)),
    transform: `rotate(${Math.min(edge(p), 180)}deg)`,
  }),
  [Layer.ShadeLeft]: (p) => ({
    transform: `rotate(${Math.min(Math.max(edge(p), 180), 360 - MARGIN)}deg)`,
  }),
  [Layer.Shades]: (p) => ({
    // Never quite whole: see the note on `.opening-shades`.
    opacity: 0.999 * (1 - smoothstep(360, 360 + SHADE_SOFTNESS, edge(p))),
  }),
  [Layer.Head]: (p) => ({ transform: `rotate(${CONTACT_ANGLE + 360 * p}deg)` }),
  [Layer.Limb]: (p) => ({ opacity: smoothstep(0, 0.03, p) }),
  [Layer.Glare]: (p) => ({
    opacity: smoothstep(0, 0.03, p) * (0.8 + 0.15 * p),
    transform: `scale(${0.42 + 0.2 * p})`,
  }),
  [Layer.Rim]: (p) => ({ opacity: 0.42 * (1 - smoothstep(0.1, 0.6, p)) }),
};

/** Copies a picture onto its canvas and brings it up out of the dark. */
async function draw(picture: HTMLImageElement, canvas: HTMLCanvasElement): Promise<void> {
  await picture.decode();
  canvas.width = picture.naturalWidth;
  canvas.height = picture.naturalHeight;
  canvas.getContext("2d")?.drawImage(picture, 0, 0);
  canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ARRIVE_MS, easing: "ease-out" });
}

export class Eclipse {
  private readonly layers = new Map<Layer, HTMLElement>();
  private readonly running = new Map<Layer, Animation>();
  private readonly stack: HTMLElement | null;
  private placed = { x: 0, y: 0, radius: 0 };
  private scale = 1;

  constructor(private readonly root: HTMLElement) {
    this.stack = root.querySelector<HTMLElement>(".opening-eclipse");
    for (const element of root.querySelectorAll<HTMLElement>("[data-layer]")) {
      this.layers.set(element.dataset.layer as Layer, element);
    }
  }

  /**
   * Brings each picture up as it arrives, and resolves once the light itself can be
   * drawn. The corona may be late, or never come: the opening does not wait for it.
   */
  async develop(): Promise<void> {
    const light: Promise<unknown>[] = [];
    for (const canvas of this.root.querySelectorAll("canvas")) {
      const picture = canvas.previousElementSibling?.querySelector("img");
      if (!picture) continue;
      const drawn = draw(picture, canvas).catch(() => undefined);
      if (canvas.closest(".opening-head, .opening-shades")) light.push(drawn);
    }
    await Promise.all(light);
  }

  /** Sets the light on a course. Replaces whatever course it was on. */
  follow(course: Course): void {
    const points = plot(course, STEPS);
    for (const [layer, look] of Object.entries(LOOKS) as [Layer, Look][]) {
      this.animate(layer, points.map(look), { duration: course.duration * 1000 });
    }
  }

  /** Puts the eclipse exactly over the real star. */
  align({ x, y, radius }: Pick<ScreenAnchor, "x" | "y" | "radius">): void {
    const { placed } = this;
    const moved = Math.abs(x - placed.x) + Math.abs(y - placed.y) + Math.abs(radius - placed.radius);
    if (moved < NOTICEABLE || !this.stack) return;
    this.placed = { x, y, radius };

    const { style } = this.root;
    style.setProperty("--eclipse-x", `${x.toFixed(2)}px`);
    style.setProperty("--eclipse-y", `${y.toFixed(2)}px`);
    style.setProperty("--eclipse-r", `${radius.toFixed(2)}px`);

    const predicted = getComputedStyle(this.root);
    const home = (name: string) => parseFloat(predicted.getPropertyValue(`--home-${name}`));
    this.scale = radius / home("r");
    const dx = (x - home("x")).toFixed(2);
    const dy = (y - home("y")).toFixed(2);
    this.stack.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${this.scale.toFixed(4)})`;
  }

  /** Everything is in. The last bead of light stays where it is and breathes. */
  hold(): void {
    this.animate(
      Layer.Glare,
      [
        { opacity: 0.95, transform: "scale(0.62)" },
        { opacity: 1, transform: "scale(0.86)" },
      ],
      { duration: BREATH_MS, easing: "ease-in-out", iterations: Infinity, direction: "alternate" },
    );
  }

  /** Swells for a moment and settles: seen, but that is not how it opens. */
  stir(): void {
    const bead = this.root.querySelector<HTMLElement>(".opening-bead");
    if (!bead || bead.getAnimations().length > 0) return;
    bead.animate(
      [
        { transform: "scale(1)", easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        { transform: "scale(1.5)", offset: 0.35, easing: "ease-in-out" },
        { transform: "scale(1)" },
      ],
      { duration: STIR_MS },
    );
  }

  /**
   * Second contact, backwards. The last bead of light flares, the disc moves off
   * the way the Moon does, and what it uncovers is no longer a photograph.
   */
  break(timing: BreakTiming): Promise<unknown> {
    const duration = timing.slide * 1000;
    // Far enough that the trailing edge has left the side of the window too.
    const box = this.layers.get(Layer.Disc)?.getBoundingClientRect();
    const reach = box ? box.left + box.width * 1.05 : 0;
    const travel = reach / Math.cos(ECLIPTIC) / this.scale;
    const away = (share: number) =>
      `translate3d(${-Math.cos(ECLIPTIC) * travel * share}px, ${-Math.sin(ECLIPTIC) * travel * share}px, 0)`;

    const leaving = this.animate(
      Layer.Disc,
      [
        { transform: away(0), easing: "cubic-bezier(0.5, 0, 0.75, 0.55)" },
        { transform: away(0.14), offset: 0.36, easing: "cubic-bezier(0.35, 0.3, 0.6, 1)" },
        { transform: away(1) },
      ],
      { duration },
    );
    // The bead swells as the edge clears it, then the light spreads over the whole star.
    // It starts from wherever in its breath the click found it.
    const glare = this.layers.get(Layer.Glare);
    const lit = glare ? getComputedStyle(glare) : null;
    const { opacity, transform } = { opacity: lit?.opacity ?? "1", transform: lit?.transform ?? "none" };
    this.animate(
      Layer.Glare,
      [
        { opacity, transform, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        { opacity: 1, transform: "scale(3)", offset: 0.3, easing: "ease-in-out" },
        { opacity: 0, transform: "translate3d(0, 40%, 0) scale(4.4)", offset: 0.96 },
        { opacity: 0, transform: "translate3d(0, 40%, 0) scale(4.4)" },
      ],
      { duration },
    );
    this.animate(
      Layer.Burn,
      [
        { opacity: 1 },
        { opacity: 1, offset: 0.26, easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
        { opacity: 0, offset: 0.9 },
        { opacity: 0 },
      ],
      { duration },
    );
    // It belongs to the edge of the disc, and the edge is leaving.
    this.fade(Layer.Limb, duration, 0, 0.13);
    // The dark behind the name is a part of the corona, so the two go together.
    for (const layer of [Layer.Inner, Layer.Middle, Layer.Outer, Layer.Hole]) {
      this.fade(layer, duration, 0.08, 0.62);
    }
    const ground = this.root.querySelector<HTMLElement>(".opening-ground");
    ground?.animate(
      [
        { opacity: 1 },
        { opacity: 1, offset: 0.1, easing: "cubic-bezier(0.4, 0, 0.5, 1)" },
        { opacity: 0, offset: 0.68 },
        { opacity: 0 },
      ],
      { duration, fill: "forwards" },
    );
    return leaving?.finished ?? Promise.resolve();
  }

  dispose(): void {
    for (const animation of this.running.values()) animation.cancel();
    this.running.clear();
  }

  private fade(layer: Layer, duration: number, from: number, to: number): void {
    const element = this.layers.get(layer);
    if (!element) return;
    const { opacity } = getComputedStyle(element);
    this.animate(
      layer,
      [{ opacity }, { opacity, offset: from }, { opacity: 0, offset: to }, { opacity: 0 }],
      { duration },
    );
  }

  private animate(
    layer: Layer,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ): Animation | null {
    const element = this.layers.get(layer);
    if (!element) return null;
    const previous = this.running.get(layer);
    const animation = element.animate(frames, { fill: "forwards", easing: "linear", ...timing });
    this.running.set(layer, animation);
    // Only once the new one is in place, so no frame can fall between the two.
    previous?.cancel();
    return animation;
  }
}
