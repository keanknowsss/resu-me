import { useMenuOverflow } from "@/lib/menuOverflow";
import { SECTION_NAMES } from "@/lib/template";
import { MENU_ICONS } from "@/lib/menuIcons";
import { useResumeContext } from "@/ResumeContext";
import type { FormName } from "@/types";
import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { KeyboardEventHandler, ReactNode } from "react";

interface SidebarProps {
  form: FormName;
  setForm: (form: FormName) => void;
  /** Above and below the list. */
  head?: ReactNode;
  foot?: ReactNode;
  /** As a list that has just opened, starts on the open Section. */
  autoFocus?: boolean;
  onKeyDown?: KeyboardEventHandler;
}

const Sidebar = ({ form, setForm, head, foot, autoFocus, onKeyDown }: SidebarProps) => {
  const { template } = useResumeContext();
  const sections = Object.keys(template.sections) as FormName[];
  const { listRef, moreRef, earlierRef, hidden, showBelow, showAbove } =
    useMenuOverflow();

  return (
    <nav className="sidebar" aria-label="Menu" onKeyDown={onKeyDown}>
      {head}
      <div className="sidebar-scroll">
        <ul ref={listRef} className="sidebar-list" aria-label="Menu">
          {sections.map(section => (
            <li key={section}>
              <button
                type="button"
                aria-current={form === section ? "page" : undefined}
                autoFocus={autoFocus && form === section}
                onClick={() => setForm(section)}
              >
                <FontAwesomeIcon icon={MENU_ICONS[section]} aria-hidden />
                <span>{SECTION_NAMES[section]}</span>
              </button>
            </li>
          ))}
        </ul>
        {hidden.above ? (
          <div className="menu-edge menu-edge-top">
            <button
              ref={earlierRef}
              type="button"
              className="menu-arrow menu-arrow-up"
              aria-label="Scroll up for earlier sections"
              onClick={showAbove}
            >
              <FontAwesomeIcon icon={faChevronUp} />
            </button>
          </div>
        ) : null}
        {hidden.below ? (
          <div className="menu-edge menu-edge-bottom">
            <button
              ref={moreRef}
              type="button"
              className="menu-arrow menu-arrow-more"
              aria-label="Scroll down for more sections"
              onClick={showBelow}
            >
              <span>More</span>
              <FontAwesomeIcon icon={faChevronDown} />
            </button>
          </div>
        ) : null}
      </div>
      {foot}
    </nav>
  );
};

export default Sidebar;
