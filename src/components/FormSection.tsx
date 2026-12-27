import type { ComponentType } from "react";
import type { FormName } from "@/types";
import Achievement from "./form_section/Achievement";
import Certification from "./form_section/Certification";
import Education from "./form_section/Education";
import Language from "./form_section/Language";
import PersonalInformation from "./form_section/PersonalInformation";
import Project from "./form_section/Project";
import Skill from "./form_section/Skill";
import Strength from "./form_section/Strength";
import WorkExperience from "./form_section/WorkExperience";

interface FormSectionProps {
  form: FormName;
}

const FORMS: Record<FormName, ComponentType> = {
  personalInfo: PersonalInformation,
  workExperience: WorkExperience,
  education: Education,
  projects: Project,
  strengths: Strength,
  certifications: Certification,
  skills: Skill,
  languages: Language,
  achievements: Achievement,
};

const FormSection = ({ form }: FormSectionProps) => {
  const Form = FORMS[form];

  return <Form />;
};

export default FormSection;
