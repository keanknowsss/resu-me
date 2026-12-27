import DescriptionInput from "../DescriptionInput";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createEducationEntry } from "@/lib/education";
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
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Educational Background
      </h1>

      <div className="flex flex-col gap-4">
        {education.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Education ${index + 1}`}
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
            <div className="flex flex-col gap-2">
              <div className="flex gap-4">
                {shows("startDate") && (
                  <UserInput
                    id={`education-start-date-${index}`}
                    name="startDate"
                    label="Start Date"
                    type="date"
                    value={entry.startDate}
                    onChange={(e) => updateEntry(index, "startDate", e.target.value)}
                    className="flex-1"
                  />
                )}
                {shows("endDate") && !entry.isCurrent && (
                  <UserInput
                    id={`education-end-date-${index}`}
                    name="endDate"
                    label="End Date"
                    type="date"
                    value={entry.endDate}
                    onChange={(e) => updateEntry(index, "endDate", e.target.value)}
                    className="flex-1"
                  />
                )}
              </div>
              {shows("isCurrent") && (
                <div className="flex items-center gap-2">
                  <input
                    id={`is-current-education-${index}`}
                    name="isCurrent"
                    type="checkbox"
                    className="size-4 cursor-pointer accent-gray-700"
                    checked={entry.isCurrent}
                    onChange={(e) => handleCurrentChange(index, e.target.checked)}
                  />
                  <Label
                    htmlFor={`is-current-education-${index}`}
                    className="cursor-pointer"
                  >
                    I am currently studying here
                  </Label>
                </div>
              )}
            </div>
            {shows("description") && (
              <DescriptionInput
                id={`education-description-${index}`}
                value={entry.description}
                onChange={(value) => updateEntry(index, "description", value)}
              />
            )}
          </EntryCard>
        ))}

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {education.length === 0 ? "Add Education" : "Add Another Education"}
        </Button>
      </div>
    </div>
  );
};

export default Education;
