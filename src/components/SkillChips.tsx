import { faChevronDown, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { isInCategory, neighbourSkill } from "@/lib/skills";
import type { Skills } from "@/types";

/** The open Skill menu, and the row that takes the focus as it opens. */
export type OpenSkillMenu = {
  index: number,
  focus?: "earlier" | "later",
  /** The Skills it was opened over. Any other list, as after a removal or an Undo, closes it. */
  skills: Skills,
};

export type SkillMove =
  | { step: -1 | 1 }
  | { category: string };

interface SkillChipsProps {
  skills: Skills;
  /** Undefined for every Skill, "" for those without a category. */
  category?: string;
  /** Takes the Skill's place among all Skills. */
  onRemove: (index: number) => void;
  onMove: (index: number, move: SkillMove) => void;
  /** Where a Skill can be moved to, "" being none. Empty without categories. */
  categories: string[];
  menu: OpenSkillMenu | null;
  setMenu: (menu: OpenSkillMenu | null) => void;
}

interface SkillMenuProps extends Pick<SkillChipsProps, "skills" | "categories" | "onMove" | "setMenu"> {
  index: number;
  /** The Skill's name, told apart from others of the same label. */
  name: string;
  focus?: OpenSkillMenu["focus"];
}

function SkillMenu({ skills, index, name, focus, categories, onMove, setMenu }: SkillMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { category } = skills[index];
  const trigger = () => document.getElementById(`skill-chip-${index}`);
  const items = () => [...ref.current!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const categorised = categories.length > 0;

  // Inside the Form, which would scroll sideways to show a menu past its edge.
  useLayoutEffect(() => {
    const menu = ref.current!;
    const form = menu.closest(".fields-container") ?? document.body;
    const past = menu.getBoundingClientRect().right - form.getBoundingClientRect().right + 8;

    if (past > 0) menu.style.left = `${-past}px`;
  }, []);

  useEffect(() => {
    const rows = items();

    (rows.find(row => row.dataset.move === focus) ?? rows.find(row => !row.ariaDisabled) ?? rows[0]).focus();

    function handlePointerDown(event: PointerEvent) {
      // The chip's own name closes the menu by its click.
      if (!ref.current?.parentElement?.contains(event.target as Node)) setMenu(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [focus, setMenu]);

  function handleKeyDown(event: KeyboardEvent) {
    const rows = items();
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    const to = {
      ArrowDown: (at + 1) % rows.length,
      ArrowUp: (at - 1 + rows.length) % rows.length,
      Home: 0,
      End: rows.length - 1,
    }[event.key];

    if (to !== undefined) {
      event.preventDefault();
      rows[to].focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      // Tab goes on from the Skill's name.
      if (event.key === "Escape") event.preventDefault();
      trigger()?.focus();
      setMenu(null);
    }
  }

  const item = (move: string, text: string, action: SkillMove, disabled = false) => (
    <button
      key={move}
      type="button"
      role="menuitem"
      tabIndex={-1}
      data-move={move}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onMove(index, action);
      }}
    >
      {text}
    </button>
  );

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={`Move ${name}`}
      className="skill-menu"
      onKeyDown={handleKeyDown}
      // WebKit does not focus a pressed button, and would drop the focus the menu holds.
      onMouseDown={event => event.preventDefault()}
    >
      {item("earlier", "Move earlier", { step: -1 }, neighbourSkill(skills, index, -1, categorised) === undefined)}
      {item("later", "Move later", { step: 1 }, neighbourSkill(skills, index, 1, categorised) === undefined)}
      {categorised && (
        <div role="group" aria-label="Move to">
          <p aria-hidden>Move to</p>
          {categories
            .filter(other => other !== category.trim())
            .map(other => item(`to:${other}`, other || "No category", { category: other }))}
        </div>
      )}
    </div>
  );
}

/** The label, with its place among its equals when another Skill has the same. */
function skillName(skills: Skills, index: number) {
  const same = skills.flatMap((skill, i) => (skill.label === skills[index].label ? [i] : []));
  const { label } = skills[index];

  return same.length > 1 ? `${label}, ${same.indexOf(index) + 1} of ${same.length}` : label;
}

function SkillChips({ skills, category, onRemove, onMove, categories, menu, setMenu }: SkillChipsProps) {
  const chips = skills.flatMap((skill, index) =>
    category === undefined || isInCategory(category)(skill)
      ? [{ label: skill.label, index }]
      : []
  );

  if (chips.length === 0) return null;

  return (
    <ul className="chips">
      {chips.map(({ label, index }) => {
        const open = menu?.index === index;
        const name = skillName(skills, index);

        return (
          <li key={index} className={open ? "chip chip-open" : "chip"}>
            <button
              id={`skill-chip-${index}`}
              type="button"
              className="chip-name"
              aria-label={`Move ${name}`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setMenu(open ? null : { index, skills })}
            >
              <span>{label}</span>
              <FontAwesomeIcon icon={faChevronDown} aria-hidden />
            </button>
            {open && (
              <SkillMenu
                skills={skills}
                index={index}
                name={name}
                focus={menu.focus}
                categories={categories}
                onMove={onMove}
                setMenu={setMenu}
              />
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${name}`}
              className="chip-remove"
              onClick={() => onRemove(index)}
            >
              <FontAwesomeIcon icon={faXmark} />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

export default SkillChips;
