import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Project from "@/components/form_section/Project";
import { renderWithResume } from "@/test/render";

vi.mock("@/components/DescriptionEditor", () => {
  throw new Error("offline");
});

it("says so when the Description editor can't be loaded, and keeps the Form", async () => {
  renderWithResume(<Project />, { projects: [{ title: "Launch" }] });

  expect(screen.getByText("Loading the editor…")).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The Description editor could not be loaded."
  );
  expect(screen.getByLabelText("Title")).toHaveValue("Launch");
});
