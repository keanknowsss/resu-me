import { describe, expect, it } from "vitest";
import { resumeFilename } from "@/lib/resumeFilename";

describe("resumeFilename", () => {
  it("names the file after the person", () => {
    expect(resumeFilename({ firstName: "Ada", lastName: "Lovelace" })).toBe(
      "Ada-Lovelace-Resume.pdf"
    );
  });

  it("falls back to Resume.pdf without a name", () => {
    expect(resumeFilename({ firstName: "", lastName: "" })).toBe("Resume.pdf");
    expect(resumeFilename({ firstName: "   ", lastName: "  " })).toBe("Resume.pdf");
  });

  it("uses whichever name part is filled in", () => {
    expect(resumeFilename({ firstName: "Ada", lastName: "" })).toBe(
      "Ada-Resume.pdf"
    );
    expect(resumeFilename({ firstName: "", lastName: "Lovelace" })).toBe(
      "Lovelace-Resume.pdf"
    );
  });

  it("keeps the filename safe", () => {
    expect(resumeFilename({ firstName: "Ada / King", lastName: "Love:lace" })).toBe(
      "Ada-King-Love-lace-Resume.pdf"
    );
  });
});
