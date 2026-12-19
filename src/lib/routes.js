import { haversine } from './trafficSim';

/**
 * Cairo routes used by both demo maps.
 *
 * Both maps use the SAME origin, destination and routes, so the only thing
 * that differs between "today" and "with LodeStar" is the routing policy.
 *
 * Road geometry comes from OSRM (OpenStreetMap data). The public demo server
 * is fine for a demo but is rate limited and has no uptime promise; for the
 * real product, host your own OSRM instance (it runs fine on a small server).
 */

export const ORIGIN = { id: 'origin', coords: [30.0871, 31.3275] };      // Heliopolis Square
export const DESTINATION = { id: 'destination', coords: [29.9817, 31.1767] }; // Monib Station

// Data colors. The two brand colors can't separate four routes on a map,
// so these four are chosen to sit well on the dark green map background.
// One or two "via" points per route, spread over different parts of the city.
// More via points means more zig-zags, because OSRM must pass through each one.
// If a route still looks wrong on the map, nudge or remove its via points here.
export const ROUTE_DEFS = [
  {
    id: 'express', // Salah Salem corridor (the main road everyone is sent down today)
    color: '#E8C06B',
    waypoints: [[30.0734, 31.2877], [30.0461, 31.2636]], // Abbasiya, Al-Azhar
    alternatives: [[[30.0734, 31.2877], [30.0287, 31.2600]]], // tried only if the first choice overlaps
  },
  {
    id: 'balanced', // through Downtown
    color: '#7CC6A0',
    waypoints: [[30.0626, 31.2467], [30.0444, 31.2357]], // Ramses Square, Tahrir Square
    alternatives: [
      [[30.0600, 31.2400], [30.0380, 31.2100]], // Zamalek, Dokki
      [[30.0500, 31.2300], [30.0131, 31.2089]], // Tahrir, Giza Square
    ],
  },
  {
    id: 'riverside', // south, along the Nile through Maadi
    color: '#86B5E0',
    waypoints: [[29.9602, 31.2569]], // Maadi Corniche
    alternatives: [
      [[30.0050, 31.2330], [29.9602, 31.2569]], // Roda, Maadi Corniche
      [[30.0090, 31.3300], [29.9560, 31.2800]], // Ring Road side
    ],
  },
  {
    id: 'relief', // north, over the Rod El Farag Axis
    color: '#D5A0C8',
    waypoints: [[30.0986, 31.2403]], // Rod El Farag Bridge
    alternatives: [
      [[30.1130, 31.2450]], // Shubra
      [[30.1200, 31.3000], [30.0986, 31.2403]], // far north, then the bridge
    ],
  },
];

const OSRM = 'https://router.project-osrm.org/route/v1/driving';

async function fetchOsrm(points, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const coords = points.map((p) => `${p[1]},${p[0]}`).join(';');
    const res = await fetch(`${OSRM}/${coords}?overview=full&geometries=geojson`, {
      signal: ctrl.signal,
    });
    const data = await res.json();
    if (data.code === 'Ok' && data.routes?.[0]) {
      return data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    }
  } catch (err) {
    console.warn('OSRM request failed:', err.message);
  } finally {
    clearTimeout(timer);
  }
  return null;
}

