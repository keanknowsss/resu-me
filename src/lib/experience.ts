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
    highlights: "",
    responsibilities: [],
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

export function visibleResponsibilities(responsibilities: string[] = []): string[] {
  return responsibilities.filter(responsibility => responsibility.trim() !== "");
}
