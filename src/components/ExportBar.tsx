import { faDownload, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import ClearButton from "@/components/ClearButton";
import { Button } from "@/components/ui/button";
import { downloadResumePdf } from "@/document/downloadResumePdf";
import { useResumeContext } from "@/ResumeContext";

function ExportBar() {
  const { resume, template, undo, canUndo } = useResumeContext();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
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

  return (
    <div className="preview-bar" role="toolbar" aria-label="Resume actions">
      {error && (
        <p className="preview-bar-status" role="alert">
          Export failed: {error}
        </p>
      )}
      <Button
        variant="outline"
        className="cursor-pointer"
        onClick={undo}
        disabled={!canUndo}
      >
        <FontAwesomeIcon icon={faRotateLeft} aria-hidden />
        Undo
      </Button>
      <ClearButton />
      <Button
        className="cursor-pointer"
        onClick={handleExport}
        disabled={exporting}
      >
        <FontAwesomeIcon icon={faDownload} aria-hidden />
        {exporting ? "Exporting…" : "Export PDF"}
      </Button>
    </div>
  );
}

export default ExportBar;
