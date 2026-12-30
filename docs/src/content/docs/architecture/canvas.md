---
title: The 3D layer
description: The sky, the stars, their company, the camera and the developing pass.
---

The scene is written once, as plain three.js objects in `src/lib/three`, and used by both builds.
`src/components/canvas` puts it on a canvas and runs the desktop's frame.

`View` (`src/lib/three/view.ts`) holds the renderer, the scene, the camera and the loop.
`SkyCanvas` puts one on the page, follows the size of its parent, and hands it to the components
inside, which add objects to the scene and give it the one callback that draws. The desktop sky,
the phone sky and the 404 all use it. There is no framework in between: every object in the scene is
a class that is told what to do once a frame, so there is nothing to reconcile, and the bundle
carries only the parts of three that are used.

A browser may take the graphics context away and give it back, so whoever sends something to the
card listens for `webglcontextrestored` and sends it again. Where there is no WebGL at all,
`runWithoutSky` (`src/lib/state/skyless.ts`) opens the site and stands in for the camera: every star
is reached the moment it is asked for, and the year, the track and the ending carry on. Only the map
needs the sky, because its names stand by the stars.

## The components

| File | Job |
| --- | --- |
| `SkyCanvas.tsx` | `SkyCanvas`, `useView`, `useViewSize` and `useDraw`. Used by all three canvases. |
| `StarMap.tsx` | The full screen desktop sky. |
| `Stage.tsx` | One `useDraw` callback that does the whole frame in order. |
| `useCosmos.ts` | Creates the scene, loads it and reports progress to the opening. |
| `useAsleep.ts` | Says the sky may rest while the eclipse waits for the click. |
| `usePointer.ts` | Pointer position, and clicks that were not drags. |

One frame in `Stage.tsx`: advance the ending's clock, move the camera (`DesktopRig`), update the
scene (`Cosmos.update`), publish anchors, flush the flight and ending signals, find what is under
the pointer, then render through the `Pipeline`. It is one callback because each step reads what
the one before it wrote.

## What is in the sky

`cosmos.ts` assembles it and owns loading. Nothing is drawn until the noise is baked and every
program is linked.

| Object | File | What it is |
| --- | --- | --- |
| `Backdrop` | `objects/Backdrop.ts` | A photograph of the Milky Way over the whole frame. |
| `FarStars`, `FieldStars` | `objects/fieldStars.ts` | Points at infinity, field and dust. |
| `Links` | `objects/Links.ts` | Every constellation line in one instanced draw. |
| `StarBody` | `objects/StarBody.ts` | One star: a camera facing card and a shader. |
| `Companions` | `objects/Companions.ts` | Companion stars, planets and one debris disc. |

`frame.ts` holds the values every layer reads (`sceneUniforms` and `sceneFrame`). The rig is the
only writer of the lens and motion values.

### The photograph

`public/sky` holds the map, taken from NASA's Deep Star Maps with its stars removed (see
`public/sky/CREDITS.md`). `skyMap.ts` streams it, decodes it off the main thread and uploads it in
strips, one per frame. The desktop asks for the 4096 pixel version, the phone for the 2048 one. If
it fails, the site still opens on a dark floor.

`skyPoses.ts` picks which part of the sky each scene looks at. `skyTurn.ts` turns the sky with the
camera at the start of a flight and eases it into the next scene's framing by the end. `lens.ts`
gives the sky a wider lens than the stars, on the same shifted axis, which is what reads as depth.

### Star surfaces

`starLooks.ts` holds one `StarLook` per star: colours, convection plumes, granules, limb darkening,
corona, flattening, spin, flares. `plumes.ts` places the convection cells as functions of time, and
`shaders/star.ts` draws the surface and corona. Far away the same shader becomes a point with a
halo, blended by projected size. `noiseVolume.ts` bakes the noise they share.

### Company

`src/lib/content/orbitals.ts` lists real companions. `Companions` shows them only when their star
is large enough on screen. Planets use `objects/PlanetBody.ts`, Vega's ring `objects/DebrisDisc.ts`.

A companion behind its star is covered by the star's own card, which is drawn after it. The ring is
in front and behind at once, so its shader works out what is hidden, with the outline the star
itself is drawn with (`shaders/limb.ts`): Vega is flattened by its spin, and a round occluder would
cut the ring off outside the visible limb.

