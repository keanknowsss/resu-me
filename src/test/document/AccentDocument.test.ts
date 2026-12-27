// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { accent } from "@/document/accent";
import { renderResumePdf } from "@/document/renderResumePdf";
import { slate } from "@/document/slate";
import { createBulletedDescription } from "@/lib/description";
import { makeResume } from "@/test/factories";
import { extractPdfText, extractPdfTextItems } from "@/test/pdfText";
import type { Resume, Template } from "@/types";

const readPdf = async (resume: Resume, template: Template = accent) =>
  extractPdfText(await renderResumePdf(resume, template));

const filled = makeResume({
  workExperience: [{}],
  education: [{}],
  projects: [{}],
  skills: [{ label: "Laravel" }],
  languages: [{}],
});

describe("Accent document", () => {
  it("draws every Page at A4", async () => {
    const { pageSizes } = await readPdf(sampleResume);

    for (const { width, height } of pageSizes) {
      expect(width).toBeCloseTo(595.28, 2);
      expect(height).toBeCloseTo(841.89, 2);
    }
  });

  // Letter spaced too far, a heading would read as "W O R K".
  it("reads the dark column first, then the main column, with whole capital headings", async () => {
    const { text } = await readPdf(filled);
    const expected = [
      "ADA LOVELACE",
      "PORTFOLIOS AND PROFILES",
      "SKILLS",
      "LANGUAGES",
      "Test summary.",
      "WORK HISTORY",
      "EDUCATION",
      "PROJECTS",
    ];

    const found = expected.map(part => text.indexOf(part));
    expect(found).not.toContain(-1);
    expect(found).toEqual([...found].sort((a, b) => a - b));
  });

  it("shows the same content as Slate", async () => {
    const bare = async (template: Template) =>
      (await readPdf(sampleResume, template)).text.replace(/\s/g, "").toLowerCase();

    expect(await bare(accent)).toBe(await bare(slate));
  });

  it("flows long content onto more Pages with nothing lost", async () => {
    const resume = makeResume({
      workExperience: Array.from({ length: 12 }, (_, index) => ({
        jobTitle: `Engineering Manager ${index + 1}`,
        description: createBulletedDescription(Array(4).fill("Migrated a service.")),
      })),
    });
    const items = await extractPdfTextItems(await renderResumePdf(resume, accent));
    const titles = items.filter(item => item.text.startsWith("Engineering Manager"));

    expect(titles).toHaveLength(12);
    expect(titles.at(-1)!.page).toBeGreaterThan(1);
    expect(items.filter(item => item.text === "Migrated a service.")).toHaveLength(48);
  });
});
