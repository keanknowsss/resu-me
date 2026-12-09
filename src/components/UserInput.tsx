import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import type { ChangeEventHandler } from "react";
import { Button } from "@/components/ui/button";

interface UserInputProps {
  id: string;
  name: string;
  label: string;
  value?: string;
  setShow?: (show: boolean) => void;
  type?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement | HTMLInputElement>
  className?: string
  maxLength?: number
}


function UserInput({ id, name, label, type = "text", value, onChange, setShow, className, maxLength }: UserInputProps) {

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
          className={`bg-white border-gray-700 h-30 resize-none ${className || ""}`}
          rows={10}
          maxLength={maxLength}
          placeholder={`Enter ${label} here`}
          value={value}
          onChange={onChange}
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
        />
      )}
    </div>
  );
}

export default UserInput;