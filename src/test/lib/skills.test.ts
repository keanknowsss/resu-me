// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { createSkillEntry, groupSkills, visibleSkills } from "@/lib/skills";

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
    expect(createSkillEntry()).toEqual({ label: "", category: "" });
  });
});

describe("visibleSkills", () => {
  it("trims labels and drops blank Skills", () => {
    const skills = [" Media Relations ", "", "  ", "Analyst Relations"].map(label =>
      createSkillEntry({ label })
    );

    expect(visibleSkills(skills).map(skill => skill.label)).toEqual([
      "Media Relations",
      "Analyst Relations",
    ]);
  });
});

describe("groupSkills", () => {
  const skills = (...pairs: Array<[string, string]>) =>
    pairs.map(([label, category]) => createSkillEntry({ label, category }));

  it("groups by category in the order each was first used, uncategorised first", () => {
    expect(
      groupSkills(
        skills(
          ["PHP", "Backend"],
          ["Vue.js", "Frontend"],
          ["Git", ""],
          ["Laravel", "Backend"],
          ["Bruno", ""]
        )
      )
    ).toEqual([
      { category: "", labels: ["Git", "Bruno"] },
      { category: "Backend", labels: ["PHP", "Laravel"] },
      { category: "Frontend", labels: ["Vue.js"] },
    ]);
  });

  it("trims categories and leaves out blank Skills and the categories only they have", () => {
    expect(
      groupSkills(
        skills([" ", "Mobile"], [" PHP ", " Backend "], ["Laravel", "Backend"], ["Git", "  "])
      )
    ).toEqual([
      { category: "", labels: ["Git"] },
      { category: "Backend", labels: ["PHP", "Laravel"] },
    ]);
  });
});

describe("Sample resume Skills", () => {
  it("match the resume.html reference", () => {
    expect(sampleResume.skills.map(skill => skill.label)).toEqual(skillsFromReference());
  });
});
