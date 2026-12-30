/**
 * The shape of the curriculum, in any language.
 *
 * Kept separate from the PDF layout so the wording can be edited without
 * touching typography. Everything in it is plain text on purpose: the generated file has
 * to survive being parsed by applicant tracking systems.
 */

export interface CvEntry {
  readonly title: string;
  readonly meta: string;
  readonly subtitle?: string;
  readonly bullets: readonly string[];
}

export interface CvSection {
  readonly heading: string;
  readonly entries: readonly CvEntry[];
}

export interface CvSkillRow {
  readonly label: string;
  readonly items: readonly string[];
}

export interface Curriculum {
  readonly role: string;
  readonly contact: readonly string[];
  readonly profile: { readonly heading: string; readonly text: string };
  readonly experience: CvSection;
  readonly projects: CvSection;
  readonly skills: { readonly heading: string; readonly rows: readonly CvSkillRow[] };
  readonly education: CvSection;
  readonly other: { readonly heading: string; readonly lines: readonly string[] };
  /** At the foot of every page: "Generated on 30 Dec 2026". */
  readonly generated: (date: string) => string;
  /** For the file's own properties: "Curriculum Vitae". */
  readonly document: string;
}
