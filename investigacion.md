# investigacion.md — Rastreador personal de vuelos baratos (Python + GitHub Actions + Next.js) · Estado verificado a 13-dic-2026

La combinación que mejor funciona hoy a coste 0 € es esta: los **endpoints públicos `farfnd/v4` de Ryanair** para las rutas que opera Ryanair (ALC–CGN sí; **OVD–ALC no, la opera Volotea**), **`fast-flights` 3.1.0** (Google Flights por protobuf `tfs`) para cualquier otra ruta, y **SerpApi Free (250 búsquedas/mes)** como verificador de respaldo cuando Google bloquee la IP de GitHub Actions. Todo se ejecuta en un cron de GitHub Actions con muestreo de fechas por calendario y los resultados se guardan como JSON en el repo.

## TL;DR

- **Fuentes de precio viables hoy (dic-2026):** (1) Ryanair `farfnd/v4` (`cheapestPerDay`, `oneWayFares`, `roundTripFares`): funciona sin clave, sin cookies y desde runners de GitHub, pero solo cubre Ryanair y cotiza por adulto. (2) `fast-flights` 3.1.0 (18-ago-2026): soporta `Passengers(adults, children, infants_in_seat, infants_on_lap)` e ida/vuelta, pero desde IPs de nube puede recibir la página de consentimiento o la de detección de bots de Google. (3) SerpApi Google Flights: 250 búsquedas/mes gratis con 50/hora; las caché y las fallidas no cuentan. Amadeus Self-Service **cerró el 17-jul-2026** y Kiwi Tequila funciona **solo por invitación desde el 30-may-2024**.
- **Rutas del usuario:** ALC–CGN la opera Ryanair (FR1356, activo en dic-2026), así que conviene usar su API de calendario. OVD–ALC **no es de Ryanair**: el directo lo opera **Volotea** (V7 3584) y Vueling solo llega vía BCN. Para esa ruta hay que usar Google Flights (fast-flights/SerpApi) y enlaces a Google Flights o Skyscanner.
- **Deep links fiables:** Google Flights con `tfs` en protobuf (el campo 8 codifica cada pasajero: 1 adulto, 2 niño, 3 bebé con asiento, 4 bebé en brazos). Ryanair con `/trip/flights/select?adults=&teens=&children=&infants=&dateOut=&dateIn=&isReturn=true&originIata=&destinationIata=`. Skyscanner con `adultsv2=2&childrenv2=5|8` (edades separadas por `|`, según la documentación oficial de Skyscanner). El cron recomendado es `17 */6 * * *` (evita el minuto 0), con jitter, backoff y commit del JSON, que además mantiene vivo el workflow frente a la regla de 60 días.

---

## Key Findings

| # | Hallazgo | Estado | Fecha de la fuente |
|---|---|---|---|
| 1 | `fast-flights` última versión **3.1.0** (PyPI, 18-ago-2026); 3.0 el 13-jun-2026, 3.0.1 el 15-jun, 3.0.2 el 17-jun; 3.0rc0 el 27-ago-2025; 2.2 el 8-mar-2025 | ✅ Verificado | PyPI / libraries.io, 2026\[1\] |
| 2 | Repo AWeirdDev/flights: ~2.1k estrellas, 258 forks, 20 issues abiertos, 14 PRs abiertos, rama `dev` | ✅ Verificado | GitHub, dic-2026\[2\] |
| 3 | API v3: `FlightQuery`, `create_query`, `get_flights`, `Passengers`, filtros (`max_stops`, `airlines`, horarios, `max_price`, `currency`, equipaje), parámetro `proxy=` e integraciones `SearchApi` y `BrightData` | ✅ Verificado (README) | dic-2026 |
| 4 | El README de fast-flights dice literalmente que "normalmente necesitarás un proxy para evitar la detección de bots de Google" | ✅ Verificado | README dic-2026\[2\] |
| 5 | Issue #70 (jul-2025): desde servidores se recibe la página de consentimiento/idioma o de detección de bots en lugar de vuelos | ✅ Verificado | GitHub jul-2025\[3\] |
| 6 | Issue #60 (abierto, may-2025): "in round-trip flights, i cant get return flight" | ✅ Verificado | GitHub\[4\] |
| 7 | Issue #97 (feb-2026): no devuelve combinaciones *self-transfer* y hay discrepancias de precio frente al navegador | ✅ Verificado | GitHub feb-2026\[5\] |
| 8 | Ryanair `farfnd/v4` responde a un runner de GitHub en 0,42 s con el mismo JSON que en local; Wizz Air redirige a un reto AWS WAF | ✅ Verificado (medición de un tercero) | PR en GitHub, 24-oct-2026\[6\] |
| 9 | Ryanair `booking/v4/.../availability` exige la cookie `fr-correlation-id` (cualquier valor) y una cabecera `client-version` igual al build web vigente; si no coincide devuelve **409 "Availability declined"** | ✅ Verificado (README de 2BAD/ryanair) | dic-2026\[7\]\[8\] |
| 10 | `ryanair-py` (cohaolain): última versión **3.0.0 del 18-sep-2023**, sin releases desde entonces | ✅ Verificado | PyPI\[9\] |
| 11 | OVD–ALC: directo solo con **Volotea** (V7 3584); ALC–CGN con Ryanair (FR1356 operando el 7-dic-2026) | ✅ Verificado | 2026\[10\] |
| 12 | SerpApi Free: 250 búsquedas/mes, 50/hora; las cacheadas, con error y fallidas no cuentan | ✅ Verificado (Katteb, sobre la página de precios de SerpApi a 16-oct-2026) | oct 2026 |
| 13 | Amadeus Self-Service dado de baja el **17-jul-2026** y SDKs archivados ese día; anuncio de PhocusWire del 9-feb-2026 | ✅ Verificado | 2026\[11\]\[12\]\[13\] |
| 14 | Kiwi Tequila: "Any new partnerships on the Tequila platform will be on an invitation only basis" (30-may-2024) | ✅ Verificado | 2024, revisado en 2026\[14\] |
| 15 | GitHub Actions: los repos públicos con runners estándar son gratis sin límite; los privados en plan Free tienen 2.000 min/mes; Linux 2-core cuesta $0,006/min desde el 1-ene-2026; el cargo de $0,002/min a runners self-hosted está **aplazado** | ✅ Verificado | GitHub changelog y documentación, nov-2026\[15\]\[16\]\[17\] |
| 16 | En repos públicos los workflows programados se desactivan tras 60 días sin actividad | ✅ Verificado (GitHub Docs) | 2026\[18\] |

