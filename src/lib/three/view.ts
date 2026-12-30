/**
 * A canvas with a renderer in it, a scene, a camera and a loop.
 *
 * All the sky needs from a framework is this much. Everything in the scene is an
 * object of its own that is told what to do once a frame, so there is no tree to
 * reconcile, and without one in between the bundle carries only the parts of three
 * that something here uses.
 */

import { LinearSRGBColorSpace, NoToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from "three";

/** Moves whatever has to move and draws one frame. */
export type Draw = (view: View) => void;

export class View {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera();
  /** Size of the canvas in CSS pixels. */
  width = 1;
  height = 1;

  private draw: Draw | null = null;
  private drawing = false;
  private asleep = false;
  private pending = 0;

  /** Throws if the browser has no WebGL 2 to give. */
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      alpha: false,
      stencil: false,
      depth: false,
    });
    /*
     * Light is developed once, by our own shaders. A second tone curve or
     * encoding on the way out would be applied on top of that.
     */
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
  }

  /** Hands over the one callback that draws. Returns how to take it back. */
  drawWith(draw: Draw): () => void {
    this.draw = draw;
    this.request();
    return () => {
      if (this.draw === draw) this.draw = null;
    };
  }

  /** While asleep it draws only when somebody asks for a frame. */
  sleep(asleep: boolean): void {
    this.asleep = asleep;
    this.request();
  }

  request(): void {
    if (this.pending === 0) this.pending = window.requestAnimationFrame(this.tick);
  }

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.redraw();
  }

  /** Pixels of the canvas per CSS pixel. */
  setRatio(ratio: number): void {
    if (ratio === this.renderer.getPixelRatio()) return;
    this.renderer.setPixelRatio(ratio);
    this.redraw();
  }

  stop(): void {
    window.cancelAnimationFrame(this.pending);
    this.draw = null;
  }

  dispose(): void {
    this.stop();
    this.renderer.dispose();
    // Browsers keep only so many contexts, and take their time to collect one.
    this.renderer.forceContextLoss();
  }

  private readonly tick = (): void => {
    this.pending = 0;
    if (!this.draw) return;
    if (!this.asleep) this.request();
    this.paint();
  };

  /** A canvas is wiped when its size changes, and the page may be painted before the next frame. */
  private redraw(): void {
    if (!this.drawing) this.paint();
  }

  private paint(): void {
    this.drawing = true;
    try {
      this.draw?.(this);
    } finally {
      this.drawing = false;
    }
  }
}
