import { describe, expect, it } from "vitest";
import { createEducationEntry } from "@/lib/education";

describe("createEducationEntry", () => {
  it("creates a blank entry", () => {
    expect(createEducationEntry()).toEqual({
      program: "",
      institution: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      highlights: "",
    });
  });

  it("applies overrides", () => {
    expect(
      createEducationEntry({ program: "BSc Computer Science", isCurrent: true })
    ).toMatchObject({
      program: "BSc Computer Science",
      isCurrent: true,
      institution: "",
    });
  });
});
