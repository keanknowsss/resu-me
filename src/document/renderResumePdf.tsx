import type { Resume, Template } from "@/types";

/**
 * The document seam: turns a Resume and a Template into the bytes of the PDF
 * that the Preview draws and the Export downloads.
 */
export async function renderResumePdf(
  resume: Resume,
  template: Template
): Promise<Uint8Array> {
  const [{ pdf, Font }, TemplateDocument] = await Promise.all([
    import("@react-pdf/renderer"),
    template.loadDocument(),
  ]);
  // Words are never hyphenated, in any Template.
  Font.registerHyphenationCallback(word => [word]);
  const blob = await pdf(
    <TemplateDocument resume={resume} pageSize={template.pageSize} />
  ).toBlob();

  return new Uint8Array(await blob.arrayBuffer());
}
