import type { Achievement as AchievementEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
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
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Achievements
      </h1>

      <div className="flex flex-col gap-4">
        {achievements.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Achievement ${index + 1}`}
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

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {achievements.length === 0
            ? "Add Achievement"
            : "Add Another Achievement"}
        </Button>
      </div>
    </div>
  );
};

export default Achievement;
