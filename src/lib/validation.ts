import type {
  AlertMode,
  CabinClass,
  DateMode,
  HubReturnMode,
  SearchStatus,
  TripType,
} from "@/types/database";

export interface SearchPayload {
  name: string;
  status: SearchStatus;
  trip_type: TripType;

  origins: string[];
  destinations: string[];

  date_mode: DateMode;
  flex_months: string[] | null;
  depart_from: string | null;
  depart_to: string | null;
  return_by: string | null;

  min_trip_days: number | null;
  max_trip_days: number | null;

  adults: number;
  children: number;
  child_ages: number[] | null;
  infants_in_seat: number;
  infants_on_lap: number;
  cabin: CabinClass;

  max_stops: number | null;
  airlines: string[] | null;
  excluded_airlines: string[] | null;
  depart_hour_from: number | null;
  depart_hour_to: number | null;

  hub_enabled: boolean;
  hub_airports: string[] | null;
  hub_min_days: number | null;
  hub_max_days: number | null;
  hub_return_mode: HubReturnMode;
  hub_return_max_layover_days: number | null;

  alert_mode: AlertMode;
  max_budget_eur: number | null;
  currency: string;
  notes: string | null;
}

const VALID_STATUS: SearchStatus[] = ["active", "paused"];
const VALID_TRIP: TripType[] = ["round_trip", "one_way"];
const VALID_DATE_MODE: DateMode[] = ["months", "range"];
const VALID_ALERT: AlertMode[] = ["new_record", "daily_top3", "under_budget"];
const VALID_CABIN: CabinClass[] = ["economy", "premium-economy", "business", "first"];
const VALID_HUB_RETURN: HubReturnMode[] = ["via_hub", "direct"];

function toNullableInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isInteger(n) ? n : NaN;
}

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : NaN;
}

function toNullableDate(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  if (!s) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "INVALID";
}

function parseCodeList(val: unknown, pattern: RegExp): string[] {
  if (!val) return [];
  const rawList = Array.isArray(val)
    ? val.map(String)
    : String(val).split(/[\s,;]+/);
  const cleaned = rawList
    .map((x) => x.trim().toUpperCase())
    .filter((x) => x.length > 0 && pattern.test(x));
  return Array.from(new Set(cleaned));
}

function normalizeMonths(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  for (const item of val) {
    const s = String(item).trim();
    if (/^\d{4}-\d{2}$/.test(s)) {
      out.push(`${s}-01`);
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      out.push(`${s.slice(0, 7)}-01`);
    }
  }
  return Array.from(new Set(out)).sort();
}

