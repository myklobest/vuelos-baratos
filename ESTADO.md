# ESTADO.md — Cazador Personal de Vuelos Baratos

Última actualización: 2026-12-13 · **Selector inteligente de aeropuertos (autocompletado estático global + nombres de ciudad en tarjetas) completado y verificado**

---

## 1. Qué se ha completado y probado

### Fases 1 a 4 (completadas previamente)
- **Fase 1:** Esquema SQL (`supabase/schema.sql`) + motor Python (`/worker/flight_engine`) con Ryanair, Google Flights (`fast-flights`), SerpApi opcional, cruce con Hub y deep links.
- **Fase 2:** Proyecto Supabase (`lnfyjcfgacqgdqtbudtw`, `eu-central-1`) + panel Next.js 15 protegido con `APP_PASSWORD`.
- **Fase 3:** Permisos `service_role`, modo Hub flexible, triple veredicto determinista (`cheapest`, `best_value`, `fastest`), filtro `excluded_airlines` y alertas Telegram + Resend opcional.
- **Fase 4:** Workflow `.github/workflows/flight-scanner.yml` (cron cada 6h + `workflow_dispatch`), `.gitignore` endurecido y proyecto Vercel **`vuelos-baratos`** (`prj_u82L2WXLF4gsEh89myE72IMRdO8c`).

### Fase 5 — Botón "Buscar ahora" + Fix de estado + Rediseño visual premium + PWA (completada y verificada)
1. **Botón "Buscar ahora" en la nube (móvil y escritorio):**
   - Endpoints protegidos (sesión `APP_PASSWORD` + validación mismo origen):
     - `POST /api/searches/[id]/scan` — dispara `.github/workflows/flight-scanner.yml` para una búsqueda concreta (`search_id`, `quick`, `force_notify`).
     - `POST /api/scan` — dispara el barrido de todas las búsquedas activas.
     - `GET /api/scan/status` — polling ligero que consulta `last_run_at` en Supabase y el estado del run en GitHub Actions.
   - Integración en la UI (`useScanRunner` + `ScanButton`):
     - Botón principal `"Buscar ahora"` + `"Rápido"` en `/searches/[id]`.
     - Botón global `"Buscar todas ahora"` en la cabecera del dashboard `/` y botón rápido `"Buscar"` en cada tarjeta.
     - Estado en vivo (`"Enviando orden…"`, `"En cola en GitHub Actions…"`, `"Buscando vuelos en la nube…"`) con cronómetro, persistencia en `localStorage` y polling cada 10s hasta que cambia `last_run_at`, refrescando los resultados solos (`router.refresh()`).
     - Si falta `GITHUB_PAT`, devuelve HTTP `503` con código `missing_github_pat` y muestra un aviso claro y descartable en la UI.
2. **Fix del bug de estado en cabecera (`/searches/[id]` y `/`):**
   - `resolveRunStatus` en `src/lib/format.ts` evita la contradicción `"(Sin resultados)"` cuando existen ofertas guardadas en `deals` o `lowest_price_seen` actualizado: muestra `"Sin novedades"` con nota aclaratoria de cuándo son las ofertas visibles (o `"OK"` si las ofertas pertenecen al último barrido).
   - Verificado en vivo sobre datos reales de Supabase (`ASTURIAS - COLONIA` muestra `374,94 €` y `Sin novedades` en vez de `Sin resultados`).
3. **Rediseño visual premium (móvil primero + PWA):**
   - Modo oscuro nocturno por defecto (`.dark` sin parpadeo inicial mediante script en `<head>`) con toggle a modo claro en `Navbar` y `/login`.
   - Tipografía `Geist` + `Geist Mono`, números tabulares (`tabular-nums`), superficies `.glass`, bordes luminosos `.glow-border` y tarjetas estilo tarjeta de embarque (`RouteLine`: `OVD ── ✈ ── ALC ── ✈ ── CGN`, muescas laterales y desglose de tramos).
   - Medallas claras (`Récord`, `Más barato`, `Mejor equilibrio`, `Más corto`) en `DealCard`.
   - Gráfica interactiva `PriceHistoryChart` con línea de récord histórico, tendencia y tooltip táctil/hover.
   - PWA lista para instalar en móvil: `/manifest.webmanifest` (`src/app/manifest.ts`), icono vectorial `public/icon.svg` e iconos PNG prerenderizados (`192x192`, `512x512`, `maskable-512`, `apple-touch-icon 180x180`) permitidos en `middleware.ts`.
   - Intactos: `APP_PASSWORD`, API routes existentes, Supabase y lógica del formulario (`SearchForm`).
