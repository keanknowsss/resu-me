import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  menuButton,
  confirmClear,
  boxOf,
  changeTemplateButton,
  expectPreviewToChange,
  exportPdfBytes,
  previewRevision,
  templateChoice,
  undoButton,
  waitForPreview,
} from "./helpers";
import { sampleResume } from "../src/constants/init";
import { testSkills } from "./test-resume";
import { extractPdfText } from "../src/test/pdfText";

test.describe("Skills", () => {
  test.beforeEach(async ({ page }) => {
    await menuButton(page, "Skills").click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Skills" })
    ).toBeVisible();
  });

  test("adds a Skill on Enter and redraws the Preview", async ({ page }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);
    const input = page.getByLabel("Skill");

    await input.fill(testSkills[0].label);
    await input.press("Enter");

    await expect(
      page.getByText(testSkills[0].label, { exact: true })
    ).toBeVisible();
    await expect(input).toHaveValue("");
    await expectPreviewToChange(page, revision);
  });

  test("adds a Skill from Add and ignores blank input", async ({ page }) => {
    await waitForPreview(page);
    const input = page.getByLabel("Skill");
    const add = page.getByRole("button", { name: "Add", exact: true });
    const remove = page.getByRole("button", { name: /^Remove / });

    await expect(remove).toHaveCount(sampleResume.skills.length);
    await input.fill("   ");
    await add.click();
    await expect(remove).toHaveCount(sampleResume.skills.length);

    const revision = await previewRevision(page);
    await input.fill(testSkills[1].label);
    await add.click();

    await expect(
      page.getByText(testSkills[1].label, { exact: true })
    ).toBeVisible();
    await expect(remove).toHaveCount(sampleResume.skills.length + 1);
    await expect(input).toHaveValue("");
    await expectPreviewToChange(page, revision);
  });

  test("removes a Skill chip and redraws the Preview", async ({ page }) => {
    await waitForPreview(page);
    const input = page.getByLabel("Skill");
    for (const { label } of testSkills.slice(0, 2)) {
      await input.fill(label);
      await input.press("Enter");
    }
    const revision = await previewRevision(page);

    await page.getByRole("button", { name: `Remove ${testSkills[0].label}` }).click();

    await expect(page.getByText(testSkills[0].label, { exact: true })).toHaveCount(0);
    await expect(page.getByText(testSkills[1].label, { exact: true })).toBeVisible();
    await expectPreviewToChange(page, revision);
  });

  test("keeps a category in Slate, through Undo, a reload and the Export", async ({
    page,
  }) => {
    const { label, category } = testSkills[0];
    const newCategory = page.getByLabel("New category");
    const card = page.getByRole("group", { name: category });
    const chip = card.getByRole("listitem").filter({ hasText: label });

    await expect(newCategory).toHaveCount(0);
    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();

    await newCategory.fill(category);
    await newCategory.press("Enter");
    await expect(card.getByLabel("Skill")).toBeFocused();
    await page.keyboard.type(label);
    await page.keyboard.press("Enter");
    await expect(chip).toBeVisible();

    await undoButton(page).click();
    await expect(chip).toHaveCount(0);
    await expect(card.getByLabel("Skill")).toBeFocused();
    await page.keyboard.type(label);
    await page.keyboard.press("Enter");

    await page.reload();
    await waitForPreview(page);
    await menuButton(page, "Skills").click();
    await expect(chip).toBeVisible();

    const { text } = await extractPdfText(await exportPdfBytes(page));
    expect(text).toContain(`${category} ${label}`);
  });

  /** Leaves only the Test resume's Skills, typed in Slate with their categories. */
  async function typeSkills(page: Page) {
    await confirmClear(page);
    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();

    for (const { label, category } of testSkills) {
      if (category) {
        await page.getByLabel("New category").fill(category);
        await page.getByLabel("New category").press("Enter");
      }
      const card = page.getByRole("group", { name: category || "No category" });
      await card.getByLabel("Skill").fill(label);
      await card.getByLabel("Skill").press("Enter");
    }
  }

  test("moves a Skill by keyboard and by pointer, and the Export follows", async ({ page }) => {
    const exported = async () =>
      (await extractPdfText(await exportPdfBytes(page))).text.replace(/\s+/g, " ");
    const name = (label: string) => page.getByRole("button", { name: `Move ${label}`, exact: true });
    const group = (category: string) => page.getByRole("group", { name: category });
    const [terraform, observability] = testSkills;
    await typeSkills(page);
    await changeTemplateButton(page).click();
    await templateChoice(page, "Classic").click();
    await waitForPreview(page);

    await name(observability.label).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Move earlier" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Move earlier" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(name(observability.label)).toBeFocused();
    expect(await exported()).toContain(`${observability.label} ${terraform.label}`);

    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();
    await name(observability.label).click();
    await page.getByRole("menuitem", { name: terraform.category }).click();

    await expect(name(observability.label)).toBeFocused();
    await expect(page.getByText(`Skill moved to ${terraform.category}`)).toBeVisible();
    await expect(
      group(terraform.category).getByRole("button", { name: `Move ${observability.label}`, exact: true })
    ).toBeVisible();
    expect(await exported()).toContain(
      `${terraform.category} ${terraform.label}, ${observability.label}`
    );

    await undoButton(page).click();
    await expect(
      group(observability.category).getByRole("button", { name: `Move ${observability.label}`, exact: true })
    ).toBeFocused();
  });

  test("keeps the menu of the last Skill in a row inside the Form", async ({ page }) => {
    await typeSkills(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const form = page.locator(".fields-container");

    for (const chip of await form.getByRole("button", { name: /^Move / }).all()) {
      await chip.click();
      const menu = await boxOf(page.getByRole("menu"));
      const box = await boxOf(form);
      expect(menu.x).toBeGreaterThanOrEqual(box.x);
      expect(menu.x + menu.width).toBeLessThanOrEqual(box.x + box.width);
      await page.keyboard.press("Escape");
    }
  });
});