export function validateSearchInput(
  raw: Record<string, unknown>
): { ok: true; data: SearchPayload } | { ok: false; error: string } {
  const name = String(raw.name ?? "").trim();
  if (!name) {
    return { ok: false, error: "Pon un nombre a la búsqueda (ej. Familia a Pekín)." };
  }

  const status = (raw.status ?? "active") as SearchStatus;
  if (!VALID_STATUS.includes(status)) {
    return { ok: false, error: "Estado de búsqueda inválido." };
  }

  const trip_type = (raw.trip_type ?? "round_trip") as TripType;
  if (!VALID_TRIP.includes(trip_type)) {
    return { ok: false, error: "Tipo de viaje inválido." };
  }

  const origins = parseCodeList(raw.origins, /^[A-Z]{3}$/);
  if (origins.length === 0) {
    return {
      ok: false,
      error: "Añade al menos un aeropuerto de origen válido (código IATA de 3 letras, ej. MAD).",
    };
  }

  const destinations = parseCodeList(raw.destinations, /^[A-Z]{3}$/);
  if (destinations.length === 0) {
    return {
      ok: false,
      error: "Añade al menos un aeropuerto de destino válido (código IATA de 3 letras, ej. PEK).",
    };
  }

  const date_mode = (raw.date_mode ?? "months") as DateMode;
  if (!VALID_DATE_MODE.includes(date_mode)) {
    return { ok: false, error: "Modo de fechas inválido." };
  }

  let flex_months: string[] | null = null;
  let depart_from: string | null = null;
  let depart_to: string | null = null;
  const return_by = toNullableDate(raw.return_by);
  if (return_by === "INVALID") {
    return { ok: false, error: "La fecha límite de regreso no es válida." };
  }

  if (date_mode === "months") {
    const months = normalizeMonths(raw.flex_months);
    if (months.length === 0) {
      return { ok: false, error: "Selecciona al menos un mes para buscar." };
    }
    flex_months = months;
  } else {
    depart_from = toNullableDate(raw.depart_from);
    depart_to = toNullableDate(raw.depart_to);
    if (!depart_from || depart_from === "INVALID" || !depart_to || depart_to === "INVALID") {
      return { ok: false, error: "Indica fecha de inicio y fin de salida válidas." };
    }
    if (depart_from > depart_to) {
      return {
        ok: false,
        error: "La fecha de inicio de salida no puede ser posterior a la fecha fin.",
      };
    }
  }

  const min_trip_days = trip_type === "one_way" ? null : toNullableInt(raw.min_trip_days);
  const max_trip_days = trip_type === "one_way" ? null : toNullableInt(raw.max_trip_days);
  if (Number.isNaN(min_trip_days) || Number.isNaN(max_trip_days)) {
    return { ok: false, error: "La duración del viaje debe ser un número entero." };
  }
  if (
    (min_trip_days !== null && min_trip_days < 0) ||
    (max_trip_days !== null && max_trip_days < 0)
  ) {
    return { ok: false, error: "La duración no puede ser negativa." };
  }
  if (min_trip_days !== null && max_trip_days !== null && min_trip_days > max_trip_days) {
    return {
      ok: false,
      error: "Los días mínimos de viaje no pueden superar los días máximos.",
    };
  }

  const adults = toNullableInt(raw.adults ?? 1);
  const children = toNullableInt(raw.children ?? 0);
  const infants_in_seat = toNullableInt(raw.infants_in_seat ?? 0);
  const infants_on_lap = toNullableInt(raw.infants_on_lap ?? 0);

  if (
    adults === null ||
    children === null ||
    infants_in_seat === null ||
    infants_on_lap === null ||
    Number.isNaN(adults) ||
    Number.isNaN(children) ||
    Number.isNaN(infants_in_seat) ||
    Number.isNaN(infants_on_lap)
  ) {
    return { ok: false, error: "Número de pasajeros inválido." };
  }

  if (adults < 1 || adults > 9) {
    return { ok: false, error: "Debe haber entre 1 y 9 adultos." };
  }
  if (children < 0 || children > 8 || infants_in_seat < 0 || infants_on_lap < 0) {
    return { ok: false, error: "Número de niños o bebés inválido." };
  }
  if (adults + children + infants_in_seat + infants_on_lap > 9) {
    return { ok: false, error: "El total de pasajeros no puede superar 9." };
  }
  if (infants_on_lap > adults) {
    return { ok: false, error: "No puede haber más bebés en brazos que adultos." };
  }

  let child_ages: number[] | null = null;
  if (children > 0 && Array.isArray(raw.child_ages)) {
    const parsedAges = raw.child_ages
      .slice(0, children)
      .map((a) => Number(a))
      .filter((a) => Number.isInteger(a) && a >= 2 && a <= 17);
    if (parsedAges.length > 0) {
      child_ages = parsedAges;
    }
  }

  const cabin = (raw.cabin ?? "economy") as CabinClass;
  if (!VALID_CABIN.includes(cabin)) {
    return { ok: false, error: "Clase de cabina inválida." };
  }

  const max_stops = toNullableInt(raw.max_stops);
  if (Number.isNaN(max_stops) || (max_stops !== null && (max_stops < 0 || max_stops > 3))) {
    return { ok: false, error: "Las escalas máximas deben estar entre 0 y 3." };
  }

  const airlinesList = parseCodeList(raw.airlines, /^[A-Z0-9]{2}$/);
  const airlines = airlinesList.length > 0 ? airlinesList : null;

  const excludedList = parseCodeList(raw.excluded_airlines, /^[A-Z0-9]{2}$/);
  const excluded_airlines = excludedList.length > 0 ? excludedList : null;

  const depart_hour_from = toNullableInt(raw.depart_hour_from);
  const depart_hour_to = toNullableInt(raw.depart_hour_to);
  if (
    Number.isNaN(depart_hour_from) ||
    Number.isNaN(depart_hour_to) ||
    (depart_hour_from !== null && (depart_hour_from < 0 || depart_hour_from > 23)) ||
    (depart_hour_to !== null && (depart_hour_to < 0 || depart_hour_to > 23))
  ) {
    return { ok: false, error: "La franja horaria debe estar entre 0 y 23 h." };
  }

  const hub_enabled = Boolean(raw.hub_enabled);
  let hub_airports: string[] | null = null;
  let hub_min_days: number | null = null;
  let hub_max_days: number | null = null;
  let hub_return_mode: HubReturnMode = "via_hub";
  let hub_return_max_layover_days: number | null = null;

  if (hub_enabled) {
    const hubs = parseCodeList(raw.hub_airports, /^[A-Z]{3}$/);
    if (hubs.length === 0) {
      return {
        ok: false,
        error: "Si activas parada en Hub, añade al menos un aeropuerto intermedio (ej. ALC).",
      };
    }
    hub_airports = hubs;
    hub_min_days = toNullableInt(raw.hub_min_days);
    hub_max_days = toNullableInt(raw.hub_max_days);
    if (Number.isNaN(hub_min_days) || Number.isNaN(hub_max_days)) {
      return { ok: false, error: "Los días de estancia en el Hub deben ser números enteros." };
    }
    if (
      (hub_min_days !== null && hub_min_days < 0) ||
      (hub_max_days !== null && hub_max_days < 0)
    ) {
      return { ok: false, error: "Los días en el Hub no pueden ser negativos." };
    }
    if (hub_min_days !== null && hub_max_days !== null && hub_min_days > hub_max_days) {
      return { ok: false, error: "Los días mínimos en el Hub no pueden superar los máximos." };
    }

    const retMode = (raw.hub_return_mode ?? "via_hub") as HubReturnMode;
    if (!VALID_HUB_RETURN.includes(retMode)) {
      return { ok: false, error: "Modo de vuelta del Hub inválido." };
    }
    hub_return_mode = retMode;

    const layover = toNullableInt(raw.hub_return_max_layover_days);
    if (Number.isNaN(layover) || (layover !== null && (layover < 0 || layover > 7))) {
      return { ok: false, error: "La escala máxima en el Hub a la vuelta debe estar entre 0 y 7 días." };
    }
    hub_return_max_layover_days = layover;
  }

  const alert_mode = (raw.alert_mode ?? "new_record") as AlertMode;
  if (!VALID_ALERT.includes(alert_mode)) {
    return { ok: false, error: "Modo de alerta inválido." };
  }

  const max_budget_eur = toNullableNumber(raw.max_budget_eur);
  if (Number.isNaN(max_budget_eur) || (max_budget_eur !== null && max_budget_eur <= 0)) {
    return { ok: false, error: "El presupuesto máximo debe ser mayor que 0 €." };
  }
  if (alert_mode === "under_budget" && max_budget_eur === null) {
    return {
      ok: false,
      error: "Para alertar 'Solo si baja de X €', indica un presupuesto máximo en €.",
    };
  }

  const notesRaw = raw.notes !== undefined && raw.notes !== null ? String(raw.notes).trim() : "";
  const notes = notesRaw.length > 0 ? notesRaw : null;

  return {
    ok: true,
    data: {
      name,
      status,
      trip_type,
      origins,
      destinations,
      date_mode,
      flex_months,
      depart_from,
      depart_to,
      return_by,
      min_trip_days,
      max_trip_days,
      adults,
      children,
      child_ages,
      infants_in_seat,
      infants_on_lap,
      cabin,
      max_stops,
      airlines,
      excluded_airlines,
      depart_hour_from,
      depart_hour_to,
      hub_enabled,
      hub_airports,
      hub_min_days,
      hub_max_days,
      hub_return_mode,
      hub_return_max_layover_days,
      alert_mode,
      max_budget_eur,
      currency: "EUR",
      notes,
    },
  };
}
