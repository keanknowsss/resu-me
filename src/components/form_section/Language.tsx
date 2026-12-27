import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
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
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Languages
      </h1>

      <div className="flex flex-col gap-4">
        {languages.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Language ${index + 1}`}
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

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {languages.length === 0 ? "Add Language" : "Add Another Language"}
        </Button>
      </div>
    </div>
  );
};

export default Language;
