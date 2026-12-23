"use client";

import type { FieldMeta } from "@/lib/sections/catalog";
import { MAX_FIELD_LENGTH, type Entry } from "@/lib/sections/content";

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal dark:border-zinc-700 dark:bg-zinc-900";

export function Fields({
  fields,
  value,
  onChange,
}: {
  fields: FieldMeta[];
  value: Entry;
  onChange: (value: Entry) => void;
}) {
  return fields.map((f) => {
    const props = {
      value: value[f.id] ?? "",
      placeholder: f.placeholder,
      maxLength: MAX_FIELD_LENGTH,
      className: inputClass,
      onChange: (e: { target: { value: string } }) => onChange({ ...value, [f.id]: e.target.value }),
    };
    return (
      <label key={f.id} className="flex flex-col gap-1 text-sm font-medium">
        {f.label}
        {f.type === "textarea" ? <textarea rows={4} {...props} /> : <input type={f.type} {...props} />}
      </label>
    );
  });
}
