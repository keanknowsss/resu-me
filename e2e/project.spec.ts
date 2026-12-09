import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillProjectEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { testProjects } from "./test-resume";

test.describe("Projects", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Projects" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Projects" })
    ).toBeVisible();
  });

  test("redraws the Preview for an Entry's Title, Role, dates and Description", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillProjectEntry(page, 0, testProjects[0]);

    await expectPreviewToChange(page, revision);
  });

  test("hides the end date while the project is current and redraws the Preview", async ({
    page,
  }) => {
    const entry = testProjects[0];

    await waitForPreview(page);
    const revision = await previewRevision(page);

    await page.locator("#project-start-date-0").fill(entry.startDate);
    await page.locator("#project-end-date-0").fill(entry.endDate);
    await page.locator("#is-current-project-0").check();

    await expect(page.locator("#project-end-date-0")).toHaveCount(0);
    await expectPreviewToChange(page, revision);
  });

  test("adds a second Entry and redraws the Preview", async ({ page }) => {
    const [first, second] = testProjects;

    await waitForPreview(page);
    let revision = await previewRevision(page);

    await page.getByRole("button", { name: "Add Another Project" }).click();
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await fillProjectEntry(page, 0, first);
    await fillProjectEntry(page, 1, second);

    await expectPreviewToChange(page, revision);
  });

  test("removes every Entry down to the empty Projects Section", async ({ page }) => {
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
      page.getByRole("button", { name: "Add Project" })
    ).toBeVisible();
    await expectPreviewToChange(page, revision);
    await expect(
      page.locator('[aria-label="Resume Preview"]')
    ).toHaveAttribute("data-page-count", "1");
  });
});
