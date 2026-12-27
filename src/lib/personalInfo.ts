import type { PersonalInfo } from "@/types";

type NameParts = Pick<PersonalInfo, "firstName" | "middleName" | "lastName">;

export function createPersonalInfo(
  overrides: Partial<PersonalInfo> = {}
): PersonalInfo {
  return {
    firstName: "",
    lastName: "",
    middleName: "",
    jobTitle: "",
    email: "",
    contactNumber: "",
    location: "",
    linkedIn: "",
    website: "",
    additionalWebsites: [],
    summary: "",
    ...overrides,
  };
}

export function hasName({ firstName, middleName, lastName }: NameParts): boolean {
  return Boolean(firstName || middleName || lastName);
}
