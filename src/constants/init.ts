import type { Educations, PersonalInfo, Resume, WorkExperiences } from "@/types";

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
    highlights: `Partnered with C-suite clients on positioning, messaging and media strategy across launches, issues and industry moments.`,
    responsibilities: [
      "Led a 12-person cross-office team across an $8M technology portfolio, owning strategy, budgets and client health.",
      "Grew share of voice 34% in twelve months through an integrated launch, analyst and executive-visibility program.",
      "Directed crisis response for three product incidents, containing coverage and protecting client reputation.",
      "Expanded two accounts and renewed the flagship relationship for a fourth consecutive year.",
    ],
  },
  {
    jobTitle: "Senior Account Manager",
    employer: "Weber Shandwick",
    location: "San Francisco, California",
    startDate: "2014-01-01",
    endDate: "2019-01-01",
    isCurrent: false,
    highlights: "",
    responsibilities: [
      "Managed B2B SaaS and consumer technology accounts, from annual planning through execution and reporting.",
      "Launched 20+ products and built an analyst relations program that doubled briefings year over year.",
      "Mentored six junior staff and introduced a measurement framework adopted across the office.",
    ],
  },
  {
    jobTitle: "Communications Manager",
    employer: "Cisco",
    location: "San Jose, California",
    startDate: "2010-01-01",
    endDate: "2014-01-01",
    isCurrent: false,
    highlights: "",
    responsibilities: [
      "Owned internal communications for a 4,000-person organization, including executive town halls and change programs.",
      "Built a channel measurement model that lifted employee engagement scores by 18 points over two years.",
    ],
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
    highlights: "",
  },
  {
    program: "B.A. in Public Relations",
    institution: "San Diego State University",
    location: "San Diego, California",
    startDate: "2004-01-01",
    endDate: "2008-01-01",
    isCurrent: false,
    highlights: "",
  },
];

export const sampleResume: Resume = {
  personalInfo: { ...personalInfo },
  workExperience,
  education,
};