---

## Details

### 1. Fuente A — `fast-flights` (Google Flights, gratis, scraping)

**Estado (verificado a dic-2026)**
- PyPI `fast-flights` **3.1.0** (18-ago-2026). Instala con `pip install fast-flights==3.1.0` (fija la versión: la API cambió por completo entre v2 y v3).
- La v3 dejó de parsear HTML y pasó a extraer los datos de JavaScript embebido ("v3.0rc0 – Uses JavaScript data instead"; "v3.0 – Polished new API").\[2\]
- La documentación v3 está en `https://flights.aweird.me/docs/` (antes `aweirddev.github.io/flights`). Ojo: algunas páginas de docs mezclan nombres de v2 (`flight_data=`) y v3 (`flights=`). Fíate del README.
- **Modos de fetch** `common` / `fallback` / `force-fallback` / `local` / `bright-data`: pertenecen a la **API v2** (`get_flights(..., fetch_mode=...)`, con Playwright serverless o local desde v2.2). En el README v3 ya no aparece `fetch_mode`. Ha sido sustituido por `proxy=` y por `integration=BrightData(zone=...)` o `integration=SearchApi()`. ⚠️ No he podido confirmar si v3.1.0 conserva algún modo Playwright. No programes contra `fetch_mode` sin comprobarlo con `help(get_flights)`.

**Pasajeros (verificado en la documentación)**
```python
Passengers(adults=2, children=1, infants_in_seat=0, infants_on_lap=0)
```
- La suma no puede pasar de 9 y debe haber al menos 1 adulto por cada bebé en brazos.\[19\]
- **No se indican edades**: Google Flights solo distingue tipos (niño 2–11, bebé con asiento, bebé en brazos). Si tus niños tienen 5 y 8 años, usa `children=2`.\[20\]

**Ida y vuelta**
- Usa `trip="round-trip"` con **dos `FlightQuery`** (ida y vuelta). Así lo indica la documentación: "for round-trip trips, you'll need to specify more than one FlightQuery".\[19\]
- **Precio del viaje completo:** en ida/vuelta Google lista las **opciones de ida con el precio total del viaje** (ida más la vuelta más barata que Google empareja). Un PR de oct-2026 en otro proyecto lo documenta así: el "round trip total" es la ida más la vuelta más barata que Google empareja con ella, y la vuelta concreta solo aparece en `/travel/flights/search` y `/booking`.\[21\] El issue #60 confirma que fast-flights no devuelve el vuelo de vuelta. **Conclusión:** el precio sirve como "precio desde" del viaje completo para todos los pasajeros, pero no identifica la vuelta. Abre el deep link para elegirla.
- El filtro `airlines` solo se aplica en el primer tramo (lo dice la documentación).\[19\]

**Bloqueos y consentimiento de cookies en la nube**
- Issue #70 (jul-2025): "bot returns googles consent/language selection page rather than flight data". Las soluciones propuestas en el hilo eran el modo Playwright (que pulsa "Accept all"), generar cookies de consentimiento con la API de cookies (v2), fijar idioma y moneda acordes a la región, o usar proxy/Bright Data.\[3\]
- Los runners de GitHub son IPs de Azure (centro de datos). Espera de forma intermitente: (a) redirección a `consent.google.com` (más probable si la petición se percibe como UE), (b) `/sorry/index` con 429 por "traffic anomaly".\[22\] El patrón práctico es detectar la respuesta, no reintentar en bucle, registrar `blocked` en el JSON y recurrir a SerpApi.
- ⚠️ **Incierto:** si en v3 sigue existiendo un parámetro `cookies=` para inyectar `SOCS`/`CONSENT`. En v2 existía (`get_flights(filter, cookies=cookies)`). Compruébalo en el código instalado antes de usarlo.
- Issue #97 (feb-2026): faltan vuelos *self-transfer* y en un caso el precio salió 61 % más caro que en el navegador (CMN–DXB).\[5\] Para rutas domésticas directas como OVD–ALC el impacto es menor, pero valida los mínimos con SerpApi.

**Alternativas open-source (comparadas a dic-2026)**

| Proyecto | Estado | Veredicto |
|---|---|---|
| `AWeirdDev/flights` (fast-flights) 3.1.0 | Activo (releases jun–ago 2026), 2.1k ★ | **Usar** |
| `faster-flights` 3.8.0 (PyPI, 9-jul-2026) | Fork con 0 estrellas y 0 contribuidores visibles\[23\] | No usar (riesgo de mantenimiento y de cadena de suministro) |
| `fast-flights-cloud` v0.1.0 (retracn) | Misma interfaz pero redirige a un actor de Apify (de pago)\[24\] | Solo si aceptas pagar Apify |
| `fast-flights-ts` (decocms) | Port a TypeScript, con reintentos y backoff\[25\] | Útil si algún día mueves el motor a Node |
| `hugoglvs/google-flights-scraper` (Playwright) | Lento y pesado\[2\] | No recomendado en Actions |
| Construir tú mismo el `tfs` (ver §4) | Solo para deep links | **Usar para enlaces** |

**Snippet mínimo (v3.1.0)**
```python
# pip install fast-flights==3.1.0
from fast_flights import FlightQuery, Passengers, create_query, get_flights

query = create_query(
    flights=[
        FlightQuery(date="2027-03-10", from_airport="OVD", to_airport="ALC", max_stops=0),
        FlightQuery(date="2027-03-17", from_airport="ALC", to_airport="OVD", max_stops=0),
    ],
    seat="economy",
    trip="round-trip",
    passengers=Passengers(adults=2, children=2),
    language="es",
    currency="EUR",
)
res = get_flights(query)          # admite proxy="http://user:pass@host:port"
for f in res:                     # ⚠️ atributos: inspecciona con dir(f); el port TS expone price, airlines, flights
    print(f)
```

### 2. Fuente B — Ryanair (endpoints públicos no oficiales)

