/**
 * Romanian: everything said about light, years and stars. The captions, the names in the
 * sky, "Your star", the ending and its credits.
 *
 * Every sentence with a year in it is put together when it is read, because the light
 * arriving next year left a year later. Numbers come in as numbers and are written here.
 *
 * Light leaves "de pe" a star, and that asks nothing of the name: "de pe Vega", "de pe
 * Steaua Polară". So there is one table of names, and no second one for sentences.
 */

import { Language, numbersIn } from "@/lib/i18n/language";
import { StarId } from "@/lib/graph/types";

import { CreditChange, CreditRole, LicenceWord } from "../credits";
import type { EndingScript } from "../ending";
import type { OrbitalId } from "../orbitals";
import { YearKind, type PersonalNote } from "../starlight";

import { counted } from "./numerals";

const number = numbersIn(Language.Romanian);

const NUMBERS = ["zero", "un", "doi", "trei", "patru", "cinci", "șase", "șapte", "opt", "nouă", "zece"];

/** "un an", "doi ani", "14 ani", "20 de ani". */
function yearSpan(years: number): string {
  if (years === 1) return "un an";
  return counted(years, "ani", NUMBERS[years]);
}

function noteOf(note: PersonalNote): string {
  switch (note.kind) {
    case "before-birth":
      return `cu ${yearSpan(note.years)} înainte să mă nasc`;
    case "born":
      return "anul în care m-am născut";
    case "first-code":
      return "anul în care am scris prima mea linie de PHP";
    case "after-first-code":
      return `la ${yearSpan(note.years)} după prima mea linie de PHP`;
  }
}

/** "8,6 ani-lumină", "25 de ani-lumină", for a number that is already as round as it should be. */
const inLightYears = (years: number) => counted(years, "ani-lumină", number(years));

/** "16,7 ani-lumină". One decimal is what the measurement is good for. */
const lightYears = (distance: number) => inLightYears(Number(distance.toFixed(1)));

/** "anul în care te-ai născut", "cu un an înainte să te naști", "la trei ani după ce te-ai născut". */
function againstBirth(gap: number): string {
  if (gap === 0) return "anul în care te-ai născut";
  const span = yearSpan(Math.abs(gap));
  return gap < 0 ? `cu ${span} înainte să te naști` : `la ${span} după ce te-ai născut`;
}

const ENDING: EndingScript = {
  oldLight: { rows: ["Tot ce ai văzut", "în seara asta", "era lumină veche."] },
  beforeBirth: { rows: ["O parte a plecat", "înainte să mă nasc."] },
  yearsAgo: { rows: ["O parte a plecat", "acum ani de zile."] },
  beforeBooks: { rows: ["O parte a plecat", "înainte ca Europa", "să tipărească cărți."] },
  centuriesAgo: { rows: ["O parte a plecat", "acum sute de ani."] },
  newLight: { rows: ["Și chiar acum", "pleacă lumină nouă."] },
  takesYears: { rows: ["O să-i ia ani", "până ajunge aici."] },
  reachesOstuni: (year) => ({
    rows: ["Lumina care pleacă în seara asta", `de pe Vega ajunge la Ostuni în ${year}.`],
    narrowRows: ["Lumina care pleacă", "în seara asta de pe Vega", `ajunge la Ostuni în ${year}.`],
  }),
  lookingUp: {
    rows: ["Eu am de gând să fiu aici,", "privind marea asta de stele."],
    narrowRows: ["Eu am de gând", "să fiu aici, privind", "marea asta de stele."],
  },
};

