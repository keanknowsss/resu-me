import { StrictMode } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "@/App";
import { fromEveryEntry } from "@/test/render";
import { createBulletedDescription } from "@/lib/description";

// The picker's own tests cover its pictures, which jsdom can't draw.
vi.mock("@/document/renderResumePdf", () => ({ renderResumePdf: vi.fn() }));
vi.mock("pdfjs-dist", () => ({ GlobalWorkerOptions: {}, getDocument: vi.fn() }));

const STORAGE_KEY = "resu-me:resume:v1";
const TEMPLATE_KEY = "resu-me:template:v1";

// A Template is already chosen, so the picker stays closed.
beforeEach(() => window.localStorage.setItem(TEMPLATE_KEY, "classic"));

const storedResume = () => window.localStorage.getItem(STORAGE_KEY);

// Longer than the Autosave delay, so a save that was going to run has run.
const pastAutosaveDelay = () => new Promise(resolve => setTimeout(resolve, 700));

const sections = [
  { sidebar: "Personal Information", heading: "Personal Information" },
  { sidebar: "Work Experience", heading: "Work Experience" },
  { sidebar: "Educational Background", heading: "Educational Background" },
  { sidebar: "Projects", heading: "Projects" },
  { sidebar: "Strengths", heading: "Strengths" },
  { sidebar: "Certifications", heading: "Certifications" },
  { sidebar: "Skills", heading: "Skills" },
  { sidebar: "Achievements", heading: "Achievements" },
];

function renderApp() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

const picker = () => screen.queryByRole("region", { name: "Choose a Template" });

const chooseClassic = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(within(picker()!).getByRole("button", { name: /^Classic/ }));

const formOpener =
  (user: ReturnType<typeof userEvent.setup>) => (name: string) =>
    user.click(screen.getByRole("button", { name }));

describe("App integration", () => {
  it("opens on the Personal Information form", () => {
    renderApp();

    expect(
      screen.getByRole("heading", { level: 1, name: "Personal Information" })
    ).toBeInTheDocument();
  });

  it("lists the sidebar items in resume order", () => {
    renderApp();

    const sidebar = within(screen.getByRole("list"));
    const labels = sidebar
      .getAllByRole("button")
      .map(button => button.textContent);

    expect(labels).toEqual(sections.map(section => section.sidebar));
  });

  it("opens each form from its sidebar item", async () => {
    const user = userEvent.setup();
    renderApp();

    for (const section of sections) {
      await user.click(screen.getByRole("button", { name: section.sidebar }));

      expect(
        screen.getByRole("heading", { level: 1, name: section.heading })
      ).toBeInTheDocument();
    }
  });

  it("keeps a form edit after switching forms", async () => {
    const user = userEvent.setup();
    renderApp();

    const firstName = screen.getByLabelText("First Name");
    await user.clear(firstName);
    await user.type(firstName, "Grace");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );
    await user.click(
      screen.getByRole("button", { name: "Personal Information" })
    );

    expect(screen.getByLabelText("First Name")).toHaveValue("Grace");
  });

  it("keeps edits from two forms across form switches", async () => {
    const user = userEvent.setup();
    renderApp();

    const jobTitle = screen.getByLabelText("Job Title");
    await user.clear(jobTitle);
    await user.type(jobTitle, "Principal Engineer");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );

    const employer = screen.getAllByLabelText("Employer")[0];
    await user.clear(employer);
    await user.type(employer, "Acme Corp");

    await user.click(
      screen.getByRole("button", { name: "Personal Information" })
    );

    expect(screen.getByLabelText("Job Title")).toHaveValue("Principal Engineer");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );

    expect(screen.getAllByLabelText("Employer")[0]).toHaveValue("Acme Corp");
  });
});

