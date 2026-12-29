import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Education from "@/components/form_section/Education";
import Project from "@/components/form_section/Project";
import WorkExperience from "@/components/form_section/WorkExperience";
import { renderWithResume } from "@/test/render";

const MESSAGE = "End Date is before Start Date, so the resume leaves it out.";
const NOTE = "Add a Start Date to show “Present” in the resume.";
const wrong = { startDate: "2020-01-01", endDate: "2018-01-01" };
const right = { startDate: "2020-01-01", endDate: "2023-01-01" };

describe.each([
  ["Work Experience", <WorkExperience />, "workExperience", "I currently work here"],
  ["Education", <Education />, "education", "I am currently studying here"],
  ["Project", <Project />, "projects", "I currently work on this project"],
] as const)("the dates of %s", (_, form, section, current) => {
  const endDate = () => screen.getByLabelText("End Date");
  const change = (value: string) => fireEvent.change(endDate(), { target: { value } });

  it("says a wrong End Date on leaving the field, not while typing, until it is right", () => {
    renderWithResume(form, { [section]: [right] });

    endDate().focus();
    change("2018-01-01");
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    expect(endDate()).not.toHaveAttribute("aria-invalid");

    fireEvent.blur(endDate(), { relatedTarget: null });
    // Switching window keeps the field active.
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    act(() => endDate().blur());

    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    expect(endDate()).toHaveAttribute("aria-invalid", "true");
    expect(endDate()).toHaveAccessibleDescription(MESSAGE);
    expect(endDate()).toHaveValue("2018-01-01");

    endDate().focus();
    change("2019-01-01");
    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    change("2023-01-01");
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    expect(endDate()).not.toHaveAttribute("aria-invalid");
  });

  it("says it at once for an Entry that opens with one, and on the folded Entry", async () => {
    const user = userEvent.setup();
    renderWithResume(form, { [section]: [wrong, right] });

    expect(screen.getByText(MESSAGE)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { expanded: false }));

    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    const folded = screen.getByRole("button", { expanded: false });
    expect(folded).toHaveTextContent("End Date is before Start Date");
    // The folded summary shows the Start Date alone.
    expect(folded).not.toHaveTextContent("2018");
  });

  it("compares years of more than four digits as numbers", () => {
    const { unmount } = renderWithResume(form, {
      [section]: [{ startDate: "2019-01-01", endDate: "12020-01-01" }],
    });
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    unmount();

    renderWithResume(form, { [section]: [{ startDate: "12020-01-01", endDate: "2019-01-01" }] });
    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
  });

  it("accepts the same date in both", () => {
    renderWithResume(form, { [section]: [{ startDate: "2020-01-01", endDate: "2020-01-01" }] });

    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
  });

  it("notes that Present needs a Start Date, which is no error", async () => {
    const user = userEvent.setup();
    renderWithResume(form, { [section]: [{ startDate: "", endDate: "" }] });
    const startDate = screen.getByLabelText("Start Date");
    expect(screen.queryByText(NOTE)).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: current }));

    expect(screen.getByText(NOTE)).toBeInTheDocument();
    expect(startDate).toHaveAccessibleDescription(NOTE);
    expect(startDate).not.toHaveAttribute("aria-invalid");

    fireEvent.change(startDate, { target: { value: "2020-01-01" } });
    expect(screen.queryByText(NOTE)).not.toBeInTheDocument();
  });
});
