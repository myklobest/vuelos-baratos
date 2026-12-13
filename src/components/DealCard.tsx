import {
  BadgeEuro,
  ExternalLink,
  Scale,
  Timer,
  Trophy,
} from "lucide-react";
import type { DealRow } from "@/types/database";
import {
  formatDayMonth,
  formatEur,
  formatLegKind,
  formatMinutes,
  formatTime,
  formatWeekday,
  parseDeepLinkLabel,
} from "@/lib/format";
import { RouteLine } from "@/components/RouteLine";
import { getAirportCityLabel } from "@/data/airports";

const MEDALS: Record<
  string,
  { label: string; cls: string; Icon: typeof Trophy }
> = {
  record: {
    label: "Récord",
    cls: "border-emerald-300 bg-emerald-100 text-emerald-800 shadow-[0_0_18px_-6px] shadow-emerald-500/60",
    Icon: Trophy,
  },
  cheapest: {
    label: "Más barato",
    cls: "border-sky-200 bg-sky-50 text-sky-800",
    Icon: BadgeEuro,
  },
  best_value: {
    label: "Mejor equilibrio",
    cls: "border-violet-200 bg-violet-50 text-violet-800",
    Icon: Scale,
  },
  fastest: {
    label: "Más corto",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: Timer,
  },
};

