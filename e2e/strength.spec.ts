import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillStrengthEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { testStrengths } from "./test-resume";

test.describe("Strengths", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Strengths" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Strengths" })
    ).toBeVisible();
  });

  test("redraws the Preview when editing a Strength's Title and Description", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillStrengthEntry(page, 0, testStrengths[0]);

    await expectPreviewToChange(page, revision);
  });

  test("disables Add at three strengths and re-enables it when one is removed", async ({
    page,
  }) => {
    await waitForPreview(page);
    const addButton = page.getByRole("button", {
      name: "Add Another Strength",
    });

    await expect(addButton).toBeDisabled();

    let revision = await previewRevision(page);
    await page.getByRole("button", { name: "Remove" }).first().click();

    await expect(addButton).toBeEnabled();
    await expectPreviewToChange(page, revision);

    revision = await previewRevision(page);
    await addButton.click();
    await fillStrengthEntry(page, 2, testStrengths[2]);

    await expect(addButton).toBeDisabled();
    await expectPreviewToChange(page, revision);
  });

  test("removes every Entry down to the empty Strengths Section", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);
    const remove = page.getByRole("button", { name: "Remove" });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const count = await remove.count();
      if (count === 0) break;

      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    await expect(remove).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Add Strength" })
    ).toBeVisible();
    await expectPreviewToChange(page, revision);
  });
});
