import type { Project as ProjectEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  createProjectEntry,
  PROJECT_TITLE_MAX_LENGTH,
  todayAsDateValue,
} from "@/lib/project";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type ProjectTextField = Exclude<keyof ProjectEntry, "isCurrent">;

const Project = () => {
  const shows = useTemplateFields("projects");
  const {
    entries: projects,
    updateEntries: updateProjects,
    addEntry,
    removeEntry,
  } = useEntries("projects", createProjectEntry);

  function handleChange(
    index: number,
    name: ProjectTextField,
    value: string
  ) {
    updateProjects(prev =>
      prev.map((entry, i) => (i === index ? { ...entry, [name]: value } : entry))
    );
  }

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
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Projects
      </h1>

      <div className="flex flex-col gap-4">
        {projects.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Project ${index + 1}`}
            onRemove={() => removeEntry(index)}
          >
            {shows("title") && (
              <UserInput
                id={`project-title-${index}`}
                name="title"
                label="Title"
                value={entry.title}
                maxLength={PROJECT_TITLE_MAX_LENGTH}
                onChange={(e) => handleChange(index, "title", e.target.value)}
              />
            )}
            {shows("role") && (
              <UserInput
                id={`project-role-${index}`}
                name="role"
                label="Role"
                value={entry.role}
                onChange={(e) => handleChange(index, "role", e.target.value)}
              />
            )}
            <div className="flex flex-col gap-2">
              <div className="flex gap-4">
                {shows("startDate") && (
                  <UserInput
                    id={`project-start-date-${index}`}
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
                    id={`project-end-date-${index}`}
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
                    id={`is-current-project-${index}`}
                    name="isCurrent"
                    type="checkbox"
                    className="size-4 cursor-pointer accent-gray-700"
                    checked={entry.isCurrent}
                    onChange={(e) => handleCurrentChange(index, e.target.checked)}
                  />
                  <Label
                    htmlFor={`is-current-project-${index}`}
                    className="cursor-pointer"
                  >
                    I currently work on this project
                  </Label>
                </div>
              )}
            </div>
            {shows("description") && (
              <UserInput
                id={`project-description-${index}`}
                name="description"
                label="Description"
                type="textarea"
                value={entry.description}
                onChange={(e) => handleChange(index, "description", e.target.value)}
              />
            )}
          </EntryCard>
        ))}

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {projects.length === 0 ? "Add Project" : "Add Another Project"}
        </Button>
      </div>
    </div>
  );
};

export default Project;
