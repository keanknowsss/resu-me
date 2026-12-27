import {
  Circle,
  Document,
  Font,
  G,
  Page,
  Path,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import rubik400 from "@/assets/fonts/Rubik-400.ttf?inline";
import rubik400Italic from "@/assets/fonts/Rubik-400-italic.ttf?inline";
import rubik500 from "@/assets/fonts/Rubik-500.ttf?inline";
import rubik600 from "@/assets/fonts/Rubik-600.ttf?inline";
import rubik700 from "@/assets/fonts/Rubik-700.ttf?inline";
import rubik700Italic from "@/assets/fonts/Rubik-700-italic.ttf?inline";
import { descriptionHasText, paragraphHasText } from "@/lib/description";
import { formatDateRange, visibleResponsibilities } from "@/lib/experience";
import { hasName } from "@/lib/personalInfo";
import { formatProjectDateRange } from "@/lib/project";
import { visibleSkills } from "@/lib/skills";
import type {
  Achievement,
  Certification,
  Description,
  DescriptionParagraph,
  Education,
  PersonalInfo,
  Project,
  Strength,
  TemplateDocumentProps,
  WorkExperience,
} from "@/types";

Font.register({
  family: "Rubik",
  fonts: [
    { src: rubik400, fontWeight: 400 },
    { src: rubik400Italic, fontWeight: 400, fontStyle: "italic" },
    { src: rubik500, fontWeight: 500 },
    { src: rubik600, fontWeight: 600 },
    { src: rubik700, fontWeight: 700 },
    { src: rubik700Italic, fontWeight: 700, fontStyle: "italic" },
  ],
});

Font.registerHyphenationCallback(word => [word]);

// Classic follows resume.html, whose base type size is 0.1in (7.2pt).
const EM = 7.2;

// resume.html's content-text size, 1.15em of the base type.
const CONTENT_TEXT_SIZE = 1.15 * EM;

const INK = "#0f172a";
const BLUE = "#3b82f6";

const styles = StyleSheet.create({
  page: {
    padding: 3.5 * EM,
    backgroundColor: "#ffffff",
    color: INK,
    fontFamily: "Rubik",
    fontSize: EM,
    lineHeight: 1,
  },
  header: {
    flexDirection: "column",
  },
  name: {
    fontSize: 3.8 * EM,
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  position: {
    color: BLUE,
    fontSize: 1.8 * EM,
    lineHeight: 1.5,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 1.3 * EM,
    marginBottom: 2.2 * EM,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 1.3 * EM,
    marginBottom: 0.2 * EM,
  },
  contactText: {
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1.2,
  },
  icon: {
    width: 1.15 * EM,
    height: 1.15 * EM,
    marginRight: 0.2 * EM,
    opacity: 0.35,
  },
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  leftColumn: {
    width: "60%",
    paddingRight: 2.2 * EM,
  },
  rightColumn: {
    width: "40%",
    paddingLeft: 2.2 * EM,
  },
  section: {
    marginBottom: 1.6 * EM,
  },
  sectionTitle: {
    /* 0.9em of the title's own 1.5em font size, as in resume.html. */
    marginBottom: 0.9 * 1.5 * EM,
    borderBottomWidth: 0.1 * EM,
    borderBottomColor: INK,
    borderBottomStyle: "solid",
    fontSize: 1.5 * EM,
    fontWeight: 700,
    lineHeight: 1.2,
    textTransform: "uppercase",
  },
  entry: {
    marginBottom: 1.2 * EM,
  },
  /* resume.html spaces Entries from the second one down, never after the last. */
  educationEntryGap: {
    marginTop: 1.2 * EM,
  },
  entryTitle: {
    fontSize: 1.6 * EM,
    fontWeight: 700,
    lineHeight: 1.5,
  },
  entryMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  entrySubtitle: {
    color: BLUE,
    fontSize: 1.4 * EM,
    lineHeight: 1.1,
  },
  entryMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 1.3 * EM,
  },
  educationSubtitle: {
    flexGrow: 1,
    flexShrink: 1,
    /* 1em of the Subtitle's own 1.4em font size. */
    paddingRight: 1.4 * EM,
  },
  educationMeta: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 0.15 * EM,
  },
  projectHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  projectTitleColumn: {
    flexGrow: 1,
    flexShrink: 1,
    /* A zero basis lets a long Title wrap inside the room the date leaves. */
    flexBasis: 0,
    /* 1em of the Title's own 1.6em font size, as in resume.html. */
    paddingRight: 1.6 * EM,
  },
  projectDate: {
    flexShrink: 0,
    /*
     * Centres the date on the Title's first line, so a wrapped Title keeps the
     * date beside its top line as resume.html does. Half the gap between the
     * Title line (1.6em at 1.5) and the date line (1.15em at 1.2).
     */
    marginTop: ((1.6 * 1.5 - 1.15 * 1.2) / 2) * EM,
  },
  projectRole: {
    marginTop: 0.15 * EM,
  },
  projectDescription: {
    marginTop: 0.5 * EM,
  },
  projectEntryGap: {
    marginTop: 1.2 * EM,
  },
  strengthEntry: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 0.8 * EM,
  },
  strengthEntryGap: {
    marginTop: 1.2 * EM,
  },
  strengthBadge: {
    width: 2.7 * EM,
    height: 2.7 * EM,
    marginTop: 0.45 * EM,
    borderRadius: 1.35 * EM,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  strengthBadgeText: {
    color: BLUE,
    fontSize: 0.9 * EM,
    fontWeight: 600,
    lineHeight: 1,
  },
  strengthContent: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  strengthTitle: {
    marginTop: 0.35 * EM,
    fontSize: 1.3 * EM,
    fontWeight: 500,
    lineHeight: 1.8,
  },
  certificationEntryGap: {
    marginTop: 1.2 * EM,
  },
  certificationHead: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 0.8 * EM,
  },
  certificationName: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    fontSize: 1.3 * EM,
    fontWeight: 500,
    lineHeight: 1.8,
  },
  certificationYear: {
    flexShrink: 0,
  },
  certificationIssuer: {
    color: BLUE,
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1.2,
  },
  /* resume.html's Achievements list spaces Entries by 0.8em, never after the last. */
  achievementEntryGap: {
    marginTop: 0.8 * EM,
  },
  achievementTitle: {
    fontSize: 1.3 * EM,
    fontWeight: 500,
    lineHeight: 1.8,
  },
  skills: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 1.3 * EM,
    rowGap: 0.6 * EM,
  },
  skill: {
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1,
    borderBottomWidth: 0.1 * EM,
    borderBottomColor: INK,
    borderBottomStyle: "solid",
    /* padding-inline and padding-bottom are ems of the label's own size. */
    paddingLeft: 0.5 * CONTENT_TEXT_SIZE,
    paddingRight: 0.5 * CONTENT_TEXT_SIZE,
    paddingBottom: 0.2 * CONTENT_TEXT_SIZE,
  },
  body: {
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1.2,
  },
  bullets: {
    marginTop: 0.5 * EM,
    paddingLeft: 2.2 * EM,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 0.4 * EM,
  },
  bullet: {
    width: 1.2 * EM,
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1.2,
  },
  responsibilityText: {
    flexGrow: 1,
    fontSize: CONTENT_TEXT_SIZE,
    lineHeight: 1.2,
  },
  highlights: {
    marginTop: 0.5 * EM,
  },
  paragraph: {
    /* Keeps a blank line as high as one with text. */
    minHeight: 1.2 * CONTENT_TEXT_SIZE,
  },
  bulletContent: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  bold: {
    fontWeight: 700,
  },
  italic: {
    fontStyle: "italic",
  },
});