describe("Autosave", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the untouched Sample resume without Saved and writes nothing", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    renderApp();

    await pastAutosaveDelay();

    expect(screen.getByLabelText("First Name")).toHaveValue("John");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(setItem).not.toHaveBeenCalled();
  });

  it("hides Saved while a new change is waiting to be saved", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = screen.getByLabelText("First Name");

    await user.type(firstName, "ny");
    await screen.findByText("Saved");
    await user.type(firstName, "!");

    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("saves a pending change when the page is hidden", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByLabelText("First Name"), "ny");
    expect(storedResume()).toBeNull();
    fireEvent(window, new Event("pagehide"));

    expect(storedResume()).toContain("Johnny");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });

  it("saves again when an edit is typed back to its Sample value", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = screen.getByLabelText("First Name");

    await user.type(firstName, "ny");
    await screen.findByText("Saved");
    await user.type(firstName, "{Backspace}{Backspace}");
    await screen.findByText("Saved");

    expect(storedResume()).toContain('"firstName":"John"');
  });

  it("shows the Sample resume when the save cannot be read", () => {
    for (const unreadable of ["{not json", "42", "[]", "null"]) {
      window.localStorage.setItem(STORAGE_KEY, unreadable);
      const { unmount } = renderApp();

      expect(screen.getByLabelText("First Name")).toHaveValue("John");
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
      unmount();
    }
  });

  it("opens a damaged or older save without Sample content", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        personalInfo: { firstName: 5, lastName: "Lee" },
        workExperience: [
          null,
          { jobTitle: "Developer", employer: null, responsibilities: "none" },
          { responsibilities: ["Shipped it", 7, null], isCurrent: "yes" },
        ],
        education: "nope",
        projects: [{}],
        strengths: [{ title: null }],
        skills: ["Welding", 3, null],
        achievements: {},
      })
    );
    const user = userEvent.setup();
    renderApp();
    const open = formOpener(user);

    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByLabelText("Last Name")).toHaveValue("Lee");
    expect(screen.getByLabelText("Summary")).toHaveValue("");

    await open("Work Experience");
    expect(
      await fromEveryEntry(user, () => [(screen.getByLabelText("Job Title") as HTMLInputElement).value])
    ).toEqual(["", "Developer", ""]);
    const descriptions = await fromEveryEntry(user, async () => [
      (await screen.findByRole("textbox", { name: "Description" })).textContent,
    ]);
    expect(descriptions).toEqual(["", "", "Shipped it"]);

    await open("Educational Background");
    expect(screen.queryByLabelText("Program")).not.toBeInTheDocument();
    await open("Projects");
    expect(screen.getByLabelText("Title")).toHaveValue("");
    await open("Strengths");
    expect(screen.getByLabelText("Title")).toHaveValue("");
    await open("Certifications");
    expect(screen.queryByLabelText("Issuer")).not.toBeInTheDocument();
    await open("Skills");
    expect(screen.getAllByRole("button", { name: /^Remove / })).toHaveLength(1);
    expect(screen.getByText("Welding")).toBeInTheDocument();
    await open("Achievements");
    expect(screen.queryByLabelText("Award")).not.toBeInTheDocument();
  });

  it("loads every Skill of an older save, without a category", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ skills: ["Welding", "Baking", "Welding"] })
    );
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Skills");

    expect(
      within(screen.getByRole("group", { name: "No category" }))
        .getAllByRole("listitem")
        .map(chip => chip.textContent)
    ).toEqual(["Welding", "Baking", "Welding"]);
  });

  it.each([
    ["an older save, which has none", undefined, []],
    ["a save where they are not a list", "github.com/ada", []],
    ["a save with other values among them", [7, "github.com/ada", null], ["github.com/ada"]],
  ])("loads the additional Websites of %s", async (_, additionalWebsites, expected) => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        personalInfo: {
          linkedIn: "linkedin.com/in/olive",
          website: "olive.example.com",
          additionalWebsites,
        },
      })
    );
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    renderApp();

    expect(screen.getByLabelText("LinkedIn")).toHaveValue("linkedin.com/in/olive");
    expect(screen.getByLabelText("Website")).toHaveValue("olive.example.com");
    expect(
      screen
        .queryAllByLabelText(/^Additional Website/)
        .map(input => (input as HTMLInputElement).value)
    ).toEqual(expected);
  });

  it("saves, undoes and clears the additional Websites", async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    const user = userEvent.setup();
    const { unmount } = renderApp();
    const field = () => screen.getByLabelText("Additional Website 1");

    await user.click(screen.getByRole("button", { name: "Add Another Website" }));
    expect(await toasts().findByText("Added website")).toBeInTheDocument();
    await user.type(field(), "github.com/ada");
    await user.tab();
    await screen.findByText("Saved");
    unmount();
    renderApp();
    expect(field()).toHaveValue("github.com/ada");

    await user.type(field(), "!");
    await user.tab();
    await open(user, "Skills");
    await user.click(undoButton());
    expect(field()).toHaveValue("github.com/ada");
    expect(field()).toHaveFocus();

    // LinkedIn's and Website's come first.
    await user.click(screen.getAllByRole("button", { name: /^Remove / })[2]);
    expect(await toasts().findByText("Website removed")).toBeInTheDocument();
    await user.click(undoButton());
    expect(field()).toHaveValue("github.com/ada");
    expect(field()).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    expect(screen.queryByLabelText("Additional Website 1")).not.toBeInTheDocument();
  });

  it("loads an older save, which has no Languages", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ skills: ["Welding"] }));
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Languages");

    expect(screen.getByRole("button", { name: "Add Language" })).toBeInTheDocument();
  });

  it("restores a Language from a save and with Undo", async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ languages: [{ name: "German", proficiency: "B2" }] })
    );
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Languages");

    await user.click(screen.getByRole("button", { name: /^Remove / }));
    expect(await toasts().findByText("Language removed")).toBeInTheDocument();
    await user.click(undoButton());

    expect(screen.getByLabelText("Language")).toHaveValue("German");
    expect(screen.getByLabelText("Proficiency")).toHaveValue("B2");
  });

  it("restores a Skill's category from a save and with Undo", async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ skills: [{ label: "PHP", category: "Backend" }] })
    );
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Skills");

    const card = (name: string) => within(screen.getByRole("group", { name }));

    await user.click(screen.getByRole("button", { name: "Remove category Backend" }));
    expect(card("No category").getByText("PHP")).toBeInTheDocument();
    expect(await screen.findByText("Category removed")).toBeInTheDocument();
    await user.click(undoButton());
    expect(card("Backend").getByText("PHP")).toBeInTheDocument();

    await user.type(card("Backend").getByLabelText("Category"), " APIs{Enter}");
    expect(card("Backend APIs").getByText("PHP")).toBeInTheDocument();
    await user.click(undoButton());
    expect(card("Backend").getByText("PHP")).toBeInTheDocument();
    expect(card("Backend").getByLabelText("Category")).toHaveFocus();
  });

  const openSlateSkills = async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ skills: [{ label: "PHP", category: "Backend" }] })
    );
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Skills");

    return user;
  };
  const cards = () =>
    screen.getAllByRole("group").map(group => group.getAttribute("aria-label"));
  const skillField = (category: string) =>
    within(screen.getByRole("group", { name: category })).getByLabelText("Skill");

  it("leaves no second card when the rename of a category is undone", async () => {
    const user = await openSlateSkills();
    await user.type(skillField("Backend"), "Go{Enter}");
    await user.type(screen.getByLabelText("Category"), " APIs{Enter}");
    expect(cards()).toEqual(["Backend APIs", "No category"]);

    await user.click(undoButton());

    expect(cards()).toEqual(["Backend", "No category"]);
    await user.type(screen.getByLabelText("New category"), "Backend APIs{Enter}");
    expect(cards()).toEqual(["Backend", "Backend APIs", "No category"]);
    const ids = [...document.querySelectorAll("input")].map(input => input.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("focuses a new category's Skill field when an Undo reopens the Form", async () => {
    const user = await openSlateSkills();
    await user.type(screen.getByLabelText("New category"), "Mobile{Enter}");
    await user.keyboard("Dart{Enter}Kotlin{Enter}");
    await formOpener(user)("Educational Background");

    await user.click(undoButton());

    expect(cards()).toEqual(["Backend", "Mobile", "No category"]);
    expect(skillField("Mobile")).toHaveFocus();
  });

  it("says what a change of Template hides, and goes on saying it while the user types", async () => {
    const user = await openSlateSkills();
    await user.click(screen.getByRole("button", { name: "Change Template" }));
    await user.click(screen.getByRole("button", { name: "Classic" }));
    const message = "Not shown in Classic: Skill categories. Your content is still saved.";
    expect(await screen.findByText(message)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Skill"), "Go{Tab}");

    expect(screen.getByText(message).closest("li")).toHaveAttribute("data-removed", "false");
  });

  const openSaved = async (saved: object, form: string) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)(form);

    return everyDescription(user);
  };

  // Copies, as folding an Entry takes its editor away.
  const everyDescription = (user: ReturnType<typeof userEvent.setup>) =>
    fromEveryEntry(user, async () => [
      (await screen.findByRole("textbox", { name: "Description" })).cloneNode(true) as HTMLElement,
    ]);

  /** Each paragraph's text, marked when it sits in a bullet. */
  const lines = (description: HTMLElement) =>
    [...description.querySelectorAll("p")].map(p =>
      p.closest("li") ? `- ${p.textContent}` : p.textContent
    );

  it("turns older Responsibilities into bullets, with Highlights below them", async () => {
    const [first, onlyBullets, onlyText] = await openSaved(
      {
        workExperience: [
          { responsibilities: ["Led a team", "  ", "", "Shipped"], highlights: "Grew\n\nfast" },
          { responsibilities: ["Mentored"], highlights: "" },
          { highlights: "Only this" },
        ],
      },
      "Work Experience"
    );

    expect(lines(first)).toEqual(["- Led a team", "- Shipped", "Grew", "", "fast"]);
    expect(lines(onlyBullets)).toEqual(["- Mentored"]);
    expect(lines(onlyText)).toEqual(["Only this"]);
  });

  it("turns an Education's older Highlights into paragraphs", async () => {
    const [first, malformed] = await openSaved(
      { education: [{ highlights: "Honours\nDean's list" }, { highlights: 7 }] },
      "Educational Background"
    );

    expect(lines(first)).toEqual(["Honours", "Dean's list"]);
    expect(lines(malformed)).toEqual([""]);
  });

  it("turns the older fields into the Description when the saved one is malformed", async () => {
    const [description] = await openSaved(
      {
        workExperience: [
          { description: 7, responsibilities: ["Led a team"], highlights: "Grew fast" },
        ],
      },
      "Work Experience"
    );

    expect(lines(description)).toEqual(["- Led a team", "Grew fast"]);
  });

  it("leaves a saved Description as it is", async () => {
    const [description] = await openSaved(
      {
        workExperience: [
          { description: createBulletedDescription(["Kept"], "Also kept"), highlights: "Stale" },
        ],
      },
      "Work Experience"
    );

    expect(lines(description)).toEqual(["- Kept", "Also kept"]);
  });

  const openSavedDescriptions = async (...descriptions: unknown[]) => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ projects: descriptions.map(description => ({ description })) })
    );
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Projects");

    return everyDescription(user);
  };

  it("opens a plain-text Description with one paragraph per line", async () => {
    const [description] = await openSavedDescriptions("First line\nSecond\r\n\n  <b>Last</b>");

    expect([...description.querySelectorAll("p")].map(p => p.textContent)).toEqual([
      "First line",
      "Second",
      "",
      "  <b>Last</b>",
    ]);
  });

  it("restores the parts of a Description it can read, and blank for the rest", async () => {
    const paragraph = (...content: unknown[]) => ({ type: "paragraph", content });
    const unreadable = [
      undefined,
      null,
      7,
      [],
      {},
      { type: "doc" },
      { type: "doc", content: "text" },
      { type: "doc", content: [null, 5, { type: "table" }, { type: "bulletList", content: [] }] },
      { type: "doc", content: [{ type: "bulletList", content: [null, { type: "listItem" }] }] },
      { type: "doc", content: [paragraph({ type: "text", text: "" }, { type: "text" }, null)] },
    ];
    const [damaged, ...blanks] = await openSavedDescriptions(
      {
        type: "doc",
        content: [
          paragraph({ type: "text", text: "Kept", marks: [{ type: "bold" }, { type: "link" }, 3] }),
          { type: "image" },
          {
            type: "bulletList",
            content: [
              { type: "listItem", content: [paragraph({ type: "text", text: "Bullet", marks: 1 })] },
              "nope",
            ],
          },
        ],
      },
      ...unreadable
    );

    expect(damaged.querySelector("p > strong")).toHaveTextContent("Kept");
    expect(damaged.querySelectorAll("li")).toHaveLength(1);
    expect(damaged.querySelector("li")).toHaveTextContent("Bullet");
    expect(blanks).toHaveLength(unreadable.length);
    for (const blank of blanks) expect(blank.textContent).toBe("");
  });

  it("starts on the Sample resume when reading storage fails", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{}");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderApp();
    await chooseClassic(user);
    const firstName = screen.getByLabelText("First Name");

    expect(firstName).toHaveValue("John");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.type(firstName, "ny");
    expect(firstName).toHaveValue("Johnny");
    // Writing still works, so the browser's copy does match the screen.
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("retries a failed save when the page is hidden", async () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementationOnce(() => {
        throw new Error("full");
      });
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByLabelText("First Name"), "ny");
    await pastAutosaveDelay();
    expect(setItem).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    fireEvent(window, new Event("pagehide"));

    expect(storedResume()).toContain("Johnny");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });

  it.each([
    [
      "writing storage fails",
      () =>
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
          throw new Error("full");
        }),
    ],
    [
      "storage itself is blocked",
      () =>
        vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
          throw new Error("blocked");
        }),
    ],
  ])("keeps editing when %s", async (_, breakStorage) => {
    breakStorage();
    const user = userEvent.setup();
    renderApp();
    if (picker()) await chooseClassic(user);
    const firstName = screen.getByLabelText("First Name");

    await user.type(firstName, "ny");
    await pastAutosaveDelay();

    expect(firstName).toHaveValue("Johnny");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("restores an edit that showed Saved", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await user.type(screen.getByLabelText("First Name"), "ny");
    expect(await screen.findByText("Saved")).toHaveRole("status");
    unmount();
    renderApp();

    expect(screen.getByLabelText("First Name")).toHaveValue("Johnny");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });
});

