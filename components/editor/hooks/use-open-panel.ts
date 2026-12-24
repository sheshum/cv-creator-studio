import { useState } from "react";
import { addCvSection, removeCvSection } from "@/lib/actions";
import type { SectionType } from "@/lib/sections/catalog";
import { panelTitle, type Panel } from "../utils/panel-utils";
import type { ResumeDraft } from "./use-resume-draft";

/** Which panel is open, and the actions that change it. Leaving a panel saves it first. */
export function useOpenPanel(resumeId: string, { setDraft, setError, send, save }: ResumeDraft) {
  const [openPanel, setOpenPanel] = useState<Panel | null>("personal");

  /** Saves the open panel, if there is one. False means it could not be saved. */
  const saveOpenPanel = async () => !openPanel || save(openPanel);

  async function show(panel: Panel | null) {
    if (!(await saveOpenPanel())) return;
    setError("");
    setOpenPanel(panel);
  }

  async function addSection(type: SectionType) {
    if (!(await saveOpenPanel())) return;
    if (!(await send(() => addCvSection(resumeId, type)))) return;
    setDraft((current) => ({ ...current, sections: [...current.sections, { type, entries: [] }] }));
    setOpenPanel(type);
  }

  async function removeSection(type: SectionType) {
    if (!window.confirm(`Remove the ${panelTitle(type)} section and everything in it?`)) return;
    if (!(await send(() => removeCvSection(resumeId, type)))) return;
    setDraft((current) => ({ ...current, sections: current.sections.filter((section) => section.type !== type) }));
    setOpenPanel((current) => (current === type ? null : current));
  }

  return { openPanel, saveOpenPanel, show, addSection, removeSection };
}
