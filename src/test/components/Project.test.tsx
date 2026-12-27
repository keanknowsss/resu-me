import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, within } from "@testing-library/react";
import Project from "@/components/form_section/Project";
import { createDescription } from "@/lib/description";
import { PROJECT_TITLE_MAX_LENGTH, todayAsDateValue } from "@/lib/project";
import { renderWithResume } from "@/test/render";

describe("Project", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, { projects: [] });

    expect(
      screen.getByRole("button", { name: "Add Project" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Project" }));

    expect(
      screen.getByRole("heading", { name: "Project 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Project" })
    ).toBeInTheDocument();
  });

  it("removes an entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, {
      projects: [{ title: "Launch Campaign" }, { title: "Thought Leadership" }],
    });

    expect(screen.getAllByLabelText("Title")).toHaveLength(2);

    await user.click(screen.getAllByRole("button", { name: "Remove" })[0]);

    expect(screen.getAllByLabelText("Title")).toHaveLength(1);
    expect(screen.getByDisplayValue("Thought Leadership")).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("Launch Campaign")
    ).not.toBeInTheDocument();
  });

  it("returns the add button label after removing the last entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, { projects: [{}] });

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(
      screen.queryByRole("heading", { name: "Project 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Project" })
    ).toBeInTheDocument();
  });

  it("updates the Title when a field changes", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, { projects: [{}] });

    const title = screen.getByRole("textbox", { name: "Title" });

    await user.clear(title);
    await user.type(title, "North America Product Launch Campaign");

    expect(title).toHaveValue("North America Product Launch Campaign");
  });

  it("hides the end date while the project is current", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, { projects: [{}] });

    expect(screen.getByLabelText("End Date")).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "I currently work on this project" })
    );

    expect(screen.queryByLabelText("End Date")).not.toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "I currently work on this project" })
    ).toBeChecked();
  });

  it("limits the Title length so it stays clear of the dates", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, { projects: [{}] });

    const title = screen.getByRole("textbox", { name: "Title" });

    expect(title).toHaveAttribute("maxlength", String(PROJECT_TITLE_MAX_LENGTH));

    await user.clear(title);
    await user.type(title, "x".repeat(PROJECT_TITLE_MAX_LENGTH + 20));

    expect(title).toHaveValue("x".repeat(PROJECT_TITLE_MAX_LENGTH));
  });

  it("sets the end date to today when the Current role is turned off", async () => {
    const user = userEvent.setup();
    renderWithResume(<Project />, {
      projects: [{ startDate: "2023-03-01", endDate: "", isCurrent: true }],
    });

    await user.click(
      screen.getByRole("checkbox", { name: "I currently work on this project" })
    );

    expect(screen.getByLabelText("End Date")).toHaveValue(todayAsDateValue());
  });

  // jsdom has no layout, which the editor needs, so using it is tested in e2e.
  it("names the Description editor and its toolbar's toggles", async () => {
    renderWithResume(<Project />, {
      projects: [{ description: createDescription("Ship it") }],
    });

    const description = await screen.findByRole("textbox", { name: "Description" });
    expect(description).toHaveTextContent("Ship it");
    expect(description).toHaveAttribute("aria-multiline", "true");

    const toolbar = screen.getByRole("toolbar", { name: "Description formatting" });
    for (const name of ["Bold", "Italic", "Bullets"]) {
      expect(within(toolbar).getByRole("button", { name })).toHaveAttribute(
        "aria-pressed",
        "false"
      );
    }
  });
});