// Used only when OSRM can't be reached, so the demo still runs offline.
function straightRoute(points, stepsPerLeg = 60) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    for (let j = 0; j < stepsPerLeg; j++) {
      const t = j / stepsPerLeg;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/* ------------------------------------------------------------------ */
/*  Keeping the four routes apart, on real roads only                   */
/*                                                                     */
/*  Each route has a first choice of via points plus alternatives. The  */
/*  first choice that shares at most ACCEPT with the earlier routes     */
/*  wins; if none does, the least overlapping real route is used. Lines */
/*  are never moved off the road. The first and last ~1 km are ignored: */
/*  every route must start at A and end at B.                           */
/*                                                                     */
/*  Load order: public/routes.json (if you saved one) > this browser's  */
/*  cache > the OSRM server. See saveRoutes in the README of this file. */
/* ------------------------------------------------------------------ */
const NEAR_M = 150;      // closer than this counts as "the same road"
const END_M = 1000;      // ignore this much around A and B
const ACCEPT = 0.06;     // up to 6% overlap is fine
const MAX_LEN_M = 42000; // reject absurd detours
const M_LAT = 111320;

const dxm = (a, b) => (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180) * M_LAT;
const dym = (a, b) => (b[0] - a[0]) * M_LAT;
const closer = (a, b, r) => dxm(a, b) ** 2 + dym(a, b) ** 2 < r * r;
const nearEnds = (p) => closer(p, ORIGIN.coords, END_M) || closer(p, DESTINATION.coords, END_M);
const pathLength = (c) => c.reduce((n, p, i) => (i ? n + haversine(c[i - 1], p) : 0), 0);
const sample = (routes) => routes.flatMap((c) => c.filter((_, i) => i % 3 === 0));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Share of a route (0 to 1) that runs on the same road as an earlier route. */
function sharedFraction(coords, pool) {
  let total = 0;
  let hit = 0;
  for (const p of coords) {
    if (nearEnds(p)) continue;
    total++;
    if (pool.some((q) => closer(p, q, NEAR_M))) hit++;
  }
  return total ? hit / total : 0;
}

async function fetchRetry(points) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const coords = await fetchOsrm(points);
    if (coords) return coords;
    await wait(700 * (attempt + 1)); // the free server sometimes says no; wait and retry
  }
  return null;
}

async function pickRoute(def, earlier) {
  const pool = sample(earlier);
  let best = null;
  for (const wp of [def.waypoints, ...(def.alternatives || [])]) {
    const points = [ORIGIN.coords, ...wp, DESTINATION.coords];
    const coords = await fetchRetry(points);
    if (coords && pathLength(coords) < MAX_LEN_M) {
      const shared = sharedFraction(coords, pool);
      if (!best || shared < best.shared) best = { coords, shared };
      if (shared <= ACCEPT) break;
    }
    await wait(250); // be polite to the public server
  }
  return best;
}

/* Saved results: a file you ship, then this browser's cache */
const CACHE_KEY = 'lodestar-routes-' + JSON.stringify(ROUTE_DEFS).length;
const round = (c) => c.map(([a, b]) => [+a.toFixed(5), +b.toFixed(5)]);
const valid = (d) => d?.routes?.length === ROUTE_DEFS.length && d.routes.every((r) => r.coords?.length > 10);

async function readSaved() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}routes.json`);
    if (res.ok) {
      const d = await res.json();
      if (valid(d)) return d;
    }
  } catch { /* no file shipped: fine */ }
  try {
    const d = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (valid(d)) return d;
  } catch { /* nothing cached */ }
  return null;
}

async function load() {
  const saved = await readSaved();
  if (saved) return saved;

  const routes = [];
  let fallbackUsed = false;
  for (const def of ROUTE_DEFS) {
    let r = await pickRoute(def, routes.map((x) => x.coords));
    if (!r) {
      // OSRM unreachable: straight lines so the demo still runs (not real roads)
      fallbackUsed = true;
      r = { coords: straightRoute([ORIGIN.coords, ...def.waypoints, DESTINATION.coords]), shared: 0 };
    }
    routes.push({ id: def.id, color: def.color, coords: round(r.coords), shared: r.shared });
  }
  const data = { routes, source: fallbackUsed ? 'fallback' : 'osrm' };
  if (!fallbackUsed) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
  }
  // To ship these exact routes: open the site, then in the console run
  //   copy(JSON.stringify(window.__lodestarRoutes))
  // and save the text as public/routes.json
  if (typeof window !== 'undefined') window.__lodestarRoutes = data;
  return data;
}

// One shared request for every map on the page.
let cache = null;
export function loadRoutes() {
  if (!cache) cache = load();
  return cache;
}
