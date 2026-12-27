import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormSection from "@/components/FormSection";
import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";
import type { FormName, Template } from "@/types";

/** A Template that has the field. */
const templateWith = (form: FormName, field: string) =>
  (classic.sections[form] as string[] | undefined)?.includes(field) ? classic : slate;

const without = (form: FormName, field: string): Template => ({
  ...templateWith(form, field),
  sections: {
    ...templateWith(form, field).sections,
    [form]: templateWith(form, field).sections[form]?.filter(name => name !== field),
  },
});

const resume = {
  workExperience: [{}],
  education: [{}],
  projects: [{}],
  strengths: [{}],
  certifications: [{}],
  languages: [{}],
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
  ["personalInfo", "linkedIn", "LinkedIn"],
  ["personalInfo", "website", "Website"],
  ["personalInfo", "additionalWebsites", "Add Another Website"],
  ["personalInfo", "summary", "Summary"],
  ["workExperience", "jobTitle", "Job Title"],
  ["workExperience", "employer", "Employer"],
  ["workExperience", "startDate", "Start Date"],
  ["workExperience", "endDate", "End Date"],
  ["workExperience", "isCurrent", "I currently work here"],
  ["workExperience", "description", "Description"],
  ["education", "program", "Program"],
  ["education", "institution", "Institution"],
  ["education", "location", "Location"],
  ["education", "startDate", "Start Date"],
  ["education", "endDate", "End Date"],
  ["education", "isCurrent", "I am currently studying here"],
  ["education", "description", "Description"],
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
  ["languages", "name", "Language"],
  ["languages", "proficiency", "Proficiency"],
  ["achievements", "award", "Award"],
  ["achievements", "description", "Description"],
];

// A field shows either its label or the button that adds it.
const shown = (label: string) =>
  screen.queryByLabelText(label) ?? screen.queryByRole("button", { name: label });

describe("FormSection", () => {
  it.each(fields)("shows %s %s (%s) only when the Template uses it", async (form, field, label) => {
    const { unmount } = renderWithResume(<FormSection form={form} />, {
      ...resume,
      template: templateWith(form, field),
    });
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
