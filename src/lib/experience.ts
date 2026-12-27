import { createDescription } from "@/lib/description";
import type { WorkExperience } from "@/types";

export function createWorkExperienceEntry(
  overrides: Partial<WorkExperience> = {}
): WorkExperience {
  return {
    jobTitle: "",
    employer: "",
    location: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: createDescription(),
    ...overrides,
  };
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean
): string {
  const startYear = startDate.substring(0, 4);

  if (isCurrent) return `${startYear} - Present`;

  const endYear = endDate.substring(0, 4);

  return endYear ? `${startYear} - ${endYear}` : startYear;
}
