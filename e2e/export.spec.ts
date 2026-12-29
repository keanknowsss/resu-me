import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  menuButton,
  exportPdfBytes,
  fillPersonalInfo,
  fillWorkExperienceEntry,
  previewPane,
  waitForPreview,
} from "./helpers";
import { testPersonalInfo, testWorkExperience } from "./test-resume";
import { extractPdfText } from "../src/test/pdfText";

const EXPORT_BUTTON = "Export PDF";

async function exportResume(page: Page) {
  const download = page.waitForEvent("download");

  await page.getByRole("button", { name: EXPORT_BUTTON }).click();

  return download;
}

test.describe("Export", () => {
  test("keeps Export PDF above the Preview without causing horizontal overflow", async ({
    page,
  }) => {
    await waitForPreview(page);

    const button = page.getByRole("button", { name: "Export PDF" });
    await expect(button).toBeVisible();

    const buttonBox = await button.boundingBox();
    const previewBox = await previewPane(page).boundingBox();

    if (!buttonBox || !previewBox) throw new Error("The top bar was not laid out.");

    expect(buttonBox.x).toBeGreaterThanOrEqual(previewBox.x);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(
      previewBox.x + previewBox.width
    );
    expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(previewBox.y);

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1024, height: 768 },
    ]) {
      await page.setViewportSize(viewport);

      await expect
        .poll(async () =>
          page.evaluate(() => {
            const root = document.documentElement;
            const preview = document.querySelector("main");

            return {
              app: Math.max(0, root.scrollWidth - root.clientWidth),
              preview: preview
                ? Math.max(0, preview.scrollWidth - preview.clientWidth)
                : 0,
            };
          })
        )
        .toEqual({ app: 0, preview: 0 });
    }
  });

  test("downloads a PDF named after the person", async ({ page }) => {
    await waitForPreview(page);
    await fillPersonalInfo(page, testPersonalInfo);

    const download = await exportResume(page);

    expect(download.suggestedFilename()).toBe("Alexandria-Chen-Resume.pdf");
  });

  test("falls back to Resume.pdf when both names are empty", async ({ page }) => {
    await waitForPreview(page);

    await page.getByLabel("First Name").fill("");
    await page.getByLabel("Last Name").fill("");

    const download = await exportResume(page);

    expect(download.suggestedFilename()).toBe("Resume.pdf");
  });

  test("downloads values typed through the Forms as selectable text", async ({
    page,
  }) => {
    const entry = testWorkExperience[0];

    await waitForPreview(page);
    await fillPersonalInfo(page, testPersonalInfo);

    await menuButton(page, "Work Experience").click();
    await fillWorkExperienceEntry(page, 0, entry);

    const { text } = await extractPdfText(await exportPdfBytes(page));

    expect(text).toContain("ALEXANDRIA RUTH CHEN");
    expect(text).toContain(testPersonalInfo.jobTitle);
    expect(text).toContain(testPersonalInfo.email);
    expect(text).toContain(testPersonalInfo.contactNumber);
    expect(text).toContain(testPersonalInfo.location);
    expect(text).toContain(testPersonalInfo.summary);
    expect(text).toContain(entry.jobTitle);
    expect(text).toContain(entry.employer);
    expect(text).toContain("2021 - 2024");
    expect(text).toContain(entry.description);
  });
});
