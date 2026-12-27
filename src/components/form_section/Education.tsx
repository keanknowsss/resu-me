import type { Education as EducationEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createEducationEntry } from "@/lib/education";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type EducationTextField = Exclude<keyof EducationEntry, "isCurrent">;

const Education = () => {
  const shows = useTemplateFields("education");
  const {
    entries: education,
    updateEntries: updateEducation,
    addEntry,
    removeEntry,
  } = useEntries("education", createEducationEntry);

  function handleChange(
    index: number,
    name: EducationTextField,
    value: string
  ) {
    updateEducation(prev =>
      prev.map((entry, i) => (i === index ? { ...entry, [name]: value } : entry))
    );
  }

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
                onChange={(e) => handleChange(index, "program", e.target.value)}
              />
            )}
            {shows("institution") && (
              <UserInput
                id={`institution-${index}`}
                name="institution"
                label="Institution"
                value={entry.institution}
                onChange={(e) => handleChange(index, "institution", e.target.value)}
              />
            )}
            {shows("location") && (
              <UserInput
                id={`education-location-${index}`}
                name="location"
                label="Location"
                value={entry.location}
                onChange={(e) => handleChange(index, "location", e.target.value)}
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
                    onChange={(e) => handleChange(index, "startDate", e.target.value)}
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
                    onChange={(e) => handleChange(index, "endDate", e.target.value)}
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
            {shows("highlights") && (
              <UserInput
                id={`education-highlights-${index}`}
                name="highlights"
                label="Highlights"
                type="textarea"
                value={entry.highlights}
                onChange={(e) => handleChange(index, "highlights", e.target.value)}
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
