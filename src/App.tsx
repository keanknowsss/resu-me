import "@/assets/App.css";
import ExportBar from "@/components/ExportBar";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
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
        <Preview />
        <ExportBar />
      </main>
    </ResumeContext.Provider>
  );
}

export default App;
