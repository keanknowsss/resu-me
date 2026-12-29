import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { lazy, Suspense, useState } from "react";
import type { ComponentType } from "react";
import { Label } from "@/components/ui/label";
import type { DescriptionEditorProps } from "./DescriptionEditor";
import type { Description } from "@/types";

const EditorUnavailable = () => (
  <p role="alert" className="editor-unavailable">
    <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden />
    The Description editor could not be loaded. Your text is safe: reload the page to try again.
  </p>
);

// Tiptap is too large for the main bundle.
const DescriptionEditor = lazy<ComponentType<DescriptionEditorProps>>(() =>
  import("./DescriptionEditor").catch(() => ({ default: EditorUnavailable }))
);

interface DescriptionInputProps {
  id: string;
  value: Description;
  onChange: (value: Description) => void;
}

function DescriptionInput({ id, value, onChange }: DescriptionInputProps) {
  // The Description the editor shows. Another one comes from outside, such as
  // an Undo, and gets a new editor, so its own undo can't bring old text back.
  const [shown, setShown] = useState({ value, version: 0 });

  if (value !== shown.value) setShown({ value, version: shown.version + 1 });

  return (
    <div className="field">
      {/* A <label> can't name an editable <div>, so a click has to focus it here. */}
      <div className="field-label">
        <Label asChild>
          <span
            id={`${id}-label`}
            onClick={() => document.getElementById(id)?.focus()}
          >
            Description
          </span>
        </Label>
      </div>
      <Suspense fallback={<p className="note">Loading the editor…</p>}>
        <DescriptionEditor
          key={shown.version}
          id={id}
          labelId={`${id}-label`}
          initialValue={value}
          onChange={next => {
            setShown(current => ({ ...current, value: next }));
            onChange(next);
          }}
        />
      </Suspense>
    </div>
  );
}

export default DescriptionInput;
