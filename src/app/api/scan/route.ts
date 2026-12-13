import { handleScanRequest } from "@/lib/scan-handler";

export const dynamic = "force-dynamic";

/** POST /api/scan — dispara un barrido de TODAS las búsquedas activas. */
export async function POST(request: Request) {
  return handleScanRequest(request, null);
}
