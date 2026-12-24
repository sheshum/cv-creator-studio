"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addCvSection, removeCvSection, saveCvSection, savePersonalInfo, type SaveResult } from "@/lib/actions";
import { PERSONAL_INFO, SECTIONS, SECTION_TYPES, type SectionType } from "@/lib/sections/catalog";
import {
  cleanEntry,
  normalizeEntries,
  setEntries,
  setPersonal,
  type CvContent,
  type Entry,
} from "@/lib/sections/content";
import type { Template } from "@/lib/templates/types";
import { downloadPdf } from "./download-pdf";
import { Fields } from "./fields";
import { LivePreview } from "./live-preview";
import { SectionPanel } from "./section-panel";

type Panel = "personal" | SectionType;

const entriesOf = (content: CvContent, type: SectionType) =>
  content.sections.find((s) => s.type === type)?.entries ?? [];

/** A line about what a panel holds, for when it is closed. */
function summaryOf(panel: Panel, content: CvContent): string {
  if (panel === "personal") return content.personal.fullName || "Not filled in yet";
  const entries = normalizeEntries(SECTIONS[panel], entriesOf(content, panel));
  if (!entries.length) return "Nothing added yet";
  const [first] = SECTIONS[panel].fields;
  return entries.map((e) => e[first.id]).filter(Boolean).join(", ");
}

/** Whether a panel holds typing that has not been saved. */
function isDirty(panel: Panel, draft: CvContent, saved: CvContent): boolean {
  const view = (content: CvContent) =>
    JSON.stringify(
      panel === "personal"
        ? cleanEntry(PERSONAL_INFO, content.personal)
        : normalizeEntries(SECTIONS[panel], entriesOf(content, panel)),
    );
  return view(draft) !== view(saved);
}

