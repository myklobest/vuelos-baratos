import { NextResponse } from "next/server";
import { handleScanRequest } from "@/lib/scan-handler";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST /api/searches/[id]/scan — dispara un barrido solo de esta búsqueda. */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID de búsqueda inválido." }, { status: 400 });
  }
  return handleScanRequest(request, id.toLowerCase());
}
