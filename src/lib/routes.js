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
  },
  {
    id: 'balanced', // through Downtown
    color: '#7CC6A0',
    waypoints: [[30.0626, 31.2467], [30.0444, 31.2357]], // Ramses Square, Tahrir Square
  },
  {
    id: 'riverside', // south, along the Nile through Maadi
    color: '#86B5E0',
    waypoints: [[29.9602, 31.2569]], // Maadi Corniche
  },
  {
    id: 'relief', // north, over the Rod El Farag Axis
    color: '#D5A0C8',
    waypoints: [[30.0986, 31.2403]], // Rod El Farag Bridge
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

/**
 * Share of a route (0 to 1) that runs within ~120 m of an earlier route.
 * The first and last 3 km are ignored: every route must start at A and end at B.
 */
function sharedFraction(coords, others) {
  let total = 0;
  let hit = 0;
  const step = Math.max(1, Math.floor(coords.length / 150));
  for (let i = 0; i < coords.length; i += step) {
    const p = coords[i];
    if (haversine(p, ORIGIN.coords) < 3000 || haversine(p, DESTINATION.coords) < 3000) continue;
    total++;
    if (others.some((o) => o.some((q) => haversine(p, q) < 120))) hit++;
  }
  return total ? hit / total : 0;
}

async function load() {
  const routes = [];
  let fallbackUsed = false;
  for (const def of ROUTE_DEFS) {
    const points = [ORIGIN.coords, ...def.waypoints, DESTINATION.coords];
    let coords = await fetchOsrm(points);
    if (!coords) {
      coords = straightRoute(points);
      fallbackUsed = true;
    }
    routes.push({ id: def.id, color: def.color, coords, shared: sharedFraction(coords, routes.map((r) => r.coords)) });
    await new Promise((r) => setTimeout(r, 200)); // be polite to the public server
  }
  return { routes, source: fallbackUsed ? 'fallback' : 'osrm' };
}

// One shared request for every map on the page.
let cache = null;
export function loadRoutes() {
  if (!cache) cache = load();
  return cache;
}