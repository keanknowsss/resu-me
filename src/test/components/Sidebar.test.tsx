import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Sidebar from "@/components/Sidebar";
import { classic } from "@/document/classic";
import { renderWithResume } from "@/test/render";

describe("Sidebar", () => {
  it("lists only the Sections its Template uses, in the Template's order", () => {
    const { personalInfo, projects, education } = classic.sections;

    renderWithResume(<Sidebar form="personalInfo" setForm={vi.fn()} />, {
      template: { ...classic, sections: { personalInfo, projects, education } },
    });

    expect(screen.getAllByRole("button").map(button => button.textContent)).toEqual([
      "Personal Information",
      "Projects",
      "Educational Background",
    ]);
  });
});