describe("Clear", () => {
  const openClearDialog = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole("button", { name: "Clear" }));

    return screen.getByRole("alertdialog", { name: "Clear your resume?" });
  };

  const confirmClear = async (user: ReturnType<typeof userEvent.setup>) => {
    const dialog = await openClearDialog(user);
    await user.click(
      within(dialog).getByRole("button", { name: "Clear resume" })
    );
  };

  it("asks first, and Cancel leaves the Form and the saved copy alone", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByLabelText("First Name"), "ny");
    await screen.findByText("Saved");
    const savedBefore = storedResume();

    const dialog = await openClearDialog(user);

    expect(dialog).toHaveAccessibleDescription(
      "This clears your current resume, and your progress will be gone. Export it first if you want to keep a copy."
    );
    const cancel = within(dialog).getByRole("button", { name: "Cancel" });
    expect(cancel).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();
    expect(screen.getByLabelText("First Name")).toHaveValue("Johnny");
    await pastAutosaveDelay();
    expect(storedResume()).toBe(savedBefore);
  });

  it("empties every Form and stays on the current Section", async () => {
    const user = userEvent.setup();
    renderApp();
    const open = formOpener(user);

    await open("Projects");
    await confirmClear(user);

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Projects" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    await open("Personal Information");
    for (const input of screen.getAllByRole("textbox")) {
      expect(input).toHaveValue("");
    }

    for (const name of [
      "Work Experience",
      "Educational Background",
      "Strengths",
      "Certifications",
      "Achievements",
    ]) {
      await open(name);
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    }

    await open("Skills");
    expect(screen.getByLabelText("Skill")).toHaveValue("");
    expect(
      screen.queryByRole("button", { name: /^Remove / })
    ).not.toBeInTheDocument();
  });

  it.each(["LinkedIn", "Website"])(
    "empties %s and puts its field back to the Add button",
    async field => {
      const user = userEvent.setup();
      renderApp();

      await confirmClear(user);

      expect(screen.queryByLabelText(field)).not.toBeInTheDocument();
      // The hidden field could still hold a value, so open it to look.
      await user.click(screen.getByRole("button", { name: `Add ${field}` }));
      expect(screen.getByLabelText(field)).toHaveValue("");
    }
  );

  it("discards a half-typed Skill", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Skills" }));
    await user.type(screen.getByLabelText("Skill"), "Weld");

    await confirmClear(user);

    expect(screen.getByLabelText("Skill")).toHaveValue("");
  });

  it("empties Languages", async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Languages" }));

    await confirmClear(user);

    expect(screen.queryByLabelText("Language")).not.toBeInTheDocument();
  });

  it("discards a new category without Skills", async () => {
    window.localStorage.setItem(TEMPLATE_KEY, "slate");
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Skills" }));
    await user.type(screen.getByLabelText("New category"), "Mobile{Enter}");
    expect(screen.getByRole("group", { name: "Mobile" })).toBeInTheDocument();

    await confirmClear(user);

    expect(screen.queryByRole("group", { name: "Mobile" })).not.toBeInTheDocument();
  });

  it("is still blank after a remount, not the Sample resume", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await confirmClear(user);
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    unmount();
    renderApp();

    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByLabelText("Summary")).toHaveValue("");
    await user.click(screen.getByRole("button", { name: "Skills" }));
    expect(
      screen.queryByRole("button", { name: /^Remove / })
    ).not.toBeInTheDocument();
  });
});

