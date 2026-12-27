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

/** A start and end date, each written by `format`; "Present" for a Current role. */
export function formatRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  format: (date: string) => string
): string {
  const start = format(startDate);

  if (isCurrent) return `${start} - Present`;

  const end = format(endDate);

  return end ? `${start} - ${end}` : start;
}
