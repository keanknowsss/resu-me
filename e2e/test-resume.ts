import type {
  Achievements,
  Certifications,
  Education,
  Languages,
  PersonalInfo,
  Project,
  Skills,
  Strengths,
  WorkExperience,
} from "../src/types";

/** An Entry whose Description is typed as plain text. */
type Typed<T> = Omit<T, "description"> & { description: string };
export type TypedEducation = Typed<Education>;
export type TypedProject = Typed<Project>;
export type TypedWorkExperience = Typed<WorkExperience>;

// Suite-owned data. It is typed into the Forms by each spec and never seeded
// into the app, so changing the Sample resume cannot change these values.
export const testPersonalInfo: PersonalInfo = {
  firstName: "Alexandria",
  middleName: "Ruth",
  lastName: "Chen",
  jobTitle: "Principal Platform Engineer",
  email: "alexandria.chen@example.test",
  contactNumber: "+1 555 0142",
  location: "Portland, Oregon",
  linkedIn: "linkedin.com/in/alexandria-chen-test",
  website: "alexandria-chen.example.test",
  additionalWebsites: ["github.com/alexandria-chen-test", "portfolio.example.test"],
  summary: "Platform engineer focused on resilient systems and developer tooling.",
};

export const testEducation: TypedEducation[] = [
  {
    program: "BSc Computer Science",
    institution: "University of Edinburgh",
    location: "Edinburgh, UK",
    startDate: "2012-09-01",
    endDate: "2016-06-30",
    isCurrent: false,
    description: "Graduated with first-class honours.",
  },
  {
    program: "MSc Software Engineering",
    institution: "University of Glasgow",
    location: "Glasgow, UK",
    startDate: "2016-09-01",
    endDate: "2018-06-30",
    isCurrent: false,
    description: "",
  },
];

export const testProjects: TypedProject[] = [
  {
    title: "Resilient Deploy Pipeline",
    role: "Technical Lead",
    startDate: "2022-02-01",
    endDate: "2022-12-31",
    isCurrent: false,
    description: "Rebuilt the release pipeline around immutable artifacts.",
  },
  {
    title: "Developer Portal",
    role: "Maintainer",
    startDate: "2024-01-01",
    endDate: "",
    isCurrent: true,
    description: "Consolidated internal tooling into one searchable portal.",
  },
];

export const testWorkExperience: TypedWorkExperience[] = [
  {
    jobTitle: "Staff Software Engineer",
    employer: "Northwind Systems",
    startDate: "2021-03-01",
    endDate: "2024-06-30",
    isCurrent: false,
    description: "Led the migration to a service mesh.",
  },
  {
    jobTitle: "Senior Software Engineer",
    employer: "Contoso Labs",
    startDate: "2018-01-01",
    endDate: "2021-02-28",
    isCurrent: false,
    description: "Built the internal deployment pipeline.",
  },
];

export const testStrengths: Strengths = [
  {
    title: "Distributed Systems",
    description: "Designs fault-tolerant services with predictable latency.",
  },
  {
    title: "Developer Tooling",
    description: "Builds fast CI pipelines and ergonomic local workflows.",
  },
  {
    title: "Technical Mentorship",
    description: "Grows senior engineers through architecture reviews.",
  },
];

export const testCertifications: Certifications = [
  {
    name: "Certified Kubernetes Administrator",
    issuer: "Cloud Native Computing Foundation",
    year: "2023",
  },
  {
    name: "AWS Certified Solutions Architect",
    issuer: "Amazon Web Services",
    year: "2021",
  },
];

export const testSkills: Skills = [
  { label: "Terraform", category: "Infrastructure" },
  { label: "Observability", category: "Operations" },
  { label: "Incident Response", category: "" },
];

export const testLanguages: Languages = [
  { name: "Portuguese", proficiency: "Full Professional Proficiency" },
  { name: "German", proficiency: "B2" },
];

export const testAchievements: Achievements = [
  {
    award: "Platform Excellence Award",
    description: "Recognized for cutting deployment failures by 80%.",
  },
  {
    award: "Open Source Maintainer",
    description: "Stewarded a widely used observability library.",
  },
];

/** The longest values a person would ordinarily type, by the id of their field. */
export const longestValues: Record<string, Record<string, string>> = {
  "Personal Information": {
    "#job-title": "Communications & Marketing Executive",
    "#email": "alexandria.ruth.chen@example.test",
    "#location": "San Francisco, California",
  },
  "Work Experience": {
    "#job-title-0": "Communications & Marketing Executive",
    "#employer-0": "Public Relations Society of America",
    "#work-location-0": "San Francisco, California",
    "#start-date-0": "2012-09-28",
    "#end-date-0": "2016-10-30",
  },
  "Educational Background": {
    "#program-0": "M.A. in Communication Management",
    "#institution-0": "University of Southern California",
    "#education-location-0": "Los Angeles, California",
  },
  Projects: {
    "#project-title-0": "North America Product Launch Campaign",
  },
  Strengths: { "#strength-title-0": "Media & Analyst Relations" },
  Certifications: {
    "#certification-name-0": "Accreditation in Public Relations (APR)",
    "#certification-issuer-0": "Public Relations Society of America",
    "#certification-year-0": "2016",
  },
  Languages: {
    "#language-name-0": "Portuguese",
    "#language-proficiency-0": "Professional Working Proficiency",
  },
  Achievements: { "#achievement-award-0": "PRWeek Awards Finalist, 2022" },
};
