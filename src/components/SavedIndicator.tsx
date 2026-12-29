import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function SavedIndicator({ saved }: { saved: boolean }) {
  // Stays mounted while empty, so screen readers announce "Saved" when it appears.
  return (
    <p className="saved-indicator" role="status">
      {saved && (
        <>
          <FontAwesomeIcon icon={faCheck} aria-hidden />
          Saved
        </>
      )}
    </p>
  );
}

export default SavedIndicator;
