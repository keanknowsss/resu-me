import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/components/ui/button";
import { useResumeContext } from "@/ResumeContext";

/** `variant` is "bar" on green and "secondary" on white. */
function ChangeTemplateButton({ variant = "bar" }: { variant?: "bar" | "secondary" }) {
  const { openPicker } = useResumeContext();

  return (
    // Named in full where a narrow phone shows only "Template".
    <Button id="change-template" variant={variant} aria-label="Change Template" onClick={openPicker}>
      <FontAwesomeIcon icon={faFileLines} aria-hidden />
      <span>
        <span className="change-word">Change </span>Template
      </span>
    </Button>
  );
}

export default ChangeTemplateButton;