4. **Verificación completada:**
   - `npx tsc --noEmit` → `0` errores.
   - `npm run build` → `0` errores (todas las rutas, iconos estáticos, manifest y middleware compilados).
   - Comprobación real en navegador sobre `http://localhost:3004` en escritorio (`1280×800`) y móvil (`390×844`): 0 errores de consola, 0 desbordamiento horizontal, login OK, dark/light toggle OK, gráfica interactiva OK, aviso `GITHUB_PAT` OK, `/manifest.webmanifest` y `/icons/icon-192.png` HTTP 200.

### Mejora — Selector de aeropuertos con autocompletado global sin APIs externas (completada y verificada)
1. **Catálogo estático global (`src/data/airports.ts`):**
   - 670 aeropuertos comerciales únicos sin duplicados (toda la red de España, Europa completa —Alemania, Italia, Reino Unido, Portugal, Francia, nórdicos, centro y este—, Latinoamérica y Centroamérica —incluyendo El Salvador `SAL`, Costa Rica `SJO`/`LIR`, Guatemala `GUA`, México, Colombia, etc.—, Norteamérica y hubs principales de Asia, Oriente Medio, África y Oceanía).
   - Cada entrada incluye `iata`, `city` (en español), `airport`, `country` (en español), `aliases` opcionales (ej. `"Oviedo"/"Gijón"` para `OVD`, `"Pekín"/"Beijing"` para `PEK`, `"Colonia"/"Cologne"` para `CGN`, `"Comalapa"/"SLV"` para `SAL`) y marca `major` para priorización.
   - Motor local `searchAirports` insensible a tildes y mayúsculas, con detección automática de país y lista `countryMajorCodes`, más búsqueda O(1) (`AIRPORT_BY_IATA`, `getAirport`, `getAirportCityLabel`).
