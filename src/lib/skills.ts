import type { Skill, Skills } from "@/types";

export function createSkillEntry(): Skill {
  return "";
}

/** Drops blank entries so the Preview never renders an empty chip. */
export function visibleSkills(skills: Skills): Skills {
  return skills.filter(skill => skill.trim().length > 0);
}
