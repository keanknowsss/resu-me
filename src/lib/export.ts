import { useState } from "react";
import { downloadResumePdf } from "@/document/downloadResumePdf";
import type { Resume, Template } from "@/types";

/** An Export in progress, or why the last one failed. It lasts until the next. */
export function useExport(resume: Resume, template: Template) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function exportResume() {
    setExporting(true);
    setError(null);

    try {
      await downloadResumePdf(resume, template);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The PDF could not be exported."
      );
    } finally {
      setExporting(false);
    }
  }

  return { exporting, error, exportResume };
}
