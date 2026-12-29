export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** A date input's value as its month and year, or the year alone without a month. */
export function formatMonthYear(
  date: string,
  monthName: (month: string) => string = month => month
): string {
  const year = date.substring(0, 4);
  const month = MONTHS[Number(date.substring(5, 7)) - 1];

  return month ? `${monthName(month)} ${year}` : year;
}

export type DateValues = { startDate: string, endDate: string, isCurrent: boolean };

/** Both dates filled in, out of order. A Current role has no End Date to be wrong. */
export const isEndDateWrong = ({ startDate, endDate, isCurrent }: DateValues) =>
  !isCurrent &&
  startDate !== "" &&
  endDate !== "" &&
  // As numbers: a date input accepts years of more than four digits.
  endDate.localeCompare(startDate, "en", { numeric: true }) < 0;

/** The End Date the resume shows: none when it is wrong, though the Resume keeps it. */
export const shownEndDate = (entry: DateValues) => (isEndDateWrong(entry) ? "" : entry.endDate);

/** The years a folded Entry shows, in one when both fall in it. */
export function yearsText(entry: DateValues) {
  const start = entry.startDate.substring(0, 4);

  if (entry.isCurrent) return start && `${start} - Present`;

  const end = shownEndDate(entry).substring(0, 4);

  return start && end && start !== end ? `${start} - ${end}` : start || end;
}

/** A start and end date, each written by `format`; "Present" for a Current role. */
export function formatRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  format: (date: string) => string
): string {
  const start = format(startDate);

  if (isCurrent) return `${start} - Present`;

  const end = format(shownEndDate({ startDate, endDate, isCurrent }));

  return end ? `${start} - ${end}` : start;
}