const open = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  formOpener(user)(name);

const undoButton = () =>
  within(screen.getByRole("toolbar", { name: "Resume actions" })).getByRole(
    "button",
    { name: "Undo" }
  );

describe("Undo", () => {
  const values = (label: string | RegExp) =>
    screen
      .queryAllByLabelText(label)
      .map(input => (input as HTMLInputElement).value);

  const allValues = (user: ReturnType<typeof userEvent.setup>, label: string) =>
    fromEveryEntry(user, () => values(label));

  const removeButtons = () =>
    screen.getAllByRole("button", { name: /^Remove / });

  it("is disabled with nothing to undo", () => {
    renderApp();

    expect(undoButton()).toBeDisabled();
  });

  it("reverts a field edit finished by leaving the field, newest first", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = screen.getByLabelText("First Name");
    const lastName = screen.getByLabelText("Last Name");

    await user.clear(firstName);
    await user.type(firstName, "Grace");
    await user.clear(lastName);
    await user.type(lastName, "Hopper");
    await user.tab();

    await user.click(undoButton());
    expect(lastName).toHaveValue("Smith");
    expect(firstName).toHaveValue("Grace");

    await user.click(undoButton());
    expect(firstName).toHaveValue("John");
    expect(undoButton()).toBeDisabled();
  });

  it.each([
    ["Work Experience", "I currently work here", "End Date"],
    ["Educational Background", "I am currently studying here", "End Date"],
    ["Projects", "I currently work on this project", "End Date"],
  ])("reverts a toggle in %s, restoring the end date", async (form, label, endDate) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, form);
    const before = values(endDate);

    await user.click(screen.getAllByLabelText(label)[0]);
    expect(values(endDate)).toHaveLength(before.length - 1);
    await user.click(undoButton());

    expect(screen.getAllByLabelText(label)[0]).not.toBeChecked();
    expect(values(endDate)).toEqual(before);
  });

  it.each([
    ["Work Experience", "Add Another Work Experience", "Employer"],
    ["Educational Background", "Add Another Education", "Program"],
    ["Projects", "Add Another Project", "Title"],
    ["Certifications", "Add Another Certification", "Issuer"],
    ["Achievements", "Add Another Achievement", "Award"],
  ])("reverts an add in %s (%s)", async (form, button, label) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, form);
    const before = await allValues(user, label);

    await user.click(screen.getAllByRole("button", { name: button })[0]);
    expect(await allValues(user, label)).toHaveLength(before.length + 1);
    await user.click(undoButton());

    expect(await allValues(user, label)).toEqual(before);
  });

  it.each([
    ["Work Experience", 0, "Employer"],
    ["Strengths", 0, "Title"],
  ])("reverts the removal of an Entry in %s", async (form, index, label) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, form);
    const before = await allValues(user, label);

    await user.click(removeButtons()[index]);
    expect(await allValues(user, label)).toHaveLength(before.length - 1);
    await user.click(undoButton());

    expect(await allValues(user, label)).toEqual(before);
  });

  it("reverts adding and removing a Skill", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");

    await user.type(screen.getByLabelText("Skill"), "Welding{Enter}");
    await user.click(undoButton());
    expect(screen.queryByText("Welding")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Skill")).toHaveFocus();
    expect(undoButton()).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    await user.click(undoButton());
    expect(screen.getByText("Media Relations")).toBeInTheDocument();
  });

  it("reverts a Clear", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    await user.click(undoButton());

    expect(screen.getByLabelText("First Name")).toHaveValue("John");
    expect(undoButton()).toBeDisabled();
  });

  it("keeps only the last five Actions", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");

    for (const skill of ["One", "Two", "Three", "Four", "Five", "Six"]) {
      await user.type(screen.getByLabelText("Skill"), `${skill}{Enter}`);
    }
    for (let count = 0; count < 5; count += 1) {
      await user.click(undoButton());
    }

    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.queryByText("Two")).not.toBeInTheDocument();
    expect(undoButton()).toBeDisabled();
  });

  it("switches to the Action's Form and focuses the field, every time", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = () => screen.getByLabelText("First Name");

    await user.type(firstName(), "ny");
    await user.tab();
    await user.type(firstName(), "!");
    await open(user, "Skills");
    await user.click(undoButton());

    expect(firstName()).toHaveValue("Johnny");
    expect(firstName()).toHaveFocus();

    await user.click(undoButton());

    expect(firstName()).toHaveValue("John");
    expect(firstName()).toHaveFocus();
  });

  it("focuses the checkbox a toggle came from", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Projects");

    await user.click(
      screen.getAllByLabelText("I currently work on this project")[0]
    );
    await open(user, "Skills");
    await user.click(undoButton());

    expect(
      screen.getAllByLabelText("I currently work on this project")[0]
    ).toHaveFocus();
  });

  it("switches to the Form where an Entry was removed", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Strengths");

    await user.click(removeButtons()[0]);
    await open(user, "Skills");
    await user.click(undoButton());

    expect(
      screen.getByRole("heading", { level: 1, name: "Strengths" })
    ).toBeInTheDocument();
  });

  it.each([
    ["left unchanged", ""],
    ["typed and then typed back", "x{Backspace}"],
  ])("records nothing for a field %s", async (_, typed) => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByLabelText("First Name"));
    if (typed) await user.keyboard(typed);
    await user.tab();

    expect(undoButton()).toBeDisabled();
  });

  it("reverts the field still being typed in with one click", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = screen.getByLabelText("First Name");

    await user.type(firstName, "ny");
    await user.click(undoButton());

    expect(firstName).toHaveValue("John");
    expect(firstName).toHaveFocus();
  });

  it("keeps an edit as one Action when the window is left midway", async () => {
    const user = userEvent.setup();
    renderApp();
    const firstName = screen.getByLabelText("First Name");

    await user.type(firstName, "n");
    // The browser blurs the field but keeps it as the active element.
    fireEvent.focusOut(firstName);
    await user.type(firstName, "y");
    await user.click(undoButton());

    expect(firstName).toHaveValue("John");
    expect(undoButton()).toBeDisabled();
  });

  it("has no history after a remount", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await user.type(screen.getByLabelText("First Name"), "ny");
    await user.tab();
    expect(undoButton()).toBeEnabled();
    await screen.findByText("Saved");
    unmount();
    renderApp();

    expect(screen.getByLabelText("First Name")).toHaveValue("Johnny");
    expect(undoButton()).toBeDisabled();
  });

  it.each([
    ["LinkedIn", "linkedin.com/in/johnsmith", 0],
    ["Website", "johnsmithcomms.com", 1],
  ])("brings back a removed %s, shown and focused", async (label, value, index) => {
    const user = userEvent.setup();
    renderApp();

    await user.click(removeButtons()[index]);
    await open(user, "Skills");
    await user.click(undoButton());

    expect(screen.getByLabelText(label)).toHaveValue(value);
    expect(screen.getByLabelText(label)).toHaveFocus();
  });

  it("keeps a half-typed Skill, which is no Action by itself", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");

    await user.type(screen.getByLabelText("Skill"), "Weld");
    await user.tab();
    expect(undoButton()).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    await user.click(undoButton());

    expect(screen.getByLabelText("Skill")).toHaveValue("Weld");
  });
});

