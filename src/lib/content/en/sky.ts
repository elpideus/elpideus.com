/**
 * English: everything said about light, years and stars. The captions, the names in the
 * sky, "Your star", the ending and its credits.
 *
 * Every sentence with a year in it is put together when it is read, because the light
 * arriving next year left a year later. Numbers come in as numbers and are written here.
 */

import { Language, numbersIn } from "@/lib/i18n/language";
import { StarId } from "@/lib/graph/types";

import { CreditChange, CreditRole, LicenceWord } from "../credits";
import type { EndingScript } from "../ending";
import type { OrbitalId } from "../orbitals";
import { YearKind, type PersonalNote } from "../starlight";

const number = numbersIn(Language.English);

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "a year", "two years", "14 years". */
function yearSpan(years: number): string {
  if (years === 1) return "a year";
  return `${NUMBERS[years] ?? years} years`;
}

function noteOf(note: PersonalNote): string {
  switch (note.kind) {
    case "before-birth":
      return `${yearSpan(note.years)} before I was born`;
    case "born":
      return "the year I was born";
    case "first-code":
      return "the year I wrote my first line of PHP";
    case "after-first-code":
      return `${yearSpan(note.years)} after my first line of PHP`;
  }
}

/** "16.7 light-years". One decimal is what the measurement is good for. */
const lightYears = (distance: number) => `${number(Number(distance.toFixed(1)))} light-years`;

/** "the year you were born", "the year before you were born", "three years after you were born". */
function againstBirth(gap: number): string {
  if (gap === 0) return "the year you were born";
  const side = gap < 0 ? "before" : "after";
  const years = Math.abs(gap);
  if (years === 1) return `the year ${side} you were born`;
  return `${NUMBERS[years] ?? years} years ${side} you were born`;
}

const ENDING: EndingScript = {
  oldLight: { rows: ["Everything you saw", "tonight was old light."] },
  beforeBirth: { rows: ["Some of it left", "before I was born."] },
  yearsAgo: { rows: ["Some of it left", "years ago."] },
  beforeBooks: { rows: ["Some of it left", "before Europe had", "printed books."] },
  centuriesAgo: { rows: ["Some of it left", "centuries ago."] },
  newLight: { rows: ["And right now,", "new light is leaving."] },
  takesYears: { rows: ["It will take years", "to get here."] },
  reachesOstuni: (year) => ({
    rows: ["The light leaving Vega tonight", `reaches Ostuni in ${year}.`],
    narrowRows: ["The light leaving", "Vega tonight reaches", `Ostuni in ${year}.`],
  }),
  lookingUp: { rows: ["I plan to be looking up."], narrowRows: ["I plan to be", "looking up."] },
};

/** What the stars of the map are called. */
const STARS: Readonly<Record<StarId, string>> = {
  [StarId.Sirius]: "Sirius",
  [StarId.Vega]: "Vega",
  [StarId.Polaris]: "Polaris",
  [StarId.Betelgeuse]: "Betelgeuse",
  [StarId.Rigel]: "Rigel",
  [StarId.Antares]: "Antares",
  [StarId.Aldebaran]: "Aldebaran",
  [StarId.Proxima]: "Proxima Centauri",
  [StarId.Canopus]: "Canopus",
  [StarId.Bellatrix]: "Bellatrix",
  [StarId.Saiph]: "Saiph",
  [StarId.Alnitak]: "Alnitak",
  [StarId.Alnilam]: "Alnilam",
  [StarId.Mintaka]: "Mintaka",
  [StarId.Deneb]: "Deneb",
  [StarId.Spica]: "Spica",
  [StarId.Arcturus]: "Arcturus",
};

