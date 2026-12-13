import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isPasswordConfigured,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!isPasswordConfigured()) {
    return NextResponse.json(
      { error: "APP_PASSWORD no está configurado en el servidor." },
      { status: 500 }
    );
  }

  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const password = String(body.password ?? "");
  const valid = await verifyPassword(password);
  if (!valid) {
    return NextResponse.json({ error: "Contraseña incorrecta." }, { status: 401 });
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...getSessionCookieOptions(),
    value: token,
  });
  return response;
}
