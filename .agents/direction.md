# Direction

What the site is meant to feel like, and the rules that follow from it. Read this before touching
anything a visitor can see or hear.

## Concept card

- **Idea.** Everything you see in a night sky is old light. This site is one night of looking up
  from Ostuni, cut like a film: nine real stars, nine scenes, and each star's light left in a real
  year.
- **Anchor.** Stefan writes code and cuts video, lives in Ostuni, and named his map after real
  stars. The dates are true: Vega is 25 light-years away, so its light left two years before he was
  born. Sirius is 8.6, so its light left a year after his first line of PHP. None of this could be
  moved to another person.
- **Metaphor.** A film you scrub. Stars are scenes, flights are cuts, the chrome is a player.
- **Signature.** The loader is a total eclipse built from the site's own mark (a ring). Progress is
  the corona travelling round the rim; at 100% the diamond ring holds and breathes until the visitor
  clicks, then it breaks, the disc slides off, and the light it was hiding is Sirius, already in its
  final place on screen. After that, every flight
  rolls the year in the corner back (or forward) to the year the next star's light left.
- **Emotion.** Quiet awe. Scale first, then a human voice.
- **Motion verb.** *Expose.* Things arrive the way light does: they brighten into place. They do not
  slide up, bounce, pop or type themselves out.
- **Screenshot.** A huge living star, half out of frame on the left, a wide thin title beside it,
  and one line: "This light left Vega in 2001, two years before I was born."

## The ending

The bar for the whole site is how people feel after a great film, anime or game ends: a few seconds
of silence, then they show it to someone. That is won in the last scene, so the last scene is built
first class, not left over.

- **The turn.** Everything until now was light arriving from the past. The ending reverses it: "The
  light leaving Vega tonight reaches Ostuni in 2052." True, computed, and different every night.
- **The door.** The last row of Contact, after everything an employer needs: the nine stars and the
  line between them, over "See how it ends". Pointing at it, or pulling on past it with a thumb, draws
  the line back to the first star. It shows what the ending does and gives none of it away.
- **The shape.** One more pull past Contact starts it. The words go dark. The camera lets go of
  Canopus and falls back, slowly, past every star the visitor has been to, in reverse, until all of
  them are one constellation under the Milky Way. The year stops counting back, crosses today and
  runs on into the future. The score, held back all along, finally opens up. One line at a time, set
  large, with silence around it. Then black, the name, credits (real ones: who made the music, where
  the sky comes from), and the way to get in touch.
- **Restraint earns it.** Nothing earlier may be as loud, as wide or as bright as this. If a scene
  competes with the ending, turn the scene down.
- **The music is settled**: "Absolution" by Scott Buckley (`public/audio/finale.m4a`), chosen by Stefan.
  Camera, words and the year are cut to it: 28.0 s the build starts, 33.2 s the lift, 35.7 s the opening
  chord and the widest frame, black by about 50 s, silence by 58.5 s, credits over the last of it.
- **It is a reward, never a gate.** Contact is complete without it, any key or scroll leaves it, it
  runs about a minute, and it can be replayed. Without sound it still works.

## A journey through space and time

Every move on this site is a move in both. Distance is time here: the farther the star, the older
its light. That is the thread a visitor should be able to retell to a friend afterwards.

- Travelling between stars always turns the year with it, on screen, and the year is never decoration:
  it belongs to the star being flown to.
- Every arrival says when, in one line: a year from Stefan's life for the near stars, what the world
  was like for the far ones (`lightCaption` in `src/lib/content/starlight.ts`). "This light left Rigel
  around 1180, before Europe had printed books."
- Older light may look and sound older: a slightly warmer, softer grade and a quieter, sparser score
  the farther back the scene is. Subtle enough to be felt and not named.
- It stays honest. Years are computed from published distances and rounded to what is known.

## Your star

The last beat hands the sky to the visitor. After the credits, one question: "When were you born?"
They pick a year and the camera turns to a real star whose light left that year and is arriving
tonight.

- **Data and logic exist**: `src/lib/content/yourStars.ts` (243 stars, from SIMBAD) and
  `src/lib/yourStar.ts` (`findYourStar`, `yearLightLeft`, `yearLightArrives`). Do not type years or
  distances by hand.
- **Never a star of this site.** No map star and no companion of one is in that list, and the names in
  it are kept out of the background sky. Keep all three lists disjoint.
- **What they get**: the star's name and constellation, "The light reaching you tonight left Altair in
  2010, the year you were born", whether it can be seen without a telescope, when light leaving it
  tonight will arrive, other stars of the same year if there are any, and a link to send.
- **The link is the star, not the birthday**: `/your-star/altair`. A birth year is personal, so it is
  never in the address, never stored and never sent anywhere. The friend who opens the link sees that
  star, then gets asked for their own year.
