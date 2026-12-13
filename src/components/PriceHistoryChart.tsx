"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { PriceHistoryRow } from "@/types/database";
import { formatEur, formatShortDate } from "@/lib/format";

interface PriceHistoryChartProps {
  history: PriceHistoryRow[];
  currency?: string;
  /** Mínimo histórico guardado en la búsqueda (línea de récord) */
  record?: number | null;
}

const HEIGHT = 220;
const PAD = { top: 18, right: 52, bottom: 26, left: 10 };

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return formatShortDate(iso);
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function PriceHistoryChart({
  history,
  currency = "EUR",
  record = null,
}: PriceHistoryChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const points = useMemo(
    () =>
      history.filter(
        (h): h is PriceHistoryRow & { min_price: number } =>
          h.min_price !== null && Number.isFinite(Number(h.min_price))
      ),
    [history]
  );

  if (points.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
        Todavía no hay puntos de precio registrados en el historial.
      </div>
    );
  }

  const prices = points.map((p) => Number(p.min_price));
  const recordVal = record != null ? Number(record) : null;
  const minVal = Math.min(...prices, ...(recordVal != null ? [recordVal] : []));
  const maxVal = Math.max(...prices);
  const spread = maxVal - minVal || Math.max(minVal * 0.15, 20);
  const yMin = Math.max(0, minVal - spread * 0.25);
  const yMax = maxVal + spread * 0.25;

  const innerW = Math.max(40, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const yOf = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin || 1)) * innerH;
  const xOf = (i: number) =>
    points.length === 1 ? PAD.left + innerW / 2 : PAD.left + (i / (points.length - 1)) * innerW;

  const coords = points.map((p, i) => ({ x: xOf(i), y: yOf(Number(p.min_price)), p }));

  // Curva suave (monotónica simple con puntos de control a 1/3)
  let line = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1];
    const b = coords[i];
    const dx = (b.x - a.x) / 3;
    line += ` C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
  }
  const baseY = PAD.top + innerH;
  const area =
    coords.length > 1
      ? `${line} L ${coords[coords.length - 1].x} ${baseY} L ${coords[0].x} ${baseY} Z`
      : "";

  const ticks = [yMax - (yMax - yMin) * 0.15, (yMax + yMin) / 2, yMin + (yMax - yMin) * 0.15];

  const first = prices[0];
  const last = prices[prices.length - 1];
  const delta = last - first;

  function handlePointer(clientX: number) {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    coords.forEach((c, i) => {
      const d = Math.abs(c.x - x);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }

  const activePoint = active != null ? coords[active] : null;
  const tooltipLeft = activePoint
    ? Math.min(Math.max(activePoint.x, 70), width - 70)
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Mínimo" value={formatEur(Math.min(...prices), currency)} tone="emerald" />
        <Stat label="Máximo" value={formatEur(maxVal, currency)} />
        <div className="rounded-2xl bg-slate-100/70 px-3 py-2.5">
          <span className="block text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            Tendencia
          </span>
          <span
            className={`mt-0.5 inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${
              delta < 0 ? "text-emerald-700" : delta > 0 ? "text-rose-700" : "text-slate-700"
            }`}
          >
            {delta < 0 ? (
              <TrendingDown className="h-3.5 w-3.5" />
            ) : delta > 0 ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : null}
            {delta === 0 ? "Estable" : `${delta > 0 ? "+" : "−"}${formatEur(Math.abs(delta), currency)}`}
          </span>
        </div>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full touch-pan-y select-none"
        onPointerMove={(e) => handlePointer(e.clientX)}
        onPointerDown={(e) => handlePointer(e.clientX)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActive(null);
        }}
      >
        <svg
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block overflow-visible"
          role="img"
          aria-label="Evolución del precio mínimo por barrido"
        >
          <defs>
            <linearGradient id="vbArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="70%" stopColor="#6366f1" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="vbLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={PAD.left + innerW}
                y1={yOf(t)}
                y2={yOf(t)}
                className="stroke-slate-200"
                strokeDasharray="3 5"
              />
              <text
                x={PAD.left + innerW + 8}
                y={yOf(t) + 3.5}
                className="fill-slate-400 font-mono text-[10px] tabular-nums"
              >
                {Math.round(t)}
              </text>
            </g>
          ))}

          {area && <path d={area} fill="url(#vbArea)" />}
          {coords.length > 1 && (
            <path
              d={line}
              fill="none"
              stroke="url(#vbLine)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          )}

          {recordVal != null && (
            <g>
              <line
                x1={PAD.left}
                x2={PAD.left + innerW}
                y1={yOf(recordVal)}
                y2={yOf(recordVal)}
                stroke="#10b981"
                strokeWidth={1.25}
                strokeDasharray="6 4"
              />
              <rect
                x={PAD.left + innerW + 4}
                y={yOf(recordVal) - 9}
                width={46}
                height={18}
                rx={6}
                fill="#10b981"
              />
              <text
                x={PAD.left + innerW + 27}
                y={yOf(recordVal) + 3.5}
                textAnchor="middle"
                className="fill-ink font-mono text-[10px] font-bold tabular-nums"
              >
                {Math.round(recordVal)}
              </text>
            </g>
          )}

          {activePoint && (
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={PAD.top - 6}
              y2={baseY}
              className="stroke-slate-300"
              strokeWidth={1}
            />
          )}

          {coords.map((c, i) => {
            const isMin = Number(c.p.min_price) === Math.min(...prices);
            const isActive = i === active;
            return (
              <circle
                key={c.p.id ?? i}
                cx={c.x}
                cy={c.y}
                r={isActive ? 6 : isMin ? 4.5 : coords.length > 20 ? 0 : 3}
                className={isMin ? "fill-emerald-500" : "fill-white"}
                stroke={isMin ? "#10b981" : "#38bdf8"}
                strokeWidth={2}
                style={{ transition: "r 150ms ease" }}
              />
            );
          })}

          <text x={PAD.left} y={HEIGHT - 6} className="fill-slate-400 text-[10px]">
            {formatShortDate(points[0].checked_at)}
          </text>
          <text
            x={PAD.left + innerW}
            y={HEIGHT - 6}
            textAnchor="end"
            className="fill-slate-400 text-[10px]"
          >
            {formatShortDate(points[points.length - 1].checked_at)}
          </text>
        </svg>

        {activePoint && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center shadow-xl"
            style={{ left: tooltipLeft, top: Math.max(0, activePoint.y - 64) }}
          >
            <span className="block text-sm font-bold text-slate-900 tabular-nums">
              {formatEur(Number(activePoint.p.min_price), currency)}
            </span>
            <span className="block text-[10px] whitespace-nowrap text-slate-500">
              {formatDateTime(activePoint.p.checked_at)}
              {activePoint.p.best_depart_date
                ? ` · sale ${formatShortDate(activePoint.p.best_depart_date)}`
                : ""}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-gradient-to-r from-sky-400 to-indigo-400" />
          Mínimo por barrido
        </span>
        {recordVal != null && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-emerald-500" />
            Récord histórico
          </span>
        )}
        <span>
          {points.length} {points.length === 1 ? "barrido" : "barridos"}
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "emerald";
}) {
  return (
    <div className="rounded-2xl bg-slate-100/70 px-3 py-2.5">
      <span className="block text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
        {label}
      </span>
      <span
        className={`mt-0.5 block text-sm font-semibold tabular-nums ${
          tone === "emerald" ? "text-emerald-700" : "text-slate-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
