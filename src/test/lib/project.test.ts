import { describe, expect, it } from "vitest";
import {
  createProjectEntry,
  formatProjectDateRange,
  todayAsDateValue,
} from "@/lib/project";

describe("createProjectEntry", () => {
  it("creates a blank entry", () => {
    expect(createProjectEntry()).toEqual({
      title: "",
      role: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: { type: "doc", content: [{ type: "paragraph" }] },
    });
  });

  it("applies overrides", () => {
    expect(
      createProjectEntry({ title: "Launch Campaign", isCurrent: true })
    ).toMatchObject({
      title: "Launch Campaign",
      isCurrent: true,
      role: "",
    });
  });
});

describe("formatProjectDateRange", () => {
  it("shows the month and year of the start and end dates", () => {
    expect(formatProjectDateRange("2022-01-01", "2022-11-01", false)).toBe(
      "Jan 2022 - Nov 2022"
    );
  });

  it("shows Present while the project is current", () => {
    expect(formatProjectDateRange("2023-03-01", "", true)).toBe(
      "Mar 2023 - Present"
    );
  });

  it("shows only the start month and year when there is no end date", () => {
    expect(formatProjectDateRange("2022-01-01", "", false)).toBe("Jan 2022");
  });
});

describe("todayAsDateValue", () => {
  it("formats a date as YYYY-MM-DD with zero padding", () => {
    expect(todayAsDateValue(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(todayAsDateValue(new Date(2026, 11, 29))).toBe("2026-12-29");
  });
});
