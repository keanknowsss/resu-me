import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { createSkillEntry, visibleSkills } from "@/lib/skills";

describe("createSkillEntry", () => {
  it("creates a blank Skill", () => {
    expect(createSkillEntry()).toBe("");
  });
});

describe("visibleSkills", () => {
  it("drops blank Skills", () => {
    expect(visibleSkills(["Media Relations", "", "  ", "Analyst Relations"])).toEqual([
      "Media Relations",
      "Analyst Relations",
    ]);
  });
});

describe("Sample resume Skills", () => {
  it("match the resume.html reference", () => {
    expect(sampleResume.skills).toEqual([
      "Media Relations",
      "Crisis Communications",
      "Executive Positioning",
      "Message Development",
      "Analyst Relations",
      "Content Strategy",
      "Team Leadership",
      "Budget Management",
      "Stakeholder Engagement",
      "Social Media Strategy",
      "Measurement & Reporting",
      "Event Management",
    ]);
  });
});
