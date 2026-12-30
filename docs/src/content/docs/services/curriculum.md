---
title: Curriculum PDF
description: How the CV is generated, and the rules that keep it machine readable.
---

The curriculum is a PDF at `/stefan-narcis-cucoranu-cv.pdf`, and under `/it` and `/ro` in those
languages. It is made with `@react-pdf/renderer` from the words in the repository, so the document can
never drift from them. The old address, `/api/cv`, leads to it.

## Files

| File | Role |
| --- | --- |
| `src/lib/cv/en.ts`, `it.ts`, `ro.ts` | The wording: profile, experience, projects, skills, education, other. |
| `src/lib/cv/types.ts` | Its shape. |
| `src/lib/cv/document.tsx` | Typography and layout only. |
| `src/lib/cv/render.ts` | Turns a language into a file. |
| `src/app/[build]/[language]/stefan-narcis-cucoranu-cv.pdf/route.ts` | Serves it. |

## Rules that keep it ATS readable

Applicant tracking systems parse this file far more often than humans read it, so the layout is
deliberately conservative:

- Real text, never outlined or rasterised.
- Standard PDF core fonts (Helvetica), so nothing depends on embedded font parsing. They have no ă, ș
  or ț, so the Romanian one carries a font of the same measurements (`src/lib/cv/font`).
- A single reading column. Nothing important is split across two columns.
- No images, icons or decorative glyphs; hyphens rather than bullet characters.
- Section headings are plain uppercase words, not graphics. Their letter spacing stays under a tenth of
  the size: with more, a parser reads "E D U C AT I O N". Check with `pdftotext`.
- Metadata (title, author, subject, keywords) is filled in.

## Caching

The files are made when the site is built and again once a day, because each says when it was made.
