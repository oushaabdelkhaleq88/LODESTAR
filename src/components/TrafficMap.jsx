import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TrafficSim, DEFAULTS } from '../lib/trafficSim';
import { loadRoutes, ORIGIN, DESTINATION } from '../lib/routes';

/* ------------------------------------------------------------------ */
/*  Copy                                                               */
/* ------------------------------------------------------------------ */
const STR = {
  en: {
    title: {
      single: 'Today: everyone takes the same route',
      reactive: 'Today: reactive navigation',
      lodestar: 'With LodeStar: predictive distribution',
    },
    sub: {
      single: 'Navigation apps send every driver down the same fastest route.',
      reactive: 'Every driver takes the fastest route in the latest traffic report.',
      lodestar: 'Drivers are split across routes in fixed shares (30/30/30/10).',
    },
    play: 'Play', pause: 'Pause', reset: 'Restart',
    speed: 'Simulation speed',
    clock: 'Simulated time',
    tiles: {
      trip: 'Average trip',
      delay: 'Delay vs. empty road',
      speed: 'Average speed',
      waiting: 'Vehicles waiting to enter',
    },
    routes: 'Routes',
    names: { express: 'Express', balanced: 'Balanced', riverside: 'Riverside', relief: 'Relief' },
    min: 'min', km: 'km', kmh: 'km/h', vehicles: 'vehicles', onRoad: 'on the road', waitingShort: 'waiting to enter', ofTrips: 'of trips',
    origin: 'Heliopolis Square', destination: 'Monib Station',
    loading: 'Loading Cairo routes',
    note: (n, lanes) =>
      `Simulation, not live traffic. Each dot is ${n} vehicles on a ${lanes}-lane road. Speed falls as the road fills (Greenshields model).`,
    source: {
      osrm: 'Road geometry: OpenStreetMap via OSRM',
      fallback: 'OSRM unreachable, showing straight-line fallback routes',
    },
    overlap: (names) =>
      `Heads up: ${names} follow the same roads as an earlier route for much of their length. The model treats every route as its own road, so move their via points in routes.js.`,
    mapLabel: 'Traffic simulation map of Greater Cairo',
    cars: 'Simulation cars',
    apply: 'Apply',
    carsHint: (min, max) => `Type a number from ${min} to ${max}`,
    carsText: 'Please type a number, not text. Digits only, for example 250.',
    carsMax: (max) => `That is more than the limit, so it was set to ${max}. Very high car counts can slow down or freeze the page.`,
    carsMin: (min) => `The minimum is ${min}, so it was set to ${min}.`,
  },
  ar: {
    title: {
      single: 'اليوم: الجميع يسلك الطريق نفسه',
      reactive: 'اليوم: الملاحة التفاعلية',
      lodestar: 'مع لودستار: التوزيع التنبؤي',
    },
    sub: {
      single: 'تطبيقات الملاحة ترسل كل السائقين عبر أسرع طريق نفسه.',
      reactive: 'كل سائق يسلك أسرع طريق في آخر تقرير مروري.',
      lodestar: 'يُوزَّع السائقون على الطرق بنسب ثابتة (30/30/30/10).',
    },
    play: 'تشغيل', pause: 'إيقاف مؤقت', reset: 'إعادة',
    speed: 'سرعة المحاكاة',
    clock: 'الوقت المحاكى',
    tiles: {
      trip: 'متوسط الرحلة',
      delay: 'التأخير مقارنة بطريق فارغ',
      speed: 'متوسط السرعة',
      waiting: 'مركبات بانتظار الدخول',
    },
    routes: 'الطرق',
    names: { express: 'السريع', balanced: 'المتوازن', riverside: 'الكورنيش', relief: 'التخفيف' },
    min: 'د', km: 'كم', kmh: 'كم/س', vehicles: 'مركبة', onRoad: 'على الطريق', waitingShort: 'بانتظار الدخول', ofTrips: 'من الرحلات',
    origin: 'ميدان هليوبوليس', destination: 'محطة مترو المنيب',
    loading: 'جارٍ تحميل طرق القاهرة',
    note: (n, lanes) =>
      `محاكاة وليست حركة مرور حية. كل نقطة تمثل ${n} مركبة على طريق من ${lanes} حارات. تنخفض السرعة كلما ازدحم الطريق (نموذج غرينشيلدز).`,
    source: {
      osrm: 'هندسة الطرق: OpenStreetMap عبر OSRM',
      fallback: 'تعذّر الوصول إلى OSRM، تُعرض طرق بديلة مستقيمة',
    },
    overlap: (names) =>
      `تنبيه: ${names} تسلك الطرق نفسها التي يسلكها طريق سابق لجزء كبير من مسارها. يعامل النموذج كل طريق كطريق مستقل، لذا عدّل نقاط المرور في routes.js.`,
    mapLabel: 'خريطة محاكاة حركة المرور في القاهرة الكبرى',
    cars: 'عدد سيارات المحاكاة',
    apply: 'تطبيق',
    carsHint: (min, max) => `اكتب رقماً من ${min} إلى ${max}`,
    carsText: 'من فضلك اكتب رقماً وليس نصاً. أرقام فقط، مثل 250.',
    carsMax: (max) => `الرقم أكبر من الحد المسموح، فتم ضبطه على ${max}. الأعداد الكبيرة جداً قد تبطئ الصفحة أو تجمّدها.`,
    carsMin: (min) => `الحد الأدنى ${min}، فتم ضبطه على ${min}.`,
  },
};

