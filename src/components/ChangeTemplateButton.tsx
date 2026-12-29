import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/components/ui/button";
import { useResumeContext } from "@/ResumeContext";

/** `variant` is "bar" on green and "secondary" on white. */
function ChangeTemplateButton({ variant = "bar" }: { variant?: "bar" | "secondary" }) {
  const { openPicker } = useResumeContext();

  return (
    <Button id="change-template" variant={variant} onClick={openPicker}>
      <FontAwesomeIcon icon={faFileLines} aria-hidden />
      Change Template
    </Button>
  );
}

export default ChangeTemplateButton;
