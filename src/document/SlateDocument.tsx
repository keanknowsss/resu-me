import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Styles } from "@react-pdf/renderer";
import { Fragment } from "react";
import type { ReactNode } from "react";
import istok400 from "@/assets/fonts/IstokWeb-400.ttf?inline";
import istok400Italic from "@/assets/fonts/IstokWeb-400-italic.ttf?inline";
import istok700 from "@/assets/fonts/IstokWeb-700.ttf?inline";
import istok700Italic from "@/assets/fonts/IstokWeb-700-italic.ttf?inline";
import {
  hasEducationContent,
  hasExperienceContent,
  hasProjectContent,
} from "@/document/content";
import { DescriptionContent } from "@/document/DescriptionContent";
import { formatMonthYear, formatRange } from "@/lib/date";
import { hasName } from "@/lib/personalInfo";
import { groupSkills } from "@/lib/skills";
import type {
  Description,
  Education,
  Project,
  TemplateDocumentProps,
  WorkExperience,
} from "@/types";

Font.register({
  family: "Istok Web",
  fonts: [
    { src: istok400, fontWeight: 400 },
    { src: istok400Italic, fontWeight: 400, fontStyle: "italic" },
    { src: istok700, fontWeight: 700 },
    { src: istok700Italic, fontWeight: 700, fontStyle: "italic" },
  ],
});

// Slate follows resume_2.html, whose measures are in points.
const COLUMN_WIDTH = 216.05;
const COLUMN_GUTTER = 30;
const FONT_SIZE = 9;
const LINE = 11.02;
const LINE_HEIGHT = LINE / FONT_SIZE;
const HEADING_SIZE = 15.96;
const HEADING_LINE_HEIGHT = 18.6 / HEADING_SIZE;
/* The first baseline of the main column, and of the name, on the first Page. */
const PAGE_TOP = 71.2;
const PAGE_BOTTOM = 36;
const NAME_TOP = 53.4;

const COLUMN = "#34383c";
const BAND = "#2f3236";
const ON_COLUMN = "#ffffff";
const INK = "#34383c";
const TEXT = "#000000";

