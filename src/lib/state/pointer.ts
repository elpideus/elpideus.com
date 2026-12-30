/**
 * Whether the pointer means what it is on.
 *
 * A scene opens under a pointer that was left where the last thing was pressed, and
 * whatever happens to lie there would answer as if it had been chosen. So a scene starts
 * with the pointer at rest, and so does the map: nothing in them is pointed at until the
 * pointer has really moved. Browsers report one that has not whenever the page changes
 * under it, so only its coordinates can tell.
 *
 * The styles do the work: at rest the words let the pointer through (`globals.css`), which
 * settles `:hover`, the enter events, the cursor and the sounds in one place, and the
 * picker asks here about the sky. What is pressed at rest is pressed all the same.
 */

/** Pixels from where it was left. A hand that only lies on the mouse moves it by less. */
const MOVED_PX = 4;

let resting = true;
/** Where it was last seen, and where it was left. */
let at: { x: number; y: number } | null = null;
let left: { x: number; y: number } | null = null;

export function pointerRests(): boolean {
  return resting;
}

export function restPointer(): void {
  resting = true;
  left = at;
  document.documentElement.dataset.pointer = "still";
}

function wake(): void {
  resting = false;
  delete document.documentElement.dataset.pointer;
}

export function watchPointer(): () => void {
  /** The press under way began at rest, so it went through what it was meant for. */
  let through = false;

  const onMove = ({ clientX: x, clientY: y }: PointerEvent) => {
    at = { x, y };
    left ??= at;
    if (resting && Math.hypot(x - left.x, y - left.y) > MOVED_PX) wake();
  };
  const onDown = () => {
    through = resting;
    if (resting) wake();
  };
  const onClick = (event: MouseEvent) => {
    // A click made by a key counts no presses, and is on what has the focus already.
    if (!through || !event.isTrusted || event.detail === 0) return;
    through = false;
    const meant = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("a, button, input, textarea");
    if (!meant || (event.target instanceof Node && meant.contains(event.target))) return;
    event.preventDefault();
    event.stopPropagation();
    // A finger on a touch laptop never moves first, and a click sent from here gives no focus.
    if (meant.matches("input, textarea")) meant.focus({ preventScroll: true });
    meant.dispatchEvent(new MouseEvent("click", event));
  };

  window.addEventListener("pointermove", onMove, { capture: true, passive: true });
  window.addEventListener("pointerdown", onDown, { capture: true });
  window.addEventListener("click", onClick, { capture: true });
  return () => {
    window.removeEventListener("pointermove", onMove, { capture: true });
    window.removeEventListener("pointerdown", onDown, { capture: true });
    window.removeEventListener("click", onClick, { capture: true });
    delete document.documentElement.dataset.pointer;
  };
}
