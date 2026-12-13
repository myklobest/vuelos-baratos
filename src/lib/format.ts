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
