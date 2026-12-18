/**
 * LodeStar traffic simulation engine.
 *
 * Pure JavaScript: no React, no Leaflet. The same file can run in the browser
 * (the website demo), in Node, or on the Raspberry Pi backend later on.
 *
 * WHAT IT MODELS
 *   A fleet of "vehicle groups" (dots) drives from one origin to one
 *   destination. Each dot stands for `vehiclesPerDot` real vehicles spread over
 *   `lanes` lanes. When a dot arrives it waits a little, then departs again, so
 *   demand stays constant.
 *
 *   Every departure the routing POLICY decides which route the dot takes:
 *
 *     'single'    What the website argues navigation apps do today: every
 *                 driver is sent down the same fastest route (route 0).
 *
 *     'reactive'  A softer version of today's apps: pick the route that looked
 *                 fastest in the latest traffic report. The report is a few
 *                 minutes old, so drivers still herd onto the same road.
 *
 *     'lodestar'  Spread departures across routes in fixed shares
 *                 (30 / 30 / 30 / 10 by default) so no road takes the full load.
 *
 *   Movement uses a follow-the-leader rule (Pipes' car-following model): a dot
 *   may only drive as fast as the gap to the dot ahead allows,
 *       speed = (gap - dotLength) / headway
 *   so queues form by themselves when too many dots share one road, and a
 *   dot cannot enter a route while the entrance is still occupied.
 *
 * WHAT IT IS NOT
 *   A simplified teaching model, not a calibrated traffic simulator. Routes do
 *   not interact with each other (if two routes physically share a road, the
 *   model does not know). Numbers it produces are simulation outputs, not
 *   measurements of Cairo.
 */

export const DEFAULTS = {
  fleet: 100,               // number of dots
  vehiclesPerDot: 40,       // real vehicles represented by one dot
  lanes: 3,                 // lanes per direction on the corridor
  freeFlowKmh: 50,          // speed on an empty road
  vehicleSlotM: 7.5,        // road space one vehicle needs when stopped (length + gap)
  vehicleHeadwaySec: 1.5,   // time gap one vehicle keeps to the one ahead
  reportIntervalSec: 180,   // how stale the "traffic report" is ('reactive' only)
  respawnSec: [5, 40],      // wait before a dot departs again (rush-hour pace)
  split: [0.3, 0.3, 0.3, 0.1], // LodeStar target shares per route
  seed: 7,
};

/* ---------------------------- geometry helpers --------------------------- */

const EARTH_R = 6371000;
const rad = (d) => (d * Math.PI) / 180;

export function haversine(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.sqrt(h));
}

/** Turn a list of [lat, lng] points into a path with cumulative distances. */
export function buildPath(coords) {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) {
    cum.push(cum[i - 1] + haversine(coords[i - 1], coords[i]));
  }
  return { coords, cum, length: cum[cum.length - 1] };
}

/** [lat, lng] at `s` meters from the start of the path. */
export function pointAt(path, s) {
  const { cum, coords } = path;
  if (s <= 0) return coords[0];
  if (s >= path.length) return coords[coords.length - 1];
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= s) lo = mid;
    else hi = mid;
  }
  const seg = cum[hi] - cum[lo] || 1;
  const t = (s - cum[lo]) / seg;
  return [
    coords[lo][0] + (coords[hi][0] - coords[lo][0]) * t,
    coords[lo][1] + (coords[hi][1] - coords[lo][1]) * t,
  ];
}

/* ------------------------------- random ---------------------------------- */

// Small seeded generator so both demo maps get the same "random" demand.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------- engine --------------------------------- */

export class TrafficSim {
  /**
   * @param {Object} opts
   * @param {Array<{id:string, coords:number[][]}>} opts.routes
   * @param {'single'|'reactive'|'lodestar'} opts.mode
   * @param {Object} [opts.params]  overrides for DEFAULTS
   */
  constructor({ routes, mode, params = {} }) {
    this.p = { ...DEFAULTS, ...params };
    this.mode = mode;
    this.routes = routes.map((r) => ({ id: r.id, path: buildPath(r.coords) }));
    // Road length one dot occupies when stopped, and the time gap between dots.
    this.dotLen = (this.p.vehiclesPerDot * this.p.vehicleSlotM) / this.p.lanes;
    this.headway = (this.p.vehiclesPerDot / this.p.lanes) * this.p.vehicleHeadwaySec;
    this.reset();
  }

  reset() {
    const n = this.routes.length;
    this.rand = mulberry32(this.p.seed);
    this.time = 0;
    this.assigned = Array(n).fill(0);
    this.recent = []; // last finished trips
    this.completed = 0;
    this.lastReport = 0;
    this.reported = this.routes.map((r) => r.path.length / this.freeMs());
    this.vehicles = Array.from({ length: this.p.fleet }, (_, i) => ({
      id: i,
      route: -1,
      s: 0,
      speed: 0,
      state: 'waiting', // waiting -> queued (route chosen, entrance busy) -> driving
      departAt: this.rand() * 300, // first departures spread over 5 minutes
      wobble: 0.94 + this.rand() * 0.12, // each driver is a bit different
    }));
  }

  freeMs() {
    return this.p.freeFlowKmh / 3.6;
  }

  /* --- routing policy ------------------------------------------------- */

