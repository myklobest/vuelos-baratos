# Cazador Personal de Vuelos Baratos

Aplicación web privada (Next.js + Supabase) y motor de rastreo automático en Python (GitHub Actions + Telegram/Resend) para encontrar los vuelos más baratos con fechas flexibles y rutas opcionales con parada en Hub.

---

## Arquitectura rápida

- **Panel web:** Next.js 15 (App Router) + TypeScript + Tailwind CSS, protegido con `APP_PASSWORD` y desplegado en **Vercel**.
- **Base de datos:** **Supabase** (PostgreSQL con RLS activado; acceso exclusivo desde servidor y worker mediante `service_role`).
- **Rastreador automático:** Python 3.12 en `/worker`, ejecutado cada 6 horas y bajo demanda desde `.github/workflows/flight-scanner.yml`.
- **Alertas:** Telegram (con botones de enlace directo) y Resend opcional.

---

## 1. Secretos en GitHub Actions

En tu repositorio de GitHub ve a **Settings → Secrets and variables → Actions → New repository secret** y añade:

### Obligatorios
| Secret | Descripción |
| --- | --- |
| `SUPABASE_URL` | URL de tu proyecto Supabase (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta `service_role` de Supabase |
| `TELEGRAM_BOT_TOKEN` | Token del bot de `@BotFather` |
| `TELEGRAM_CHAT_ID` | ID numérico de tu chat de Telegram |

### Opcionales
| Secret | Descripción |
| --- | --- |
| `RESEND_API_KEY` | Clave API de Resend (si quieres también alertas por correo) |
| `ALERT_EMAIL_TO` | Dirección de correo destinataria |
| `RESEND_FROM` | Remitente verificado en Resend (por defecto `onboarding@resend.dev`) |
| `SERPAPI_KEY` | Respaldo opcional si Google bloquea la IP de GitHub Actions |
| `GOOGLE_PROXY` | Proxy HTTP opcional solo para Google (`http://user:pass@host:port`) |

> El workflow ya aplica retrasos conservadores para GitHub Actions (`GOOGLE_DELAY_MIN=8`, `GOOGLE_DELAY_MAX=20`, `RYANAIR_DELAY_MIN=2`, `RYANAIR_DELAY_MAX=5`).

---

## 2. Variables de entorno en Vercel

Proyecto Vercel: **`vuelos-baratos`** (ya creado y configurado vía MCP). En **Project Settings → Environment Variables** deben existir:

| Variable | Entornos | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Development | URL de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview | Clave `service_role` (marcada como Sensitive) |
| `APP_PASSWORD` | Production, Preview | Contraseña privada de acceso al panel (marcada como Sensitive) |

---

## 3. Conectar subdominio propio en Vercel (DNS)

1. En Vercel abre **`vuelos-baratos` → Settings → Domains → Add** y escribe tu subdominio (ej. `vuelos.tudominio.com`).
2. Vercel mostrará el registro DNS exacto asignado a tu proyecto. En tu proveedor DNS crea un registro **CNAME**:
   - **Tipo:** `CNAME`
   - **Nombre / Host:** `vuelos` *(el prefijo del subdominio)*
   - **Valor / Destino:** el destino exacto que te muestre Vercel (normalmente `<id>.vercel-dns-017.com` o `cname.vercel-dns.com`)
   - **TTL:** Automático / `300`
   - *(Si usas Cloudflare, deja el estado de proxy en **Solo DNS / nube gris** para emitir el certificado SSL sin conflictos).*
3. Pulsa **Refresh** en Vercel tras 1–5 minutos para confirmar DNS y certificado HTTPS automático.

---

## 4. Comandos útiles de mantenimiento

### Desarrollo y compilación local (Web)
```powershell
npm run dev           # Panel local en http://localhost:3004
npx tsc --noEmit      # Comprobar tipos TypeScript
npm run build         # Verificar compilación de producción
```

### Worker Python (rastreo local y pruebas)
```powershell
# Barrido completo de todas las búsquedas activas
worker\.venv\Scripts\python.exe worker\run_scan.py

# Barrido rápido + forzar envío a Telegram
worker\.venv\Scripts\python.exe worker\run_scan.py --quick --force-notify

# Probar solo una búsqueda concreta sin escribir en Supabase
worker\.venv\Scripts\python.exe worker\run_scan.py --search-id <UUID> --quick --dry-run

# Detectar tu TELEGRAM_CHAT_ID tras escribir /start al bot
worker\.venv\Scripts\python.exe worker\run_scan.py --detect-telegram-chat
```

### Ejecución manual desde GitHub Actions
En GitHub ve a **Actions → Cazador de Vuelos — Rastreo automático → Run workflow**. Puedes marcar `quick` (`--quick`), `force_notify` (`--force-notify`) o indicar un `search_id` concreto.
