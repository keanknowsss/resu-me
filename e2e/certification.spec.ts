import { expect, test } from "./fixtures";
import {
  expectPreviewToChange,
  fillCertificationEntry,
  previewRevision,
  waitForPreview,
} from "./helpers";
import { sampleResume } from "../src/constants/init";
import { testCertifications } from "./test-resume";

test.describe("Certifications", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Certifications" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Certifications" })
    ).toBeVisible();
  });

  test("redraws the Preview when editing a Certification's Name, Issuer and Year", async ({
    page,
  }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await fillCertificationEntry(page, 0, testCertifications[0]);

    await expectPreviewToChange(page, revision);
  });

  test("adds and removes Entries down to zero", async ({ page }) => {
    await waitForPreview(page);
    const addButton = page.getByRole("button", {
      name: "Add Another Certification",
    });

    let revision = await previewRevision(page);
    await addButton.click();
    await fillCertificationEntry(page, sampleResume.certifications.length, testCertifications[1]);
    await expectPreviewToChange(page, revision);

    const remove = page.getByRole("button", { name: "Remove" });
    revision = await previewRevision(page);

    for (let count = await remove.count(); count > 0; count = await remove.count()) {
      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    await expect(remove).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Add Certification" })
    ).toBeVisible();
    await expectPreviewToChange(page, revision);
  });
});
