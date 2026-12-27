import type { Strength as StrengthEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { createStrengthEntry, MAX_STRENGTHS } from "@/lib/strength";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type StrengthField = keyof StrengthEntry;

const Strength = () => {
  const shows = useTemplateFields("strengths");
  const {
    entries: strengths,
    updateEntries: updateStrengths,
    addEntry,
    removeEntry,
  } = useEntries("strengths", createStrengthEntry);

  const isAtLimit = strengths.length >= MAX_STRENGTHS;

  function handleChange(index: number, name: StrengthField, value: string) {
    updateStrengths(prev =>
      prev.map((entry, i) => (i === index ? { ...entry, [name]: value } : entry))
    );
  }

  function handleAdd() {
    if (isAtLimit) return;
    addEntry();
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Strengths
      </h1>

      <div className="flex flex-col gap-4">
        {strengths.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Strength ${index + 1}`}
            onRemove={() => removeEntry(index)}
          >
            {shows("title") && (
              <UserInput
                id={`strength-title-${index}`}
                name="title"
                label="Title"
                value={entry.title}
                onChange={(e) => handleChange(index, "title", e.target.value)}
              />
            )}
            {shows("description") && (
              <UserInput
                id={`strength-description-${index}`}
                name="description"
                label="Description"
                type="textarea"
                value={entry.description}
                onChange={(e) =>
                  handleChange(index, "description", e.target.value)
                }
              />
            )}
          </EntryCard>
        ))}

        <Button
          className="w-full cursor-pointer"
          disabled={isAtLimit}
          onClick={handleAdd}
        >
          {strengths.length === 0 ? "Add Strength" : "Add Another Strength"}
        </Button>
      </div>
    </div>
  );
};

export default Strength;
