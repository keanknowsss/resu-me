import { useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import UserInput from "../UserInput";
import { Button } from "@/components/ui/button";
import { addedNotice, removedNotice, useEntries } from "@/lib/entries";
import { createSkillEntry, findCategory, isInCategory, skillCategories } from "@/lib/skills";
import { useTemplateFields } from "@/lib/template";
import type { Skills } from "@/types";

const onEnter = (action: () => void) => (event: KeyboardEvent) => {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;

  event.preventDefault();
  action();
};

interface AddFieldProps {
  id: string;
  label: string;
  onAdd: (value: string) => void;
}

/** A text field whose value is added with Enter or its button, and then emptied. */
function AddField({ id, label, onAdd }: AddFieldProps) {
  const [draft, setDraft] = useState("");

  function add() {
    if (!draft.trim()) return;

    onAdd(draft.trim());
    setDraft("");
  }

  return (
    <div className="flex items-end gap-2">
      <div className="flex-1">
        <UserInput
          id={id}
          name={id}
          label={label}
          value={draft}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={onEnter(add)}
        />
      </div>
      <Button type="button" className="cursor-pointer" onClick={add}>
        Add
      </Button>
    </div>
  );
}

interface SkillChipsProps {
  skills: Skills;
  /** Undefined for every Skill, "" for those without a category. */
  category?: string;
  /** Takes the Skill's place among all Skills. */
  onRemove: (index: number) => void;
}

function SkillChips({ skills, category, onRemove }: SkillChipsProps) {
  const chips = skills.flatMap((skill, index) =>
    category === undefined || isInCategory(category)(skill)
      ? [{ label: skill.label, index }]
      : []
  );

  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map(({ label, index }) => (
        <li
          key={index}
          className="flex items-center gap-2 rounded-full border border-gray-700 bg-white py-1 ps-3 pe-2 text-sm"
        >
          <span className="wrap-anywhere">{label}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${label}`}
            className="size-5 cursor-pointer text-gray-500 hover:bg-transparent hover:text-red-600"
            onClick={() => onRemove(index)}
          >
            <FontAwesomeIcon icon={faXmark} />
          </Button>
        </li>
      ))}
    </ul>
  );
}

interface CategoryNameProps {
  id: string;
  category: string;
  onRename: (name: string) => void;
}

/** Renames on leaving the field: while typing, a name can pass through another category's. */
function CategoryName({ id, category, onRename }: CategoryNameProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function rename() {
    const name = draft?.trim();

    if (name && name !== category) onRename(name);
    setDraft(null);
  }

  return (
    <div
      className="flex-1"
      onBlur={(event: FocusEvent) => {
        // As in App, switching window keeps the field active.
        if (document.activeElement !== event.target) rename();
      }}
    >
      <UserInput
        id={id}
        name="category"
        label="Category"
        value={draft ?? category}
        onChange={event => setDraft(event.target.value)}
        onKeyDown={onEnter(rename)}
      />
    </div>
  );
}

const CARD = "flex flex-col gap-5 bg-gray-50 border border-black p-5 rounded-md";

const Skill = () => {
  const {
    entries: skills,
    updateEntries: updateSkills,
    removeEntry: removeSkill,
  } = useEntries("skills", createSkillEntry);
  const showsCategory = useTemplateFields("skills")("category");
  // Categories added or emptied here. Only Skills are saved, so one without any lives here.
  const [opened, setOpened] = useState<string[]>([]);
  // The React key of a renamed category's card, so that it keeps the focus.
  const [renamedKeys, setRenamedKeys] = useState<Record<string, string>>({});
  const categories = [...new Set([...skillCategories(skills), ...opened])];
  const keys = new Map<string, string>();

  for (const category of categories) {
    let key = renamedKeys[category] ?? category;

    // An Undo or a new category can bring back a name whose key is in use.
    while ([...keys.values()].includes(key)) key += "'";
    keys.set(category, key);
  }

  // By name, so an Undo finds the field even after another Form was open.
  const skillField = (category: string) => (category ? `skill-${category}` : "skill");

  function addSkill(label: string, category: string) {
    updateSkills(current => [...current, createSkillEntry({ label, category })], {
      field: skillField(category),
      notice: addedNotice("skill"),
    });
  }

  function removeFrom(category: string, index: number) {
    setOpened(current => [...current, category]);
    removeSkill(index);
  }

  function addCategory(name: string) {
    const existing = findCategory(categories, name);

    // At once, so the card is there to focus.
    if (!existing) flushSync(() => setOpened(current => [...current, name]));
    document.getElementById(skillField(existing ?? name))?.focus();
  }

  /** Moves the Skills of a category to another, or to none. */
  function moveSkills(from: string, to: string) {
    return (current: Skills) =>
      current.map(skill => (isInCategory(from)(skill) ? { ...skill, category: to } : skill));
  }

  function renameCategory(category: string, name: string) {
    // The name of another category joins the two.
    const other = findCategory(categories.filter(one => one !== category), name);
    const next = other ?? name;

    // A category with Skills needs no place here, where an Undo would leave its new name.
    setOpened(current =>
      skills.some(isInCategory(category))
        ? current.filter(one => one !== category)
        : current.map(one => (one === category ? next : one))
    );
    if (!other) setRenamedKeys(current => ({ ...current, [name]: keys.get(category)! }));
    updateSkills(moveSkills(category, next), { field: `category-${category}` });
  }

  function removeCategory(category: string) {
    setOpened(current => current.filter(one => one !== category));
    updateSkills(moveSkills(category, ""), {
      field: null,
      notice: removedNotice("category"),
    });
    // The card had the focus, and its Skills are now with this field.
    document.getElementById("skill")?.focus();
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Skills
      </h1>

      {showsCategory ? (
        <div className="flex flex-col gap-4">
          {categories.map(category => (
            <div key={keys.get(category)} role="group" aria-label={category} className={CARD}>
              <div className="flex items-end gap-2">
                <CategoryName
                  id={`category-${category}`}
                  category={category}
                  onRename={name => renameCategory(category, name)}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="cursor-pointer"
                  aria-label={`Remove category ${category}`}
                  onClick={() => removeCategory(category)}
                >
                  Remove
                </Button>
              </div>
              <SkillChips
                skills={skills}
                category={category}
                onRemove={index => removeFrom(category, index)}
              />
              {!skills.some(isInCategory(category)) && (
                <p className="text-sm text-gray-600">Add a Skill to keep this category.</p>
              )}
              <AddField
                id={skillField(category)}
                label="Skill"
                onAdd={label => addSkill(label, category)}
              />
            </div>
          ))}

          <div role="group" aria-label="No category" className={CARD}>
            <h2 className="text-lg font-semibold">No category</h2>
            <SkillChips skills={skills} category="" onRemove={removeSkill} />
            <AddField id="skill" label="Skill" onAdd={label => addSkill(label, "")} />
          </div>

          <AddField id="new-category" label="New category" onAdd={addCategory} />
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <AddField id="skill" label="Skill" onAdd={label => addSkill(label, "")} />
          <SkillChips skills={skills} onRemove={removeSkill} />
        </div>
      )}
    </div>
  );
};

export default Skill;
