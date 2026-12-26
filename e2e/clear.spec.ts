import { expect, test } from "./fixtures";
import {
  fillPersonalInfo,
  previewPages,
  waitForPreview,
} from "./helpers";
import { testPersonalInfo, testSkills } from "./test-resume";
import type { Page } from "@playwright/test";

async function confirmClear(page: Page) {
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Clear resume" })
    .click();
}

/** For each Page of the Preview, whether every pixel is white. */
function blankPages(page: Page) {
  return previewPages(page).evaluateAll(canvases =>
    (canvases as HTMLCanvasElement[]).map(canvas =>
      canvas
        .getContext("2d")!
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.every(channel => channel === 255)
    )
  );
}

async function expectBlankForms(page: Page) {
  for (const label of ["First Name", "Last Name", "Job Title", "Summary"]) {
    await expect(page.getByLabel(label)).toHaveValue("");
  }

  await page.getByRole("button", { name: "Skills" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(0);
}

test.describe("Clear", () => {
  test.beforeEach(async ({ page }) => {
    await fillPersonalInfo(page, testPersonalInfo);
    await page.getByRole("button", { name: "Skills" }).click();
    await page.getByLabel("Skill").fill(testSkills[0]);
    await page.getByLabel("Skill").press("Enter");
    await page.getByRole("button", { name: "Personal Information" }).click();
  });

  test("empties the Forms and the Preview, and stays blank after a reload", async ({
    page,
  }) => {
    await waitForPreview(page);
    await expect(page.getByRole("status")).toHaveText("Saved");
    expect(await blankPages(page)).not.toContain(true);

    await confirmClear(page);

    await expect
      .poll(() => blankPages(page), { timeout: 15_000 })
      .toEqual([true]);
    await expect(page.getByRole("status")).toHaveText("Saved");
    await page.reload();
    await expectBlankForms(page);
  });

  test("keeps the Clear when reloading straight after confirming", async ({
    page,
  }) => {
    await confirmClear(page);
    await page.reload();

    await expectBlankForms(page);
  });

  test("works from the keyboard, beside Export PDF", async ({ page }) => {
    const bar = page.getByRole("toolbar", { name: "Resume actions" });
    const clear = bar.getByRole("button", { name: "Clear", exact: true });
    const exportPdf = bar.getByRole("button", { name: "Export PDF" });
    const clearBox = (await clear.boundingBox())!;
    const exportBox = (await exportPdf.boundingBox())!;
    expect(clearBox.y).toBe(exportBox.y);
    expect(clearBox.x + clearBox.width).toBeLessThanOrEqual(exportBox.x);

    await clear.press("Enter");
    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(clear).toBeFocused();
    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );

    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");

    await expect(page.getByLabel("First Name")).toHaveValue("");
    await expect(clear).toBeFocused();
  });
});
