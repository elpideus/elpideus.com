"use client";

/**
 * The 3D layer of the 404, built the same way the map is: one canvas that
 * fills the viewport with the DOM copy laid over it.
 *
 * The camera orbits the hole and the visitor owns that orbit. Dragging turns
 * the view all the way around and almost over the poles, the wheel pulls in
 * and out, and the slow drift returns once the pointer has been still for a
 * moment. Because the lensing shader reads this same camera, every one of
 * those moves changes the image: the arcs swing, the disc opens from an edge
 * into a ring, and the Milky Way flows around the shadow.
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import type { PerspectiveCamera } from "three";

import { BlackHole } from "./blackHole";
import { SkyCanvas, useDraw, useView, useViewSize } from "@/components/canvas/SkyCanvas";
import { EffectTier, useDeviceProfile } from "@/lib/hooks/useDeviceProfile";
import { CursorMode, setCursorMode } from "@/lib/state/cursor";
import { clamp, damp } from "@/lib/three/math";
import type { View } from "@/lib/three/view";

/** Distance the camera starts at, and how close or far it may be pulled. */
const DISTANCE_START = 25;
/** Share of a narrow frame the disc may take, and its radius: a phone starts further away. */
const DISC_SHARE = 0.92;
const DISC_RADIUS = 11.5;
const DISTANCE_MIN = 12;
const DISTANCE_MAX = 150;

/**
 * Pitch stops just short of the poles. Looking straight down the axis leaves
 * the orbit no meaningful yaw and the view rolls, which reads as a lurch.
 */
const PITCH_LIMIT = Math.PI * 0.49;

const FOV = 52;
/**
 * Radians a second an untouched view turns. The Milky Way starts out right behind the
 * hole, where it is bent into a ring, and this is slow enough for the ring to be seen.
 */
const DRIFT = 0.014;
/** What the shader may spend on a weaker machine, against 1. */
const LEAN_QUALITY = 0.55;
/*
 * Every pixel here follows its own ray around the hole, so resolution is the most
 * expensive dial on the page, and the shot has no fine detail that more of it
 * would rescue.
 */
const MOST_RATIO = 1.5;
/** A frame longer than this is a pause, and nothing should leap across it. */
const LONGEST_STEP = 0.05;
/** Where the hole stands: clear of the words, which are low on the left. */
const CENTRE = { wide: { x: 0.63, y: 0.42 }, upright: { x: 0.5, y: 0.34 } } as const;
const centreOf = (width: number, height: number) => (width > height ? CENTRE.wide : CENTRE.upright);

/** A click counts as hitting the hole inside this fraction of the frame height. */
const HOLE_HIT_RADIUS = 0.17;

/** True when a pointer position falls inside the shadow of the hole. */
function overHole(clientX: number, clientY: number, bounds: DOMRect): boolean {
  const centre = centreOf(bounds.width, bounds.height);
  const dx = (clientX - (bounds.left + bounds.width * centre.x)) / bounds.height;
  const dy = (clientY - (bounds.top + bounds.height * centre.y)) / bounds.height;
  return Math.hypot(dx, dy) <= HOLE_HIT_RADIUS;
}

/** A press that travels further than this is a drag, not a click. */
const CLICK_SLOP = 5;
/** How long the view stays where it was put before the drift picks up again. */
const IDLE_DELAY_MS = 2600;

/**
 * Where the visitor has put the camera.
 *
 * Module level and mutable, the way the map keeps its own view intent: a drag
 * writes to it many times a second and nothing needs to re-render because of
 * it. Only one 404 can be on screen at a time.
 */
const orbit = {
  /** Angles the camera is easing towards. */
  yaw: 0,
  pitch: 0.08,
  distance: DISTANCE_START,
  /** Angles it is actually at, damped behind the targets. */
  currentYaw: 0,
  currentPitch: 0.08,
  currentDistance: DISTANCE_START,
  lastInteraction: 0,
};

