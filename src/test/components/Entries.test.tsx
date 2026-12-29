import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FormSection from "@/components/FormSection";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";
import type { PartialResume } from "@/test/factories";
import type { FormName } from "@/types";

/** Two Entries with the same title, and a blank one, in every Section. */
const twins = (entry: object, blank: object) => [entry, entry, blank];
const resume = {
  personalInfo: { additionalWebsites: ["github.com/ada", "github.com/ada"] },
  workExperience: twins(
    { jobTitle: "Engineer" },
    { jobTitle: "", employer: "", location: "", startDate: "", endDate: "", description: undefined }
  ),
  education: twins({ program: "BSc" }, { program: "" }),
  projects: twins({ title: "Engine" }, { title: "" }),
  strengths: twins({ title: "Focus" }, { title: "" }),
  certifications: twins({ name: "APR" }, { name: "" }),
  skills: [{ label: "PHP", category: "Backend" }, { label: "Vue", category: "Frontend" }],
  languages: twins({ name: "French" }, { name: "" }),
  achievements: twins({ award: "Award" }, { award: "" }),
} as PartialResume;

const removeNames = () =>
  screen
    .getAllByRole("button", { name: /^Remove / })
    .map(button => button.getAttribute("aria-label"));

describe("Remove buttons", () => {
  it.each<FormName>([
    "personalInfo",
    "workExperience",
    "education",
    "projects",
    "strengths",
    "certifications",
    "skills",
    "languages",
    "achievements",
  ])("each have their own name in %s", form => {
    renderWithResume(<FormSection form={form} />, { ...resume, template: slate });

    const names = removeNames();
    expect(names.length).toBeGreaterThan(1);
    expect(new Set(names).size).toBe(names.length);
  });

  it("tell two Skills of one label apart, and leave the others as they are", () => {
    renderWithResume(<FormSection form="skills" />, {
      skills: [{ label: "PHP" }, { label: "Git" }, { label: "PHP" }],
    });
    const names = screen
      .getAllByRole("button", { name: /^Move / })
      .map(button => button.getAttribute("aria-label"));

    expect(removeNames()).toEqual(["Remove PHP, 1 of 2", "Remove Git", "Remove PHP, 2 of 2"]);
    expect(names).toEqual(["Move PHP, 1 of 2", "Move Git", "Move PHP, 2 of 2"]);
  });

  it("say what they remove", () => {
    renderWithResume(<FormSection form="workExperience" />, resume);

    expect(removeNames()).toEqual([
      "Remove Work Experience 1, Engineer",
      "Remove Work Experience 2, Engineer",
      "Remove Work Experience 3",
    ]);
  });
});

describe("folding Entries", () => {
  const heading = (name: string | RegExp) => screen.getByRole("button", { name });
  const work = [
    { jobTitle: "Director", employer: "Edelman", startDate: "2019-01-01", endDate: "2023-01-01" },
    { jobTitle: "", employer: "Cisco", startDate: "2014-02-01", endDate: "2014-11-01" },
    { jobTitle: "", employer: "", startDate: "", endDate: "", location: "", description: undefined },
  ];

  it("opens one at a time, and says what each folded one holds", async () => {
    const user = userEvent.setup();
    renderWithResume(<FormSection form="workExperience" />, {
      workExperience: work as PartialResume["workExperience"],
    });

    expect(screen.getAllByLabelText("Employer")).toHaveLength(1);
    expect(heading("Work Experience 1")).toHaveAttribute("aria-expanded", "true");
    // The number stands in for a missing title.
    expect(heading(/^Work Experience 2 Cisco, 2014$/)).toHaveAttribute("aria-expanded", "false");

    await user.click(heading(/^Work Experience 2/));

    expect(screen.getByLabelText("Employer")).toHaveValue("Cisco");
    expect(heading(/^Director Edelman, 2019 - 2023$/)).toHaveAttribute("aria-expanded", "false");

    await user.click(heading("Work Experience 2"));
    expect(screen.queryByLabelText("Employer")).not.toBeInTheDocument();
  });

  it("says that a blank folded Entry has nothing yet", () => {
    renderWithResume(<FormSection form="workExperience" />, {
      workExperience: work as PartialResume["workExperience"],
    });

    expect(heading(/Nothing filled in yet/)).toHaveTextContent("Work Experience 3");
  });

  it("opens the Entry it adds, and keeps the open one open when an earlier one goes", async () => {
    const user = userEvent.setup();
    renderWithResume(<FormSection form="projects" />, {
      projects: [{ title: "One" }, { title: "Two" }],
    });

    await user.click(screen.getByRole("button", { name: "Add Another Project" }));
    expect(screen.getByLabelText("Title")).toHaveValue("");

    await user.click(screen.getByRole("button", { name: "Remove Project 1, One" }));
    expect(screen.getByRole("button", { name: "Project 2" })).toHaveAttribute("aria-expanded", "true");
  });

  it("says why a fourth Strength can't be added", () => {
    renderWithResume(<FormSection form="strengths" />, { strengths: [{}, {}, {}] });

    expect(screen.getByRole("button", { name: "Add Another Strength" })).toHaveAccessibleDescription(
      "A resume has at most three Strengths. Remove one to add another."
    );
  });
});
