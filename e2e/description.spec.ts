import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  menuButton,
  blankPages,
  confirmClear,
  exportPdfBytes,
  expectPreviewToChange,
  previewPages,
  previewRevision,
  undoButton,
  waitForPreview,
  openEntry,
} from "./helpers";
import { extractPdfTextItems } from "../src/test/pdfText";

const editor = (page: Page) => page.locator("#project-description-0");

const toggle = (page: Page, name: "Bold" | "Italic" | "Bullets") =>
  page
    .getByRole("toolbar", { name: "Description formatting" })
    .first()
    .getByRole("button", { name });

const openProjects = (page: Page) =>
  menuButton(page, "Projects").click();

/** The editor's paragraphs and bullets, without what the browser adds. */
const markup = (description: Locator) =>
  description.evaluate(element =>
    element.innerHTML.replace(/<br class="ProseMirror-trailingBreak">| (?:class|data-placeholder)="[^"]*"/g, "")
  );

const expectMarkup = (description: Locator, html: string) =>
  expect.poll(() => markup(description)).toBe(html);

const paste = (description: Locator, type: string, data: string) =>
  description.evaluate(
    (element, [type, data]) => {
      const clipboardData = new DataTransfer();
      clipboardData.setData(type, data);
      const event = new Event("paste", { bubbles: true, cancelable: true });
      // Firefox drops the data given to a ClipboardEvent's constructor.
      Object.defineProperty(event, "clipboardData", { value: clipboardData });
      element.dispatchEvent(event);
    },
    [type, data]
  );

/** Leaves by keyboard, to the control after the editor. */
const leave = (page: Page) => page.keyboard.press("Tab");

const undo = (page: Page) => undoButton(page).click();