export function ResumeEditor({ cvId, template, initial }: { cvId: string; template: Template; initial: CvContent }) {
  // `draft` is what is on screen and in the preview; `saved` is what the database has.
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [open, setOpen] = useState<Panel | null>("personal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const panels: Panel[] = ["personal", ...draft.sections.map((s) => s.type)];
  const unsaved = panels.some((p) => isDirty(p, draft, saved));
  const available = SECTION_TYPES.filter((t) => !draft.sections.some((s) => s.type === t));
  const hasName = Boolean(draft.personal.fullName?.trim());

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const setSectionDraft = (type: SectionType, entries: Entry[]) =>
    setDraft((d) => ({ ...d, sections: d.sections.map((s) => (s.type === type ? { type, entries } : s)) }));

  async function send(request: () => Promise<SaveResult>): Promise<CvContent | null> {
    setBusy(true);
    setError("");
    try {
      const result = await request();
      if (!result.ok) {
        setError(result.error);
        return null;
      }
      setSaved(result.content);
      return result.content;
    } catch {
      setError("Couldn't save. Check your connection and try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  /** Saves a panel if it has changes. False means it could not be saved. */
  async function save(panel: Panel): Promise<boolean> {
    if (!isDirty(panel, draft, saved)) return true;
    try {
      // Same checks as the server, so problems show without a round trip.
      if (panel === "personal") setPersonal(draft, draft.personal);
      else setEntries(draft, panel, entriesOf(draft, panel));
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
    return Boolean(
      await send(() =>
        panel === "personal"
          ? savePersonalInfo(cvId, draft.personal)
          : saveCvSection(cvId, panel, entriesOf(draft, panel)),
      ),
    );
  }

  /** Leaves the open panel, saving it first. */
  async function show(panel: Panel | null) {
    if (open && !(await save(open))) return;
    setError("");
    setOpen(panel);
  }

  async function add(type: SectionType) {
    if (open && !(await save(open))) return;
    if (!(await send(() => addCvSection(cvId, type)))) return;
    setDraft((d) => ({ ...d, sections: [...d.sections, { type, entries: [] }] }));
    setOpen(type);
  }

  async function remove(type: SectionType) {
    if (!window.confirm(`Remove the ${SECTIONS[type].title} section and everything in it?`)) return;
    if (!(await send(() => removeCvSection(cvId, type)))) return;
    setDraft((d) => ({ ...d, sections: d.sections.filter((s) => s.type !== type) }));
    setOpen((o) => (o === type ? null : o));
  }

  async function download() {
    setDownloadError("");
    // The PDF is made from what is saved, so save the open section first.
    if (open && !(await save(open))) return;
    setDownloading(true);
    try {
      await downloadPdf(cvId);
    } catch (e) {
      setDownloadError((e as Error).message);
    } finally {
      setDownloading(false);
    }
  }

  function panelBody(panel: Panel) {
    if (panel === "personal") {
      return (
        <Fields
          fields={PERSONAL_INFO.fields}
          value={draft.personal}
          onChange={(personal) => setDraft((d) => ({ ...d, personal }))}
        />
      );
    }
    const definition = SECTIONS[panel];
    const stored = entriesOf(draft, panel);
    const entries = stored.length ? stored : [{}];
    const update = (index: number, value: Entry) =>
      setSectionDraft(panel, entries.map((e, i) => (i === index ? value : e)));

    if (!definition.multiple) return <Fields fields={definition.fields} value={entries[0]} onChange={(v) => update(0, v)} />;

    return (
      <>
        {entries.map((entry, i) => (
          // Inputs are controlled, so keying by position is safe when one is removed.
          <fieldset key={i} className="flex flex-col gap-3 rounded-lg border border-border p-3">
            <legend className="px-1 text-xs font-medium text-muted">
              {definition.title} #{i + 1}
            </legend>
            <Fields fields={definition.fields} value={entry} onChange={(v) => update(i, v)} />
            {entries.length > 1 && (
              <button
                type="button"
                onClick={() => setSectionDraft(panel, entries.filter((_, j) => j !== i))}
                className="btn-danger self-end"
              >
                Remove entry
              </button>
            )}
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => setSectionDraft(panel, [...entries, {}])}
          className="btn-secondary self-start border-dashed"
        >
          + Add another
        </button>
      </>
    );
  }

  const status = busy ? "Saving…" : unsaved ? "Unsaved changes" : "All changes saved";

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Your CV</h1>
          <p className="text-sm text-muted">
            {template.name} template ·{" "}
            <Link href="/templates" className="underline hover:text-foreground">
              start over with another
            </Link>{" "}
            · <span role="status">{status}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setShowPreview(!showPreview)} className="btn-secondary lg:hidden">
            {showPreview ? "Show form" : "Show preview"}
          </button>
          <button type="button" onClick={download} disabled={busy || downloading || !hasName} className="btn-primary">
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </button>
        </div>
      </div>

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
              title={panel === "personal" ? PERSONAL_INFO.title : SECTIONS[panel].title}
              summary={summaryOf(panel, draft)}
              expanded={open === panel}
              dirty={isDirty(panel, draft, saved)}
              busy={busy}
              error={error}
              onToggle={() => show(open === panel ? null : panel)}
              onSave={() => void save(panel)}
              onRemove={panel === "personal" ? undefined : () => remove(panel)}
            >
              {open === panel && panelBody(panel)}
            </SectionPanel>
          ))}

          {!open && error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          {available.length > 0 && (
            <div className="rounded-xl border border-dashed border-border p-4">
              <p className="mb-3 text-sm font-semibold">Add a section</p>
              <div className="flex flex-wrap gap-2">
                {available.map((type) => (
                  <button key={type} type="button" onClick={() => add(type)} disabled={busy || !hasName} className="btn-secondary">
                    + {SECTIONS[type].title}
                  </button>
                ))}
              </div>
              {!hasName && <p className="mt-3 text-sm text-muted">Enter your full name first.</p>}
            </div>
          )}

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
