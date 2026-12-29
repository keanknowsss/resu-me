import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import AddButton from "../AddButton";
import { useEntries } from "@/lib/entries";
import { createLanguageEntry } from "@/lib/language";
import { useTemplateFields } from "@/lib/template";

const PROFICIENCY_LEVELS = [
  "Native or Bilingual Proficiency",
  "Full Professional Proficiency",
  "Professional Working Proficiency",
  "Limited Working Proficiency",
  "Elementary Proficiency",
];

const Language = () => {
  const shows = useTemplateFields("languages");
  const {
    entries: languages,
    updateEntry,
    addEntry,
    removeEntry,
  } = useEntries("languages", createLanguageEntry);

  return (
    <div className="fields-container">
      <h1>Languages</h1>

      <div className="entries">
        {languages.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Language ${index + 1}`}
            name={entry.name}
            onRemove={() => removeEntry(index)}
          >
            {shows("name") && (
              <UserInput
                id={`language-name-${index}`}
                name="name"
                label="Language"
                value={entry.name}
                onChange={(e) => updateEntry(index, "name", e.target.value)}
              />
            )}
            {shows("proficiency") && (
              <UserInput
                id={`language-proficiency-${index}`}
                name="proficiency"
                label="Proficiency"
                value={entry.proficiency}
                onChange={(e) => updateEntry(index, "proficiency", e.target.value)}
                suggestions={PROFICIENCY_LEVELS}
              />
            )}
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {languages.length === 0 ? "Add Language" : "Add Another Language"}
        </AddButton>
      </div>
    </div>
  );
};

export default Language;
