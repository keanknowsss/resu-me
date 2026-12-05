import { describe, expect, it } from "vitest";
import {
  createWorkExperienceEntry,
  formatDateRange,
  visibleResponsibilities,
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

describe("visibleResponsibilities", () => {
  it("drops blank responsibilities and keeps the rest in order", () => {
    expect(
      visibleResponsibilities(["Led a team.", "   ", "", "Shipped a product."])
    ).toEqual(["Led a team.", "Shipped a product."]);
  });

  it("returns an empty list when there are no responsibilities", () => {
    expect(visibleResponsibilities()).toEqual([]);
  });

  it("does not change the original list", () => {
    const responsibilities = ["", "Led a team."];

    visibleResponsibilities(responsibilities);

    expect(responsibilities).toEqual(["", "Led a team."]);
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
      highlights: "",
      responsibilities: [],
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

  it("gives every entry its own responsibilities list", () => {
    const first = createWorkExperienceEntry();
    const second = createWorkExperienceEntry();

    first.responsibilities?.push("Led a team.");

    expect(second.responsibilities).toEqual([]);
  });
});
