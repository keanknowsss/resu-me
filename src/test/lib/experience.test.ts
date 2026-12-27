import { describe, expect, it } from "vitest";
import { createDescription } from "@/lib/description";
import {
  createWorkExperienceEntry,
  formatDateRange,
} from "@/lib/experience";

describe("formatDateRange", () => {
  it("shows the years of the start and end dates", () => {
    expect(formatDateRange("2019-09-12", "2023-03-01", false)).toBe("2019 - 2023");
  });

  it("shows Present while the role is current", () => {
    expect(formatDateRange("2019-09-12", "", true)).toBe("2019 - Present");
  });

  it("shows only the start year when there is no end date", () => {
    expect(formatDateRange("2019-09-12", "", false)).toBe("2019");
  });
});

describe("createWorkExperienceEntry", () => {
  it("creates a blank entry", () => {
    expect(createWorkExperienceEntry()).toEqual({
      jobTitle: "",
      employer: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: createDescription(),
    });
  });

  it("applies overrides", () => {
    expect(
      createWorkExperienceEntry({ jobTitle: "Engineer", isCurrent: true })
    ).toMatchObject({
      jobTitle: "Engineer",
      isCurrent: true,
      employer: "",
    });
  });
});
