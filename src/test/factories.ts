import { vi } from "vitest";
import type { ResumeContextType } from "@/ResumeContext";
import type { PersonalInfo, WorkExperience } from "@/types";

export function makePersonalInfo(overrides: Partial<PersonalInfo> = {}): PersonalInfo {
  return {
    firstName: "Ada",
    middleName: "",
    lastName: "Lovelace",
    jobTitle: "Software Engineer",
    email: "ada@example.com",
    contactNumber: "+1 555 0100",
    location: "London, UK",
    linkedIn: "linkedin.com/in/ada",
    website: "ada.example.com",
    summary: "Test summary.",
    ...overrides,
  };
}

export function makeWorkExperienceEntry(
  overrides: Partial<WorkExperience> = {}
): WorkExperience {
  return {
    jobTitle: "Senior Engineer",
    employer: "Analytical Engines Ltd",
    location: "London, UK",
    startDate: "2020-01-01",
    endDate: "2023-01-01",
    isCurrent: false,
    responsibilities: ["Led the compiler team."],
    highlights: "Shipped the difference engine.",
    ...overrides,
  };
}

export function makeResumeContext(
  overrides: Partial<ResumeContextType> = {}
): ResumeContextType {
  return {
    personalInfo: makePersonalInfo(),
    setPersonalInfo: vi.fn(),
    workExperience: [],
    setWorkExperience: vi.fn(),
    ...overrides,
  };
}
