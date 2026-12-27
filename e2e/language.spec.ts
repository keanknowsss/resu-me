import { expect, test } from "./fixtures";
import {
  changeTemplateButton,
  expectPreviewToChange,
  exportPdfBytes,
  fillLanguageEntry,
  previewRevision,
  templateChoice,
  undoButton,
  waitForPreview,
} from "./helpers";
import { testLanguages } from "./test-resume";
import { extractPdfText } from "../src/test/pdfText";

test.describe("Languages", () => {
  test("is not in Classic's Menu", async ({ page }) => {
    const menu = page.getByRole("list", { name: "Menu" });

    await expect(menu.getByRole("button", { name: "Skills" })).toBeVisible();
    await expect(menu.getByRole("button", { name: "Languages" })).toHaveCount(0);
  });

  test("adds, edits and removes Entries, through Undo, a reload and the Export", async ({
    page,
  }) => {
    const [first, second] = testLanguages;
    const names = page.getByLabel("Language", { exact: true });
    const proficiencies = page.getByLabel("Proficiency");
    const remove = page.getByRole("button", { name: "Remove", exact: true });

    await changeTemplateButton(page).click();
    await templateChoice(page, "Slate").click();
    await page.getByRole("button", { name: "Languages" }).click();
    await waitForPreview(page);

    // From none, so that the Sample resume's Entries don't matter.
    for (let count = await remove.count(); count > 0; count = await remove.count()) {
      await remove.first().click();
      await expect.poll(() => remove.count()).toBeLessThan(count);
    }

    const revision = await previewRevision(page);
    await page.getByRole("button", { name: "Add Language" }).click();
    await fillLanguageEntry(page, 0, first);
    await page.getByRole("button", { name: "Add Another Language" }).click();
    await fillLanguageEntry(page, 1, second);
    await expectPreviewToChange(page, revision);

    await remove.first().click();
    await expect(names).toHaveCount(1);
    await expect(names).toHaveValue(second.name);
    await undoButton(page).click();
    await expect(names).toHaveCount(2);
    await expect(names.first()).toHaveValue(first.name);

    await page.reload();
    await waitForPreview(page);
    await page.getByRole("button", { name: "Languages" }).click();
    await expect(proficiencies.nth(1)).toHaveValue(second.proficiency);

    const { text } = await extractPdfText(await exportPdfBytes(page));
    // A line too long for the column wraps.
    expect(text.replace(/\s+/g, " ")).toContain(
      testLanguages.map(entry => `${entry.name} - ${entry.proficiency}`).join(" ")
    );
  });
});