/** Lines about the bodies that go round the stars. */
const COMPANIONS: Readonly<Record<OrbitalId, { readonly name?: string; readonly tagline: string }>> = {
  "sirius-b": { tagline: "The Pup: a white dwarf companion, once the brighter of the pair." },
  "vega-disc": {
    name: "Vega’s debris disc",
    tagline: "Two belts of dust and rubble left over from planet formation, seen almost face on.",
  },
  "polaris-ab": { tagline: "A dwarf star tucked close in, only resolved by Hubble in 2005." },
  "polaris-b": { tagline: "A companion star wide enough to see in a small telescope." },
  "betelgeuse-b": { tagline: "A faint companion buried inside the supergiant’s own atmosphere." },
  "rigel-b": { tagline: "A hot blue star, dwarfed by Rigel’s glare and itself not alone." },
  "rigel-bb": { tagline: "The second half of Rigel B: a spectroscopic pair too tight to resolve." },
  "antares-b": { tagline: "A hot blue companion hidden in the red giant’s glare." },
  "aldebaran-b": {
    tagline: "A confirmed gas giant, one of the few planets found around a giant star.",
  },
  "proxima-b": {
    tagline: "A rocky world in Proxima’s habitable zone, the nearest known exoplanet to the Sun.",
  },
  "proxima-c": { tagline: "A cold mini-Neptune much further out from the same star." },
  "proxima-d": { tagline: "A sub-Earth skimming close in, the smallest of the three." },
  "alnitak-b": { tagline: "A hot blue giant orbiting the easternmost star of Orion’s belt." },
  "mintaka-c": { tagline: "One member of a system that resolves into at least five stars." },
  "spica-b": { tagline: "So close to Spica A that tides pull both stars into eggs." },
};

/**
 * What the world was like when the light of the far stars set off, so that a year becomes
 * a place in time. Each line holds across the whole uncertainty of its star's distance,
 * which is why the oldest ones lean on wide gaps such as "before printed books" and never
 * on a single day. A translation has to be exactly as true.
 */
const WORLD_THEN: Partial<Record<StarId, string>> = {
  [StarId.Polaris]: "a generation before the first telescope",
  [StarId.Betelgeuse]: "before Italy had seen a tomato",
  [StarId.Rigel]: "before Europe had printed books",
  [StarId.Antares]: "when most people thought the Sun went around us",
  [StarId.Aldebaran]: "about when the first people went to space",
  [StarId.Canopus]: "before anyone had taken a photograph",
};

