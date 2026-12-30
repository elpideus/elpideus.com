---
title: The opening
description: The eclipse that reports real loading, waits for a click and lets the site in.
---

The first screen is the name and a total eclipse built from the site's mark. The light going round
the rim is the real loading progress. When everything is in, nothing happens until the visitor says
so.

## Files

| File | Job |
| --- | --- |
| `src/components/opening/Opening.tsx` | The picture only: HTML and CSS, in the first paint. |
| `src/components/opening/conductor.ts` | Decides when. |
| `src/components/opening/eclipse.ts` | Moves the photographs, with transforms and opacity. |
| `src/components/opening/course.ts` | The path of the light round the rim, as keyframes. |
| `src/components/opening/gate.ts` | Reads clicks and keys and holds everything off the map. |
| `src/components/opening/enter.ts` | Comes in, with or without sound. |
| `src/components/opening/OpeningLanguages.tsx` | The languages, under the way in. |
| `src/lib/state/opening.ts` | Phase and loading progress. |
| `src/styles/opening.css` | Its looks, and the page without script. |
| `src/styles/hand-lengths.css` | Where the name and the eclipse stand on a phone or tablet. |

The photographs are in `public/eclipse`.

On an upright phone or tablet the name stands inside the corona. `.opening-hole` takes the light
down behind it, as a wedge that starts at the rim and has no edge of its own. It is in the first paint
and it fades with the corona when the eclipse breaks.

## Loading

Three parts report in through `reportLoad`: the sky map (half the total), the shaders (0.35) and
the typeface (0.15). The ring only ever shows what has truly loaded.

## Phases

`OpeningPhase` goes from `Loading` to `Breaking` to `Open`. The element carries
`data-ready="true"` once the ring has closed and the site is waiting. Scripts should wait for
`.opening[data-ready="true"]` and then press a key.

## The way in

| Input | Result |
| --- | --- |
| Click or tap | Enter, with sound unless it was off last time. |
| Enter, space, arrows, page keys, any character | The same. |
| Escape | Enter silently. |
| Wheel or swipe | A stir in the light. It cannot open the site. |

Sound starts only here or from the sound control. Browsers do not let a page play before a click,
and no later click should surprise anyone.

A click while loading counts: the site opens as soon as it can.

## The languages

English, Italian and Romanian stand under the way in, small and quiet, with a line in the colour of the
star under the one being spoken. Choosing changes every word on the spot, the address included, while the
eclipse goes on loading. They are ordinary links, so they also work in a new tab and before the script
has arrived. They leave together with the words of the way in, and the map has them afterwards. See
[Languages](/content/languages/).

## Timing

- A first visit holds the eclipse for at least 1.45 seconds.
- After 7.4 seconds the ring closes with whatever has loaded. `useCosmos` also counts everything as
  loaded after 9 seconds.
- A link straight to a scene, or a second visit in the same tab, gets the short break.

Keys and wheel are captured while the gate is closed, so an impatient scroll cannot move the map
underneath. Links, the languages and the sound control keep working.

## Without script

`SiteRoot` shows the readable twin of the star inside a `noscript` style, and the eclipse offers a
"read it as plain text" link to `#text` when the wait is far too long.
