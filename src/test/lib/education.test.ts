import { describe, expect, it } from "vitest";
import { createDescription } from "@/lib/description";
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
      description: createDescription(),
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