- **Its share card is a poster**: the star, its name, its distance in light-years. No year on the card,
  since cards are cached and the year moves on.
- **Honest edges**: about one year in twenty has no star at that exact distance and gets the closest,
  which is never more than a year off: say "the year before" or "the year after you were born". Born in the
  last few years: the closest star is still too far, say so kindly.
- Reachable directly at `/your-star`, from the map, and from two words after the caption of the first
  scene ("Find yours"). Never pushed in front of an employer's path.

## Who it is for

It is a flex, and it is a job application. The second one has a clock on it: an employer gives a
portfolio a few seconds. So, on both builds, always:

- **The opening scene answers everything.** Without scrolling or clicking: name, role, one plain
  sentence, where he is and that he works remotely, the names of his strongest projects as links,
  the CV and a way to get in touch.
- **Projects, CV and Contact never leave the screen.** They sit in the top right as words on desktop
  and one thumb away on a phone.
- **One click opens it, and nothing else is asked.** The loader reports real loading, then waits for a
  click, a tap or a key ("Enter with sound", with "Without sound" beside it). Stefan's decision: sound
  starts at the door or when the control is pressed, never on some later click that would startle
  someone. A click while it is still loading counts, and it can be opened after eight seconds whatever
  is missing. A link straight to a scene gets the short version, with the same door.
- **The languages stand under the door**, for whoever wants another one: three words, quieter than the
  way in. Nobody is asked, and nobody is moved because of the language of their browser.
- **The words are the interface.** Section names say what is inside ("Projects", "Contact"). The star
  names and the light years are the caption, never the navigation.
- **Phones are designed first class.** Most links get opened on one. Same type, same sky, same idea,
  composed for 390px and a thumb.

If an effect gets in the way of any of these, the effect goes.

## What it must stop looking like

These are the things that made the old build read as generated. None of them may come back.

- Purple or blue nebula noise. Cyan accents. Violet rims. Gradient glows.
- Glass cards, `backdrop-filter`, corner ticks, tether lines, scanlines, reticles, drag grips.
- Letterspaced uppercase mono micro labels. There is no mono at all.
- Eyebrow above every heading. `A / B` and `A · B · C` strings. `01 / 09` counters.
- Chips and pills for lists of words. Rows of icon circles.
- Space jargon as interface copy: waypoint, satellite, transmission, charting, dormant.
- Space Grotesk, Inter, JetBrains Mono, Instrument Serif, Fraunces.

## Palette

| Token | Value | Role |
| --- | --- | --- |
| `--color-void` | `#040404` | Ground. The unexposed frame, the letterbox, the eclipse disc. |
| `--color-ink` | `#f3f1ed` | Primary text. |
| `--color-muted` | `#aeaaa3` | Secondary text. Must stay above 4.5:1 on the ground and on the scrim. |
| `--color-line` | ink at 16% | Hairlines, used sparingly. |
| `--star` | set per star | The only accent. Follows the star in focus, on `<html>`. |

Colour comes from the sky and from the star in front of you, never from the interface. Warnings and
errors are written in words.

## Type

One family, Mona Sans, on its width and weight axes.

| Role | Setting |
| --- | --- |
| Scene title | width 125, weight 300, `clamp(3.25rem, 7.6vw, 8.5rem)`, leading 0.92, tracking -0.035em |
| Secondary heading | width 112, weight 400, 1.375rem to 2rem, leading 1.1, tracking -0.015em |
| Caption (the old light line, dates) | width 100, weight 400, 1.0625rem, muted |
| Body | width 100, weight 400, 1.0625rem, leading 1.55, max 62ch |
| Interface | width 100, weight 500, 0.875rem, sentence case, no tracking |

Numbers are tabular. Quotes and apostrophes are typographic. No em or en dashes in visible text.

## Composition

- **Desktop.** Twelve columns, 40px outer margin (24px under 1200px). In most scenes the star owns the
  left: its centre sits near 30% of the width and its disc is large enough to feel close. Content owns
  columns 7 to 12, directly on the sky over a soft horizontal scrim. No box. Two shots break that on
  purpose: Passions is mirrored, and Toolkit stands across the whole frame over Antares, which is a
  horizon there and not a ball. The words are always where the star is not (`lib/three/shots.ts`).
- **Frame.** Four corners, each carrying something true. Top left: mark and name. Top right:
  Projects, CV, Contact. Bottom left: the year the light left. Bottom right: sound. Between the bottom corners, the
  scene track: nine segments with real names, the current one filled, which fills during a flight.
- **Letterbox.** During a flight the bars close to 2.39:1 and the text goes dark. On arrival they
  open. Transform only.