const toasts = () =>
  within(screen.getByRole("region", { name: /Notifications/ }));

// Longer than a toast takes to appear or to leave.
const pastToastAnimation = () =>
  new Promise(resolve => setTimeout(resolve, 400));

describe("Toasts", () => {
  const removeFirst = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

  it.each([
    ["Work Experience", "Add Another Work Experience", "Added work experience"],
    ["Educational Background", "Add Another Education", "Added education"],
    ["Projects", "Add Another Project", "Added project"],
    ["Certifications", "Add Another Certification", "Added certification"],
    ["Achievements", "Add Another Achievement", "Added achievement"],
  ])("announces an add in %s (%s), with no Undo", async (form, button, text) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, form);

    await user.click(screen.getAllByRole("button", { name: button })[0]);

    expect(await toasts().findByText(text)).toBeInTheDocument();
    expect(
      toasts().queryByRole("button", { name: "Undo" })
    ).not.toBeInTheDocument();
  });

  it("announces an added Strength and Skill", async () => {
    const user = userEvent.setup();
    renderApp();

    await open(user, "Strengths");
    await removeFirst(user);
    await user.click(
      screen.getByRole("button", { name: "Add Another Strength" })
    );
    expect(await toasts().findByText("Added strength")).toBeInTheDocument();

    await open(user, "Skills");
    await user.type(screen.getByLabelText("Skill"), "Welding{Enter}");
    expect(await toasts().findByText("Added skill")).toBeInTheDocument();
  });

  it.each([
    ["Work Experience", 0, "Work experience removed", "Employer"],
    ["Educational Background", 0, "Education removed", "Program"],
    ["Projects", 0, "Project removed", "Title"],
    ["Strengths", 0, "Strength removed", "Title"],
    ["Certifications", 0, "Certification removed", "Issuer"],
    ["Achievements", 0, "Achievement removed", "Award"],
  ])("offers Undo for a removal in %s (button %i)", async (form, index, text, label) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, form);
    const values = () =>
      fromEveryEntry(user, () =>
        screen.getAllByLabelText(label).map(el => (el as HTMLInputElement).value)
      );
    const before = await values();

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[index]);
    expect(await toasts().findByText(text)).toBeInTheDocument();
    await user.click(toasts().getByRole("button", { name: "Undo" }));

    expect(await values()).toEqual(before);
  });

  it("offers Undo for a removed Skill", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");

    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    expect(await toasts().findByText("Skill removed")).toBeInTheDocument();
    await user.click(toasts().getByRole("button", { name: "Undo" }));

    expect(screen.getByText("Media Relations")).toBeInTheDocument();
  });

  it("offers Undo for a Clear", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    expect(await toasts().findByText("Resume cleared")).toBeInTheDocument();
    await user.click(toasts().getByRole("button", { name: "Undo" }));

    expect(screen.getByLabelText("First Name")).toHaveValue("John");
  });

  it("shows none for field edits and toggles", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByLabelText("First Name"), "ny");
    await user.tab();
    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);
    await user.click(screen.getByRole("button", { name: "Add LinkedIn" }));
    await open(user, "Projects");
    await user.click(
      screen.getAllByLabelText("I currently work on this project")[0]
    );
    await pastToastAnimation();

    expect(toasts().queryByRole("listitem")).not.toBeInTheDocument();
  });

  it("shows none for a Clear of a blank resume", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{}");
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    await pastToastAnimation();

    expect(toasts().queryByRole("listitem")).not.toBeInTheDocument();
  });

  it.each([
    [
      "typing in a field",
      async (user: ReturnType<typeof userEvent.setup>) =>
        user.type(screen.getAllByLabelText("Title")[0], "!"),
    ],
    [
      "the toolbar's Undo",
      async (user: ReturnType<typeof userEvent.setup>) =>
        user.click(undoButton()),
    ],
  ])("drops a removal's Undo after %s", async (_, interact) => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Strengths");
    await removeFirst(user);
    await toasts().findByText("Strength removed");

    await interact(user);

    await waitFor(() =>
      expect(toasts().queryByRole("listitem")).not.toBeInTheDocument()
    );
  });

  it("replaces a removal's toast with the next Action's", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");
    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    await toasts().findByText("Skill removed");

    await user.type(screen.getByLabelText("Skill"), "Welding{Enter}");

    expect(await toasts().findByText("Added skill")).toBeInTheDocument();
    await waitFor(() =>
      expect(toasts().getAllByRole("listitem")).toHaveLength(1)
    );
    expect(
      toasts().queryByRole("button", { name: "Undo" })
    ).not.toBeInTheDocument();
  });

  it("undoes only its own Action when its Undo is double-clicked", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Skills");
    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    await open(user, "Strengths");
    await removeFirst(user);
    await toasts().findByText("Strength removed");
    // The Skill's toast may still be leaving.
    await waitFor(() =>
      expect(toasts().getAllByRole("listitem")).toHaveLength(1)
    );

    await user.dblClick(toasts().getByRole("button", { name: "Undo" }));

    await open(user, "Skills");
    expect(screen.queryByText("Media Relations")).not.toBeInTheDocument();
  });

  it("shows the next toast when it follows a dismissal at once", async () => {
    const user = userEvent.setup();
    renderApp();
    await open(user, "Strengths");
    await removeFirst(user);
    await toasts().findByText("Strength removed");

    await user.type(screen.getByLabelText("Title", { selector: "#strength-title-0" }), "!");
    await new Promise(resolve => setTimeout(resolve, 50));
    await user.click(
      screen.getByRole("button", { name: "Add Another Strength" })
    );
    await pastToastAnimation();

    expect(toasts().getByText("Added strength")).toBeInTheDocument();
  });
});

