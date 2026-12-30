---
title: Layers
description: The layers the site is made of and the contract between them.
---

The site is a sky drawn in WebGL, words drawn in the DOM, and a few small modules between them that
let each follow the other without importing it.

[`.agents/direction.md`](https://github.com/elpideus/elpideus.com/blob/main/.agents/direction.md)
explains what all of this is meant to feel like. These pages only say how it is built.

## What is mounted where

`src/app/[build]/[language]/(map)/layout.tsx` renders `SiteRoot` with the words of its language and a
`handheld` flag. Both come from the folder names, which `next.config.ts` chooses for each request. A
layout is the one part of the tree Next.js keeps across a navigation, so the sky is never torn down.
The pages under it carry only the readable twin of their star (see
[Discovery](/operations/discovery/)).

`src/components/SiteRoot.tsx` renders, inside the `LanguageProvider`
([Languages](/content/languages/)) and in this order:

| Piece | What it is |
| --- | --- |
| `Opening` | The eclipse. See [The opening](/architecture/opening/). |
| `SoundControl` | The way in, then the volume. See [Sound](/architecture/sound/). |
| `DesktopApp` or `MobileApp` | The build, code split with `next/dynamic`. |
| `Epilogue` | [The ending](/architecture/ending/) and [Your star](/architecture/your-star/). |

The first two belong to neither build, so they are in the first HTML the server sends and are never
mounted twice. The build is wrapped in an element that is `inert` while the eclipse is loading, and
while the ending or a visitor's star has the screen.

## The canvas

Each build mounts one `SkyCanvas` behind everything. The scene itself is plain three.js in
`src/lib/three`, shared by both builds. It renders no readable text and holds no words. See
[The 3D layer](/architecture/canvas/).

## The overlay

`src/components/overlay` is the desktop frame and scene. `src/components/sections` holds what each
scene says, and both builds use it. See [The overlay](/architecture/overlay/). The phone and tablet
frame is in `src/components/mobile`. See [The handheld build](/architecture/handheld/).

## The bridge

`src/lib/state` is where the layers meet:

| Module | Carries |
| --- | --- |
| `journey.ts` | Where the visitor is: focus, hover, the current flight. |
| `flight.ts` | What the camera is doing this frame, for the chrome, the year and the sound. |
| `anchors.ts` | Where every star and companion is on screen, in pixels. |
| `view.ts` | Orbit, dolly and pointer position. |
| `map.ts` | Whether the map is open. |
| `opening.ts` | Loading progress and the phase of the eclipse. |
| `finale.ts` | The clock of the ending. |
| `guestStar.ts` | The visitor's own star, when the camera is on it. |
| `pointer.ts` | Whether the pointer has moved since the scene was shown, and means what it is on. |
| `cursor.ts`, `pull.ts`, `sky.ts`, `orbitalHover.ts` | Cursor shape, scroll pull, hovering. |
| `mobile.ts` | Scroll and tilt values that the phone's page hands to its sky. |

Values that change every frame are plain mutable objects with a subscribe function, not React
state. React only hears about things that change what is on the page.

## Why DOM over the canvas

Text drawn inside WebGL cannot be selected, is invisible to search engines and is hard to make
accessible. Publishing screen positions from the canvas and placing ordinary elements there keeps
words attached to stars and keeps them ordinary words.