export const SKY = {
  stars: STARS,
  companions: COMPANIONS,

  light: {
    /**
     * The one line under every scene title:
     * "This light left Vega in 2001, two years before I was born."
     */
    exact: (star: StarId, year: number, note: PersonalNote | null): string =>
      note
        ? `This light left ${STARS[star]} in ${year}, ${noteOf(note)}.`
        : `This light left ${STARS[star]} in ${year}.`,
    around: (star: StarId, year: number): string => {
      const world = WORLD_THEN[star];
      return world
        ? `This light left ${STARS[star]} around ${year}, ${world}.`
        : `This light left ${STARS[star]} around ${year}.`;
    },
    ago: (star: StarId, years: number): string =>
      `This light left ${STARS[star]} about ${number(years)} years ago.`,

    /**
     * What stands around the figures in the corner: "Light from around 1480". `light` is set
     * a little darker, and a phone has no room for it, so what is left has to stand on its
     * own there: "around 1480", "2,000 years ago". The spaces belong to the words.
     */
    readout: {
      [YearKind.Exact]: { light: "Light from ", before: "", after: "" },
      [YearKind.Around]: { light: "Light from ", before: "around ", after: "" },
      [YearKind.Ago]: { light: "Light from ", before: "", after: " years ago" },
    },

    /** "around 2570", for a year on its own. */
    aroundYear: (year: number) => `around ${year}`,
    /** "8.6 light-years away", for the map view and tooltips. */
    distance: (years: number, rough: boolean) =>
      `${rough ? "about " : ""}${number(years)} light-years away`,
  },

  yourStar: {
    /** What a screen reader calls the whole of it. */
    label: "Your star",
    question: "When were you born?",
    /** What the figure is, for whoever cannot see the question above it. */
    figure: "The year you were born",
    hint: "Drag it, scroll it or type it.",
    /** The same where there is no wheel and typing begins with a tap. */
    touchHint: "Slide it, or tap it to type.",
    find: "Find my star",
    send: "Send it to someone",
    sent: "Link copied",
    /** When neither the share sheet nor the clipboard will have it. */
    unsent: "Copy the address at the top of the window to send it.",
    again: "Another year",
    findYours: "Find yours",
    leave: "Leave",
    /** Around the names of the other stars of the same year, which are links. */
    others: { before: "Light from ", between: ", ", last: " and ", after: " set off that year too." },
    /** Around the link into the site. */
    portfolio: { before: "This is part of ", link: "Stefan’s portfolio", after: "." },

    /** Stars that have another name in this language, by the address of their page. */
    names: {} as Readonly<Record<string, string>>,
    /** Constellations likewise, by their Latin name. */
    constellations: {} as Readonly<Record<string, string>>,

    lightYears,
    /** The one line that has to work without knowing who sent it, or why. */
    arrival: (star: string, distance: number, left: number) =>
      `${star} is ${lightYears(distance)} away. The light you see tonight left it in ${left}.`,
    /** The sentence all of this is for. `gap` is how far that year is from the one they were born in. */
    yours: (star: string, left: number, gap: number) =>
      `The light reaching you tonight left ${star} in ${left}, ${againstBirth(gap)}.`,
    /**
     * The same for someone younger than any light in the list. Their year of it exists
     * too, it is only still somewhere between that star and here.
     */
    onItsWay: (star: string, arrives: number) =>
      `The light that left ${star} the year you were born is still on its way. It gets here around ${arrives}.`,
    /** Why the year is not exactly theirs, when it is not. */
    nearest: "No star here is at exactly your distance. This one is the closest.",
    farther: "No star here is further away than this one.",
    /** Whether the eye can find it, and where to look. */
    sight: (constellation: string, nakedEye: boolean, risesHere: boolean): string => {
      const place = `in the constellation ${constellation}`;
      const never = "it never rises over Ostuni, where I live";
      if (nakedEye) {
        const seen = `On a dark, clear night you can see it without a telescope, ${place}`;
        return risesHere ? `${seen}.` : `${seen}, though ${never}.`;
      }
      return risesHere
        ? `It is too faint for the eye alone, ${place}.`
        : `It is too faint for the eye alone, ${place}, and ${never}.`;
    },
    /** Tonight's light, going the other way in time. */
    arrives: (year: number) => `Light leaving it tonight arrives in ${year}.`,
    /** What goes with the link. The star, and never the year it was found with. */
    share: (star: string, distance: number) =>
      `${star} is ${lightYears(distance)} away. Find the star whose light left the year you were born.`,
  },

  ending: {
    /** What a screen reader calls the whole of it. */
    label: "The ending",
    /** The door to it, at the end of Contact. What it promises is what happens. */
    invitation: {
      title: "See how it ends",
      line: "One minute, back past every star, and then one question about you.",
    },
    leave: "Leave",
    again: "Watch again",
    copyEmail: "Copy email",
    credits: "Credits",
    script: ENDING,
  },

  credits: {
    /** After the title of a piece, which is a link: "Absolution by Scott Buckley". */
    by: (author: string) => `by ${author}`,
    roles: {
      [CreditRole.Built]: "Designed and built by",
      [CreditRole.Music]: "Music",
      [CreditRole.Ending]: "The ending",
      [CreditRole.Quiet]: "The quiet of space",
      [CreditRole.Flights]: "Flights",
      [CreditRole.Passing]: "Stars going by",
      [CreditRole.Panels]: "Opening and closing",
      [CreditRole.Clicks]: "Clicks",
      [CreditRole.Instruments]: "Strings, bells and drums",
      [CreditRole.MilkyWay]: "The Milky Way",
      [CreditRole.MapStars]: "The stars in that map",
      [CreditRole.Typeface]: "Typeface",
    },
    changes: {
      [CreditChange.Edited]: "edited",
      [CreditChange.StarsRemoved]: "stars removed and graded for this page",
    },
    licences: {
      [LicenceWord.PublicDomain]: "Public domain",
      [LicenceWord.GaiaTerms]: "Gaia archive terms",
    },
  },
};