describe("Undo shortcut", () => {
  const firstName = () => screen.getByLabelText("First Name");

  const editThenLeave = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(firstName(), "ny");
    await user.tab();
    act(() => (document.activeElement as HTMLElement).blur());
  };

  it.each([
    ["Ctrl+Z", "{Control>}z{/Control}"],
    ["Cmd+Z", "{Meta>}z{/Meta}"],
    ["Ctrl+Z with caps lock", "{Control>}Z{/Control}"],
  ])("undoes on %s outside a text field", async (_, keys) => {
    const user = userEvent.setup();
    renderApp();
    await editThenLeave(user);

    await user.keyboard(keys);

    expect(firstName()).toHaveValue("John");
  });

  it.each([
    ["Shift", "{Control>}{Shift>}z{/Shift}{/Control}"],
    ["Alt", "{Control>}{Alt>}z{/Alt}{/Control}"],
    ["no modifier", "z"],
  ])("does nothing with %s", async (_, keys) => {
    const user = userEvent.setup();
    renderApp();
    await editThenLeave(user);

    await user.keyboard(keys);

    expect(firstName()).toHaveValue("Johnny");
  });

  it.each(["First Name", "Summary"])(
    "leaves Ctrl+Z to the browser inside %s",
    async label => {
      const user = userEvent.setup();
      renderApp();
      await editThenLeave(user);
      await user.click(screen.getByLabelText(label));

      const unhandled = fireEvent.keyDown(screen.getByLabelText(label), {
        key: "z",
        ctrlKey: true,
      });

      expect(unhandled).toBe(true);
      expect(firstName()).toHaveValue("Johnny");
    }
  );

  it("leaves Ctrl+Z alone inside a date field", async () => {
    const user = userEvent.setup();
    renderApp();
    await editThenLeave(user);
    await formOpener(user)("Projects");

    await user.click(screen.getAllByLabelText("Start Date")[0]);
    await user.keyboard("{Control>}z{/Control}");
    await formOpener(user)("Personal Information");

    expect(firstName()).toHaveValue("Johnny");
  });

  it("undoes while a checkbox has focus", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Projects");
    const checkbox = () =>
      screen.getAllByLabelText("I currently work on this project")[0];

    await user.click(checkbox());
    expect(checkbox()).toHaveFocus();
    await user.keyboard("{Control>}z{/Control}");

    expect(checkbox()).not.toBeChecked();
  });

  it("does nothing while the Clear dialog is open", async () => {
    const user = userEvent.setup();
    renderApp();
    await editThenLeave(user);

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.keyboard("{Control>}z{/Control}");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(firstName()).toHaveValue("Johnny");
  });
});

