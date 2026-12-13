"use client";

import type { PriceHistoryRow } from "@/types/database";
import { formatEur, formatShortDate } from "@/lib/format";

interface PriceHistoryChartProps {
  history: PriceHistoryRow[];
  currency?: string;
}

export function PriceHistoryChart({
  history,
  currency = "EUR",
}: PriceHistoryChartProps) {
  const points = history.filter(
    (h): h is PriceHistoryRow & { min_price: number } =>
      h.min_price !== null && Number.isFinite(Number(h.min_price))
  );

  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500">
        Todavía no hay puntos de precio registrados en el historial.
      </div>
    );
  }

  const prices = points.map((p) => Number(p.min_price));
  const minVal = Math.min(...prices);
  const maxVal = Math.max(...prices);
  const spread = maxVal - minVal || Math.max(minVal * 0.1, 10);
  const yMin = Math.max(0, minVal - spread * 0.15);
  const yMax = maxVal + spread * 0.15;

  const width = 640;
  const height = 180;
  const padX = 24;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * innerW;
    const normY = (Number(p.min_price) - yMin) / (yMax - yMin || 1);
    const y = padY + innerH - normY * innerH;
    return { x, y, item: p, price: Number(p.min_price) };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Mínimo del periodo:{" "}
          <strong className="font-semibold text-emerald-700 tabular-nums">
            {formatEur(minVal, currency)}
          </strong>
        </span>
        <span>
          Máximo:{" "}
          <strong className="font-semibold text-slate-700 tabular-nums">
            {formatEur(maxVal, currency)}
          </strong>
        </span>
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full"
          role="img"
          aria-label="Evolución de precios mínimos"
        >
          <defs>
            <linearGradient id="priceArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Líneas guía horizontales */}
          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = padY + innerH * ratio;
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#priceArea)" />}
          {coords.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((c, idx) => {
            const isMin = c.price === minVal;
            return (
              <g key={c.item.id ?? idx}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isMin ? 5 : 3.5}
                  fill={isMin ? "#059669" : "#ffffff"}
                  stroke={isMin ? "#059669" : "#0284c7"}
                  strokeWidth="2"
                >
                  <title>
                    {`${formatShortDate(c.item.checked_at)} · ${formatEur(c.price, currency)}`}
                  </title>
                </circle>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Etiquetas de inicio y fin */}
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>{formatShortDate(points[0].checked_at)}</span>
        <span>
          {points.length} {points.length === 1 ? "barrido" : "barridos"}
        </span>
        <span>{formatShortDate(points[points.length - 1].checked_at)}</span>
      </div>
    </div>
  );
}
