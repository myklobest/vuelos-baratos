import { NextResponse } from "next/server";
import {
  dispatchScan,
  GithubApiError,
  GithubConfigError,
} from "@/lib/github";

/** Bloquea POST cross-site (defensa extra además de la cookie SameSite=Lax). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function handleScanRequest(
  request: Request,
  searchId: string | null
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }

  let quick = false;
  let forceNotify = false;
  try {
    const body = (await request.json()) as { quick?: unknown; force_notify?: unknown };
    quick = body?.quick === true;
    forceNotify = body?.force_notify === true;
  } catch {
    // Cuerpo vacío: valores por defecto (barrido completo, sin forzar alerta)
  }

  try {
    const result = await dispatchScan({ searchId, quick, forceNotify });
    return NextResponse.json({ ok: true, searchId, quick, ...result });
  } catch (err) {
    if (err instanceof GithubConfigError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 503 }
      );
    }
    if (err instanceof GithubApiError) {
      return NextResponse.json(
        { error: err.message, code: "github_error" },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "No se pudo contactar con GitHub. Inténtalo de nuevo en unos segundos." },
      { status: 502 }
    );
  }
}
