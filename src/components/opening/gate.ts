/**
 * What the visitor does while the eclipse is up.
 *
 * A click, a tap or a key means "let me in". A wheel or a swipe cannot: browsers do
 * not count them as permission to make a sound, so all they get is an answer from
 * the light. Nothing may reach the map underneath, or a visitor who scrolls out of
 * impatience would arrive to find themselves already flying to the second star.
 */

/** Keys someone presses to get past a screen. The rest belong to the browser. */
const ENTER_KEYS = new Set([
  "Enter",
  " ",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);
/** A trackpad goes on sending events after the hand has left. Silence this long ends it. */
const INERTIA_GAP_MS = 140;
const INERTIA_MOST_MS = 1200;

export enum Answer {
  Enter = "enter",
  /** Escape: in, but quietly. No browser takes it for permission to play anything. */
  EnterSilently = "enter-silently",
  /** They tried something that cannot open it. */
  Stir = "stir",
}

/** Links and the sound control go on working as themselves. */
function isControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest("a, [data-sound-control]") !== null;
}

function readKey(event: KeyboardEvent): Answer | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (event.key === "Escape") return Answer.EnterSilently;
  return ENTER_KEYS.has(event.key) || event.key.length === 1 ? Answer.Enter : null;
}

/**
 * Holds back everything aimed at the map and reports what it was meant as. Returns
 * what opens the gate, after any wheel still spinning has run out.
 */
export function closeGate(answer: (what: Answer) => void): () => void {
  let opening = false;
  let openedAt = 0;
  let lastWheel = -Infinity;

  const onKey = (event: KeyboardEvent) => {
    const what = readKey(event);
    if (!what || (what === Answer.Enter && isControl(event.target))) return;
    event.stopPropagation();
    event.preventDefault();
    if (!event.repeat) answer(what);
  };
  const onClick = (event: MouseEvent) => {
    if (isControl(event.target)) return;
    event.stopPropagation();
    answer(Answer.Enter);
  };
  const hold = (event: Event) => {
    if (isControl(event.target)) return;
    event.stopPropagation();
  };
  const onMove = (event: TouchEvent) => {
    if (isControl(event.target)) return;
    event.stopPropagation();
    event.preventDefault();
    answer(Answer.Stir);
  };
  const onWheel = (event: WheelEvent) => {
    const now = performance.now();
    const spun = now - lastWheel < INERTIA_GAP_MS;
    lastWheel = now;
    if (opening && (!spun || now - openedAt > INERTIA_MOST_MS)) {
      stop();
      return;
    }
    if (isControl(event.target)) return;
    event.stopPropagation();
    event.preventDefault();
    if (!opening) answer(Answer.Stir);
  };

  const options = { capture: true, passive: false } as const;
  window.addEventListener("keydown", onKey, options);
  window.addEventListener("click", onClick, options);
  window.addEventListener("pointerdown", hold, options);
  window.addEventListener("touchstart", hold, options);
  window.addEventListener("touchmove", onMove, options);
  window.addEventListener("wheel", onWheel, options);

  const stop = () => window.removeEventListener("wheel", onWheel, options);
  return () => {
    window.removeEventListener("keydown", onKey, options);
    window.removeEventListener("click", onClick, options);
    window.removeEventListener("pointerdown", hold, options);
    window.removeEventListener("touchstart", hold, options);
    window.removeEventListener("touchmove", onMove, options);
    opening = true;
    openedAt = performance.now();
    if (openedAt - lastWheel > INERTIA_GAP_MS) stop();
  };
}
