---
title: The overlay
description: The desktop frame, the scenes, and the bodies both builds share.
---

Everything readable on the desktop is DOM laid over the sky. There are no panels, no custom cursor
and no boxes: words stand on the sky over a soft scrim.

## The frame

`src/components/overlay/Overlay.tsx` mounts it and the input hooks.

| Piece | What it is |
| --- | --- |
| `Corners` | Top: the mark and name, then Projects, CV and Contact. |
| `SceneStage` | The scene in view. |
| `SkyNames` | A ring and a name on whatever is under the pointer. |
| `MapView` | The nine names over the pulled back constellation. |
| `Letterbox` | Two bars that close during a flight, driven by the flight itself. |
| `YearReadout` | Bottom left: the year the light on screen left. It rolls during a flight. |
| `SceneTrack` | Nine segments along the bottom that fill with the flight, and the map button. |

The overlay root takes no pointer events. Single controls opt back in, so every star that can be
seen can be clicked. The whole overlay is `inert` while the ending or a visitor's star is up.

Two hooks sit beside them. `useAccent` writes the focused star's colour to `--star` while the words
are dark. `useRecede` marks the frame idle after six quiet seconds.

## Changing scenes

`SceneStage` fades the old scene out (270 ms), builds the next one unseen while the camera turns,
and shows it at 86% of the flight. The title then takes focus, so a screen reader hears where it
is. Coming back from a project restores the scroll position of the list.

The words lean a few pixels against the pointer, always by whole pixels of the screen. A browser
draws a moving layer in tiles, at different moments, and each tile keeps the fraction of a pixel
the layer stood at when it was drawn. With fractions, two tiles can disagree at rest and leave a
step through the letters where they meet.

A scene opens with the pointer at rest (`src/lib/state/pointer.ts`). Whatever has come up under it
does not count as pointed at until the pointer has moved more than 4 pixels, so no scene starts
dimmed or lit by a hand that only pressed "Enter with sound". While `data-pointer="still"` is on the
root, the content of a scene and of the map lets the pointer through. That settles `:hover`, enter
events, cursor and hover sounds at once, so a component needs no check of its own. A click at rest
is passed on to the link or button it was meant for.

A visitor may turn around in the middle of a flight, and its progress then starts again from 0.
`departures.ts` tells `Letterbox`, `YearReadout` and `SceneTrack` when that happens, so each sets
off from where it stands instead of jumping back. A scene that has begun to leave goes through with
it, even when it is the one to come back to.

`scenes.tsx` sets each scene: the title, the line saying when its light left (`lightCaption`), then
the body chosen by `PanelKind`. The first scene is laid out so the name lands where the opening was
holding it.

The part of the frame the words stand in comes from the scene's shot (`shots.ts`), as `data-words`
on `.scene` and `.scrim`:

- `right`: the usual half, with the star on the left.
- `left`: Passions. The same, mirrored, down to the scrollbar.
- `across`: Toolkit. The whole width over a horizon. `--limb-x`, `--limb-y` and `--limb-r` say where
  the edge of the star runs, and a mask sends whatever scrolls down to it behind the star.

Windows under 900 pixels wide or 521 high have the star behind the words, whichever it is.

`ReadOn` stands where the words go dark in a scene that is longer than the frame. It goes for good
as soon as the visitor scrolls, and it is also a button that scrolls. For as long as it is there, the
words go dark 16 pixels sooner (`--sooner`), so that no half lit line stands right above it.

While the projects scene is up, `ProjectStills` sends the pointed project across Betelgeuse: a dark
disc that sets out from the project's own star, stops short of the middle so that one edge stays
lit, and carries a round crop of one of its pictures (`crop` in `projects.ts`). From one title to
the next the disc stays and its face changes.

## The map

Press `M` or the button in the track. `MapView` places one real link per section on its star's
anchor, with the distance under it. The names rise with the camera's pull back, not on a timer.
Arrow keys walk the names. The pointer takes the focus with it, so the keys go on from there. The
frame around the focused name is only drawn for the keys: a moving pointer hides it and leaves the
ring at the star, and the next key brings it back. A line under the names links to [Your star](/architecture/your-star/).

## Section bodies

`src/components/sections` holds one body per scene, used by both builds. Headings in a body use
`Heading` (`src/components/ui/Heading.tsx`), which knows how high the title above it is in each.

| File | Shape |
| --- | --- |
| `Origin.tsx` | The pitch, four projects, CV and contact, and a link to the visitor's own star. |
| `About.tsx` | A letter, then the principles. |
| `Trajectory.tsx` | Years on two tracks, the one being read lit. |
| `Projects.tsx` | A filmography. A title lights its star. |
| `ProjectDetail.tsx` | Summary, links, pictures, the longer answer, neighbours. |
| `Studio.tsx` | The video first, then the channel. |
| `Toolkit.tsx` | A credits roll that knows where each tool was used. See below. |
| `Passions.tsx` | Four short chapters under four equal names. A band and a book stand large under theirs. |
| `Journal.tsx` | Says there is nothing to read yet. |
| `Contact.tsx` | The address, the form, socials, CV, music credits and, last, the way into the ending. |

`Toolkit.tsx` has two layouts. On the desktop six columns stand side by side, the last one being the
projects. A tool that a project's `stack` names carries the number of them, and pointing at it, or
focusing it, leaves only it and its projects lit. A click flies to the first, which is underlined.
Pointing at a project does the same the other way round. On a phone those tools come first, each
with links to its projects beside it. The connections are worked out in `kit.ts` and never written
by hand.

## Primitives

`src/components/ui`:

- `primitives.tsx`: `Button`, `ButtonLink`, `StarLink`, `StarButton`, `TextLink`, `InlineLink`,
  the `ButtonTone` enum and `flyTo`. A `StarLink` is a real `href` that flies instead of loading.
- `Mark.tsx`: the site's mark as inline SVG.
- `PictureViewer.tsx`: a native modal `dialog` for one project's pictures.
- `VideoPlayer.tsx`: the site's own controls over YouTube's IFrame API (`useYouTubePlayer`). The
  iframe gets no pointer events and the picture goes dark whenever it is not playing. Until
  it is started the cover, the word Play and the title are one button; pointed at, the cover comes up
  out of the dark.
