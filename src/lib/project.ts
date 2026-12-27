import { createDescription } from "@/lib/description";
import { formatMonthYear, formatRange } from "@/lib/date";
import type { Project } from "@/types";

/** Keeps a Title to a few lines beside the dates in Classic. */
export const PROJECT_TITLE_MAX_LENGTH = 80;

export function createProjectEntry(
  overrides: Partial<Project> = {}
): Project {
  return {
    title: "",
    role: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: createDescription(),
    ...overrides,
  };
}

/** Today's local date in the value format of a date input (YYYY-MM-DD). */
export function todayAsDateValue(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatProjectDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean
): string {
  return formatRange(startDate, endDate, isCurrent, date =>
    formatMonthYear(date, month => month.slice(0, 3))
  );
}
