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
  additionalWebsites: string[],
  summary: string
};

export type WorkExperience = {
  jobTitle: string
  employer: string,
  location?: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  description: Description,
}
export type WorkExperiences = Array<WorkExperience>

export type Education = {
  program: string,
  institution: string,
  location?: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  description: Description,
}
export type Educations = Array<Education>

export type DescriptionText = {
  type: "text",
  marks?: Array<{ type: "bold" | "italic" }>,
  text: string,
}

export type DescriptionParagraph = { type: "paragraph", content?: Array<DescriptionText> }

export type DescriptionBullets = {
  type: "bulletList",
  content: Array<{ type: "listItem", content: Array<DescriptionParagraph> }>,
}

/** The part of Tiptap's JSON the editor can produce. */
export type Description = {
  type: "doc",
  content: Array<DescriptionParagraph | DescriptionBullets>,
}

export type Project = {
  title: string,
  role: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  description: Description,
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

export type Skill = {
  label: string,
  category: string,
}
export type Skills = Array<Skill>

export type Language = {
  name: string,
  proficiency: string,
}
export type Languages = Array<Language>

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
  languages: Languages,
  achievements: Achievements,
}

/** A Form is named after the part of the Resume it edits. */
export type FormName = keyof Resume

/** The fields of one Section. */
export type SectionField<K extends keyof Resume> =
  Resume[K] extends Array<infer Entry>
    ? keyof Entry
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
