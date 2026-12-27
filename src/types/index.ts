import type { ComponentType } from "react";

export type PersonalInfo = {
  firstName: string,
  lastName: string,
  middleName?: string,
  jobTitle: string,
  email: string,
  contactNumber: string,
  location: string,
  linkedIn: string,
  website: string,
  summary: string
};

export type WorkExperience = {
  jobTitle: string
  employer: string,
  location?: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  responsibilities?: Array<string>,
  highlights?: string,
}
export type WorkExperiences = Array<WorkExperience>

export type Education = {
  program: string,
  institution: string,
  location?: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  highlights?: string,
}
export type Educations = Array<Education>

export type Project = {
  title: string,
  role: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  description: string,
}
export type Projects = Array<Project>

export type Strength = {
  title: string,
  description: string,
}
export type Strengths = Array<Strength>

export type Certification = {
  name: string,
  issuer: string,
  year: string,
}
export type Certifications = Array<Certification>

export type Skill = string
export type Skills = Array<Skill>

export type Achievement = {
  award: string,
  description: string,
}
export type Achievements = Array<Achievement>

export type Resume = {
  personalInfo: PersonalInfo,
  workExperience: WorkExperiences,
  education: Educations,
  projects: Projects,
  strengths: Strengths,
  certifications: Certifications,
  skills: Skills,
  achievements: Achievements,
}

/** A Form is named after the part of the Resume it edits. */
export type FormName = keyof Resume

/** The fields of one Section. A Skill is only its label, so it has none to name. */
export type SectionField<K extends keyof Resume> =
  Resume[K] extends Array<infer Entry>
    ? Entry extends object ? keyof Entry : never
    : keyof Resume[K]

/** In points. */
export type PageSize = { width: number, height: number }

export type TemplateDocumentProps = { resume: Resume, pageSize: PageSize }

export type Template = {
  id: string,
  name: string,
  pageSize: PageSize,
  /** The Sections and fields it uses, with the Sections in Menu order. */
  sections: { [K in keyof Resume]?: ReadonlyArray<SectionField<K>> },
  /** Loaded on demand, to keep react-pdf out of the main bundle. */
  loadDocument: () => Promise<ComponentType<TemplateDocumentProps>>,
}
