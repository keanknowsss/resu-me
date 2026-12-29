import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/components/ui/button";

interface ExportButtonProps {
  exporting: boolean;
  exportResume: () => void;
}

function ExportButton({ exporting, exportResume }: ExportButtonProps) {
  return (
    <Button variant="export" onClick={exportResume} disabled={exporting}>
      <FontAwesomeIcon icon={faDownload} aria-hidden />
      {exporting ? "Exporting…" : "Export PDF"}
    </Button>
  );
}

export default ExportButton;
