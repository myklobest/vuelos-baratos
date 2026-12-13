"use client";

import { useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";

interface IataChipInputProps {
  id: string;
  label: string;
  helper?: string;
  values: string[];
  onChange: (next: string[]) => void;
  maxLength?: number;
  placeholder?: string;
  suggestions?: { code: string; label: string }[];
}

export function IataChipInput({
  id,
  label,
  helper,
  values,
  onChange,
  maxLength = 3,
  placeholder = "Ej. MAD",
  suggestions = [],
}: IataChipInputProps) {
  const [draft, setDraft] = useState("");
  const pattern = maxLength === 3 ? /^[A-Z]{3}$/ : /^[A-Z0-9]{2}$/;

  function addRaw(raw: string) {
    const tokens = raw
      .toUpperCase()
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (tokens.length === 0) return;
    const next = [...values];
    let added = false;
    for (const token of tokens) {
      if (pattern.test(token) && !next.includes(token)) {
        next.push(token);
        added = true;
      }
    }
    if (added) {
      onChange(next);
    }
    setDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addRaw(draft);
    } else if (e.key === "Backspace" && draft === "" && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  function removeCode(code: string) {
    onChange(values.filter((v) => v !== code));
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10">
        {values.map((code) => (
          <span
            key={code}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-white"
          >
            {code}
            <button
              type="button"
              onClick={() => removeCode(code)}
              aria-label={`Quitar ${code}`}
              className="rounded-sm text-slate-300 transition hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value.toUpperCase())}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) addRaw(draft);
          }}
          placeholder={values.length === 0 ? placeholder : "Añadir otro..."}
          maxLength={maxLength * 4}
          className="min-w-24 flex-1 bg-transparent px-1 py-0.5 font-mono text-sm text-slate-900 uppercase outline-none placeholder:font-sans placeholder:normal-case placeholder:text-slate-400"
        />
        {draft.trim().length >= maxLength && (
          <button
            type="button"
            onClick={() => addRaw(draft)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3 w-3" />
            Añadir
          </button>
        )}
      </div>

      {helper && <p className="text-xs text-slate-500">{helper}</p>}

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {suggestions.map((s) => {
            const active = values.includes(s.code);
            return (
              <button
                key={s.code}
                type="button"
                onClick={() =>
                  active ? removeCode(s.code) : onChange([...values, s.code])
                }
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                <span className="font-mono font-semibold">{s.code}</span>{" "}
                <span className="opacity-75">{s.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
