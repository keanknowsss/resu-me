import { vi } from "vitest";
import type { ResumeContextType } from "@/ResumeContext";
import type { Education, PersonalInfo, Resume, WorkExperience } from "@/types";

export type PartialResume = {
  personalInfo?: Partial<PersonalInfo>;
  workExperience?: Array<Partial<WorkExperience>>;
  education?: Array<Partial<Education>>;
};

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

export function makeEducationEntry(
  overrides: Partial<Education> = {}
): Education {
  return {
    program: "BSc Computer Science",
    institution: "University of London",
    location: "London, UK",
    startDate: "2015-09-01",
    endDate: "2018-06-01",
    isCurrent: false,
    highlights: "",
    ...overrides,
  };
}

export function makeResume(overrides: PartialResume = {}): Resume {
  return {
    personalInfo: makePersonalInfo(overrides.personalInfo),
    workExperience: (overrides.workExperience ?? []).map(entry =>
      makeWorkExperienceEntry(entry)
    ),
    education: (overrides.education ?? []).map(entry => makeEducationEntry(entry)),
  };
}

export function makeResumeContext(
  overrides: Partial<ResumeContextType> = {}
): ResumeContextType {
  return {
    resume: makeResume(),
    updateSection: vi.fn(),
    ...overrides,
  };
}
