import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillAchievementEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { sampleResume } from "../src/constants/init";
import { testAchievements } from "./test-resume";

test.describe("Achievements", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Achievements" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Achievements" })
    ).toBeVisible();
  });

  test("redraws the Preview when editing an Achievement's Award and Description", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillAchievementEntry(page, 0, testAchievements[0]);

    await expectPreviewToChange(page, revision);
  });

  test("adds and removes Entries down to zero", async ({ page }) => {
    await waitForPreview(page);
    const addButton = page.getByRole("button", {
      name: "Add Another Achievement",
    });

    let revision = await previewRevision(page);
    await addButton.click();
    await fillAchievementEntry(
      page,
      sampleResume.achievements.length,
      testAchievements[1]
    );
    await expectPreviewToChange(page, revision);

    const remove = page.getByRole("button", { name: "Remove" });
    revision = await previewRevision(page);

    for (let count = await remove.count(); count > 0; count = await remove.count()) {
      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    await expect(remove).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Add Achievement" })
    ).toBeVisible();
    await expectPreviewToChange(page, revision);
  });
});
