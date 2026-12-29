import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { classic } from "@/document/classic";
import { createPersonalInfo } from "@/lib/personalInfo";
import type { FormName, Resume, Template } from "@/types";

export type ResumeSectionUpdate<K extends keyof Resume> =
  | Resume[K]
  | ((current: Resume[K]) => Resume[K]);

/** What the toast says about an Action or a change of Template. */
export type Notice = {
  message: string;
  undoable: boolean;
  /** Stays while the user goes on editing, for a while longer than most. */
  lasting?: boolean;
};

/** Marks an update as a complete Action; without it the update is a keystroke. */
export type ActionSource = {
  /** The id of the field an Undo focuses, or null when there is none. */
  field: string | null;
  notice?: Notice;
  /** The Entry an Undo opens, when it isn't the one open now. */
  entry?: number | null;
};

export type UpdateResumeSection = <K extends keyof Resume>(
  section: K,
  update: ResumeSectionUpdate<K>,
  action?: ActionSource
) => void;

export type ResumeContextType = {
  resume: Resume;
  /** The Template in use: Classic until the user has chosen one. */
  template: Template;
  /** False on a first visit, when `template` is only the fallback. */
  templateChosen: boolean;
  /** Whether the Template picker is open in place of the Form and Preview. */
  picking: boolean;
  openPicker: () => void;
  /** Closes the picker. A different Template leaves nothing to undo. Call it
   * through `useChooseTemplate`, which also saves the choice. */
  chooseTemplate: (template: Template, notice?: Notice | null) => void;
  updateSection: UpdateResumeSection;
  clearResume: () => void;
  clearCount: number;
  /** The open Form. */
  form: FormName;
  setForm: (form: FormName) => void;
  /** The open Entry of each Section that folds them: the first until one is chosen, null for none. */
  openEntries: OpenEntries;
  setOpenEntry: (form: FormName, index: number | null) => void;
  /** Records the field edit in progress, if any, as an Action. */
  commitEdit: (field?: string) => void;
  undo: () => void;
  canUndo: boolean;
  /** The latest Action's, until a keystroke, an Undo or the picker makes it stale, or
   * the latest change of Template's, until an Undo, the picker or another notice. */
  notice: Notice | null;
  /** How many Undos there have been, whatever each took back. */
  undoCount: number;
  /** The id of the field to focus after an Undo, until it has been focused. */
  undoneField: string | null;
  clearUndoneField: () => void;
};

export const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

const MAX_UNDOABLE_ACTIONS = 5;

type OpenEntries = Partial<Record<FormName, number | null>>;

type Action = ActionSource & { resume: Resume; form: FormName };

type ResumeState = {
  resume: Resume;
  /** Null until the user has chosen one. */
  template: Template | null;
  picking: boolean;
  form: FormName;
  openEntries: OpenEntries;
  clearCount: number;
  /** The Resume before the field edit in progress. */
  edit: Resume | null;
  history: Action[];
  undoCount: number;
  undoneField: string | null;
  notice: Notice | null;
};

// The factories seed every key, so equal content serialises the same.
const hasChanged = (before: Resume, after: Resume) =>
  JSON.stringify(before) !== JSON.stringify(after);

const keepLasting = (notice: Notice | null) => (notice?.lasting ? notice : null);

function record(
  state: ResumeState,
  before: Resume,
  source: ActionSource
): ResumeState {
  if (!hasChanged(before, state.resume)) return state;

  const action = { entry: state.openEntries[state.form], ...source, resume: before, form: state.form };
  const { notice } = source;

  return {
    ...state,
    notice: notice ?? keepLasting(state.notice),
    history: [...state.history, action].slice(-MAX_UNDOABLE_ACTIONS),
  };
}

function commit(state: ResumeState, field: string | null = null): ResumeState {
  if (!state.edit) return state;

  return { ...record(state, state.edit, { field }), edit: null };
}

