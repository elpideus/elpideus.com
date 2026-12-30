"use client";

/**
 * The site in a browser that cannot draw the sky.
 *
 * The camera is what tells the page that a star has been reached, which year its light
 * left in and how far the ending has come. Without one every star is reached the moment
 * it is asked for, and the page has to hear that from somewhere.
 */

import { advanceFinale, flushFinale } from "./finale";
import { flight, flushFlight } from "./flight";
import { useJourney } from "./journey";
import { finishLoading } from "./opening";

let running = false;

function tick(now: number): void {
  window.requestAnimationFrame(tick);
  const { focus, markSettled } = useJourney.getState();
  advanceFinale(now);
  markSettled();
  flight.active = false;
  flight.from = focus;
  flight.to = focus;
  flight.progress = 1;
  flushFlight();
  flushFinale();
}

/** Opens the site without its sky. Asking twice changes nothing. */
export function runWithoutSky(): void {
  finishLoading();
  if (running) return;
  running = true;
  window.requestAnimationFrame(tick);
}
