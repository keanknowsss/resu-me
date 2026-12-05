import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import Resume from "@/components/Resume";
import { renderWithResume } from "@/test/render";

describe("Resume", () => {
  it("renders personal information and work experience from context", () => {
    renderWithResume(<Resume />, {
      personalInfo: {
        firstName: "Grace",
        middleName: "Brewster",
        lastName: "Hopper",
        jobTitle: "Rear Admiral",
        email: "grace@example.com",
        contactNumber: "+1 555 0101",
        location: "Arlington, VA",
        linkedIn: "linkedin.com/in/grace",
        website: "grace.example.com",
        summary: "Compiler pioneer.",
      },
      workExperience: [
        {
          jobTitle: "Mathematician",
          employer: "US Navy",
          location: "Washington, DC",
          startDate: "1943-01-01",
          endDate: "1966-01-01",
          responsibilities: ["Built the first compiler."],
          highlights: "Coined debugging.",
        },
      ],
    });

    expect(
      screen.getByRole("heading", { level: 2, name: "Grace Brewster Hopper" })
    ).toBeInTheDocument();
    expect(screen.getByText("Rear Admiral")).toBeInTheDocument();
    expect(screen.getByText("+1 555 0101")).toBeInTheDocument();
    expect(screen.getByText("grace@example.com")).toBeInTheDocument();
    expect(screen.getByText("linkedin.com/in/grace")).toBeInTheDocument();
    expect(screen.getByText("grace.example.com")).toBeInTheDocument();
    expect(screen.getByText("Arlington, VA")).toBeInTheDocument();
    expect(screen.getByText("Compiler pioneer.")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Mathematician" })
    ).toBeInTheDocument();
    expect(screen.getByText("US Navy")).toBeInTheDocument();
    expect(screen.getByText("Washington, DC")).toBeInTheDocument();
    expect(screen.getByText("1943 - 1966")).toBeInTheDocument();
    expect(screen.getByText("Built the first compiler.")).toBeInTheDocument();
    expect(screen.getByText("Coined debugging.")).toBeInTheDocument();
  });

  it("hides the name when every name part is empty", () => {
    renderWithResume(<Resume />, {
      personalInfo: { firstName: "", middleName: "", lastName: "" },
    });

    expect(
      screen.queryByRole("heading", { level: 2 })
    ).not.toBeInTheDocument();
  });

  it("hides the Summary section when the summary is empty", () => {
    renderWithResume(<Resume />, { personalInfo: { summary: "" } });

    expect(
      screen.queryByRole("heading", { name: "Summary" })
    ).not.toBeInTheDocument();
  });

  it("hides the Experience section when there are no entries", () => {
    renderWithResume(<Resume />, { workExperience: [] });

    expect(
      screen.queryByRole("heading", { name: "Experience" })
    ).not.toBeInTheDocument();
  });
});