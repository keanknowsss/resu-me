import type { Skill, Skills } from "@/types";

export function createSkillEntry(overrides: Partial<Skill> = {}): Skill {
  return { label: "", category: "", ...overrides };
}

/**
 * Trims each Skill and drops those without a label, so the Preview and the Export never
 * render an empty or padded chip.
 */
export function visibleSkills(skills: Skills): Skills {
  return skills
    .map(skill => ({ label: skill.label.trim(), category: skill.category.trim() }))
    .filter(skill => skill.label);
}

/** Returns a check for whether a Skill is in a category, "" being none. */
export const isInCategory = (category: string) => (skill: Skill) =>
  skill.category.trim() === category;

/** Each category in use, in the order it was first used. */
export const skillCategories = (skills: Skills): string[] => [
  ...new Set(skills.map(skill => skill.category.trim()).filter(Boolean)),
];

/** The category with this name, however it is capitalised. */
export const findCategory = (categories: string[], name: string) =>
  categories.find(category => category.toLowerCase() === name.toLowerCase());

/**
 * The visible Skills' labels by category, in the order each category was first
 * used. The uncategorised group, "", comes first.
 */
export function groupSkills(skills: Skills): Array<{ category: string, labels: string[] }> {
  const groups = new Map<string, string[]>([["", []]]);

  for (const { label, category } of visibleSkills(skills)) {
    const labels = groups.get(category);

    if (labels) labels.push(label);
    else groups.set(category, [label]);
  }

  return Array.from(groups, ([category, labels]) => ({ category, labels }))
    .filter(group => group.labels.length > 0);
}
