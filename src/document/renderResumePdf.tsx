import { pdf } from "@react-pdf/renderer";
import { ResumeDocument } from "./ResumeDocument";
import type { Resume } from "@/types";

/**
 * The document seam: turns a Resume into the bytes of the PDF that the
 * Preview draws and, in a later issue, the Export downloads.
 */
export async function renderResumePdf(resume: Resume): Promise<Uint8Array> {
  const blob = await pdf(<ResumeDocument resume={resume} />).toBlob();

  return new Uint8Array(await blob.arrayBuffer());
}
