import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TemplatePicker from "@/components/TemplatePicker";
import { classic } from "@/document/classic";
import { renderPdfPages } from "@/document/renderPdfPages";
import { renderResumePdf } from "@/document/renderResumePdf";
import { slate } from "@/document/slate";
import { makePersonalInfo } from "@/test/factories";
import { renderWithResume } from "@/test/render";

vi.mock("@/document/renderResumePdf", () => ({ renderResumePdf: vi.fn() }));
vi.mock("@/document/renderPdfPages", () => ({
  renderPdfPages: vi.fn(),
  previewScale: () => 1,
}));

const renderPdf = vi.mocked(renderResumePdf);
const renderPages = vi.mocked(renderPdfPages);

describe("TemplatePicker", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    renderPdf.mockResolvedValue(new Uint8Array());
  });

  it("names the Template at once, then shows the first Page of the user's Resume", async () => {
    const pages = [document.createElement("canvas"), document.createElement("canvas")];
    let finish: () => void = () => {};
    renderPages.mockReturnValue(
      new Promise(resolve => {
        finish = () => resolve(pages);
      })
    );
    const { container } = renderWithResume(<TemplatePicker />);

    expect(screen.getByRole("button", { name: "Classic" })).toBeEnabled();
    expect(container.querySelector("canvas")).toBeNull();
    await waitFor(() => expect(renderPages).toHaveBeenCalled());
    finish();

    await waitFor(() => expect(container).toContainElement(pages[0]));
    expect(container).not.toContainElement(pages[1]);
    expect(renderPdf).toHaveBeenCalledWith(
      expect.objectContaining({ personalInfo: makePersonalInfo() }),
      classic
    );
    // The picture adds nothing to the choice's name.
    expect(screen.getByRole("button", { name: "Classic" })).toBeEnabled();
  });

  it("can still be chosen from when the picture can't be drawn", async () => {
    renderPdf.mockRejectedValue(new Error("no fonts"));
    renderWithResume(<TemplatePicker />);

    expect(await screen.findByText("Picture unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Classic" })).toBeEnabled();
  });

  it("stops drawing when it closes", async () => {
    let finish: (bytes: Uint8Array) => void = () => {};
    renderPdf.mockReturnValue(
      new Promise(resolve => {
        finish = resolve;
      })
    );
    const { unmount } = renderWithResume(<TemplatePicker />);
    await waitFor(() => expect(renderPdf).toHaveBeenCalled());

    unmount();
    finish(new Uint8Array());
    await new Promise(resolve => setTimeout(resolve));

    expect(renderPages).not.toHaveBeenCalled();
  });

  it("says on a choice, and in its name, what the Template doesn't show", () => {
    renderPages.mockResolvedValue([document.createElement("canvas")]);
    renderWithResume(<TemplatePicker />, {
      template: slate,
      strengths: [{}],
      certifications: [{}],
    });

    expect(
      screen.getByRole("button", {
        name: "Slate Not shown in this Template: Strengths, Certifications",
      })
    ).toBeEnabled();
    expect(screen.getByRole("button", { name: "Classic" })).toBeEnabled();
  });
});
