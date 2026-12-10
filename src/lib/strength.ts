import type { Strength } from "@/types";

/** Maximum number of Strengths shown on a Resume. */
export const MAX_STRENGTHS = 3;

export function createStrengthEntry(
  overrides: Partial<Strength> = {}
): Strength {
  return {
    title: "",
    description: "",
    ...overrides,
  };
}
