import { expect, test } from "./fixtures";
import {
  confirmClear,
  fillPersonalInfo,
  fillWorkExperienceEntry,
  undoButton,
} from "./helpers";
import { testPersonalInfo, testWorkExperience } from "./test-resume";
import type { Page } from "@playwright/test";

const toasts = (page: Page) =>
  page.getByRole("region", { name: /Notifications/ });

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

  test("leaves Ctrl/Cmd+Z to the browser inside a field", async ({ page }) => {
    const firstName = page.getByLabel("First Name");
    const lastName = page.getByLabel("Last Name");
    await firstName.press("End");
    await firstName.pressSequentially("ny");
    await lastName.press("End");
    await lastName.pressSequentially("x");

    await lastName.press("ControlOrMeta+z");

    // The browser took back the typing; the app left the earlier Action alone.
    await expect(lastName).toHaveValue(testPersonalInfo.lastName);
    await expect(firstName).toHaveValue(`${testPersonalInfo.firstName}ny`);
  });

  test("undoes on Ctrl/Cmd+Z outside a field", async ({ page }) => {
    await confirmClear(page);
    await expect(toasts(page).getByText("Resume cleared")).toBeVisible();

    await page.keyboard.press("ControlOrMeta+z");

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
    await expect(toasts(page).getByRole("listitem")).toHaveCount(0);
  });

  test("undoes a removal from its toast", async ({ page }) => {
    const [entry] = testWorkExperience;
    const employer = page.locator("#employer-0");
    await confirmClear(page);
    await page.getByRole("button", { name: "Work Experience" }).click();
    await page.getByRole("button", { name: "Add Work Experience" }).click();
    await fillWorkExperienceEntry(page, 0, entry);
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(employer).toHaveCount(0);

    // The Clear's toast, which also has an Undo, can still be sliding away.
    await toasts(page)
      .getByRole("listitem")
      .filter({ hasText: "Work experience removed" })
      .getByRole("button", { name: "Undo" })
      .click();

    await expect(toasts(page).getByRole("listitem")).toHaveCount(0);
    await expect(employer).toHaveValue(entry.employer);
  });

  // Removing a LinkedIn shows no toast, so the floating bar undoes it.
  test("brings back a removed LinkedIn and focuses it", async ({ page }) => {
    // Cleared, so only the LinkedIn added here has a Remove button.
    await confirmClear(page);
    await page.getByRole("button", { name: "Add LinkedIn" }).click();
    const linkedIn = page.getByLabel("LinkedIn");
    await linkedIn.fill(testPersonalInfo.linkedIn);
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(linkedIn).toHaveCount(0);
    await expect(toasts(page).getByRole("listitem")).toHaveCount(0);

    await undoButton(page).click();

    await expect(linkedIn).toHaveValue(testPersonalInfo.linkedIn);
    await expect(linkedIn).toBeFocused();
  });

  test("shows the toast clear of the floating bar", async ({ page }) => {
    await confirmClear(page);
    const toast = toasts(page).getByRole("listitem");
    const bar = page.getByRole("toolbar", { name: "Resume actions" });

    // Polled: the toast slides into place.
    await expect
      .poll(async () => {
        const toastBox = (await toast.boundingBox())!;
        const barBox = (await bar.boundingBox())!;

        return barBox.y - (toastBox.y + toastBox.height);
      })
      .toBeGreaterThan(0);
  });
});
