import "@/assets/App.css";
import ExportBar from "@/components/ExportBar";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
import SavedIndicator from "@/components/SavedIndicator";
import Sidebar from "@/components/Sidebar";
import { loadResume, useAutosave } from "@/lib/autosave";
import { ResumeContext, useResumeState } from "@/ResumeContext";

import { useEffect, useState } from "react";
import { sampleResume } from "./constants/init";

function App() {
  const [restored] = useState(loadResume);
  const resumeState = useResumeState(restored ?? sampleResume);
  const saved = useAutosave(resumeState.resume, restored !== null);
  const { form, setForm, commitEdit, undoneField, clearUndoneField } =
    resumeState;

  useEffect(() => {
    if (!undoneField) return;

    document.getElementById(undoneField)?.focus();
    clearUndoneField();
  }, [undoneField, clearUndoneField]);

  return (
    <ResumeContext.Provider value={resumeState}>
      {/* React's blur bubbles, so this sees every field being left. */}
      <section
        className="config-section"
        onBlur={event => {
          // Switching window or tab also blurs, but keeps the field active.
          if (document.activeElement !== event.target) commitEdit(event.target.id);
        }}
      >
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