**¿Qué rutas son de Ryanair?**
- **ALC–CGN / CGN–ALC:** sí. FR1356 ALC→CGN operaba el 7-dic-2026.\[26\] Según la nota de prensa de Ryanair del 21-oct-2026, la aerolínea opera en ALC en invierno 2026/27 "79 rutas" y más de 3,3 millones de asientos, en su mayor parte con 15 aviones basados.
- **OVD–ALC:** **no**. Volotea es la única aerolínea con directo OVD–ALC (V7 3584; según aeropuerto-alicante-elche.com y TodoAlicante, jul-2026, desde el 25-oct-2026 Volotea pasa "de seis a siete vuelos semanales, operando diariamente" con un Airbus A320 de 180 plazas). Vueling ofrece conexiones vía BCN. No he encontrado una API pública documentada de Volotea, así que para esta ruta usa Google Flights.

**Endpoints que funcionan en 2026 (sin clave ni cookies)**

Host: `https://www.ryanair.com/api/farfnd/v4/...` (también `https://services-api.ryanair.com/farfnd/v4/...`).

1) **Calendario de precio mínimo por día (el más útil para fechas flexibles)**. Basta 1 petición por mes y sentido:
```
GET https://www.ryanair.com/api/farfnd/v4/oneWayFares/ALC/CGN/cheapestPerDay?outboundMonthOfDate=2027-03-01&currency=EUR
GET https://www.ryanair.com/api/farfnd/v4/roundTripFares/ALC/CGN/cheapestPerDay?outboundMonthOfDate=2027-03-01&inboundMonthOfDate=2027-03-01
```
Hay una prueba real del 4-sep-2026 (`BCN/BGY`, oct-2026): HTTP 200 con 31 días con tarifa, "Keyless, CORS open, one request per month".\[27\] En la variante de ida/vuelta, `currency=EUR` es probable pero no está confirmado.

2) **Tarifa más barata en una ventana (ida)**:
```
GET https∶//www·ryanair.com/api/farfnd/v4/oneWayFares?departureAirportIataCode=ALC&arrivalAirportIataCode=CGN&outboundDepartureDateFrom=2027-03-01&outboundDepartureDateTo=2027-03-31&currency=EUR&market=es-es
```
Devuelve **una sola tarifa por ruta** para toda la ventana, no una por día.\[27\]

3) **Ida y vuelta en ventana con duración de estancia** (parámetros copiados de URLs reales de 2025):
```
GET https://www.ryanair.com/api/farfnd/v4/roundTripFares?departureAirportIataCode=ALC&arrivalAirportIataCode=CGN
    &outboundDepartureDateFrom=2027-03-01&outboundDepartureDateTo=2027-03-31
    &inboundDepartureDateFrom=2027-03-03&inboundDepartureDateTo=2027-04-10
    &durationFrom=5&durationTo=9&market=es-es&adultPaxCount=1&searchMode=ALL
    &outboundDepartureTimeFrom=00:00&outboundDepartureTimeTo=23:59
    &inboundDepartureTimeFrom=00:00&inboundDepartureTimeTo=23:59
```
Admite además `outboundDepartureDaysOfWeek=THURSDAY`.\[28\]

**Pasajeros en `farfnd`:** solo existe `adultPaxCount`. No hay niños ni adolescentes, y el precio es **por persona**. Para una familia, multiplica por el número de pasajeros con asiento como **estimación**. ⚠️ No he verificado en esta investigación la política exacta de precio infantil de Ryanair. Confirma el total en el deep link.

4) **Disponibilidad detallada (`booking/v4`)**: funciona con condiciones.
```
GET https://www.ryanair.com/api/booking/v4/es-es/availability?ADT=2&TEEN=0&CHD=2&INF=0
    &Origin=ALC&Destination=CGN&promoCode=&IncludeConnectingFlights=false
    &DateOut=2027-03-10&DateIn=2027-03-17&FlexDaysBeforeOut=2&FlexDaysOut=2
    &FlexDaysBeforeIn=2&FlexDaysIn=2&RoundTrip=true&IncludePrimeFares=false&ToUs=AGREED
Cookie: fr-correlation-id=<uuid cualquiera>
client-version: <build web vigente, p. ej. 3.197.0>
```
- Sin la cookie y la cabecera devuelve **409 "Availability declined"**. El build cambia con cada despliegue del frontend, así que ante un 409 hay que extraer la versión actual de ryanair.com y reintentar.\[8\] Es el patrón de `2BAD/ryanair` (npm `@2bad/ryanair` 8.1.0, mantenido en 2026), cuyo README dice: "The other endpoints (airports, fares, flight dates, schedules) don't need any auth".\[7\]
- **Recomendación:** no lo uses en el cron. Basta `farfnd` más el deep link. Si lo necesitas, úsalo solo para 1–2 combinaciones finalistas.

**Bloqueos y rate limits**
- Hay evidencia directa de que `farfnd` responde desde runners de GitHub (PR del 24-oct-2026). Una guía SEO de scraping (Scraperly, 2026) habla de Cloudflare y de límites "1–5 req/min por IP".\[8\] Es una fuente de calidad media, pero sirve como techo prudente: **≤1 petición cada 3–5 s y pocas decenas por ejecución**.
- Ante 403, 429 o un reto: registrar `blocked` y **parar**, sin rotar identidad.\[8\]
- **Legal:** las condiciones de Ryanair prohíben la extracción automatizada con fines comerciales, y Ryanair litiga (CJEU *Ryanair v PR Aviation*, 2015).\[8\] Para uso personal y de bajo volumen el riesgo práctico es bajo, pero no redistribuyas los datos.

**`ryanair-py`**: la 3.0.0 es de sep-2023 y no ha tenido releases desde entonces. Solo ofrece `get_cheapest_flights` y `get_cheapest_return_flights` (como mucho 1 vuelo por destino), y la función de disponibilidad de la 2.3.0 desapareció.\[9\]\[29\] **No la uses como dependencia**: llamar a `farfnd` directamente con `httpx` son 20 líneas y controlas reintentos y parámetros.

