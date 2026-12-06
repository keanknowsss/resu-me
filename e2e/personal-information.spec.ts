import { expect, test } from "./fixtures";
import { fillPersonalInfo } from "./helpers";
import { testPersonalInfo, testWorkExperience } from "./test-resume";

test.describe("Personal Information", () => {
  test("shows Personal Information edits in the Preview", async ({ page }) => {
    await fillPersonalInfo(page, testPersonalInfo);

    const preview = page.getByRole("main");
    const fullName = [
      testPersonalInfo.firstName,
      testPersonalInfo.middleName,
      testPersonalInfo.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    await expect(preview.getByRole("heading", { level: 2 })).toHaveText(fullName);
    await expect(preview.getByText(testPersonalInfo.jobTitle)).toBeVisible();
    await expect(preview.getByText(testPersonalInfo.email)).toBeVisible();
    await expect(preview.getByText(testPersonalInfo.summary)).toBeVisible();
  });

  test("adds and removes the optional LinkedIn and Website fields", async ({ page }) => {
    const preview = page.getByRole("main");
    const remove = page.getByRole("button", { name: "Remove" });

    await page.getByRole("button", { name: "Add LinkedIn" }).click();
    await page.getByLabel("LinkedIn").fill(testPersonalInfo.linkedIn);
    await expect(preview.getByText(testPersonalInfo.linkedIn)).toBeVisible();

    await remove.click();
    await expect(page.getByLabel("LinkedIn")).toHaveCount(0);
    await expect(preview.getByText(testPersonalInfo.linkedIn)).toHaveCount(0);

    await page.getByRole("button", { name: "Add Website" }).click();
    await page.getByLabel("Website").fill(testPersonalInfo.website);
    await expect(preview.getByText(testPersonalInfo.website)).toBeVisible();

    await remove.click();
    await expect(page.getByLabel("Website")).toHaveCount(0);
    await expect(preview.getByText(testPersonalInfo.website)).toHaveCount(0);
  });

  test("keeps values from two Forms in the Preview after switching", async ({ page }) => {
    await page.getByLabel("Job Title").fill(testPersonalInfo.jobTitle);
    await page.getByRole("button", { name: "Work Experience" }).click();
    await page.locator("#employer-0").fill(testWorkExperience[0].employer);

    const preview = page.getByRole("main");
    await expect(preview.getByText(testPersonalInfo.jobTitle)).toBeVisible();
    await expect(preview.getByText(testWorkExperience[0].employer)).toBeVisible();
  });
});
