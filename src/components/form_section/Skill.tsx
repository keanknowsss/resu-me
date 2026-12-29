import { useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import SkillChips from "../SkillChips";
import type { OpenSkillMenu, SkillMove } from "../SkillChips";
import UserInput from "../UserInput";
import { Button } from "@/components/ui/button";
import { addedNotice, removedNotice, useEntries } from "@/lib/entries";
import {
  createSkillEntry,
  findCategory,
  isInCategory,
  moveToCategory,
  neighbourSkill,
  skillCategories,
  swapSkills,
} from "@/lib/skills";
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
      <Button type="button" variant="secondary" size="lg" onClick={add}>
        Add
      </Button>
    </div>
  );
}

interface CategoryNameProps {
  id: string;
  category: string;
  onRename: (name: string) => void;
  onRemove: () => void;
}

/** Renames on leaving the field: while typing, a name can pass through another category's. */
function CategoryName({ id, category, onRename, onRemove }: CategoryNameProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function rename() {
    const name = draft?.trim();

    if (name && name !== category) onRename(name);
    setDraft(null);
  }

  return (
    <div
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
        setShow={onRemove}
        removeName={`Remove category ${category}`}
      />
    </div>
  );
}

const Skill = () => {
  const {
    entries: skills,
    updateEntries: updateSkills,
    removeEntry: removeSkill,
  } = useEntries("skills", createSkillEntry);
  const showsCategory = useTemplateFields("skills")("category");
  // Categories added or emptied here. Only Skills are saved, so one without any lives here.
  const [opened, setOpened] = useState<string[]>([]);
  const [menu, setMenu] = useState<OpenSkillMenu | null>(null);
  // The React key of a renamed category's card, so that it keeps the focus.
  const [renamedKeys, setRenamedKeys] = useState<Record<string, string>>({});
  // Dropped rather than hidden, so that no later list brings it back.
  if (menu && menu.skills !== skills) setMenu(null);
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

  /** One move is one Action. An Undo focuses the Skill's name where it was. */
  function moveSkill(index: number, move: SkillMove) {
    const field = `skill-chip-${index}`;

    if ("step" in move) {
      const to = neighbourSkill(skills, index, move.step, showsCategory);

      const next = swapSkills(skills, index, to);

      updateSkills(() => next, { field });
      // The menu follows the Skill, so that several steps take one visit.
      setMenu({ index: to, focus: move.step < 0 ? "earlier" : "later", skills: next });
      return;
    }

    const from = skills[index].category.trim();
    const moved = moveToCategory(skills, index, move.category);

    // At once, so that the Skill is there to focus.
    flushSync(() => {
      // The card it leaves stays, even without a Skill.
      if (from) setOpened(current => [...current, from]);
      setMenu(null);
      updateSkills(() => moved.skills, {
        field,
        notice: { message: `Skill moved to ${move.category || "No category"}`, undoable: true },
      });
    });
    document.getElementById(`skill-chip-${moved.index}`)?.focus();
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

  const chipProps = {
    skills,
    onMove: moveSkill,
    categories: showsCategory ? [...categories, ""] : [],
    menu,
    setMenu,
  };

  return (
    <div className="fields-container">
      <h1>Skills</h1>

      {showsCategory ? (
        <div className="categories">
          {categories.map(category => (
            <div key={keys.get(category)} role="group" aria-label={category} className="category">
              <div className="category-fields">
                <CategoryName
                  id={`category-${category}`}
                  category={category}
                  onRename={name => renameCategory(category, name)}
                  onRemove={() => removeCategory(category)}
                />
                <AddField
                  id={skillField(category)}
                  label="Skill"
                  onAdd={label => addSkill(label, category)}
                />
              </div>
              <SkillChips
                {...chipProps}
                category={category}
                onRemove={index => removeFrom(category, index)}
              />
              {!skills.some(isInCategory(category)) && (
                <p className="note">Add a Skill to keep this category.</p>
              )}
            </div>
          ))}

          <div role="group" aria-label="No category" className="category">
            <div className="category-fields">
              <h2>No category</h2>
              <AddField id="skill" label="Skill" onAdd={label => addSkill(label, "")} />
            </div>
            <SkillChips {...chipProps} category="" onRemove={removeSkill} />
          </div>

          <AddField id="new-category" label="New category" onAdd={addCategory} />
        </div>
      ) : (
        <div>
          <AddField id="skill" label="Skill" onAdd={label => addSkill(label, "")} />
          <SkillChips {...chipProps} onRemove={removeSkill} />
        </div>
      )}
    </div>
  );
};

export default Skill;