**Snippet mínimo Ryanair (calendario)**
```python
import httpx, random, time

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
BASE = "https://www.ryanair.com/api/farfnd/v4"

def cheapest_per_day(orig, dest, month_first_day, client):
    url = f"{BASE}/oneWayFares/{orig}/{dest}/cheapestPerDay"
    for attempt in range(4):
        r = client.get(url, params={"outboundMonthOfDate": month_first_day, "currency": "EUR"})
        if r.status_code == 200:
            fares = r.json()["outbound"]["fares"]
            return {f["day"]: (f["price"] or {}).get("value") for f in fares if not f.get("unavailable")}
        if r.status_code in (403, 409):      # bloqueo/reto: no insistir
            return {"_blocked": r.status_code}
        time.sleep((2 ** attempt) + random.uniform(0, 1.5))   # 429/5xx: backoff exponencial
    return {"_error": "max_retries"}

with httpx.Client(headers={"User-Agent": UA, "Accept": "application/json",
                           "Accept-Language": "es-ES,es;q=0.9"}, timeout=30) as c:
    ida = cheapest_per_day("ALC", "CGN", "2027-03-01", c); time.sleep(random.uniform(3, 6))
    vuelta = cheapest_per_day("CGN", "ALC", "2027-03-01", c)
```
⚠️ La estructura `outbound.fares[].day/price.value/unavailable` procede de proyectos que consumen el endpoint. Valídala con un `print(r.json())` la primera vez.

### 3. Fuente C — APIs con capa gratuita (estado dic-2026)

| Servicio | Gratis real | ¿Tarjeta? | Pasajeros | Ida/vuelta | Fiabilidad del precio | Estado |
|---|---|---|---|---|---|---|
| **SerpApi – Google Flights** | **250 búsquedas/mes**, 50/hora; las caché (1 h), fallidas y con error no cuentan | No exigida (según comparativas de ago-2026) | `adults`, `children`, `infants_in_seat`, `infants_on_lap` (sin edades) | `type=1` ida/vuelta, `2` solo ida, `3` multidestino | Alta: refleja Google; `deep_search=true` da resultados idénticos al navegador (más lento) | ✅ Activo\[30\]\[31\]\[32\]\[33\] |
| **SearchApi.io – Google Flights** | **100 peticiones una sola vez** al registrarse; después desde $40/mes | No | Igual que Google (adults, children, infants…) | Sí | Alta | ✅ Activo (patrocina fast-flights y tiene integración nativa)\[34\]\[35\] |
| **Travelpayouts / Aviasales Data API** | Gratis con token de afiliado, con límites por minuto | No | Precio de referencia (no hay parámetro de niños en `prices_for_dates`) | Sí (`return_at`, `one_way=false`) | **Baja/media**: caché de búsquedas de usuarios de las últimas 48 h, almacenada hasta 7 días | ✅ Activo\[36\]\[37\]\[38\] |
| **Ryanair `farfnd/v4`** | Ilimitado de facto (no oficial) | — | Solo `adultPaxCount` | Sí | Alta para Ryanair (tarifa base, sin extras) | ✅ Funciona |
| **Amadeus Self-Service** | — | — | — | — | — | ❌ **Cerrado el 17-jul-2026**\[12\]\[13\]\[39\] |
| **Kiwi Tequila** | — | — | — | — | — | ❌ Solo por invitación desde el 30-may-2024\[40\]\[41\] |
| **Skyscanner API** | Solo partners (Referrals/Travel API) | — | — | — | — | ❌ Para un uso personal, solo sirven los deep links |
| **Apify actors** (Google Flights, Ryanair, Skyscanner) | Pago por resultado (p. ej. $8/1.000 filas, $0,003/búsqueda)\[42\]\[43\] | Cuenta Apify | Según el actor | Sí | Variable | ⚠️ Activo; el crédito gratuito mensual no está verificado aquí\[36\]\[44\] |
| **Duffel** | ⚠️ No verificado en esta investigación | — | — | — | — | Probablemente orientado a agencias; no contar con él |
| **Sky Scrapper (RapidAPI), Scrapingdog, ScraperAPI, DataForSEO, Bright Data** | ⚠️ No verificado en esta investigación | — | — | — | — | Trátalos como "incierto" |
| **AirLabs / Aviationstack** | ⚠️ No verificado | — | — | — | — | Son de datos de vuelos (horarios y estados), no de tarifas; no sirven para precios |

**SerpApi Google Flights: llamada mínima (verificada con la documentación y el repo oficial `serpapi/google-flights-scraper`, 2026)**
```python
import os, requests
params = {
    "engine": "google_flights",
    "departure_id": "OVD", "arrival_id": "ALC",
    "outbound_date": "2027-03-10", "return_date": "2027-03-17",
    "type": "1",                 # 1 ida/vuelta, 2 solo ida, 3 multi-city
    "adults": 2, "children": 2, "infants_in_seat": 0, "infants_on_lap": 0,
    "travel_class": 1,           # 1 economy
    "stops": 1,                  # ⚠️ "1 = sin escalas" según docs de SerpApi; verifica el valor
    "currency": "EUR", "hl": "es", "gl": "es",
    "api_key": os.environ["SERPAPI_KEY"],
}
r = requests.get("https://serpapi.com/search", params=params, timeout=120).json()
best = (r.get("best_flights") or []) + (r.get("other_flights") or [])
link = r["search_metadata"]["google_flights_url"]   # incluye tfs=... listo para el frontend
```
- En ida/vuelta cada opción trae `departure_token`. Al pedir de nuevo con ese token salen las vueltas y su `booking_token`, que a su vez da las opciones de reserva.\[45\]\[46\] **Cada paso consume una búsqueda.** Con 250/mes, usa solo el primer paso, que ya da el precio total del viaje, y el `google_flights_url`.
- No construyas tú los tokens: son opacos.\[47\]

### 4. Deep links (patrones exactos)

**4.1 Google Flights — formato `tfs` (codifica pasajeros; el recomendado)**

