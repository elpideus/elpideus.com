/**
 * Tells one flight from the next.
 *
 * A visitor may turn around in the middle of a flight. Its progress then starts again
 * from 0, and whatever is drawn straight from it would jump back as well. So everything
 * that follows a flight asks this once a frame, and sets off from where it stands
 * whenever the answer is yes.
 */

import type { FlightSignal } from "@/lib/state/flight";

/** A watcher that is true in the first frame of every flight, overtaking ones included. */
export function departures(): (signal: FlightSignal) => boolean {
  let active = false;
  let from: FlightSignal["from"] | null = null;
  let to: FlightSignal["to"] | null = null;
  return (signal) => {
    const departed = signal.active && (!active || signal.from !== from || signal.to !== to);
    active = signal.active;
    from = signal.from;
    to = signal.to;
    return departed;
  };
}
