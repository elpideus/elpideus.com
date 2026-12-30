/** The passions scene: which chapters there are. Their text is in each language's `story.ts`. */

export enum PassionKind {
  Gaming = "gaming",
  Music = "music",
  Editing = "editing",
  Writing = "writing",
}

interface PassionFacts {
  readonly kind: PassionKind;
  /** The thing with a name of its own, set as large as it deserves. */
  readonly work?: string;
  readonly href?: string;
  readonly hrefLabel?: string;
}

export const PASSION_FACTS: readonly PassionFacts[] = [
  { kind: PassionKind.Gaming },
  {
    kind: PassionKind.Music,
    work: "Li Spizzicusi",
    href: "https://lispizzicusi.it",
    hrefLabel: "lispizzicusi.it",
  },
  { kind: PassionKind.Editing },
  { kind: PassionKind.Writing, work: "Spiriti dell’Oblio" },
];

export interface Passion extends PassionFacts {
  readonly title: string;
  readonly body: readonly string[];
  readonly notes: readonly string[];
}
