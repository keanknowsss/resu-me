import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, within } from "@testing-library/react";
import WorkExperience from "@/components/form_section/WorkExperience";
import Resume from "@/components/Resume";
import { renderWithResume } from "@/test/render";

function experiencePreview() {
  const heading = screen.getByRole("heading", { name: "Experience" });

  return within(heading.parentElement as HTMLElement);
}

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

  it("updates the preview when a field changes", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>

        <WorkExperience />
        <Resume />

      </>,
      { workExperience: [{}] }
    );

    const jobTitle = screen.getByRole("textbox", { name: "Job Title" });

    await user.clear(jobTitle);
    await user.type(jobTitle, "Staff Engineer");

    expect(
      screen.getByRole("heading", { name: "Staff Engineer" })
    ).toBeInTheDocument();
  });

  it("hides the end date and shows Present while the role is current", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>

        <WorkExperience />
        <Resume />

      </>,
      { workExperience: [{}] }
    );

    expect(screen.getByLabelText("End Date")).toBeInTheDocument();
    expect(screen.queryByText(/Present/)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "I currently work here" })
    );

    expect(screen.queryByLabelText("End Date")).not.toBeInTheDocument();
    expect(screen.getByText("2020 - Present")).toBeInTheDocument();
  });

  it("adds, edits and removes a responsibility, and hides blank ones", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>

        <WorkExperience />
        <Resume />

      </>,
      { workExperience: [{ responsibilities: [] }] }
    );

    await user.click(
      screen.getByRole("button", { name: "Add Responsibility" })
    );

    const firstResponsibility = screen.getByRole("textbox", {
      name: "Responsibility 1",
    });
    await user.type(firstResponsibility, "Led the platform team.");

    expect(
      experiencePreview().getByText("Led the platform team.")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Add Responsibility" })
    );

    const blankResponsibility = screen.getByRole("textbox", {
      name: "Responsibility 2",
    });
    expect(experiencePreview().getAllByRole("listitem")).toHaveLength(1);

    await user.type(blankResponsibility, "Mentored engineers.");
    expect(experiencePreview().getAllByRole("listitem")).toHaveLength(2);

    await user.clear(firstResponsibility);
    await user.type(firstResponsibility, "Led the compiler team.");

    expect(
      experiencePreview().queryByText("Led the platform team.")
    ).not.toBeInTheDocument();
    expect(
      experiencePreview().getByText("Led the compiler team.")
    ).toBeInTheDocument();

    await user.click(
      within(firstResponsibility.closest("div") as HTMLElement).getByRole(
        "button",
        { name: "Remove" }
      )
    );

    expect(experiencePreview().getAllByRole("listitem")).toHaveLength(1);
    expect(
      experiencePreview().queryByText("Led the compiler team.")
    ).not.toBeInTheDocument();
    expect(
      experiencePreview().getByText("Mentored engineers.")
    ).toBeInTheDocument();
  });
});