import "@/assets/App.css";
import ExportBar from "@/components/ExportBar";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
import SavedIndicator from "@/components/SavedIndicator";
import Sidebar from "@/components/Sidebar";
import { Toaster } from "@/components/ui/sonner";
import { loadResume, useAutosave } from "@/lib/autosave";
import { useUndoShortcut, useUndoToast } from "@/lib/undo";
import { ResumeContext, useResumeState } from "@/ResumeContext";

import { useEffect, useState } from "react";
import { sampleResume } from "./constants/init";

function App() {
  const [restored] = useState(loadResume);
  const resumeState = useResumeState(restored ?? sampleResume);
  const saved = useAutosave(resumeState.resume, restored !== null);
  const {
    form,
    setForm,
    commitEdit,
    undo,
    notice,
    undoneField,
    clearUndoneField,
  } = resumeState;

  useUndoToast(notice, undo);
  useUndoShortcut(undo);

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
      {/* Raised clear of the floating bar. */}
      <Toaster offset={{ bottom: "6rem" }} mobileOffset={{ bottom: "6rem" }} />
    </ResumeContext.Provider>
  );
}

export default App;
