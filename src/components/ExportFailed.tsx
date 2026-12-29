import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Ref } from "react";

function ExportFailed({ error, ref }: { error: string, ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={ref} className="export-failed" role="alert">
      <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden />
      Export failed: {error}
    </p>
  );
}

export default ExportFailed;