const styles = StyleSheet.create({
  page: {
    /* Columns stretch: one that ended early would otherwise leave the next Page
       without its width, and the other would slide into its place. */
    flexDirection: "row",
    paddingTop: PAGE_TOP,
    paddingBottom: PAGE_BOTTOM,
    backgroundColor: "#ffffff",
    color: TEXT,
    fontFamily: "Istok Web",
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
  },
  columnBackground: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: COLUMN_WIDTH,
    backgroundColor: COLUMN,
  },
  column: {
    width: COLUMN_WIDTH,
    color: ON_COLUMN,
  },
  /* The job title follows the name, however many lines that has. The gap puts it
     where resume_2.html does, under a name of three. */
  nameBlock: {
    marginTop: NAME_TOP - PAGE_TOP,
    paddingBottom: 12.77,
    paddingHorizontal: COLUMN_GUTTER,
  },
  name: {
    fontSize: 21.96,
    fontWeight: 700,
    lineHeight: 24 / 21.96,
    textTransform: "uppercase",
  },
  /* resume_2.html places what follows at fixed heights. A minimum height keeps
     it there and lets longer content push the next block down. */
  professionBlock: {
    minHeight: 165.37 - 137 + 0.6,
    paddingBottom: 8,
    paddingHorizontal: COLUMN_GUTTER,
  },
  profession: {
    fontSize: 8,
    lineHeight: 1.5,
    /* resume_2.html has 0.14em, but from 0.102em PDF readers see a space
       between every letter. */
    letterSpacing: 0.1 * 8,
    textTransform: "uppercase",
  },
  contact: {
    minHeight: 244.25 - 165.37 - 1.85,
    paddingHorizontal: COLUMN_GUTTER,
  },
  contactLine: {
    /* react-pdf reads a line height against 18pt without a size beside it. */
    fontSize: FONT_SIZE,
    lineHeight: 17 / FONT_SIZE,
  },
  band: {
    paddingTop: 6.05,
    paddingBottom: 9,
    paddingHorizontal: COLUMN_GUTTER,
    backgroundColor: BAND,
    fontSize: HEADING_SIZE,
    fontWeight: 700,
    lineHeight: HEADING_LINE_HEIGHT,
  },
  columnSectionGap: {
    marginTop: 26.4,
  },
  links: {
    marginTop: 6,
    paddingHorizontal: COLUMN_GUTTER,
  },
  link: {
    flexDirection: "row",
    marginTop: 5.05,
  },
  linkBullet: {
    width: 17.1,
    paddingLeft: 0.8,
  },
  linkText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  columnBody: {
    marginTop: 11.31,
    paddingHorizontal: COLUMN_GUTTER,
  },
  skillGroup: {
    marginTop: 8.03,
  },
  /* Spaced from above, as the Sections are. resume_2.html's lines after the
     first are 12pt high. */
  nextLanguage: {
    marginTop: 8.49,
    fontSize: FONT_SIZE,
    lineHeight: 12 / FONT_SIZE,
  },
  main: {
    paddingLeft: 246.05 - COLUMN_WIDTH,
    paddingRight: 29.75,
    color: INK,
  },
  summary: {
    marginBottom: 11.1,
    fontWeight: 700,
  },
  /* Sections are spaced from above: react-pdf counts a bottom margin when it
     breaks Pages, and would move a whole Section that fits. */
  sectionGap: {
    marginTop: 12.8,
  },
  sectionTitle: {
    paddingTop: 0.7,
    paddingBottom: 8.6,
    borderBottomWidth: 0.96,
    borderBottomColor: INK,
    borderBottomStyle: "solid",
    fontSize: HEADING_SIZE,
    fontWeight: 700,
    lineHeight: HEADING_LINE_HEIGHT,
    marginBottom: 11.85,
  },
  /* The gap is below each Entry, so that one starting a Page sits at its top. */
  entry: {
    marginBottom: 12.08,
  },
  projectEntry: {
    marginBottom: 10.98,
  },
  bold: {
    fontWeight: 700,
  },
  italic: {
    fontStyle: "italic",
  },
  entryMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 3,
    fontStyle: "italic",
  },
  /* resume_2.html has a column of 145pt, or 190pt for one long employer. */
  employer: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    maxWidth: 155 + 8,
    paddingRight: 8,
  },
  dates: {
    flexShrink: 0,
    paddingRight: 1,
  },
  institution: {
    color: TEXT,
  },
  program: {
    marginTop: 3,
    color: TEXT,
  },
  programName: {
    color: INK,
    fontWeight: 700,
  },
  /* A Description, as `DescriptionContent` draws it. Its paragraphs are in the
     main column's ink, and its bullets' text in black. */
  body: {},
  paragraph: {
    /* Keeps a blank line as high as one with text. */
    minHeight: LINE,
  },
  blockGap: {
    marginTop: 3,
  },
  /* Not `gap`, with which react-pdf breaks Pages in the wrong places. The rows
     are spaced above, so that the last one adds nothing below. */
  bullets: {
    marginTop: 6 - 4.95,
  },
  bulletRow: {
    flexDirection: "row",
    marginTop: 4.95,
  },
  bullet: {
    width: 17.85,
    paddingLeft: 0.85,
    color: INK,
  },
  bulletContent: {
    color: TEXT,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
});

type ReplaceableStyle =
  | "nameBlock"
  | "professionBlock"
  | "profession"
  | "contact"
  | "band"
  | "columnSectionGap"
  | "links"
  | "columnBody"
  | "summary"
  | "sectionGap"
  | "sectionTitle";

/**
 * The styles another Template on this layout may replace, each as a whole, and a
 * rule under the name block, which Slate has none of. The others are read from
 * `styles` directly, so read one from `look` before adding it here.
 */
export type SlateStyles = Partial<Record<ReplaceableStyle | "rule", Styles[string]>>;

