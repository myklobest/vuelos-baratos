import type { DealRow, PriceHistoryRow, SearchRow } from "@/types/database";

function addDays(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function getBaseDepartDate(search: SearchRow): string {
  if (search.date_mode === "range" && search.depart_from) {
    return search.depart_from;
  }
  if (search.flex_months && search.flex_months.length > 0) {
    return `${search.flex_months[0].slice(0, 7)}-06`;
  }
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 45);
  return d.toISOString().slice(0, 10);
}

export function buildDemoPreviewForSearch(search: SearchRow): {
  deals: DealRow[];
  history: PriceHistoryRow[];
} {
  const origin = search.origins[0] ?? "MAD";
  const dest = search.destinations[0] ?? "PEK";
  const hub = search.hub_enabled && search.hub_airports?.[0] ? search.hub_airports[0] : null;
  const pax = Math.max(1, search.adults + search.children + search.infants_in_seat);
  const baseDate = getBaseDepartDate(search);
  const tripDays =
    search.trip_type === "one_way"
      ? null
      : (search.min_trip_days ?? 7) + 1;

  const baseTotal = hub ? Math.round(158 * pax) : Math.round(395 * pax);
  const nowIso = new Date().toISOString();
  const runId = "00000000-0000-0000-0000-00000000demo";

  const deals: DealRow[] = [0, 1, 2, 3, 4].map((idx) => {
    const depart = addDays(baseDate, idx * 3);
    const ret = tripDays !== null ? addDays(depart, tripDays) : null;
    const price = Number((baseTotal + idx * (hub ? 24.5 : 58)).toFixed(2));
    const gfBase = `https://www.google.com/travel/flights?hl=es&curr=EUR&q=Flights%20from%20${origin}%20to%20${dest}%20on%20${depart}`;

    if (hub) {
      const hubStay = search.hub_min_days ?? 2;
      const leg2Depart = addDays(depart, hubStay);
      const leg2Ret = ret ? addDays(ret, -1) : null;
      const leg1Price = Number((price * 0.48).toFixed(2));
      const leg2Price = Number((price - leg1Price).toFixed(2));

      return {
        id: `demo-deal-${idx + 1}`,
        search_id: search.id,
        run_id: runId,
        rank: idx + 1,
        found_at: nowIso,
        total_price: price,
        currency: search.currency || "EUR",
        price_is_estimate: true,
        origin,
        destination: dest,
        hub,
        depart_date: depart,
        return_date: ret,
        trip_days: tripDays,
        legs: [
          {
            kind: "to_hub",
            origin,
            destination: hub,
            date: depart,
            return_date: ret,
            price: leg1Price,
            source: "google_flights",
            airlines: ["Vueling", "Volotea"],
            stops: 0,
          },
          {
            kind: "hub_to_dest",
            origin: hub,
            destination: dest,
            date: leg2Depart,
            return_date: leg2Ret,
            price: leg2Price,
            source: "ryanair",
            is_estimate: true,
            airlines: ["Ryanair"],
            stops: 0,
          },
        ],
        deep_links: [
          {
            label: `Tramo 1 · ${origin} ⇄ ${hub} (Google Flights)`,
            url: `https://www.google.com/travel/flights?hl=es&curr=EUR&q=Flights%20from%20${origin}%20to%20${hub}%20on%20${depart}`,
          },
          {
            label: `Tramo 2 · ${hub} ⇄ ${dest} (Ryanair)`,
            url: `https://www.ryanair.com/es/es/trip/flights/select?adults=${search.adults}&children=${search.children}&infants=${search.infants_on_lap}&dateOut=${leg2Depart}${leg2Ret ? `&dateIn=${leg2Ret}&isReturn=true` : "&isReturn=false"}&originIata=${hub}&destinationIata=${dest}`,
          },
        ],
        sources: ["google_flights", "ryanair"],
        is_record: idx === 0,
        notified: false,
        notified_at: null,
      };
    }

    return {
      id: `demo-deal-${idx + 1}`,
      search_id: search.id,
      run_id: runId,
      rank: idx + 1,
      found_at: nowIso,
      total_price: price,
      currency: search.currency || "EUR",
      price_is_estimate: false,
      origin,
      destination: dest,
      hub: null,
      depart_date: depart,
      return_date: ret,
      trip_days: tripDays,
      legs: [
        {
          kind: search.trip_type === "one_way" ? "one_way" : "round_trip",
          origin,
          destination: dest,
          date: depart,
          return_date: ret,
          price,
          source: "google_flights",
          airlines: idx % 2 === 0 ? ["Iberia"] : ["Air China"],
          stops: idx === 0 ? 0 : 1,
        },
      ],
      deep_links: [
        {
          label: `Ver en Google Flights (${origin} → ${dest})`,
          url: gfBase,
        },
      ],
      sources: ["google_flights"],
      is_record: idx === 0,
      notified: false,
      notified_at: null,
    };
  });

  const multipliers = [1.24, 1.18, 1.15, 1.21, 1.09, 1.04, 1.0];
  const history: PriceHistoryRow[] = multipliers.map((mult, idx) => {
    const d = new Date();
    d.setUTCHours(d.getUTCHours() - (multipliers.length - 1 - idx) * 6);
    const minPrice = Number((baseTotal * mult).toFixed(2));
    return {
      id: idx + 1,
      search_id: search.id,
      run_id: `${runId}-${idx}`,
      checked_at: d.toISOString(),
      min_price: minPrice,
      currency: search.currency || "EUR",
      best_depart_date: baseDate,
      best_return_date: tripDays !== null ? addDays(baseDate, tripDays) : null,
      best_deal_id: null,
      results_count: 5,
      status: "ok",
      queries_made: hub ? 12 : 8,
      errors_count: 0,
      duration_ms: 14200,
      details: { demo: true },
    };
  });

  return { deals, history };
}
