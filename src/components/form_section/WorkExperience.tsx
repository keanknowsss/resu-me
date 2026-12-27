import DescriptionInput from "../DescriptionInput";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createWorkExperienceEntry } from "@/lib/experience";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

const WorkExperience = () => {
  const shows = useTemplateFields("workExperience");
  const {
    entries: workExperience,
    updateEntries: updateWorkExperience,
    updateEntry,
    addEntry,
    removeEntry,
  } = useEntries("workExperience", createWorkExperienceEntry);

  function handleCurrentChange(index: number, isCurrent: boolean) {
    updateWorkExperience(prev =>
      prev.map((exp, i) =>
        i === index
          ? { ...exp, isCurrent, endDate: isCurrent ? "" : exp.endDate }
          : exp
      ),
      { field: `is-current-${index}` }
    );
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">Work Experience</h1>

      <div className="flex flex-col gap-4">
        {workExperience.map((exp, index) => (
          <EntryCard
            key={index}
            title={`Work Experience ${index + 1}`}
            onRemove={() => removeEntry(index)}
          >
            {shows("jobTitle") && (
              <UserInput
                id={`job-title-${index}`}
                name="jobTitle"
                label="Job Title"
                value={exp.jobTitle}
                onChange={(e) => updateEntry(index, "jobTitle", e.target.value)}
              />
            )}
            {shows("employer") && (
              <UserInput
                id={`employer-${index}`}
                name="employer"
                label="Employer"
                value={exp.employer}
                onChange={(e) => updateEntry(index, "employer", e.target.value)}
              />
            )}
            <div className="flex flex-col gap-2">
              <div className="flex gap-4">
                {shows("startDate") && (
                  <UserInput
                    id={`start-date-${index}`}
                    name="startDate"
                    label="Start Date"
                    type="date"
                    value={exp.startDate}
                    onChange={(e) => updateEntry(index, "startDate", e.target.value)}
                    className="flex-1"
                  />
                )}
                {shows("endDate") && !exp.isCurrent && (
                  <UserInput
                    id={`end-date-${index}`}
                    name="endDate"
                    label="End Date"
                    type="date"
                    value={exp.endDate}
                    onChange={(e) => updateEntry(index, "endDate", e.target.value)}
                    className="flex-1"
                  />
                )}
              </div>
              {shows("isCurrent") && (
                <div className="flex items-center gap-2">
                  <input
                    id={`is-current-${index}`}
                    name="isCurrent"
                    type="checkbox"
                    className="size-4 cursor-pointer accent-gray-700"
                    checked={exp.isCurrent}
                    onChange={(e) => handleCurrentChange(index, e.target.checked)}
                  />
                  <Label htmlFor={`is-current-${index}`} className="cursor-pointer">
                    I currently work here
                  </Label>
                </div>
              )}
            </div>
            {shows("description") && (
              <DescriptionInput
                id={`work-experience-description-${index}`}
                value={exp.description}
                onChange={(value) => updateEntry(index, "description", value)}
              />
            )}
          </EntryCard>
        ))}

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {workExperience.length === 0
            ? "Add Work Experience"
            : "Add Another Work Experience"}
        </Button>
      </div>
    </div>
  );
};

export default WorkExperience;