type IconName = "phone" | "at" | "link" | "pin" | "globe" | "calendar";

function Icon({ name }: { name: IconName }) {
  return (
    <Svg style={styles.icon} viewBox="0 0 24 24">
      <G
        fill="none"
        stroke={INK}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {name === "phone" && (
          <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        )}
        {name === "at" && (
          <>
            <Circle cx="12" cy="12" r="4" />
            <Path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
          </>
        )}
        {name === "link" && (
          <>
            <Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </>
        )}
        {name === "pin" && (
          <>
            <Path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <Circle cx="12" cy="10" r="3" />
          </>
        )}
        {name === "globe" && (
          <>
            <Circle cx="12" cy="12" r="10" />
            <Path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
            <Path d="M2 12h20" />
          </>
        )}
        {name === "calendar" && (
          <>
            <Path d="M8 2v4" />
            <Path d="M16 2v4" />
            <Rect x="3" y="4" width="18" height="18" rx="2" />
            <Path d="M3 10h18" />
            <Path d="M8 14h.01" />
            <Path d="M12 14h.01" />
            <Path d="M16 14h.01" />
            <Path d="M8 18h.01" />
            <Path d="M12 18h.01" />
            <Path d="M16 18h.01" />
          </>
        )}
      </G>
    </Svg>
  );
}

