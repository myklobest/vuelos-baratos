# ESTADO.md — Cazador Personal de Vuelos Baratos

Última actualización: 2026-12-13 · **Proyecto completado (Fases 1 a 4 listas para producción)**

---

## 1. Qué se ha completado y probado

### Fase 1 — Motor + Datos (completada)
- **Esquema PostgreSQL (`supabase/schema.sql`)**: tablas `searches`, `deals`, `price_history`, vista `searches_overview`, tipos enumerados, restricciones de coherencia sin presupuesto obligatorio, índices, trigger `updated_at` y RLS activado sin políticas públicas.
- **Motor Python (`/worker/flight_engine`)**: Ryanair (`farfnd/v4`), Google Flights (`fast-flights==3.1.0` + manejo consentimiento UE + detección anti-bot), respaldo SerpApi opcional, cruce con Hub (*branch-and-bound*) y deep links directos (Google Flights, Ryanair, Skyscanner).

### Fase 2 — Supabase + Panel Web en Next.js (completada)
- **Proyecto Supabase**: `myklo.best@gmail.com's Project` (`lnfyjcfgacqgdqtbudtw`, región `eu-central-1`).
- **Aplicación Next.js 15** en puerto `3004` con login privado (`APP_PASSWORD`), dashboard de búsquedas, vista detalle con Top 5 + gráfica SVG, formulario flexible y API Routes protegidas.

### Fase 3 — Permisos Supabase + Mejoras UX/Ranking + Worker conectado + Alertas (completada)
- Permisos explícitos para `service_role`, modo Hub flexible (`0–5` / `0–2` días, `MIN_CONNECTION_MINUTES=210`), perfiles rápidos en 1 clic (`Cazachollos`, `Equilibrado`, `Más cómodo`), triple veredicto determinista (`cheapest`, `best_value`, `fastest`), filtro `excluded_airlines` y worker conectado a Supabase + Telegram + Resend opcional, verificado en local con envío real a Telegram.

### Fase 4 — Piloto automático en GitHub Actions + Despliegue en Vercel (completada)
- **GitHub Actions (`.github/workflows/flight-scanner.yml`)**:
  - Cron automático cada 6 horas (`0 */6 * * *`) + botón manual `workflow_dispatch` con opciones `quick` (`--quick`), `force_notify` (`--force-notify`) y `search_id` (`--search-id`).
  - Python 3.12 con caché de `pip` sobre `worker/requirements.txt`, `concurrency` para evitar solapamientos, permisos mínimos (`contents: read`) y pausas recomendadas para IPs de GitHub Actions (`GOOGLE_DELAY_MIN=8`, `GOOGLE_DELAY_MAX=20`).
  - Inputs manuales pasados vía variables de entorno para evitar inyección en shell.
- **Seguridad en git (`.gitignore`)**:
  - Bloquea `.env`, `.env.*` (manteniendo `!.env.example`), `worker/.venv/`, `worker/output/`, `.next/`, `node_modules/`, `.vercel/`, `*.tsbuildinfo` y logs.
- **Compilación de producción verificada**:
  - `npx tsc --noEmit` → `0` errores.
  - `npm run build` → compilación limpia de las 8 rutas y middleware (`0` warnings/errores).
- **Proyecto Vercel creado y configurado vía MCP**:
  - Proyecto: **`vuelos-baratos`** (`prj_u82L2WXLF4gsEh89myE72IMRdO8c`, framework `nextjs`, equipo `team_GDKw2rR185Ar3VRg2ho5QdtG`).
  - Variables de entorno ya creadas en Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (sensitive) y `APP_PASSWORD` segura de producción (sensitive).
- **Documentación de cierre (`README.md`)**:
  - Checklist de GitHub Secrets, variables de Vercel, configuración de subdominio por CNAME y comandos útiles de mantenimiento.

---

## 2. Archivos creados/actualizados en Fase 4 y decisiones técnicas

- `.github/workflows/flight-scanner.yml` — Workflow de rastreo automático cada 6h y manual.
- `.gitignore` — Endurecido para garantizar que ningún secreto ni artefacto local entra en git.
- `README.md` — Guía operativa concisa de despliegue, secretos, DNS y mantenimiento.
- `ESTADO.md` — Marcado como proyecto completado.

### Decisiones técnicas clave
1. **Inputs de `workflow_dispatch` saneados por `env`**: nunca se interpola `${{ inputs.* }}` directamente en `run:` para evitar inyección de comandos.
2. **Delays adaptados a GitHub Actions (`8–20 s` en Google)**: reduce riesgo de bloqueos/CAPTCHAs desde IPs compartidas de runners.
3. **Proyecto Vercel preconfigurado por MCP**: variables sensibles creadas directamente en Vercel sin exponer claves en el repositorio.

---

## 3. Variables de entorno requeridas

### Vercel (ya configuradas en `vuelos-baratos`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` *(sensitive)*
- `APP_PASSWORD` *(sensitive — distinta a la local)*

### GitHub Actions (añadir en *Settings → Secrets and variables → Actions*)
- Obligatorias: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- Opcionales: `RESEND_API_KEY`, `ALERT_EMAIL_TO`, `RESEND_FROM`, `SERPAPI_KEY`, `GOOGLE_PROXY`

---

## 4. Pasos finales del usuario para dejarlo 100% live

1. Inicializar git en local (aún no hay `.git`), crear el repositorio privado en GitHub y hacer `git push`.
2. Pegar los 4 secretos obligatorios en **GitHub → Settings → Secrets and variables → Actions** y probar una ejecución manual con `quick=true` y `force_notify=true`.
3. Conectar ese repositorio de GitHub al proyecto **`vuelos-baratos`** en Vercel (**Settings → Git → Connect Git Repository**) para lanzar el primer despliegue automático.
4. Añadir tu subdominio en **Vercel → Settings → Domains** y crear el registro `CNAME` exacto en tu proveedor DNS.
