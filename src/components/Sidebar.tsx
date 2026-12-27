import { useMenuOverflow } from "@/lib/menuOverflow";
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

const MENU_ITEMS: Record<FormName, { label: string; icon: IconDefinition }> = {
  personalInfo: { label: "Personal Information", icon: faUser },
  workExperience: { label: "Work Experience", icon: faBriefcase },
  education: { label: "Educational Background", icon: faGraduationCap },
  projects: { label: "Projects", icon: faHelmetSafety },
  strengths: { label: "Strengths", icon: faHandFist },
  certifications: { label: "Certifications", icon: faCertificate },
  skills: { label: "Skills", icon: faScrewdriverWrench },
  achievements: { label: "Achievements", icon: faTrophy },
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
              <FontAwesomeIcon icon={MENU_ITEMS[section].icon} />
              <p>{MENU_ITEMS[section].label}</p>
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
