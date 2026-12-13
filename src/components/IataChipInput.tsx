"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  AlertTriangle,
  Check,
  MapPin,
  Plane,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  AIRPORT_BY_IATA,
  getAirport,
  normalizeAirportText,
  searchAirports,
  type Airport,
} from "@/data/airports";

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

type DropdownOption =
  | { kind: "airport"; airport: Airport }
  | { kind: "custom"; code: string };

function shouldShowAirportSubtext(airport: Airport): boolean {
  const cityN = normalizeAirportText(airport.city);
  const apN = normalizeAirportText(airport.airport);
  return apN !== cityN;
}

export function IataChipInput({
  id,
  label,
  helper,
  values,
  onChange,
  maxLength = 3,
  placeholder,
  suggestions = [],
}: IataChipInputProps) {
  const isAirportMode = maxLength === 3;
  const resolvedPlaceholder =
    placeholder ??
    (isAirportMode ? "Ciudad, país o IATA (ej. Asturias, MAD)" : "Ej. IB");

  const [draft, setDraft] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const pattern = isAirportMode ? /^[A-Z]{3}$/ : /^[A-Z0-9]{2}$/;
  const trimmed = draft.trim();
  const upperTrimmed = trimmed.toUpperCase();

  const searchResult = useMemo(() => {
    if (!isAirportMode || trimmed.length < 1) return null;
    return searchAirports(trimmed);
  }, [isAirportMode, trimmed]);

  const isCustomCandidate =
    isAirportMode &&
    /^[A-Z]{3}$/.test(upperTrimmed) &&
    !AIRPORT_BY_IATA.has(upperTrimmed);

  const options = useMemo<DropdownOption[]>(() => {
    if (!isAirportMode || trimmed.length < 1) return [];
    const list: DropdownOption[] = (searchResult?.items ?? []).map(
      (airport) => ({
        kind: "airport",
        airport,
      })
    );
    if (isCustomCandidate) {
      list.push({ kind: "custom", code: upperTrimmed });
    }
    return list;
  }, [isAirportMode, trimmed, searchResult, isCustomCandidate, upperTrimmed]);

  // Reset highlighted item when search results change
  useEffect(() => {
    setActiveIndex(0);
  }, [trimmed]);

  // Keep keyboard-selected item visible in scrollable dropdown
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  // Close dropdown on outside click/touch
  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [isOpen]);

  function addCodes(codesToAdd: string[]) {
    const next = [...values];
    let changed = false;
    for (const raw of codesToAdd) {
      const code = raw.trim().toUpperCase();
      if (pattern.test(code) && !next.includes(code)) {
        next.push(code);
        changed = true;
      }
    }
    if (changed) {
      onChange(next);
    }
  }

  function selectCode(code: string) {
    const upper = code.trim().toUpperCase();
    if (!pattern.test(upper)) return;
    if (values.includes(upper)) {
      removeCode(upper);
    } else {
      onChange([...values, upper]);
    }
    setDraft("");
    setIsOpen(false);
    inputRef.current?.focus();
  }

  function addRaw(raw: string) {
    const tokens = raw
      .toUpperCase()
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (tokens.length === 0) return;
    const validTokens = tokens.filter((t) => pattern.test(t));
    if (validTokens.length > 0) {
      addCodes(validTokens);
      setDraft("");
      setIsOpen(false);
    }
  }

  function removeCode(code: string) {
    onChange(values.filter((v) => v !== code));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!isAirportMode) {
      if (e.key === "Enter" || e.key === "," || e.key === " ") {
        e.preventDefault();
        addRaw(draft);
      } else if (e.key === "Backspace" && draft === "" && values.length > 0) {
        onChange(values.slice(0, -1));
      }
      return;
    }

    // Airport autocomplete keyboard navigation
    if (e.key === "ArrowDown") {
      if (!isOpen && trimmed.length >= 1) {
        setIsOpen(true);
        setActiveIndex(0);
      } else if (options.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      if (isOpen && options.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      // Multiple comma/space-separated IATA codes pasted (e.g. "MAD, OVD")
      const pastedCodes = trimmed
        .toUpperCase()
        .split(/[\s,;]+/)
        .filter(Boolean);
      if (
        pastedCodes.length > 1 &&
        pastedCodes.every((t) => /^[A-Z]{3}$/.test(t))
      ) {
        addCodes(pastedCodes);
        setDraft("");
        setIsOpen(false);
        return;
      }

      if (isOpen && options.length > 0) {
        const chosen = options[activeIndex] ?? options[0];
        if (chosen.kind === "airport") {
          selectCode(chosen.airport.iata);
        } else {
          selectCode(chosen.code);
        }
        return;
      }

      if (/^[A-Z]{3}$/.test(upperTrimmed)) {
        selectCode(upperTrimmed);
      }
      return;
    }

    if (e.key === "," && /^[A-Z]{3}$/.test(upperTrimmed)) {
      e.preventDefault();
      selectCode(upperTrimmed);
      return;
    }

    if (e.key === "Backspace" && draft === "" && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  const showDropdown = isAirportMode && isOpen && trimmed.length >= 1;
  const customSelectedCodes = isAirportMode
    ? values.filter((c) => !AIRPORT_BY_IATA.has(c))
    : [];

  const matchedCountry = searchResult?.matchedCountry ?? null;
  const countryMajorCodes = searchResult?.countryMajorCodes ?? [];
  const missingCountryMajors = countryMajorCodes.filter(
    (c) => !values.includes(c)
  );

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div
        onClick={() => inputRef.current?.focus()}
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10"
      >
        {values.map((code) => {
          const airport = isAirportMode ? getAirport(code) : undefined;
          const isCustom = isAirportMode && !airport;

          return (
            <span
              key={code}
              title={
                airport
                  ? `${airport.iata} — ${airport.city} (${airport.airport}, ${airport.country})`
                  : isCustom
                    ? `${code} — Código personalizado (verifica que el IATA sea correcto)`
                    : code
              }
              className={`inline-flex max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                isCustom
                  ? "border border-amber-300 bg-amber-50 text-amber-900"
                  : "bg-slate-900 text-white"
              }`}
            >
              {isCustom && (
                <AlertTriangle className="h-3 w-3 shrink-0 text-amber-700" />
              )}
              <span className="font-mono tracking-wider">{code}</span>
              {airport && (
                <span className="max-w-[9.5rem] truncate font-sans text-[11px] font-normal opacity-80">
                  {airport.city}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeCode(code);
                }}
                aria-label={
                  airport
                    ? `Quitar ${code} (${airport.city})`
                    : `Quitar ${code}`
                }
                className={`ml-0.5 rounded-sm transition ${
                  isCustom
                    ? "text-amber-700 hover:text-amber-900"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          );
        })}

        <div className="flex min-w-32 flex-1 items-center gap-1.5">
          {isAirportMode && values.length === 0 && !draft && (
            <Search className="ml-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          <input
            ref={inputRef}
            id={id}
            type="text"
            role={isAirportMode ? "combobox" : undefined}
            aria-autocomplete={isAirportMode ? "list" : undefined}
            aria-expanded={isAirportMode ? showDropdown : undefined}
            aria-controls={isAirportMode ? listboxId : undefined}
            aria-activedescendant={
              showDropdown && options[activeIndex]
                ? `${listboxId}-opt-${activeIndex}`
                : undefined
            }
            autoComplete="off"
            spellCheck={false}
            value={draft}
            onFocus={() => {
              if (isAirportMode && trimmed.length >= 1) {
                setIsOpen(true);
              }
            }}
            onChange={(e) => {
              const val = isAirportMode
                ? e.target.value
                : e.target.value.toUpperCase();
              setDraft(val);
              if (isAirportMode) {
                setIsOpen(val.trim().length >= 1);
              }
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (!isAirportMode && draft.trim()) {
                addRaw(draft);
              }
            }}
            placeholder={
              values.length === 0
                ? resolvedPlaceholder
                : isAirportMode
                  ? "Buscar otra ciudad, país o IATA..."
                  : "Añadir otro..."
            }
            maxLength={isAirportMode ? 60 : maxLength * 4}
            className={`w-full bg-transparent px-0.5 py-0.5 text-sm text-slate-900 outline-none placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 ${
              isAirportMode ? "font-sans" : "font-mono uppercase"
            }`}
          />
        </div>

        {!isAirportMode && draft.trim().length >= maxLength && (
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

      {/* Desplegable de autocompletado de aeropuertos */}
      {showDropdown && (
        <div className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
          {matchedCountry && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-sky-500" />
                Aeropuertos en {matchedCountry}
                <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                  {searchResult?.countryTotalCount}
                </span>
              </span>

              {countryMajorCodes.length >= 2 && (
                <button
                  type="button"
                  disabled={missingCountryMajors.length === 0}
                  title={`Añadir: ${countryMajorCodes.join(", ")}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (missingCountryMajors.length > 0) {
                      addCodes(missingCountryMajors);
                      setDraft("");
                      setIsOpen(false);
                      inputRef.current?.focus();
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    missingCountryMajors.length > 0
                      ? "bg-sky-50 text-sky-800 hover:bg-sky-100 active:scale-95"
                      : "bg-emerald-50 text-emerald-700 opacity-80"
                  }`}
                >
                  {missingCountryMajors.length > 0 ? (
                    <>
                      <Sparkles className="h-3 w-3" />
                      Añadir principales ({countryMajorCodes.length})
                    </>
                  ) : (
                    <>
                      <Check className="h-3 w-3" />
                      Principales añadidos
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {options.length > 0 ? (
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={`Sugerencias de aeropuertos para ${label}`}
              className="max-h-72 divide-y divide-slate-100 overflow-y-auto overscroll-contain p-1.5"
            >
              {options.map((opt, idx) => {
                const isActive = idx === activeIndex;

                if (opt.kind === "custom") {
                  const alreadyAdded = values.includes(opt.code);
                  return (
                    <li
                      key={`custom-${opt.code}`}
                      id={`${listboxId}-opt-${idx}`}
                      data-option-index={idx}
                      role="option"
                      aria-selected={isActive}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectCode(opt.code)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2.5 transition ${
                        isActive ? "bg-amber-50" : "hover:bg-amber-50/70"
                      }`}
                    >
                      <span className="inline-flex w-12 shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-amber-100 px-1.5 py-1 font-mono text-xs font-bold tracking-wider text-amber-900">
                        {opt.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-slate-900">
                          {alreadyAdded
                            ? `Quitar código «${opt.code}»`
                            : `Añadir «${opt.code}» manualmente`}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-amber-800">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          Código personalizado (verifica que el IATA sea correcto)
                        </span>
                      </div>
                    </li>
                  );
                }

                const { airport } = opt;
                const isSelected = values.includes(airport.iata);
                const showSub = shouldShowAirportSubtext(airport);

                return (
                  <li
                    key={airport.iata}
                    id={`${listboxId}-opt-${idx}`}
                    data-option-index={idx}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectCode(airport.iata)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 transition ${
                      isActive ? "bg-slate-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`inline-flex w-12 shrink-0 items-center justify-center rounded-lg px-1.5 py-1 font-mono text-xs font-bold tracking-wider ${
                        isSelected
                          ? "bg-emerald-100 text-emerald-800"
                          : isActive
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {airport.iata}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="text-sm font-medium text-slate-900">
                          {airport.city}
                        </span>
                        <span className="text-xs text-slate-500">
                          ({airport.country})
                        </span>
                      </div>
                      {showSub && (
                        <span className="block truncate text-[11px] text-slate-500">
                          {airport.airport}
                        </span>
                      )}
                    </div>

                    {isSelected ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <Check className="h-3 w-3" />
                        Añadido
                      </span>
                    ) : (
                      <Plane
                        className={`h-3.5 w-3.5 shrink-0 transition ${
                          isActive
                            ? "translate-x-0.5 text-sky-500 opacity-100"
                            : "text-slate-400 opacity-40"
                        }`}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-4 text-center text-xs text-slate-500">
              No hay aeropuertos que coincidan con{" "}
              <strong className="font-semibold text-slate-700">
                «{trimmed}»
              </strong>
              . Prueba con otro país, ciudad o escribe un código IATA de 3
              letras.
            </div>
          )}
        </div>
      )}

      {/* Aviso persistente si hay algún código personalizado fuera del catálogo */}
      {customSelectedCodes.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>
            Código personalizado ({customSelectedCodes.join(", ")}): verifica
            que el IATA sea correcto.
          </span>
        </p>
      )}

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
