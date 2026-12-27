import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Education from "@/components/form_section/Education";
import { createDescription } from "@/lib/description";
import { renderWithResume } from "@/test/render";

describe("Education", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<Education />, { education: [] });

    expect(
      screen.getByRole("button", { name: "Add Education" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Education" }));

    expect(
      screen.getByRole("heading", { name: "Education 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Education" })
    ).toBeInTheDocument();
  });

  it("removes an entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<Education />, {
      education: [
        { program: "BSc Computer Science" },
        { program: "MSc Software Engineering" },
      ],
    });

    expect(screen.getAllByLabelText("Program")).toHaveLength(2);

    await user.click(screen.getAllByRole("button", { name: "Remove" })[0]);

    expect(screen.getAllByLabelText("Program")).toHaveLength(1);
    expect(
      screen.getByDisplayValue("MSc Software Engineering")
    ).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("BSc Computer Science")
    ).not.toBeInTheDocument();
  });

  it("returns the add button label after removing the last entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<Education />, { education: [{}] });

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(
      screen.queryByRole("heading", { name: "Education 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Education" })
    ).toBeInTheDocument();
  });

  it("updates the Program when a field changes", async () => {
    const user = userEvent.setup();
    renderWithResume(<Education />, { education: [{}] });

    const program = screen.getByRole("textbox", { name: "Program" });

    await user.clear(program);
    await user.type(program, "M.A. in Communication Management");

    expect(program).toHaveValue("M.A. in Communication Management");
  });

  it("hides the end date while the person is still studying", async () => {
    const user = userEvent.setup();
    renderWithResume(<Education />, { education: [{}] });

    expect(screen.getByLabelText("End Date")).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "I am currently studying here" })
    );

    expect(screen.queryByLabelText("End Date")).not.toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "I am currently studying here" })
    ).toBeChecked();
  });

  it("shows the Description in the editor", async () => {
    renderWithResume(<Education />, {
      education: [{ description: createDescription("First-class honours") }],
    });

    expect(await screen.findByRole("textbox", { name: "Description" })).toHaveTextContent(
      "First-class honours"
    );
  });
});
