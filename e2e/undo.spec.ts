import { expect, test } from "./fixtures";
import { confirmClear, fillPersonalInfo } from "./helpers";
import { testPersonalInfo } from "./test-resume";
import type { Page } from "@playwright/test";

const undoButton = (page: Page) =>
  page.getByRole("button", { name: "Undo", exact: true });

test.describe("Undo", () => {
  test.beforeEach(async ({ page }) => {
    await fillPersonalInfo(page, testPersonalInfo);
  });

  test("reverts the field still being typed in with one click", async ({
    page,
  }) => {
    const firstName = page.getByLabel("First Name");
    await firstName.press("End");
    await firstName.pressSequentially("ny");

    await undoButton(page).click();

    await expect(firstName).toHaveValue(testPersonalInfo.firstName);
    await expect(firstName).toBeFocused();
  });

  test("switches back to the Form of the Action and focuses its field", async ({
    page,
  }) => {
    const summary = page.getByLabel("Summary");
    await summary.press("Tab");
    await summary.fill("A second draft");
    await page.getByRole("button", { name: "Skills" }).click();

    await undoButton(page).click();

    await expect(summary).toHaveValue(testPersonalInfo.summary);
    await expect(summary).toBeFocused();
  });

  test("restores a Clear", async ({ page }) => {
    await confirmClear(page);
    await expect(page.getByLabel("First Name")).toHaveValue("");

    await undoButton(page).click();

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
  });

  test("has nothing to undo after a reload", async ({ page }) => {
    await page.getByLabel("Location").press("Tab");
    await expect(undoButton(page)).toBeEnabled();

    await page.reload();

    await expect(undoButton(page)).toBeDisabled();
  });
});
