import "@/assets/App.css";
import "@/assets/resume.css";
import FormSection from "@/components/FormSection";
import Resume from "@/components/Resume";
import Sidebar from "@/components/Sidebar";
import { ResumeContext } from "@/ResumeContext";

import { useState } from "react";
import type { PersonalInfo, WorkExperiences } from "./types";

import {
  personalInfo as initPersonalInfo,
  workExperience as initWorkExperience,
} from "./constants/init";

function App() {
  const [form, setForm] = useState(0);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({ ...initPersonalInfo });
  const [workExperience, setWorkExperience] = useState<WorkExperiences>(initWorkExperience);

  return (
    <ResumeContext.Provider
      value={{
        personalInfo,
        setPersonalInfo,
		workExperience,
		setWorkExperience
      }}
    >
      <section className="config-section">
        <Sidebar form={form} setForm={setForm} />
        <FormSection form={form} />
      </section>
      <main>
        <Resume />
      </main>
    </ResumeContext.Provider>
  );
}

export default App;
