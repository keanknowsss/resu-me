import { expect, test } from "./fixtures";
import {
  changeTemplateButton,
  confirmClear,
  expectPreviewToChange,
  exportPdfBytes,
  fillPersonalInfo,
  previewRevision,
  templateChoice,
  undoButton,
  waitForPreview,
} from "./helpers";
import { testPersonalInfo, testWorkExperience } from "./test-resume";
import { extractPdfText } from "../src/test/pdfText";

test.describe("Personal Information", () => {
  test("redraws the Preview when Personal Information changes", async ({ page }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillPersonalInfo(page, testPersonalInfo);

    await expectPreviewToChange(page, revision);
  });

  test("adds and removes the optional LinkedIn and Website fields", async ({ page }) => {
    await waitForPreview(page);
    // Cleared, so both fields start hidden.
    await confirmClear(page);
    let revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add LinkedIn" }).click();
    await page.getByLabel("LinkedIn").fill(testPersonalInfo.linkedIn);
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByLabel("LinkedIn")).toHaveCount(0);
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await page.getByRole("button", { name: "Add Website" }).click();
    await page.getByLabel("Website").fill(testPersonalInfo.website);
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByLabel("Website")).toHaveCount(0);
    await expectPreviewToChange(page, revision);
  });

  test("still shows a filled LinkedIn and Website after switching Forms", async ({ page }) => {
    await confirmClear(page);
    await page.getByRole("button", { name: "Add LinkedIn" }).click();
    await page.getByLabel("LinkedIn").fill(testPersonalInfo.linkedIn);
    await page.getByRole("button", { name: "Add Website" }).click();
    await page.getByLabel("Website").fill(testPersonalInfo.website);

    await page.getByRole("button", { name: "Work Experience" }).click();
    await page.getByRole("button", { name: "Personal Information" }).click();

    await expect(page.getByLabel("LinkedIn")).toHaveValue(testPersonalInfo.linkedIn);
    await expect(page.getByLabel("Website")).toHaveValue(testPersonalInfo.website);
  });

  test("adds, edits and removes additional Websites in Slate", async ({ page }) => {
    const { linkedIn, website, additionalWebsites } = testPersonalInfo;
    const [first, second] = additionalWebsites;
    const fields = page.getByLabel(/^Additional Website/);
    const field = (number: number) =>
      page.getByLabel(`Additional Website ${number}`, { exact: true });

    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();
    // Cleared, so that the Sample resume's links don't matter.
    await confirmClear(page);
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add LinkedIn" }).click();
    await page.getByLabel("LinkedIn", { exact: true }).fill(linkedIn);
    await page.getByRole("button", { name: "Add Website" }).click();
    await page.getByLabel("Website", { exact: true }).fill(website);
    await page.getByRole("button", { name: "Add Another Website" }).click();
    await field(1).fill(first);
    await page.getByRole("button", { name: "Add Another Website" }).click();
    await field(2).fill(second);
    await expectPreviewToChange(page, revision);

    // LinkedIn's and Website's "Remove" come first.
    await page.getByRole("button", { name: "Remove", exact: true }).nth(2).click();
    await expect(fields).toHaveCount(1);
    await expect(field(1)).toHaveValue(second);
    await undoButton(page).click();
    await expect(fields).toHaveCount(2);
    await expect(field(1)).toHaveValue(first);

    await page.reload();
    await waitForPreview(page);
    await expect(field(2)).toHaveValue(second);

    const { text } = await extractPdfText(await exportPdfBytes(page));
    // A link too long for the column wraps.
    expect(text.replace(/\s+/g, "")).toMatch(
      new RegExp([linkedIn, website, first, second].join(".*"))
    );

    await changeTemplateButton(page).click();
    await expect(templateChoice(page, "Classic")).toHaveAccessibleName(
      "Classic Not shown in this Template: Additional Websites"
    );
    await templateChoice(page, "Classic").click();
    await expect(page.getByLabel("Website")).toHaveValue(website);
    await expect(fields).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Add Another Website" })).toHaveCount(0);
  });

  test("keeps values from two Forms in the Preview after switching", async ({ page }) => {
    await waitForPreview(page);
    let revision = await previewRevision(page);

    await page.getByLabel("Job Title").fill(testPersonalInfo.jobTitle);
    await expectPreviewToChange(page, revision);

    await page.getByRole("button", { name: "Work Experience" }).click();
    revision = await previewRevision(page);
    await page.locator("#employer-0").fill(testWorkExperience[0].employer);
    await expectPreviewToChange(page, revision);
  });
});
