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
 * The place of the Skill shown just before (-1) or after (1) this one, or undefined
 * at either end. With categories, only the Skills of its own are shown with it.
 */
export function neighbourSkill(skills: Skills, index: number, step: -1 | 1, categorised: boolean) {
  const inGroup = isInCategory(skills[index].category.trim());
  const shown = skills.flatMap((skill, i) => (!categorised || inGroup(skill) ? [i] : []));

  return shown[shown.indexOf(index) + step];
}

export function swapSkills(skills: Skills, one: number, other: number): Skills {
  return skills.map((skill, i) => (i === one ? skills[other] : i === other ? skills[one] : skill));
}

/** Puts the Skill last among those of `category`, and says where it landed. */
export function moveToCategory(skills: Skills, index: number, category: string) {
  const rest = skills.filter((_, i) => i !== index);
  const last = rest.map(isInCategory(category)).lastIndexOf(true);
  const to = last === -1 ? rest.length : last + 1;

  rest.splice(to, 0, { ...skills[index], category });

  return { skills: rest, index: to };
}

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
