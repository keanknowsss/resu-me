import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  changeTemplateButton,
  exportPdfBytes,
  templateChoice,
  waitForPreview,
} from "./helpers";
import { extractPdfText } from "../src/test/pdfText";

// A save from before the Description, with Responsibilities, Highlights and a
// plain-text Project description.
const olderSave = {
  personalInfo: {
    firstName: "Olive",
    middleName: "Mae",
    lastName: "Older",
    jobTitle: "Archivist",
    email: "olive@example.test",
    contactNumber: "+1 555 0199",
    location: "Leeds, UK",
    linkedIn: "linkedin.com/in/olive",
    website: "olive.example.test",
    summary: "Keeps old records readable.",
  },
  workExperience: [
    {
      jobTitle: "Lead Archivist",
      employer: "City Archive",
      location: "York, UK",
      startDate: "2019-01-01",
      endDate: "2022-01-01",
      isCurrent: false,
      responsibilities: ["Catalogued the map room.", "", "Trained two volunteers."],
      highlights: "Cut retrieval time in half.\nWon a small grant.",
    },
    {
      jobTitle: "Assistant",
      employer: "County Library",
      startDate: "2016-01-01",
      endDate: "2019-01-01",
      isCurrent: false,
      responsibilities: ["Ran the front desk."],
      highlights: "",
    },
  ],
  education: [
    {
      program: "MA Archive Studies",
      institution: "University of Leeds",
      location: "Leeds, England",
      startDate: "2014-09-01",
      endDate: "2015-09-01",
      isCurrent: false,
      highlights: "Passed with distinction.\nWrote on parchment repair.",
    },
  ],
  projects: [
    {
      title: "Parish Records Online",
      role: "Coordinator",
      startDate: "2021-01-01",
      endDate: "2021-06-01",
      isCurrent: false,
      description: "Scanned the registers.\nPublished an index.",
    },
  ],
  strengths: [{ title: "Patience", description: "Reads faded handwriting." }],
  certifications: [{ name: "Conservation Basics", issuer: "Guild of Binders", year: "2017" }],
  skills: ["Palaeography"],
  achievements: [{ award: "Volunteer Award", description: "Given by the county." }],
};

const workDescriptions = [
  [
    "• Catalogued the map room.",
    "• Trained two volunteers.",
    "Cut retrieval time in half.",
    "Won a small grant.",
  ],
  ["• Ran the front desk."],
];
const educationDescriptions = [["Passed with distinction.", "Wrote on parchment repair."]];
const projectDescriptions = [["Scanned the registers.", "Published an index."]];

/** Each editor's lines, with bullets marked. */
const descriptions = (page: Page) =>
  page.getByRole("textbox", { name: "Description" }).evaluateAll(editors =>
    editors.map(editor =>
      [...editor.querySelectorAll("p")].map(p => (p.closest("li") ? "• " : "") + p.textContent)
    )
  );

async function expectValues(page: Page, form: string, values: string[]) {
  await page.getByRole("button", { name: form }).click();

  await expect
    .poll(() =>
      page
        .locator("input, textarea")
        .evaluateAll(fields => fields.map(field => (field as HTMLInputElement).value))
    )
    .toEqual(expect.arrayContaining(values));
}

test("keeps all the text of an older save, in the Forms and the Export", async ({ page }) => {
  // Seeded, as ADR 0001 allows for an older save.
  await page.addInitScript(
    save => window.localStorage.setItem("resu-me:resume:v1", save),
    JSON.stringify(olderSave)
  );
  await page.reload();

  const { personalInfo, workExperience, education, projects } = olderSave;
  // #50: the Form hides a filled LinkedIn or Website, so only the Export shows them.
  const shownInForm = Object.entries(personalInfo)
    .filter(([key]) => key !== "linkedIn" && key !== "website")
    .map(([, value]) => value);
  await expectValues(page, "Personal Information", shownInForm);
  // Work Experience has no Location input, so only the Export can show it.
  await expectValues(
    page,
    "Work Experience",
    workExperience.flatMap(entry => [entry.jobTitle, entry.employer])
  );
  await expect.poll(() => descriptions(page)).toEqual(workDescriptions);
  await expectValues(page, "Educational Background", [
    education[0].program,
    education[0].institution,
    education[0].location,
  ]);
  await expect.poll(() => descriptions(page)).toEqual(educationDescriptions);
  await expectValues(page, "Projects", [projects[0].title, projects[0].role]);
  await expect.poll(() => descriptions(page)).toEqual(projectDescriptions);
  await expectValues(page, "Strengths", Object.values(olderSave.strengths[0]));
  await expectValues(page, "Certifications", Object.values(olderSave.certifications[0]));
  await page.getByRole("button", { name: "Skills" }).click();
  await expect(page.getByText(olderSave.skills[0])).toBeVisible();
  await expectValues(page, "Achievements", Object.values(olderSave.achievements[0]));

  await waitForPreview(page);
  const { text } = await extractPdfText(await exportPdfBytes(page));

  // Every string of the save; dates show only as years, and the name in capitals.
  const strings = (value: unknown): string[] => {
    if (typeof value === "string") {
      return /^\d{4}-/.test(value) ? [] : value.split("\n").filter(Boolean);
    }

    return typeof value === "object" && value !== null
      ? Object.values(value).flatMap(strings)
      : [];
  };
  const { firstName, middleName, lastName, ...contact } = personalInfo;
  const all = strings({ ...olderSave, personalInfo: contact });

  expect(text).toContain([firstName, middleName, lastName].join(" ").toUpperCase());
  for (const value of all) expect(text).toContain(value);
  for (const years of ["2019 - 2022", "2016 - 2019", "2014 - 2015"]) {
    expect(text).toContain(years);
  }

  // The save is from before Languages, which only Slate shows.
  await changeTemplateButton(page).click();
  await templateChoice(page, "Slate").click();
  await page.getByRole("button", { name: "Languages" }).click();
  await expect(page.getByRole("button", { name: "Add Language" })).toBeVisible();
});
