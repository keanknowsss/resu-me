import type { Strength as StrengthEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import AddButton from "../AddButton";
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
      <h1>Strengths</h1>

      <div className="entries">
        {strengths.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Strength ${index + 1}`}
            name={entry.title}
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

        <AddButton
          disabled={isAtLimit}
          aria-describedby={isAtLimit ? "strength-limit" : undefined}
          onClick={handleAdd}
        >
          {strengths.length === 0 ? "Add Strength" : "Add Another Strength"}
        </AddButton>
        {isAtLimit && (
          <p id="strength-limit" className="note">
            A resume has at most three Strengths. Remove one to add another.
          </p>
        )}
      </div>
    </div>
  );
};

export default Strength;
