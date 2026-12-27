import { StyleSheet } from "@react-pdf/renderer";
import { SlateDocument } from "@/document/SlateDocument";
import type { SlateStyles } from "@/document/SlateDocument";
import type { TemplateDocumentProps } from "@/types";

// Accent follows resume_3.html: Slate's layout, with what differs here.
const ACCENT = "#fc5801";
const GUTTER = 30;
const HEADING_SIZE = 11;

const heading = {
  /* react-pdf gives a Text's border no width of its own. */
  paddingLeft: 9 + 2.25,
  borderLeftWidth: 2.25,
  borderLeftColor: ACCENT,
  borderLeftStyle: "solid",
  fontSize: HEADING_SIZE,
  lineHeight: 16 / HEADING_SIZE,
  textTransform: "uppercase",
  /* resume_3.html has 0.16em, but from 0.102em PDF readers see a space between every letter. */
  letterSpacing: 0.1 * HEADING_SIZE,
} as const;

/* The column's blocks flow, where Slate gives them minimum heights. The gaps are tuned to
   where resume_3.html puts its baselines, so they differ a little from its CSS. */
const overrides: SlateStyles = StyleSheet.create({
  nameBlock: {
    marginTop: 53.4 - 71.2,
    paddingHorizontal: GUTTER,
  },
  professionBlock: {
    paddingHorizontal: GUTTER,
  },
  /* The gap is on the text, so that a missing job title leaves none. */
  profession: {
    marginTop: 12.7,
    fontSize: 8,
    lineHeight: 1.5,
    letterSpacing: 0.1 * 8,
    textTransform: "uppercase",
  },
  rule: {
    height: 2,
    marginTop: 15,
    marginBottom: 18.3,
    marginHorizontal: GUTTER,
    backgroundColor: ACCENT,
  },
  contact: {
    paddingBottom: 29.2,
    paddingHorizontal: GUTTER,
  },
  band: {
    ...heading,
    marginHorizontal: GUTTER,
  },
  columnSectionGap: {
    marginTop: 27.7,
  },
  links: {
    marginTop: 14 - 2 - 5.05,
    paddingHorizontal: GUTTER,
  },
  columnBody: {
    marginTop: 12.3,
    paddingHorizontal: GUTTER,
  },
  summary: {
    marginBottom: 19.8,
    fontWeight: 700,
  },
  sectionGap: {
    marginTop: 23.7,
  },
  sectionTitle: {
    ...heading,
    marginBottom: 11.45,
  },
});

export function AccentDocument(props: TemplateDocumentProps) {
  return <SlateDocument {...props} overrides={overrides} />;
}
