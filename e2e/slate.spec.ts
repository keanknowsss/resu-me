import type { Page } from "@playwright/test";
import { extractPdfText } from "../src/test/pdfText";
import { expect, test } from "./fixtures";
import {
  boxOf,
  changeTemplateButton,
  expectPreviewToChange,
  exportPdfBytes,
  fillProjectEntry,
  fillStrengthEntry,
  fillWorkExperienceEntry,
  previewPages,
  previewRevision,
  templateChoice,
  waitForPreview,
} from "./helpers";
import type { TemplateName } from "./helpers";
import { testProjects, testStrengths, testWorkExperience } from "./test-resume";

const A4_RATIO = 595.28 / 841.89;
const LETTER_RATIO = 8.5 / 11;

const menu = (page: Page) => page.getByRole("list", { name: "Menu" });
const openForm = (page: Page, name: string) =>
  menu(page).getByRole("button", { name }).click();
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });
const savedResume = (page: Page) =>
  page.evaluate(() => localStorage.getItem("resu-me:resume:v1") ?? "");

async function chooseTemplate(page: Page, name: TemplateName) {
  await changeTemplateButton(page).click();
  await templateChoice(page, name).click();
}

const pageRatio = async (page: Page) => {
  const box = await boxOf(previewPages(page).first());

  return box.width / box.height;
};

/** Whether the first Page of the Preview has any of Accent's orange. */
const hasOrange = (page: Page) =>
  previewPages(page)
    .first()
    .evaluate(element => {
      const canvas = element as HTMLCanvasElement;
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);

      return data.some(
        (red, i) => i % 4 === 0 && red > 240 && Math.abs(data[i + 1] - 88) < 16 && data[i + 2] < 24
      );
    });

test.describe("Slate and Accent", () => {
  test("Slate is in the picker with a picture, and changes the Preview and the Export", async ({
    page,
  }) => {
    await openForm(page, "Work Experience");
    await fillWorkExperienceEntry(page, 0, testWorkExperience[0]);
    await waitForPreview(page);
    await changeTemplateButton(page).click();
    const slate = templateChoice(page, "Slate");
    await expect(slate.locator("canvas")).toBeVisible({ timeout: 15_000 });
    const picture = await boxOf(slate.locator("canvas"));
    expect(picture.width / picture.height).toBeCloseTo(A4_RATIO, 2);

    const revision = await previewRevision(page);
    await slate.click();
    await expectPreviewToChange(page, revision);
    await expect.poll(() => pageRatio(page)).toBeCloseTo(A4_RATIO, 2);

    const pdf = await extractPdfText(await exportPdfBytes(page));
    expect(pdf.pageSizes[0].width).toBeCloseTo(595.28, 2);
    expect(pdf.pageSizes[0].height).toBeCloseTo(841.89, 2);
    expect(pdf.text).toContain("Work History");
    expect(pdf.text).toContain(testWorkExperience[0].jobTitle);

    // The choice is restored.
    await page.reload();
    await waitForPreview(page);
    expect(await pageRatio(page)).toBeCloseTo(A4_RATIO, 2);
  });

  test("Accent is in the picker with a picture, and changes the Preview and the Export", async ({
    page,
  }) => {
    await openForm(page, "Work Experience");
    await fillWorkExperienceEntry(page, 0, testWorkExperience[0]);
    await chooseTemplate(page, "Slate");
    await expect.poll(() => pageRatio(page)).toBeCloseTo(A4_RATIO, 2);
    expect(await hasOrange(page)).toBe(false);

    await changeTemplateButton(page).click();
    const accent = templateChoice(page, "Accent");
    await expect(accent.locator("canvas")).toBeVisible({ timeout: 15_000 });
    const picture = await boxOf(accent.locator("canvas"));
    expect(picture.width / picture.height).toBeCloseTo(A4_RATIO, 2);

    const revision = await previewRevision(page);
    await accent.click();
    await expectPreviewToChange(page, revision);
    await expect.poll(() => hasOrange(page)).toBe(true);
    expect(await pageRatio(page)).toBeCloseTo(A4_RATIO, 2);

    const pdf = await extractPdfText(await exportPdfBytes(page));
    expect(pdf.pageSizes[0].width).toBeCloseTo(595.28, 2);
    expect(pdf.pageSizes[0].height).toBeCloseTo(841.89, 2);
    expect(pdf.text).toContain("WORK HISTORY");
    expect(pdf.text).toContain(testWorkExperience[0].jobTitle);

    // The choice is restored.
    await page.reload();
    await waitForPreview(page);
    await expect.poll(() => hasOrange(page)).toBe(true);
  });

  test("lists only its Sections and fields, and keeps the rest for Classic", async ({
    page,
  }) => {
    const { role } = testProjects[0];
    const { title: strength } = testStrengths[0];
    const roleField = page.locator("#project-role-0");

    await openForm(page, "Projects");
    await fillProjectEntry(page, 0, testProjects[0]);
    await openForm(page, "Strengths");
    await fillStrengthEntry(page, 0, testStrengths[0]);
    await expect.poll(() => savedResume(page)).toContain(strength);
    const before = await savedResume(page);
    expect(before).toContain(role);

    await chooseTemplate(page, "Slate");

    await expect(menu(page).getByRole("button")).toHaveText([
      "Personal Information",
      "Work Experience",
      "Educational Background",
      "Projects",
      "Skills",
      "Languages",
    ]);
    // Strengths was open, which Slate doesn't have.
    await expect(heading(page, "Personal Information")).toBeVisible();
    await openForm(page, "Projects");
    await expect(page.locator("#project-title-0")).toBeVisible();
    await expect(roleField).toHaveCount(0);

    await chooseTemplate(page, "Accent");
    await expect(menu(page).getByRole("button")).toHaveCount(6);
    await expect(roleField).toHaveCount(0);

    await chooseTemplate(page, "Classic");

    // Projects is in both, so it stays open.
    await expect(heading(page, "Projects")).toBeVisible();
    await expect(roleField).toHaveValue(role);
    await openForm(page, "Strengths");
    await expect(page.locator("#strength-title-0")).toHaveValue(strength);
    await waitForPreview(page);
    await expect.poll(() => pageRatio(page)).toBeCloseTo(LETTER_RATIO, 2);
    const pdf = await extractPdfText(await exportPdfBytes(page));
    expect(pdf.pageSizes[0]).toEqual({ width: 612, height: 792 });
    expect(pdf.text).toContain(strength);
    expect(pdf.text).toContain(role);

    // A reload writes out any change still waiting to be saved.
    await page.reload();
    await expect(changeTemplateButton(page)).toBeVisible();
    expect(await savedResume(page)).toBe(before);
  });
});
