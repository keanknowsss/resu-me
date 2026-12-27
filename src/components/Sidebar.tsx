import { useMenuOverflow } from "@/lib/menuOverflow";
import { SECTION_NAMES } from "@/lib/template";
import { useResumeContext } from "@/ResumeContext";
import type { FormName } from "@/types";
import {
  faBriefcase,
  faCertificate,
  faChevronDown,
  faChevronUp,
  faGraduationCap,
  faHandFist,
  faHelmetSafety,
  faLanguage,
  faScrewdriverWrench,
  faTrophy,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface SidebarProps {
  form: FormName;
  setForm: (form: FormName) => void;
}

const MENU_ICONS: Record<FormName, IconDefinition> = {
  personalInfo: faUser,
  workExperience: faBriefcase,
  education: faGraduationCap,
  projects: faHelmetSafety,
  strengths: faHandFist,
  certifications: faCertificate,
  skills: faScrewdriverWrench,
  languages: faLanguage,
  achievements: faTrophy,
};

const Sidebar = ({ form, setForm }: SidebarProps) => {
  const { template } = useResumeContext();
  const sections = Object.keys(template.sections) as FormName[];
  const { listRef, moreRef, earlierRef, hidden, showBelow, showAbove } =
    useMenuOverflow();

  return (
    <div className="sidebar">
      <ul ref={listRef} className="sidebar-list" aria-label="Menu">
        {sections.map(section => (
          <li key={section} className={form === section ? "active-sidebar" : ""}>
            <button onClick={() => setForm(section)}>
              <FontAwesomeIcon icon={MENU_ICONS[section]} />
              <p>{SECTION_NAMES[section]}</p>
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
  );
};

export default Sidebar;
