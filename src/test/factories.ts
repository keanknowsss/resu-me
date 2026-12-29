import { vi } from "vitest";
import { classic } from "@/document/classic";
import { createBulletedDescription, createDescription } from "@/lib/description";
import { createLanguageEntry } from "@/lib/language";
import { createSkillEntry } from "@/lib/skills";
import type { ResumeContextType } from "@/ResumeContext";
import type {
  Achievement,
  Certification,
  Education,
  Language,
  PersonalInfo,
  Project,
  Resume,
  Skill,
  Strength,
  WorkExperience,
} from "@/types";

export type PartialResume = {
  personalInfo?: Partial<PersonalInfo>;
  workExperience?: Array<Partial<WorkExperience>>;
  education?: Array<Partial<Education>>;
  projects?: Array<Partial<Project>>;
  strengths?: Array<Partial<Strength>>;
  certifications?: Array<Partial<Certification>>;
  skills?: Array<Partial<Skill>>;
  languages?: Array<Partial<Language>>;
  achievements?: Array<Partial<Achievement>>;
};

/** One run of a Description's text. */
export const textRun = (text: string, ...marks: Array<"bold" | "italic">) => ({
  type: "text" as const,
  marks: marks.map(type => ({ type })),
  text,
});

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
    additionalWebsites: [],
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
    description: createBulletedDescription(
      ["Led the compiler team."],
      "Shipped the difference engine."
    ),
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
    description: createDescription(),
    ...overrides,
  };
}

export function makeProjectEntry(overrides: Partial<Project> = {}): Project {
  return {
    title: "Difference Engine",
    role: "Lead Engineer",
    startDate: "2020-03-01",
    endDate: "2021-09-01",
    isCurrent: false,
    description: createDescription(
      "Built a mechanical calculator for polynomial functions."
    ),
    ...overrides,
  };
}

export function makeStrengthEntry(overrides: Partial<Strength> = {}): Strength {
  return {
    title: "Systems Thinking",
    description: "Designs reliable architectures that scale across teams.",
    ...overrides,
  };
}

export function makeCertificationEntry(
  overrides: Partial<Certification> = {}
): Certification {
  return {
    name: "Certified Systems Architect",
    issuer: "Institution of Engineering",
    year: "2022",
    ...overrides,
  };
}

export function makeLanguageEntry(overrides: Partial<Language> = {}): Language {
  return createLanguageEntry({
    name: "French",
    proficiency: "Limited Working Proficiency",
    ...overrides,
  });
}

export function makeAchievementEntry(
  overrides: Partial<Achievement> = {}
): Achievement {
  return {
    award: "Engineer of the Year",
    description: "Recognized for leading the difference engine program.",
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
    projects: (overrides.projects ?? []).map(entry => makeProjectEntry(entry)),
    strengths: (overrides.strengths ?? []).map(entry => makeStrengthEntry(entry)),
    certifications: (overrides.certifications ?? []).map(entry =>
      makeCertificationEntry(entry)
    ),
    skills: (overrides.skills ?? []).map(skill => createSkillEntry(skill)),
    languages: (overrides.languages ?? []).map(entry => makeLanguageEntry(entry)),
    achievements: (overrides.achievements ?? []).map(entry =>
      makeAchievementEntry(entry)
    ),
  };
}

export function makeResumeContext(
  overrides: Partial<ResumeContextType> = {}
): ResumeContextType {
  return {
    resume: makeResume(),
    template: classic,
    templateChosen: true,
    picking: false,
    openPicker: vi.fn(),
    chooseTemplate: vi.fn(),
    updateSection: vi.fn(),
    clearResume: vi.fn(),
    clearCount: 0,
    form: "personalInfo",
    setForm: vi.fn(),
    openEntries: {},
    setOpenEntry: vi.fn(),
    commitEdit: vi.fn(),
    undo: vi.fn(),
    canUndo: false,
    notice: null,
    undoCount: 0,
    undoneField: null,
    clearUndoneField: vi.fn(),
    ...overrides,
  };
}
