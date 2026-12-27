import type { WorkExperience as WorkExperienceEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createWorkExperienceEntry } from "@/lib/experience";
import { addedNotice, removedNotice, useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type WorkExperienceTextField = Exclude<
  keyof WorkExperienceEntry,
  "location" | "isCurrent" | "responsibilities"
>;

const WorkExperience = () => {
  const shows = useTemplateFields("workExperience");
  const {
    entries: workExperience,
    updateEntries: updateWorkExperience,
    addEntry,
    removeEntry,
  } = useEntries("workExperience", createWorkExperienceEntry);

  function handleChange(
    index: number,
    name: WorkExperienceTextField,
    value: string
  ) {
    updateWorkExperience(prev =>
      prev.map((exp, i) => (i === index ? { ...exp, [name]: value } : exp))
    );
  }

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

  function handleResponsibilityChange(
    index: number,
    responsibilityIndex: number,
    value: string
  ) {
    updateWorkExperience(prev =>
      prev.map((exp, i) => {
        if (i !== index) return exp;

        const responsibilities = [...(exp.responsibilities ?? [])];
        responsibilities[responsibilityIndex] = value;

        return { ...exp, responsibilities };
      })
    );
  }

  function addResponsibility(index: number) {
    updateWorkExperience(prev =>
      prev.map((exp, i) =>
        i === index
          ? { ...exp, responsibilities: [...(exp.responsibilities ?? []), ""] }
          : exp
      ),
      { field: null, notice: addedNotice("responsibility") }
    );
  }

  function removeResponsibility(index: number, responsibilityIndex: number) {
    updateWorkExperience(prev =>
      prev.map((exp, i) =>
        i === index
          ? {
              ...exp,
              responsibilities: (exp.responsibilities ?? []).filter(
                (_, r) => r !== responsibilityIndex
              ),
            }
          : exp
      ),
      {
        field: `responsibility-${index}-${responsibilityIndex}`,
        notice: removedNotice("responsibility"),
      }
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
                onChange={(e) => handleChange(index, "jobTitle", e.target.value)}
              />
            )}
            {shows("employer") && (
              <UserInput
                id={`employer-${index}`}
                name="employer"
                label="Employer"
                value={exp.employer}
                onChange={(e) => handleChange(index, "employer", e.target.value)}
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
                    onChange={(e) => handleChange(index, "startDate", e.target.value)}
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
                    onChange={(e) => handleChange(index, "endDate", e.target.value)}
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
            {shows("responsibilities") && (
              <div className="flex flex-col gap-4">
                {(exp.responsibilities ?? []).map((responsibility, responsibilityIndex) => (
                  <UserInput
                    key={responsibilityIndex}
                    id={`responsibility-${index}-${responsibilityIndex}`}
                    name="responsibilities"
                    label={`Responsibility ${responsibilityIndex + 1}`}
                    value={responsibility}
                    onChange={(e) =>
                      handleResponsibilityChange(
                        index,
                        responsibilityIndex,
                        e.target.value
                      )
                    }
                    setShow={() => removeResponsibility(index, responsibilityIndex)}
                  />
                ))}
                <div className="pe-5">
                  <Button
                    variant="outline"
                    className="w-full cursor-pointer"
                    onClick={() => addResponsibility(index)}
                  >
                    Add Responsibility
                  </Button>
                </div>
              </div>
            )}
            {shows("highlights") && (
              <UserInput
                id={`highlights-${index}`}
                name="highlights"
                label="Highlights"
                type="textarea"
                value={exp.highlights}
                onChange={(e) => handleChange(index, "highlights", e.target.value)}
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
