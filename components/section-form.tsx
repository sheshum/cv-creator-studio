"use client";

import { useRef, useState } from "react";
import { saveSection } from "@/lib/actions";
import { GuardedLink, useUnsavedForm } from "@/components/unsaved-changes";
import type { FieldMeta, SectionEntry, SectionMeta } from "@/lib/templates/types";

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

function Field({ field, name, value }: { field: FieldMeta; name: string; value: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {field.label}
      {field.type === "textarea" ? (
        <textarea name={name} defaultValue={value} rows={4} className={inputClass} placeholder={field.placeholder} />
      ) : (
        <input
          name={name}
          type={field.type}
          defaultValue={value}
          required={field.required}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}
    </label>
  );
}

export function SectionForm({
  cvId,
  section,
  initial,
  backHref,
}: {
  backHref: string;
  cvId: string;
  section: SectionMeta;
  initial: SectionEntry | SectionEntry[] | undefined;
}) {
  const initialEntries = Array.isArray(initial) && initial.length > 0 ? initial : [{}];
  // Stable keys so removing an entry doesn't shuffle uncontrolled input values.
  const [entries, setEntries] = useState(() => initialEntries.map((e, i) => ({ key: i, value: e })));
  const [nextKey, setNextKey] = useState(initialEntries.length);
  const formRef = useRef<HTMLFormElement>(null);

  // Used by "Save and leave": validate first, then save without redirecting.
  async function saveDraft() {
    const form = formRef.current;
    if (!form || !form.reportValidity()) return false;
    const data = new FormData(form);
    data.set("intent", "save");
    try {
      await saveSection(data);
      return true;
    } catch {
      return false;
    }
  }
  const { markDirty, markClean } = useUnsavedForm(saveDraft);

  // Clear the flag while submitting and restore it if the save fails, so it never stays stale.
  async function submit(data: FormData) {
    markClean();
    try {
      await saveSection(data);
    } catch (error) {
      markDirty();
      throw error;
    }
  }

  return (
    <form ref={formRef} action={submit} onChange={markDirty} className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{section.title}</h1>
      <input type="hidden" name="cvId" value={cvId} />
      <input type="hidden" name="sectionId" value={section.id} />

      {section.repeatable ? (
        <>
          <input type="hidden" name="count" value={entries.length} />
          {entries.map((entry, i) => (
            <fieldset key={entry.key} className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <legend className="px-1 text-xs text-zinc-500">
                {section.title} #{i + 1}
              </legend>
              {section.fields.map((f) => (
                <Field key={f.id} field={f} name={`e.${i}.${f.id}`} value={entry.value[f.id] ?? ""} />
              ))}
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setEntries(entries.filter((e) => e.key !== entry.key));
                    markDirty();
                  }}
                  className="self-end text-sm text-red-600"
                >
                  Remove
                </button>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() => {
              setEntries([...entries, { key: nextKey, value: {} }]);
              setNextKey(nextKey + 1);
              markDirty();
            }}
            className="self-start text-sm font-medium underline"
          >
            + Add another
          </button>
        </>
      ) : (
        section.fields.map((f) => (
          <Field key={f.id} field={f} name={`f.${f.id}`} value={(initial as SectionEntry | undefined)?.[f.id] ?? ""} />
        ))
      )}

      <div className="flex items-center justify-between gap-2">
        <GuardedLink href={backHref} className="rounded-full border border-zinc-300 px-5 py-2 text-sm dark:border-zinc-700">
          Back
        </GuardedLink>
        {section.skippable && (
          <button name="intent" value="skip" formNoValidate className="cursor-pointer rounded-full border border-zinc-300 px-5 py-2 text-sm dark:border-zinc-700">
            Skip
          </button>
        )}
        <button name="intent" value="next" className="rounded-full bg-foreground px-5 py-2 text-sm text-background">
          Next
        </button>
      </div>
    </form>
  );
}
