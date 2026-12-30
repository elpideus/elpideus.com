/**
 * The printable curriculum.
 *
 * Deliberately plain: a single text column, standard PDF core fonts, no images,
 * no columns that split a sentence in two and no decorative glyphs. Applicant
 * tracking systems read this file far more often than humans do, and anything
 * clever here costs interviews. Visual interest comes from typography and
 * spacing alone, matching the grayscale look of the reference layout.
 *
 * The core fonts of PDF have no ă, ș or ț. Romanian is set in Liberation Sans instead,
 * which was drawn to the measurements of the same typeface and travels inside the file.
 */

import { join } from "node:path";

import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { PROFILE } from "@/lib/content/profile";
import { Language, languageInfo } from "@/lib/i18n/language";

import type { Curriculum, CvEntry, CvSection } from "./types";

interface Typeface {
  readonly text: string;
  readonly bold: string;
}

const CORE: Typeface = { text: "Helvetica", bold: "Helvetica-Bold" };
const EXTENDED: Typeface = { text: "Curriculum Sans", bold: "Curriculum Sans Bold" };

Font.register({ family: EXTENDED.text, src: join(process.cwd(), "src/lib/cv/font/regular.ttf") });
Font.register({ family: EXTENDED.bold, src: join(process.cwd(), "src/lib/cv/font/bold.ttf") });
// Words stay whole. A name that is broken over two lines is one that a search does not find.
Font.registerHyphenationCallback((word) => [word]);

/** Grayscale palette lifted from the reference document. */
const INK = {
  strong: "#111112",
  body: "#222224",
  muted: "#4a4a4d",
  rule: "#c8c8ca",
  page: "#ffffff",
} as const;

const stylesIn = (typeface: Typeface) => StyleSheet.create({
  page: {
    backgroundColor: INK.page,
    color: INK.body,
    fontFamily: typeface.text,
    fontSize: 9.5,
    lineHeight: 1.42,
    paddingTop: 38,
    paddingBottom: 42,
    paddingHorizontal: 45,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  name: {
    fontFamily: typeface.bold,
    fontSize: 24,
    color: INK.strong,
    lineHeight: 1.1,
    maxWidth: 300,
  },
  role: {
    fontSize: 9.5,
    color: INK.muted,
    marginTop: 4,
  },
  contact: {
    alignItems: "flex-end",
  },
  contactLine: {
    fontSize: 8.5,
    color: INK.muted,
  },

  sectionHeading: {
    fontFamily: typeface.bold,
    fontSize: 7.75,
    // Any wider and the programs that sort applications read "E D U C AT I O N".
    letterSpacing: 0.5,
    color: INK.strong,
    marginTop: 14,
    marginBottom: 6,
  },
  rule: {
    borderBottomWidth: 0.6,
    borderBottomColor: INK.rule,
    marginBottom: 8,
  },

  entry: { marginBottom: 9 },
  entryHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  entryTitle: {
    fontFamily: typeface.bold,
    fontSize: 10,
    color: INK.strong,
  },
  entryMeta: {
    fontSize: 8,
    color: INK.muted,
  },
  entrySubtitle: {
    fontSize: 8.5,
    color: INK.muted,
    marginTop: 1.5,
    marginBottom: 3,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  bulletMark: {
    width: 9,
    color: INK.muted,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
  },

  paragraph: { fontSize: 9.3 },

  skillRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  skillLabel: {
    fontFamily: typeface.bold,
    width: 96,
    fontSize: 8.6,
    color: INK.strong,
  },
  skillItems: {
    flex: 1,
    fontSize: 9,
    color: INK.body,
  },

  footer: {
    position: "absolute",
    bottom: 22,
    left: 45,
    right: 45,
    fontSize: 7.5,
    color: INK.muted,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

type Styles = ReturnType<typeof stylesIn>;

const CORE_STYLES = stylesIn(CORE);
const EXTENDED_STYLES = stylesIn(EXTENDED);

const stylesOf = (language: Language): Styles =>
  language === Language.Romanian ? EXTENDED_STYLES : CORE_STYLES;

interface Styled {
  readonly styles: Styles;
}

function Heading({ styles, children }: Styled & { readonly children: string }) {
  return (
    <View wrap={false}>
      <Text style={styles.sectionHeading}>{children.toUpperCase()}</Text>
      <View style={styles.rule} />
    </View>
  );
}

function Bullet({ styles, children }: Styled & { readonly children: string }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletMark}>-</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function Entry({ styles, entry }: Styled & { readonly entry: CvEntry }) {
  return (
    <View style={styles.entry} wrap={false}>
      <View style={styles.entryHead}>
        <Text style={styles.entryTitle}>{entry.title}</Text>
        <Text style={styles.entryMeta}>{entry.meta}</Text>
      </View>
      {entry.subtitle ? <Text style={styles.entrySubtitle}>{entry.subtitle}</Text> : null}
      {entry.bullets.map((bullet) => (
        <Bullet key={bullet.slice(0, 32)} styles={styles}>
          {bullet}
        </Bullet>
      ))}
    </View>
  );
}

function Section({ styles, section }: Styled & { readonly section: CvSection }) {
  return (
    <View>
      <Heading styles={styles}>{section.heading}</Heading>
      {section.entries.map((entry) => (
        <Entry key={entry.title} styles={styles} entry={entry} />
      ))}
    </View>
  );
}

export interface CurriculumDocumentProps {
  readonly language: Language;
  readonly curriculum: Curriculum;
  readonly generatedOn: Date;
}

/** The document itself. `render.ts` turns it into a file. */
export function CurriculumDocument({ language, curriculum: cv, generatedOn }: CurriculumDocumentProps) {
  const styles = stylesOf(language);
  const date = new Intl.DateTimeFormat(language === Language.English ? "en-GB" : languageInfo(language).locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(generatedOn);

  return (
    <Document
      title={`${PROFILE.name} - ${cv.document}`}
      author={PROFILE.name}
      subject={cv.role}
      keywords={cv.skills.rows.flatMap((row) => row.items).join(", ")}
      language={language}
      creator="elpideus.com"
      producer="elpideus.com"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{PROFILE.name}</Text>
            <Text style={styles.role}>{cv.role}</Text>
          </View>
          <View style={styles.contact}>
            {cv.contact.map((line) => (
              <Text key={line} style={styles.contactLine}>
                {line}
              </Text>
            ))}
          </View>
        </View>

        <Heading styles={styles}>{cv.profile.heading}</Heading>
        <Text style={styles.paragraph}>{cv.profile.text}</Text>

        <Section styles={styles} section={cv.experience} />
        <Section styles={styles} section={cv.projects} />

        <Heading styles={styles}>{cv.skills.heading}</Heading>
        {cv.skills.rows.map((row) => (
          <View key={row.label} style={styles.skillRow} wrap={false}>
            <Text style={styles.skillLabel}>{row.label}</Text>
            <Text style={styles.skillItems}>{row.items.join(" · ")}</Text>
          </View>
        ))}

        <Section styles={styles} section={cv.education} />

        <Heading styles={styles}>{cv.other.heading}</Heading>
        {cv.other.lines.map((line) => (
          <Bullet key={line.slice(0, 32)} styles={styles}>
            {line}
          </Bullet>
        ))}

        <View style={styles.footer} fixed>
          <Text>{PROFILE.name}</Text>
          <Text>{cv.generated(date)} · elpideus.com</Text>
        </View>
      </Page>
    </Document>
  );
}
