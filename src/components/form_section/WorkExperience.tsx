import DescriptionInput from "../DescriptionInput";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import EntryDates from "../EntryDates";
import AddButton from "../AddButton";
import { createWorkExperienceEntry } from "@/lib/experience";
import { yearsText } from "@/lib/date";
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
    folding,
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
      <h1>Work Experience</h1>

      <div className="entries">
        {workExperience.map((exp, index) => (
          <EntryCard
            key={index}
            heading={`Work Experience ${index + 1}`}
            name={shows("jobTitle") ? exp.jobTitle : ""}
            folding={{ ...folding(index), details: [shows("employer") ? exp.employer.trim() : "", yearsText(exp)] }}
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
            {shows("location") && (
              <UserInput
                id={`work-location-${index}`}
                name="location"
                label="Location"
                value={exp.location}
                onChange={(e) => updateEntry(index, "location", e.target.value)}
              />
            )}
            <EntryDates
              startId={`start-date-${index}`}
              endId={`end-date-${index}`}
              currentId={`is-current-${index}`}
              currentLabel="I currently work here"
              entry={exp}
              shows={shows}
              onChange={(field, value) => updateEntry(index, field, value)}
              onCurrentChange={isCurrent => handleCurrentChange(index, isCurrent)}
            />
            {shows("description") && (
              <DescriptionInput
                id={`work-experience-description-${index}`}
                value={exp.description}
                onChange={(value) => updateEntry(index, "description", value)}
              />
            )}
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {workExperience.length === 0
            ? "Add Work Experience"
            : "Add Another Work Experience"}
        </AddButton>
      </div>
    </div>
  );
};

export default WorkExperience;
