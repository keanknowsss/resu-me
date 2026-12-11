import type { Achievement } from "@/types";

export function createAchievementEntry(
  overrides: Partial<Achievement> = {}
): Achievement {
  return {
    award: "",
    description: "",
    ...overrides,
  };
}
