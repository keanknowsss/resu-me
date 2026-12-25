import { StrictMode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "@/App";

const STORAGE_KEY = "resu-me:resume:v1";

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
    const open = (name: string) =>
      user.click(screen.getByRole("button", { name }));

    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByLabelText("Last Name")).toHaveValue("Lee");
    expect(screen.getByLabelText("Summary")).toHaveValue("");

    await open("Work Experience");
    expect(screen.getAllByLabelText("Job Title").map(el => (el as HTMLInputElement).value))
      .toEqual(["", "Developer", ""]);
    expect(screen.getByLabelText("Responsibility 1")).toHaveValue("Shipped it");
    expect(screen.queryByLabelText("Responsibility 2")).not.toBeInTheDocument();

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

  it("starts on the Sample resume when reading storage fails", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{}");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderApp();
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
