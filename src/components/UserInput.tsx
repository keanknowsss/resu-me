import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import type { ChangeEventHandler, KeyboardEventHandler } from "react";
import { Button } from "@/components/ui/button";

interface UserInputProps {
  id: string;
  name: string;
  label: string;
  value?: string;
  setShow?: (show: boolean) => void;
  /** What the "Remove" link removes, when the label alone doesn't say. */
  removeName?: string;
  type?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement | HTMLInputElement>
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement | HTMLInputElement>
  className?: string
  maxLength?: number
  /** Values offered while typing. Not for a textarea. */
  suggestions?: string[]
  invalid?: boolean
  /** The id of the message that belongs to the field. */
  describedBy?: string
}


function UserInput({ id, name, label, type = "text", value, onChange, onKeyDown, setShow, removeName, className, maxLength, suggestions, invalid, describedBy }: UserInputProps) {

  return (
    <div className={`field ${className || ""}`}>
      <div className="field-label">
        <Label htmlFor={id}>{label}</Label>
        {setShow && (
          <Button
            variant="link"
            aria-label={removeName ?? `Remove ${label}`}
            onClick={() => setShow(false)}
          >
            Remove
          </Button>
        )}
      </div>

      {type === "textarea" ? (
        <Textarea
          id={id}
          name={name}
          /* Sized by its content, a long word would widen the Form. */
          className="h-40 resize-none field-sizing-fixed"
          rows={10}
          maxLength={maxLength}
          placeholder={`Enter ${label} here`}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
        />
      ) : (
        <Input
          id={id}
          name={name}
          placeholder={`Enter ${label} here`}
          type={type}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          list={suggestions && `${id}-suggestions`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
      )}

      {suggestions && (
        <datalist id={`${id}-suggestions`}>
          {suggestions.map(suggestion => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </div>
  );
}

export default UserInput;