/** What the stars of the map are called. */
const STARS: Readonly<Record<StarId, string>> = {
  [StarId.Sirius]: "Sirius",
  [StarId.Vega]: "Vega",
  [StarId.Polaris]: "Steaua Polară",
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
  "sirius-b": { tagline: "Cățelușul: o pitică albă, cândva cea mai strălucitoare din pereche." },
  "vega-disc": {
    name: "Discul de praf al lui Vega",
    tagline: "Două centuri de praf și sfărâmături rămase de la formarea planetelor, văzute aproape din față.",
  },
  "polaris-ab": { tagline: "O stea pitică foarte apropiată, pe care doar Hubble a putut-o distinge, în 2005." },
  "polaris-b": { tagline: "O stea însoțitoare destul de depărtată ca să se vadă cu un telescop mic." },
  "betelgeuse-b": { tagline: "O însoțitoare slabă, îngropată chiar în atmosfera supergigantei." },
  "rigel-b": { tagline: "O stea albastră și fierbinte, copleșită de strălucirea lui Rigel, și nici ea nu e singură." },
  "rigel-bb": { tagline: "A doua jumătate din Rigel B: o pereche spectroscopică prea strânsă ca să fie despărțită." },
  "antares-b": { tagline: "O însoțitoare albastră și fierbinte, ascunsă în strălucirea gigantei roșii." },
  "aldebaran-b": {
    tagline: "O gigantă gazoasă confirmată, una dintre puținele planete găsite în jurul unei stele gigante.",
  },
  "proxima-b": {
    tagline: "O lume stâncoasă în zona locuibilă a lui Proxima, cea mai apropiată exoplanetă cunoscută de Soare.",
  },
  "proxima-c": { tagline: "Un mini-Neptun rece, mult mai departe de aceeași stea." },
  "proxima-d": { tagline: "O planetă mai mică decât Pământul, foarte aproape de stea, cea mai mică dintre cele trei." },
  "alnitak-b": { tagline: "O gigantă albastră și fierbinte, pe orbită în jurul celei mai estice stele din centura lui Orion." },
  "mintaka-c": { tagline: "Un membru al unui sistem care, privit atent, are cel puțin cinci stele." },
  "spica-b": { tagline: "Atât de aproape de Spica A, încât mareele le dau amândurora formă de ou." },
};

/**
 * What the world was like when the light of the far stars set off, so that a year becomes
 * a place in time. Each line holds across the whole uncertainty of its star's distance,
 * which is why the oldest ones lean on wide gaps such as "before printed books" and never
 * on a single day. A translation has to be exactly as true.
 */
const WORLD_THEN: Partial<Record<StarId, string>> = {
  [StarId.Polaris]: "cu o generație înainte de primul telescop",
  [StarId.Betelgeuse]: "pe când Italia nu văzuse încă nicio roșie",
  [StarId.Rigel]: "înainte ca Europa să tipărească cărți",
  [StarId.Antares]: "pe când cei mai mulți credeau că Soarele se învârte în jurul nostru",
  [StarId.Aldebaran]: "cam pe când ajungeau primii oameni în spațiu",
  [StarId.Canopus]: "pe când nimeni nu făcuse încă o fotografie",
};

