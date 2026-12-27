import { formatRange } from "@/lib/date";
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
  return formatRange(startDate, endDate, isCurrent, date => date.substring(0, 4));
}