const SPEEDS = [30, 60, 120];
// Demo map only: allowed range for the "Simulation cars" box.
const MIN_CARS = 1;
const MAX_CARS = 1000; // above this the page gets sluggish, especially on phones

// Accepts western digits and Arabic-Indic digits; returns null for anything else.
const parseCars = (raw) => {
  const txt = String(raw)
    .trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  return /^\d+$/.test(txt) ? Number(txt) : null;
};
const START_HOUR = 7.5; // simulated clock starts at 07:30

const fmtClock = (sec) => {
  const t = START_HOUR * 3600 + sec;
  const h = Math.floor(t / 3600) % 24;
  const m = Math.floor((t % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/* ------------------------------------------------------------------ */
/*  Styles (scoped with the tm- prefix, uses the site's two colors)    */
/* ------------------------------------------------------------------ */
const CSS = `
.tm {
  --tm-ink: var(--ink, #1A2B1E);
  --tm-paper: var(--paper, #DDD3D9);
  --tm-dim: color-mix(in srgb, var(--tm-paper) 72%, transparent);
  --tm-rule: color-mix(in srgb, var(--tm-paper) 26%, transparent);
  container-type: inline-size;
  container-name: tm;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--tm-ink);
  color: var(--tm-paper);
  font-variant-numeric: tabular-nums;
}
.tm button { font: inherit; color: inherit; cursor: pointer; }

/* header */
.tm-head {
  display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between;
  padding: 10px 14px; border-bottom: 1px solid var(--tm-rule);
}
.tm-title { font-size: 1rem; font-weight: 700; line-height: 1.2; }
.tm-sub { display: block; margin-top: 2px; font-size: .8rem; font-weight: 400; color: var(--tm-dim); max-width: 46ch; }
.tm-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tm-btn, .tm-seg button {
  background: transparent; border: 1px solid var(--tm-paper); padding: 5px 12px; font-size: .85rem;
  transition: background-color .15s, color .15s;
}
.tm-btn:hover, .tm-seg button:hover { background: var(--tm-paper); color: var(--tm-ink); }
.tm-seg { display: inline-flex; }
.tm-seg button + button { border-inline-start: 0; }
.tm-seg button[aria-pressed="true"] { background: var(--tm-paper); color: var(--tm-ink); font-weight: 700; }
.tm-clock { font-size: .85rem; color: var(--tm-dim); min-width: 5.5ch; text-align: end; }
.tm-clock b { color: var(--tm-paper); font-size: 1.05rem; margin-inline-start: 6px; }

/* simulation cars box (demo map only) */
.tm-cars { display: inline-flex; align-items: center; gap: 6px; font-size: .85rem; }
.tm-cars input {
  width: 6ch; background: transparent; color: inherit; border: 1px solid var(--tm-paper);
  padding: 5px 8px; font: inherit; text-align: center; border-radius: 0;
}
.tm-cars input:focus-visible { outline: 2px solid var(--tm-paper); outline-offset: 2px; }
.tm-cars-msg { flex-basis: 100%; margin: 0; font-size: .75rem; line-height: 1.35; color: var(--tm-dim); }
.tm-cars-msg.tm-cars-warn { color: var(--tm-paper); font-weight: 700; }

/* body */
.tm-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.tm-mapwrap { position: relative; z-index: 0; isolation: isolate; flex: 1; min-height: 190px; direction: ltr; }
.tm-mapwrap .leaflet-container { background: var(--tm-ink); font: inherit; }
.tm-mapwrap .leaflet-tile-pane { filter: invert(1) grayscale(1) brightness(.9) contrast(.9); opacity: .5; }
.tm-mapwrap .leaflet-control-attribution {
  background: color-mix(in srgb, var(--tm-ink) 85%, transparent); color: var(--tm-dim); font-size: 10px;
}
.tm-mapwrap .leaflet-control-attribution a { color: var(--tm-paper); }
.tm-mapwrap .leaflet-bar { border: 1px solid var(--tm-paper); box-shadow: none; border-radius: 0; }
.tm-mapwrap .leaflet-bar a {
  background: var(--tm-ink); color: var(--tm-paper); border-bottom: 1px solid var(--tm-rule); border-radius: 0;
}
.tm-mapwrap .leaflet-bar a:hover { background: var(--tm-paper); color: var(--tm-ink); }

/* route lines: a faint base line plus marching dots whose pace follows congestion */
.tm-flow { stroke-dasharray: 1 13; stroke-linecap: round; animation: tm-flow 1.2s linear infinite; }
@keyframes tm-flow { to { stroke-dashoffset: -14; } }

/* origin / destination markers */
.tm-hub-wrap { background: none; border: 0; }
.tm-hub {
  position: relative; width: 30px; height: 30px; display: grid; place-items: center;
  background: var(--tm-paper); color: var(--tm-ink); border: 3px solid var(--tm-ink);
  border-radius: 50%; font-weight: 800; font-size: 13px; box-shadow: 0 0 0 2px var(--tm-paper);
}
.tm-hub-origin::after {
  content: ''; position: absolute; inset: -9px; border-radius: 50%; border: 2px solid var(--tm-paper);
  animation: tm-pulse 2.4s ease-out infinite;
}
@keyframes tm-pulse { from { transform: scale(.7); opacity: .9; } to { transform: scale(1.5); opacity: 0; } }
.tm-tip {
  background: var(--tm-ink); color: var(--tm-paper); border: 1px solid var(--tm-paper);
  border-radius: 0; box-shadow: none; font-weight: 600; font-size: 12px; padding: 3px 8px;
}
.tm-tip::before { display: none; }

/* panel (bottom strip when narrow, right column when wide) */
.tm-panel {
  border-top: 1px solid var(--tm-rule); padding: 10px 12px; display: grid; gap: 10px;
  animation: tm-in .5s ease-out both;
}
@keyframes tm-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.tm-h { font-size: .75rem; font-weight: 700; color: var(--tm-dim); margin: 0 0 6px; }
.tm-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.tm-tile { border: 1px solid var(--tm-rule); padding: 8px 10px; min-width: 0; }
.tm-tile b { display: block; font-size: 1.25rem; line-height: 1.1; white-space: nowrap; }
.tm-tile small { display: block; margin-top: 3px; font-size: .7rem; color: var(--tm-dim); line-height: 1.25; }

.tm-routes { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 16px; }
.tm-route { display: flex; align-items: center; gap: 6px; font-size: .8rem; }
.tm-swatch { width: 10px; height: 10px; border-radius: 50%; flex: none; }
.tm-rkm, .tm-rdetail { display: none; color: var(--tm-dim); font-size: .75rem; }
.tm-bar { display: none; height: 4px; background: var(--tm-rule); overflow: hidden; }
.tm-bar i { display: block; height: 100%; transition: width .5s ease; }
.tm-note, .tm-source { display: none; font-size: .72rem; color: var(--tm-dim); line-height: 1.45; margin: 0; }
.tm-warn { color: var(--tm-paper); border: 1px solid var(--tm-paper); padding: 2px 6px; }

/* loading */
.tm-loading { position: absolute; inset: 0; display: grid; place-content: center; gap: 14px; text-align: center; z-index: 5; background: var(--tm-ink); }
.tm-loadbar { width: 180px; height: 3px; background: var(--tm-rule); position: relative; overflow: hidden; margin-inline: auto; }
.tm-loadbar::after { content: ''; position: absolute; inset-block: 0; width: 40%; background: var(--tm-paper); animation: tm-load 1.1s ease-in-out infinite; }
@keyframes tm-load { from { inset-inline-start: -40%; } to { inset-inline-start: 100%; } }

@container tm (max-width: 520px) {
  .tm-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tm-sub { display: none; }
}

@container tm (min-width: 860px) {
  .tm-body { flex-direction: row; }
  .tm-panel {
    width: 340px; flex: none; border-top: 0; border-inline-start: 1px solid var(--tm-rule);
    overflow: auto; align-content: start; padding: 16px; gap: 18px;
  }
  .tm-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tm-routes { flex-direction: column; flex-wrap: nowrap; gap: 14px; }
  .tm-route { display: grid; grid-template-columns: 12px 1fr auto; gap: 3px 10px; font-size: .9rem; }
  .tm-rname { font-weight: 700; }
  .tm-rkm { display: inline; margin-inline-start: 8px; font-weight: 400; }
  .tm-rdetail { display: block; grid-column: 2 / -1; }
  .tm-bar { display: block; grid-column: 1 / -1; }
  .tm-note, .tm-source { display: block; }
}

@media (prefers-reduced-motion: reduce) {
  .tm-flow, .tm-hub-origin::after, .tm-loadbar::after, .tm-panel { animation: none; }
}
`;

/* ------------------------------------------------------------------ */
/*  Map pieces                                                         */
/* ------------------------------------------------------------------ */
const hubIcon = (label, kind) =>
  L.divIcon({
    className: 'tm-hub-wrap',
    html: `<div class="tm-hub tm-hub-${kind}">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
const ORIGIN_ICON = hubIcon('A', 'origin');
const DEST_ICON = hubIcon('B', 'dest');

/** Keeps Leaflet sized to its container and fits the routes once it has a real size. */
function MapSizer({ bounds }) {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    let fitted = false;
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      if (!fitted && el.clientHeight > 60) {
        map.fitBounds(bounds, { padding: [30, 30] });
        fitted = true;
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [map, bounds]);
  return null;
}

/** Route lines. Memoised so the 4 Hz metrics refresh doesn't touch the map. */
const RouteLayers = memo(function RouteLayers({ routes, lineRefs }) {
  return routes.map((r, i) => (
    <Fragment key={r.id}>
      <Polyline
        positions={r.coords}
        pathOptions={{ color: r.color, weight: 3, opacity: 0.32, interactive: false }}
      />
      <Polyline
        ref={(el) => { lineRefs.current[i] = el; }}
        positions={r.coords}
        pathOptions={{ color: r.color, weight: 4, opacity: 1, className: 'tm-flow', interactive: false }}
      />
    </Fragment>
  ));
});

/**
 * Draws the vehicles and runs the animation loop.
 * Vehicles are moved straight on the canvas every frame (no React re-render),
 * which keeps 100 moving dots smooth even on a weak phone.
 */
function Fleet({ sim, active, timeScale, colors, resetKey, onMetrics }) {
  const map = useMap();
  const dotsRef = useRef([]);
  const groupRef = useRef(null);
  const live = useRef({ active, timeScale });
  live.current = { active, timeScale };

  useEffect(() => {
    const pane = map.getPane('vehicles') || map.createPane('vehicles');
    pane.style.zIndex = 450;
    const renderer = L.canvas({ pane: 'vehicles', padding: 0.3 });
    const group = L.layerGroup().addTo(map);
    groupRef.current = group;
    dotsRef.current = sim.vehicles.map(() => ({
      layer: L.circleMarker([0, 0], {
        renderer,
        radius: 3.5,
        weight: 1,
        color: '#1A2B1E',
        opacity: 0.9,
        fillOpacity: 0.95,
        interactive: false,
      }),
      shown: false,
      route: -1,
    }));
    return () => {
      group.remove();
      groupRef.current = null;
    };
  }, [map, sim, resetKey]);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let lastMetrics = 0;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const { active: on, timeScale: scale } = live.current;
      if (on) sim.step(dt * scale);

      const group = groupRef.current;
      if (group) {
        sim.vehicles.forEach((v, i) => {
          const d = dotsRef.current[i];
          if (!d) return;
          const pos = sim.position(v);
          if (!pos) {
            if (d.shown) { group.removeLayer(d.layer); d.shown = false; }
            return;
          }
          if (v.state === 'queued') {
            // Fan the queue out beside the origin so waiting traffic is visible.
            const k = Math.max(0, v.qIdx);
            const pt = map.latLngToLayerPoint(pos).add(L.point(16 + (k % 8) * 8, 16 + Math.floor(k / 8) * 8));
            d.layer.setLatLng(map.layerPointToLatLng(pt));
          } else {
            d.layer.setLatLng(pos);
          }
          if (d.route !== v.route) {
            d.layer.setStyle({ fillColor: colors[v.route] });
            d.route = v.route;
          }
          if (!d.shown) { group.addLayer(d.layer); d.shown = true; }
        });
      }

      if (now - lastMetrics > 250) {
        lastMetrics = now;
        onMetrics(sim.metrics());
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sim, colors, onMetrics]);

  return null;
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function TrafficMap({ mode = 'reactive', lang = 'en', carControl = false, hideZoom = false }) {
  const t = STR[lang] || STR.en;
  const rootRef = useRef(null);
  const lineRefs = useRef([]);

  const [data, setData] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [running, setRunning] = useState(true);
  const [visible, setVisible] = useState(true);
  const [timeScale, setTimeScale] = useState(60);
  const [resetKey, setResetKey] = useState(0);
  const [fleetSize, setFleetSize] = useState(DEFAULTS.fleet);
  const [carsText, setCarsText] = useState(String(DEFAULTS.fleet));
  const [carsMsg, setCarsMsg] = useState(null); // { text, warn }

  // 1. Load the routes (shared between maps, fetched once).
  useEffect(() => {
    let alive = true;
    loadRoutes().then((d) => alive && setData(d));
    return () => { alive = false; };
  }, []);

  // 2. Pause automatically when the map is scrolled out of view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 3. One simulation per map, rebuilt if the routes or the policy change.
  // 'single' mode only ever uses the first route, so only that one is drawn.
  const routes = useMemo(
    () => (data ? (mode === 'single' ? data.routes.slice(0, 1) : data.routes) : null),
    [data, mode]
  );
  const sim = useMemo(
    () => (routes ? new TrafficSim({ routes, mode, params: carControl ? { fleet: fleetSize } : {} }) : null),
    [routes, mode, carControl, fleetSize]
  );
  const colors = useMemo(() => (routes ? routes.map((r) => r.color) : []), [routes]);
  const bounds = useMemo(
    () => (routes ? L.latLngBounds(routes.flatMap((r) => r.coords)) : null),
    [routes]
  );
  const overlapping = useMemo(
    () =>
      routes && mode !== 'single'
        ? routes.filter((r) => r.shared > 0.3).map((r) => (t.names[r.id] || r.id))
        : [],
    [routes, mode, t]
  );

  // Marching dots slow down as a route fills up.
  const handleMetrics = useCallback((m) => {
    setMetrics(m);
    m.routes.forEach((r, i) => {
      const el = lineRefs.current[i]?.getElement?.();
      if (!el) return;
      const dur = (0.5 + r.load * 3).toFixed(1) + 's';
      if (el.dataset.dur !== dur) {
        el.dataset.dur = dur;
        el.style.animationDuration = dur;
      }
    });
  }, []);

  const restart = () => {
    if (!sim) return;
    sim.reset();
    setResetKey((k) => k + 1);
    setMetrics(sim.metrics());
  };

  const applyCars = (e) => {
    e.preventDefault();
    const n = parseCars(carsText);
    if (n === null) {
      setCarsMsg({ text: t.carsText, warn: true });
      return;
    }
    let next = n;
    let msg = null;
    if (n > MAX_CARS) { next = MAX_CARS; msg = { text: t.carsMax(MAX_CARS), warn: true }; }
    else if (n < MIN_CARS) { next = MIN_CARS; msg = { text: t.carsMin(MIN_CARS), warn: true }; }
    setCarsText(String(next));
    setCarsMsg(msg);
    if (next !== fleetSize) {
      setFleetSize(next);
      setMetrics(null);
      setResetKey((k) => k + 1);
    }
  };

  const m = metrics;
  const fmt = (v, digits = 0) => (v == null ? '–' : v.toFixed(digits));

  return (
    <div ref={rootRef} className="tm" role="region" aria-label={t.mapLabel}>
      <style>{CSS}</style>

      <div className="tm-head">
        <div className="tm-title">
          {t.title[mode]}
          <span className="tm-sub">{t.sub[mode]}</span>
        </div>
        <div className="tm-controls">
          <button type="button" className="tm-btn" onClick={() => setRunning((r) => !r)}>
            {running ? t.pause : t.play}
          </button>
          <div className="tm-seg" role="group" aria-label={t.speed}>
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={timeScale === s} onClick={() => setTimeScale(s)}>
                {s}×
              </button>
            ))}
          </div>
          <button type="button" className="tm-btn" onClick={restart}>{t.reset}</button>
          {carControl && (
            <form className="tm-cars" onSubmit={applyCars} noValidate>
              <label htmlFor="tm-cars-input">{t.cars}</label>
              <input
                id="tm-cars-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={carsText}
                onChange={(e) => { setCarsText(e.target.value); if (carsMsg) setCarsMsg(null); }}
                aria-describedby="tm-cars-msg"
              />
              <button type="submit" className="tm-btn">{t.apply}</button>
              <p id="tm-cars-msg" role="status" className={`tm-cars-msg${carsMsg?.warn ? ' tm-cars-warn' : ''}`}>
                {carsMsg ? carsMsg.text : t.carsHint(MIN_CARS, MAX_CARS)}
              </p>
            </form>
          )}
          <span className="tm-clock">
            {t.clock}
            <b>{fmtClock(m ? m.time : 0)}</b>
          </span>
        </div>
      </div>

      <div className="tm-body">
        <div className="tm-mapwrap">
          {!data && (
            <div className="tm-loading">
              <span>{t.loading}</span>
              <span className="tm-loadbar" />
            </div>
          )}
          <MapContainer
            center={ORIGIN.coords}
            zoom={12}
            scrollWheelZoom={false}
            zoomControl={!hideZoom}
            doubleClickZoom={!hideZoom}
            touchZoom={!hideZoom}
            boxZoom={!hideZoom}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              maxZoom={19}
            />
            {data && (
              <>
                <MapSizer bounds={bounds} />
                <RouteLayers routes={routes} lineRefs={lineRefs} />
                <Marker position={ORIGIN.coords} icon={ORIGIN_ICON}>
                  <Tooltip permanent direction="top" offset={[0, -16]} className="tm-tip">{t.origin}</Tooltip>
                </Marker>
                <Marker position={DESTINATION.coords} icon={DEST_ICON}>
                  <Tooltip permanent direction="top" offset={[0, -16]} className="tm-tip">{t.destination}</Tooltip>
                </Marker>
                {sim && (
                  <Fleet
                    sim={sim}
                    active={running && visible}
                    timeScale={timeScale}
                    colors={colors}
                    resetKey={resetKey}
                    onMetrics={handleMetrics}
                  />
                )}
              </>
            )}
          </MapContainer>
        </div>

        <aside className="tm-panel">
          <div>
            <div className="tm-tiles">
              <div className="tm-tile">
                <b>{fmt(m?.avgTripMin)} {m?.avgTripMin != null && t.min}</b>
                <small>{t.tiles.trip}</small>
              </div>
              <div className="tm-tile">
                <b>{m?.delayPct != null ? `+${fmt(Math.max(0, m.delayPct))}%` : '–'}</b>
                <small>{t.tiles.delay}</small>
              </div>
              <div className="tm-tile">
                <b>{fmt(m?.avgKmh)} {m?.avgKmh != null && t.kmh}</b>
                <small>{t.tiles.speed}</small>
              </div>
              <div className="tm-tile">
                <b>{m ? m.queuedVehicles.toLocaleString('en') : '–'}</b>
                <small>{t.tiles.waiting}</small>
              </div>
            </div>
          </div>

          <div>
            <h3 className="tm-h">{t.routes}</h3>
            <ul className="tm-routes">
              {routes &&
                routes.map((r, i) => {
                  const row = m?.routes[i];
                  return (
                    <li key={r.id} className="tm-route">
                      <span className="tm-swatch" style={{ background: r.color }} />
                      <span className="tm-rname">
                        {t.names[r.id]}
                        {row && <span className="tm-rkm">{fmt(row.km)} {t.km}</span>}
                      </span>
                      <span>{row ? `${fmt(row.kmh)} ${t.kmh}` : '–'}</span>
                      <span className="tm-rdetail">
                        {row
                          ? `${Math.round(row.vehicles).toLocaleString('en')} ${t.vehicles} ${t.onRoad}` +
                            (row.queued ? `, ${(row.queued * DEFAULTS.vehiclesPerDot).toLocaleString('en')} ${t.waitingShort}` : '') +
                            `, ${fmt(row.share * 100)}% ${t.ofTrips}`
                          : ''}
                      </span>
                      <span className="tm-bar" aria-hidden="true">
                        <i style={{ width: `${row ? Math.round(row.load * 100) : 0}%`, background: r.color }} />
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>

          <p className="tm-note">{t.note(DEFAULTS.vehiclesPerDot, DEFAULTS.lanes)}</p>
          {data && (
            <p className="tm-source">
              {data.source === 'fallback' ? (
                <span className="tm-warn">{t.source.fallback}</span>
              ) : (
                t.source.osrm
              )}
            </p>
          )}
          {overlapping.length > 0 && <p className="tm-source">{t.overlap(overlapping.join(', '))}</p>}
        </aside>
      </div>
    </div>
  );
}