describe("Template picker", () => {
  const firstName = () => screen.getByLabelText("First Name");
  const preview = () => screen.queryByRole("main");
  const openPicker = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: "Change Template" }));

  it("opens on a first visit, and Classic opens the Sample resume", async () => {
    window.localStorage.clear();
    const user = userEvent.setup();
    renderApp();

    expect(picker()).toBeInTheDocument();
    expect(preview()).not.toBeInTheDocument();
    // Nothing is chosen yet, so nothing is marked.
    expect(screen.getByRole("button", { name: "Classic" })).not.toHaveAttribute(
      "aria-current"
    );

    await chooseClassic(user);

    expect(picker()).not.toBeInTheDocument();
    expect(preview()).toBeInTheDocument();
    expect(firstName()).toHaveValue("John");
    expect(firstName()).toHaveFocus();
  });

  it("saves the choice at once, without saving the Resume", async () => {
    window.localStorage.clear();
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await chooseClassic(user);
    unmount();
    renderApp();

    expect(picker()).not.toBeInTheDocument();
    expect(firstName()).toHaveValue("John");
    expect(storedResume()).toBeNull();
  });

  it.each([
    ["no choice", null],
    ["an unknown choice", "retired"],
  ])("opens a saved Resume with %s without asking", (_, choice) => {
    window.localStorage.clear();
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ personalInfo: { firstName: "Grace" } })
    );
    if (choice) window.localStorage.setItem(TEMPLATE_KEY, choice);
    renderApp();

    expect(picker()).not.toBeInTheDocument();
    expect(firstName()).toHaveValue("Grace");
  });

  it("asks again when the saved choice is unknown and there is no Resume", () => {
    window.localStorage.setItem(TEMPLATE_KEY, "retired");
    renderApp();

    expect(picker()).toBeInTheDocument();
  });

  it("keeps the choice after a Clear", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    unmount();

    expect(window.localStorage.getItem(TEMPLATE_KEY)).toBe("classic");
  });

  it("goes back with the Resume, the Undo history and the Form as they were", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(firstName(), "ny");
    await formOpener(user)("Skills");
    await user.type(screen.getByLabelText("Skill"), "Weld");

    await openPicker(user);
    expect(preview()).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Choose a Template" })
    ).toHaveFocus();
    expect(screen.getByRole("button", { name: /^Classic/, current: true })).toBeVisible();
    await chooseClassic(user);

    expect(screen.getByRole("button", { name: "Change Template" })).toHaveFocus();
    // Half-typed, so only the Form itself knows it.
    expect(screen.getByLabelText("Skill")).toHaveValue("Weld");
    await user.click(undoButton());
    expect(firstName()).toHaveValue("John");
    expect(undoButton()).toBeDisabled();
  });

  it("saves an edit still waiting for Autosave", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(firstName(), "ny");
    await openPicker(user);

    await waitFor(() => expect(storedResume()).toContain("Johnny"));
  });

  it("offers no Undo while the Resume is out of sight", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Skills");
    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );
    await toasts().findByText("Skill removed");

    await openPicker(user);
    await waitFor(() =>
      expect(toasts().queryByRole("listitem")).not.toBeInTheDocument()
    );
    await user.keyboard("{Control>}z{/Control}");
    await chooseClassic(user);

    expect(screen.queryByText("Media Relations")).not.toBeInTheDocument();
    expect(undoButton()).toBeEnabled();
    await pastToastAnimation();
    expect(toasts().queryByRole("listitem")).not.toBeInTheDocument();
  });
});

