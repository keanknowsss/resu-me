import { expect, test } from "./fixtures";
import {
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
    await page.getByRole("button", { name: "Skills" }).click();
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
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(chip).toBeVisible();

    const { text } = await extractPdfText(await exportPdfBytes(page));
    expect(text).toContain(`${category} ${label}`);
  });
});
