import type { PersonalInfo } from "@/types";

type NameParts = Pick<PersonalInfo, "firstName" | "lastName">;

const ILLEGAL_FILENAME_CHARACTERS = /[\\/:*?"<>|]/g;

function namePart(value: string): string {
  return value
    .trim()
    .replace(ILLEGAL_FILENAME_CHARACTERS, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * The name the Export downloads under: <First>-<Last>-Resume.pdf, or
 * Resume.pdf when the person has no name yet.
 */
export function resumeFilename({ firstName, lastName }: NameParts): string {
  const name = [firstName, lastName]
    .map(namePart)
    .filter(Boolean)
    .join("-");

  return name ? `${name}-Resume.pdf` : "Resume.pdf";
}
