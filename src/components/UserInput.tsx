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
  type?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement | HTMLInputElement>
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement | HTMLInputElement>
  className?: string
  maxLength?: number
  /** Values offered while typing. Not for a textarea. */
  suggestions?: string[]
}


function UserInput({ id, name, label, type = "text", value, onChange, onKeyDown, setShow, className, maxLength, suggestions }: UserInputProps) {

  return (
    <div className={`flex flex-col gap-2 pe-5 ${className || ""}`}>
      <div className="flex justify-between items-end">
        <Label htmlFor={id}>{label}</Label>
        {setShow && (
          <Button
            variant="link"
            onClick={() => setShow(false)}
            className="p-0 h-3.5 text-red-600 underline underline-offset-4 hover:text-red-700"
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
          className={`bg-white border-gray-700 h-30 resize-none field-sizing-fixed ${className || ""}`}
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
          className={`bg-white border-gray-700 ${className || ""}`}
          type={type}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          list={suggestions && `${id}-suggestions`}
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