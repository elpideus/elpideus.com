/**
 * Who made the things on this site that Stefan did not.
 *
 * Two pieces of music are under CC BY 4.0, so naming them wherever they play is
 * a condition of using them, not a courtesy. The rest is in the public domain and
 * is thanked anyway. `public/audio/CREDITS.md` holds the full trail, file by file.
 */

export enum CreditKind {
  /** Must be shown: the licence requires it. */
  Required = "required",
  /** Public domain. Shown because it is deserved. */
  Thanks = "thanks",
}

/** What something is on this site. Each language has its own word for it. */
export enum CreditRole {
  Built = "built",
  Music = "music",
  Ending = "ending",
  Quiet = "quiet",
  Flights = "flights",
  Passing = "passing",
  Panels = "panels",
  Clicks = "clicks",
  Instruments = "instruments",
  MilkyWay = "milky-way",
  MapStars = "map-stars",
  Typeface = "typeface",
}

export enum CreditChange {
  Edited = "edited",
  StarsRemoved = "stars-removed",
}

/** Licences whose names are ordinary words, and so are translated. The rest are names. */
export enum LicenceWord {
  PublicDomain = "public-domain",
  GaiaTerms = "gaia-terms",
}

export interface Licence {
  readonly name: string | LicenceWord;
  readonly href: string;
}

export interface Credit {
  readonly kind: CreditKind;
  /** What it is on this site. */
  readonly role: CreditRole;
  readonly title: string;
  readonly author: string;
  readonly authorHref?: string;
  readonly href: string;
  readonly licence: Licence;
  /** How it differs from the original. CC BY asks for this to be said. */
  readonly change?: CreditChange;
}

const CC_BY: Licence = {
  name: "CC BY 4.0",
  href: "https://creativecommons.org/licenses/by/4.0/",
};
const CC0: Licence = {
  name: "CC0 1.0",
  href: "https://creativecommons.org/publicdomain/zero/1.0/",
};
const PUBLIC_DOMAIN: Licence = {
  name: LicenceWord.PublicDomain,
  href: "https://www.nasa.gov/nasa-brand-center/images-and-media/",
};

const freesound = (user: string, id: number) =>
  `https://freesound.org/people/${encodeURIComponent(user)}/sounds/${id}/`;

export const CREDITS: readonly Credit[] = [
  {
    kind: CreditKind.Required,
    role: CreditRole.Music,
    title: "Adrift Among Infinite Stars",
    author: "Scott Buckley",
    authorHref: "https://www.scottbuckley.com.au",
    href: "https://www.scottbuckley.com.au/library/adrift-among-infinite-stars/",
    licence: CC_BY,
    change: CreditChange.Edited,
  },
  {
    kind: CreditKind.Required,
    role: CreditRole.Ending,
    title: "Absolution",
    author: "Scott Buckley",
    authorHref: "https://www.scottbuckley.com.au",
    href: "https://www.scottbuckley.com.au/library/absolution/",
    licence: CC_BY,
    change: CreditChange.Edited,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Quiet,
    title: "Space Ambience",
    author: "Sonicfreak",
    href: freesound("Sonicfreak", 174450),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Quiet,
    title: "bass drone subsonic ethereal space tar heater",
    author: "kyles",
    href: freesound("kyles", 453758),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Flights,
    title: "Little Whoosh 2",
    author: "ch_ase",
    href: freesound("ch_ase", 423799),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Flights,
    title: "Gust of wind",
    author: "Tony B kksm",
    href: freesound("Tony B kksm", 80937),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Flights,
    title: "Wind 6",
    author: "ZIP.Creates",
    href: freesound("ZIP.Creates", 726317),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "Planetary Flyby faster",
    author: "mattpavone",
    href: freesound("mattpavone", 76175),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "Whoosh",
    author: "crackles04",
    href: freesound("crackles04", 369698),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "ESE - WHOOSH - EPIC - Steel Cape",
    author: "EpicSoundEffects",
    href: freesound("EpicSoundEffects", 475894),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "Whoosh Passby Spaceship SciFi Long Stereo",
    author: "Nox_Sound",
    href: freesound("Nox_Sound", 623014),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "CP Subby Whoosh",
    author: "stewdio2003",
    href: freesound("stewdio2003", 238375),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "Deep Whoosh Speed Ramp",
    author: "oMzig",
    href: freesound("oMzig", 789075),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Passing,
    title: "Noisy air whoosh with little reverb and sub note",
    author: "pryanic",
    href: freesound("pryanic", 776651),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Panels,
    title: "Swishes 9, hill curve, stronger",
    author: "videofueralle",
    href: freesound("videofueralle", 614169),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Clicks,
    title: "Click 1",
    author: "JonnyRuss01",
    href: freesound("JonnyRuss01", 478197),
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Instruments,
    title: "Versilian Community Sample Library",
    author: "Versilian Studios",
    href: "https://github.com/sgossner/VCSL",
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.Instruments,
    title: "VSCO 2 Community Edition",
    author: "Versilian Studios",
    href: "https://github.com/sgossner/VSCO-2-CE",
    licence: CC0,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.MilkyWay,
    title: "Deep Star Maps 2020",
    author: "NASA/Goddard Space Flight Center Scientific Visualization Studio",
    href: "https://svs.gsfc.nasa.gov/4851",
    licence: PUBLIC_DOMAIN,
    change: CreditChange.StarsRemoved,
  },
  {
    kind: CreditKind.Thanks,
    role: CreditRole.MapStars,
    title: "Gaia DR2",
    author: "ESA/Gaia/DPAC",
    href: "https://www.cosmos.esa.int/gaia",
    licence: {
      name: LicenceWord.GaiaTerms,
      href: "https://www.cosmos.esa.int/web/gaia-users/license",
    },
  },
];

/** The typeface, credited in the ending only. */
export const TYPEFACE = {
  title: "Mona Sans",
  author: "GitHub",
  href: "https://github.com/github/mona-sans",
  licence: { name: "SIL Open Font License 1.1", href: "https://openfontlicense.org" },
} as const;

/** One credit as it is shown. */
export interface CreditEntry {
  readonly author: string;
  readonly authorHref?: string;
  readonly title?: string;
  readonly href?: string;
  readonly licence?: { readonly name: string; readonly href: string };
  readonly changes?: string;
}

/** One line of the credits: what was done, and by whom. */
export interface CreditRow {
  readonly role: string;
  readonly entries: readonly CreditEntry[];
}
