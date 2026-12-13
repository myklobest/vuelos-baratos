import { Plane } from "lucide-react";
import { getAirportCityLabel } from "@/data/airports";

export interface RouteStop {
  code: string;
  /** Ciudad explícita; si se omite se resuelve automáticamente desde el catálogo */
  city?: string | null;
  caption?: string | null;
  hub?: boolean;
}

interface RouteLineProps {
  stops: RouteStop[];
  size?: "md" | "lg";
  /** Texto pequeño sobre cada tramo (p. ej. fecha u hora) */
  segmentLabels?: (string | null | undefined)[];
}

function formatStopCodes(rawCode: string): { primary: string; extra: number } {
  const parts = rawCode
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 2) {
    return { primary: rawCode, extra: 0 };
  }
  return { primary: parts.slice(0, 2).join("/"), extra: parts.length - 2 };
}

/** Ruta estilo tarjeta de embarque: OVD ── ✈ ── ALC ── ✈ ── CGN */
export function RouteLine({ stops, size = "md", segmentLabels }: RouteLineProps) {
  const hasCompound = stops.some((s) => s.code.includes("/"));
  const codeCls =
    size === "lg"
      ? hasCompound
        ? "text-xl sm:text-3xl"
        : "text-[1.7rem] sm:text-4xl"
      : hasCompound
        ? "text-base sm:text-xl"
        : "text-xl sm:text-2xl";

  const cityCls =
    size === "lg"
      ? "max-w-[7.5rem] sm:max-w-[12rem] text-xs sm:text-[13px]"
      : "max-w-[6.5rem] sm:max-w-[10.5rem] text-[11px] sm:text-xs";

  return (
    <div className="flex w-full items-center gap-2 sm:gap-3">
      {stops.map((stop, idx) => {
        const { primary, extra } = formatStopCodes(stop.code);
        const cityLabel =
          stop.city !== undefined ? stop.city : getAirportCityLabel(stop.code);

        return (
          <div
            key={`${stop.code}-${idx}`}
            className={`flex items-center gap-2 sm:gap-3 ${idx < stops.length - 1 ? "min-w-0 flex-1" : "shrink-0"}`}
          >
            <div
              title={cityLabel ? `${stop.code} — ${cityLabel}` : stop.code}
              className="flex shrink-0 flex-col items-start leading-none"
            >
              <span
                className={`inline-flex items-baseline gap-1 font-mono font-semibold tracking-tight tabular-nums ${codeCls} ${
                  stop.hub ? "text-amber-700" : "text-slate-900"
                }`}
              >
                <span>{primary}</span>
                {extra > 0 && (
                  <span className="text-[11px] font-medium opacity-70 sm:text-xs">
                    +{extra}
                  </span>
                )}
              </span>

              {cityLabel && (
                <span
                  className={`mt-1 truncate font-medium leading-tight ${cityCls} ${
                    stop.hub ? "text-amber-700/90" : "text-slate-700"
                  }`}
                >
                  {cityLabel}
                </span>
              )}

              {(stop.caption || stop.hub) && (
                <span
                  className={`${cityLabel ? "mt-0.5" : "mt-1.5"} text-[10px] font-semibold tracking-[0.12em] uppercase ${
                    stop.hub ? "text-amber-700/75" : "text-slate-500"
                  }`}
                >
                  {stop.caption ?? "Hub"}
                </span>
              )}
            </div>

            {idx < stops.length - 1 && (
              <div className="relative flex min-w-5 flex-1 flex-col items-center">
                {segmentLabels?.[idx] && (
                  <span className="absolute -top-4.5 truncate text-[10px] font-medium text-slate-500 tabular-nums">
                    {segmentLabels[idx]}
                  </span>
                )}
                <div className="route-dash relative h-3 w-full">
                  <span className="absolute top-1/2 left-0 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-slate-300" />
                  <span className="absolute top-1/2 right-0 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-slate-300" />
                  <span className="absolute top-1/2 left-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-sky-500 shadow-xs">
                    <Plane className="h-3 w-3 rotate-45" />
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
