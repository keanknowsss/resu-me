import type { PersonalInfo } from "@/types";

type NameParts = Pick<PersonalInfo, "firstName" | "middleName" | "lastName">;

export function hasName({ firstName, middleName, lastName }: NameParts): boolean {
  return Boolean(firstName || middleName || lastName);
}
