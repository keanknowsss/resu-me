import "@/assets/App.css";
import "@/assets/resume.css";
import FormSection from "@/components/FormSection";
import Resume from "@/components/Resume";
import Sidebar from "@/components/Sidebar";
import { ResumeContext, useResumeState } from "@/ResumeContext";

import { useState } from "react";
import { sampleResume } from "./constants/init";

function App() {
  const [form, setForm] = useState(0);
  const resumeState = useResumeState(sampleResume);

  return (
    <ResumeContext.Provider value={resumeState}>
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
