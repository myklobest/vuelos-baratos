import { Plane } from "lucide-react";

export interface RouteStop {
  code: string;
  caption?: string | null;
  hub?: boolean;
}

interface RouteLineProps {
  stops: RouteStop[];
  size?: "md" | "lg";
  /** Texto pequeño sobre cada tramo (p. ej. fecha u hora) */
  segmentLabels?: (string | null | undefined)[];
}

/** Ruta estilo tarjeta de embarque: OVD ── ✈ ── ALC ── ✈ ── CGN */
export function RouteLine({ stops, size = "md", segmentLabels }: RouteLineProps) {
  const codeCls =
    size === "lg"
      ? "text-[1.7rem] sm:text-4xl"
      : "text-xl sm:text-2xl";

  return (
    <div className="flex w-full items-center gap-2 sm:gap-3">
      {stops.map((stop, idx) => (
        <div
          key={`${stop.code}-${idx}`}
          className={`flex items-center gap-2 sm:gap-3 ${idx < stops.length - 1 ? "min-w-0 flex-1" : "shrink-0"}`}
        >
          <div className="flex shrink-0 flex-col items-start leading-none">
            <span
              className={`font-mono font-semibold tracking-tight tabular-nums ${codeCls} ${
                stop.hub ? "text-amber-700" : "text-slate-900"
              }`}
            >
              {stop.code}
            </span>
            {(stop.caption || stop.hub) && (
              <span
                className={`mt-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${
                  stop.hub ? "text-amber-700/80" : "text-slate-500"
                }`}
              >
                {stop.caption ?? "Hub"}
              </span>
            )}
          </div>

          {idx < stops.length - 1 && (
            <div className="relative flex min-w-6 flex-1 flex-col items-center">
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
      ))}
    </div>
  );
}
