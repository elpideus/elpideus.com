/**
 * Everything the site says, in one language.
 *
 * What is true in every language (dates, links, pictures, which projects there are) is in
 * the modules beside this one. What is said about it is in a folder per language, all of
 * the same shape: `Words` is whatever English has, so a language with something missing
 * does not compile. This joins the two, and is what components read through `useCopy`.
 *
 * Nothing here imports a language. A browser is sent one of them, and the others only
 * when somebody asks for them.
 */

import { StarDepth, StarId } from "@/lib/graph/types";
import { getStar } from "@/lib/graph/nodes";
import { numbersIn } from "@/lib/i18n/language";

import {
  CREDITS,
  CreditKind,
  CreditRole,
  LicenceWord,
  TYPEFACE,
  type Credit,
  type CreditRow,
} from "./credits";
import type { ENGLISH } from "./en";
import { endingLines, type EndingLine } from "./ending";
import { JOURNEY_TRACKS, Track, type JourneyTrack } from "./journey";
import { KIT_ITEMS, KitGroup, projectsWith, type KitSection } from "./kit";
import { ORBITALS, type OrbitalId } from "./orbitals";
import { PASSION_FACTS, type Passion } from "./passions";
import { PROFILE, ageAt, yearsCoding } from "./profile";
import { LEADING_SLUGS, PROJECT_FACTS, type Project } from "./projects";
import type { SectionId } from "./sections";
import {
  YearKind,
  isRoughDistance,
  lightArrivesYear,
  lightLeftYear,
  personalNote,
  roundedDistance,
  yearKind,
} from "./starlight";
import { roundedDown } from "./studio";
import { arrivesForBirth, catalogueName } from "./yourStarCopy";
import type { YourStar } from "./yourStars";

/** What a language has to bring. */
export type Words = typeof ENGLISH;

/** What a star of the map is called, and what stands there. */
export interface StarCopy {
  /** "Betelgeuse". */
  readonly star: string;
  /** "Projects", or the name of the project. */
  readonly section: string;
  /** The title of the window while it is in front, before the name of the site. */
  readonly page: string;
}

const SOUND_ROLES: readonly CreditRole[] = [CreditRole.Music, CreditRole.Ending];
const SKY_ROLES: readonly CreditRole[] = [CreditRole.MilkyWay, CreditRole.MapStars];

const MILLION = 1_000_000;

function projectsIn(words: Words): readonly Project[] {
  return PROJECT_FACTS.map((facts) => {
    const { pictures, ...said } = words.projects[facts.slug];
    if (pictures.length !== facts.media.length) {
      throw new Error(`${facts.slug} has ${facts.media.length} pictures, ${words.language} describes ${pictures.length}`);
    }
    return { ...facts, ...said, media: facts.media.map((item, i) => ({ ...item, alt: pictures[i] })) };
  });
}

function tracksIn({ trajectory }: Words): readonly JourneyTrack[] {
  return [Track.Engineering, Track.Craft].map((track) => ({
    track,
    label: trajectory.track[track],
    entries: JOURNEY_TRACKS[track].map(({ chapter, from, to, focus, href }) => {
      const until = to ? trajectory.until(to) : null;
      return {
        chapter,
        year: String(from),
        until,
        years: until ? `${from} ${until}` : String(from),
        ...trajectory.chapters[chapter],
        focus: trajectory.focus[focus],
        track,
        href,
      };
    }),
  }));
}

function creditsIn({ credits: words }: Words) {
  const entryOf = ({ author, authorHref, title, href, licence, change }: Credit) => ({
    author,
    authorHref,
    title,
    href,
    licence: {
      href: licence.href,
      name: words.licences[licence.name as LicenceWord] ?? licence.name,
    },
    changes: change && words.changes[change],
  });
  /** Credits with the same role stand under it together, in the order they were given. */
  const rowsOf = (credits: readonly Credit[]): readonly CreditRow[] =>
    [...new Set(credits.map(({ role }) => role))].map((role) => ({
      role: words.roles[role],
      entries: credits.filter((credit) => credit.role === role).map(entryOf),
    }));
  const named = [...SOUND_ROLES, ...SKY_ROLES];

  return {
    by: words.by,
    /** What a licence asks to be named wherever it plays. */
    required: CREDITS.filter(({ kind }) => kind === CreditKind.Required).map((credit) => ({
      ...entryOf(credit),
      role: words.roles[credit.role],
    })),
    /**
     * All of them, in the groups they expose in at the end. Sounds are whatever is left
     * over, so that a credit added later cannot go missing.
     */
    groups: [
      [{ role: words.roles[CreditRole.Built], entries: [{ author: PROFILE.name }] }],
      rowsOf(CREDITS.filter(({ role }) => SOUND_ROLES.includes(role))),
      rowsOf(CREDITS.filter(({ role }) => SKY_ROLES.includes(role))),
      rowsOf(CREDITS.filter(({ role }) => !named.includes(role))),
      [{ role: words.roles[CreditRole.Typeface], entries: [TYPEFACE] }],
    ] as readonly (readonly CreditRow[])[],
  };
}