Esquema protobuf, verificado por varias fuentes independientes de 2026 y coherente con fast-flights:\[22\]\[48\]\[49\]
```
Query { repeated Leg legs = 3; repeated int32 pax = 8;  // 1 adulto, 2 niño, 3 bebé con asiento, 4 bebé en brazos
        int32 seat = 9;  // 1 economy, 2 premium, 3 business, 4 first
        int32 trip = 19; // 1 ida/vuelta, 2 solo ida, 3 multi }
Leg { string date = 2; Airport from = 13; Airport to = 14; }   Airport { string code = 2; }
```
```python
import base64

def _varint(n):
    out = bytearray()
    while n > 0x7F:
        out.append((n & 0x7F) | 0x80); n >>= 7
    out.append(n); return bytes(out)
def _int(f, v):   return _varint(f << 3) + _varint(v)
def _bytes(f, d):
    d = d.encode() if isinstance(d, str) else d
    return _varint(f << 3 | 2) + _varint(len(d)) + d

def google_flights_url(orig, dest, d_out, d_in=None, adults=1, children=0,
                       infants_seat=0, infants_lap=0, seat=1, hl="es", curr="EUR", gl="es"):
    legs = [(d_out, orig, dest)] + ([(d_in, dest, orig)] if d_in else [])
    msg = b""
    for date, a, b in legs:
        leg = _bytes(2, date) + _bytes(13, _bytes(2, a)) + _bytes(14, _bytes(2, b))
        msg += _bytes(3, leg)
    pax = [1]*adults + [2]*children + [3]*infants_seat + [4]*infants_lap
    msg += b"".join(_int(8, p) for p in pax) + _int(9, seat) + _int(19, 1 if d_in else 2)
    tfs = base64.urlsafe_b64encode(msg).decode().rstrip("=")
    return f"https://www.google.com/travel/flights/search?tfs={tfs}&hl={hl}&gl={gl}&curr={curr}"

print(google_flights_url("OVD", "ALC", "2027-03-10", "2027-03-17", adults=2, children=2))
```
- Alternativa: fast-flights genera el mismo `tfs` (`query.to_str()` / `to_bytes()` según la documentación; verifica el nombre en v3.1.0). SerpApi lo devuelve ya hecho en `google_flights_url`.
- Las URLs que genera Google incluyen campos extra (p. ej. `Airport{1:1}` para el tipo de lugar y `tfu=`). La forma mínima de arriba abre la búsqueda. Si alguna vez no lo hace, añade el campo 1=1 dentro de `Airport` (`_int(1,1)`), como en las URLs reales `agcIARIDTEFY`.

**4.2 Google Flights — formato `?q=` (lenguaje natural)**
```
https://www.google.com/travel/flights?q=Flights%20to%20ALC%20from%20OVD%20on%202027-03-10%20through%202027-03-17&curr=EUR&hl=es&gl=es
```
- Funciona para origen, destino y fechas ("on … through …" o "returning …").\[22\]\[50\]
- **Pasajeros en `q`:** una guía de agentes de 2026 afirma que `+2+adults+1+child` funciona.\[50\] ⚠️ No es fuente oficial, no lo he verificado y no admite edades. **Usa `tfs` cuando haya niños.**

**4.3 Ryanair — compra directa (patrón visto en URLs reales de oct–nov 2026)**
```
https∶//www·ryanair.com/es/es/trip/flights/select?adults=2&teens=0&children=2&infants=0&dateOut=2027-03-10&dateIn=2027-03-17&isConnectedFlight=false&discount=0&promoCode=&isReturn=true&originIata=ALC&destinationIata=CGN
```
- Categorías Ryanair: adultos 16+, `teens` 12–15, `children` 2–11, `infants` <2 (máximo 1 por adulto).\[51\]\[52\] No se pasan edades.
- Solo ida: `dateIn=` vacío e `isReturn=false`.\[51\]
- Las muestras verificadas usan los locales `gb/en`, `ie/en` y `de/de`. `es/es` sigue el mismo patrón (⚠️ no lo he probado en esta investigación). Parámetros legados `tpAdults`, `tpStartDate`…: ya no hacen falta.\[52\]\[53\]\[54\]\[55\]

**4.4 Skyscanner (documentación oficial de Referrals: `adultsv2` entero; `childrenv2` = edades `3|4|5`, rango 2–17)**\[56\]
```
https://www.skyscanner.es/transporte/vuelos/ovd/alc/270310/270317/?adultsv2=2&childrenv2=5%7C8&cabinclass=economy&rtn=1&preferdirects=true
```
- `|` → `%7C` al codificar. Fechas `YYMMDD`, IATA en minúsculas, `rtn=1` ida/vuelta, `rtn=0` solo ida.\[57\]\[58\]
- Patrón verificado en `.net`: `https://www.skyscanner.net/transport/flights/{orig}/{dest}/{yymmdd}/{yymmdd}/?adultsv2=…`. \[44\]\[58\] La ruta localizada `.es/transporte/vuelos/` es la que usa skyscanner.es (⚠️ no la he probado aquí). Si falla, usa la variante `.net`, que también abre en español con `locale=es-ES`.

**4.5 Kayak / Momondo (alternativa; ⚠️ no verificado en esta investigación)**
```
https://www.kayak.es/flights/OVD-ALC/2027-03-10/2027-03-17/2adults/children-8-5
```
Patrón conocido de Kayak con edades de niños separadas por guiones. Pruébalo manualmente antes de ponerlo en el frontend.

### 5. GitHub Actions cada 6 h sin ser bloqueado

**Límites (verificados, nov–dic 2026)**
- Repos **públicos** con runners estándar: gratis y sin límite de minutos. Repos **privados**: 2.000 min/mes en el plan Free (3.000 en Pro). El Linux 2-core cuesta $0,006/min desde el 1-ene-2026.\[15\]\[17\]
- Consumo estimado: 4 ejecuciones/día × 30 días × ~3 min ≈ **360 min/mes**, de sobra incluso en un repo privado.
- **Regla de los 60 días:** "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days." Si el workflow hace commit del JSON en cada ejecución, eso genera actividad. GitHub no detalla qué cuenta como "actividad", así que vigila el estado con `gh workflow list --all`. En repos privados no aplica, según la redacción de la documentación.\[18\]\[59\]\[60\]
- **El cron es best-effort:** se retrasa con carga (sobre todo en el minuto 0) y puede descartar ejecuciones. Un post de DEV Community de 2026 ("GitHub Actions Cron Is Best-Effort") contó 17 de 336 ejecuciones horarias que nunca se lanzaron, y Hyperping midió en oct-2026 que, en cuatro workflows públicos cada 15 min, solo el 64 % de los slots se ejecutó en 7 días (retraso mediano de 7,4 min). Por eso conviene un minuto no redondo.

