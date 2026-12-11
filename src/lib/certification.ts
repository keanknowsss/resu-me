import type { Certification } from "@/types";

export function createCertificationEntry(
  overrides: Partial<Certification> = {}
): Certification {
  return {
    name: "",
    issuer: "",
    year: "",
    ...overrides,
  };
}
