import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/components/ui/button";
import { useResumeContext } from "@/ResumeContext";

function ChangeTemplateButton() {
  const { openPicker } = useResumeContext();

  return (
    <Button
      id="change-template"
      variant="outline"
      size="sm"
      className="change-template cursor-pointer"
      onClick={openPicker}
    >
      <FontAwesomeIcon icon={faFileLines} aria-hidden />
      Change Template
    </Button>
  );
}

export default ChangeTemplateButton;
