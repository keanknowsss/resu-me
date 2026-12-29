import DescriptionInput from "../DescriptionInput";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import EntryDates from "../EntryDates";
import AddButton from "../AddButton";
import {
  createProjectEntry,
  PROJECT_TITLE_MAX_LENGTH,
  todayAsDateValue,
} from "@/lib/project";
import { yearsText } from "@/lib/date";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

const Project = () => {
  const shows = useTemplateFields("projects");
  const {
    entries: projects,
    updateEntries: updateProjects,
    updateEntry,
    addEntry,
    removeEntry,
    folding,
  } = useEntries("projects", createProjectEntry);

  function handleCurrentChange(index: number, isCurrent: boolean) {
    updateProjects(prev =>
      prev.map((entry, i) =>
        i === index
          ? {
              ...entry,
              isCurrent,
              endDate: isCurrent ? "" : entry.endDate || todayAsDateValue(),
            }
          : entry
      ),
      { field: `is-current-project-${index}` }
    );
  }

  return (
    <div className="fields-container">
      <h1>Projects</h1>

      <div className="entries">
        {projects.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Project ${index + 1}`}
            name={shows("title") ? entry.title : ""}
            folding={{ ...folding(index), details: [shows("role") ? entry.role.trim() : "", yearsText(entry)] }}
            onRemove={() => removeEntry(index)}
          >
            {shows("title") && (
              <UserInput
                id={`project-title-${index}`}
                name="title"
                label="Title"
                value={entry.title}
                maxLength={PROJECT_TITLE_MAX_LENGTH}
                onChange={(e) => updateEntry(index, "title", e.target.value)}
              />
            )}
            {shows("role") && (
              <UserInput
                id={`project-role-${index}`}
                name="role"
                label="Role"
                value={entry.role}
                onChange={(e) => updateEntry(index, "role", e.target.value)}
              />
            )}
            <EntryDates
              startId={`project-start-date-${index}`}
              endId={`project-end-date-${index}`}
              currentId={`is-current-project-${index}`}
              currentLabel="I currently work on this project"
              entry={entry}
              shows={shows}
              onChange={(field, value) => updateEntry(index, field, value)}
              onCurrentChange={isCurrent => handleCurrentChange(index, isCurrent)}
            />
            {shows("description") && (
              <DescriptionInput
                id={`project-description-${index}`}
                value={entry.description}
                onChange={(value) => updateEntry(index, "description", value)}
              />
            )}
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {projects.length === 0 ? "Add Project" : "Add Another Project"}
        </AddButton>
      </div>
    </div>
  );
};

export default Project;