- **Layouts differ per scene.** Opening title, letter, timeline, filmography, reel, credits,
  soundtrack, coming soon, end card. The toolkit is a credits roll, set in columns across the frame,
  where a tool says which projects it was used in. Projects are a filmography: title, years, one line,
  and the one being pointed at crosses its star like a planet, with a readable piece of it on its face.
- **Touch.** Its own composition for 390px, same type and same rules, not a squeezed desktop.

## Motion

- One easing family: `--ease-expose: cubic-bezier(0.16, 1, 0.3, 1)` for arrivals,
  `--ease-travel: cubic-bezier(0.7, 0, 0.18, 1)` for anything that crosses the screen.
- Exposure: opacity 0 to 1 with brightness easing from dark, 900ms, 60ms stagger by line, no
  translate over 8px. Leaving is faster than arriving (260ms).
- Flights take 1.8 to 2.6 seconds, accelerate and brake like a camera on a crane, bank slightly, and
  widen the lens a little at speed. Input is never blocked for longer than 55% of one.
- Primary targets answer by exposing (a fill of light travels from the pointer's side; a
  solid one gives its light away and keeps its outline). Utility
  links draw an underline.
- At rest the scene keeps breathing: granulation on the star, corona, slow camera drift.
- Everybody gets the same site. System settings about motion or contrast change nothing (Stefan's
  decision).

## Sound

Off until the visitor comes in with it. The control pulses under the name in the loader, where it is the
way in, and it is the same element that then travels to the corner and is a volume slider. The choice is
remembered: whoever left with the sound off gets "Enter" as the large word and "With sound" as the small
one. Turned on later from the corner, the music rises out of silence and nothing swells.

Licences: public domain or CC0 only, unless a CC BY piece is clearly better, in which case it is
credited in `public/audio/CREDITS.md`. The repository is public, so anything that forbids
redistribution as a file (YouTube rips, YouTube Audio Library, Pixabay, Mixkit, Sonniss) cannot be
used however good it sounds.

| Cue | Length | Character |
| --- | --- | --- |
| `score` | 2 to 4 min | Slow, warm, wide. Pads, strings or felt piano. No drums, no hook. Loops by crossfade. |
| `bed` | 30 to 60 s | Low room tone of space, under everything. Loops by crossfade. |
| `ignite` | 3 to 6 s | The eclipse breaking: a swell that opens. |
| `flight-1..3` | 1.8 to 2.8 s | Low, airy pass-by. Never a cartoon whoosh. |
| `pass-1..8` | 1.6 to 4.5 s | A star going by in the ending. Huge and slow at first, then quick and close together. |
| `arrive-1..3` | 2 to 4 s | Soft, deep, far away. Felt more than heard. |
| `hover` | under 150 ms | Small glass or wood touch, very quiet. |
| `press` | under 250 ms | A soft, dry click. |
| `open`, `close` | under 900 ms | For media going full screen and back. |

## What it borrows from games

EVE Online, Warframe, Star Citizen, Destiny, No Man's Sky, Elite. The feel and the behaviour, never the skins: no
neon panels, no hexagons, no fake telemetry.

- **The map (EVE's star map, Warframe's Star Chart).** Press `M`, or the map button in the scene
  track, and the camera pulls back until the whole constellation is one object in the sky, every
  scene labelled with its section name in the DOM. Pick one and dive. It is the site's sitemap and
  its most shareable frame, and it shows an employer everything at once.
- **Align, warp, brake (EVE).** A flight has three beats: the camera turns to face the next star,
  the sky stretches, then the star swells out of a point and fills its place. The scale does the
  work.
- **Weight (Star Citizen).** The camera has mass. It leans into a move, overshoots by a hair and
  settles. Going from the map down to one star is a single unbroken move, whole system to one body.
- **Depth in every layer (Warframe).** The pointer (or the tilt of the phone) shifts the sky, the
  field stars, the dust, the star and the text by different amounts, near things most. Damped, small
  (text never more than 10px), transform or uniform only.
- **Every touch has a sound (Warframe).** Hover, press, open, close, arrive. Moving along the scene
  track climbs a scale in the key of the score, so running a pointer across it plays something.
- **Calm, true readouts (EVE).** The only number that ticks is the year, and it is real.
- **Menus are places (Warframe's arsenal).** Choosing a project moves the camera to it. Nothing
  opens on top of a dimmed page except media.
- **Arrival titles (No Man's Sky, Destiny).** The scene title is set large, held alone for a beat,
  then the content exposes under it.

## Budgets

Phone (4x CPU, slow 4G): LCP under 2.5s, CLS under 0.05, ready to be opened by 2.6s when the
network allows. Desktop: 60fps on integrated graphics at 1x. JavaScript under 300KB gzipped on first load,
page under 3MB, audio only fetched after the click, except the one sound the click itself makes (`ignite`).
