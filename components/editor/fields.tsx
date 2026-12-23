"use client";

import type { FieldMeta } from "@/lib/sections/catalog";
import { MAX_FIELD_LENGTH, type Entry } from "@/lib/sections/content";

export function Fields({
  fields,
  value,
  onChange,
}: {
  fields: FieldMeta[];
  value: Entry;
  onChange: (value: Entry) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((f) => {
        const props = {
          value: value[f.id] ?? "",
          placeholder: f.placeholder,
          maxLength: MAX_FIELD_LENGTH,
          className: "input",
          onChange: (e: { target: { value: string } }) => onChange({ ...value, [f.id]: e.target.value }),
        };
        const wide = f.type === "textarea" || fields.length === 1;
        return (
          <label key={f.id} className={`flex flex-col gap-1.5 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`}>
            {f.label}
            {f.type === "textarea" ? <textarea rows={4} {...props} /> : <input type={f.type} {...props} />}
          </label>
        );
      })}
    </div>
  );
}
