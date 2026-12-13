"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Minus,
  Plus,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import type {
  AlertMode,
  CabinClass,
  DateMode,
  HubReturnMode,
  SearchRow,
  TripType,
} from "@/types/database";
import { IataChipInput } from "@/components/IataChipInput";

interface SearchFormProps {
  mode: "create" | "edit";
  initial?: SearchRow;
}

const MONTH_SHORT = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const ORIGIN_SUGGESTIONS = [
  { code: "MAD", label: "Madrid" },
  { code: "OVD", label: "Asturias" },
  { code: "BCN", label: "Barcelona" },
  { code: "ALC", label: "Alicante" },
  { code: "SVQ", label: "Sevilla" },
];

const DEST_SUGGESTIONS = [
  { code: "PEK", label: "Pekín" },
  { code: "CGN", label: "Colonia" },
  { code: "TYO", label: "Tokio" },
  { code: "LON", label: "Londres" },
  { code: "NYC", label: "Nueva York" },
];

const HUB_SUGGESTIONS = [
  { code: "ALC", label: "Alicante" },
  { code: "MAD", label: "Madrid" },
  { code: "BCN", label: "Barcelona" },
  { code: "STN", label: "Londres STN" },
];

function buildUpcomingMonths(count = 15): { value: string; label: string }[] {
  const now = new Date();
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth(); // 0-11
  const out: { value: string; label: string }[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(baseYear, baseMonth + i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const value = `${y}-${String(m + 1).padStart(2, "0")}-01`;
    out.push({ value, label: `${MONTH_SHORT[m]} ${String(y).slice(2)}` });
  }
  return out;
}

function Stepper({
  label,
  sublabel,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  sublabel: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
      <div>
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        <span className="block text-xs text-slate-500">{sublabel}</span>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Restar ${label}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-semibold tabular-nums text-slate-900">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Sumar ${label}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function SearchForm({ mode, initial }: SearchFormProps) {
  const router = useRouter();
  const upcomingMonths = useMemo(() => buildUpcomingMonths(15), []);

  // Bloque principal
  const [name, setName] = useState(initial?.name ?? "");
  const [tripType, setTripType] = useState<TripType>(
    initial?.trip_type ?? "round_trip"
  );
  const [origins, setOrigins] = useState<string[]>(initial?.origins ?? []);
  const [destinations, setDestinations] = useState<string[]>(
    initial?.destinations ?? []
  );

  // Ventana flexible
  const [dateMode, setDateMode] = useState<DateMode>(
    initial?.date_mode ?? "months"
  );
  const [flexMonths, setFlexMonths] = useState<string[]>(
    initial?.flex_months ?? [upcomingMonths[1]?.value ?? "2027-02-01"]
  );
  const [departFrom, setDepartFrom] = useState(initial?.depart_from ?? "");
  const [departTo, setDepartTo] = useState(initial?.depart_to ?? "");
  const [returnBy, setReturnBy] = useState(initial?.return_by ?? "");

  // Duración
  const [anyDuration, setAnyDuration] = useState(
    initial
      ? initial.min_trip_days === null && initial.max_trip_days === null
      : false
  );
  const [minTripDays, setMinTripDays] = useState(
    initial?.min_trip_days !== null && initial?.min_trip_days !== undefined
      ? String(initial.min_trip_days)
      : "5"
  );
  const [maxTripDays, setMaxTripDays] = useState(
    initial?.max_trip_days !== null && initial?.max_trip_days !== undefined
      ? String(initial.max_trip_days)
      : "12"
  );

  // Pasajeros
  const [adults, setAdults] = useState(initial?.adults ?? 2);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const [childAges, setChildAges] = useState<number[]>(
    initial?.child_ages ?? []
  );
  const [infantsOnLap, setInfantsOnLap] = useState(
    initial?.infants_on_lap ?? 0
  );
  const [infantsInSeat, setInfantsInSeat] = useState(
    initial?.infants_in_seat ?? 0
  );
  const [cabin, setCabin] = useState<CabinClass>(initial?.cabin ?? "economy");

  // Parada intermedia (Hub)
  const [hubEnabled, setHubEnabled] = useState(initial?.hub_enabled ?? false);
  const [hubAirports, setHubAirports] = useState<string[]>(
    initial?.hub_airports ?? []
  );
  const [hubMinDays, setHubMinDays] = useState(
    initial?.hub_min_days !== null && initial?.hub_min_days !== undefined
      ? String(initial.hub_min_days)
      : ""
  );
  const [hubMaxDays, setHubMaxDays] = useState(
    initial?.hub_max_days !== null && initial?.hub_max_days !== undefined
      ? String(initial.hub_max_days)
      : ""
  );
  const [hubReturnMode, setHubReturnMode] = useState<HubReturnMode>(
    initial?.hub_return_mode ?? "via_hub"
  );
  const [hubReturnLayover, setHubReturnLayover] = useState(
    initial?.hub_return_max_layover_days !== null &&
      initial?.hub_return_max_layover_days !== undefined
      ? String(initial.hub_return_max_layover_days)
      : ""
  );

  // Opciones avanzadas (desplegable, todo opcional)
  const hasInitialAdvanced = Boolean(
    initial &&
      (initial.alert_mode !== "new_record" ||
        initial.max_budget_eur !== null ||
        initial.max_stops !== null ||
        (initial.airlines && initial.airlines.length > 0) ||
        (initial.excluded_airlines && initial.excluded_airlines.length > 0) ||
        initial.depart_hour_from !== null ||
        initial.depart_hour_to !== null ||
        initial.notes)
  );
  const [advancedOpen, setAdvancedOpen] = useState(hasInitialAdvanced);
  const [alertMode, setAlertMode] = useState<AlertMode>(
    initial?.alert_mode ?? "new_record"
  );
  const [maxBudgetEur, setMaxBudgetEur] = useState(
    initial?.max_budget_eur !== null && initial?.max_budget_eur !== undefined
      ? String(initial.max_budget_eur)
      : ""
  );
  const [maxStops, setMaxStops] = useState(
    initial?.max_stops !== null && initial?.max_stops !== undefined
      ? String(initial.max_stops)
      : ""
  );
  const [airlines, setAirlines] = useState<string[]>(initial?.airlines ?? []);
  const [excludedAirlines, setExcludedAirlines] = useState<string[]>(
    initial?.excluded_airlines ?? []
  );
  const [departHourFrom, setDepartHourFrom] = useState(
    initial?.depart_hour_from !== null && initial?.depart_hour_from !== undefined
      ? String(initial.depart_hour_from)
      : ""
  );
  const [departHourTo, setDepartHourTo] = useState(
    initial?.depart_hour_to !== null && initial?.depart_hour_to !== undefined
      ? String(initial.depart_hour_to)
      : ""
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChildrenChange(nextCount: number) {
    setChildren(nextCount);
    setChildAges((prev) => {
      const next = prev.slice(0, nextCount);
      while (next.length < nextCount) {
        next.push(5);
      }
      return next;
    });
  }

  function applyQuickProfile(profile: "cazachollos" | "equilibrado" | "comodo") {
    if (profile === "cazachollos") {
      setMaxStops("");
      setDepartHourFrom("");
      setDepartHourTo("");
    } else if (profile === "equilibrado") {
      setMaxStops("1");
      setDepartHourFrom("7");
      setDepartHourTo("22");
    } else {
      setMaxStops("0");
      setDepartHourFrom("8");
      setDepartHourTo("20");
    }
  }

  const activeProfile =
    maxStops === "" && departHourFrom === "" && departHourTo === ""
      ? "cazachollos"
      : maxStops === "1" && departHourFrom === "7" && departHourTo === "22"
        ? "equilibrado"
        : maxStops === "0" && departHourFrom === "8" && departHourTo === "20"
          ? "comodo"
          : null;

  function toggleMonth(monthValue: string) {
    setFlexMonths((prev) =>
      prev.includes(monthValue)
        ? prev.filter((m) => m !== monthValue)
        : [...prev, monthValue].sort()
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      name,
      status: initial?.status ?? "active",
      trip_type: tripType,
      origins,
      destinations,
      date_mode: dateMode,
      flex_months: dateMode === "months" ? flexMonths : null,
      depart_from: dateMode === "range" ? departFrom || null : null,
      depart_to: dateMode === "range" ? departTo || null : null,
      return_by: dateMode === "range" ? returnBy || null : null,
      min_trip_days:
        tripType === "one_way" || anyDuration || !minTripDays
          ? null
          : Number(minTripDays),
      max_trip_days:
        tripType === "one_way" || anyDuration || !maxTripDays
          ? null
          : Number(maxTripDays),
      adults,
      children,
      child_ages: children > 0 ? childAges.slice(0, children) : null,
      infants_on_lap: infantsOnLap,
      infants_in_seat: infantsInSeat,
      cabin,
      hub_enabled: hubEnabled,
      hub_airports: hubEnabled ? hubAirports : null,
      hub_min_days: hubEnabled && hubMinDays !== "" ? Number(hubMinDays) : null,
      hub_max_days: hubEnabled && hubMaxDays !== "" ? Number(hubMaxDays) : null,
      hub_return_mode: hubReturnMode,
      hub_return_max_layover_days:
        hubEnabled && hubReturnLayover !== "" ? Number(hubReturnLayover) : null,
      alert_mode: alertMode,
      max_budget_eur: maxBudgetEur !== "" ? Number(maxBudgetEur) : null,
      max_stops: maxStops !== "" ? Number(maxStops) : null,
      airlines: airlines.length > 0 ? airlines : null,
      excluded_airlines: excludedAirlines.length > 0 ? excludedAirlines : null,
      depart_hour_from: departHourFrom !== "" ? Number(departHourFrom) : null,
      depart_hour_to: departHourTo !== "" ? Number(departHourTo) : null,
      notes: notes.trim() || null,
    };

    try {
      const endpoint =
        mode === "edit" && initial
          ? `/api/searches/${initial.id}`
          : "/api/searches";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "No se pudo guardar la búsqueda.");
        return;
      }

      const targetId = data.search?.id ?? initial?.id;
      router.push(targetId ? `/searches/${targetId}` : "/");
      router.refresh();
    } catch {
      setError("Error de red al guardar la búsqueda.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link
            href={mode === "edit" && initial ? `/searches/${initial.id}` : "/"}
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {mode === "edit" ? "Editar búsqueda" : "Nueva búsqueda de vuelos"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sin presupuesto obligatorio: siempre guardaremos el Top 5 más barato.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BLOQUE 1: Datos principales */}
        <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="search-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Nombre del viaje
              </label>
              <input
                id="search-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Familia a Pekín en primavera"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Tipo de viaje
              </span>
              <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setTripType("round_trip")}
                  className={`rounded-lg py-2 transition ${
                    tripType === "round_trip"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Ida y vuelta
                </button>
                <button
                  type="button"
                  onClick={() => setTripType("one_way")}
                  className={`rounded-lg py-2 transition ${
                    tripType === "one_way"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Solo ida
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <IataChipInput
              id="origins"
              label="Aeropuerto(s) de origen"
              helper="Busca por ciudad, país o código IATA (ej. Asturias, España, MAD)."
              values={origins}
              onChange={setOrigins}
              placeholder="Ej. Asturias, Madrid o MAD"
              suggestions={ORIGIN_SUGGESTIONS}
            />
            <IataChipInput
              id="destinations"
              label="Aeropuerto(s) de destino"
              helper="Busca por país, ciudad o IATA. Puedes añadir varios destinos."
              values={destinations}
              onChange={setDestinations}
              placeholder="Ej. El Salvador, Alemania, PEK"
              suggestions={DEST_SUGGESTIONS}
            />
          </div>

          {/* Ventana de fechas */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-700">
                Ventana flexible de salida
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setDateMode("months")}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    dateMode === "months"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Por meses
                </button>
                <button
                  type="button"
                  onClick={() => setDateMode("range")}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    dateMode === "range"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Rango libre
                </button>
              </div>
            </div>

            {dateMode === "months" ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {upcomingMonths.map((m) => {
                  const selected = flexMonths.includes(m.value);
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => toggleMonth(m.value)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="depart-from"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Salida desde
                  </label>
                  <input
                    id="depart-from"
                    type="date"
                    required={dateMode === "range"}
                    value={departFrom}
                    onChange={(e) => setDepartFrom(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="depart-to"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Salida hasta
                  </label>
                  <input
                    id="depart-to"
                    type="date"
                    required={dateMode === "range"}
                    value={departTo}
                    onChange={(e) => setDepartTo(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="return-by"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Regreso límite (opcional)
                  </label>
                  <input
                    id="return-by"
                    type="date"
                    value={returnBy}
                    onChange={(e) => setReturnBy(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Duración (solo ida y vuelta) */}
          {tripType === "round_trip" && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-700">
                  Duración del viaje (días)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={anyDuration}
                    onChange={(e) => setAnyDuration(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                  />
                  Cualquier duración
                </label>
              </div>

              {!anyDuration && (
                <div className="grid grid-cols-2 gap-3 sm:max-w-xs">
                  <div>
                    <label
                      htmlFor="min-days"
                      className="mb-1 block text-xs text-slate-500"
                    >
                      Mínimo días
                    </label>
                    <input
                      id="min-days"
                      type="number"
                      min={0}
                      max={90}
                      value={minTripDays}
                      onChange={(e) => setMinTripDays(e.target.value)}
                      placeholder="Sin mín."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="max-days"
                      className="mb-1 block text-xs text-slate-500"
                    >
                      Máximo días
                    </label>
                    <input
                      id="max-days"
                      type="number"
                      min={0}
                      max={90}
                      value={maxTripDays}
                      onChange={(e) => setMaxTripDays(e.target.value)}
                      placeholder="Sin máx."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pasajeros */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                Pasajeros y cabina
              </span>
              <select
                aria-label="Clase de cabina"
                value={cabin}
                onChange={(e) => setCabin(e.target.value as CabinClass)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-900"
              >
                <option value="economy">Turista</option>
                <option value="premium-economy">Turista Premium</option>
                <option value="business">Business</option>
                <option value="first">Primera</option>
              </select>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <Stepper
                label="Adultos"
                sublabel="12+ años"
                value={adults}
                min={1}
                max={9}
                onChange={(n) => {
                  setAdults(n);
                  if (infantsOnLap > n) setInfantsOnLap(n);
                }}
              />
              <Stepper
                label="Niños"
                sublabel="2 a 11 años"
                value={children}
                min={0}
                max={8}
                onChange={handleChildrenChange}
              />
              <Stepper
                label="Bebés en brazos"
                sublabel="Menores de 2 años"
                value={infantsOnLap}
                min={0}
                max={adults}
                onChange={setInfantsOnLap}
              />
              <Stepper
                label="Bebés con asiento"
                sublabel="Menores de 2 años"
                value={infantsInSeat}
                min={0}
                max={4}
                onChange={setInfantsInSeat}
              />
            </div>

            {children > 0 && (
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="mb-2 block text-xs font-medium text-slate-600">
                  Edades de los niños (mejora tarifas y enlaces de Ryanair/Skyscanner)
                </span>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: children }).map((_, idx) => (
                    <label
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                    >
                      <span>Niño {idx + 1}:</span>
                      <input
                        type="number"
                        min={2}
                        max={17}
                        value={childAges[idx] ?? 5}
                        onChange={(e) => {
                          const age = Math.min(
                            17,
                            Math.max(2, Number(e.target.value) || 2)
                          );
                          setChildAges((prev) => {
                            const copy = [...prev];
                            copy[idx] = age;
                            return copy;
                          });
                        }}
                        className="w-12 rounded border border-slate-200 px-1.5 py-0.5 text-center font-medium text-slate-900"
                      />
                      <span className="text-slate-400">años</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* BLOQUE 2: Switch opcional Parada intermedia (Hub) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <GitBranch className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Parada intermedia voluntaria (Hub)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Cruza dos tramos independientes (ej. OVD → ALC unos días → CGN)
                  para encontrar el mínimo total real.
                </p>
                <p className="mt-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                  Activar solo para billetes separados con parada voluntaria;
                  para escalas normales como China o Latinoamérica, déjalo
                  desactivado.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hubEnabled}
              aria-label="Activar parada intermedia en Hub"
              onClick={() => setHubEnabled((v) => !v)}
              className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                hubEnabled ? "bg-amber-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-snow shadow-xs transition-transform ${
                  hubEnabled ? "translate-x-5.5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {hubEnabled && (
            <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
              <IataChipInput
                id="hub-airports"
                label="Aeropuerto(s) intermedio(s) Hub"
                helper="Dónde haces la parada voluntaria (ciudad, país o IATA)."
                values={hubAirports}
                onChange={setHubAirports}
                placeholder="Ej. Alicante, Londres o ALC"
                suggestions={HUB_SUGGESTIONS}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="hub-min-days"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Estancia mínima en Hub (días, opcional)
                  </label>
                  <input
                    id="hub-min-days"
                    type="number"
                    min={0}
                    max={30}
                    value={hubMinDays}
                    onChange={(e) => setHubMinDays(e.target.value)}
                    placeholder="Auto: 0 (mismo día, 3-4h margen)"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="hub-max-days"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Estancia máxima en Hub (días, opcional)
                  </label>
                  <input
                    id="hub-max-days"
                    type="number"
                    min={0}
                    max={30}
                    value={hubMaxDays}
                    onChange={(e) => setHubMaxDays(e.target.value)}
                    placeholder="Auto: 5 días"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                0 días permite conectar el mismo día respetando un margen seguro
                de 3–4 h entre billetes. Si dejas estos campos vacíos, se usa
                automáticamente 0–5 días a la ida y 0–2 días a la vuelta.
              </p>

              {tripType === "round_trip" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="hub-return-mode"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      ¿Cómo hacer la vuelta?
                    </label>
                    <select
                      id="hub-return-mode"
                      value={hubReturnMode}
                      onChange={(e) =>
                        setHubReturnMode(e.target.value as HubReturnMode)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                    >
                      <option value="via_hub">
                        Ida y vuelta pasando por el Hub
                      </option>
                      <option value="direct">
                        Solo parada a la ida (vuelta directa al origen)
                      </option>
                    </select>
                  </div>
                  {hubReturnMode === "via_hub" && (
                    <div>
                      <label
                        htmlFor="hub-return-layover"
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Escala máx. en Hub a la vuelta (días, opcional)
                      </label>
                      <input
                        id="hub-return-layover"
                        type="number"
                        min={0}
                        max={7}
                        value={hubReturnLayover}
                        onChange={(e) => setHubReturnLayover(e.target.value)}
                        placeholder="Auto: 0–2 días"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* PERFILES RÁPIDOS EN 1 CLIC */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Perfiles rápidos (1 clic)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pre-rellenan escalas y franja horaria en Opciones avanzadas. Puedes
              ajustar cualquier campo después.
            </p>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => applyQuickProfile("cazachollos")}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                activeProfile === "cazachollos"
                  ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                  : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
              }`}
            >
              <span className="block text-sm font-semibold">Cazachollos</span>
              <span
                className={`mt-0.5 block text-[11px] ${
                  activeProfile === "cazachollos"
                    ? "text-slate-300"
                    : "text-slate-500"
                }`}
              >
                Sin filtros · cualquier escala y hora
              </span>
            </button>

            <button
              type="button"
              onClick={() => applyQuickProfile("equilibrado")}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                activeProfile === "equilibrado"
                  ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                  : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
              }`}
            >
              <span className="block text-sm font-semibold">Equilibrado</span>
              <span
                className={`mt-0.5 block text-[11px] ${
                  activeProfile === "equilibrado"
                    ? "text-slate-300"
                    : "text-slate-500"
                }`}
              >
                Máx. 1 escala · salidas 07:00–22:00
              </span>
            </button>

            <button
              type="button"
              onClick={() => applyQuickProfile("comodo")}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                activeProfile === "comodo"
                  ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                  : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
              }`}
            >
              <span className="block text-sm font-semibold">Más cómodo</span>
              <span
                className={`mt-0.5 block text-[11px] ${
                  activeProfile === "comodo"
                    ? "text-slate-300"
                    : "text-slate-500"
                }`}
              >
                Solo directos · salidas 08:00–20:00
              </span>
            </button>
          </div>
        </section>

        {/* BLOQUE 3: Desplegable Opciones avanzadas (todo opcional) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left sm:px-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  Opciones avanzadas (opcional)
                </span>
                <span className="block text-xs text-slate-500">
                  Alertas, presupuesto orientativo, escalas, aerolíneas, horario
                  y notas. Vacío = sin restricción.
                </span>
              </div>
            </div>
            {advancedOpen ? (
              <ChevronUp className="h-5 w-5 text-slate-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-400" />
            )}
          </button>

          {advancedOpen && (
            <div className="space-y-5 border-t border-slate-100 px-5 py-5 sm:px-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alert-mode"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Modo de alerta
                  </label>
                  <select
                    id="alert-mode"
                    value={alertMode}
                    onChange={(e) => setAlertMode(e.target.value as AlertMode)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                  >
                    <option value="new_record">
                      Nuevo mínimo histórico (recomendado)
                    </option>
                    <option value="daily_top3">
                      Resumen Top 3 en cada barrido
                    </option>
                    <option value="under_budget">
                      Solo si baja de X €
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="max-budget"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Presupuesto orientativo (€){" "}
                    {alertMode === "under_budget" ? "(requerido)" : "(opcional)"}
                  </label>
                  <input
                    id="max-budget"
                    type="number"
                    min={1}
                    step="1"
                    required={alertMode === "under_budget"}
                    value={maxBudgetEur}
                    onChange={(e) => setMaxBudgetEur(e.target.value)}
                    placeholder="Vacío = sin límite"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="max-stops"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Escalas máximas
                  </label>
                  <select
                    id="max-stops"
                    value={maxStops}
                    onChange={(e) => setMaxStops(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                  >
                    <option value="">Cualquiera</option>
                    <option value="0">Solo vuelos directos (0)</option>
                    <option value="1">Máximo 1 escala</option>
                    <option value="2">Máximo 2 escalas</option>
                    <option value="3">Máximo 3 escalas</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="hour-from"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Salida desde (hora)
                  </label>
                  <input
                    id="hour-from"
                    type="number"
                    min={0}
                    max={23}
                    value={departHourFrom}
                    onChange={(e) => setDepartHourFrom(e.target.value)}
                    placeholder="0–23 (cualquiera)"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hour-to"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Salida hasta (hora)
                  </label>
                  <input
                    id="hour-to"
                    type="number"
                    min={0}
                    max={23}
                    value={departHourTo}
                    onChange={(e) => setDepartHourTo(e.target.value)}
                    placeholder="0–23 (cualquiera)"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <IataChipInput
                  id="airlines"
                  label="Aerolíneas preferidas (opcional)"
                  helper="Códigos IATA de 2 caracteres (ej. IB, FR, VY). Vacío = todas."
                  values={airlines}
                  onChange={setAirlines}
                  maxLength={2}
                  placeholder="Ej. IB, VY"
                />
                <IataChipInput
                  id="excluded-airlines"
                  label="Aerolíneas excluidas (opcional)"
                  helper="Aerolíneas que prefieres evitar."
                  values={excludedAirlines}
                  onChange={setExcludedAirlines}
                  maxLength={2}
                  placeholder="Ej. W6"
                />
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Notas personales (opcional)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Evitar llegadas de madrugada con el niño, revisar equipaje de mano..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href={mode === "edit" && initial ? `/searches/${initial.id}` : "/"}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {submitting
              ? "Guardando..."
              : mode === "edit"
                ? "Guardar cambios"
                : "Crear búsqueda"}
          </button>
        </div>
      </form>
    </div>
  );
}
