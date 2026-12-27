import type { Language } from "@/types";

export function createLanguageEntry(overrides: Partial<Language> = {}): Language {
  return {
    name: "",
    proficiency: "",
    ...overrides,
  };
}