/**
 * Wraps lines where a browser would, as `firstFit` asks of our patch of
 * @react-pdf/textkit (`patches/`). A word can wrap after its own hyphen, and one
 * too long for its line, such as an email address, after punctuation or every
 * `length` letters. No hyphen is added, so it reads as typed. `keepLastWords`
 * avoids a last line of one word.
 */
const wrapLines = (length: number, { keepLastWords = false } = {}) => {
  const parts = new RegExp(`[^@./_-]{1,${length}}[@./_-]*|[@./_-]+`, "g");
  const afterHyphens = /(?<=[\p{L}\p{N}]-)(?=\p{L})/u;

  return Object.assign(
    (word: string | null) => {
      if (!word) return [""];

      const pieces = word.length > length ? word.match(parts) : word.split(afterHyphens);

      return (pieces ?? [word]).map(string => ({ string, hyphen: null }));
    },
    { firstFit: true, keepLastWords }
  );
};

const wrapName = wrapLines(11);
const wrapText = wrapLines(24);
/* For the main column's full width, which 32 of its widest letters still fit. */
const wrapMain = wrapLines(32);
const wrapSummary = wrapLines(32, { keepLastWords: true });

/** "November 2023" */
const longDate = (date: string) => formatMonthYear(date);

/** "11/2023" */
function numericDate(date: string) {
  const year = date.substring(0, 4);
  const month = date.substring(5, 7);

  return month ? `${month}/${year}` : year;
}

/** The dates of a work experience or Project Entry, either of which may be blank. */
function dateText(
  { startDate, endDate, isCurrent }: WorkExperience | Project,
  format: (date: string) => string
) {
  if (startDate) return formatRange(startDate, endDate, isCurrent, format);

  return isCurrent ? "" : format(endDate);
}

/* The narrowest a header line gets: an employer beside its dates. */
const HEADER_WIDTH = 150;
/* A bullet's text. */
const LINE_WIDTH = 595.28 - 246.05 - 29.75 - 17.85;
/* What a Page holds besides its margins, a Section heading and an Entry's own gaps. */
const PAGE_ROOM = PAGE_TOP + PAGE_BOTTOM + 70;

/**
 * Whether an Entry may be taller than a Page, and so must be let wrap: react-pdf
 * loses the lines of one that can't.
 *
 * shortcut: counts every letter a full em wide, about twice the usual, so an
 * Entry of about half a Page of text may be split though it would fit. Measure
 * the laid-out text if that matters.
 */
function mayOverflow(header: string[], { content }: Description, pageHeight: number) {
  const linesOf = (text: string, width: number) =>
    Math.max(1, Math.ceil((text.length * FONT_SIZE) / width));
  const paragraphs = content.flatMap(block =>
    block.type === "paragraph" ? [block] : block.content.flatMap(item => item.content)
  );
  const headerLines = header.reduce((sum, text) => sum + linesOf(text, HEADER_WIDTH), 0);
  const height = paragraphs.reduce(
    (sum, paragraph) => {
      const text = paragraph.content?.map(run => run.text).join("") ?? "";

      // 4.95 is the most space above a paragraph.
      return sum + linesOf(text, LINE_WIDTH) * LINE + 4.95;
    },
    headerLines * LINE
  );

  return height > pageHeight - PAGE_ROOM;
}

/* Room a band asks for below it, so it isn't left at the foot of a Page. */
const HEADING_PRESENCE = 60;
/* The same for the header of an Entry that wraps: a few lines of its Description. */
const HEADER_PRESENCE = 3 * LINE;

type EntryParts = { head: ReactNode; body: ReactNode; tall: boolean };

/**
 * A main column Section, whose heading stays with the start of its first Entry.
 * An Entry is kept whole, unless it may not fit on a Page. Its Views are the main
 * column's own children: react-pdf only moves one that has something above it.
 */
