import type { PreviewSize } from "@/document/renderPdfPages";
import type { Resume, Template } from "@/types";

/**
 * Draws the Resume's Pages to fit `size`. Resolves to null as soon as
 * `isStale` says the drawing is no longer wanted.
 */
export async function drawResumePages(
  resume: Resume,
  template: Template,
  size: PreviewSize,
  isStale: () => boolean
): Promise<HTMLCanvasElement[] | null> {
  // Imported on demand to keep react-pdf and pdf.js out of the main bundle.
  const [{ renderResumePdf }, { renderPdfPages, previewScale }] =
    await Promise.all([
      import("@/document/renderResumePdf"),
      import("@/document/renderPdfPages"),
    ]);
  if (isStale()) return null;

  const bytes = await renderResumePdf(resume, template);
  if (isStale()) return null;

  const pages = await renderPdfPages(bytes, previewScale(size, template.pageSize));

  return isStale() ? null : pages;
}
