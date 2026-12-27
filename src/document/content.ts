import { descriptionHasText } from "@/lib/description";
import type { Education, Project, WorkExperience } from "@/types";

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
