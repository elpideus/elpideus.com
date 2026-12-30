# Architecture

Read this before touching anything under `src/components` or `src/lib`.

## The pieces

| Piece | Directory | Owns |
| --- | --- | --- |
| Sky | `src/lib/three`, `src/components/canvas` | The photograph, stars, companions, links, camera, developing. No text. |
| Overlay | `src/components/overlay`, `src/components/sections`, `src/components/ui` | The desktop frame and scenes, and the bodies both builds share. |
| Around both | `src/components/opening`, `sound`, `ending`, `your-star` | Mounted once by `SiteRoot`, outside the build split. |
| Bridge | `src/lib/state` | Intent (`journey.ts`, `map.ts`) and per frame signals (`flight.ts`, `anchors.ts`, `view.ts`, `finale.ts`). |
| Sound | `src/lib/audio` | The desk and the director. |
| Language | `src/components/language`, `src/lib/i18n` | The words on screen, and changing them without reloading. |

## Data flow

1. `src/lib/hooks/useNavigationInput.ts` writes intent into the journey store.
2. `Stage.tsx` runs one `useDraw`: ending clock, `DesktopRig`, `Cosmos.update`, anchors, flight and
   ending flush, picking, render. `DesktopRig` reads stores with `getState()`.
3. The overlay, the year, the scene track and the director subscribe to the signals that frame
   flushes.

React re-renders only when something on the page changes. Nothing that updates per frame may live in
React state.

## Known traps

- Position chrome from `flushAnchors` and `flushFlight`, not from its own animation frame loop. Two
  loops read each other's output one frame late, which looks like shaking.
- Move a layer of large type by whole pixels of the screen (`onPixels` in `lib/pixels.ts`). At a
  fraction, raster tiles drawn at different moments disagree and leave a step through the letters.
- A hover needs no guard against a pointer nobody moved: `state/pointer.ts` lets it through until it
  has moved. Never style a scene by `:hover` from outside `.scene` or `.map-view`, or this is lost.
- Whatever hides behind a star asks `shaders/limb.ts` where the star ends. Stars are not round.
- `damp()` in `src/lib/three/math.ts` is frame rate independent; do not replace it with a raw lerp.
- A star's frame may only be turned while the star is too small to be seen turning.
- The render buffers are never resized while adapting resolution. The pipeline draws into part of
  them.
- The language can change at any moment without anything mounting again. Whatever was made from words
  and kept (a ref, a memo, a constant of a module, text written straight to an element) must follow it.
- `usePathname()` gives the internal address (`/desktop/en/about`) while a page is made and the public
  one in a browser. Read paths through `src/lib/seo/routes.ts`, which takes both to the same star.
- Components never ask for a sound. `director.ts` listens. Use `data-sound="off"` to opt out.
- `turnSoundOn` must be called inside the gesture that asked for it.
- `useNavigationInput` reads attributes: `[data-scene-scroll]` is read before the wheel travels,
  `[data-modal]` swallows the wheel, `[data-native-scroll]` keeps native scrolling,
  `[data-own-keys]` keeps its keys. Add the attribute rather than special casing a component.
- The ending's times are cut to the music. Change them in `FINALE_AT`, never by eye elsewhere.

## Routing

Every star owns a real path in every language (`/about`, `/it/chi-sono`, `/projects/televault`), listed
in `src/lib/seo/routes.ts`. `src/app/[build]/[language]` is where they lead; neither part is ever in an
address.
The map itself never navigates: `usePathRoute` rewrites the URL with `history.replaceState` when
focus changes and flies to whatever the path names on arrival or on a back press. Old `#hash`
links are translated once on entry. `useSteps` gives clicks, taps and the open map a history entry,
in both builds, and must run before `usePathRoute`. The ending and Your star push their own.

- `View` (`src/lib/three/view.ts`) and `SkyCanvas` are the renderer and the loop for both skies and
  the 404. Objects in the scene are classes told what to do once a frame.
- The sky is mounted by `src/app/[build]/[language]/(map)/layout.tsx`, not by a page, because a
  layout is the one part of the tree Next.js keeps across a navigation. A page under it carries only
  the server rendered readable twin of its star (`src/components/seo`).
- One `h1` per page, and the scene has it. Headings in a panel body use `Heading`, not `h2` or `h3`.
- The twin is visually hidden and `inert` while the app runs; the overlay is the accessible copy.
- Before anyone comes in, a page holds only its own star's text. On a phone the other scenes are
  titles until then (`useComingIn`), so that 17 addresses are not one page to a search engine.
- Anything readable that is added to a scene belongs in `src/lib/content`, or the document, the
  preview pictures, the JSON-LD and `llms.txt` drift out of sync at once.

## The handheld build

`src/components/mobile` is a separate build for phones and tablets, chosen in `next.config.ts` from the
user agent, so that every page can be a finished file, and refined by `useHandheld`. It reuses the panel
bodies from `src/components/sections` and the journey store, and owns its own chrome. One
composition serves every screen; `src/styles/hand-lengths.css` holds the lengths that differ.

- The document scrolls. `useJourneyScroll` writes `telemetry.progress` (a float index into
  `JOURNEY`) from scroll events, and `HandheldRig` reads it each frame. No per frame React state.
- A jump from elsewhere (`focusStar`, `goToIndex`, a map name) darkens the words, puts the page in
  place and lights them when the camera arrives. A project replaces the column until it is left.
- Where the star sits is the styles' decision. The scroll engine reads a marker element into
  `telemetry.focusX/focusY`. The rig adds only each star's own shot (`SHOTS`, upright only), as a
  share of that space. Do not add other layout constants to it.
- Words over a star are made readable by stopping the lens down (`telemetry.stopped`, set by the scroll,
  eased by the rig, applied in `StarBody.develop`), not by a black veil, which turns a disc grey. The
  thin dark in `hand.css` only calms what is left. Text stays at 4.5 to 1: measure it.
- Tilt (`useDeviceTilt`) reads `deviceorientation`, or the `devicemotion` gravity vector where no
  pose can be fused. It feeds the camera's glance and the lean of the title. iOS is asked only when
  the visitor taps the offer.
- There is no drag on the sky: every drag belongs to the scroll.
- There is no post processing. Each layer develops its own light (`direct` in `CosmosSetting`).

Full prose version: `docs/src/content/docs/architecture/`.
