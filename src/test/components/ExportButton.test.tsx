import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ExportButton from "@/components/ExportButton";
import ExportFailed from "@/components/ExportFailed";
import { classic } from "@/document/classic";
import { downloadResumePdf } from "@/document/downloadResumePdf";
import { useExport } from "@/lib/export";
import { useResumeContext } from "@/ResumeContext";
import { makePersonalInfo } from "@/test/factories";
import { renderWithResume } from "@/test/render";

vi.mock("@/document/downloadResumePdf", () => ({
  downloadResumePdf: vi.fn(),
}));

const download = vi.mocked(downloadResumePdf);

/** As App wires them. */
function Export() {
  const { resume, template } = useResumeContext();
  const { error, ...button } = useExport(resume, template);

  return (
    <>
      {error && <ExportFailed error={error} />}
      <ExportButton {...button} />
    </>
  );
}

describe("ExportButton", () => {
  beforeEach(() => {
    download.mockReset();
    download.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("downloads the current Resume", async () => {
    const user = userEvent.setup();

    renderWithResume(<Export />);

    await user.click(screen.getByRole("button", { name: "Export PDF" }));

    expect(download).toHaveBeenCalledWith(
      expect.objectContaining({ personalInfo: makePersonalInfo() }),
      classic
    );
  });

  it("disables the button while the PDF is being written", async () => {
    let finish: () => void = () => {};
    download.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );

    const user = userEvent.setup();
    renderWithResume(<Export />);

    await user.click(screen.getByRole("button", { name: "Export PDF" }));

    expect(
      await screen.findByRole("button", { name: "Exporting…" })
    ).toBeDisabled();

    finish();

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Export PDF" })).toBeEnabled()
    );
  });

  it("says why the Export failed and lets the person try again", async () => {
    download.mockRejectedValue(new Error("the document could not be written"));

    const user = userEvent.setup();
    renderWithResume(<Export />);

    await user.click(screen.getByRole("button", { name: "Export PDF" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Export failed: the document could not be written"
    );
    expect(screen.getByRole("button", { name: "Export PDF" })).toBeEnabled();
  });
});