function ContactItem({ icon, children }: { icon: IconName; children: string }) {
  return (
    <View style={styles.contactItem}>
      <Icon name={icon} />
      <Text style={styles.contactText}>{children}</Text>
    </View>
  );
}

function MetaItem({ icon, children }: { icon: IconName; children: string }) {
  return (
    <View style={styles.metaItem}>
      <Icon name={icon} />
      <Text style={styles.contactText}>{children}</Text>
    </View>
  );
}

function hasContactDetails(personalInfo: PersonalInfo) {
  return Boolean(
    personalInfo.contactNumber ||
      personalInfo.email ||
      personalInfo.linkedIn ||
      personalInfo.location ||
      personalInfo.website
  );
}

function hasExperienceContent(entry: WorkExperience) {
  return Boolean(
    entry.jobTitle ||
      entry.employer ||
      entry.location ||
      entry.startDate ||
      entry.endDate ||
      entry.highlights ||
      visibleResponsibilities(entry.responsibilities).length > 0
  );
}

function hasEducationContent(entry: Education) {
  return Boolean(
    entry.program ||
      entry.institution ||
      entry.location ||
      entry.startDate ||
      entry.endDate ||
      entry.highlights
  );
}

function hasProjectContent(entry: Project) {
  return Boolean(
    entry.title ||
      entry.role ||
      entry.startDate ||
      entry.endDate ||
      descriptionHasText(entry.description)
  );
}

function hasStrengthContent(entry: Strength) {
  return Boolean(entry.title || entry.description);
}

function hasCertificationContent(entry: Certification) {
  return Boolean(entry.name || entry.issuer || entry.year);
}

function hasAchievementContent(entry: Achievement) {
  return Boolean(entry.award || entry.description);
}

function Paragraph({ paragraph }: { paragraph: DescriptionParagraph }) {
  return (
    <Text style={[styles.body, styles.paragraph]}>
      {paragraph.content?.map(({ text, marks = [] }, index) => (
        <Text key={index} style={marks.map(({ type }) => styles[type])}>
          {text}
        </Text>
      ))}
    </Text>
  );
}

function BulletRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bullet}>•</Text>
      {children}
    </View>
  );
}

function DescriptionContent({ description }: { description: Description }) {
  return description.content.map((block, index) => {
    if (block.type === "paragraph") return <Paragraph key={index} paragraph={block} />;

    const items = block.content.filter(item => item.content.some(paragraphHasText));

    return items.length > 0 ? (
      <View key={index} style={styles.bullets}>
        {items.map((item, itemIndex) => (
          <BulletRow key={itemIndex}>
            <View style={styles.bulletContent}>
              {item.content.map((paragraph, paragraphIndex) => (
                <Paragraph key={paragraphIndex} paragraph={paragraph} />
              ))}
            </View>
          </BulletRow>
        ))}
      </View>
    ) : null;
  });
}

function ExperienceEntry({ entry }: { entry: WorkExperience }) {
  const responsibilities = visibleResponsibilities(entry.responsibilities);
  const dateRange = entry.startDate
    ? formatDateRange(entry.startDate, entry.endDate, entry.isCurrent)
    : "";

  return (
    <View style={styles.entry} wrap={false}>
      {entry.jobTitle && <Text style={styles.entryTitle}>{entry.jobTitle}</Text>}
      {(entry.employer || dateRange || entry.location) && (
        <View style={styles.entryMetaRow}>
          {entry.employer ? (
            <Text style={styles.entrySubtitle}>{entry.employer}</Text>
          ) : (
            <Text style={styles.entrySubtitle} />
          )}
          <View style={styles.entryMeta}>
            {dateRange && <MetaItem icon="calendar">{dateRange}</MetaItem>}
            {entry.location && <MetaItem icon="pin">{entry.location}</MetaItem>}
          </View>
        </View>
      )}
      {responsibilities.length > 0 && (
        <View style={styles.bullets}>
          {responsibilities.map((responsibility, index) => (
            <BulletRow key={index}>
              <Text style={styles.responsibilityText}>{responsibility}</Text>
            </BulletRow>
          ))}
        </View>
      )}
      {entry.highlights && (
        <Text style={[styles.body, styles.highlights]}>{entry.highlights}</Text>
      )}
    </View>
  );
}

