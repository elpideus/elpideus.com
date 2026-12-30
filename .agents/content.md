# Content map

All copy lives in `src/lib/content`. Never inline user facing prose in a component.

Facts are written once, in the modules directly in that folder: dates, links, pictures, stacks,
distances. Words are written once per language, in `en/`, `it/` and `ro/`, which have the same files:

| File | Contents |
| --- | --- |
| `interface.ts` | The frame, map, viewer, player, opening, sound control, 404 and its game. |
| `story.ts` | The first person: pitch, letter, timeline, toolkit, passions, channel, contact. |
| `projects.ts` | Per project: summary, body, standing, what each picture shows. |
| `sky.ts` | Captions, years, star names, companions, "Your star", the ending, credits. |
| `titles.ts` | Scene titles and window titles (search results: 60 characters with " - elpideus"). |
| `pages.ts` | Search descriptions (155 characters) and labels of the readable twin. Server only. |

The curriculum has its own words in `src/lib/cv/{en,it,ro}.ts`.

`copy.ts` joins facts and words. Components call `useCopy()`, server code `copyIn(language)`. The type
of a language is whatever English has, so change `en/` first and the compiler asks for the rest. Change
all three, always: a sentence that is only true in one of them is wrong on the other two sites.

After changing words, move `REVISED` in `src/lib/seo/revised.ts` to today, and run
`node scripts/seo.mjs` against a production build.

The graph in `src/lib/graph/nodes.ts` connects content to the map: a satellite star's `ref` is a
project slug, and `panel` selects the section component.

Media lives in `public/media/<project-slug>/` with lowercase dash separated names. A picture's `crop`
is the round piece that crosses in front of the star in the list: one readable thing, away from its edge.
Phones show a wide part of each picture instead of the whole (`src/components/mobile/legible.ts`).

The decisions told in Orither, Greenlit and Demido Studio come from those repositories: Orither's
`docs/architecture.md` (an answer never guesses, nothing captures for nobody), Greenlit's
`compositions/render.ts`, Demido's `docs/research/13-chat-loop-and-small-models.md`. If one of them
changes there, change it here.

Which projects a tool in the toolkit belongs to is read from each project's `stack` (`kit.ts`). Never
write a connection by hand. A different spelling of the same tool goes into `ALIASES`.

## Facts that must stay correct

- Born 9 February 2003; age is computed, never written down.
- Based in Ostuni, Puglia, Italy. Remote by default.
- Coding since 2017; the trajectory runs PHP, Python, C#, Java, JavaScript, React and Next.js,
  then agentic engineering in 2026.
- Channel opened 24 March 2021, active again since September 2024, over 1.4K subscribers and more
  than one million views. Those numbers are fallbacks; live values come from the API.
- Everything on the site is self taught unless stated otherwise.