export const SKY = {
  stars: STARS,
  companions: COMPANIONS,

  light: {
    /**
     * The one line under every scene title:
     * "Lumina aceasta a plecat de pe Vega în 2001, cu doi ani înainte să mă nasc."
     */
    exact: (star: StarId, year: number, note: PersonalNote | null): string =>
      note
        ? `Lumina aceasta a plecat de pe ${STARS[star]} în ${year}, ${noteOf(note)}.`
        : `Lumina aceasta a plecat de pe ${STARS[star]} în ${year}.`,
    around: (star: StarId, year: number): string => {
      const world = WORLD_THEN[star];
      return world
        ? `Lumina aceasta a plecat de pe ${STARS[star]} în jurul anului ${year}, ${world}.`
        : `Lumina aceasta a plecat de pe ${STARS[star]} în jurul anului ${year}.`;
    },
    ago: (star: StarId, years: number): string =>
      `Lumina aceasta a plecat de pe ${STARS[star]} acum vreo ${counted(years, "ani", number(years))}.`,

    /**
     * What stands around the figures in the corner: "Lumină de pe la 1480". `light` is set
     * a little darker, and a phone has no room for it, so what is left has to stand on its
     * own there: "pe la 1480", "acum 2.000 de ani". The spaces belong to the words.
     */
    readout: {
      [YearKind.Exact]: { light: "Lumină din ", before: "", after: "" },
      [YearKind.Around]: { light: "Lumină de ", before: "pe la ", after: "" },
      // The figures are written elsewhere, and are always hundreds: "de" is right for all of them.
      [YearKind.Ago]: { light: "Lumină de ", before: "acum ", after: " de ani" },
    },

    /** "pe la 2570", for a year on its own. */
    aroundYear: (year: number) => `pe la ${year}`,
    /** "la 8,6 ani-lumină", for the map view and tooltips. */
    distance: (years: number, rough: boolean) => `la ${rough ? "circa " : ""}${inLightYears(years)}`,
  },

  yourStar: {
    /** What a screen reader calls the whole of it. */
    label: "Steaua ta",
    question: "În ce an te-ai născut?",
    /** What the figure is, for whoever cannot see the question above it. */
    figure: "Anul în care te-ai născut",
    hint: "Trage-l, derulează-l sau scrie-l.",
    /** The same where there is no wheel and typing begins with a tap. */
    touchHint: "Glisează-l sau atinge-l ca să-l scrii.",
    find: "Găsește-mi steaua",
    send: "Trimite-o cuiva",
    sent: "Link copiat",
    /** When neither the share sheet nor the clipboard will have it. */
    unsent: "Ca s-o trimiți, copiază adresa din partea de sus a ferestrei.",
    again: "Alt an",
    findYours: "Găsește-o pe a ta",
    leave: "Ieși",
    /** Around the names of the other stars of the same year, which are links. One name is as good as four. */
    others: { before: "Tot atunci a plecat și lumina de pe ", between: ", ", last: " și ", after: "." },
    /** Around the link into the site. */
    portfolio: { before: "Pagina aceasta face parte din ", link: "portofoliul lui Stefan", after: "." },

    /** Stars that have another name in this language, by the address of their page. */
    names: {
      "barnards-star": "Steaua lui Barnard",
      "luytens-star": "Steaua lui Luyten",
      "kapteyns-star": "Steaua lui Kapteyn",
    } as Readonly<Record<string, string>>,
    /**
     * Constellations likewise, by their Latin name. They always follow "constelația", as
     * names do ("constelația Leul"), so they need no case.
     */
    constellations: {
      Andromeda: "Andromeda",
      Antlia: "Mașina Pneumatică",
      Aquarius: "Vărsătorul",
      Aquila: "Vulturul",
      Ara: "Altarul",
      Aries: "Berbecul",
      Auriga: "Vizitiul",
      Boötes: "Boarul",
      Caelum: "Dalta",
      Cancer: "Racul",
      "Canes Venatici": "Câinii de Vânătoare",
      "Canis Major": "Câinele Mare",
      "Canis Minor": "Câinele Mic",
      Capricornus: "Capricornul",
      Cassiopeia: "Cassiopeia",
      Centaurus: "Centaurul",
      Cepheus: "Cefeu",
      Cetus: "Balena",
      Circinus: "Compasul",
      Columba: "Porumbelul",
      "Coma Berenices": "Părul Berenicei",
      "Corona Australis": "Coroana Australă",
      "Corona Borealis": "Coroana Boreală",
      Corvus: "Corbul",
      Crater: "Cupa",
      Crux: "Crucea Sudului",
      Cygnus: "Lebăda",
      Delphinus: "Delfinul",
      Dorado: "Peștele de Aur",
      Draco: "Dragonul",
      Eridanus: "Eridanul",
      Fornax: "Cuptorul",
      Gemini: "Gemenii",
      Grus: "Cocorul",
      Hercules: "Hercule",
      Horologium: "Orologiul",
      Hydra: "Hidra",
      Hydrus: "Hidra Australă",
      Indus: "Indianul",
      Lacerta: "Șopârla",
      Leo: "Leul",
      "Leo Minor": "Leul Mic",
      Lepus: "Iepurele",
      Libra: "Balanța",
      Lynx: "Linxul",
      Mensa: "Platoul",
      Microscopium: "Microscopul",
      Ophiuchus: "Ofiucus",
      Orion: "Orion",
      Pavo: "Păunul",
      Pegasus: "Pegas",
      Perseus: "Perseu",
      Phoenix: "Phoenix",
      Pictor: "Pictorul",
      Pisces: "Peștii",
      "Piscis Austrinus": "Peștele Austral",
      Puppis: "Pupa",
      Reticulum: "Reticulul",
      Sagitta: "Săgeata",
      Sagittarius: "Săgetătorul",
      Scorpius: "Scorpionul",
      Sculptor: "Sculptorul",
      Serpens: "Șarpele",
      Sextans: "Sextantul",
      Taurus: "Taurul",
      Telescopium: "Telescopul",
      Triangulum: "Triunghiul",
      "Triangulum Australe": "Triunghiul Austral",
      Tucana: "Tucanul",
      "Ursa Major": "Ursa Mare",
      Vela: "Velele",
      Virgo: "Fecioara",
      Volans: "Peștele Zburător",
    } as Readonly<Record<string, string>>,

    lightYears,
    /** The one line that has to work without knowing who sent it, or why. */
    arrival: (star: string, distance: number, left: number) =>
      `${star} e la ${lightYears(distance)} de aici. Lumina pe care o vezi în seara asta a plecat de acolo în ${left}.`,
    /** The sentence all of this is for. `gap` is how far that year is from the one they were born in. */
    yours: (star: string, left: number, gap: number) =>
      `Lumina care ajunge la tine în seara asta a plecat de pe ${star} în ${left}, ${againstBirth(gap)}.`,
    /**
     * The same for someone younger than any light in the list. Their year of it exists
     * too, it is only still somewhere between that star and here.
     */
    onItsWay: (star: string, arrives: number) =>
      `Lumina care a plecat de pe ${star} în anul în care te-ai născut e încă pe drum. Ajunge aici pe la ${arrives}.`,
    /** Why the year is not exactly theirs, when it is not. */
    nearest: "Aici nicio stea nu e exact la distanța ta. Asta se apropie cel mai mult.",
    farther: "Aici nicio stea nu e mai departe decât asta.",
    /** Whether the eye can find it, and where to look. */
    sight: (constellation: string, nakedEye: boolean, risesHere: boolean): string => {
      const place = `în constelația ${constellation}`;
      const never = "la Ostuni, unde locuiesc eu, nu răsare niciodată";
      if (nakedEye) {
        const seen = `Într-o noapte senină și întunecoasă o vezi fără telescop, ${place}`;
        return risesHere ? `${seen}.` : `${seen}, deși ${never}.`;
      }
      const faint = `E ${place}, dar e prea slabă pentru ochiul liber`;
      return risesHere ? `${faint}.` : `${faint}, iar ${never}.`;
    },
    /** Tonight's light, going the other way in time. */
    arrives: (year: number) => `Lumina care pleacă de acolo în seara asta ajunge în ${year}.`,
    /** What goes with the link. The star, and never the year it was found with. */
    share: (star: string, distance: number) =>
      `${star} e la ${lightYears(distance)} de aici. Găsește steaua a cărei lumină a plecat în anul în care te-ai născut.`,
  },

  ending: {
    /** What a screen reader calls the whole of it. */
    label: "Finalul",
    /** The door to it, at the end of Contact. What it promises is what happens. */
    invitation: {
      title: "Vezi cum se termină",
      line: "Un minut, înapoi pe lângă fiecare stea, și apoi o întrebare despre tine.",
    },
    leave: "Ieși",
    again: "Vezi din nou",
    copyEmail: "Copiază emailul",
    credits: "Generic",
    script: ENDING,
  },

  credits: {
    /** After the title of a piece, which is a link: "Absolution de Scott Buckley". */
    by: (author: string) => `de ${author}`,
    roles: {
      [CreditRole.Built]: "Conceput și realizat de",
      [CreditRole.Music]: "Muzica",
      [CreditRole.Ending]: "Finalul",
      [CreditRole.Quiet]: "Liniștea spațiului",
      [CreditRole.Flights]: "Zborurile",
      [CreditRole.Passing]: "Stelele care trec",
      [CreditRole.Panels]: "Deschiderea și închiderea",
      [CreditRole.Clicks]: "Clicurile",
      [CreditRole.Instruments]: "Corzi, clopote și tobe",
      [CreditRole.MilkyWay]: "Calea Lactee",
      [CreditRole.MapStars]: "Stelele din harta aceea",
      [CreditRole.Typeface]: "Fontul",
    },
    changes: {
      [CreditChange.Edited]: "cu modificări",
      [CreditChange.StarsRemoved]: "fără stele și cu culorile corectate pentru pagina aceasta",
    },
    licences: {
      [LicenceWord.PublicDomain]: "Domeniu public",
      [LicenceWord.GaiaTerms]: "Condițiile arhivei Gaia",
    },
  },
};