function Section({
  title,
  entries,
  entryStyle,
  spaced,
  look,
}: {
  title: string;
  entries: EntryParts[];
  entryStyle: Styles[string];
  spaced: boolean;
  look: SlateStyles;
}) {
  return entries.map(({ head, body, tall }, index) => {
    const first = index === 0;
    const above = first && spaced ? look.sectionGap : {};
    const below = index === entries.length - 1 ? {} : entryStyle;
    const heading = first && <Text style={look.sectionTitle}>{title}</Text>;

    return tall ? (
      <Fragment key={index}>
        <View style={above} wrap={false} minPresenceAhead={HEADER_PRESENCE}>
          {heading}
          {head}
        </View>
        <View style={below}>{body}</View>
      </Fragment>
    ) : (
      <View key={index} style={[above, below]} wrap={false}>
        {heading}
        {head}
        {body}
      </View>
    );
  });
}

function experienceParts(entry: WorkExperience, pageHeight: number): EntryParts {
  const place = [entry.employer, entry.location].filter(Boolean).join(", ");
  const dates = dateText(entry, longDate);

  return {
    head: (
      <>
        {entry.jobTitle && (
          <Text style={styles.bold} hyphenationCallback={wrapMain}>
            {entry.jobTitle}
          </Text>
        )}
        {(place || dates) && (
          <View style={styles.entryMeta}>
            {/* Always rendered, so the dates stay right-aligned. */}
            <Text style={styles.employer} hyphenationCallback={wrapText}>
              {place}
            </Text>
            {dates && <Text style={styles.dates}>{dates}</Text>}
          </View>
        )}
      </>
    ),
    body: (
      <DescriptionContent
        description={entry.description}
        styles={styles}
        hyphenationCallback={wrapMain}
      />
    ),
    tall: mayOverflow([entry.jobTitle, place], entry.description, pageHeight),
  };
}

function educationParts(entry: Education, pageHeight: number): EntryParts {
  const institution = [entry.institution, entry.location].filter(Boolean).join(", ");
  // resume_2.html dates a finished program by when it ended alone.
  const date = entry.isCurrent
    ? entry.startDate && formatRange(entry.startDate, "", true, longDate)
    : longDate(entry.endDate || entry.startDate);

  return {
    head: (
      <>
        {institution && (
          <Text style={styles.institution} hyphenationCallback={wrapMain}>
            {institution}
          </Text>
        )}
        {(entry.program || date) && (
          <Text style={styles.program} hyphenationCallback={wrapMain}>
            {entry.program && <Text style={styles.programName}>{entry.program}</Text>}
            {entry.program && date ? " " : ""}
            {date}
          </Text>
        )}
      </>
    ),
    body: (
      <DescriptionContent
        description={entry.description}
        styles={styles}
        hyphenationCallback={wrapMain}
      />
    ),
    tall: mayOverflow([institution, entry.program], entry.description, pageHeight),
  };
}

function projectParts(entry: Project, pageHeight: number): EntryParts {
  const dates = dateText(entry, numericDate);

  return {
    head: (entry.title || dates) && (
      <Text hyphenationCallback={wrapMain}>
        {entry.title && <Text style={styles.bold}>{entry.title}</Text>}
        {entry.title && dates ? " " : ""}
        {dates && `(${dates})`}
      </Text>
    ),
    body: (
      // resume_2.html has no gap under a Project's title line.
      <DescriptionContent
        description={entry.description}
        styles={styles}
        hyphenationCallback={wrapMain}
        flush
      />
    ),
    tall: mayOverflow([entry.title], entry.description, pageHeight),
  };
}

