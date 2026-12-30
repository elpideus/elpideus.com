---
title: The handheld build
description: The phone and tablet version of the site, how it is chosen and how it works.
---

Phones and tablets get their own build. The page scrolls, and the scroll is the journey. It shares
the content, the star graph, the journey store and the scene with the desktop, and none of its
chrome. One composition serves a phone and a tablet, upright and on their sides.

## Choosing a build

Every page is made once for each build. `next.config.ts` reads the user agent and sends phones and
tablets to the `touch` ones, whose layout renders `SiteRoot` with a `handheld` flag. `SiteRoot` code
splits the two builds with `next/dynamic`, so a phone never downloads the desktop scene.

`useHandheld` may add to that verdict in the browser, never take from it: a coarse pointer on a
screen whose short edge is 1100 CSS pixels or less counts as handheld. Tablets are included on
purpose, because the desktop is flown with hover and drag.

An iPad calls itself a Mac, so it is one of the visitors that only the browser can recognise. The
opening is on screen long before React is, so its first child is a one line script that asks the same
question and corrects `data-build` before anything is drawn. Without it, the name and the eclipse are
laid out for a desktop and jump once the page wakes up.

## The pieces

| File in `src/components/mobile` | Job |
| --- | --- |
| `MobileApp.tsx` | The root: sky, words, the two edges, the map and the way into the ending. |
| `Column.tsx`, `Scene.tsx` | The nine scenes under each other, or one project in their place. |
| `useJourneyScroll.ts` | Turns the scroll into the journey, and a tap into a place on the page. |
| `Edges.tsx`, `Year.tsx` | The top line and the bottom line. |
| `SkyMap.tsx` | The names by their stars when the camera pulls back. |
| `panelBody.tsx`, `Works.tsx` | Which words belong to which star, and the list of projects. |
| `legible.ts` | Which part of a picture a phone shows. |
| `reading.ts`, `stage.ts` | Where the reader is, and what is on the page. |
| `useLean.ts` | Leans the title in view against the tilt. |
| `sky/` | `MobileSky.tsx` mounts the canvas, `MobileStage.tsx` draws one frame. |

The panel bodies come from `src/components/sections`, as on the desktop. The exception is the list
of projects: a thumb has no pointer, so `Works` shows stills.

A picture of a whole window cannot be read at this size, so a phone shows a part of it, in the list and
on the project's own page, and a tap opens the whole. `legible.ts` says which part: one chosen for a wide
frame, or else the picture's `crop`, a little wider. Pictures with neither are shown whole. The list
shows the picture marked `wide` in `projects.ts`, or else the one the desktop holds in front of the star. On a tablet
the first picture of a project is large enough to stay whole.

## Scroll is the journey

The document itself scrolls. All nine scenes lie under each other, with open sky between them. Their
titles are there from the start and what is under the titles comes when the visitor asks to come in,
while the eclipse is still in front of it: see "The readable twin" in
[Discovery](/operations/discovery/). `useJourneyScroll` writes `telemetry.progress`, a float index into `JOURNEY`, from scroll
events.

While a scene is read the camera stands still. It lets go when the last line of the scene
is just clear of the bottom line, and the sky that follows is the flight, forwards and backwards
under the finger. The old words go out early in the flight and the new ones come up near its end.
The nearest star is reported to the journey store.

Words need a dark star behind them. A disc that is white under a black veil can only turn grey, so
the dark is made in the camera first: as a title climbs over its star the lens is stopped down, and
opens again while the last lines leave, so that every flight begins in a lit sky. The scroll writes
how far into `telemetry.stopped`, and the rig follows it:

- **The sky** is exposed for half as much (`uExposure`).
- **Each star** goes further, down to one reading for all of them. `StarBody.develop` takes the light
  away before the tone curve and carries the star's own hue on as it does, so Vega ends a deep blue and
  Polaris a deep amber. The more pale a star is, the more its hue has to be carried.
- **Never** on the desktop, on the map, in the ending or on a phone on its side. Words stand beside the
  star there. At zero nothing is written, and the picture is the one it always was.

What the page lays over the sky only calms it. `data-dim` puts it there as the flight arrives, and it
is thinner once the root says `data-stopped`. `data-lit` brings the words up a moment later. The
picture of a project goes out in the same way as it reaches the header, so nothing shows through behind
the name.

A flight has no words, and the framings of the scenes keep the Milky Way out of the half that has
them. So the camera looks up on the way (`LOOKS_UP` in `handheldRig.ts`), which brings the band down
into the middle of the screen, and is back on its star before the next title comes up.

