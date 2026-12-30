---
title: Adding a project
description: A project is a record plus a satellite star.
---

## 1. Add the record

Add its slug to `ProjectSlug` and its facts to `PROJECT_FACTS` in `src/lib/content/projects.ts`:

```ts
{
  slug: "example",
  name: "Example",
  kind: ProjectKind.Application,
  from: "2026-05",
  status: ProjectStatus.Active,
  stack: ["TypeScript", "Next.js"],
  links: [{ kind: ProjectLinkKind.Repository, href: "https://github.com/..." }],
  media: [{ src: "/media/example/cover.png", width: 1600, height: 900 }],
}
```

Then say what it is in every language's `projects.ts`. The compiler asks for each of them:

```ts
example: {
  period: "May 2026 to now",
  summary: "One sentence, shown in the filmography.",
  brief: "The same, short enough for the first scene.",
  body: ["What was in the way.", "What it does about it.", "A decision, and why.", "What else is worth knowing."],
  standing: "How far along it is, in plain words",
  madeWith: "The stack as a sentence.",
  pictures: ["What the first picture shows"],
},
```

`pictures` has one line per entry of `media`, in the same order. The page also needs a title
(`PROJECT_TITLES` in `titles.ts`) and a description (`pages.ts`) in each language.

`body` starts with the reason the project exists, in the words of whoever has the problem, and only
then says what it does. For a project that carries weight, one paragraph is a decision and its
reason, or something that was tried and what came of it. It has to be written down in the repository
already (its architecture notes, its research, its code): nothing here is made up to sound good, and a
number is only used with what was measured and how much of it. Everything in `body`, `stack` and
`standing` has to be true of the public repository today: the toolkit scene uses `stack` to say where a
tool was used.

`client` is optional. `LEADING_SLUGS` in the same file is what the first scene shows.

## 2. Add the satellite star

Follow [Adding a star](/content/adding-a-star/) with `depth: StarDepth.Satellite`,
`parent: StarId.Betelgeuse`, `panel: PanelKind.Project` and `ref` set to the slug. The `ref` is
what connects the star to its record. Branch links are derived, and no new section body is needed.

## 3. Add the pictures

Put them in `public/media/<slug>/` with lowercase, dash separated names, and give their real width
and height. A square one is treated as a logo.

One of them crosses in front of Betelgeuse while the title is pointed at: the first with a `crop`,
or the first of all. The crop is round. `x` and `y` are its middle and `width` its width, all as
shares of the picture. Choose one thing that can be read at about 380 pixels across, and keep it
away from the edge of the circle, which is dark.

A phone shows a part of every picture that is too detailed for it, and the whole on a tap. Where the
`crop` does not suit a wide frame, or there is none, add a part to `src/components/mobile/legible.ts`.
Leave covers and logos out. Mark a picture `wide` when the phone's list should show that one instead of
the one with the `crop`.

A project with no public link, such as work under an NDA, says so in its `standing`.