test.describe("Description", () => {
  test.beforeEach(async ({ page }) => {
    await confirmClear(page);
    await openProjects(page);
    await page.getByRole("button", { name: "Add Project" }).click();
    await expect(editor(page)).toBeVisible();
  });

  test("shows bold, italic and bullets in the Preview and the Export", async ({ page }) => {
    await waitForPreview(page);
    const revision = await previewRevision(page);

    await editor(page).click();
    await page.keyboard.type("Plain ");
    await toggle(page, "Bold").click();
    await expect(toggle(page, "Bold")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.type("strong ");
    await toggle(page, "Italic").click();
    await page.keyboard.type("both ");
    await toggle(page, "Bold").click();
    await page.keyboard.type("slanted");
    await page.keyboard.press("Enter");
    await toggle(page, "Italic").click();
    await toggle(page, "Bullets").click();
    await page.keyboard.type("One");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Two");

    await expectMarkup(
      editor(page),
      "<p>Plain <strong>strong <em>both </em></strong><em>slanted</em></p>" +
        "<ul><li><p>One</p></li><li><p>Two</p></li></ul>"
    );
    await expect(editor(page).locator("li").first()).toHaveCSS("display", "list-item");
    await expectPreviewToChange(page, revision);

    const items = await extractPdfTextItems(await exportPdfBytes(page));
    const start = items.findIndex(({ text }) => text.trim() === "Plain");

    expect(items.slice(start, start + 8).map(({ text }) => text.trim())).toEqual([
      "Plain", "strong", "both", "slanted", "•", "One", "•", "Two",
    ]);
    expect(items[start + 2].font).toMatch(/Rubik-BoldItalic$/);
    expect(items[start + 3].font).toMatch(/Rubik-Italic$/);
  });

  test("keeps only bold, italic and bullets of pasted text", async ({ page }) => {
    await editor(page).click();
    await paste(
      editor(page),
      "text/html",
      `<h2 style="color:red">Heading</h2>
       <p><b>Bold</b> <i style="font-family:Arial">italic</i> <u>under</u> <a href="https://example.com">link</a><br>next line</p>
       <ol><li>First<ul><li><strong>Nested</strong></li></ul></li><li>Last<br>of all</li></ol>
       <table><tr><td>Cell</td></tr></table><img src="x.png">`
    );

    await expectMarkup(
      editor(page),
      "<p>Heading</p><p><strong>Bold</strong> <em>italic</em> under link</p><p>next line</p>" +
        "<ul><li><p>First</p></li></ul><ul><li><p><strong>Nested</strong></p></li></ul>" +
        "<ul><li><p>Last</p><p>of all</p></li></ul><p>Cell</p>"
    );
  });

  test("pastes plain text with a paragraph for each line", async ({ page }) => {
    await editor(page).click();
    await paste(editor(page), "text/plain", "One <b>line</b>\nAnother");

    await expectMarkup(editor(page), "<p>One &lt;b&gt;line&lt;/b&gt;</p><p>Another</p>");
  });

  test("splits pasted lines that no paragraph holds", async ({ page }) => {
    for (const [html, expected] of [
      ["one<br>two", "<p>one</p><p>two</p>"],
      ["<b>one<br><br>two</b><br>", "<p><strong>one</strong></p><p><strong>two</strong></p>"],
      ["<div>one<br><i>two</i></div><div>three</div>", "<p>one</p><p><em>two</em></p><p>three</p>"],
      ["<ul><li><b>one<br><br>two</b></li><li><br>three</li></ul>",
        "<ul><li><p><strong>one</strong></p><p><strong>two</strong></p></li><li><p>three</p></li></ul>"],
    ]) {
      await editor(page).press("ControlOrMeta+a");
      await page.keyboard.press("Backspace");
      await paste(editor(page), "text/html", html);

      await expectMarkup(editor(page), expected);
    }
  });

  test("pastes single words into the line they are pasted in", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("Before after");
    for (let press = 0; press < 5; press += 1) await page.keyboard.press("ArrowLeft");
    await paste(editor(page), "text/html", "<b>pasted</b>");

    await expectMarkup(editor(page), "<p>Before <strong>pasted</strong>after</p>");
  });

  test("turns a list pasted from Word into bullets", async ({ page }) => {
    // Word marks its lists only with this style, and types the marker itself.
    const item = (text: string, marker = "\u00b7", level = 1) =>
      `<p class=MsoListParagraphCxSpMiddle style='text-indent:-.25in;mso-list:l0 level${level} lfo1'>
<![if !supportLists]><span style='font-family:Symbol;mso-bidi-font-family:Symbol'><span
style='mso-list:Ignore'>${marker}<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp;&nbsp;&nbsp;
</span></span></span><![endif]>${text}<o:p></o:p></p>`;

    await editor(page).click();
    await paste(
      editor(page),
      "text/html",
      `<html xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta name=Generator content="Microsoft Word 15">
<style><!--
p.MsoNormal {margin:0in; font-size:11.0pt;}
p.MsoListParagraphCxSpMiddle {margin-left:.5in; font-size:11.0pt;}
@list l0 {mso-list-id:1; mso-list-type:hybrid;}
--></style></head><body lang=EN-US><!--StartFragment-->
<p class=MsoNormal>Before the list<o:p></o:p></p>
${item("Led a <b style='mso-bidi-font-weight:normal'>large</b> team")}
${item("Shipped <i>early</i>", "o", 2)}
<p class=MsoNormal style='mso-list:none'>Between</p>
${item("Numbered", "1.")}
<p class=MsoNormal>After the list<o:p></o:p></p>
<!--EndFragment--></body></html>`
    );

    await expectMarkup(
      editor(page),
      "<p>Before the list</p>" +
        "<ul><li><p>Led a <strong>large</strong> team</p></li><li><p>Shipped <em>early</em></p></li></ul>" +
        "<p>Between</p><ul><li><p>Numbered</p></li></ul><p>After the list</p>"
    );
  });

  test("pastes a table with a line for each row and its cells apart", async ({ page }) => {
    for (const [html, expected] of [
      ["<table><tbody><tr><td>One</td><td><b>Two</b></td></tr><tr><td>Three</td><td>Four</td></tr></tbody></table>",
        "<p>One <strong>Two</strong></p><p>Three Four</p>"],
      ["<table><tr><td><p>One</p><ul><li>Two</li></ul></td><td><p>Three</p></td></tr></table>",
        "<p>One</p><ul><li><p>Two</p></li></ul><p>Three</p>"],
    ]) {
      await editor(page).press("ControlOrMeta+a");
      await page.keyboard.press("Backspace");
      await paste(editor(page), "text/html", html);

      await expectMarkup(editor(page), expected);
    }
  });

  test("draws each format in the Preview",async ({ page }) => {
    const image = () =>
      previewPages(page).first().evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL());
    // From a blank Page, so that all it shows is this text.
    await expect.poll(() => blankPages(page), { timeout: 15_000 }).toEqual([true]);
    await editor(page).fill("Formatted words");
    await expect.poll(() => blankPages(page), { timeout: 15_000 }).toEqual([false]);
    const plain = await image();
    const isPlain = async () => (await image()) === plain;

    for (const name of ["Bold", "Italic", "Bullets"] as const) {
      await editor(page).press("ControlOrMeta+a");
      await toggle(page, name).click();
      await expect.poll(isPlain, { timeout: 15_000 }).toBe(false);
      await toggle(page, name).click();
      await expect.poll(isPlain, { timeout: 15_000 }).toBe(true);
    }
  });

  test("restores the text and its formatting after a reload", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.press("ControlOrMeta+b");
    await page.keyboard.type("Kept");
    await toggle(page, "Bullets").click();
    await expectMarkup(editor(page), "<ul><li><p><strong>Kept</strong></p></li></ul>");
    await page.reload();
    await openProjects(page);

    await expectMarkup(editor(page), "<ul><li><p><strong>Kept</strong></p></li></ul>");
  });

  test("opens an older plain-text save with one paragraph per line", async ({ page }) => {
    // Seeded, as ADR 0001 allows for an older save. Leaving the page saves the
    // open Resume, so the old save goes in after that.
    await page.addInitScript(() =>
      window.localStorage.setItem(
        "resu-me:resume:v1",
        JSON.stringify({ projects: [{ title: "Old", description: "First line\nSecond line" }] })
      )
    );
    await page.reload();
    await openProjects(page);

    await expectMarkup(editor(page), "<p>First line</p><p>Second line</p>");
  });

  test("records one Action for a visit, however often the toolbar is used", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("First");
    await leave(page);

    await editor(page).press("End");
    await page.keyboard.type(" and ");
    // To the last toggle and on to the first, by keyboard, then back into the text.
    await page.keyboard.press("Shift+Tab");
    await expect(toggle(page, "Bullets")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(toggle(page, "Bold")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(editor(page)).toBeFocused();
    await page.keyboard.type("second");
    await expectMarkup(editor(page), "<p>First and <strong>second</strong></p>");
    // Leaves from the toolbar, for a field above it.
    await toggle(page, "Bold").focus();
    await page.locator("#project-title-0").focus();
    await menuButton(page, "Skills").click();

    await undo(page);
    await expect(editor(page)).toBeFocused();
    await expectMarkup(editor(page), "<p>First</p>");

    await undo(page);
    await expect(editor(page)).toBeFocused();
    await expectMarkup(editor(page), "<p></p>");
  });

  test("undoes a change of formatting in the open editor", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("Loud");
    await page.keyboard.press("ControlOrMeta+a");
    await toggle(page, "Bold").click();
    await leave(page);
    await editor(page).press("ControlOrMeta+a");
    await toggle(page, "Bold").click();
    await expectMarkup(editor(page), "<p>Loud</p>");

    await undo(page);

    await expectMarkup(editor(page), "<p><strong>Loud</strong></p>");
    await expect(toggle(page, "Bold")).toHaveAttribute("aria-pressed", "true");
  });

  test("commits the field before when a toggle is clicked straight from it", async ({ page }) => {
    const title = page.locator("#project-title-0");
    await title.click();
    await page.keyboard.type("My title");

    await toggle(page, "Bullets").click();
    await expect(editor(page)).toBeFocused();
    await page.keyboard.type("Typed");
    await expectMarkup(editor(page), "<ul><li><p>Typed</p></li></ul>");

    await undo(page);
    await expectMarkup(editor(page), "<p></p>");
    await expect(title).toHaveValue("My title");

    await undo(page);
    await expect(title).toHaveValue("");
  });

  test("keeps the visit going when the space around the toggles is clicked", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("One");
    const bold = (await toggle(page, "Bold").boundingBox())!;
    const text = (await editor(page).boundingBox())!;

    for (const [x, y] of [
      [bold.x + bold.width + 2, bold.y + bold.height / 2],
      [bold.x + bold.width / 2, (bold.y + bold.height + text.y) / 2],
    ]) {
      await page.mouse.click(x, y);
      await expect(editor(page)).toBeFocused();
      await page.keyboard.type(" more");
    }
    await undo(page);

    await expectMarkup(editor(page), "<p></p>");
  });

  test("keeps the visit going when the window is left midway", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("One");
    // Switching window blurs the text but leaves it the active element.
    await editor(page).evaluate(element =>
      element.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))
    );
    await page.keyboard.type(" more");
    await undo(page);

    await expectMarkup(editor(page), "<p></p>");
  });

  test("records nothing for a visit without a change", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("Typed");
    await leave(page);

    await editor(page).press("End");
    await toggle(page, "Italic").click();
    await toggle(page, "Italic").click();
    await page.keyboard.type("x");
    await page.keyboard.press("Backspace");
    await leave(page);
    await undo(page);

    await expectMarkup(editor(page), "<p></p>");
  });

  test("undoes inside the editor with Ctrl/Cmd+Z, not the last Action", async ({ page }) => {
    const title = page.locator("#project-title-0");
    await title.fill("Changed title");
    await editor(page).click();
    await page.keyboard.type("Typed");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("ControlOrMeta+i");
    await expectMarkup(editor(page), "<p><em>Typed</em></p>");

    await page.keyboard.press("ControlOrMeta+z");
    await expectMarkup(editor(page), "<p>Typed</p>");
    // More than there is to undo here, which is no reason to undo the title.
    for (let press = 0; press < 8; press += 1) {
      await page.keyboard.press("ControlOrMeta+z");
    }

    await expectMarkup(editor(page), "<p></p>");
    await expect(title).toHaveValue("Changed title");
  });

  test("undoes and redoes in the editor from a toggle too", async ({ page }) => {
    await editor(page).click();
    await page.keyboard.type("Typed");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("ControlOrMeta+b");
    await page.keyboard.press("Shift+Tab");
    await expect(toggle(page, "Bullets")).toBeFocused();

    await page.keyboard.press("ControlOrMeta+z");
    await expectMarkup(editor(page), "<p>Typed</p>");
    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expectMarkup(editor(page), "<p><strong>Typed</strong></p>");
    // More than there is to undo here, which is no reason to undo the new Project.
    for (let press = 0; press < 8; press += 1) {
      await page.keyboard.press("ControlOrMeta+z");
    }

    await expectMarkup(editor(page), "<p></p>");
    await expect(toggle(page, "Bullets")).toBeFocused();
  });

  test("doesn't bring old text back into the editor after an Undo or a Clear", async ({
    page,
  }) => {
    await editor(page).click();
    await page.keyboard.type("Undone");
    await undo(page);
    await expectMarkup(editor(page), "<p></p>");
    await expect(editor(page)).toBeFocused();
    await page.keyboard.press("ControlOrMeta+z");
    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expectMarkup(editor(page), "<p></p>");

    await page.keyboard.type("Cleared");
    await confirmClear(page);
    await page.getByRole("button", { name: "Add Project" }).click();
    await editor(page).click();
    await page.keyboard.press("ControlOrMeta+z");
    await expectMarkup(editor(page), "<p></p>");
  });

  test("shows each Project's own Description after one is removed", async ({ page }) => {
    const second = page.locator("#project-description-1");
    await editor(page).fill("First");
    await page.getByRole("button", { name: "Add Another Project" }).click();
    await second.fill("Second");

    await page.getByRole("button", { name: "Remove" }).first().click();
    await expect(editor(page)).toHaveText("Second");

    await undo(page);
    await expect(editor(page)).toHaveText("First");
    await openEntry(page, "projects", 1);
    await expect(second).toHaveText("Second");
  });

  test("is reached by its label, and Tab leaves it from a bullet", async ({ page }) => {
    await page.getByText("Description", { exact: true }).first().click();
    await expect(editor(page)).toBeFocused();
    // The ring is around the text and its toolbar together.
    await expect(page.locator(".description-box").first()).toHaveCSS("outline-style", "solid");

    await page.keyboard.type("- One");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Two");
    await page.keyboard.press("Tab");

    await expect(editor(page)).not.toBeFocused();
    await expectMarkup(
      editor(page),
      "<ul><li><p>One</p></li><li><p>Two</p></li></ul>"
    );
  });
});

