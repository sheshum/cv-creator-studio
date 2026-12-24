"use client";

import { PERSONAL_INFO, SECTIONS, type SectionDefinition } from "@/lib/sections/catalog";
import type { CvContent, Entry } from "@/lib/sections/content";
import { Fields } from "./fields";
import { entriesOf, type Panel } from "./utils/panel-utils";

/** The form fields of one panel. */
export function PanelFields({
  panel,
  content,
  onChange,
}: {
  panel: Panel;
  content: CvContent;
  onChange: (change: (content: CvContent) => CvContent) => void;
}) {
  if (panel === "personal") {
    return (
      <Fields
        fields={PERSONAL_INFO.fields}
        value={content.personal}
        onChange={(personal) => onChange((current) => ({ ...current, personal }))}
      />
    );
  }

  const definition = SECTIONS[panel];
  const stored = entriesOf(content, panel);
  const entries = stored.length ? stored : [{}];
  const setEntries = (updated: Entry[]) =>
    onChange((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.type === panel ? { type: panel, entries: updated } : section,
      ),
    }));

  if (!definition.multiple) {
    return <Fields fields={definition.fields} value={entries[0]} onChange={(entry) => setEntries([entry, ...entries.slice(1)])} />;
  }
  return <EntryList definition={definition} entries={entries} onChange={setEntries} />;
}

/** The entries of a section that can hold several, such as jobs. */
function EntryList({
  definition,
  entries,
  onChange,
}: {
  definition: SectionDefinition;
  entries: Entry[];
  onChange: (entries: Entry[]) => void;
}) {
  return (
    <>
      {entries.map((entry, index) => (
        // Inputs are controlled, so keying by position is safe when one is removed.
        <fieldset key={index} className="flex flex-col gap-3 rounded-lg border border-border p-3">
          <legend className="px-1 text-xs font-medium text-muted">
            {definition.title} #{index + 1}
          </legend>
          <Fields
            fields={definition.fields}
            value={entry}
            onChange={(updated) => onChange(entries.map((other, position) => (position === index ? updated : other)))}
          />
          {entries.length > 1 && (
            <button
              type="button"
              onClick={() => onChange(entries.filter((_, position) => position !== index))}
              className="btn-danger self-end"
            >
              Remove entry
            </button>
          )}
        </fieldset>
      ))}
      <button
        type="button"
        onClick={() => onChange([...entries, {}])}
        className="btn-secondary self-start border-dashed"
      >
        + Add another
      </button>
    </>
  );
}
