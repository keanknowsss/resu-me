import { resumeFilename } from "@/lib/resumeFilename";
import type { Resume, Template } from "@/types";

const REVOKE_DELAY_MS = 1000;

/**
 * Downloads the same document the Preview draws, straight from the Template,
 * with no print dialog.
 */
export async function downloadResumePdf(
  resume: Resume,
  template: Template
): Promise<void> {
  const { renderResumePdf } = await import("./renderResumePdf");
  const bytes = await renderResumePdf(resume, template);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = resumeFilename(resume.personalInfo);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
