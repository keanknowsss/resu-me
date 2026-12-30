import "@/assets/App.css";
import ChangeTemplateButton from "@/components/ChangeTemplateButton";
import ClearButton from "@/components/ClearButton";
import ExportButton from "@/components/ExportButton";
import ExportFailed from "@/components/ExportFailed";
import FormSection from "@/components/FormSection";
import Preview from "@/components/Preview";
import SavedIndicator from "@/components/SavedIndicator";
import Sidebar from "@/components/Sidebar";
import TemplatePicker from "@/components/TemplatePicker";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import ViewSwitch from "@/components/ViewSwitch";
import type { View } from "@/components/ViewSwitch";
import ZoomControls from "@/components/ZoomControls";
import { classic } from "@/document/classic";
import { loadResume, useAutosave } from "@/lib/autosave";
import { useExport } from "@/lib/export";
import { useLayout } from "@/lib/layout";
import { MENU_ICONS } from "@/lib/menuIcons";
import { loadTemplate, SECTION_NAMES } from "@/lib/template";
import { useUndoShortcut, useUndoToast } from "@/lib/undo";
import { ResumeContext, useResumeState } from "@/ResumeContext";
import type { FormName } from "@/types";

import { faBars, faRotateLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useCallback, useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { sampleResume } from "./constants/init";

// Clear of every button: over the lower left of the Preview, above its strip, or above the
// bottom bar.
const ABOVE_STRIP = "calc(var(--strip-height) + 24px)";
const TOAST_OFFSETS = {
  wide: { bottom: ABOVE_STRIP, left: "calc(var(--menu-width) + var(--form-width) + 24px)" },
  tablet: { bottom: ABOVE_STRIP, left: "calc(var(--menu-width) + 24px)" },
  phone: { bottom: "calc(var(--foot-height) + 12px)", left: 12, right: 12 },
};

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
    canUndo,
    notice,
    undoCount,
    undoneField,
    clearUndoneField,
  } = resumeState;
  const layout = useLayout();
  const phone = layout === "phone";
  // Where the Form and Preview take turns, and where the Menu is a list to open.
  const [view, setView] = useState<View>("edit");
  const [menuOpen, setMenuOpen] = useState(false);
  const showsMenuList = phone && menuOpen;
  // Here, so that it outlasts a change of layout. Not saved.
  const [zoom, setZoom] = useState(100);
  // Here, so that it outlasts a button that a change of layout moves.
  const { error: exportError, ...exporter } = useExport(resumeState.resume, resumeState.template);
  // On a phone the message is above the bottom bar, and the toasts above it.
  const [failedHeight, setFailedHeight] = useState(0);
  const measureFailed = useCallback((element: HTMLElement | null) => {
    if (!element || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => setFailedHeight(element.offsetHeight));
    observer.observe(element);

    return () => {
      observer.disconnect();
      setFailedHeight(0);
    };
  }, []);
  const toastOffset =
    phone && failedHeight
      ? { ...TOAST_OFFSETS.phone, bottom: `calc(var(--foot-height) + ${failedHeight + 12}px)` }
      : TOAST_OFFSETS[layout];

  useUndoToast(notice, undo);
  useUndoShortcut(undo);

  // What an Undo takes back must be in sight, and its field there to take the focus.
  const [seenUndos, setSeenUndos] = useState(undoCount);

  if (seenUndos !== undoCount) {
    setSeenUndos(undoCount);
    setView("edit");
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!undoneField) return;

    document.getElementById(undoneField)?.focus();
    clearUndoneField();
  }, [undoneField, clearUndoneField]);

  function chooseForm(next: FormName) {
    // At once, so that what takes the focus is there.
    flushSync(() => {
      setForm(next);
      setView("edit");
      setMenuOpen(false);
    });
    if (phone) document.getElementById("menu-button")?.focus();
  }

  function closeMenu() {
    flushSync(() => setMenuOpen(false));
    document.getElementById("menu-button")?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent) {
    // A dialog over the list takes its own Escape first.
    if (event.key === "Escape" && !event.defaultPrevented) closeMenu();
  }

  const menuFoot = (
    <div className="sidebar-foot">
      <ChangeTemplateButton />
      <ClearButton />
    </div>
  );

  return (
    <ResumeContext.Provider value={resumeState}>
      {picking ? <TemplatePicker /> : null}
      {/* The picker hides the Form and Preview but keeps them mounted, so a
          Form keeps what only it knows, such as a half-typed Skill. */}
      <div
        className="app"
        data-view={view}
        data-menu={showsMenuList || undefined}
        hidden={picking}
      >
        <header className="top-bar" role="toolbar" aria-label="Resume actions">
          <p className="app-name">RESU.ME</p>
          <div className="bar-form">
            <Button variant="bar" onClick={undo} disabled={!canUndo}>
              <FontAwesomeIcon icon={faRotateLeft} aria-hidden />
              Undo
            </Button>
            {layout === "wide" && <ClearButton />}
            <SavedIndicator saved={saved} />
          </div>
          {layout === "tablet" && <ViewSwitch view={view} onChange={setView} />}
          {!phone && (
            <div className="bar-preview">
              {layout === "wide" && <ChangeTemplateButton />}
              <ExportButton {...exporter} />
            </div>
          )}
        </header>
        {exportError && <ExportFailed error={exportError} ref={measureFailed} />}
        {/* React's blur bubbles, so this sees every field being left. */}
        <section
          className="config-section"
          onBlur={event => {
            // Switching window or tab also blurs, but keeps the field active.
            if (document.activeElement !== event.target) commitEdit(event.target.id);
          }}
        >
          {/* Stays while the Preview has its turn, so the Form keeps its height. */}
          {phone && (
            <div className="section-bar">
              <FontAwesomeIcon icon={MENU_ICONS[form]} aria-hidden />
              {/* The Form's heading says it to a screen reader. */}
              <p aria-hidden>{SECTION_NAMES[form]}</p>
              <Button id="menu-button" variant="secondary" onClick={() => setMenuOpen(true)}>
                <FontAwesomeIcon icon={faBars} aria-hidden />
                Menu
              </Button>
            </div>
          )}
          {!phone && <Sidebar form={form} setForm={chooseForm} foot={layout === "tablet" && menuFoot} />}
          {showsMenuList && (
            <Sidebar
              form={form}
              setForm={chooseForm}
              autoFocus
              onKeyDown={handleMenuKeyDown}
              head={
                <div className="sidebar-head">
                  <h2>Menu</h2>
                  <Button variant="bar" onClick={closeMenu}>
                    <FontAwesomeIcon icon={faXmark} aria-hidden />
                    Close
                  </Button>
                </div>
              }
              foot={menuFoot}
            />
          )}
          <FormSection key={resumeState.clearCount} form={form} />
        </section>
        <main>
          {phone && view === "preview" && (
            <div className="section-bar">
              <ZoomControls zoom={zoom} onChange={setZoom} />
              <ChangeTemplateButton variant="secondary" />
            </div>
          )}
          {/* Focusable, as Safari doesn't give a scroller the keyboard by itself. */}
          <div className="preview-scroll" role="region" aria-label="Preview Pages" tabIndex={0}>
            <Preview fitWidth={phone} zoom={zoom} />
          </div>
          {!phone && (
            <div className="zoom-strip">
              <ZoomControls zoom={zoom} onChange={setZoom} />
            </div>
          )}
        </main>
        {phone && (
          <footer className="bottom-bar">
            <ViewSwitch view={view} onChange={setView} />
            <ExportButton {...exporter} />
          </footer>
        )}
      </div>
      <Toaster
        position="bottom-left"
        offset={toastOffset}
        mobileOffset={toastOffset}
      />
    </ResumeContext.Provider>
  );
}

export default App;
