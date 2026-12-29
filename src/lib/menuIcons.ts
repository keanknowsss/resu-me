import {
  faBriefcase,
  faCertificate,
  faGraduationCap,
  faHandFist,
  faHelmetSafety,
  faLanguage,
  faScrewdriverWrench,
  faTrophy,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { FormName } from "@/types";

export const MENU_ICONS: Record<FormName, IconDefinition> = {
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
