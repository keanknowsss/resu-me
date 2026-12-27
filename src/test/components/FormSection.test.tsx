import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormSection from "@/components/FormSection";
import { classic } from "@/document/classic";
import { renderWithResume } from "@/test/render";
import type { FormName, Template } from "@/types";

const without = (form: FormName, field: string): Template => ({
  ...classic,
  sections: {
    ...classic.sections,
    [form]: classic.sections[form]?.filter(name => name !== field),
  },
});

const resume = {
  workExperience: [{}],
  education: [{}],
  projects: [{}],
  strengths: [{}],
  certifications: [{}],
  achievements: [{}],
};

// Work Experience has no Location input, though Classic draws it.
const fields: Array<[FormName, string, string]> = [
  ["personalInfo", "firstName", "First Name"],
  ["personalInfo", "middleName", "Middle Name"],
  ["personalInfo", "lastName", "Last Name"],
  ["personalInfo", "jobTitle", "Job Title"],
  ["personalInfo", "email", "Email Address"],
  ["personalInfo", "contactNumber", "Contact Number"],
  ["personalInfo", "location", "Location"],
  ["personalInfo", "linkedIn", "Add LinkedIn"],
  ["personalInfo", "website", "Add Website"],
  ["personalInfo", "summary", "Summary"],
  ["workExperience", "jobTitle", "Job Title"],
  ["workExperience", "employer", "Employer"],
  ["workExperience", "startDate", "Start Date"],
  ["workExperience", "endDate", "End Date"],
  ["workExperience", "isCurrent", "I currently work here"],
  ["workExperience", "responsibilities", "Responsibility 1"],
  ["workExperience", "responsibilities", "Add Responsibility"],
  ["workExperience", "highlights", "Highlights"],
  ["education", "program", "Program"],
  ["education", "institution", "Institution"],
  ["education", "location", "Location"],
  ["education", "startDate", "Start Date"],
  ["education", "endDate", "End Date"],
  ["education", "isCurrent", "I am currently studying here"],
  ["education", "highlights", "Highlights"],
  ["projects", "title", "Title"],
  ["projects", "role", "Role"],
  ["projects", "startDate", "Start Date"],
  ["projects", "endDate", "End Date"],
  ["projects", "isCurrent", "I currently work on this project"],
  ["projects", "description", "Description"],
  ["strengths", "title", "Title"],
  ["strengths", "description", "Description"],
  ["certifications", "name", "Name"],
  ["certifications", "issuer", "Issuer"],
  ["certifications", "year", "Year"],
  ["achievements", "award", "Award"],
  ["achievements", "description", "Description"],
];

// A field shows either its label or the button that adds it.
const shown = (label: string) =>
  screen.queryByLabelText(label) ?? screen.queryByRole("button", { name: label });

describe("FormSection", () => {
  it.each(fields)("shows %s %s (%s) only when the Template uses it", async (form, field, label) => {
    const { unmount } = renderWithResume(<FormSection form={form} />, resume);
    // The Description editor loads on demand.
    await waitFor(() => expect(shown(label)).toBeInTheDocument());
    unmount();

    renderWithResume(<FormSection form={form} />, {
      ...resume,
      template: without(form, field),
    });
    expect(shown(label)).not.toBeInTheDocument();
  });
});
