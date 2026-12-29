import { expect, test } from "./fixtures";
import { exportPdfBytes, menuButton, openEntry, waitForPreview } from "./helpers";
import { extractPdfText } from "../src/test/pdfText";

test("a wrong End Date is marked and left out, and holds nothing up", async ({ page }) => {
  const message = page.getByText("End Date is before Start Date, so the resume leaves it out.");
  const endDate = page.locator("#end-date-0");
  await menuButton(page, "Work Experience").click();

  await page.locator("#start-date-0").fill("2021-03-01");
  await endDate.fill("2007-04-01");
  await endDate.blur();

  await expect(message).toBeVisible();
  await expect(endDate).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Employer").fill("Still typing Ltd");
  await menuButton(page, "Skills").click();
  await waitForPreview(page);
  const { text } = await extractPdfText(await exportPdfBytes(page));
  expect(text).toContain("Still typing Ltd");
  expect(text).toContain("2021");
  expect(text).not.toContain("2007");

  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.reload();
  await menuButton(page, "Work Experience").click();
  await openEntry(page, "workExperience", 0);
  await expect(endDate).toHaveValue("2007-04-01");
  await expect(message).toBeVisible();
});
