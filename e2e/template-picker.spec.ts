import type { Locator } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  boxOf,
  changeTemplateButton,
  confirmClear,
  fillProjectEntry,
  fillStrengthEntry,
  templateChoice,
  templatePicker,
  undoButton,
  waitForPreview,
} from "./helpers";
import { testPersonalInfo, testProjects, testStrengths } from "./test-resume";

async function overlap(one: Locator, other: Locator) {
  const [a, b] = [await boxOf(one), await boxOf(other)];

  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

test.describe("Template picker", () => {
  test("opens on a first visit with a picture, and Classic opens the Form and Preview", async ({
    page,
  }) => {
    // Undoes the fixture's choice.
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await expect(templateChoice(page, "Classic")).toBeVisible();
    await expect(page.getByRole("main")).toBeHidden();
    await expect(templateChoice(page, "Classic").locator("canvas")).toBeVisible({ timeout: 15_000 });
    const picture = await boxOf(templateChoice(page, "Classic").locator("canvas"));
    expect(picture.width / picture.height).toBeCloseTo(8.5 / 11, 2);

    await templateChoice(page, "Classic").click();

    await expect(templatePicker(page)).toBeHidden();
    await expect(page.getByLabel("First Name")).toBeVisible();
    await waitForPreview(page);
  });

  test("opens a Resume saved before Templates without asking", async ({ page }) => {
    await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
    await expect(page.getByRole("status")).toHaveText("Saved");
    // Such a save has no choice of Template beside it.
    await page.evaluate(() => localStorage.removeItem("resu-me:template:v1"));
    await page.reload();

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
    await expect(templatePicker(page)).toBeHidden();
  });

  test("keeps the choice after a reload and after a Clear", async ({ page }) => {
    await page.reload();
    await expect(page.getByRole("main")).toBeVisible();
    await expect(templatePicker(page)).toBeHidden();

    await confirmClear(page);
    await page.reload();
    await expect(page.getByRole("main")).toBeVisible();
    await expect(templatePicker(page)).toBeHidden();
  });

  test("opens and goes back from the keyboard, with nothing changed", async ({
    page,
  }) => {
    const firstName = page.getByLabel("First Name");
    await firstName.fill("Draft");
    await firstName.blur();
    await firstName.fill(testPersonalInfo.firstName);

    await changeTemplateButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(
      templatePicker(page).getByRole("heading", { name: "Choose a Template" })
    ).toBeFocused();
    await expect(templateChoice(page, "Classic")).toHaveAttribute("aria-current", "true");
    await page.keyboard.press("ControlOrMeta+z");
    await page.keyboard.press("Tab");
    await expect(templateChoice(page, "Classic")).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(changeTemplateButton(page)).toBeFocused();
    await expect(firstName).toHaveValue(testPersonalInfo.firstName);
    await undoButton(page).click();
    await expect(firstName).toHaveValue("Draft");
  });

  test("names the filled content a Template doesn't show", async ({
    page,
  }) => {
    await confirmClear(page);
    await page.getByRole("button", { name: "Projects" }).click();
    await page.getByRole("button", { name: "Add Project" }).click();
    await fillProjectEntry(page, 0, testProjects[0]);
    await page.getByRole("button", { name: "Strengths" }).click();
    await page.getByRole("button", { name: "Add Strength" }).click();
    await fillStrengthEntry(page, 0, testStrengths[0]);
    await changeTemplateButton(page).click();
    const slate = templateChoice(page, "Slate");

    await expect(slate).toHaveAccessibleName(
      "Slate Not shown in this Template: Project Role, Strengths"
    );
    await expect(templateChoice(page, "Classic")).toHaveAccessibleName("Classic");
    // Wraps under its picture, and leaves the pictures level with each other.
    const picture = await boxOf(slate.locator(".template-picture"));
    const message = await boxOf(slate.getByText("Not shown in this Template"));
    const other = await boxOf(
      templateChoice(page, "Classic").locator(".template-picture")
    );
    expect(message.width).toBeLessThanOrEqual(picture.width);
    expect((await boxOf(slate)).width).toBeLessThan(picture.width + 30);
    expect(picture.y).toBeCloseTo(other.y, 0);
  });

  test("leaves nothing to undo after a change of Template, even a Clear", async ({
    page,
  }) => {
    const firstName = page.getByLabel("First Name");
    await firstName.fill(testPersonalInfo.firstName);
    await confirmClear(page);
    await expect(undoButton(page)).toBeEnabled();

    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();

    await expect(undoButton(page)).toBeDisabled();
    // Focus is on "Change Template", outside any text field.
    await expect(changeTemplateButton(page)).toBeFocused();
    await page.keyboard.press("ControlOrMeta+z");
    await expect(firstName).toHaveValue("");
    await expect(undoButton(page)).toBeDisabled();
  });

  test("keeps an edit when reloading from the picker straight after typing", async ({
    page,
  }) => {
    await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
    await changeTemplateButton(page).click();
    await page.reload();

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 600, height: 800 },
  ]) {
    test(`floats "Change Template" at the top left of the Preview at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const main = await boxOf(page.getByRole("main"));
      const button = await boxOf(changeTemplateButton(page));

      expect(button.x).toBeGreaterThanOrEqual(main.x);
      expect(button.x - main.x).toBeLessThan(main.width / 10);
      expect(button.y - main.y).toBeLessThan(main.height / 10);
    });
  }

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 600, height: 800 },
    { width: 390, height: 800 },
  ]) {
    test(`keeps "Change Template" clear of the other controls at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
      const saved = page.getByRole("status");
      await expect(saved).toHaveText("Saved");

      await expect(changeTemplateButton(page)).toBeInViewport({ ratio: 1 });
      expect(await overlap(changeTemplateButton(page), saved)).toBe(false);
      expect(
        await overlap(changeTemplateButton(page), page.getByRole("toolbar"))
      ).toBe(false);
    });
  }
});
