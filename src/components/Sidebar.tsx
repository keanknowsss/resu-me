import { useMenuOverflow } from "@/lib/menuOverflow";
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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface SidebarProps {
  form: number;
  setForm: React.Dispatch<React.SetStateAction<number>>;
}

const Sidebar = ({ form, setForm }: SidebarProps) => {
  const { listRef, moreRef, earlierRef, hidden, showBelow, showAbove } =
    useMenuOverflow();

  return (
    <div className="sidebar">
      <ul ref={listRef} className="sidebar-list" aria-label="Menu">
        <li className={form === 0 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(0)}>
            <FontAwesomeIcon icon={faUser} />
            <p>Personal Information</p>
          </button>
        </li>
        <li className={form === 1 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(1)}>
            <FontAwesomeIcon icon={faBriefcase} />
            <p>Work Experience</p>
          </button>
        </li>
        <li className={form === 2 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(2)}>
            <FontAwesomeIcon icon={faGraduationCap} />
            <p>Educational Background</p>
          </button>
        </li>
        <li className={form === 3 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(3)}>
            <FontAwesomeIcon icon={faHelmetSafety} />
            <p>Projects</p>
          </button>
        </li>
        <li className={form === 4 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(4)}>
            <FontAwesomeIcon icon={faHandFist} />
            <p>Strengths</p>
          </button>
        </li>
        <li className={form === 5 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(5)}>
            <FontAwesomeIcon icon={faCertificate} />
            <p>Certifications</p>
          </button>
        </li>
        <li className={form === 6 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(6)}>
            <FontAwesomeIcon icon={faScrewdriverWrench} />
            <p>Skills</p>
          </button>
        </li>
        <li className={form === 7 ? "active-sidebar" : ""}>
          <button onClick={() => setForm(7)}>
            <FontAwesomeIcon icon={faTrophy} />
            <p>Achievements</p>
          </button>
        </li>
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
