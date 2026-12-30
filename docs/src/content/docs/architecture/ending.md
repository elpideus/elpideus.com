---
title: The ending
description: One clock for the camera, the words, the year, the stars' names and the music.
---

The last scene. The camera lets go of Canopus, falls back past every star to the whole
constellation, a few lines are set over it, then black and credits. It is a reward and never a gate.
The reasons are in `.agents/direction.md`.

## The clock

`src/lib/state/finale.ts` is the only clock. `FINALE_AT` holds every time in seconds, cut to the
music: release 0, drift 14, build 28, lift 33.2, opening 35.7, resolve 45, black 50, credits 51.5,
silence 58.5, end 59.5. `FINALE_PASSES` says when each star is passed. `FinalePhase` is `Idle`,
`Playing`, `Black` or `Credits`.

The canvas advances it at the top of every frame (`advanceFinale`) and tells listeners at the end
(`flushFinale`). It is the wall clock, so it runs the same with sound off.

## Ways in and out

It starts from the last row of Contact, and from going on past it: scrolling or pressing forward past
the last scene on the desktop, and scrolling through the open sky at the end of the phone page.

That row is `EndingInvitation`, the same in both builds: the nine stars as the map has them, joined by
a faint line, over "See how it ends". Now and then a light goes back along them. Pointed at or
focused, the line is drawn from Canopus to Sirius, which is the way the camera is about to fall. It
stands after the address, the form, the CV and the credits, so it is in nobody's way.

On a phone the thumb draws the line. `EndingDoor` is the open sky under the row. It measures how much
of that sky has been scrolled, writes it to `pull.ts`, and starts the ending when it is all used up. It
only does so for a movement that began with the row already in view, so a flick from further up runs
out in the sky and stops. Leaving puts the page back on the row with the line undrawn.

It leaves with the Leave button, Escape, the keys that read upwards, a wheel pull of 260 or a thumb
pull of 96 pixels, or the browser's Back button. Moving anywhere else or opening the map stops it
too. Leaving returns to Contact.

Leave shows by itself, a little dimmed, for the first five and a half seconds. After that it is dark
until something moves. `data-lit` on the button says which of the three it is (`Way` in `Ending.tsx`).

## The camera

| File | Job |
| --- | --- |
| `src/lib/three/finalePath.ts` | Where the camera goes: one smooth curve past every star. |
| `src/lib/three/ending.ts` | The rest of the shot: sky, framing, exposure, lines, stars. |

## What is on screen

`src/components/ending`:

| File | Job |
| --- | --- |
| `Epilogue.tsx` | Loaded on both builds. Fetches the ending when the last scene appears. |
| `Ending.tsx` | The dialog. Lights everything from the clock. |
| `EndingLines.tsx` | The sentences, cut into rows by hand. |
| `PassingStars.tsx` | "Vega, 2052" beside each of the last stars passed. |
| `EndingYear.tsx`, `yearTrack.ts` | The year in the corner, back to today and then ahead. |
| `Credits.tsx` | Name, credits, write, copy email, CV, watch again, Your star. |
| `exposure.ts`, `figures.ts` | Brightness from the clock, and digits that do not move. |
| `useEndingInput.ts`, `useEndingHistory.ts` | Gestures, and the Back button. |
| `EndingInvitation.tsx`, `EndingDoor.tsx`, `pull.ts` | The way in, described above. |
| `useAside.ts`, `useCopied.ts`, `Leave.tsx` | Small helpers. |

A screen reader gets whole sentences from a live region, since rows cut for the eye read badly.

## The words

`src/lib/content/ending.ts` is the script and its timing. The years are worked out from the
distances on the night it is watched. Claims about the past ("before I was born", "before Europe
had printed books") are tested with `lightLeftBefore` and fall back to plainer lines when they would
not be true. `CREDIT_GROUPS` builds the credits from `credits.ts`.

Every line stands where the camera leaves room for it (`LinePlace`). A line during which a star is
passed carries that star's name in `data-passes`, so that the styles can move it out of the way.
Antares needs that: it falls through the place where "to get here." would be.

## Styles

`src/components/ending/ending.css`, `aside.css` and `invitation.css`.
