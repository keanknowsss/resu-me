import DescriptionInput from "../DescriptionInput";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import EntryDates from "../EntryDates";
import AddButton from "../AddButton";
import { createEducationEntry } from "@/lib/education";
import { yearsText } from "@/lib/date";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

const Education = () => {
  const shows = useTemplateFields("education");
  const {
    entries: education,
    updateEntries: updateEducation,
    updateEntry,
    addEntry,
    removeEntry,
    folding,
  } = useEntries("education", createEducationEntry);

  function handleCurrentChange(index: number, isCurrent: boolean) {
    updateEducation(prev =>
      prev.map((entry, i) =>
        i === index
          ? { ...entry, isCurrent, endDate: isCurrent ? "" : entry.endDate }
          : entry
      ),
      { field: `is-current-education-${index}` }
    );
  }

  return (
    <div className="fields-container">
      <h1>Educational Background</h1>

      <div className="entries">
        {education.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Education ${index + 1}`}
            name={shows("program") ? entry.program : ""}
            folding={{ ...folding(index), details: [shows("institution") ? entry.institution.trim() : "", yearsText(entry)] }}
            onRemove={() => removeEntry(index)}
          >
            {shows("program") && (
              <UserInput
                id={`program-${index}`}
                name="program"
                label="Program"
                value={entry.program}
                onChange={(e) => updateEntry(index, "program", e.target.value)}
              />
            )}
            {shows("institution") && (
              <UserInput
                id={`institution-${index}`}
                name="institution"
                label="Institution"
                value={entry.institution}
                onChange={(e) => updateEntry(index, "institution", e.target.value)}
              />
            )}
            {shows("location") && (
              <UserInput
                id={`education-location-${index}`}
                name="location"
                label="Location"
                value={entry.location}
                onChange={(e) => updateEntry(index, "location", e.target.value)}
              />
            )}
            <EntryDates
              startId={`education-start-date-${index}`}
              endId={`education-end-date-${index}`}
              currentId={`is-current-education-${index}`}
              currentLabel="I am currently studying here"
              entry={entry}
              shows={shows}
              onChange={(field, value) => updateEntry(index, field, value)}
              onCurrentChange={isCurrent => handleCurrentChange(index, isCurrent)}
            />
            {shows("description") && (
              <DescriptionInput
                id={`education-description-${index}`}
                value={entry.description}
                onChange={(value) => updateEntry(index, "description", value)}
              />
            )}
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {education.length === 0 ? "Add Education" : "Add Another Education"}
        </AddButton>
      </div>
    </div>
  );
};

export default Education;
