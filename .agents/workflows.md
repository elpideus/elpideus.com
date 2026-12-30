# Workflows

## Commands

```bash
npm run dev          # site at http://localhost:3000
npm run build        # production build
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run docs:dev     # Starlight docs
npm run docs:build   # docs production build
node scripts/previews.mjs   # search and share pictures, from a running site
node scripts/seo.mjs        # reads the site like a search engine, from a production build
```

`previews.mjs` needs `playwright-core` and a Chromium with a GPU, and writes `public/previews`.

## Browser testing

Use the `agent-browser` CLI. Do not use chrome-devtools or Playwright directly.

```bash
agent-browser open http://localhost:3000
agent-browser screenshot shot.png
agent-browser snapshot                 # accessibility tree
agent-browser console --level error
agent-browser press Escape             # pass the opening without sound
agent-browser press ArrowRight         # next scene
agent-browser press ArrowLeft          # previous scene
```

The site opens on the eclipse and waits. Wait for `.opening[data-ready="true"]` before pressing a
key. A wheel reads the scene before it travels, so use the arrows to move.

Test only when a change is genuinely visual or interactive. Typecheck and build cover the rest.

## Navigating the codebase

A knowledge graph of `src/` already exists in `graphify-out/` (gitignored). It may be stale:
it was built before the site was rebuilt. It comes with `GRAPH_REPORT.md` and `graph.html`.

```bash
graphify query "how does scrolling reach the camera?"   # answer from the existing graph
/graphify src --update                                  # re-extract only changed files
```

Query the graph before grepping. Rebuild it after a structural change, not after every edit.

## Before finishing a change

1. `npm run typecheck`
2. `npm run build`
3. If the change is visual, one screenshot at 1440x900 and one console check.
4. Update `docs/` when behaviour or structure changed, not only when asked.