Projects fade in as Betelgeuse grows: from far off they are part of it.

A neighbouring star that happens to stand behind the words would shine through the scrim as a grey
blot. While a scene is read, `Cosmos` lets every one with a visible disc go out there
(`behindWords`), and lights it again as soon as the camera leaves. A phone on its side does the same;
upright it stops down the whole sky instead.

## Where things stand

`world.ts` gives every star a `Place`: position, frame and radius. A frame is only turned while the
star is too small for anyone to see it turn (`faceArrival`).

`stations.ts` works out where the camera stands. A scene is defined by how large its star looks, so
the distance comes from the lens and the window (`stationOf`). `mapViewOf` computes the pose from
which all nine stars fit.

## The camera

`desktopRig.ts` has four subjects: a star, the map, the ending and the visitor's own star. A change
of subject or focus becomes one flight from wherever the camera is. At rest it adds the visitor's
orbit and dolly and a slow drift.

`SHOTS` in `shots.ts` frames each scene differently, as `x` and `y` of the star in the window,
`share`, its disc radius against the frame's working size, and `words`, the part of the frame left
to the text. The overlay reads the same table, so the words are always where the star is not:

| Star | x | y | share | words |
| --- | --- | --- | --- | --- |
| Vega | 0.29 | 0.5 | 0.2 | right |
| Polaris | 0.2 | 0.4 | 0.34 | right |
| Betelgeuse | 0.3 | 0.5 | 0.2 | right |
| Bellatrix | 0.3 | 0.38 | 0.2 | right |
| Rigel | 0.2 | 0.42 | 0.13 | right |
| Antares | 0.47 | 0.68 | 1.15 | across |
| Aldebaran | 0.74 | 0.5 | 0.31 | left |
| Proxima | 0.22 | 0.6 | 0.11 | right |

Antares is a `horizon`: a star too large for the frame, whose `y` is the highest point of its edge
and not its centre, which is below the window. Its anchor still counts as visible (`anchorWriter.ts`
allows for the radius), because the opening's eclipse has to find it.

Stars without a shot use x 0.3, y 0.5 and a share of 0.27. Satellites use 0.2. Leaning in with the
wheel stops at 1.12 radii, or the camera would end up inside the nearest ones.

A link straight to Antares or Aldebaran opens on an eclipse in that place too. Its numbers are
repeated in `globals.css`, next to `.opening[data-star]`, and have to follow the table.

The rest of the camera:

- `flightPath.ts`: the shape of one flight. Speed follows distance, in three beats of align, warp
  and brake.
- `pilot.ts`: flies one path at a time and can change course mid flight without a jump.
- `cameraBody.ts`: bank, a lens that opens at speed, the glance from pointer or tilt, and the
  motion uniforms that draw the streaks.
- `shutter.ts`: every fade to and from black.

`handheldRig.ts` is the phone's counterpart. See [The handheld build](/architecture/handheld/).

## Picking

`picker.ts` compares distances in pixels instead of raycasting. Stars that lead somewhere win over
companions, which win over background stars. A star behind the disc under the pointer does not
count, because nobody can see it there. Background stars answer only at rest and take their
names from `src/lib/content/starNames.ts`. Nothing answers until the pointer has moved since the
scene was shown.

`anchorWriter.ts` publishes where each star and companion is, with the same arithmetic the shaders
use. The overlay hangs its names and rings on those.

## Developing the frame

`pipeline.ts` renders into a float buffer, blooms it and runs one pass for exposure, fringing at
speed, vignette, film curve and grain (`shaders/post.ts`). The phone draws straight to the screen
instead: each layer develops its own light (`direct` in `CosmosSetting`).

`lightAge.ts` turns the distance of the star in view into `uAge`, which makes older light a little
warmer and softer.

## The 404

`src/components/lost` is its own scene on its own `SkyCanvas`: one quad (`blackHole.ts`) that
follows light around a black hole, pixel by pixel. The sky it bends is the same photograph of the
Milky Way (`skyMap.ts`), turned by `lostSkyPose()`. The full picture goes to capable hardware and
the half size one to everything else.
