-- =====================================================================
-- Cazador Personal de Vuelos Baratos — Esquema Supabase (PostgreSQL)
-- Fase 1 · Ejecutar completo en: Supabase > SQL Editor > New query > Run
-- Idempotente: se puede volver a ejecutar sin romper datos existentes.
-- =====================================================================

create extension if not exists pgcrypto;  -- gen_random_uuid()

-- ---------------------------------------------------------------------
-- Tipos enumerados (se crean solo si no existen)
-- ---------------------------------------------------------------------
do $$ begin
  create type search_status   as enum ('active', 'paused');
exception when duplicate_object then null; end $$;

do $$ begin
  create type trip_type       as enum ('round_trip', 'one_way');
exception when duplicate_object then null; end $$;

do $$ begin
  create type date_mode       as enum ('months', 'range');
exception when duplicate_object then null; end $$;

do $$ begin
  create type alert_mode      as enum ('new_record', 'daily_top3', 'under_budget');
exception when duplicate_object then null; end $$;

do $$ begin
  create type cabin_class     as enum ('economy', 'premium-economy', 'business', 'first');
exception when duplicate_object then null; end $$;

do $$ begin
  create type hub_return_mode as enum ('via_hub', 'direct');
exception when duplicate_object then null; end $$;

do $$ begin
  create type run_status      as enum ('ok', 'partial', 'blocked', 'error', 'empty');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Función común: updated_at automático
-- ---------------------------------------------------------------------
create or replace function set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- =====================================================================
-- 1) SEARCHES — una fila por búsqueda configurada en el panel
--    Regla: TODO filtro avanzado es opcional. NULL / array vacío = "cualquiera".
-- =====================================================================
create table if not exists searches (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  status                search_status not null default 'active',
  trip_type             trip_type     not null default 'round_trip',

  -- Aeropuertos (códigos IATA en mayúsculas). Se admiten varios en cada lado.
  origins               text[] not null check (cardinality(origins) >= 1),
  destinations          text[] not null check (cardinality(destinations) >= 1),

  -- Ventana de fechas de SALIDA:
  --   date_mode = 'months' -> flex_months (primer día de cada mes, ej. {2027-02-01,2027-03-01})
  --   date_mode = 'range'  -> depart_from .. depart_to
  date_mode             date_mode not null default 'months',
  flex_months           date[],
  depart_from           date,
  depart_to             date,
  return_by             date,                      -- opcional: último día de regreso

  -- Duración TOTAL del viaje en días (de la salida al regreso). NULL = sin restricción.
  min_trip_days         smallint check (min_trip_days is null or min_trip_days >= 0),
  max_trip_days         smallint check (max_trip_days is null or max_trip_days >= 0),

  -- Pasajeros
  adults                smallint not null default 1 check (adults between 1 and 9),
  children              smallint not null default 0 check (children between 0 and 8),
  child_ages            smallint[],                -- opcional (Skyscanner/Ryanair teens). Ej. {5}
  infants_in_seat       smallint not null default 0 check (infants_in_seat >= 0),
  infants_on_lap        smallint not null default 0 check (infants_on_lap >= 0),
  cabin                 cabin_class not null default 'economy',

  -- Filtros avanzados OPCIONALES
  max_stops             smallint check (max_stops is null or max_stops between 0 and 3),
  airlines              text[],                    -- códigos IATA de aerolínea preferidas; NULL = cualquiera
  excluded_airlines     text[],                    -- códigos IATA de aerolínea excluidas; NULL = ninguna
  depart_hour_from      smallint check (depart_hour_from is null or depart_hour_from between 0 and 23),
  depart_hour_to        smallint check (depart_hour_to   is null or depart_hour_to   between 0 and 23),

  -- Parada voluntaria en Hub: origen -> hub (estancia) -> destino -> (hub) -> origen
  hub_enabled           boolean not null default false,
  hub_airports          text[],
  hub_min_days          smallint check (hub_min_days is null or hub_min_days >= 0),
  hub_max_days          smallint check (hub_max_days is null or hub_max_days >= 0),
  hub_return_mode       hub_return_mode not null default 'via_hub',
  hub_return_max_layover_days smallint check (hub_return_max_layover_days is null or hub_return_max_layover_days between 0 and 7),

  -- Alertas (presupuesto NUNCA obligatorio salvo en modo under_budget)
  alert_mode            alert_mode not null default 'new_record',
  max_budget_eur        numeric(10,2) check (max_budget_eur is null or max_budget_eur > 0),
  currency              char(3) not null default 'EUR',

  -- Tracking de mínimo histórico
  lowest_price_seen     numeric(10,2),
  lowest_price_seen_at  timestamptz,
  lowest_deal_id        uuid,                      -- FK añadida más abajo (dependencia circular)
  first_alert_sent      boolean not null default false,

  -- Estado del último barrido
  last_run_at           timestamptz,
  last_run_status       run_status,
  last_error            text,

  notes                 text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  -- Coherencia (solo cuando el usuario rellena los campos)
  constraint chk_pax_total     check (adults + children + infants_in_seat + infants_on_lap <= 9),
  constraint chk_infants_lap   check (infants_on_lap <= adults),
  constraint chk_trip_days     check (min_trip_days is null or max_trip_days is null or min_trip_days <= max_trip_days),
  constraint chk_range_order   check (depart_from is null or depart_to is null or depart_from <= depart_to),
  constraint chk_date_mode     check (
        (date_mode = 'months' and cardinality(coalesce(flex_months, '{}')) >= 1)
     or (date_mode = 'range'  and depart_from is not null and depart_to is not null)),
  constraint chk_hub           check (
        hub_enabled = false
     or (cardinality(coalesce(hub_airports, '{}')) >= 1
         and (hub_min_days is null or hub_max_days is null or hub_min_days <= hub_max_days))),
  constraint chk_budget_mode   check (alert_mode <> 'under_budget' or max_budget_eur is not null)
);