// The editor itself is covered above; this is its wiring into the other Forms.
for (const { form, add, id } of [
  { form: "Work Experience", add: "Add Work Experience", id: "#work-experience-description-0" },
  { form: "Educational Background", add: "Add Education", id: "#education-description-0" },
]) {
  test.describe(`Description in ${form}`, () => {
    const openForm = (page: Page) => menuButton(page, form).click();

    test.beforeEach(async ({ page }) => {
      await confirmClear(page);
      await openForm(page);
      await page.getByRole("button", { name: add }).click();
      await page.locator(id).click();
    });

    test("is exported, restored after a reload and by Undo, and emptied by Clear", async ({
      page,
    }) => {
      const description = page.locator(id);
      const typed = "<ul><li><p><strong>Kept</strong></p></li></ul>";

      await page.keyboard.press("ControlOrMeta+b");
      await page.keyboard.type("Kept");
      await toggle(page, "Bullets").click();
      await leave(page);
      await expectMarkup(description, typed);

      await undo(page);
      await expect(description).toBeFocused();
      await expectMarkup(description, "<p></p>");

      await page.keyboard.press("ControlOrMeta+b");
      await page.keyboard.type("Kept");
      await toggle(page, "Bullets").click();
      await expect(page.getByRole("status")).toHaveText("Saved");
      await page.reload();
      await openForm(page);
      await expectMarkup(description, typed);

      await waitForPreview(page);
      const items = await extractPdfTextItems(await exportPdfBytes(page));
      expect(items.map(({ text }) => text)).toContain("Kept");

      await confirmClear(page);
      await page.getByRole("button", { name: add }).click();
      await expectMarkup(description, "<p></p>");
      await confirmClear(page);
      await undo(page);
      await undo(page);
      await undo(page);
      await expectMarkup(description, typed);
    });
  });
}
