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
import { primaryButton, secondaryButton } from "./buttons";
import { downloadPdf } from "./download-pdf";
import { Fields } from "./fields";
import { LivePreview } from "./live-preview";
import { SectionPanel } from "./section-panel";

type Panel = "personal" | SectionType;

const entriesOf = (content: CvContent, type: SectionType) =>
  content.sections.find((s) => s.type === type)?.entries ?? [];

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

export function CvEditor({ cvId, template, initial }: { cvId: string; template: Template; initial: CvContent }) {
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
          <fieldset key={i} className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
            <legend className="px-1 text-xs text-zinc-500">
              {definition.title} #{i + 1}
            </legend>
            <Fields fields={definition.fields} value={entry} onChange={(v) => update(i, v)} />
            {entries.length > 1 && (
              <button
                type="button"
                onClick={() => setSectionDraft(panel, entries.filter((_, j) => j !== i))}
                className="self-end text-sm text-red-600"
              >
                Remove entry
              </button>
            )}
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => setSectionDraft(panel, [...entries, {}])}
          className="self-start text-sm font-medium underline"
        >
          + Add another
        </button>
      </>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/templates" className="text-sm underline">
          Templates
        </Link>
        <div className="flex gap-2">
          <button type="button" onClick={() => setShowPreview(!showPreview)} className={`${secondaryButton} lg:hidden`}>
            {showPreview ? "Show form" : "Show preview"}
          </button>
          <button type="button" onClick={download} disabled={busy || downloading || !hasName} className={primaryButton}>
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </button>
        </div>
      </div>

      {downloadError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {downloadError}
        </p>
      )}
      <p className="mb-4 text-sm text-zinc-500">Bookmark this page&apos;s link to come back to your CV.</p>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
        <div className={`min-w-0 flex-col gap-4 lg:flex ${showPreview ? "hidden" : "flex"}`}>
          {panels.map((panel) => (
            <SectionPanel
              key={panel}
              title={panel === "personal" ? PERSONAL_INFO.title : SECTIONS[panel].title}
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
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {available.length > 0 && (
            <div className="rounded-lg border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
              <p className="mb-3 text-sm font-medium">Add a section</p>
              <div className="flex flex-wrap gap-2">
                {available.map((type) => (
                  <button key={type} type="button" onClick={() => add(type)} disabled={busy || !hasName} className={secondaryButton}>
                    + {SECTIONS[type].title}
                  </button>
                ))}
              </div>
              {!hasName && <p className="mt-3 text-sm text-zinc-500">Enter your full name first.</p>}
            </div>
          )}
        </div>

        <div className={`min-w-0 lg:sticky lg:top-6 lg:block lg:max-h-[calc(100vh-3rem)] lg:overflow-auto ${showPreview ? "block" : "hidden"}`}>
          <LivePreview template={template} content={draft} />
        </div>
      </div>
    </>
  );
}
