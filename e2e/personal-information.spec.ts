import { expect, test } from "./fixtures";
import {
  confirmClear,
  expectPreviewToChange,
  fillPersonalInfo,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { testPersonalInfo, testWorkExperience } from "./test-resume";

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
