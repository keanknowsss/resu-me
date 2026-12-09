import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillEducationEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { testEducation } from "./test-resume";

test.describe("Education", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Educational Background" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Educational Background" })
    ).toBeVisible();
  });

  test("redraws the Preview for an Entry's Program, Institution, dates and Highlights", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillEducationEntry(page, 0, testEducation[0]);

    await expectPreviewToChange(page, revision);
  });

  test("hides the end date while the person is still studying and redraws the Preview", async ({
    page,
  }) => {
    const entry = testEducation[0];

    await waitForPreview(page);
    const revision = await previewRevision(page);

    await page.locator("#education-start-date-0").fill(entry.startDate);
    await page.locator("#education-end-date-0").fill(entry.endDate);
    await page.locator("#is-current-education-0").check();

    await expect(page.locator("#education-end-date-0")).toHaveCount(0);
    await expectPreviewToChange(page, revision);
  });

  test("adds a second Entry and redraws the Preview", async ({ page }) => {
    const [first, second] = testEducation;

    await waitForPreview(page);
    let revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add Another Education" }).click();
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await fillEducationEntry(page, 0, first);
    await fillEducationEntry(page, 1, second);

    await expectPreviewToChange(page, revision);
  });

  test("removes every Entry down to the empty Education Section", async ({ page }) => {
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
    await expect(
      page.getByRole("button", { name: "Add Education" })
    ).toBeVisible();
    await expectPreviewToChange(page, revision);
    await expect(
      page.locator('[aria-label="Resume Preview"]')
    ).toHaveAttribute("data-page-count", "1");
  });
});