function noteInteraction(): void {
  orbit.lastInteraction = performance.now();
}

/** Apply a drag delta expressed in pixels. Yaw is free, pitch is not. */
function orbitBy(deltaX: number, deltaY: number): void {
  orbit.yaw -= deltaX * 0.005;
  orbit.pitch = clamp(orbit.pitch + deltaY * 0.004, -PITCH_LIMIT, PITCH_LIMIT);
  noteInteraction();
}

/** Pull the camera in or push it out. Multiplicative, so it feels even. */
function dollyBy(delta: number): void {
  orbit.distance = clamp(orbit.distance * Math.exp(delta), DISTANCE_MIN, DISTANCE_MAX);
  noteInteraction();
}

/** Far enough for the whole disc to be in the frame, however narrow it is. */
function startingDistance(aspect: number): number {
  const across = Math.tan((FOV * Math.PI) / 360) * aspect * DISC_SHARE;
  return clamp(DISC_RADIUS / across, DISTANCE_START, DISTANCE_MAX);
}

/**
 * Moves the camera along the orbit above.
 *
 * The targets are damped rather than applied, which is what gives a drag its
 * weight and lets the idle drift blend back in without a jump.
 */
function followOrbit(camera: PerspectiveCamera, delta: number, time: number): void {
  // The drift only picks up once the visitor has let go of the view.
  const idle = performance.now() - orbit.lastInteraction > IDLE_DELAY_MS;
  if (idle) orbit.yaw += delta * DRIFT;

  orbit.currentYaw = damp(orbit.currentYaw, orbit.yaw, 0.0015, delta);
  orbit.currentPitch = damp(orbit.currentPitch, orbit.pitch, 0.0015, delta);
  orbit.currentDistance = damp(orbit.currentDistance, orbit.distance, 0.002, delta);

  // A slow breath on the height, so a still view is never quite still.
  const breath = Math.sin(time * 0.11) * 0.012;
  const pitch = clamp(orbit.currentPitch + breath, -PITCH_LIMIT, PITCH_LIMIT);
  const radius = orbit.currentDistance;

  camera.position.set(
    Math.sin(orbit.currentYaw) * Math.cos(pitch) * radius,
    Math.sin(pitch) * radius,
    Math.cos(orbit.currentYaw) * Math.cos(pitch) * radius,
  );
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
}

/** The hole and the clock it turns by. */
class Shot {
  readonly hole: BlackHole;
  private last = 0;
  private time = 0;
  private announced = false;

  constructor(quality: number) {
    this.hole = new BlackHole(quality);
  }

  draw({ renderer, scene, camera, width, height }: View, onReady?: () => void): void {
    const now = performance.now();
    const delta = clamp((now - this.last) / 1000, 0, LONGEST_STEP);
    this.last = now;
    this.time += delta;

    camera.fov = FOV;
    followOrbit(camera, delta, this.time);
    this.hole.frame({
      camera,
      width,
      height,
      ratio: renderer.getPixelRatio(),
      time: this.time,
      delta,
      centre: centreOf(width, height),
    });
    renderer.render(scene, camera);

    if (this.announced || !this.hole.settled || renderer.getContext().isContextLost()) return;
    this.announced = true;
    window.requestAnimationFrame(() => onReady?.());
  }
}

interface LostStageProps {
  readonly rich: boolean;
  /** Called once, when the first whole frame is on the screen. */
  readonly onReady?: () => void;
}

