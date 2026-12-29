import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** The button that adds an Entry or a field. */
function AddButton({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button size="lg" {...props}>
      <FontAwesomeIcon icon={faPlus} aria-hidden />
      {children}
    </Button>
  );
}

export default AddButton;
