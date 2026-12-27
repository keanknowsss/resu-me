import "@/assets/App.css";
import ChangeTemplateButton from "@/components/ChangeTemplateButton";
import ExportBar from "@/components/ExportBar";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
import SavedIndicator from "@/components/SavedIndicator";
import Sidebar from "@/components/Sidebar";
import TemplatePicker from "@/components/TemplatePicker";
import { Toaster } from "@/components/ui/sonner";
import { classic } from "@/document/classic";
import { loadResume, useAutosave } from "@/lib/autosave";
import { loadTemplate } from "@/lib/template";
import { useUndoShortcut, useUndoToast } from "@/lib/undo";
import { ResumeContext, useResumeState } from "@/ResumeContext";

import { useEffect, useState } from "react";
import { sampleResume } from "./constants/init";

function App() {
  const [restored] = useState(loadResume);
  // A Resume saved before there was a choice is a Classic one.
  const [savedTemplate] = useState(() => loadTemplate() ?? (restored && classic));
  const resumeState = useResumeState(restored ?? sampleResume, savedTemplate);
  const saved = useAutosave(resumeState.resume, restored !== null);
  const {
    picking,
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
      {picking ? <TemplatePicker /> : null}
      {/* The picker hides the Form and Preview but keeps them mounted, so a
          Form keeps what only it knows, such as a half-typed Skill. */}
      {/* React's blur bubbles, so this sees every field being left. */}
      <section
        className="config-section"
        hidden={picking}
        onBlur={event => {
          // Switching window or tab also blurs, but keeps the field active.
          if (document.activeElement !== event.target) commitEdit(event.target.id);
        }}
      >
        <Sidebar form={form} setForm={setForm} />
        <FormSection key={resumeState.clearCount} form={form} />
      </section>
      <main hidden={picking}>
        <ChangeTemplateButton />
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
