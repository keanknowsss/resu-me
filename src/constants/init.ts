import { createBulletedDescription, createDescription } from "@/lib/description";
import type {
  Achievements,
  Certifications,
  Educations,
  Languages,
  PersonalInfo,
  Projects,
  Resume,
  Skills,
  Strengths,
  WorkExperiences,
} from "@/types";

export const personalInfo: PersonalInfo = {
  firstName: "John",
  lastName: "Smith",
  middleName: "",
  jobTitle: "Communications & Marketing Executive",
  email: "john.smith@example.com",
  contactNumber: "+1 (415) 555-0142",
  location: "San Francisco, California",
  linkedIn: "linkedin.com/in/johnsmith",
  website: "johnsmithcomms.com",
  additionalWebsites: [],
  summary: `Communications and marketing executive with 15+ years leading integrated brand, media and crisis programs for global technology and consumer companies. Builds high-trust press relationships, turns complex products into clear narratives, and develops teams that deliver measurable share-of-voice growth.`,
};

export const workExperience: WorkExperiences = [
  {
    jobTitle: "Account Director",
    employer: "Edelman",
    location: "San Francisco, California",
    startDate: "2019-01-01",
    endDate: "2023-01-01",
    isCurrent: false,
    description: createBulletedDescription(
      [
        "Led a 12-person cross-office team across an $8M technology portfolio, owning strategy, budgets and client health.",
        "Grew share of voice 34% in twelve months through an integrated launch, analyst and executive-visibility program.",
        "Directed crisis response for three product incidents, containing coverage and protecting client reputation.",
        "Expanded two accounts and renewed the flagship relationship for a fourth consecutive year.",
      ],
      `Partnered with C-suite clients on positioning, messaging and media strategy across launches, issues and industry moments.`
    ),
  },
  {
    jobTitle: "Senior Account Manager",
    employer: "Weber Shandwick",
    location: "San Francisco, California",
    startDate: "2014-01-01",
    endDate: "2019-01-01",
    isCurrent: false,
    description: createBulletedDescription(
      [
        "Managed B2B SaaS and consumer technology accounts, from annual planning through execution and reporting.",
        "Launched 20+ products and built an analyst relations program that doubled briefings year over year.",
        "Mentored six junior staff and introduced a measurement framework adopted across the office.",
      ]
    ),
  },
  {
    jobTitle: "Communications Manager",
    employer: "Cisco",
    location: "San Jose, California",
    startDate: "2010-01-01",
    endDate: "2014-01-01",
    isCurrent: false,
    description: createBulletedDescription(
      [
        "Owned internal communications for a 4,000-person organization, including executive town halls and change programs.",
        "Built a channel measurement model that lifted employee engagement scores by 18 points over two years.",
      ]
    ),
  },
];

export const education: Educations = [
  {
    program: "M.A. in Communication Management",
    institution: "University of Southern California",
    location: "Los Angeles, California",
    startDate: "2008-01-01",
    endDate: "2010-01-01",
    isCurrent: false,
    description: createDescription(),
  },
  {
    program: "B.A. in Public Relations",
    institution: "San Diego State University",
    location: "San Diego, California",
    startDate: "2004-01-01",
    endDate: "2008-01-01",
    isCurrent: false,
    description: createDescription(),
  },
];

export const projects: Projects = [
  {
    title: "North America Product Launch Campaign",
    role: "Campaign Lead",
    startDate: "2022-01-01",
    endDate: "2022-11-01",
    isCurrent: false,
    description: createDescription(`Directed the integrated launch of a flagship SaaS platform across paid, earned and owned channels. Coordinated 40+ press briefings and a nine-city analyst tour, delivering 62 million impressions and a 28% lift in qualified pipeline.`),
  },
  {
    title: "Executive Thought Leadership Program",
    role: "Program Director",
    startDate: "2023-03-01",
    endDate: "",
    isCurrent: true,
    description: createDescription(`Built a repeatable thought-leadership engine for C-suite clients spanning op-eds, keynote preparation and LinkedIn cadence. Published 24 bylines in tier-one outlets and tripled executive follower growth within twelve months.`),
  },
];

export const strengths: Strengths = [
  {
    title: "Strategic Communications",
    description:
      "Translates business goals into message architecture, campaign plans and narratives that hold up across every audience.",
  },
  {
    title: "Media & Analyst Relations",
    description:
      "Long-standing relationships across tier-one business and technology press, analyst firms and industry events.",
  },
  {
    title: "Crisis & Issues Management",
    description:
      "Calm, fast response planning that protects reputation and keeps leadership aligned when the story turns.",
  },
];

export const certifications: Certifications = [
  {
    name: "Accreditation in Public Relations (APR)",
    issuer: "Public Relations Society of America",
    year: "2016",
  },
  {
    name: "Crisis Communication Specialist",
    issuer: "Institute for Crisis Management",
    year: "2019",
  },
  {
    name: "Google Analytics Certification",
    issuer: "Google",
    year: "2021",
  },
];

export const skills: Skills = [
  { label: "Media Relations", category: "Public Relations" },
  { label: "Crisis Communications", category: "Public Relations" },
  { label: "Executive Positioning", category: "Messaging" },
  { label: "Message Development", category: "Messaging" },
  { label: "Analyst Relations", category: "Public Relations" },
  { label: "Content Strategy", category: "Marketing" },
  { label: "Team Leadership", category: "Leadership" },
  { label: "Budget Management", category: "Leadership" },
  { label: "Stakeholder Engagement", category: "Leadership" },
  { label: "Social Media Strategy", category: "Marketing" },
  { label: "Measurement & Reporting", category: "Marketing" },
  { label: "Event Management", category: "Marketing" },
];

export const languages: Languages = [
  { name: "English", proficiency: "Native or Bilingual Proficiency" },
  { name: "Spanish", proficiency: "Professional Working Proficiency" },
];

export const achievements: Achievements = [
  {
    award: "PRWeek Awards Finalist, 2022",
    description: `Recognized for a product launch campaign that reshaped category coverage and drove a 28% pipeline lift.`,
  },
  {
    award: "Account Growth Leader",
    description: `Grew a flagship client relationship 45% over two years, expanding scope from media relations into integrated marketing.`,
  },
  {
    award: "Mentor of the Year, Edelman",
    description: `Built a mentorship program that supported 20 junior practitioners across three offices.`,
  },
];

export const sampleResume: Resume = {
  personalInfo: { ...personalInfo },
  workExperience,
  education,
  projects,
  strengths,
  certifications,
  skills,
  languages,
  achievements,
};
