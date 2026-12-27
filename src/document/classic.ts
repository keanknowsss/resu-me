import type { Template } from "@/types";

export const classic: Template = {
  id: "classic",
  name: "Classic",
  // US Letter.
  pageSize: { width: 612, height: 792 },
  sections: {
    personalInfo: [
      "firstName",
      "middleName",
      "lastName",
      "jobTitle",
      "email",
      "contactNumber",
      "location",
      "linkedIn",
      "website",
      "summary",
    ],
    workExperience: [
      "jobTitle",
      "employer",
      "location",
      "startDate",
      "endDate",
      "isCurrent",
      "description",
    ],
    education: [
      "program",
      "institution",
      "location",
      "startDate",
      "endDate",
      "isCurrent",
      "description",
    ],
    projects: ["title", "role", "startDate", "endDate", "isCurrent", "description"],
    strengths: ["title", "description"],
    certifications: ["name", "issuer", "year"],
    skills: ["label"],
    achievements: ["award", "description"],
  },
  loadDocument: () => import("./ResumeDocument").then(module => module.ResumeDocument),
};
