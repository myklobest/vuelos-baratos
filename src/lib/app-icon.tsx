import { ImageResponse } from "next/og";

const PLANE_PATH =
  "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z";

/** Icono de la app (avión sobre degradado nocturno) renderizado a PNG. */
export function renderAppIcon(size: number, opts?: { maskable?: boolean }) {
  const maskable = opts?.maskable ?? false;
  const radius = maskable ? 0 : Math.round(size * 0.22);
  const glyph = Math.round(size * (maskable ? 0.46 : 0.56));

  return new ImageResponse(
    (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius,
          background:
            "radial-gradient(circle at 78% 18%, #38bdf8 0%, rgba(56,189,248,0) 55%), linear-gradient(145deg, #1e1b4b 0%, #0b1221 55%, #052e2b 100%)",
        }}
      >
        <svg
          width={glyph}
          height={glyph}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={PLANE_PATH} />
        </svg>
      </div>
    ),
    { width: size, height: size }
  );
}
