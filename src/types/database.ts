export type SearchStatus = "active" | "paused";
export type TripType = "round_trip" | "one_way";
export type DateMode = "months" | "range";
export type AlertMode = "new_record" | "daily_top3" | "under_budget";
export type CabinClass = "economy" | "premium-economy" | "business" | "first";
export type HubReturnMode = "via_hub" | "direct";
export type RunStatus = "ok" | "partial" | "blocked" | "error" | "empty";

export interface SearchRow {
  id: string;
  name: string;
  status: SearchStatus;
  trip_type: TripType;

  origins: string[];
  destinations: string[];

  date_mode: DateMode;
  flex_months: string[] | null;
  depart_from: string | null;
  depart_to: string | null;
  return_by: string | null;

  min_trip_days: number | null;
  max_trip_days: number | null;

  adults: number;
  children: number;
  child_ages: number[] | null;
  infants_in_seat: number;
  infants_on_lap: number;
  cabin: CabinClass;

  max_stops: number | null;
  airlines: string[] | null;
  excluded_airlines: string[] | null;
  depart_hour_from: number | null;
  depart_hour_to: number | null;

  hub_enabled: boolean;
  hub_airports: string[] | null;
  hub_min_days: number | null;
  hub_max_days: number | null;
  hub_return_mode: HubReturnMode;
  hub_return_max_layover_days: number | null;

  alert_mode: AlertMode;
  max_budget_eur: number | null;
  currency: string;

  lowest_price_seen: number | null;
  lowest_price_seen_at: string | null;
  lowest_deal_id: string | null;
  first_alert_sent: boolean;

  last_run_at: string | null;
  last_run_status: RunStatus | null;
  last_error: string | null;

  notes: string | null;
  created_at: string;
  updated_at: string;

  // Campos opcionales desde searches_overview
  last_checked_at?: string | null;
  last_min_price?: number | null;
  last_history_status?: RunStatus | null;
}

export interface DeepLink {
  label: string;
  url: string;
}

export interface DealLeg {
  kind?: string;
  origin: string;
  destination: string;
  date: string;
  return_date?: string | null;
  price?: number | null;
  source?: string;
  is_estimate?: boolean;
  airlines?: string[];
  stops?: number | null;
  departure?: string | null;
  arrival?: string | null;
  links?: DeepLink[];
}

export interface DealRow {
  id: string;
  search_id: string;
  run_id: string;
  rank: number;
  found_at: string;

  total_price: number;
  currency: string;
  price_is_estimate: boolean;

  origin: string;
  destination: string;
  hub: string | null;
  depart_date: string;
  return_date: string | null;
  trip_days: number | null;

  legs: DealLeg[];
  deep_links: DeepLink[];
  sources: string[];

  is_record: boolean;
  verdict_tags?: string[] | null;
  verdict_reason?: string | null;
  total_duration_minutes?: number | null;
  total_stops?: number | null;
  notified: boolean;
  notified_at: string | null;
}

export interface PriceHistoryRow {
  id: number;
  search_id: string;
  run_id: string;
  checked_at: string;

  min_price: number | null;
  currency: string;
  best_depart_date: string | null;
  best_return_date: string | null;
  best_deal_id: string | null;
  results_count: number;

  status: RunStatus;
  queries_made: number;
  errors_count: number;
  duration_ms: number | null;
  details: Record<string, unknown>;
}
