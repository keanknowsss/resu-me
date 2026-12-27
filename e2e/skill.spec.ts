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

  test("removes every Skill chip and redraws the Preview", async ({ page }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);
    const remove = page.getByRole("button", { name: /^Remove / });

    await expect(remove).toHaveCount(sampleResume.skills.length);

    for (let count = await remove.count(); count > 0; count = await remove.count()) {
      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    await expect(remove).toHaveCount(0);
    await expectPreviewToChange(page, revision);
  });

  test("keeps a category in Slate, through Undo, a reload and the Export", async ({
    page,
  }) => {
    const { label, category } = testSkills[0];
    const skill = page.getByLabel("Skill");
    const categoryField = page.getByLabel("Category");
    const chip = page.getByRole("listitem").filter({ hasText: label });

    await expect(categoryField).toHaveCount(0);
    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();

    await categoryField.fill(category);
    await skill.fill(label);
    await skill.press("Enter");
    await expect(chip).toContainText(category);
    await expect(categoryField).toHaveValue(category);

    await undoButton(page).click();
    await expect(chip).toHaveCount(0);
    await skill.fill(label);
    await skill.press("Enter");

    await page.reload();
    await waitForPreview(page);
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(chip).toContainText(category);

    const { text } = await extractPdfText(await exportPdfBytes(page));
    expect(text).toContain(`${category} ${label}`);
  });
});
