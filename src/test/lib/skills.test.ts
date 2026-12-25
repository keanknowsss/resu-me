// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { createSkillEntry, visibleSkills } from "@/lib/skills";

function skillsFromReference(): string[] {
  const html = readFileSync(
    new URL("../../../templates/resume.html", import.meta.url),
    "utf8"
  );

  return [...html.matchAll(/<li class="skills-list">(.*?)<\/li>/g)].map(
    match => match[1].replace(/&amp;/g, "&")
  );
}

describe("createSkillEntry", () => {
  it("creates a blank Skill", () => {
    expect(createSkillEntry()).toBe("");
  });

  it("trims a Skill label", () => {
    expect(createSkillEntry("  Analyst Relations  ")).toBe("Analyst Relations");
  });
});

describe("visibleSkills", () => {
  it("trims labels and drops blank Skills", () => {
    expect(
      visibleSkills([" Media Relations ", "", "  ", "Analyst Relations"])
    ).toEqual(["Media Relations", "Analyst Relations"]);
  });
});

describe("Sample resume Skills", () => {
  it("match the resume.html reference", () => {
    expect(sampleResume.skills).toEqual(skillsFromReference());
  });
});
