import type { AlertMode, RunStatus, SearchRow } from "@/types/database";

const MONTH_NAMES = [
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

export function formatEur(amount: number | null | undefined, currency = "EUR"): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "—";
  }
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    maximumFractionDigits: Number(amount) % 1 === 0 ? 0 : 2,
  }).format(Number(amount));
}

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${day} ${MONTH_NAMES[monthIdx] ?? parts[1]} ${year}`;
}

export function formatRelativeDateTime(iso: string | null | undefined): string {
  if (!iso) return "Sin barridos aún";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Hace un momento";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateWindow(search: SearchRow): string {
  if (search.date_mode === "months" && search.flex_months && search.flex_months.length > 0) {
    const labels = search.flex_months.map((m) => {
      const [y, mo] = m.split("-");
      return `${MONTH_NAMES[Number(mo) - 1] ?? mo} ${y.slice(2)}`;
    });
    return labels.join(", ");
  }
  if (search.depart_from && search.depart_to) {
    return `${formatShortDate(search.depart_from)} – ${formatShortDate(search.depart_to)}`;
  }
  return "Fechas flexibles";
}

export function formatDuration(search: SearchRow): string {
  if (search.trip_type === "one_way") return "Solo ida";
  if (search.min_trip_days === null && search.max_trip_days === null) {
    return "Cualquier duración";
  }
  if (search.min_trip_days !== null && search.max_trip_days !== null) {
    if (search.min_trip_days === search.max_trip_days) {
      return `${search.min_trip_days} días`;
    }
    return `${search.min_trip_days}–${search.max_trip_days} días`;
  }
  if (search.min_trip_days !== null) return `Mín. ${search.min_trip_days} días`;
  return `Máx. ${search.max_trip_days} días`;
}

export function formatPassengers(search: SearchRow): string {
  const parts: string[] = [];
  parts.push(`${search.adults} ${search.adults === 1 ? "adulto" : "adultos"}`);
  if (search.children > 0) {
    const ages =
      search.child_ages && search.child_ages.length > 0
        ? ` (${search.child_ages.join(", ")} años)`
        : "";
    parts.push(`${search.children} ${search.children === 1 ? "niño" : "niños"}${ages}`);
  }
  const totalInfants = search.infants_in_seat + search.infants_on_lap;
  if (totalInfants > 0) {
    parts.push(`${totalInfants} ${totalInfants === 1 ? "bebé" : "bebés"}`);
  }
  return parts.join(" + ");
}

export function formatAlertMode(mode: AlertMode, budget: number | null): string {
  if (mode === "new_record") return "Nuevo mínimo histórico";
  if (mode === "daily_top3") return "Resumen Top 3";
  if (mode === "under_budget") {
    return budget ? `Si baja de ${formatEur(budget)}` : "Bajo presupuesto";
  }
  return mode;
}

export function formatRunStatus(status: RunStatus | null | undefined): {
  label: string;
  tone: "emerald" | "amber" | "rose" | "slate";
} {
  switch (status) {
    case "ok":
      return { label: "OK", tone: "emerald" };
    case "partial":
      return { label: "Parcial", tone: "amber" };
    case "blocked":
      return { label: "Bloqueado", tone: "rose" };
    case "error":
      return { label: "Error", tone: "rose" };
    case "empty":
      return { label: "Sin resultados", tone: "slate" };
    default:
      return { label: "Pendiente", tone: "slate" };
  }
}


/**
 * Estado del último barrido "honesto" para la UI.
 * El worker guarda `last_run_status` del barrido MÁS RECIENTE (p. ej. `empty` si un
 * barrido rápido no encontró nada), pero el panel sigue mostrando el Top 5 del último
 * barrido CON resultados. Si hay ofertas guardadas, no se muestra "Sin resultados"
 * (contradictorio) sino "Sin novedades" indicando de cuándo son las ofertas visibles.
 */
export function resolveRunStatus(
  search: SearchRow,
  opts: { hasDeals: boolean; dealsFoundAt?: string | null; dealsAreLatest?: boolean }
): {
  label: string;
  tone: "emerald" | "amber" | "rose" | "slate";
  detail: string | null;
} {
  const raw = search.last_run_status ?? search.last_history_status ?? null;
  const base = formatRunStatus(raw);

  // Si el último barrido coincide con las ofertas guardadas pero quedó marcado `empty`,
  // prevalece la realidad: sí hay ofertas guardadas.
  if (opts.hasDeals && opts.dealsAreLatest === true && raw === "empty") {
    return { label: "OK", tone: "emerald", detail: null };
  }

  const stale =
    opts.hasDeals &&
    opts.dealsAreLatest !== true &&
    (raw === "empty" || raw === "blocked" || raw === "error");

  if (!stale) return { ...base, detail: null };

  const label =
    raw === "empty"
      ? "Sin novedades"
      : raw === "blocked"
        ? "Bloqueado · sin cambios"
        : "Error · sin cambios";
  const when = opts.dealsFoundAt
    ? formatRelativeDateTime(opts.dealsFoundAt).toLowerCase()
    : null;
  return {
    label,
    tone: raw === "empty" ? "slate" : "amber",
    detail: when
      ? `El último barrido no trajo opciones nuevas; mostrando el Top del barrido ${when.startsWith("hace") ? `de ${when}` : `del ${when}`}.`
      : "El último barrido no trajo opciones nuevas; se mantienen las mejores ofertas guardadas.",
  };
}

const LEG_KIND_LABELS: Record<string, string> = {
  ida: "Ida",
  vuelta: "Vuelta",
  ida_vuelta: "Ida y vuelta",
  origen_hub: "Ida · al Hub",
  hub_destino: "Hub → destino",
  destino_hub: "Vuelta · al Hub",
  hub_origen: "Hub → casa",
  destino_origen: "Vuelta directa",
};

export function formatLegKind(kind: string | undefined, idx: number): string {
  if (kind && LEG_KIND_LABELS[kind]) return LEG_KIND_LABELS[kind];
  return `Tramo ${idx + 1}`;
}

/** "2026-12-25T19:55:00" → "19:55" */
export function formatTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  return m ? `${m[1]}:${m[2]}` : null;
}

export function formatMinutes(total: number | null | undefined): string | null {
  if (total == null || total <= 0) return null;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`;
}

/** Fecha corta sin año: "25 Dic" */
export function formatDayMonth(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  return `${Number(parts[2])} ${MONTH_NAMES[Number(parts[1]) - 1] ?? parts[1]}`;
}

/** Día de la semana abreviado: "Vie" */
export function formatWeekday(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const d = new Date(`${isoDate.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][d.getUTCDay()];
}

/** Separa "1) OVD ⇄ ALC · Google Flights" en { step, route, provider }. */
export function parseDeepLinkLabel(label: string | undefined): {
  step: number | null;
  route: string | null;
  provider: string | null;
} {
  if (!label) return { step: null, route: null, provider: null };
  const m = /^(\d+)\)\s*(.+?)\s*·\s*(.+)$/.exec(label.trim());
  if (m) return { step: Number(m[1]), route: m[2], provider: m[3] };
  return { step: null, route: null, provider: label };
}
