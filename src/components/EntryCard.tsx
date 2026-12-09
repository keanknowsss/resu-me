import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface EntryCardProps {
  title: string;
  onRemove: () => void;
  children: ReactNode;
}

const EntryCard = ({ title, onRemove, children }: EntryCardProps) => {
  return (
    <div className="bg-gray-50 border border-black p-5 rounded-md">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button
          variant="destructive"
          size="sm"
          className="cursor-pointer"
          onClick={onRemove}
        >
          Remove
        </Button>
      </div>
      <div className="flex flex-col gap-7">{children}</div>
    </div>
  );
};

export default EntryCard;
