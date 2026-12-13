export const SESSION_COOKIE_NAME = "vuelos_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 días
const TOKEN_CONTEXT = "vuelos-baratos-session-v1";

function getAppPassword(): string {
  return process.env.APP_PASSWORD?.trim() ?? "";
}

export function isPasswordConfigured(): boolean {
  return getAppPassword().length > 0;
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`${TOKEN_CONTEXT}:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return toHex(sig);
}

export async function verifyPassword(inputPassword: string): Promise<boolean> {
  const expected = getAppPassword();
  if (!expected) return false;
  const enc = new TextEncoder();
  const [h1, h2] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(inputPassword)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  return timingSafeEqualString(toHex(h1), toHex(h2));
}

export async function createSessionToken(): Promise<string> {
  const secret = getAppPassword();
  if (!secret) {
    throw new Error("APP_PASSWORD no está configurado.");
  }
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `v1.${expiresAt}`;
  const signature = await signPayload(payload, secret);
  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = getAppPassword();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [version, expiresAtRaw, signature] = parts;
  if (version !== "v1") return false;

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;

  const expectedSig = await signPayload(`${version}.${expiresAtRaw}`, secret);
  return timingSafeEqualString(signature, expectedSig);
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
