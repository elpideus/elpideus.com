/**
 * Italian: everything said about light, years and stars. The captions, the names in the
 * sky, "Your star", the ending and its credits.
 *
 * Every sentence with a year in it is put together when it is read, because the light
 * arriving next year left a year later. Numbers come in as numbers and are written here.
 *
 * Whoever is reading may be a woman or a man, so nothing here says "sei nato": the year is
 * "l’anno in cui nascevi tu".
 */

import { Language, numbersIn } from "@/lib/i18n/language";
import { StarId } from "@/lib/graph/types";

import { CreditChange, CreditRole, LicenceWord } from "../credits";
import type { EndingScript } from "../ending";
import type { OrbitalId } from "../orbitals";
import { YearKind, type PersonalNote } from "../starlight";

const number = numbersIn(Language.Italian);

const NUMBERS = ["zero", "un", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci"];

/** "un anno", "due anni", "14 anni". */
function yearSpan(years: number): string {
  if (years === 1) return "un anno";
  return `${NUMBERS[years] ?? years} anni`;
}

function noteOf(note: PersonalNote): string {
  switch (note.kind) {
    case "before-birth":
      return `${yearSpan(note.years)} prima che io nascessi`;
    case "born":
      return "l’anno in cui sono nato";
    case "first-code":
      return "l’anno in cui ho scritto la mia prima riga di PHP";
    case "after-first-code":
      return `${yearSpan(note.years)} dopo la mia prima riga di PHP`;
  }
}

/** "16,7 anni luce". One decimal is what the measurement is good for. */
const lightYears = (distance: number) => `${number(Number(distance.toFixed(1)))} anni luce`;

/** "l’anno in cui nascevi tu", "l’anno prima che nascessi tu", "tre anni dopo la tua nascita". */
function againstBirth(gap: number): string {
  if (gap === 0) return "l’anno in cui nascevi tu";
  const years = Math.abs(gap);
  const span = years === 1 ? "l’anno" : yearSpan(years);
  return gap < 0 ? `${span} prima che nascessi tu` : `${span} dopo la tua nascita`;
}

/**
 * Names of stars stand without an article in Italian ("Vega", "da Vega"), except the ones
 * that say they are a star: "la Stella Polare", "dalla Stella di Barnard".
 */
const isCalledStar = (star: string) => star.startsWith("Stella ");
/** At the start of a sentence: "Vega", "La Stella di Barnard". */
export const theStar = (star: string) => (isCalledStar(star) ? `La ${star}` : star);
/** Where light comes from: "da Vega", "dalla Stella Polare". */
const fromStar = (star: string) => (isCalledStar(star) ? `dalla ${star}` : `da ${star}`);

const ENDING: EndingScript = {
  oldLight: { rows: ["Stasera hai visto", "solo luce antica."] },
  // The last line answers this one: "prima che ci fossi io", and then "io conto di esserci".
  beforeBirth: { rows: ["Una parte è partita", "prima che ci fossi io."] },
  yearsAgo: { rows: ["Una parte è partita", "anni fa."] },
  beforeBooks: { rows: ["Una parte è partita", "prima che l’Europa", "stampasse libri."] },
  centuriesAgo: { rows: ["Una parte è partita", "secoli fa."] },
  newLight: { rows: ["E proprio adesso", "parte luce nuova."] },
  takesYears: { rows: ["Ci metterà anni", "ad arrivare qui."] },
  reachesOstuni: (year) => ({
    rows: ["La luce che lascia Vega stasera", `sarà a Ostuni nel ${year}.`],
    narrowRows: ["La luce che lascia", "Vega stasera sarà", `a Ostuni nel ${year}.`],
  }),
  lookingUp: {
    rows: ["Io conto di esserci,", "a guardare questo grande", "tappeto di stelle."],
    narrowRows: ["Io conto di esserci,", "a guardare questo", "grande tappeto", "di stelle."],
  },
};

/** What the stars of the map are called. */
const STARS: Readonly<Record<StarId, string>> = {
  [StarId.Sirius]: "Sirio",
  [StarId.Vega]: "Vega",
  [StarId.Polaris]: "Stella Polare",
  [StarId.Betelgeuse]: "Betelgeuse",
  [StarId.Rigel]: "Rigel",
  [StarId.Antares]: "Antares",
  [StarId.Aldebaran]: "Aldebaran",
  [StarId.Proxima]: "Proxima Centauri",
  [StarId.Canopus]: "Canopo",
  [StarId.Bellatrix]: "Bellatrix",
  [StarId.Saiph]: "Saiph",
  [StarId.Alnitak]: "Alnitak",
  [StarId.Alnilam]: "Alnilam",
  [StarId.Mintaka]: "Mintaka",
  [StarId.Deneb]: "Deneb",
  [StarId.Spica]: "Spica",
  [StarId.Arcturus]: "Arturo",
};

/** Lines about the bodies that go round the stars. */
const COMPANIONS: Readonly<Record<OrbitalId, { readonly name?: string; readonly tagline: string }>> = {
  "sirius-b": {
    name: "Sirio B",
    tagline: "Il Cucciolo: una nana bianca, un tempo la più luminosa della coppia.",
  },
  "vega-disc": {
    name: "Il disco di detriti di Vega",
    tagline: "Due cinture di polvere e frammenti avanzati dalla formazione dei pianeti, viste quasi di faccia.",
  },
  "polaris-ab": { tagline: "Una stella nana vicinissima, che solo Hubble è riuscito a distinguere, nel 2005." },
  "polaris-b": { tagline: "Una compagna abbastanza lontana da vedersi con un piccolo telescopio." },
  "betelgeuse-b": { tagline: "Una compagna poco luminosa, sepolta nell’atmosfera stessa della supergigante." },
  "rigel-b": { tagline: "Una stella blu e calda, sovrastata dal bagliore di Rigel, e nemmeno lei è sola." },
  "rigel-bb": { tagline: "L’altra metà di Rigel B: una coppia spettroscopica troppo stretta per separarla." },
  "antares-b": { tagline: "Una compagna blu e calda, nascosta nel bagliore della gigante rossa." },
  "aldebaran-b": {
    tagline: "Un gigante gassoso confermato, uno dei pochi pianeti trovati attorno a una stella gigante.",
  },
  "proxima-b": {
    tagline: "Un mondo roccioso nella zona abitabile di Proxima, l’esopianeta conosciuto più vicino al Sole.",
  },
  "proxima-c": { tagline: "Un mininettuno freddo, molto più lontano dalla stessa stella." },
  "proxima-d": { tagline: "Un pianeta più piccolo della Terra, vicinissimo alla stella, il minore dei tre." },
  "alnitak-b": { tagline: "Una gigante blu e calda, in orbita attorno alla stella più a est della cintura di Orione." },
  "mintaka-c": { tagline: "Uno dei membri di un sistema che, a guardarlo bene, conta almeno cinque stelle." },
  "spica-b": { tagline: "Così vicina a Spica A che le maree danno a tutte e due la forma di un uovo." },
};

/**
 * What the world was like when the light of the far stars set off, so that a year becomes
 * a place in time. Each line holds across the whole uncertainty of its star's distance,
 * which is why the oldest ones lean on wide gaps such as "before printed books" and never
 * on a single day. A translation has to be exactly as true.
 */
const WORLD_THEN: Partial<Record<StarId, string>> = {
  [StarId.Polaris]: "una generazione prima del primo telescopio",
  [StarId.Betelgeuse]: "prima che in Italia si vedesse un pomodoro",
  [StarId.Rigel]: "prima che l’Europa stampasse libri",
  [StarId.Antares]: "quando i più credevano che il Sole ci girasse attorno",
  [StarId.Aldebaran]: "più o meno quando i primi esseri umani andavano nello spazio",
  [StarId.Canopus]: "quando nessuno aveva ancora scattato una fotografia",
};

export const SKY = {
  stars: STARS,
  companions: COMPANIONS,

  light: {
    /**
     * The one line under every scene title:
     * "Questa luce è partita da Vega nel 2001, due anni prima che io nascessi."
     */
    exact: (star: StarId, year: number, note: PersonalNote | null): string =>
      note
        ? `Questa luce è partita ${fromStar(STARS[star])} nel ${year}, ${noteOf(note)}.`
        : `Questa luce è partita ${fromStar(STARS[star])} nel ${year}.`,
    around: (star: StarId, year: number): string => {
      const world = WORLD_THEN[star];
      return world
        ? `Questa luce è partita ${fromStar(STARS[star])} intorno al ${year}, ${world}.`
        : `Questa luce è partita ${fromStar(STARS[star])} intorno al ${year}.`;
    },
    ago: (star: StarId, years: number): string =>
      `Questa luce è partita ${fromStar(STARS[star])} circa ${number(years)} anni fa.`,

    /**
     * What stands around the figures in the corner: "Luce del 1480 circa". `light` is set
     * a little darker, and a phone has no room for it, so what is left has to stand on its
     * own there: "1480 circa", "2.000 anni fa". The spaces belong to the words.
     */
    readout: {
      [YearKind.Exact]: { light: "Luce del ", before: "", after: "" },
      [YearKind.Around]: { light: "Luce del ", before: "", after: " circa" },
      [YearKind.Ago]: { light: "Luce di ", before: "", after: " anni fa" },
    },

    /** "intorno al 2570", for a year on its own. */
    aroundYear: (year: number) => `intorno al ${year}`,
    /** "a 8,6 anni luce", for the map view and tooltips. */
    distance: (years: number, rough: boolean) => `a ${rough ? "circa " : ""}${number(years)} anni luce`,
  },

  yourStar: {
    /** What a screen reader calls the whole of it. */
    label: "La tua stella",
    /** The way Italians ask it, and the one way that does not guess who is reading. */
    question: "Di che anno sei?",
    /** What the figure is, for whoever cannot see the question above it. */
    figure: "Il tuo anno di nascita",
    hint: "Trascinalo, scorrilo o scrivilo.",
    /** The same where there is no wheel and typing begins with a tap. */
    touchHint: "Scorrilo, o toccalo per scriverlo.",
    find: "Trova la mia stella",
    send: "Mandala a qualcuno",
    sent: "Link copiato",
    /** When neither the share sheet nor the clipboard will have it. */
    unsent: "Per mandarla, copia l’indirizzo in cima alla finestra.",
    again: "Un altro anno",
    findYours: "Trova la tua",
    leave: "Esci",
    /**
     * Around the names of the other stars of the same year, which are links. The names come
     * after a colon, where none of them needs an article and one is as good as four.
     */
    others: { before: "Stesso anno, altra luce: ", between: ", ", last: " e ", after: "." },
    /** Around the link into the site. */
    portfolio: { before: "Questa pagina fa parte del ", link: "portfolio di Stefan", after: "." },

    /** Stars that have another name in this language, by the address of their page. */
    names: {
      "barnards-star": "Stella di Barnard",
      "luytens-star": "Stella di Luyten",
      "kapteyns-star": "Stella di Kapteyn",
      procyon: "Procione",
      pollux: "Polluce",
      regulus: "Regolo",
    } as Readonly<Record<string, string>>,
    /**
     * Constellations likewise, by their Latin name. They always follow "nella costellazione",
     * and some take an article and some do not, so each comes with its preposition.
     */
    constellations: {
      Andromeda: "di Andromeda",
      Antlia: "della Macchina Pneumatica",
      Aquarius: "dell’Acquario",
      Aquila: "dell’Aquila",
      Ara: "dell’Altare",
      Aries: "dell’Ariete",
      Auriga: "dell’Auriga",
      Boötes: "di Boote",
      Caelum: "del Bulino",
      Cancer: "del Cancro",
      "Canes Venatici": "dei Cani da Caccia",
      "Canis Major": "del Cane Maggiore",
      "Canis Minor": "del Cane Minore",
      Capricornus: "del Capricorno",
      Cassiopeia: "di Cassiopea",
      Centaurus: "del Centauro",
      Cepheus: "di Cefeo",
      Cetus: "della Balena",
      Circinus: "del Compasso",
      Columba: "della Colomba",
      "Coma Berenices": "della Chioma di Berenice",
      "Corona Australis": "della Corona Australe",
      "Corona Borealis": "della Corona Boreale",
      Corvus: "del Corvo",
      Crater: "del Cratere",
      Crux: "della Croce del Sud",
      Cygnus: "del Cigno",
      Delphinus: "del Delfino",
      Dorado: "del Dorado",
      Draco: "del Dragone",
      Eridanus: "dell’Eridano",
      Fornax: "della Fornace",
      Gemini: "dei Gemelli",
      Grus: "della Gru",
      Hercules: "di Ercole",
      Horologium: "dell’Orologio",
      Hydra: "dell’Idra",
      Hydrus: "dell’Idra Maschio",
      Indus: "dell’Indiano",
      Lacerta: "della Lucertola",
      Leo: "del Leone",
      "Leo Minor": "del Leone Minore",
      Lepus: "della Lepre",
      Libra: "della Bilancia",
      Lynx: "della Lince",
      Mensa: "della Mensa",
      Microscopium: "del Microscopio",
      Ophiuchus: "dell’Ofiuco",
      Orion: "di Orione",
      Pavo: "del Pavone",
      Pegasus: "di Pegaso",
      Perseus: "di Perseo",
      Phoenix: "della Fenice",
      Pictor: "del Pittore",
      Pisces: "dei Pesci",
      "Piscis Austrinus": "del Pesce Australe",
      Puppis: "della Poppa",
      Reticulum: "del Reticolo",
      Sagitta: "della Freccia",
      Sagittarius: "del Sagittario",
      Scorpius: "dello Scorpione",
      Sculptor: "dello Scultore",
      Serpens: "del Serpente",
      Sextans: "del Sestante",
      Taurus: "del Toro",
      Telescopium: "del Telescopio",
      Triangulum: "del Triangolo",
      "Triangulum Australe": "del Triangolo Australe",
      Tucana: "del Tucano",
      "Ursa Major": "dell’Orsa Maggiore",
      Vela: "delle Vele",
      Virgo: "della Vergine",
      Volans: "del Pesce Volante",
    } as Readonly<Record<string, string>>,

    lightYears,
    /** The one line that has to work without knowing who sent it, or why. */
    arrival: (star: string, distance: number, left: number) =>
      `${theStar(star)} è a ${lightYears(distance)} da qui. La luce che vedi stasera è partita nel ${left}.`,
    /** The sentence all of this is for. `gap` is how far that year is from the one they were born in. */
    yours: (star: string, left: number, gap: number) =>
      `La luce che ti arriva stasera è partita ${fromStar(star)} nel ${left}, ${againstBirth(gap)}.`,
    /**
     * The same for someone younger than any light in the list. Their year of it exists
     * too, it is only still somewhere between that star and here.
     */
    onItsWay: (star: string, arrives: number) =>
      `La luce partita ${fromStar(star)} l’anno in cui nascevi tu è ancora in viaggio. Sarà qui intorno al ${arrives}.`,
    /** Why the year is not exactly theirs, when it is not. */
    nearest: "Qui nessuna stella è esattamente alla tua distanza. Questa è quella che ci va più vicino.",
    farther: "Qui nessuna stella è più lontana di questa.",
    /** Whether the eye can find it, and where to look. */
    sight: (constellation: string, nakedEye: boolean, risesHere: boolean): string => {
      const place = `nella costellazione ${constellation}`;
      const never = "a Ostuni, dove vivo io, non sorge mai";
      if (nakedEye) {
        const seen = `In una notte buia e limpida la vedi senza telescopio, ${place}`;
        return risesHere ? `${seen}.` : `${seen}, anche se ${never}.`;
      }
      const faint = `È ${place}, ma è troppo debole per l’occhio nudo`;
      return risesHere ? `${faint}.` : `${faint}, e ${never}.`;
    },
    /** Tonight's light, going the other way in time. */
    arrives: (year: number) => `La luce che parte da lì stasera arriverà nel ${year}.`,
    /** What goes with the link. The star, and never the year it was found with. */
    share: (star: string, distance: number) =>
      `${theStar(star)} è a ${lightYears(distance)} da qui. Trova la stella la cui luce è partita nel tuo anno di nascita.`,
  },

  ending: {
    /** What a screen reader calls the whole of it. */
    label: "Il finale",
    /** The door to it, at the end of Contact. What it promises is what happens. */
    invitation: {
      title: "Guarda come finisce",
      line: "Un minuto all’indietro, davanti a ogni stella, e poi una domanda su di te.",
    },
    leave: "Esci",
    again: "Rivedilo",
    copyEmail: "Copia l’email",
    credits: "Titoli di coda",
    script: ENDING,
  },

  credits: {
    /** After the title of a piece, which is a link: "Absolution di Scott Buckley". */
    by: (author: string) => `di ${author}`,
    roles: {
      [CreditRole.Built]: "Progettato e realizzato da",
      [CreditRole.Music]: "Musica",
      [CreditRole.Ending]: "Il finale",
      [CreditRole.Quiet]: "Il silenzio dello spazio",
      [CreditRole.Flights]: "I voli",
      [CreditRole.Passing]: "Le stelle che passano",
      [CreditRole.Panels]: "Apertura e chiusura",
      [CreditRole.Clicks]: "I clic",
      [CreditRole.Instruments]: "Archi, campane e tamburi",
      [CreditRole.MilkyWay]: "La Via Lattea",
      [CreditRole.MapStars]: "Le stelle di quella mappa",
      [CreditRole.Typeface]: "Carattere",
    },
    changes: {
      [CreditChange.Edited]: "con modifiche",
      [CreditChange.StarsRemoved]: "senza le stelle e con i colori corretti per questa pagina",
    },
    licences: {
      [LicenceWord.PublicDomain]: "Pubblico dominio",
      [LicenceWord.GaiaTerms]: "Condizioni dell’archivio Gaia",
    },
  },
};
