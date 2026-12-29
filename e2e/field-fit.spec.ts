import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  boxOf,
  changeTemplateButton,
  confirmClear,
  menuButton,
  templateChoice,
} from "./helpers";
import { longestValues } from "./test-resume";

/** The values that don't fit their field, going by the width of their text. */
const cutOff = (page: Page) =>
  page.locator(".fields-container input:not([type=checkbox])").evaluateAll(fields =>
    (fields as HTMLInputElement[])
      .filter(field => {
        if (field.type === "date") return field.scrollWidth > field.clientWidth;

        const style = getComputedStyle(field);
        const context = document.createElement("canvas").getContext("2d")!;
        context.font = style.font;
        // Suggestions add an arrow inside the field.
        const room =
          field.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight) -
          (field.list ? 24 : 0);

        return context.measureText(field.value).width > room;
      })
      .map(field => field.value)
  );

async function useTemplate(page: Page, template: "Classic" | "Slate") {
  if (template === "Classic") return;

  await changeTemplateButton(page).click();
  await templateChoice(page, template).click();
}

for (const template of ["Classic", "Slate"] as const) {
  test(`long values fit their fields in ${template} at 1440px`, async ({ page }) => {
    await confirmClear(page);
    await useTemplate(page, template);
    const menu = page.getByRole("list", { name: "Menu" }).getByRole("button");

    for (const section of await menu.allTextContents()) {
      const values = longestValues[section];
      if (!values) continue;

      await menuButton(page, section).click();
      if (section !== "Personal Information") {
        await page.locator(".entries > button").click();
      }
      for (const [field, value] of Object.entries(values)) {
        await page.locator(field).fill(value);
      }

      expect(await cutOff(page), section).toEqual([]);
    }
  });
}

for (const width of [1440, 1024]) {
  test(`a category and a Skill each take a row, and fit, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await useTemplate(page, "Slate");
    await menuButton(page, "Skills").click();
    await page.getByLabel("New category").fill("Stakeholder Engagement");
    await page.getByLabel("New category").press("Enter");

    const card = page.getByRole("group", { name: "Stakeholder Engagement" });
    await card.getByRole("textbox", { name: "Skill" }).fill("Stakeholder Engagement");

    expect(await cutOff(page)).toEqual([]);
    const category = await boxOf(card.getByRole("textbox", { name: "Category" }));
    const skill = await boxOf(card.getByRole("textbox", { name: "Skill" }));
    const whole = await boxOf(card);
    expect(skill.y).toBeGreaterThanOrEqual(category.y + category.height);
    expect(category.width).toBeGreaterThan(whole.width - 4);
  });
}