After changing any of this, measure the text against what is behind it, down the whole page. It has to
stay at 4.5 to 1.

The last segment of the top line and the year follow the same numbers through `reading` and
`flight`. React only hears what is on the page and whether it may be read (`useStage`). The rest is
data attributes on the root, which `hand.css` answers to.

## Taps

A tap on a link, a name on the map or a project is a jump. The words go dark, the page is put where
it has to be while nobody can see it, and the words come up when the camera arrives. Focus moves to
the new title, for whoever is listening rather than looking.

A project takes the place of the column, which waits hidden and laid out, so going back returns to
the same line.

Scrolling rewrites the address and leaves no history. A tap and an opened map each get an entry of
their own, so Back undoes them and returns to the pixel the tap was made from. That is
`src/lib/hooks/useSteps.ts`, shared with the desktop. It must run before `usePathRoute`.

## The frame

- **Top:** nine segments that fill as the scenes are read, the owner's name, and the year the light
  left the star. Between two scenes the year rolls with the finger. Once a title has scrolled away,
  and until the next one is up, the name makes room for the section, which opens the map. Halfway
  through a flight it changes to the one ahead, so the open sky always has a name.
- **Bottom:** projects, curriculum, contact and the map. Upright, the line leaves while the reader
  scrolls on and returns when they turn back. Its gaps are shares of the width, so that all four words
  and the sound control fit at 320 pixels.
- **The bottom line** steps aside for whoever reads on, and comes back at the first move up. It waits
  until the title has scrolled away, because that is when the title's place in the top line starts to
  open the map: one of the two is always there.
- **The map:** opened from the bottom line, or from a title. The camera pulls back and nine
  names come up by their stars. Which side of its star a name takes is a table in `SkyMap.tsx`, one
  for upright and one for sideways. A tap near a star counts as a tap on it.
- **The end:** the row that opens [the ending](/architecture/ending/), and under it 30 percent of a
  screen of open sky. Scrolling through that sky draws the row's line and starts the ending.

Links inside a line of text get their height from padding on the inline element, which gives a thumb
at least 24 pixels and does not move the line.

## Where the star stands

Upright, the star has the top of the screen and the words the bottom. On its side, each has a half.
The lengths that say so are in `src/styles/hand-lengths.css`, on the root element, because the opening uses
them too and hands over the name and the eclipse in the same places.

Heights of text are in `svh` and the sky is `100lvh` tall, so the browser's bars can come and go
without moving a line or resizing the canvas.

Only the browser can work out the styles' sums. So an empty element is placed where the star should
be, and the scroll engine reads it back into `telemetry.focusX` and `focusY`, as fractions of the
canvas. That is the middle of the space left for the star.

Upright, each star is then moved a little from there and given a size of its own, so that no two
scenes in a row are framed alike. Those shots are the `SHOTS` table in
`src/lib/three/handheldRig.ts`, in shares of the space, never in pixels. Sirius and Canopus stay in
the middle: the opening's eclipse sits on the first and the ending lets go of the second. Betelgeuse
is sized for the ring of its eight projects, and lifted off the title where there is sky above it.

## The sky

The canvas is the same `SkyCanvas` and the same `Cosmos` as the desktop, with a cheaper setting
and no post processing. See [Performance](/operations/performance/). It takes no touches.

`src/lib/three/handheldRig.ts` flies the camera. On the column, each leg is a flight path planned
once for the size of the screen, and the scroll picks a point along it. A quick flick is smoothed
into a flight. A project, the map, the ending and a visitor's own star are real flights, timed by
the clock.

## Tilt

`src/lib/hooks/useDeviceTilt.ts` turns the motion sensors into two numbers in `telemetry`. The rig
uses them for a glance of the camera, and `useLean` moves the title in view by a few pixels.

- `deviceorientation` is used where the phone can fuse a pose. A phone with only an accelerometer
  is read through `devicemotion` and its gravity vector. Orientation may take over from motion,
  never the other way round.
- The first sample is level, however the phone is being held.
- iOS asks permission first, so nothing is asked until the visitor taps the offer in the first
  scene.
- Chrome has the same question but answers without it, so the offer waits for 600 ms of silence
  before it shows. It stands under the first scene and takes no room, so it never moves the page.
- Silence is retried by registering again, a limited number of times.

## Rules that carry over

- Nothing that updates every frame goes through React state.
- The canvas renders no readable text.
- The `react-hooks/immutability` rule is off for `src/components/mobile/sky` and
  `src/components/canvas`: those objects belong to three.js.
