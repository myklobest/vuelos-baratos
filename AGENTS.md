# CLAUDE.md — Cazador Personal de Vuelos Baratos

## Contexto y objetivo del proyecto
Aplicación web privada (uso personal y familiar) alojada en un subdominio propio para rastrear automáticamente los vuelos más baratos posibles con fechas flexibles, sin obligar a fijar fechas exactas ni presupuestos rígidos.

Caso de uso real principal:
- Viajes flexibles por meses (ej. febrero-abril, 4 a 12 días, 2 adultos + 1 niño de 5 años, orígenes como MAD u OVD hacia cualquier destino tipo PEK).
- Viajes con parada intermedia voluntaria en un "Hub" (ej. Asturias OVD -> Alicante ALC con estancia de 2 a 4 días -> Colonia CGN y vuelta), cruzando tramos independientes para obtener el precio total mínimo real.

## Stack obligatorio
- **Web y API:** Next.js (App Router) + TypeScript + Tailwind CSS. Diseño limpio, minimalista y responsive (móvil primero).
- **Base de datos:** Supabase (PostgreSQL).
- **Motor de rastreo:** Python en `/worker`, ejecutado localmente para pruebas y en producción mediante GitHub Actions cada 6 horas (más ejecución manual).
- **Notificaciones:** Bot de Telegram (principal, instantáneo al móvil) + Resend (correo opcional).
- **Despliegue:** Vercel conectado a subdominio propio.

## Reglas de negocio innegociables
1. **Sin presupuesto obligatorio:** El sistema SIEMPRE busca y guarda el Top 5 de opciones más baratas encontradas por búsqueda.
2. **Detección de mínimo histórico (`lowest_price_seen`):**
   - Modo por defecto (`new_record`): avisa en el primer barrido con el Top 3 más barato, y después solo avisa al instante cuando encuentra un precio inferior al récord guardado.
   - Modo `daily_top3`: envía siempre el Top 3 más barato del barrido aunque no haya récord.
   - Modo `under_budget`: filtro opcional solo si el usuario rellena voluntariamente un tope en €.
3. **Formularios abiertos y a prueba de fallos:** Todos los filtros avanzados (presupuesto máximo, escalas, aerolíneas, franja horaria, parada en Hub, notas) son OPCIONALES. Si el usuario deja un campo vacío, el sistema interpreta "cualquiera / sin restricción" para no devolver resultados vacíos por sobre-filtrar.
4. **Cero compra automática:** Nunca guardar tarjetas ni automatizar pagos. Toda oferta guardada y enviada debe incluir un **enlace directo (deep link)** con fechas, aeropuertos y pasajeros cargados (o dos enlaces claros si es ruta con Hub) para revisar y comprar en 1 clic.
5. **Fuente de verdad técnica:** Consultar siempre `investigacion.md` antes de elegir librerías de vuelos, endpoints o formatos de deep link. No inventar endpoints ni usar APIs obsoletas.

## Plan de trabajo por fases (1 chat limpio por fase)
- **Fase 1 (Motor + Datos):** Esquema SQL en `supabase/schema.sql` y motor Python en `/worker` con script de prueba local validando búsqueda normal y cruce con Hub (`OVD -> ALC -> CGN`).
- **Fase 2 (Panel Web):** App Next.js con acceso protegido por contraseña (`APP_PASSWORD`), dashboard de búsquedas activas/pausadas con mejor precio histórico e historial de ofertas, y formulario flexible completo.
- **Fase 3 (Conexión + Alertas):** Conectar el worker Python a Supabase (leer búsquedas activas, guardar Top 5, actualizar mínimos) y enviar alertas limpias por Telegram (con botones de enlace directo) y Resend opcional.
- **Fase 4 (Piloto automático + Despliegue):** Workflow `.github/workflows/flight-scanner.yml` (cron cada 6h + `workflow_dispatch`), guía de variables de entorno y preparación final para Vercel + subdominio.

## Protocolo de control de tokens y cambio de fase (OBLIGATORIO)
- Trabaja ÚNICAMENTE en la fase solicitada en el chat actual. No adelantes código de fases futuras.
- Mantén las respuestas concisas y orientadas a verificación real (comandos exactos para probar).
- **Al terminar cada fase**, crea o actualiza el archivo `ESTADO.md` en la raíz del proyecto con:
  1. Qué se ha completado y probado.
  2. Rutas de archivos creados y decisiones técnicas tomadas.
  3. Variables de entorno requeridas hasta ahora (`.env.example` actualizado).
  4. Siguiente paso exacto para arrancar la próxima fase en un chat nuevo limpio.