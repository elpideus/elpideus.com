---
title: Roadmap
description: What is deliberately unfinished, and what must not be broken along the way.
---

## Planned

- **The journal.** A dark, custom, small CMS. Proxima Centauri is already on the map as a dormant
  star.

## Invariants

1. Scroll paging walks depth one only.
2. The canvas holds no readable text.
3. Live data degrades to fallbacks silently; only a visitor's own submission may fail loudly.
4. Content stays in `src/lib/content`, never inline in components.
5. Sound starts only when the visitor asks for it.
6. Enums describe anything with more than two states.