  choose() {
    const n = this.routes.length;
    if (this.mode === 'single' || n === 1) return 0;
    if (this.mode === 'lodestar') {
      // Largest gap between target share and actual share wins.
      const total = this.assigned.reduce((a, b) => a + b, 0) + 1;
      let best = 0;
      let bestGap = -Infinity;
      for (let i = 0; i < n; i++) {
        const gap = (this.p.split[i] ?? 0) * total - this.assigned[i];
        if (gap > bestGap) {
          bestGap = gap;
          best = i;
        }
      }
      return best;
    }
    // reactive: everybody reads the same slightly old report
    let best = 0;
    for (let i = 1; i < n; i++) if (this.reported[i] < this.reported[best]) best = i;
    return best;
  }

  /* --- time stepping -------------------------------------------------- */

  step(dtSec) {
    // Substep so fast-forward never skips over events and the
    // follow-the-leader rule stays stable (dt must be well below the headway).
    let left = dtSec;
    while (left > 0) {
      const dt = Math.min(left, 2);
      this.tick(dt);
      left -= dt;
    }
  }

  driversOn(i) {
    return this.vehicles.filter((v) => v.state === 'driving' && v.route === i);
  }

  tick(dt) {
    this.time += dt;
    const free = this.freeMs();

    // 1. Work out every driver's speed from the gap to the dot ahead.
    this.routes.forEach((_, i) => {
      const lane = this.driversOn(i).sort((a, b) => b.s - a.s); // leader first
      let leader = null;
      for (const v of lane) {
        let sp = free * v.wobble;
        if (leader) {
          const gap = leader.s - v.s;
          sp = Math.min(sp, Math.max(0, (gap - this.dotLen) / this.headway));
        }
        v.speed = sp;
        leader = v;
      }
    });

    // 2. Refresh the "traffic report" apps see (used by 'reactive').
    if (this.time - this.lastReport >= this.p.reportIntervalSec) {
      this.reported = this.routes.map((r, i) => {
        const lane = this.driversOn(i);
        const avg = lane.length ? lane.reduce((a, v) => a + v.speed, 0) / lane.length : free;
        return r.path.length / Math.max(avg, 0.5);
      });
      this.lastReport = this.time;
    }

    // 3. Move everybody and finish trips.
    for (const v of this.vehicles) {
      if (v.state !== 'driving') continue;
      v.s += v.speed * dt;
      const len = this.routes[v.route].path.length;
      if (v.s >= len) {
        this.recent.push({
          dur: this.time - v.departAt, // includes time spent queuing to enter
          free: len / free,
        });
        if (this.recent.length > 40) this.recent.shift();
        this.completed++;
        v.state = 'waiting';
        v.route = -1;
        v.speed = 0;
        const [a, b] = this.p.respawnSec;
        v.departAt = this.time + a + this.rand() * (b - a);
      }
    }

    // 4. Departures: first come, first served. A driver picks a route when
    //    ready and enters once the entrance is clear; otherwise it queues.
    const ready = this.vehicles
      .filter((v) => (v.state === 'waiting' && this.time >= v.departAt) || v.state === 'queued')
      .sort((a, b) => a.departAt - b.departAt);
    const queueRank = Array(this.routes.length).fill(0);
    for (const v of ready) {
      if (v.state === 'waiting') {
        v.route = this.choose();
        this.assigned[v.route]++;
        v.state = 'queued';
      }
      const lane = this.driversOn(v.route);
      const tail = lane.length ? Math.min(...lane.map((d) => d.s)) : Infinity;
      if (tail >= this.dotLen) {
        v.s = 0;
        v.state = 'driving';
        v.qIdx = -1;
      } else {
        v.qIdx = queueRank[v.route]++;
      }
    }
  }

  /* --- read-outs ------------------------------------------------------ */

  /**
   * [lat, lng] of a vehicle, or null if it is not shown.
   * A queued vehicle is reported at the start of its route; v.qIdx says where
   * it stands in the queue so the map can fan the queue out.
   */
  position(v) {
    if (v.state === 'driving') return pointAt(this.routes[v.route].path, v.s);
    if (v.state === 'queued') return this.routes[v.route].path.coords[0];
    return null;
  }

  metrics() {
    const freeKmh = this.p.freeFlowKmh;
    const totalAssigned = this.assigned.reduce((a, b) => a + b, 0);
    const routes = this.routes.map((r, i) => {
      const lane = this.driversOn(i);
      const kmh = lane.length
        ? (lane.reduce((a, v) => a + v.speed, 0) / lane.length) * 3.6
        : freeKmh;
      return {
        id: r.id,
        km: r.path.length / 1000,
        vehicles: lane.length * this.p.vehiclesPerDot,
        queued: this.vehicles.filter((v) => v.state === 'queued' && v.route === i).length,
        share: totalAssigned ? this.assigned[i] / totalAssigned : 0,
        kmh,
        load: Math.min(1, Math.max(0, 1 - kmh / freeKmh)), // 0 = free flowing, 1 = stopped
      };
    });

    let avgTripMin = null;
    let delayPct = null;
    if (this.recent.length) {
      const mean = (k) => this.recent.reduce((a, t) => a + t[k], 0) / this.recent.length;
      avgTripMin = mean('dur') / 60;
      delayPct = (mean('dur') / mean('free') - 1) * 100;
    }

    const driving = this.vehicles.filter((v) => v.state === 'driving');
    const avgKmh = driving.length
      ? (driving.reduce((a, v) => a + v.speed, 0) / driving.length) * 3.6
      : null;

    return {
      time: this.time,
      avgTripMin,
      delayPct,
      avgKmh,
      completed: this.completed,
      onRoad: driving.length * this.p.vehiclesPerDot,
      queuedVehicles: routes.reduce((a, r) => a + r.queued, 0) * this.p.vehiclesPerDot,
      routes,
    };
  }
}