**Workflow recomendado**
```yaml
# .github/workflows/tracker.yml
name: flight-tracker
on:
  schedule:
    - cron: "17 */6 * * *"        # 00:17, 06:17, 12:17, 18:17 UTC (evita el minuto 0)
  workflow_dispatch:
permissions:
  contents: write
concurrency: { group: tracker, cancel-in-progress: false }
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r requirements.txt   # fast-flights==3.1.0 httpx requests
      - run: sleep $((RANDOM % 240))           # jitter 0-4 min
      - run: python -m tracker.run
        env:
          SERPAPI_KEY: ${{ secrets.SERPAPI_KEY }}
      - name: Commit results
        run: |
          git config user.name "tracker-bot"
          git config user.email "tracker-bot@users.noreply.github.com"
          git add data/*.json
          git diff --cached --quiet || git commit -m "data: $(date -u +%FT%H:%MZ)"
          git push
```

**Buenas prácticas anti-bloqueo (y éticas)**
1. **Pausas:** 3–8 s aleatorios entre peticiones a Ryanair y 8–20 s entre consultas a Google. Nada de paralelismo.
2. **User-Agent:** un UA de Chrome de escritorio realista y actualizado, junto con `Accept-Language: es-ES`. Mantenlo fijo durante toda la ejecución (sesión coherente) y cambia entre 2–3 UAs reales de una ejecución a otra. No rotes en cada petición.
3. **Sesión:** reutiliza un único `httpx.Client` (keep-alive y cookies).
4. **Reintentos:** backoff exponencial con jitter **solo** para 429/5xx/timeouts (máximo 3–4 intentos). Ante 403, reto, página de consentimiento o `/sorry/`: marca `blocked` y pasa a la siguiente fuente.
5. **Caché:** no vuelvas a pedir lo que pediste hace menos de 6 h. Guarda `data/latest.json` y `data/history/YYYY-MM.jsonl`. SerpApi tampoco cobra las repeticiones dentro de su caché de 1 h.\[31\]
6. **Presupuesto por ejecución (orientativo):** Ryanair ≤ 12 peticiones, fast-flights ≤ 8 consultas, SerpApi ≤ 2 búsquedas (2 × 4 × 30 = 240 < 250/mes).

**Muestreo inteligente de fechas (ventana de 1–3 meses)**
1. **Fase calendario (barata):**
   - Ryanair: `cheapestPerDay` por mes y sentido. Para 3 meses son 3 + 3 = **6 peticiones** que dan el precio de cada día.
   - Rutas no Ryanair: no hay calendario gratuito fiable. Travelpayouts `prices_for_dates` puede servir como pista orientativa (caché de 48 h a 7 días).\[37\]\[61\] Si no, pasa a la rotación del punto 3.
2. **Emparejamiento local:** combina ida(d) + vuelta(d+k) con k ∈ [estancia mín., estancia máx.] y la restricción de días de la semana. Multiplica por pasajeros como estimación y quédate con el **top-N (5–8)**.
3. **Fase detalle (cara):** consulta solo el top-N con fast-flights (ida/vuelta, pasajeros reales). Si hay bloqueo, verifica los 1–2 mejores con SerpApi.
4. **Rotación entre ejecuciones:** para OVD–ALC (sin calendario) divide la ventana en 4 bloques y consulta un bloque por ejecución (`run_index = hour // 6`). Cada día se cubre la ventana entera, siempre con top-N fijo más bloque rotatorio.
5. **Alertas:** guarda `min_historico` por par de fechas y marca `deal=true` si el precio baja X % respecto a la media móvil.

**Si Google bloquea las IPs de GitHub**
- **Self-hosted runner en casa** (Raspberry Pi o PC): IP residencial, sin cuota de minutos y sin cargo de GitHub hoy (el cargo de $0,002/min está aplazado).\[62\]\[63\] ⚠️ No lo enganches a un repo **público**: cualquiera podría ejecutar código en tu máquina vía PR. Usa repo privado.
- SerpApi o la integración `SearchApi()` de fast-flights como plan B de pago casi nulo.
- **Proxies gratuitos: no.** Son poco fiables, lentos y un riesgo de seguridad (MITM). Los proxies residenciales que patrocina el README son de pago.

### 6. Paso de datos al frontend Next.js (breve)
- **Opción simple (recomendada):** el workflow hace commit de `data/latest.json`. Next.js en Vercel lo lee en build o con ISR desde `https://raw.githubusercontent.com/<user>/<repo>/main/data/latest.json` (`revalidate: 3600`). Si el repo es privado, usa un token en una variable de entorno de servidor.
- **Alternativa:** Supabase free (Postgres) con insert desde Python vía REST, y Next.js leyendo con la anon key más RLS de solo lectura.
- Esquema sugerido por oferta: `{route, source, out_date, in_date, pax:{adt,chd,inf}, price_total_eur, price_scope:"round_trip_total|per_adult_estimate", fetched_at, deep_links:{google, ryanair, skyscanner}, status:"ok|blocked|error"}`.

---

## Recommendations — tabla comparativa final