/** Opens in the Template picker when `initialTemplate` is null. */
export function useResumeState(
  initialResume: Resume,
  initialTemplate: Template | null
): ResumeContextType {
  const [state, setState] = useState<ResumeState>({
    resume: initialResume,
    template: initialTemplate,
    picking: initialTemplate === null,
    form: "personalInfo",
    openEntries: {},
    clearCount: 0,
    edit: null,
    history: [],
    undoCount: 0,
    undoneField: null,
    notice: null,
  });

  const updateSection = useCallback<UpdateResumeSection>(
    (section, update, action) => {
      setState(current => {
        const base = action ? commit(current) : current;
        const nextSection =
          typeof update === "function"
            ? (update as (value: Resume[typeof section]) => Resume[typeof section])(
                base.resume[section]
              )
            : update;
        const next = {
          ...base,
          resume: { ...base.resume, [section]: nextSection },
        };

        return action
          ? record(next, base.resume, action)
          : { ...next, edit: base.edit ?? base.resume, notice: keepLasting(base.notice) };
      });
    },
    []
  );

  const clearResume = useCallback(() => {
    setState(current => {
      const base = commit(current);
      const next = {
        ...base,
        resume: {
          personalInfo: createPersonalInfo(),
          workExperience: [],
          education: [],
          projects: [],
          strengths: [],
          certifications: [],
          skills: [],
          languages: [],
          achievements: [],
        },
        // Keys the open Form, so a Clear also drops the state the Form keeps itself.
        clearCount: base.clearCount + 1,
      };

      return record(next, base.resume, {
        field: null,
        notice: { message: "Resume cleared", undoable: true },
      });
    });
  }, []);

  const setForm = useCallback((form: FormName) => {
    setState(current => ({ ...current, form }));
  }, []);

  const setOpenEntry = useCallback((form: FormName, index: number | null) => {
    setState(current => ({ ...current, openEntries: { ...current.openEntries, [form]: index } }));
  }, []);

  const openPicker = useCallback(() => {
    setState(current => ({ ...current, picking: true, notice: null }));
  }, []);

  const chooseTemplate = useCallback((template: Template, notice: Notice | null = null) => {
    setState(current => ({
      ...current,
      ...(template !== current.template && { template, edit: null, history: [] }),
      form: current.form in template.sections ? current.form : "personalInfo",
      picking: false,
      notice,
    }));
  }, []);

  const commitEdit = useCallback((field?: string) => {
    setState(current => commit(current, field));
  }, []);

  const undo = useCallback(() => {
    setState(current => {
      // The picker hides the Resume, so nothing may change in it.
      if (current.picking) return current;

      const base = commit(current);
      const action = base.history.at(-1);

      if (!action) return base;

      return {
        ...base,
        resume: action.resume,
        form: action.form,
        openEntries: { ...base.openEntries, [action.form]: action.entry },
        history: base.history.slice(0, -1),
        undoCount: base.undoCount + 1,
        undoneField: action.field,
        notice: null,
      };
    });
  }, []);

  const clearUndoneField = useCallback(() => {
    setState(current => ({ ...current, undoneField: null }));
  }, []);

  const {
    resume,
    template,
    picking,
    form,
    openEntries,
    clearCount,
    edit,
    history,
    undoCount,
    undoneField,
    notice,
  } = state;
  // Counts the edit in progress: a disabled button would swallow the first click.
  const canUndo =
    history.length > 0 || (edit !== null && hasChanged(edit, resume));

  return useMemo(
    () => ({
      resume,
      template: template ?? classic,
      templateChosen: template !== null,
      picking,
      openPicker,
      chooseTemplate,
      updateSection,
      clearResume,
      clearCount,
      form,
      setForm,
      openEntries,
      setOpenEntry,
      commitEdit,
      undo,
      canUndo,
      notice,
      undoCount,
      undoneField,
      clearUndoneField,
    }),
    [
      resume,
      template,
      picking,
      openPicker,
      chooseTemplate,
      updateSection,
      clearResume,
      clearCount,
      form,
      setForm,
      openEntries,
      setOpenEntry,
      commitEdit,
      undo,
      canUndo,
      notice,
      undoCount,
      undoneField,
      clearUndoneField,
    ]
  );
}

export function useResumeContext() {
  const resume = useContext(ResumeContext);

  if (!resume)
    throw new Error("useResumeContext must be used within ResumeProvider");

  return resume;
}
