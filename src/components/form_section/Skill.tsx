import { useState } from "react";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import UserInput from "../UserInput";
import { Button } from "@/components/ui/button";
import { addedNotice, useEntries } from "@/lib/entries";
import { createSkillEntry } from "@/lib/skills";
import { useTemplateFields } from "@/lib/template";

const Skill = () => {
  const {
    entries: skills,
    updateEntries: updateSkills,
    removeEntry,
  } = useEntries("skills", createSkillEntry);
  const [draft, setDraft] = useState("");
  const [categoryDraft, setCategoryDraft] = useState("");
  const showsCategory = useTemplateFields("skills")("category");
  const categories = new Set(skills.map(skill => skill.category.trim()).filter(Boolean));

  function addSkill() {
    const skill = createSkillEntry({
      label: draft.trim(),
      // A Category typed before the Template changed is not part of this Skill.
      category: showsCategory ? categoryDraft.trim() : "",
    });

    if (!skill.label) return;

    updateSkills(current => [...current, skill], {
      field: "skill",
      notice: addedNotice("skill"),
    });
    setDraft("");
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Skills
      </h1>

      <div className="flex flex-col gap-5">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <UserInput
              id="skill"
              name="skill"
              label="Skill"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;

                e.preventDefault();
                addSkill();
              }}
            />
          </div>
          <Button type="button" className="cursor-pointer" onClick={addSkill}>
            Add
          </Button>
        </div>

        {showsCategory && (
          <UserInput
            id="skill-category"
            name="category"
            label="Category"
            value={categoryDraft}
            onChange={(e) => setCategoryDraft(e.target.value)}
            suggestions={[...categories]}
          />
        )}

        {skills.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <li
                key={index}
                className="flex items-center gap-2 rounded-full border border-gray-700 bg-white py-1 ps-3 pe-2 text-sm"
              >
                <span>{skill.label}</span>
                {showsCategory && skill.category && (
                  <span className="text-gray-500">{skill.category}</span>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${skill.label}`}
                  className="size-5 cursor-pointer text-gray-500 hover:bg-transparent hover:text-red-600"
                  onClick={() => removeEntry(index)}
                >
                  <FontAwesomeIcon icon={faXmark} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Skill;