create index if not exists idx_searches_status on searches (status);

drop trigger if exists trg_searches_updated_at on searches;
create trigger trg_searches_updated_at before update on searches
  for each row execute function set_updated_at();

-- =====================================================================
-- 2) DEALS — Top 5 de cada barrido (siempre se guardan, sin presupuesto)
-- =====================================================================
create table if not exists deals (
  id                uuid primary key default gen_random_uuid(),
  search_id         uuid not null references searches(id) on delete cascade,
  run_id            uuid not null,                 -- agrupa el Top 5 de un mismo barrido
  rank              smallint not null check (rank between 1 and 10),
  found_at          timestamptz not null default now(),

  total_price       numeric(10,2) not null check (total_price >= 0),  -- total para TODOS los pasajeros
  currency          char(3) not null default 'EUR',
  price_is_estimate boolean not null default false, -- true si algún tramo se estimó (p. ej. Ryanair x pasajeros)

  origin            char(3) not null,
  destination       char(3) not null,
  hub               char(3),                       -- NULL si no es ruta con Hub
  depart_date       date not null,
  return_date       date,
  trip_days         smallint,

  -- Detalle de tramos: [{kind, origin, destination, date, price, source, is_estimate,
  --                      airlines, stops, departure, arrival, links:[{label,url}]}]
  legs              jsonb not null default '[]'::jsonb,
  -- Enlaces directos de compra: [{label, url}] (1 si ruta normal, 2+ si ruta con Hub)
  deep_links        jsonb not null default '[]'::jsonb,
  sources           text[] not null default '{}',  -- ej. {google_flights, ryanair}

  is_record         boolean not null default false, -- batió lowest_price_seen en su barrido
  verdict_tags      text[]  not null default '{}',  -- etiquetas deterministas: cheapest, best_value, fastest
  verdict_reason    text,                           -- motivo corto generado en código
  total_duration_minutes integer,                   -- duración total estimada de vuelo en minutos
  total_stops       smallint,                       -- escalas totales
  notified          boolean not null default false,
  notified_at       timestamptz,

  constraint uq_deal_run_rank unique (run_id, rank)
);

