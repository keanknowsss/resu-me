import "@/assets/App.css";
import ExportBar from "@/components/ExportBar";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
import SavedIndicator from "@/components/SavedIndicator";
import Sidebar from "@/components/Sidebar";
import { loadResume, useAutosave } from "@/lib/autosave";
import { ResumeContext, useResumeState } from "@/ResumeContext";

import { useState } from "react";
import { sampleResume } from "./constants/init";

function App() {
  const [form, setForm] = useState(0);
  const [restored] = useState(loadResume);
  const resumeState = useResumeState(restored ?? sampleResume);
  const saved = useAutosave(resumeState.resume, restored !== null);

  return (
    <ResumeContext.Provider value={resumeState}>
      <section className="config-section">
        <Sidebar form={form} setForm={setForm} />
        <FormSection key={resumeState.clearCount} form={form} />
      </section>
      <main>
        <Preview />
        <SavedIndicator saved={saved} />
        <ExportBar />
      </main>
    </ResumeContext.Provider>
  );
}

export default App;
