import type { Education } from "@/types";

export function createEducationEntry(
  overrides: Partial<Education> = {}
): Education {
  return {
    program: "",
    institution: "",
    location: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    highlights: "",
    ...overrides,
  };
}