function EducationEntry({ entry, first }: { entry: Education; first: boolean }) {
  const dateRange = entry.startDate
    ? formatDateRange(entry.startDate, entry.endDate, entry.isCurrent)
    : "";

  return (
    <View style={first ? undefined : styles.educationEntryGap} wrap={false}>
      {entry.program && <Text style={styles.entryTitle}>{entry.program}</Text>}
      {(entry.institution || dateRange || entry.location) && (
        <View style={styles.entryMetaRow}>
          {entry.institution ? (
            <Text style={[styles.entrySubtitle, styles.educationSubtitle]}>
              {entry.institution}
            </Text>
          ) : (
            <Text style={styles.entrySubtitle} />
          )}
          <View style={styles.educationMeta}>
            {dateRange && <MetaItem icon="calendar">{dateRange}</MetaItem>}
            {entry.location && <MetaItem icon="pin">{entry.location}</MetaItem>}
          </View>
        </View>
      )}
      {entry.highlights && (
        <Text style={[styles.body, styles.highlights]}>{entry.highlights}</Text>
      )}
    </View>
  );
}

function ProjectEntry({ entry, first }: { entry: Project; first: boolean }) {
  const dateRange = entry.startDate
    ? formatProjectDateRange(entry.startDate, entry.endDate, entry.isCurrent)
    : "";

  return (
    <View style={first ? undefined : styles.projectEntryGap} wrap={false}>
      {(entry.title || dateRange) && (
        <View style={styles.projectHead}>
          <View style={styles.projectTitleColumn}>
            {entry.title && <Text style={styles.entryTitle}>{entry.title}</Text>}
          </View>
          {dateRange && (
            <View style={styles.projectDate}>
              <MetaItem icon="calendar">{dateRange}</MetaItem>
            </View>
          )}
        </View>
      )}
      {entry.role && (
        <Text style={[styles.entrySubtitle, styles.projectRole]}>
          {entry.role}
        </Text>
      )}
      {descriptionHasText(entry.description) && (
        <View style={styles.projectDescription}>
          <DescriptionContent description={entry.description} />
        </View>
      )}
    </View>
  );
}

function StrengthEntry({
  entry,
  index,
}: {
  entry: Strength;
  index: number;
}) {
  return (
    <View
      style={
        index === 0
          ? styles.strengthEntry
          : [styles.strengthEntry, styles.strengthEntryGap]
      }
      wrap={false}
    >
      <View style={styles.strengthBadge}>
        <Text style={styles.strengthBadgeText}>{String(index + 1)}</Text>
      </View>
      <View style={styles.strengthContent}>
        {entry.title && <Text style={styles.strengthTitle}>{entry.title}</Text>}
        {entry.description && (
          <Text style={styles.body}>{entry.description}</Text>
        )}
      </View>
    </View>
  );
}

function CertificationItem({
  entry,
  first,
}: {
  entry: Certification;
  first: boolean;
}) {
  return (
    <View style={first ? undefined : styles.certificationEntryGap} wrap={false}>
      {(entry.name || entry.year) && (
        <View style={styles.certificationHead}>
          {/* Always render the name Text (empty if blank) so the year stays right-aligned. */}
          <Text style={styles.certificationName}>{entry.name}</Text>
          {entry.year && (
            <View style={styles.certificationYear}>
              <MetaItem icon="calendar">{entry.year}</MetaItem>
            </View>
          )}
        </View>
      )}
      {entry.issuer && (
        <Text style={styles.certificationIssuer}>{entry.issuer}</Text>
      )}
    </View>
  );
}