describe("a work experience's location", () => {
  it("is edited, saved and undone", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Work Experience");
    const location = screen.getByLabelText("Location");
    expect(location).toHaveValue("San Francisco, California");

    await user.clear(location);
    await user.tab();
    await waitFor(() => expect(window.localStorage.getItem(STORAGE_KEY)).toContain('"location":""'));
    await user.click(undoButton());

    expect(location).toHaveValue("San Francisco, California");
    expect(location).toHaveFocus();
  });
});

describe("Undo with folded Entries", () => {
  it("opens the Entry it changed and focuses its field", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Work Experience");
    await user.click(screen.getByRole("button", { name: /^Senior Account Manager/ }));
    await user.type(screen.getByLabelText("Employer"), "!");
    await user.tab();
    await user.click(screen.getByRole("button", { name: /^Account Director/ }));
    await formOpener(user)("Skills");

    await user.click(undoButton());

    expect(screen.getByLabelText("Employer")).toHaveValue("Weber Shandwick");
    expect(screen.getByLabelText("Employer")).toHaveFocus();
  });

  it("reopens the Entry that was open before a Clear", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Work Experience");
    await user.click(screen.getByRole("button", { name: /^Senior Account Manager/ }));

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await user.click(screen.getByRole("button", { name: "Clear resume" }));
    await user.click(undoButton());

    expect(screen.getByLabelText("Employer")).toHaveValue("Weber Shandwick");
  });

  it("opens the Entry it brings back", async () => {
    const user = userEvent.setup();
    renderApp();
    await formOpener(user)("Work Experience");

    await user.click(screen.getByRole("button", { name: /^Remove Work Experience 3/ }));
    await user.click(undoButton());

    expect(screen.getByLabelText("Employer")).toHaveValue("Cisco");
  });
});
