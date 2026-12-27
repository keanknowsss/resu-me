import { createDescription } from "@/lib/description";
import type { Project } from "@/types";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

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

function formatMonthYear(date: string): string {
  const year = date.substring(0, 4);
  const month = MONTHS[Number(date.substring(5, 7)) - 1];

  return month ? `${month} ${year}` : year;
}

export function formatProjectDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean
): string {
  const start = formatMonthYear(startDate);

  if (isCurrent) return `${start} - Present`;

  const end = formatMonthYear(endDate);

  return end ? `${start} - ${end}` : start;
}
