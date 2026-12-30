import { expect, test } from "./fixtures";
import {
  menuButton,
  boxOf,
  confirmClear,
  fillPersonalInfo,
  fillWorkExperienceEntry,
  undoButton,
} from "./helpers";
import { testPersonalInfo, testSkills, testWorkExperience } from "./test-resume";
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
    await menuButton(page, "Skills").click();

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
    await menuButton(page, "Work Experience").click();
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
    const linkedIn = page.getByLabel("LinkedIn", { exact: true });
    await linkedIn.fill(testPersonalInfo.linkedIn);
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(linkedIn).toHaveCount(0);
    await expect(toasts(page).getByRole("listitem")).toHaveCount(0);

    await undoButton(page).click();

    await expect(linkedIn).toHaveValue(testPersonalInfo.linkedIn);
    await expect(linkedIn).toBeFocused();
  });

  test("shows the toast over the lower left of the Preview, clear of the top bar", async ({
    page,
  }) => {
    await confirmClear(page);
    const toast = toasts(page).getByRole("listitem");
    const bar = await boxOf(page.getByRole("toolbar", { name: "Resume actions" }));
    // What scrolls, above the strip of Zoom controls.
    const preview = await boxOf(page.getByRole("region", { name: "Preview Pages" }));

    // Polled: the toast slides into place.
    await expect
      .poll(async () => {
        const { x, y, height } = await boxOf(toast);

        return (
          x >= preview.x &&
          x - preview.x < 40 &&
          y >= bar.y + bar.height &&
          preview.y + preview.height - (y + height) < 40
        );
      })
      .toBe(true);
  });

  test("lets a click through a toast on its way out", async ({ page }) => {
    // Cleared, so that the one Skill typed here sits well above the toasts.
    await confirmClear(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.install();
    await page.reload();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await menuButton(page, "Skills").click();
    const [{ label }] = testSkills;
    await page.getByLabel("Skill").fill(label);
    await page.getByLabel("Skill").press("Enter");
    await page.getByRole("button", { name: `Remove ${label}` }).click();
    const toast = toasts(page).getByRole("listitem").filter({ hasText: "Skill removed" });
    await expect(toast).toHaveAttribute("data-mounted", "true");

    // Stopped, so that the leaving toast stays where it slides to, over the bar.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 2000));
    // From the top bar, which leaves the toast as typing would.
    await undoButton(page).click();
    await page.clock.runFor(50);
    await expect(toast).toHaveAttribute("data-removed", "true");

    const preview = page.getByRole("button", { name: "Preview", exact: true });
    const button = await boxOf(preview);
    await expect.poll(async () => (await boxOf(toast)).y + (await boxOf(toast)).height).toBeGreaterThan(button.y + 20);
    await page.mouse.click(button.x + button.width / 2, button.y + 10);

    await expect(preview).toHaveAttribute("aria-pressed", "true");
  });
});
