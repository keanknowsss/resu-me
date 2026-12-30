import { readFile } from "node:fs/promises";
import { expect, type Locator, type Page } from "@playwright/test";
import type {
  TypedEducation,
  TypedProject,
  TypedWorkExperience,
} from "./test-resume";
import type {
  Achievement,
  Certification,
  Language,
  PersonalInfo,
  Strength,
  WorkExperience,
} from "../src/types";

/** Where the Form and Preview take turns, the button for one of them. */
export function viewButton(page: Page, name: "Edit" | "Preview") {
  return page.getByRole("button", { name, exact: true });
}

export function templatePicker(page: Page) {
  return page.getByRole("region", { name: "Choose a Template" });
}

export type TemplateName = "Classic" | "Slate" | "Accent";

export function templateChoice(page: Page, name: TemplateName) {
  return templatePicker(page).getByRole("button", { name });
}

export function changeTemplateButton(page: Page) {
  return page.getByRole("button", { name: "Change Template" });
}

export function previewPane(page: Page) {
  return page.locator('[aria-label="Resume Preview"]');
}

export function previewPages(page: Page) {
  return previewPane(page).locator("canvas");
}

/** For each Page of the Preview, whether every pixel is white. */
export function blankPages(page: Page) {
  return previewPages(page).evaluateAll(canvases =>
    (canvases as HTMLCanvasElement[]).map(canvas =>
      canvas
        .getContext("2d")!
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.every(channel => channel === 255)
    )
  );
}

export async function previewRevision(page: Page) {
  const revision = await previewPane(page).getAttribute("data-render-revision");

  return Number(revision ?? 0);
}

export async function waitForPreview(page: Page) {
  await expect
    .poll(() => previewRevision(page), { timeout: 15_000 })
    .toBeGreaterThanOrEqual(1);
  await expect(previewPages(page).first()).toBeVisible();
}

export async function expectPreviewToChange(page: Page, previousRevision: number) {
  await expect
    .poll(() => previewRevision(page), { timeout: 15_000 })
    .toBeGreaterThan(previousRevision);
}

export async function fillPersonalInfo(page: Page, info: PersonalInfo) {
  await page.getByLabel("First Name").fill(info.firstName);
  await page.getByLabel("Middle Name").fill(info.middleName ?? "");
  await page.getByLabel("Last Name").fill(info.lastName);
  await page.getByLabel("Job Title").fill(info.jobTitle);
  await page.getByLabel("Email Address").fill(info.email);
  await page.getByLabel("Contact Number").fill(info.contactNumber);
  await page.getByLabel("Location").fill(info.location);
  await page.getByLabel("Summary").fill(info.summary);
}

/** The Menu's button for a Section. */
export function menuButton(page: Page, name: string) {
  return page.getByRole("list", { name: "Menu" }).getByRole("button", { name, exact: true });
}

/** Opens an Entry of a Section that folds them, if it isn't open. */
export async function openEntry(
  page: Page,
  section: "workExperience" | "education" | "projects",
  index: number
) {
  const toggle = page.locator(`#${section}-entry-${index}`);

  if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
}

export async function fillWorkExperienceEntry(
  page: Page,
  index: number,
  entry: TypedWorkExperience
) {
  await openEntry(page, "workExperience", index);
  await page.locator(`#job-title-${index}`).fill(entry.jobTitle);
  await page.locator(`#employer-${index}`).fill(entry.employer);
  await page.locator(`#start-date-${index}`).fill(entry.startDate);

  if (entry.isCurrent) {
    await page.locator(`#is-current-${index}`).check();
  } else {
    await page.locator(`#end-date-${index}`).fill(entry.endDate);
  }

  await page.locator(`#work-experience-description-${index}`).fill(entry.description);
}

export async function fillEducationEntry(
  page: Page,
  index: number,
  entry: TypedEducation
) {
  await openEntry(page, "education", index);
  await page.locator(`#program-${index}`).fill(entry.program);
  await page.locator(`#institution-${index}`).fill(entry.institution);
  await page.locator(`#education-location-${index}`).fill(entry.location ?? "");
  await page.locator(`#education-start-date-${index}`).fill(entry.startDate);

  if (entry.isCurrent) {
    await page.locator(`#is-current-education-${index}`).check();
  } else {
    await page.locator(`#education-end-date-${index}`).fill(entry.endDate);
  }

  await page.locator(`#education-description-${index}`).fill(entry.description);
}

export async function fillProjectEntry(
  page: Page,
  index: number,
  entry: TypedProject
) {
  await openEntry(page, "projects", index);
  await page.locator(`#project-title-${index}`).fill(entry.title);
  await page.locator(`#project-role-${index}`).fill(entry.role);
  await page.locator(`#project-start-date-${index}`).fill(entry.startDate);

  if (entry.isCurrent) {
    await page.locator(`#is-current-project-${index}`).check();
  } else {
    await page.locator(`#project-end-date-${index}`).fill(entry.endDate);
  }

  await page.locator(`#project-description-${index}`).fill(entry.description);
}

export async function fillStrengthEntry(
  page: Page,
  index: number,
  entry: Strength
) {
  await page.locator(`#strength-title-${index}`).fill(entry.title);
  await page.locator(`#strength-description-${index}`).fill(entry.description);
}

export async function fillCertificationEntry(
  page: Page,
  index: number,
  entry: Certification
) {
  await page.locator(`#certification-name-${index}`).fill(entry.name);
  await page.locator(`#certification-issuer-${index}`).fill(entry.issuer);
  await page.locator(`#certification-year-${index}`).fill(entry.year);
}

export async function fillLanguageEntry(page: Page, index: number, entry: Language) {
  await page.locator(`#language-name-${index}`).fill(entry.name);
  await page.locator(`#language-proficiency-${index}`).fill(entry.proficiency);
}

export async function fillAchievementEntry(
  page: Page,
  index: number,
  entry: Achievement
) {
  await page.locator(`#achievement-award-${index}`).fill(entry.award);
  await page
    .locator(`#achievement-description-${index}`)
    .fill(entry.description);
}

export function yearRange(entry: Pick<WorkExperience, "startDate" | "endDate" | "isCurrent">) {
  const startYear = entry.startDate.slice(0, 4);

  if (entry.isCurrent) return `${startYear} - Present`;

  return `${startYear} - ${entry.endDate.slice(0, 4)}`;
}

export async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();

  if (!box) throw new Error("Expected the element to be on the page");

  return box;
}

export function undoButton(page: Page) {
  return page
    .getByRole("toolbar", { name: "Resume actions" })
    .getByRole("button", { name: "Undo", exact: true });
}

export async function confirmClear(page: Page) {
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Clear resume" })
    .click();
}

/** Exports the Resume and reads the downloaded PDF. */
export async function exportPdfBytes(page: Page) {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PDF" }).click();

  return new Uint8Array(await readFile(await (await download).path()));
}

export async function overlap(one: Locator, other: Locator) {
  const [a, b] = [await boxOf(one), await boxOf(other)];

  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/** What `read` finds with each Entry open in turn, as a Section may fold them. */
export async function everyEntry<T>(page: Page, read: () => Promise<T[]>) {
  const toggles = page.locator(".entry-toggle");
  const folded = await toggles.count();
  const found: T[] = [];

  for (let index = 0; index < Math.max(folded, 1); index += 1) {
    if (folded && (await toggles.nth(index).getAttribute("aria-expanded")) === "false") {
      await toggles.nth(index).click();
    }
    found.push(...(await read()));
  }

  return found;
}