export function Medal({ kind }: { kind: string }) {
  const m = MEDALS[kind];
  if (!m) return null;
  const { Icon } = m;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${m.cls}`}
    >
      <Icon className="h-3 w-3" />
      {m.label}
    </span>
  );
}

interface DealCardProps {
  deal: DealRow;
  paxCount: number;
  index: number;
}

export function DealCard({ deal, paxCount, index }: DealCardProps) {
  const isTop1 = deal.rank === 1;
  const links = Array.isArray(deal.deep_links) ? deal.deep_links : [];
  const legs = Array.isArray(deal.legs) ? deal.legs : [];
  const tags = Array.isArray(deal.verdict_tags) ? deal.verdict_tags : [];
  const flightTime = formatMinutes(deal.total_duration_minutes);
  const stops =
    deal.total_stops == null
      ? null
      : deal.total_stops === 0
        ? "Todo directo"
        : `${deal.total_stops} ${deal.total_stops === 1 ? "escala" : "escalas"}`;

  const routeStops = [
    { code: deal.origin, caption: `${formatWeekday(deal.depart_date)} ${formatDayMonth(deal.depart_date)}` },
    ...(deal.hub ? [{ code: deal.hub, hub: true, caption: "Hub" }] : []),
    {
      code: deal.destination,
      caption: deal.return_date
        ? `Vuelta ${formatDayMonth(deal.return_date)}`
        : "Solo ida",
    },
  ];

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={`glass animate-fade-up relative overflow-hidden rounded-3xl ${
        isTop1 ? "glow-border" : ""
      }`}
    >
      {isTop1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl"
        />
      )}

      {/* Cabecera: posición + medallas + precio */}
      <div className="relative flex items-start justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 font-mono text-xs font-bold ${
              isTop1
                ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-ink"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            #{deal.rank}
          </span>
          {deal.is_record && <Medal kind="record" />}
          {tags.map((t) => (
            <Medal key={t} kind={t} />
          ))}
        </div>
        <div className="shrink-0 text-right">
          <span
            className={`block text-[1.75rem] leading-none font-bold tracking-tight tabular-nums sm:text-3xl ${
              isTop1
                ? "bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent"
                : "text-slate-900"
            }`}
          >
            {formatEur(deal.total_price, deal.currency)}
          </span>
          <span className="mt-1 block text-[10px] font-medium tracking-wide text-slate-500 uppercase">
            Total · {paxCount} {paxCount === 1 ? "pasajero" : "pasajeros"}
          </span>
          {deal.price_is_estimate && (
            <span className="mt-0.5 block text-[10px] font-medium text-amber-700">
              estimado* · verificar al abrir
            </span>
          )}
        </div>
      </div>

      {/* Ruta grande */}
      <div className="relative px-4 pt-5 pb-4 sm:px-6">
        <RouteLine stops={routeStops} size="lg" />
        <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 tabular-nums">
            {formatDayMonth(deal.depart_date)}
            {deal.return_date ? ` → ${formatDayMonth(deal.return_date)}` : ""}
          </span>
          {deal.trip_days != null && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 tabular-nums">
              {deal.trip_days} días
            </span>
          )}
          {flightTime && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 tabular-nums">
              {flightTime} en el aire
            </span>
          )}
          {stops && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1">{stops}</span>
          )}
        </div>
        {deal.verdict_reason && (
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            {deal.verdict_reason}
          </p>
        )}
      </div>

      {/* Perforación tipo tarjeta de embarque */}
      <div className="relative h-0">
        <span className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full border border-slate-200 bg-slate-50" />
        <span className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full border border-slate-200 bg-slate-50" />
        <div className="mx-5 border-t border-dashed border-slate-300/80" />
      </div>

      {/* Desglose de tramos */}
      {legs.length > 0 && (
        <ul className="divide-y divide-slate-200/70 px-4 pt-2 sm:px-6">
          {legs.map((leg, i) => {
            const dep = formatTime(leg.departure);
            const arr = formatTime(leg.arrival);
            const originCity = getAirportCityLabel(leg.origin);
            const destCity = getAirportCityLabel(leg.destination);
            const citiesRoute =
              originCity && destCity ? `${originCity} → ${destCity}` : null;
            const meta = [
              `${formatWeekday(leg.date)} ${formatDayMonth(leg.date)}`,
              leg.airlines && leg.airlines.length > 0 ? leg.airlines.join(" / ") : null,
              leg.stops == null ? null : leg.stops === 0 ? "Directo" : `${leg.stops} esc.`,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={i} className="flex items-center gap-3 py-2.5">
                <span className="w-16 shrink-0 text-[10px] leading-tight font-semibold tracking-wide text-slate-500 uppercase sm:w-24">
                  {formatLegKind(leg.kind, i)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-mono text-sm font-semibold text-slate-900">
                      {leg.origin}
                      <span className="mx-1 text-slate-400">→</span>
                      {leg.destination}
                    </span>
                    {dep && (
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {dep}
                        {arr ? `–${arr}` : ""}
                      </span>
                    )}
                  </div>
                  {citiesRoute && (
                    <p className="truncate text-[11px] font-medium text-slate-600">
                      {citiesRoute}
                    </p>
                  )}
                  <p className="truncate text-[11px] text-slate-500">{meta}</p>
                </div>
                {leg.price != null && (
                  <span className="shrink-0 text-sm font-semibold text-slate-800 tabular-nums">
                    {formatEur(leg.price, deal.currency)}
                    {leg.is_estimate ? "*" : ""}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Botones de enlace directo */}
      {links.length > 0 && (
        <div
          className={`grid gap-2 px-4 pt-2 pb-4 sm:px-6 sm:pb-5 ${
            links.length > 1 ? "sm:grid-cols-2" : ""
          }`}
        >
          {links.map((link, idx) => {
            const parsed = parseDeepLinkLabel(link.label);
            const multi = links.length > 1 || Boolean(deal.hub);
            const title = multi
              ? `Tramo ${parsed.step ?? idx + 1}`
              : "Abrir vuelo";
            return (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition active:scale-[0.98] ${
                  idx === 0
                    ? "bg-slate-900 text-white shadow-md hover:opacity-90"
                    : "border border-slate-200 bg-white/70 text-slate-900 hover:border-slate-300"
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {title}
                    {parsed.route && (
                      <span className="ml-1.5 font-mono text-xs font-medium opacity-70">
                        {parsed.route}
                      </span>
                    )}
                  </span>
                  {parsed.provider && (
                    <span className="block truncate text-[11px] opacity-60">
                      en {parsed.provider}
                    </span>
                  )}
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            );
          })}
        </div>
      )}
    </article>
  );
}