2. **Autocompletado instantáneo en `src/components/IataChipInput.tsx`:**
   - Activado automáticamente para entradas de aeropuertos (`maxLength === 3`), manteniendo intacto el modo de aerolíneas (`maxLength === 2`).
   - Navegable por teclado (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`, `Backspace`) y táctil en móvil, adaptado al tema oscuro/claro.
   - Al buscar un país (ej. `"Alemania"`, `"España"`), muestra cabecera con total de aeropuertos, formato **`CGN`** `Colonia / Bonn (Alemania)` y botón rápido `"Añadir principales"` para añadir en 1 clic los principales del país.
   - Si se teclea un código IATA de 3 letras fuera del catálogo (ej. `QWE` o `SLV`), permite añadirlo manualmente mostrando el aviso `"Código personalizado (verifica que el IATA sea correcto)"` tanto en el desplegable como bajo el campo y en el chip en tono ámbar.
   - Los chips seleccionados muestran el código IATA junto al nombre real de la ciudad (ej. `SAL San Salvador`, `OVD Asturias`, `CGN Colonia / Bonn`).
3. **Nombres de ciudad en tarjetas de embarque (`RouteLine.tsx` y `DealCard.tsx`):**
   - `RouteLine.tsx` resuelve y muestra automáticamente el nombre real de la ciudad bajo cada código IATA (con compactación segura `+N` para rutas con muchos aeropuertos).
   - `DealCard.tsx` muestra también el trayecto con nombres de ciudad (`Asturias → Alicante`) en el desglose de tramos.
4. **Verificación completada:**
   - `npx tsc --noEmit` → `0` errores.
   - `npm run build` → `0` errores (First Load JS ~139–143 kB).
   - Comprobación en navegador sobre `http://localhost:3004` buscando `"El Salvador"` (`SAL`), `"Alemania"` (25 aeropuertos, `CGN Colonia / Bonn`, botón `"Añadir principales"`), `"Asturias"` (`OVD`), `"SLV"` (sugiere `SAL` + opción manual con aviso) y `"QWE"` (aviso personalizado), verificando modo oscuro/claro, tarjetas del dashboard/detalle y vista móvil (`390×844`) con 0 errores de consola y 0 desbordamiento horizontal.

---

## 2. Archivos creados/modificados en Fase 5 y decisiones técnicas

### Nuevos archivos
- `src/data/airports.ts` — Catálogo estático global (670 aeropuertos únicos en español + aliases) con búsqueda instantánea sin tildes/mayúsculas, detección de país y resolución `IATA → ciudad`.
- `src/lib/github.ts` — Cliente REST de GitHub (`workflow_dispatch` con `return_run_details: true`, `X-GitHub-Api-Version: 2026-03-10` y consulta de runs).
- `src/lib/scan-handler.ts` — Manejador común para los endpoints `/api/scan` y `/api/searches/[id]/scan` con comprobación `isSameOrigin` y errores claros.
- `src/app/api/scan/route.ts` — `POST /api/scan`.
- `src/app/api/scan/status/route.ts` — `GET /api/scan/status`.
- `src/app/api/searches/[id]/scan/route.ts` — `POST /api/searches/[id]/scan`.
- `src/hooks/useScanRunner.ts` — Estado en vivo, cronómetro, persistencia en `localStorage` y polling cada 10s.
- `src/components/ScanButton.tsx` — Variantes `hero`, `bar` y `compact` + `StatusPanel`.
- `src/components/RouteLine.tsx` — Visualización de ruta tipo tarjeta de embarque (`OVD ── ✈ ── ALC ── ✈ ── CGN`).
- `src/components/DealCard.tsx` — Tarjeta de oferta tipo tarjeta de embarque con medallas, tramos y deep links.
- `src/components/ThemeToggle.tsx` — Conmutador oscuro/claro persistido en `localStorage` (`vb-theme`).
- `src/app/manifest.ts` — Web App Manifest (`/manifest.webmanifest`).
- `src/lib/app-icon.tsx` + `src/app/icons/{icon-192,icon-512,maskable-512,apple-touch-icon}.png/route.tsx` + `public/icon.svg` — Iconos PWA.

### Archivos actualizados
- `src/app/globals.css`, `src/app/layout.tsx`, `src/middleware.ts` — Tema oscuro por defecto, utilidades visuales (`.glass`, `.glow-border`, `.route-dash`, `.shimmer`), fuentes Geist, metadatos PWA y acceso libre a manifest/iconos.
- `src/lib/format.ts` — `resolveRunStatus` y utilidades de formato para tramos/horas/deep links.
- `src/components/IataChipInput.tsx`, `src/components/RouteLine.tsx`, `src/components/DealCard.tsx`, `src/components/SearchForm.tsx` — Selector de aeropuertos con autocompletado por país/ciudad/IATA, botón rápido "Añadir principales", aviso de código personalizado y nombres de ciudad en chips y tarjetas de embarque.
- `src/components/Navbar.tsx`, `src/components/DashboardClient.tsx`, `src/components/SearchDetailClient.tsx`, `src/components/PriceHistoryChart.tsx`, `src/app/login/page.tsx`, `src/app/page.tsx`, `src/app/searches/[id]/page.tsx`, `src/app/searches/new/page.tsx`, `src/app/searches/[id]/edit/page.tsx`.
- `.env.example` — Añadidas `GITHUB_PAT`, `GITHUB_REPO_OWNER`, `GITHUB_REPO_NAME`.

---

## 3. Variables de entorno requeridas

### Vercel (`vuelos-baratos` → Settings → Environment Variables)
- Ya configuradas:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY` *(sensitive)*
  - `APP_PASSWORD` *(sensitive)*
- **Añadir para activar el botón "Buscar ahora":**
  - `GITHUB_PAT` *(sensitive — Fine-grained PAT con permiso `Actions: Read and write` sobre `myklobest/vuelos-baratos`)*
  - `GITHUB_REPO_OWNER` = `myklobest` *(opcional, valor por defecto en código)*
  - `GITHUB_REPO_NAME` = `vuelos-baratos` *(opcional, valor por defecto en código)*

### GitHub Actions (`Settings → Secrets and variables → Actions`)
- Obligatorias: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- Opcionales: `RESEND_API_KEY`, `ALERT_EMAIL_TO`, `RESEND_FROM`, `SERPAPI_KEY`, `GOOGLE_PROXY`

---

## 4. Siguiente paso exacto para dejarlo 100% operativo en producción

1. Crear el **Fine-grained Personal Access Token** en GitHub (`Settings → Developer settings → Personal access tokens → Fine-grained tokens`) limitado al repositorio `myklobest/vuelos-baratos` con permiso **Actions: Read and write** (y **Metadata: Read-only**, obligatorio por GitHub).
2. Añadir `GITHUB_PAT` (y opcionalmente `GITHUB_REPO_OWNER=myklobest` y `GITHUB_REPO_NAME=vuelos-baratos`) en **Vercel → proyecto `vuelos-baratos` → Settings → Environment Variables** (Production y Preview).
3. Hacer `git add`, `git commit` y `git push origin main` para desplegar automáticamente la Fase 5 en Vercel.
4. En el móvil (Safari iOS → Compartir → *Añadir a pantalla de inicio*, o Chrome Android → *Instalar aplicación*), instalar el panel como PWA y probar el botón **Buscar ahora**.
