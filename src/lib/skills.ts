import type { Skill, Skills } from "@/types";

export function createSkillEntry(label = ""): Skill {
  return label.trim();
}

/**
 * Trims each label and drops blank ones, so the Preview and the Export never
 * render an empty or padded chip.
 */
export function visibleSkills(skills: Skills): Skills {
  return skills.map(skill => skill.trim()).filter(Boolean);
}
