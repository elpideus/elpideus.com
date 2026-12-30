---
title: Navigation and state
description: Input, flights, the map, the view and the addresses.
---

## The journey store

`src/lib/state/journey.ts` is a Zustand store holding intent only.

| Field | Meaning |
| --- | --- |
| `index` | Position in `JOURNEY`. Satellites keep their parent's index. |
| `focus` | The star the camera is looking at. May be a satellite. |
| `hovered`, `railHovered` | What is under the pointer. |
| `phase` | `TravelPhase.Settled` or `TravelPhase.Traveling`. |
| `direction` | `TravelDirection`: forward, backward or lateral. |
| `intent` | `TravelIntent`: scroll, keyboard, pointer or deep link. |
| `travelStart`, `travelEnd` | The times of the current flight. |
| `ready` | The scene can be shown. |

A flight lasts between 1800 and 2600 ms, longer for longer distances and shorter for a fast
gesture. A new gesture may interrupt it after 55 percent (`canOvertake`).

While the camera flies, the rig writes `flight` in `state/flight.ts`: progress, speed, turn, origin
and destination. The letterbox, the year, the scene track and the sound all read that one value.

## Scroll on the desktop

`src/lib/hooks/useNavigationInput.ts` handles wheel, keys and dragging.

A scene is read before it is left. The wheel first scrolls the scene's own text
(`data-scene-scroll`), even when the pointer is elsewhere. Only at the end of the text does the same
gesture travel.

- Wheel deltas accumulate into a charge. A scene with nothing to scroll is left at 130. A scene
  that was scrolled needs 260.
- A gesture is over after 160 ms of quiet or a change of direction. What it has pulled is kept
  for 900 ms at a star, so single slow notches of a mouse wheel add up. In flight nothing is kept.
- Momentum from the gesture that scrolled the text does not travel, and neither does a mouse wheel
  that is still turning. It takes a pause of 160 ms, or momentum that has faded out, before a pull
  counts.
- At both ends of the text the reader rests: nothing is a pull until 700 ms after the text last
  moved, measured by its scroll events. A turn of the wheel that began before that is not a pull
  either, however long it goes on. The reading keys wait for the same moment.
- The charge is also written to `pull.amount`, so the scene track starts filling under the hand.
- Scrolling past the last scene starts [the ending](/architecture/ending/).
- Shift, control or command with the wheel dollies the camera.
- `[data-modal]` swallows the wheel.

## Keys

| Key | Does |
| --- | --- |
| Up, down, page up, page down, space | Scroll the scene, then travel. |
| Left, right | Previous or next scene. |
| Home, End | First or last scene. |
| `M` | Open or close the map. |
| Escape | Leave the ending, else close the map, else go from a project to its parent. |

Keys do nothing until the opening is over. Typing `404BH` goes to the 404 scene
(`useCheatCode`).

## The view

`src/lib/state/view.ts` is a plain object: yaw, pitch, dolly, pointer and gesture. Dragging orbits
the star in view, clamped to 0.85 of a half turn of yaw and 0.42 of one of pitch. The rig eases it
back when a flight starts.

## The map

`src/lib/state/map.ts` holds only whether it is open. Choosing any other star closes it, and the rig
answers with one dive. `mapView.blend` tells the labels how far the camera has pulled back.

## Touch

On a phone or tablet the page really scrolls and the scroll position is the journey
(`src/components/mobile/useJourneyScroll.ts`). It reports into the same journey store, so jumps
made elsewhere move the page. See
[The handheld build](/architecture/handheld/).

## Addresses

Every star has a path in each language (`src/lib/seo/routes.ts`), and moving never navigates. `usePathRoute` writes
the path with `history.replaceState` when focus changes, and flies to the path named on a cold load
or a back press. Another language rewrites it in place too, so Back never leads through languages. See
[Discovery](/operations/discovery/).

Scrolling and the arrow keys leave no trail in the history. What was chosen with a click or a tap
does (`src/lib/hooks/useSteps.ts`, both builds):

- A star gets an entry, so Back returns to where it was chosen from.
- Going from one project to another keeps one entry, so Back always returns to the list. Leaving a
  project with Escape or the scroll takes that same step back, and does not add another.
- The open map is an entry, so Back puts it away.

The ending and Your star add their own entries.
