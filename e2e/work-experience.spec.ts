import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillWorkExperienceEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { testWorkExperience } from "./test-resume";

test.describe("Work Experience", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Work Experience" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Work Experience" })
    ).toBeVisible();
  });

  test("redraws the Preview for an Entry's title, Employer, dates and Highlights", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillWorkExperienceEntry(page, 0, testWorkExperience[0]);

    await expectPreviewToChange(page, revision);
  });

  test("adds a Responsibility and redraws the Preview", async ({ page }) => {
    const responsibility = testWorkExperience[0].responsibilities?.[0] ?? "";

    await waitForPreview(page);
    const revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add Responsibility" }).first().click();
    await page.locator("#responsibility-0-4").fill(responsibility);

    await expectPreviewToChange(page, revision);
  });

  test("hides the end date for the Current role and redraws the Preview", async ({
    page,
  }) => {
    const entry = testWorkExperience[0];

    await waitForPreview(page);
    const revision = await previewRevision(page);

    await page.locator("#start-date-0").fill(entry.startDate);
    await page.locator("#end-date-0").fill(entry.endDate);
    await page.locator("#is-current-0").check();

    await expect(page.locator("#end-date-0")).toHaveCount(0);
    await expectPreviewToChange(page, revision);
  });

  test("adds a second Entry and redraws the Preview", async ({ page }) => {
    const [first, second] = testWorkExperience;

    await waitForPreview(page);
    let revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add Another Work Experience" }).click();
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await fillWorkExperienceEntry(page, 0, first);
    await fillWorkExperienceEntry(page, 1, second);

    await expectPreviewToChange(page, revision);
  });

  test("removes every Entry down to the empty Experience Section", async ({ page }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);
    const remove = page.getByRole("button", { name: "Remove" });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const count = await remove.count();
      if (count === 0) break;

      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    await expect(remove).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Add Work Experience" })).toBeVisible();
    await expectPreviewToChange(page, revision);
    await expect(
      page.locator('[aria-label="Resume Preview"]')
    ).toHaveAttribute("data-page-count", "1");
  });
});
