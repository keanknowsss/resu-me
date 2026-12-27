import type {
  Achievements,
  Certifications,
  Educations,
  PersonalInfo,
  Project,
  Skills,
  Strengths,
  WorkExperiences,
} from "../src/types";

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
  summary: "Platform engineer focused on resilient systems and developer tooling.",
};

export const testEducation: Educations = [
  {
    program: "BSc Computer Science",
    institution: "University of Edinburgh",
    location: "Edinburgh, UK",
    startDate: "2012-09-01",
    endDate: "2016-06-30",
    isCurrent: false,
    highlights: "Graduated with first-class honours.",
  },
  {
    program: "MSc Software Engineering",
    institution: "University of Glasgow",
    location: "Glasgow, UK",
    startDate: "2016-09-01",
    endDate: "2018-06-30",
    isCurrent: false,
    highlights: "",
  },
];

/** A Project whose Description is typed as plain text. */
export type TypedProject = Omit<Project, "description"> & { description: string };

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

export const testWorkExperience: WorkExperiences = [
  {
    jobTitle: "Staff Software Engineer",
    employer: "Northwind Systems",
    startDate: "2021-03-01",
    endDate: "2024-06-30",
    isCurrent: false,
    responsibilities: [
      "Led the migration to a service mesh.",
      "Mentored six engineers across two teams.",
    ],
    highlights: "Reduced deployment time from hours to minutes.",
  },
  {
    jobTitle: "Senior Software Engineer",
    employer: "Contoso Labs",
    startDate: "2018-01-01",
    endDate: "2021-02-28",
    isCurrent: false,
    responsibilities: ["Built the internal deployment pipeline."],
    highlights: "Cut release overhead by half.",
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
  "Terraform",
  "Observability",
  "Incident Response",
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
