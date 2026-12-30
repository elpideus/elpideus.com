---
title: Sound
description: The control, the mixing desk, the director and the licences.
---

The site is silent until the visitor asks for sound, at [the opening](/architecture/opening/) or
with the control in the corner. Nothing is fetched or created before that, except the one short
file the click itself plays.

## Files

| File | Job |
| --- | --- |
| `src/components/sound/SoundControl.tsx` | The way in, then a volume slider with a meter. |
| `src/components/sound/useMeter.ts`, `usePlace.ts` | Bars, and the travel to the corner. |
| `src/lib/audio/store.ts` | On or off, and the volume, remembered between visits. |
| `src/lib/audio/controls.ts` | `turnSoundOn`, `turnSoundOff`, `igniteAt`. |
| `src/lib/audio/director.ts` | Listens to the site and decides what is heard. |
| `src/lib/audio/engine.ts` | The mixing desk, on Web Audio. |
| `src/lib/audio/stream.ts` | Long music through media elements, looped by crossfade. |
| `src/lib/audio/sampler.ts` | Short sounds, decoded once. |
| `src/lib/audio/cues.ts` | Every sound as data: files and levels. |
| `src/lib/audio/passes.ts` | When and how loud each star of the ending goes by. |
| `src/lib/audio/sfx.ts`, `media.ts` | Playing a cue, and ducking for videos. |
| `src/lib/audio/meter.ts`, `loudness.ts` | Levels for the bars, and slider to gain. |

## Components do not call for sounds

`director.ts` watches the stores. Flights pass by and arrive, the map opens and closes, the ending
takes over the music, a hidden tab goes quiet. Every link and button answers to hover and press
without knowing. An element opts out with `data-sound="off"`, and `data-sound-step` gives it a note
of the scale, which is how the scene track plays one.

Older light is heard through a lower low pass filter and a little quieter. At speed the filter
opens.

Videos call `duckFor` so the music steps back while they speak.

## Status

`SoundStatus` is `Off`, `Waiting` (on last time, needs the click), `On` or `Unavailable`. The
default volume is 70.

## The ending's music

The finale is fetched one scene before the last one. The picture is the clock: the director steers
the track when it drifts, and restarts it from the right place after a jump of half a second.

## The stars going by

As the ending falls past a star, that star is heard: `pass-1` to `pass-8`, one take for each in the
order of `FINALE_PASSES`. The first are long and low, the last short and close together, and they get
louder towards the opening chord without reaching it.

`FINALE_PASSES` says when the camera is beside a star. The star sweeps into the frame a little later,
0.15 seconds for the fast ones and 0.75 for the slow, and `passes.ts` puts the loudest moment there.
Change the camera's path or those times and check both again. The side it is heard from is `side` on
the star's anchor, so it is right on both builds without being written down anywhere.

They are fetched with the finale. Leaving fades them out, sound that is turned on half way joins at
the next star that is at least a second off.

## Licences

The files are in `public/audio`, and `public/audio/CREDITS.md` records the source, licence and edits
of each one. The two pieces by Scott Buckley are CC BY 4.0 and must be credited wherever they play.
The others are CC0.

`src/lib/content/credits.ts` is the list the site shows: `CreditKind.Required` entries appear under
the Contact form, and all of them in the ending's credits. Add any new sound to both files. The
repository is public, so anything that forbids redistribution as a file cannot be used.
