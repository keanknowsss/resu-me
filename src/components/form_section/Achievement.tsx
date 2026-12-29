import type { Achievement as AchievementEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import AddButton from "../AddButton";
import { createAchievementEntry } from "@/lib/achievement";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type AchievementField = keyof AchievementEntry;

const Achievement = () => {
  const shows = useTemplateFields("achievements");
  const {
    entries: achievements,
    updateEntries: updateAchievements,
    addEntry,
    removeEntry,
  } = useEntries("achievements", createAchievementEntry);

  function handleChange(
    index: number,
    name: AchievementField,
    value: string
  ) {
    updateAchievements(prev =>
      prev.map((entry, i) => (i === index ? { ...entry, [name]: value } : entry))
    );
  }

  return (
    <div className="fields-container">
      <h1>Achievements</h1>

      <div className="entries">
        {achievements.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Achievement ${index + 1}`}
            name={entry.award}
            onRemove={() => removeEntry(index)}
          >
            {shows("award") && (
              <UserInput
                id={`achievement-award-${index}`}
                name="award"
                label="Award"
                value={entry.award}
                onChange={(e) => handleChange(index, "award", e.target.value)}
              />
            )}
            {shows("description") && (
              <UserInput
                id={`achievement-description-${index}`}
                name="description"
                label="Description"
                type="textarea"
                value={entry.description}
                onChange={(e) =>
                  handleChange(index, "description", e.target.value)
                }
              />
            )}
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {achievements.length === 0
            ? "Add Achievement"
            : "Add Another Achievement"}
        </AddButton>
      </div>
    </div>
  );
};

export default Achievement;
