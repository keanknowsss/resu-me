import { expect, test } from "./fixtures";
import {
  menuButton,
  boxOf,
  changeTemplateButton,
  confirmClear,
  overlap,
  fillStrengthEntry,
  templateChoice,
  templatePicker,
  undoButton,
  waitForPreview,
} from "./helpers";
import type { TemplateName } from "./helpers";
import { testPersonalInfo, testStrengths } from "./test-resume";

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

  test("shows filled pictures of one size, even of a cleared Resume", async ({ page }) => {
    await confirmClear(page);
    await changeTemplateButton(page).click();
    const boxes = [];

    for (const name of ["Classic", "Slate", "Accent"] as const) {
      const choice = templateChoice(page, name);
      const picture = choice.locator("canvas");
      await expect(picture).toBeVisible({ timeout: 15_000 });
      expect(
        await picture.evaluate(element => {
          const canvas = element as HTMLCanvasElement;
          const { data } = canvas
            .getContext("2d")!
            .getImageData(canvas.width / 2, 0, canvas.width / 2, canvas.height);

          return data.some(channel => channel < 128);
        })
      ).toBe(true);
      const { width, height } = await boxOf(choice);
      boxes.push({ width: Math.round(width), height: Math.round(height) });
    }

    expect(boxes[1]).toEqual(boxes[0]);
    expect(boxes[2]).toEqual(boxes[0]);
  });

  test("says after a change what it hides of the user's own content", async ({ page }) => {
    const toast = page.getByText(/^Not shown in/);
    const change = async (name: TemplateName) => {
      await changeTemplateButton(page).click();
      await templateChoice(page, name).click();
      await expect(templatePicker(page)).toBeHidden();
    };

    // The Sample resume isn't the user's content.
    await change("Slate");
    await expect(toast).toHaveCount(0);
    await change("Classic");

    await confirmClear(page);
    await menuButton(page, "Strengths").click();
    await page.getByRole("button", { name: "Add Strength" }).click();
    await fillStrengthEntry(page, 0, testStrengths[0]);
    await change("Slate");
    await expect(toast).toHaveText("Not shown in Slate: Strengths. Your content is still saved.");

    // Accent hides nothing that Slate showed.
    await change("Accent");
    await expect(toast).toHaveCount(0);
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
    test(`puts "Change Template" at the top of the Preview at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      // On a phone the Preview takes turns with the Form.
      if (viewport.width < 640) await page.getByRole("button", { name: "Preview" }).click();
      const main = await boxOf(page.getByRole("main"));
      const button = await boxOf(changeTemplateButton(page));

      expect(button.x).toBeGreaterThanOrEqual(main.x);
      // A phone's Preview bar names the Preview first, and has the button at its end.
      if (viewport.width >= 640) expect(button.x - main.x).toBeLessThan(main.width / 10);
      // In the bar above a wide window's Preview, and in the Preview's own on a phone.
      expect(Math.abs(button.y - main.y)).toBeLessThan(main.height / 10);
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
      // On a phone it is in the Preview, and at the foot of the Menu.
      if (viewport.width < 640) await page.getByRole("button", { name: "Preview" }).click();

      await expect(changeTemplateButton(page)).toBeInViewport({ ratio: 1 });
      expect(await overlap(changeTemplateButton(page), saved)).toBe(false);
      const others = page.locator("button:visible").filter({ hasNotText: "Change Template" });
      for (const other of await others.all()) {
        if (await other.isHidden()) continue;
        expect(await overlap(changeTemplateButton(page), other)).toBe(false);
      }
    });
  }
});