function LostStage({ rich, onReady }: LostStageProps): null {
  const view = useView();
  const { width, height } = useViewSize();
  const [shot] = useState(() => new Shot(rich ? 1 : LEAN_QUALITY));
  const { hole } = shot;

  useLayoutEffect(() => {
    view.scene.add(hole);
    return () => {
      view.scene.remove(hole);
    };
  }, [hole, view]);

  useEffect(() => {
    const { renderer } = view;
    void hole.load(renderer);
    // A graphics card may be taken away and given back. What was sent to it is gone then.
    const restore = () => {
      hole.dispose();
      void hole.load(renderer);
    };
    renderer.domElement.addEventListener("webglcontextrestored", restore);
    return () => {
      renderer.domElement.removeEventListener("webglcontextrestored", restore);
      hole.dispose();
    };
  }, [hole, view]);

  useEffect(() => {
    view.setRatio(clamp(window.devicePixelRatio, 1, rich ? MOST_RATIO : 1));
    // A window that is turned or resized is framed anew, unless somebody has framed it already.
    if (orbit.lastInteraction > 0) return;
    orbit.distance = startingDistance(width / height);
    orbit.currentDistance = orbit.distance;
  }, [height, rich, view, width]);

  useDraw((frame) => shot.draw(frame, onReady));

  return null;
}

export function LostScene({
  onHoleClick,
  onReady,
}: {
  onHoleClick?: () => void;
  onReady?: () => void;
}) {
  const profile = useDeviceProfile();
  const drag = useRef({ active: false, x: 0, y: 0, travelled: 0 });

  /** Arrow keys mirror the drag, so the view is reachable without a pointer. */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      switch (event.key) {
        case "ArrowLeft":
          orbitBy(-40, 0);
          break;
        case "ArrowRight":
          orbitBy(40, 0);
          break;
        case "ArrowUp":
          orbitBy(0, -30);
          break;
        case "ArrowDown":
          orbitBy(0, 30);
          break;
        case "+":
        case "=":
          dollyBy(-0.12);
          break;
        case "-":
        case "_":
          dollyBy(0.12);
          break;
        default:
          return;
      }
      event.preventDefault();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    // Anything the visitor can actually press keeps its own behaviour.
    // `Element`, not `HTMLElement`: a press on an icon button often lands on
    // its inline SVG, and SVGElement does not extend HTMLElement.
    if (event.target instanceof Element && event.target.closest("a, button, [data-modal]")) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { active: true, x: event.clientX, y: event.clientY, travelled: 0 };
    setCursorMode(CursorMode.Grabbing);
    noteInteraction();
  }, []);

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) {
      // The reticle locks on over the hole, the way it does over a star.
      const bounds = event.currentTarget.getBoundingClientRect();
      setCursorMode(
        overHole(event.clientX, event.clientY, bounds) ? CursorMode.Target : CursorMode.Default,
      );
      return;
    }

    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
    drag.current.travelled += Math.hypot(dx, dy);

    orbitBy(dx, dy);
  }, []);

  const endDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current.active = false;
    setCursorMode(
      overHole(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
        ? CursorMode.Target
        : CursorMode.Default,
    );
    noteInteraction();
  }, []);

  const onWheel = useCallback((event: ReactWheelEvent<HTMLDivElement>) => {
    dollyBy(clamp(event.deltaY * 0.0012, -0.35, 0.35));
  }, []);

  /** Only the hole is clickable, and only when the press was not a drag. */
  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!onHoleClick || drag.current.travelled > CLICK_SLOP) return;

      const bounds = event.currentTarget.getBoundingClientRect();
      if (overHole(event.clientX, event.clientY, bounds)) onHoleClick();
    },
    [onHoleClick],
  );

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => setCursorMode(CursorMode.Default)}
      onWheel={onWheel}
      onClick={handleClick}
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      /* Without WebGL the canvas paints nothing, so the element keeps a ring. */
      style={{
        background:
          "radial-gradient(circle at 63% 42%, #000 9vmin, rgba(255,178,122,0.55) 9.4vmin, rgba(255,120,60,0.14) 13vmin, transparent 20vmin), #040404",
      }}
    >
      <SkyCanvas onFail={onReady}>
        <LostStage rich={profile.tier === EffectTier.Rich} onReady={onReady} />
      </SkyCanvas>
    </div>
  );
}