function AchievementEntry({
  entry,
  first,
}: {
  entry: Achievement;
  first: boolean;
}) {
  return (
    <View style={first ? undefined : styles.achievementEntryGap} wrap={false}>
      {entry.award && (
        <Text style={styles.achievementTitle}>{entry.award}</Text>
      )}
      {entry.description && (
        <Text style={styles.body}>{entry.description}</Text>
      )}
    </View>
  );
}

export function ResumeDocument({ resume, pageSize }: TemplateDocumentProps) {
  const {
    personalInfo,
    workExperience,
    education,
    projects,
    strengths,
    certifications,
    skills,
    achievements,
  } = resume;
  const experienceEntries = workExperience.filter(hasExperienceContent);
  const educationEntries = education.filter(hasEducationContent);
  const projectEntries = projects.filter(hasProjectContent);
  const strengthEntries = strengths.filter(hasStrengthContent);
  const certificationEntries = certifications.filter(hasCertificationContent);
  const skillEntries = visibleSkills(skills);
  const achievementEntries = achievements.filter(hasAchievementContent);

  return (
    <Document title="Resume" author="RESU.ME" language="en">
      <Page size={pageSize} style={styles.page} wrap>
        <View style={styles.header}>
          {hasName(personalInfo) && (
            <Text style={styles.name}>
              {[personalInfo.firstName, personalInfo.middleName, personalInfo.lastName]
                .filter(Boolean)
                .join(" ")}
            </Text>
          )}
          {personalInfo.jobTitle && (
            <Text style={styles.position}>{personalInfo.jobTitle}</Text>
          )}
          {hasContactDetails(personalInfo) && (
            <View style={styles.contactRow}>
              {personalInfo.contactNumber && (
                <ContactItem icon="phone">{personalInfo.contactNumber}</ContactItem>
              )}
              {personalInfo.email && (
                <ContactItem icon="at">{personalInfo.email}</ContactItem>
              )}
              {personalInfo.linkedIn && (
                <ContactItem icon="link">{personalInfo.linkedIn}</ContactItem>
              )}
              {personalInfo.location && (
                <ContactItem icon="pin">{personalInfo.location}</ContactItem>
              )}
              {personalInfo.website && (
                <ContactItem icon="globe">{personalInfo.website}</ContactItem>
              )}
            </View>
          )}
        </View>

        <View style={styles.columns}>
          <View style={styles.leftColumn}>
            {personalInfo.summary && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 3}>
                  Summary
                </Text>
                <Text style={styles.body}>{personalInfo.summary}</Text>
              </View>
            )}

            {experienceEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 8}>
                  Experience
                </Text>
                {experienceEntries.map((entry, index) => (
                  <ExperienceEntry key={index} entry={entry} />
                ))}
              </View>
            )}

            {educationEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 6}>
                  Education
                </Text>
                {educationEntries.map((entry, index) => (
                  <EducationEntry key={index} entry={entry} first={index === 0} />
                ))}
              </View>
            )}

            {projectEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 6}>
                  Projects
                </Text>
                {projectEntries.map((entry, index) => (
                  <ProjectEntry key={index} entry={entry} first={index === 0} />
                ))}
              </View>
            )}
          </View>
          <View style={styles.rightColumn}>
            {strengthEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 4}>
                  Strengths
                </Text>
                {strengthEntries.map((entry, index) => (
                  <StrengthEntry key={index} entry={entry} index={index} />
                ))}
              </View>
            )}

            {certificationEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 4}>
                  Certifications
                </Text>
                {certificationEntries.map((entry, index) => (
                  <CertificationItem
                    key={index}
                    entry={entry}
                    first={index === 0}
                  />
                ))}
              </View>
            )}

            {skillEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 4}>
                  Skills
                </Text>
                <View style={styles.skills}>
                  {skillEntries.map((skill, index) => (
                    <Text key={index} style={styles.skill}>
                      {skill}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {achievementEntries.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} minPresenceAhead={1.6 * EM * 4}>
                  Achievements
                </Text>
                {achievementEntries.map((entry, index) => (
                  <AchievementEntry
                    key={index}
                    entry={entry}
                    first={index === 0}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
}
