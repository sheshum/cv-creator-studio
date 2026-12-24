"use client";

import { useState } from "react";
import type { CvContent } from "@/lib/sections/content";
import type { Template } from "@/lib/templates/types";
import { AddSection } from "./add-section";
import { EditorHeader } from "./editor-header";
import { LivePreview } from "./live-preview";
import { PanelFields } from "./panel-fields";
import { isDirty, panelTitle, summaryOf, type Panel } from "./utils/panel-utils";
import { SectionPanel } from "./section-panel";
import { useOpenPanel } from "./hooks/use-open-panel";
import { usePdfDownload } from "./hooks/use-pdf-download";
import { useResumeDraft } from "./hooks/use-resume-draft";
import { useUnsavedWarning } from "./hooks/use-unsaved-warning";

function statusOf(busy: boolean, unsaved: boolean): string {
  if (busy) return "Saving…";
  return unsaved ? "Unsaved changes" : "All changes saved";
}

export function ResumeEditor({
  resumeId,
  template,
  initial,
}: {
  resumeId: string;
  template: Template;
  initial: CvContent;
}) {
  const resume = useResumeDraft(resumeId, initial);
  const { draft, saved, busy, error } = resume;
  const { openPanel, saveOpenPanel, show, addSection, removeSection } = useOpenPanel(resumeId, resume);
  const { downloading, downloadError, download } = usePdfDownload(resumeId, saveOpenPanel);
  const [showPreview, setShowPreview] = useState(false);

  const panels: Panel[] = ["personal", ...draft.sections.map((section) => section.type)];
  const unsaved = panels.some((panel) => isDirty(panel, draft, saved));
  const hasName = Boolean(draft.personal.fullName?.trim());
  useUnsavedWarning(unsaved);

  return (
    <>
      <EditorHeader
        templateName={template.name}
        status={statusOf(busy, unsaved)}
        showPreview={showPreview}
        downloading={downloading}
        canDownload={!busy && hasName}
        onTogglePreview={() => setShowPreview(!showPreview)}
        onDownload={download}
      />

      {downloadError && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {downloadError}
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className={`min-w-0 flex-col gap-3 lg:flex ${showPreview ? "hidden" : "flex"}`}>
          {panels.map((panel) => (
            <SectionPanel
              key={panel}
              title={panelTitle(panel)}
              summary={summaryOf(panel, draft)}
              expanded={openPanel === panel}
              dirty={isDirty(panel, draft, saved)}
              busy={busy}
              error={error}
              onToggle={() => show(openPanel === panel ? null : panel)}
              onSave={() => void resume.save(panel)}
              onRemove={panel === "personal" ? undefined : () => removeSection(panel)}
            >
              {openPanel === panel && <PanelFields panel={panel} content={draft} onChange={resume.setDraft} />}
            </SectionPanel>
          ))}

          {!openPanel && error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <AddSection content={draft} busy={busy} hasName={hasName} onAdd={addSection} />

          <p className="text-sm text-muted">Bookmark this page&apos;s link to come back to your CV.</p>
        </div>

        <div
          className={`min-w-0 rounded-xl bg-canvas p-3 sm:p-5 lg:sticky lg:top-4 lg:block lg:max-h-[calc(100vh-2rem)] lg:overflow-auto ${showPreview ? "block" : "hidden"}`}
        >
          <LivePreview template={template} content={draft} />
        </div>
      </div>
    </>
  );
}
