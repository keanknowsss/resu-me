import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, within } from "@testing-library/react";
import WorkExperience from "@/components/form_section/WorkExperience";
import { renderWithResume } from "@/test/render";

describe("WorkExperience", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />);

    expect(
      screen.getByRole("button", { name: "Add Work Experience" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Add Work Experience" })
    );

    expect(
      screen.getByRole("heading", { name: "Work Experience 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Work Experience" })
    ).toBeInTheDocument();
  });

  it("removes an entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />, {
      workExperience: [
        { employer: "First Co", responsibilities: [] },
        { employer: "Second Co", responsibilities: [] },
      ],
    });

    expect(screen.getAllByLabelText("Employer")).toHaveLength(2);

    await user.click(screen.getAllByRole("button", { name: "Remove" })[0]);

    expect(screen.getAllByLabelText("Employer")).toHaveLength(1);
    expect(screen.getByDisplayValue("Second Co")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("First Co")).not.toBeInTheDocument();
  });

  it("returns the add button label after removing the last entry", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />, {
      workExperience: [{ responsibilities: [] }],
    });

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(
      screen.queryByRole("heading", { name: "Work Experience 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Work Experience" })
    ).toBeInTheDocument();
  });

  it("updates the Job Title when a field changes", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />, { workExperience: [{}] });

    const jobTitle = screen.getByRole("textbox", { name: "Job Title" });

    await user.clear(jobTitle);
    await user.type(jobTitle, "Staff Engineer");

    expect(jobTitle).toHaveValue("Staff Engineer");
  });

  it("hides the end date while the role is current", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />, { workExperience: [{}] });

    expect(screen.getByLabelText("End Date")).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "I currently work here" })
    );

    expect(screen.queryByLabelText("End Date")).not.toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "I currently work here" })
    ).toBeChecked();
  });

  it("adds, edits and removes a responsibility", async () => {
    const user = userEvent.setup();
    renderWithResume(<WorkExperience />, {
      workExperience: [{ responsibilities: [] }],
    });

    await user.click(
      screen.getByRole("button", { name: "Add Responsibility" })
    );

    const firstResponsibility = screen.getByRole("textbox", {
      name: "Responsibility 1",
    });
    await user.type(firstResponsibility, "Led the platform team.");

    expect(firstResponsibility).toHaveValue("Led the platform team.");

    await user.click(
      screen.getByRole("button", { name: "Add Responsibility" })
    );

    expect(
      screen.getByRole("textbox", { name: "Responsibility 2" })
    ).toHaveValue("");

    await user.type(
      screen.getByRole("textbox", { name: "Responsibility 2" }),
      "Mentored engineers."
    );

    await user.clear(firstResponsibility);
    await user.type(firstResponsibility, "Led the compiler team.");

    expect(firstResponsibility).toHaveValue("Led the compiler team.");

    await user.click(
      within(firstResponsibility.closest("div") as HTMLElement).getByRole(
        "button",
        { name: "Remove" }
      )
    );

    expect(
      screen.queryByRole("textbox", { name: "Responsibility 2" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Responsibility 1" })
    ).toHaveValue("Mentored engineers.");
  });
});