function lightIn({ light }: Words) {
  return {
    /** The one line under every scene title. */
    caption(id: StarId, now: Date = new Date()): string {
      const year = lightLeftYear(id, now);
      switch (yearKind(id, now)) {
        case YearKind.Ago:
          return light.ago(id, roundedDistance(id));
        case YearKind.Around:
          return light.around(id, year);
        case YearKind.Exact:
          return light.exact(id, year, personalNote(year));
      }
    },
    /** What stands around the figures in the corner. */
    readout: light.readout,
    /** The figures themselves: "2001", or how many years ago. */
    figures(id: StarId, now: Date = new Date()): { readonly kind: YearKind; readonly value: number } {
      const kind = yearKind(id, now);
      return { kind, value: kind === YearKind.Ago ? roundedDistance(id) : lightLeftYear(id, now) };
    },
    /** "2052" or "around 2570": when the light leaving a star tonight gets here. */
    arrives(id: StarId, now: Date = new Date()): string {
      const year = lightArrivesYear(id, now);
      return yearKind(id, now) === YearKind.Exact ? String(year) : light.aroundYear(year);
    },
    /** "8.6 light-years away", for the map view and tooltips. */
    distance: (id: StarId): string => light.distance(roundedDistance(id), isRoughDistance(id)),
  };
}

function yourStarIn({ yourStar: words }: Words) {
  const nameOf = (star: YourStar) => words.names[star.slug] ?? catalogueName(star.name);
  const constellationOf = (star: YourStar) => words.constellations[star.constellation] ?? star.constellation;
  return {
    ...words,
    nameOf,
    constellationOf,
    /** "16.7 light-years". */
    distanceOf: (star: YourStar) => words.lightYears(star.lightYears),
    arrivalLine: (star: YourStar, left: number) => words.arrival(nameOf(star), star.lightYears, left),
    yourLightLine: (star: YourStar, left: number, birthYear: number) =>
      words.yours(nameOf(star), left, left - birthYear),
    stillOnItsWayLine: (star: YourStar, birthYear: number) =>
      words.onItsWay(nameOf(star), arrivesForBirth(birthYear, star.lightYears)),
    sightLine: (star: YourStar, nakedEye: boolean, risesHere: boolean) =>
      words.sight(constellationOf(star), nakedEye, risesHere),
    shareText: (star: YourStar) => words.share(nameOf(star), star.lightYears),
  };
}

export function composeCopy(words: Words) {
  const number = numbersIn(words.language);
  const projects = projectsIn(words);
  const projectBySlug = new Map<string, Project>(projects.map((project) => [project.slug, project]));
  const project = (slug: string): Project => {
    const found = projectBySlug.get(slug);
    if (!found) throw new Error(`No such project: ${slug}`);
    return found;
  };

  const starCopy = new Map<StarId, StarCopy>();
  /** What a star is called and what stands there. */
  function star(id: StarId): StarCopy {
    const known = starCopy.get(id);
    if (known) return known;
    const { depth, ref } = getStar(id);
    const name = words.stars[id];
    let copy: StarCopy;
    if (depth === StarDepth.Satellite && ref) {
      const held = project(ref);
      copy = { star: name, section: held.name, page: words.projectTitles[held.slug] };
    } else {
      copy = { star: name, ...words.titles[id as SectionId] };
    }
    starCopy.set(id, copy);
    return copy;
  }

  return {
    ...words,
    /** "1,400" and "8.6", the way the language writes them. */
    number,
    star,

    profile: { ...PROFILE, ...words.profile },
    /** The About scene. Computed, because two of its facts change once a year. */
    letterOf: (now: Date = new Date()) => ({
      opening: [words.letter.first(ageAt(now), yearsCoding(now)), ...words.profile.intro],
      principlesTitle: words.letter.principlesTitle,
      closing: words.letter.closing,
    }),

    projects,
    projectOf: (slug: string | undefined): Project | undefined =>
      slug === undefined ? undefined : projectBySlug.get(slug),
    leadingProjects: LEADING_SLUGS.map(project),

    tracks: tracksIn(words),
    passions: PASSION_FACTS.map((facts): Passion => ({ ...facts, ...words.passions[facts.kind] })),

    kit: {
      ...words.kit,
      sections: Object.values(KitGroup).map(
        (id): KitSection => ({ id, ...words.kit.groups[id], items: KIT_ITEMS[id] }),
      ),
      /** After the name of a tool, for whoever is listening. */
      whereIs: (tool: string) => words.kit.where(projectsWith(tool).map(({ name }) => name)),
    },

    /** The channel's numbers as a sentence that stays true between updates. */
    channelSentence(subscribers: number, views: number): string {
      const millions = views >= MILLION;
      const seen = millions ? roundedDown(views, MILLION / 10) / MILLION : roundedDown(views, 1000);
      return words.channel.numbers(number(roundedDown(subscribers, 100)), seen, number(seen), millions);
    },

    light: lightIn(words),
    /** A body that goes round a star: its name, and one line. */
    companion(id: OrbitalId): { readonly name: string; readonly tagline: string } {
      const { name, tagline } = words.companions[id];
      const catalogued = ORBITALS.find((body) => body.id === id)?.name ?? id;
      return { name: name ?? catalogued, tagline };
    },
    yourStar: yourStarIn(words),

    ending: {
      ...words.ending,
      lines: (now: Date): readonly EndingLine[] => endingLines(words.ending.script, now),
    },
    credits: creditsIn(words),
  };
}

export type Copy = ReturnType<typeof composeCopy>;
