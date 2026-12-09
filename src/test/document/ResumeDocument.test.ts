// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { renderResumePdf } from "@/document/renderResumePdf";
import { makeResume } from "@/test/factories";
import { extractPdfText, extractPdfTextItems } from "@/test/pdfText";
import type { PositionedPdfText } from "@/test/pdfText";
import type { Resume } from "@/types";

async function readPdf(resume: Resume) {
  return extractPdfText(await renderResumePdf(resume));
}

function findText(items: PositionedPdfText[], text: string) {
  const item = items.find(candidate => candidate.text === text);

  if (!item) {
    throw new Error(`"${text}" is missing from the PDF text layer`);
  }

  return item;
}

describe("Resume document", () => {
  it("puts a short resume on one Page and a long resume on two", async () => {
    const short = await readPdf(sampleResume);
    const long = await readPdf(
      makeResume({
        personalInfo: {
          summary:
            "Engineering leader with a long record of building resilient platforms and teams.",
        },
        workExperience: Array.from({ length: 8 }, (_, index) => ({
          jobTitle: `Engineering Manager ${index + 1}`,
          employer: `Northwind Systems ${index + 1}`,
          startDate: "2015-01-01",
          endDate: "2020-01-01",
          responsibilities: [
            "Led a platform organization through a multi-year migration.",
            "Built the hiring plan and mentored engineers across two teams.",
            "Owned reliability targets and the incident review process.",
            "Partnered with product on the quarterly roadmap.",
          ],
          highlights:
            "Reduced deployment time from hours to minutes across the organization.",
        })),
      })
    );

    expect(short.pageCount).toBe(1);
    expect(long.pageCount).toBe(2);
  });

  it("leaves empty fields and empty Sections out of the text layer", async () => {
    const { text, pageCount } = await readPdf(
      makeResume({
        personalInfo: {
          firstName: "",
          middleName: "",
          lastName: "",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [
          {
            jobTitle: "",
            employer: "",
            location: "",
            startDate: "",
            endDate: "",
            responsibilities: ["", "   "],
            highlights: "",
          },
        ],
        education: [
          {
            program: "",
            institution: "",
            location: "",
            startDate: "",
            endDate: "",
            highlights: "",
          },
        ],
      })
    );

    expect(pageCount).toBe(1);
    expect(text).toBe("");
  });

  it("omits empty fields from a partly filled resume", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: {
          middleName: "",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [],
      })
    );

    expect(text).toBe("ADA LOVELACE");
  });

  it("capitalises the name regardless of how it was typed", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: {
          firstName: "ada",
          middleName: "king",
          lastName: "lovelace",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [],
      })
    );

    expect(text).toBe("ADA KING LOVELACE");
  });

  it("shows Present and no end date for a Current role", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [
          {
            jobTitle: "Staff Engineer",
            employer: "Northwind Systems",
            startDate: "2020-05-01",
            endDate: "2023-01-01",
            isCurrent: true,
            responsibilities: [],
            highlights: "",
          },
        ],
      })
    );

    expect(text).toContain("2020 - Present");
    expect(text).not.toContain("2023");
  });

  it("shows Education year ranges and leaves empty fields out", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        education: [
          {
            program: "M.A. in Communication Management",
            institution: "University of Southern California",
            location: "",
            startDate: "2008-09-01",
            endDate: "2010-05-01",
            highlights: "",
          },
        ],
      })
    );

    expect(text.toUpperCase()).toContain("EDUCATION");
    expect(text).toContain("M.A. in Communication Management");
    expect(text).toContain("University of Southern California");
    expect(text).toContain("2008 - 2010");
    expect(text).not.toContain("Present");
  });

  it("shows Present and no end date while the person is still studying", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        education: [
          {
            program: "PhD in Computer Science",
            institution: "University of Cambridge",
            startDate: "2020-09-01",
            endDate: "2024-06-01",
            isCurrent: true,
            highlights: "",
          },
        ],
      })
    );

    expect(text).toContain("2020 - Present");
    expect(text).not.toContain("2024");
  });

  it("leaves the Education Section out when there are no Entries", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [
          {
            jobTitle: "Staff Engineer",
            employer: "Northwind Systems",
            startDate: "2020-05-01",
            endDate: "2023-01-01",
            responsibilities: [],
            highlights: "",
          },
        ],
        education: [],
      })
    );

    expect(text).toContain("Staff Engineer");
    expect(text.toLowerCase()).not.toContain("education");
  });

  it("stacks the Education date above the location and right-aligns them", async () => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          education: [
            {
              program: "M.A. in Communication Management",
              institution: "University of Southern California",
              location: "Los Angeles, California",
              startDate: "2008-09-01",
              endDate: "2010-05-01",
            },
          ],
        })
      )
    );
    const date = findText(items, "2008 - 2010");
    const location = findText(items, "Los Angeles, California");

    // resume.html lays the meta out as a column with the date on top.
    expect(date.baseline).toBeGreaterThan(location.baseline);
    // Both lines end flush with the right edge of the column.
    expect(Math.abs(date.right - location.right)).toBeLessThan(0.5);
  });

  it("extracts the Sample resume in header, left column, right column order", async () => {
    const { text } = await readPdf(sampleResume);
    const { personalInfo, workExperience, education } = sampleResume;
    const [first, second, third] = workExperience;
    const name = `${personalInfo.firstName} ${personalInfo.lastName}`;
    const educationFields = education.flatMap(entry => [
      entry.program,
      entry.institution,
      `${entry.startDate.substring(0, 4)} - ${entry.endDate.substring(0, 4)}`,
      entry.location ?? "",
      entry.highlights ?? "",
    ]);
    const fields = [
      name.toUpperCase(),
      personalInfo.jobTitle,
      personalInfo.contactNumber,
      personalInfo.email,
      personalInfo.linkedIn,
      personalInfo.location,
      personalInfo.website,
      personalInfo.summary,
      first.jobTitle,
      first.employer,
      "2019 - 2023",
      first.location ?? "",
      ...(first.responsibilities ?? []),
      first.highlights ?? "",
      second.jobTitle,
      second.employer,
      "2014 - 2019",
      second.location ?? "",
      ...(second.responsibilities ?? []),
      third.jobTitle,
      third.employer,
      "2010 - 2014",
      third.location ?? "",
      ...(third.responsibilities ?? []),
      ...educationFields,
    ];

    let previousIndex = -1;

    for (const field of fields) {
      const index = text.indexOf(field, previousIndex + 1);

      expect(index, `"${field}" should be in the text layer`).toBeGreaterThanOrEqual(0);
      expect(index, `"${field}" should follow the previous field`).toBeGreaterThan(
        previousIndex
      );
      previousIndex = index;
    }
  });
});