export function SlateDocument({
  resume,
  pageSize,
  overrides,
}: TemplateDocumentProps & { overrides?: SlateStyles }) {
  // Slate's styles, with those of a Template that shares its layout.
  const look = { ...styles, ...overrides };
  const { personalInfo, workExperience, education, projects, skills, languages } = resume;
  const nameParts = [personalInfo.firstName, personalInfo.middleName, personalInfo.lastName];
  const contact = [
    personalInfo.location,
    personalInfo.contactNumber,
    personalInfo.email,
  ].filter(Boolean);
  const links = [
    personalInfo.linkedIn,
    personalInfo.website,
    ...personalInfo.additionalWebsites,
  ].filter(link => link.trim());
  const skillGroups = groupSkills(skills);
  const languageLines = languages
    .map(({ name, proficiency }) =>
      [name.trim(), proficiency.trim()].filter(Boolean).join(" - ")
    )
    .filter(Boolean);
  const experienceEntries = workExperience.filter(hasExperienceContent);
  const educationEntries = education.filter(hasEducationContent);
  // A Role is not shown, so it alone doesn't make a Project worth drawing.
  const projectEntries = projects.filter(entry =>
    hasProjectContent({ ...entry, role: "" })
  );

  const sections = [
    {
      title: "Work History",
      entries: experienceEntries.map(entry => experienceParts(entry, pageSize.height)),
      entryStyle: styles.entry,
    },
    {
      title: "Education",
      entries: educationEntries.map(entry => educationParts(entry, pageSize.height)),
      entryStyle: styles.entry,
    },
    {
      title: "Projects",
      entries: projectEntries.map(entry => projectParts(entry, pageSize.height)),
      entryStyle: styles.projectEntry,
    },
  ].filter(({ entries }) => entries.length > 0);

  return (
    <Document title="Resume" author="RESU.ME" language="en">
      <Page size={pageSize} style={styles.page} wrap>
        {/* Fixed, so that every Page has it. */}
        <View style={styles.columnBackground} fixed />

        <View style={styles.column}>
          <View style={look.nameBlock}>
            {hasName(personalInfo) && (
              <Text style={styles.name} hyphenationCallback={wrapName}>
                {nameParts.filter(Boolean).join("\n")}
              </Text>
            )}
          </View>
          <View style={look.professionBlock}>
            {personalInfo.jobTitle && (
              <Text style={look.profession} hyphenationCallback={wrapText}>
                {personalInfo.jobTitle}
              </Text>
            )}
          </View>
          {/* Not an empty View in Slate, which would still be written to its PDF. */}
          {overrides?.rule && <View style={overrides.rule} />}
          <View style={look.contact}>
            {contact.map((line, index) => (
              <Text
                key={index}
                style={styles.contactLine}
                hyphenationCallback={wrapText}
              >
                {line}
              </Text>
            ))}
          </View>

          {links.length > 0 && (
            <View>
              <Text style={look.band} minPresenceAhead={HEADING_PRESENCE}>
                Portfolios and Profiles
              </Text>
              <View style={look.links}>
                {links.map((link, index) => (
                  <View key={index} style={styles.link} wrap={false}>
                    <Text style={styles.linkBullet}>•</Text>
                    <Text style={styles.linkText} hyphenationCallback={wrapText}>
                      {link}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {skillGroups.length > 0 && (
            <View style={links.length > 0 ? look.columnSectionGap : {}}>
              <Text style={look.band} minPresenceAhead={HEADING_PRESENCE}>
                Skills
              </Text>
              <View style={look.columnBody}>
                {skillGroups.map(({ category, labels }, index) => (
                  <Text
                    key={category}
                    style={index > 0 ? styles.skillGroup : {}}
                    hyphenationCallback={wrapText}
                  >
                    {category && <Text style={styles.bold}>{`${category}\n`}</Text>}
                    {labels.join(", ")}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {languageLines.length > 0 && (
            <View
              style={links.length > 0 || skillGroups.length > 0 ? look.columnSectionGap : {}}
            >
              <Text style={look.band} minPresenceAhead={HEADING_PRESENCE}>
                Languages
              </Text>
              <View style={look.columnBody}>
                {languageLines.map((line, index) => (
                  <Text
                    key={index}
                    style={index > 0 ? styles.nextLanguage : {}}
                    hyphenationCallback={wrapText}
                  >
                    {line}
                  </Text>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={[styles.main, { width: pageSize.width - COLUMN_WIDTH }]}>
          {personalInfo.summary && (
            <Text style={look.summary} hyphenationCallback={wrapSummary}>
              {personalInfo.summary}
            </Text>
          )}

          {sections.map((section, index) => (
            <Section
              key={section.title}
              {...section}
              spaced={index > 0}
              look={look}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
}
