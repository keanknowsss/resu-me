import { faEye, faPen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

/** Where the Form and Preview take turns, which of the two shows. */
export type View = "edit" | "preview";

const VIEWS = [
  { view: "edit", label: "Edit", icon: faPen },
  { view: "preview", label: "Preview", icon: faEye },
] as const;

function ViewSwitch({ view, onChange }: { view: View, onChange: (view: View) => void }) {
  return (
    <div className="view-switch" role="group" aria-label="View">
      {VIEWS.map(option => (
        <button
          key={option.view}
          type="button"
          aria-pressed={view === option.view}
          onClick={() => onChange(option.view)}
        >
          <FontAwesomeIcon icon={option.icon} aria-hidden />
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default ViewSwitch;