create index if not exists idx_deals_search_found on deals (search_id, found_at desc);
create index if not exists idx_deals_search_price on deals (search_id, total_price);

-- FK circular searches.lowest_deal_id -> deals.id
do $$ begin
  alter table searches
    add constraint fk_searches_lowest_deal
    foreign key (lowest_deal_id) references deals(id) on delete set null;
exception when duplicate_object then null; end $$;

-- =====================================================================
-- 3) PRICE_HISTORY — una fila por barrido y búsqueda (evolución + salud)
-- =====================================================================
create table if not exists price_history (
  id                bigint generated always as identity primary key,
  search_id         uuid not null references searches(id) on delete cascade,
  run_id            uuid not null,
  checked_at        timestamptz not null default now(),

  min_price         numeric(10,2),                 -- NULL si el barrido no encontró nada
  currency          char(3) not null default 'EUR',
  best_depart_date  date,
  best_return_date  date,
  best_deal_id      uuid references deals(id) on delete set null,
  results_count     integer not null default 0,

  status            run_status not null,
  queries_made      integer not null default 0,
  errors_count      integer not null default 0,
  duration_ms       integer,
  details           jsonb not null default '{}'::jsonb,  -- consultas por proveedor, errores, bloqueos

  constraint uq_history_run unique (search_id, run_id)
);

create index if not exists idx_history_search_time on price_history (search_id, checked_at desc);

-- =====================================================================
-- Vista útil para el dashboard (Fase 2): búsqueda + último barrido
-- =====================================================================
create or replace view searches_overview
with (security_invoker = true) as
select s.*,
       ph.checked_at  as last_checked_at,
       ph.min_price   as last_min_price,
       ph.status      as last_history_status
from searches s
left join lateral (
  select checked_at, min_price, status
  from price_history h
  where h.search_id = s.id
  order by checked_at desc
  limit 1
) ph on true;

-- =====================================================================
-- Seguridad: RLS activado SIN políticas públicas.
-- Solo la service_role key (worker y servidor Next.js) puede leer/escribir.
-- La anon key no ve nada. No exponer nunca la service_role en el navegador.
-- =====================================================================
alter table searches      enable row level security;
alter table deals         enable row level security;
alter table price_history enable row level security;

-- La vista hereda permisos del propietario; se restringe explícitamente:
revoke all on searches_overview from anon, authenticated;

-- Permisos explícitos para service_role (worker Python y servidor Next.js)
grant usage on schema public to service_role;
grant select, insert, update, delete on table searches, deals, price_history to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on searches_overview to service_role;

-- =====================================================================
-- Datos de ejemplo (opcional): los dos casos de prueba de la Fase 1.
-- Descomenta para insertarlos.
-- =====================================================================
-- insert into searches (name, origins, destinations, date_mode, flex_months,
--                       min_trip_days, max_trip_days, adults, children, child_ages)
-- values ('Familia a Pekín', '{MAD}', '{PEK}', 'months',
--         '{2027-02-01,2027-03-01,2027-04-01}', 7, 12, 2, 1, '{5}');
--
-- insert into searches (name, origins, destinations, date_mode, depart_from, depart_to, return_by,
--                       min_trip_days, max_trip_days, adults, children, child_ages,
--                       hub_enabled, hub_airports, hub_min_days, hub_max_days, hub_return_mode)
-- values ('Fin de año Alicante + Colonia', '{OVD}', '{CGN}', 'range', '2026-12-22', '2026-12-28',
--         '2027-01-08', 8, 14, 2, 1, '{5}', true, '{ALC}', 2, 4, 'via_hub');
