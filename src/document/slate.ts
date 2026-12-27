import type { Template } from "@/types";

export const slate: Template = {
  id: "slate",
  name: "Slate",
  // A4.
  pageSize: { width: 595.28, height: 841.89 },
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
      "additionalWebsites",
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
    projects: ["title", "startDate", "endDate", "isCurrent", "description"],
    skills: ["label", "category"],
    languages: ["name", "proficiency"],
  },
  loadDocument: () => import("./SlateDocument").then(module => module.SlateDocument),
};