| Criterio | Ryanair `farfnd/v4` | fast-flights 3.1.0 | SerpApi Free | Travelpayouts | Apify / SearchApi |
|---|---|---|---|---|---|
| Coste | 0 € | 0 € | 0 € (250/mes) | 0 € | Pago / 100 únicas |
| Cobertura | Solo Ryanair | Todo Google Flights | Todo Google Flights | Caché Aviasales | Según actor |
| Adultos + niños | Solo adultos (estimar) | Sí (tipos, sin edades) | Sí (tipos, sin edades) | No | Sí |
| Ida/vuelta con total | Sí (`roundTripFares`) | Sí ("desde" total) | Sí | Sí (caché) | Sí |
| Funciona desde Actions | ✅ Medido oct-2026 | ⚠️ Intermitente (consentimiento/bot) | ✅ (es una API) | ✅ | ✅ |
| Fiabilidad del precio | Alta (tarifa base) | Media-alta (issue #97) | Alta | Baja-media | Alta |
| Riesgo de rotura | Medio (no oficial) | Medio-alto (scraping) | Bajo | Bajo | Bajo |
| **Rol recomendado** | **Calendario y detalle ALC–CGN** | **Detalle OVD–ALC y otras rutas** | **Verificación del top-1/2 y fallback** | Pista opcional | No necesario |

**Combinación a usar hoy:**
1. **ALC⇄CGN:** `cheapestPerDay` (6 peticiones por 3 meses) → emparejar → `roundTripFares` con `durationFrom/To` para confirmar → deep link Ryanair con `adults/teens/children/infants`.
2. **OVD⇄ALC (Volotea):** fast-flights 3.1.0 con `max_stops=0`, `Passengers(adults=2, children=N)` y rotación de bloques de fechas. Si recibes `blocked`, usa SerpApi (≤2/ejecución). Enlaces: Google Flights `tfs` y Skyscanner `childrenv2`.
3. **Infra:** cron `17 */6 * * *`, jitter, backoff solo para 429/5xx, JSON en el repo. Si Google bloquea de forma persistente, self-hosted runner en casa con repo privado.
4. **No usar:** Amadeus Self-Service (cerrado), Kiwi Tequila (por invitación), `ryanair-py` (sin releases desde 2023), forks sin tracción como `faster-flights`, ni proxies gratuitos.

---

## Caveats

- **Endpoints no oficiales:** Ryanair `farfnd` y el scraping de Google pueden cambiar sin aviso. Monitoriza `status` en el JSON y lanza una alerta (p. ej. un issue automático) si hay más de 2 ejecuciones seguidas con `blocked` o `error`.
- **No verificado en esta investigación** (comprobar antes de programar):
  - si fast-flights v3.1.0 conserva `cookies=` o modos Playwright;
  - los atributos exactos del objeto resultado en v3;
  - `currency` en `roundTripFares/cheapestPerDay`;
  - el locale `es/es` del deep link de Ryanair y la ruta `.es/transporte/vuelos/` de Skyscanner;
  - el formato de Kayak;
  - la política de precio infantil de Ryanair;
  - las capas gratuitas de Duffel, Sky Scrapper/RapidAPI, Scrapingdog, ScraperAPI, DataForSEO y Bright Data;
  - el valor exacto de `stops` en SerpApi.
- **Calidad de fuentes:**
  - Hay datos de primera mano: PyPI, README del repo, GitHub Docs y changelog, notas de prensa de Ryanair, y una medición en un PR del 24-oct-2026.
  - Otros proceden de terceros: guías SEO (Scraperly), blogs de comparativas de SerpApi que citan su página de precios, y issues de GitHub redactados por agentes de IA pero con respuestas reales de sep-2026. Trátalos como indicios.
- **Precio de Google en ida/vuelta:** es el total "desde" con la vuelta más barata emparejada, no una vuelta concreta. fast-flights no devuelve la vuelta (issue #60 abierto).
- **Términos de servicio:** uso personal, bajo volumen y sin redistribuir datos. Ryanair ha ganado pleitos por scraping (CJEU 2015). Ante cualquier bloqueo, para y no lo eludas.\[8\]

## Fuentes

1. [fast-flights 3.1.0 on PyPI - Libraries.io - security & maintenance data for open source software](https://libraries.io/pypi/fast-flights)
2. [GitHub - AWeirdDev/flights: Fast, robust Google Flights scraper (API) for Python. (Probably)](https://github.com/AWeirdDev/flights)
3. [getting bot detection html page rather than the flight results in a day · Issue #70 · AWeirdDev/flights · GitHub](https://github.com/AWeirdDev/flights/issues/70)
4. [GitHub · Where software is built](https://github.com/AWeirdDev/flights/issues)
5. [Missing Self-Transfer / Separate-Ticket Flights · Issue #97 · AWeirdDev/flights · GitHub](https://github.com/AWeirdDev/flights/issues/97)
6. [D47: Ryanair's fare finder as a source, the link to the seller, a per-source comparison by MiguelCorre · Pull Request #62 · MiguelCorre/escapadinha · GitHub](https://github.com/MiguelCorre/escapadinha/pull/62)
7. [GitHub - 2BAD/ryanair: Unofficial typescript client for the Ryanair API that allows you to easily retrieve information about airports, flights and prices.](https://github.com/2BAD/ryanair)
8. [Ryanair Data Access: Python Guide | Scraperly](https://scraperly.com/scrape/ryanair)
9. [ryanair-py](https://pypi.org/project/ryanair-py/)
10. [▶️ Vuelos Asturias - Alicante desde 20 euros ✅️](https://asturiasaeropuerto.com/vuelos/alicante/)
11. [Amadeus Self-Service API Shut Down (July 2026): Best Alternatives](https://www.reservationhub.net/amadeus-self-service-api-alternative)
12. [I read 55 flight-deal-finder repos made since Amadeus shut down. 26 of them now call SerpApi - DEV Community](https://dev.to/ishemah/i-read-55-flight-deal-finder-repos-made-since-amadeus-shut-down-26-of-them-now-call-serpapi-363)
13. [Amadeus Self-Service APIs vs Kiwi.com Tequila: Flight Booking APIs Comparison (2026)](https://faun.dev/toolbox/amadeus-self-service-apis-vs-kiwicom-tequila/)
14. [Kiwi Tequila API sign-up: invite only since 2024](https://flightpowers.com/compare/kiwi-tequila)
15. [GitHub Actions pricing in 2026: what changed and how to pay less - DEV Community](https://dev.to/devopswithumar/github-actions-pricing-in-2026-what-changed-and-how-to-pay-less-25i3)
16. [GitHub Actions pricing 2026: per-minute rates, larger runner costs, the self-hosted fee and cheaper runners - DEV Community](https://dev.to/sengi_runners/github-actions-pricing-changes-2026-price-per-minute-the-self-hosted-runner-fee-and-cheaper-1jo5)
17. [How GitHub Actions Pricing Works: 2026 Rates and Allowances](https://latchkey.dev/learn/cost/github-actions-pricing-explained)
18. [Events that trigger workflows - GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
19. [Queries](http://flights.aweird.me/docs/queries/)
20. [How to Scrape Google Flights Data with Python](https://hasdata.com/blog/how-to-scrape-google-flights)
21. [Label Google round-trip fares as listings, and price each flight direction once by vernerisirva · Pull Request #29 · vernerisirva/assistant · GitHub](https://github.com/vernerisirva/assistant/pull/29)
22. [search-flights — AI agent skill](https://explainx.ai/skills/google.com/search-flights-ts4g1f/search-flights)
23. [faster-flights 3.8.0 on PyPI - Libraries.io - security & maintenance data for open source software](https://libraries.io/pypi/faster-flights)
24. [Release v0.1.0 · retracn/fast-flights-cloud · GitHub](https://github.com/retracn/fast-flights-cloud/releases/tag/v0.1.0)
25. [GitHub - decocms/fast-flights-ts: Port of fast\_flights to TypeScript focused on performance and low dep count. · GitHub](https://github.com/decocms/fast-flights-ts)
26. [Salidas de Ryanair hoy en Aeropuerto de Alicante (ALC)](https://www.alicanteairports.com/es/aerolineas/ryanair/salidas)
27. [Flight picker has nothing to pick: Ryanair is asked for one fare per route, so every stopover is one forced date pair · Issue #137 · mauriciabad/flights](https://github.com/mauriciabad/flights/issues/137)
28. [Ryanair api endpoints](https://gist.github.com/vool/bbd64eeee313d27a82ab)
29. [ryanair-py · PyPI](https://pypi.org/project/ryanair-py/2.3.0/)
30. [Free SERP API tiers compared (2026) · FastAF](https://fastaf.co/blog/free-serp-api-tiers-compared/)
31. [SerpApi Pricing 2026: Plans, Cost per Search](https://twitterapi.io/blog/serpapi-pricing)
32. [SerpApi Review 2026: Google SERP API Pricing and Speed Test](https://gologin.com/blog/serpapi-review/)
33. [Search Google Flights](https://www.withone.ai/knowledge/serp-api/conn_mod_def::GJ6Zx6S3hRk::RLBpBW6vTg2MBfCmICimFw)
34. [Free SERP API 2026: 9 Free Tiers Compared, Real Searches](https://hackceleration.com/labs/free/serp-api)
35. [Free SERP API in 2026: Free Tiers, Trials, Self-Hosted](https://crawlerdata.com/blog/free-serp-api)
36. [Cheap Flight Prices API: Airfare Calendar, Aviasales Data · Apify](https://apify.com/nabeelbaghoor/cheap-flight-prices-api)
37. [Aviasales Data API](https://support.travelpayouts.com/hc/en-us/articles/203956163-Aviasales-Data-API)
38. [Travelpayouts Data API](https://www.postman.com/travelpayouts/documentation/16826686-bfa85f3b-c07c-42f6-8ac3-2021f453b4fc)
39. [Amadeus Self-Service shut down on July 17. Here's a drop-in replacement for flight prices - DEV Community](https://dev.to/ishemah/amadeus-self-service-shut-down-on-july-17-heres-a-drop-in-replacement-for-flight-prices-1npn)
40. [Kiwi Tequila API Status, Access & Alternatives](https://ignav.com/docs/kiwi-tequila-alternative)
41. [Tequila API — Grokipedia](https://grokipedia.com/page/Tequila_API)
42. [Amadeus Self-Service shut down on July 17. Here's a drop-in replacement for flight prices — wpnews](https://wpnews.pro/news/amadeus-self-service-shut-down-on-july-17-here-s-a-drop-in-replacement-for)
43. [Ryanair API: Cheapest Flight Fares and Calendar · Apify](https://apify.com/scrapemint/ryanair-cheapest-fares)
44. [Skyscanner Scraper & Flight Price API — Agents, Calendar · Apify](https://apify.com/lergassy/skyscanner-flights-scraper)
45. [Building an Accessibility Search Experience with Google Flights, Hotels, and Maps APIs](https://serpapi.com/blog/building-an-accessibility-search-experience-with-google-flights-hotels-and-maps-apis/)
46. [serpapi - Api AI Agent Skill](https://skills.lc/borski/travel-hacking-toolkit/borski-travel-hacking-toolkit-skills-serpapi-skill-md)
47. [GitHub - serpapi/google-flights-scraper: A tool to retrieve Google Flights results with a simple API. Get flight itineraries, airlines, prices, departure and arrival times, layovers, emissions, price insights, and booking options when available. · GitHub](https://github.com/serpapi/google-flights-scraper)
48. [Google Flights scraper skill for AI agents](https://browser-use.com/skills/google)
49. [Google Flights search URLs are a base64 protobuf. Here's how to build one in Python - DEV Community](https://dev.to/ishemah/google-flights-search-urls-are-a-base64-protobuf-heres-how-to-build-one-in-python-4fmm)
50. [google-flights - Claude Skill](https://aiagentskills.net/skill/skillhq-flight-search-google-flights)
51. [Ryanair Flights Scraper - Fares & Timetables API · Apify](https://apify.com/nice_dev/ryanair-flights-scraper)
52. [Ryanair Scraper · Apify](https://apify.com/solidcode/ryanair-scraper)
53. [✈️ Oferta europea detectada 2026-11-04 · Issue #112 · PauMonterosa/career-quest-hq · GitHub](https://github.com/PauMonterosa/career-quest-hq/issues/112)
54. [Ryanair Flight Availability Scraper API through CLI · Apify](https://apify.com/datascrapers/ryanair-scraper/api/cli)
55. [catania to rome flights? - Rick Steves Travel Forum](https://community.ricksteves.com/travel-forum/italy/catania-to-rome-flights)
56. [Flights Parameters](https://developers.skyscanner.net/docs/referrals/flights-parameters)
57. [Phase 2: Flight search with Skyscanner deep links by AdityaVKochar · Pull Request #2 · s4yashh/AI-Trip-Planner · GitHub](https://github.com/s4yashh/AI-Trip-Planner/pull/2)
58. [Skyscanner Scraper API - Flight Prices, Calendar & Deals · Apify](https://apify.com/topapi/skyscanner-scraper)
59. [GitHub Actions scheduled workflows stopped unexpectedly](https://note.com/yohaku_dev/n/n4413e54f89d9?hl=en)
60. [GitHub Actions Schedule Not Running? Traps and Fixes](https://cronuru.com/guides/github-actions-scheduled-workflows)
61. [B12: Travelpayouts cached-price source by Chip-jpg · Pull Request #12 · Chip-jpg/CheapTrip · GitHub](https://github.com/Chip-jpg/CheapTrip/pull/12)
62. [GitHub Actions pricing in 2026: what changed and how to pay less](https://devopswithumar.com/blog/github-actions-pricing-2026/)
63. [GitHub Actions Pricing: Rates, Free Tier & Cost Calculator](https://starsling.dev/github-actions-pricing)
