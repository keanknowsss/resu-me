import { expect, test } from "./fixtures";

const sections = [
  { sidebar: "Personal Information", heading: "Personal Information" },
  { sidebar: "Work Experience", heading: "Work Experience" },
  { sidebar: "Educational Background", heading: "Educational Background" },
  { sidebar: "Projects", heading: "Projects" },
  { sidebar: "Strengths", heading: "Strengths" },
  { sidebar: "Certifications", heading: "Certification" },
  { sidebar: "Skills", heading: "Skills" },
  { sidebar: "Achievements", heading: "Achievements" },
];

test.describe("Navigation", () => {
  test("opens on Personal Information with the Preview visible", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Personal Information" })
    ).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("lists the Sections in resume order", async ({ page }) => {
    await expect(page.getByRole("list").getByRole("button")).toHaveText(
      sections.map(section => section.sidebar)
    );
  });

  test("switches every Section and keeps the Preview visible", async ({ page }) => {
    const preview = page.getByRole("main");

    for (const section of sections) {
      await page.getByRole("button", { name: section.sidebar }).click();

      await expect(
        page.getByRole("heading", { level: 1, name: section.heading })
      ).toBeVisible();
      await expect(preview).toBeVisible();
    }
  });
});
