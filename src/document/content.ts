import { descriptionHasText } from "@/lib/description";
import type { Description, Education, Project, WorkExperience } from "@/types";

// Whether an Entry has anything for a document to draw.

export function hasExperienceContent(entry: WorkExperience) {
  return Boolean(
    entry.jobTitle ||
      entry.employer ||
      entry.location ||
      entry.startDate ||
      entry.endDate ||
      descriptionHasText(entry.description)
  );
}

export function hasEducationContent(entry: Education) {
  return Boolean(
    entry.program ||
      entry.institution ||
      entry.location ||
      entry.startDate ||
      entry.endDate ||
      descriptionHasText(entry.description)
  );
}

export function hasProjectContent(entry: Project) {
  return Boolean(
    entry.title ||
      entry.role ||
      entry.startDate ||
      entry.endDate ||
      descriptionHasText(entry.description)
  );
}

/** The text of each paragraph and bullet. */
export const paragraphTexts = ({ content }: Description) =>
  content
    .flatMap(block =>
      block.type === "paragraph" ? [block] : block.content.flatMap(item => item.content)
    )
    .map(paragraph => paragraph.content?.map(run => run.text).join("") ?? "");

/**
 * The most height that texts wrapped to `width` could take. react-pdf loses the
 * lines of an Entry that is taller than a Page and can't wrap.
 *
 * shortcut: counts every letter a full em wide, about twice the usual, so an
 * Entry of about half a Page of text may be split though it would fit. Measure
 * the laid-out text if that matters.
 */
export const estimateHeight = (
  texts: string[],
  { width, fontSize, line, gap = 0 }: Record<"width" | "fontSize" | "line", number> & { gap?: number }
) =>
  texts.reduce(
    (sum, text) =>
      sum + Math.max(1, Math.ceil((text.length * fontSize) / width)) * line + gap,
    0
  );
