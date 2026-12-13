import { renderAppIcon } from "@/lib/app-icon";

export const dynamic = "force-static";

export function GET() {
  // iOS aplica su propia máscara redondeada: se entrega cuadrado completo
  return renderAppIcon(180, { maskable: true });
}
