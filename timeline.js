// Reads Google Maps Timeline exports in the browser and finds the trips in them.
// Formats: Android export (semanticSegments), iPhone export (a plain array), older Google Takeout (timelineObjects).
const Timeline = (() => {
  const RAD = Math.PI / 180, km = (a, b) => { const q = Math.sin((b.la - a.la) * RAD / 2) ** 2 + Math.cos(a.la * RAD) * Math.cos(b.la * RAD) * Math.sin((b.lo - a.lo) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(q))); };
  const MODE = { IN_PASSENGER_VEHICLE: 'car', IN_VEHICLE: 'car', IN_ROAD_VEHICLE: 'car', IN_TAXI: 'car', MOTORCYCLING: 'bike', IN_BUS: 'bus', IN_TRAIN: 'train', IN_RAIL_VEHICLE: 'train', IN_SUBWAY: 'train', IN_TRAM: 'train', IN_FERRY: 'ferry', BOATING: 'ferry', FLYING: 'flight', CYCLING: 'cycle', WALKING: 'walk', HIKING: 'walk', RUNNING: 'walk' };
  const mode = t => MODE[String(t || '').toUpperCase().replace(/ /g, '_')] || null;
  const pos = v => {
    if (typeof v === 'string') { const m = /(-?\d+(?:\.\d+)?)[°\s]*,\s*(-?\d+(?:\.\d+)?)/.exec(v); v = m ? { la: +m[1], lo: +m[2] } : null; }
    else if (v?.latLng) return pos(v.latLng); else if (v?.latitudeE7 != null) v = { la: v.latitudeE7 / 1e7, lo: v.longitudeE7 / 1e7 }; else if (v?.latE7 != null) v = { la: v.latE7 / 1e7, lo: v.lngE7 / 1e7 }; else return null;
    return v && Math.abs(v.la) <= 84 && Math.abs(v.lo) <= 180 && (v.la || v.lo) ? v : null;
  };
  const time = s => { const t = Date.parse(s); return isNaN(t) ? null : t / 1000; }, off = s => { const m = /([+-])(\d\d):?(\d\d)$/.exec(s || ''); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) * 60 : null; };

  function parse(files) {
    const V = [], A = [], P = []; let known = false;
    const seg = x => {
      const a = time(x.startTime), b = time(x.endTime); if (a == null) return; const o = off(x.startTime);
      if (x.visit && !(+x.visit.hierarchyLevel > 0)) { const p = pos(x.visit.topCandidate?.placeLocation); if (p && b != null) V.push({ a, b, ...p, o }); }
      if (x.activity) { const p = pos(x.activity.start), q = pos(x.activity.end); if (p && q && b != null) A.push({ a, b, p, q, m: mode(x.activity.topCandidate?.type), d: (+x.activity.distanceMeters || 0) / 1000 }); }
      for (const q of x.timelinePath || []) { const p = pos(q.point); if (p) { const t = q.time ? time(q.time) : a + (+q.durationMinutesOffsetFromStartTime || 0) * 60; if (t != null) P.push({ t, ...p }); } }
    };
    for (const f of files) {
      if (Array.isArray(f) && f.some(x => x?.startTime && (x.visit || x.activity || x.timelinePath))) { known = true; f.forEach(seg); }
      else if (Array.isArray(f?.semanticSegments)) { known = true; f.semanticSegments.forEach(seg); }
      else if (Array.isArray(f?.timelineObjects)) {
        known = true; for (const x of f.timelineObjects) {
          const s = x.activitySegment, v = x.placeVisit, d = (s || v)?.duration, a = time(d?.startTimestamp || new Date(+d?.startTimestampMs).toJSON?.()), b = time(d?.endTimestamp || new Date(+d?.endTimestampMs).toJSON?.()); if (a == null || b == null) continue;
          if (v) { const p = pos(v.location); if (p) V.push({ a, b, ...p, o: null }); }
          if (s) { const p = pos(s.startLocation), q = pos(s.endLocation); if (p && q) A.push({ a, b, p, q, m: mode(s.activityType), d: (+s.distance || 0) / 1000 }); const raw = s.simplifiedRawPath?.points; if (raw?.length) for (const r of raw) { const u = pos(r), t = time(r.timestamp) ?? (+r.timestampMs / 1000 || null); if (u && t) P.push({ t, ...u }); } else { const w = s.waypointPath?.waypoints || []; w.forEach((r, i) => { const u = pos(r); if (u) P.push({ t: a + (b - a) * (i + 1) / (w.length + 1), ...u }); }); } }
        }
      }
    }
    if (!known) return null; const by = k => (x, y) => x[k] - y[k]; V.sort(by('a')); A.sort(by('a')); P.sort(by('t')); return { V, A, P };
  }

  // ---------- trips ----------
  function trips(D, places, min = 10) {
    const { V, A, P } = D, local = (t, lo) => { let v = near(V, t); return t + (v?.o ?? Math.round(lo / 15) * 3600); };
    function near(L, t) { let a = 0, b = L.length - 1; while (a < b) { const m = (a + b + 1) >> 1; L[m].a <= t ? a = m : b = m - 1; } return L[a]; }
    const day = (t, lo) => new Date(local(t, lo) * 1000).toISOString().slice(0, 10);
    // every known position: path fixes outside visits, plus each visit's start and end
    const N = []; let k = 0; for (const p of P) { while (k < V.length && V[k].b < p.t) k++; if (!(k < V.length && V[k].a <= p.t)) N.push({ ...p, w: 1 }); }
    V.forEach((v, i) => { N.push({ t: v.a + 1, la: v.la, lo: v.lo, w: 6, v: i }, { t: Math.max(v.a + 2, v.b - 1), la: v.la, lo: v.lo, w: 6, v: i }); });
    for (const a of A) if (a.d > 1) N.push({ t: a.a + .5, ...a.p, w: 1 }, { t: a.b - .5, ...a.q, w: 1 }); N.sort((a, b) => a.t - b.t); if (N.length < 4) return [];
    // home: where most nights within a month either side were spent
    const nights = []; { let j = 0; const lo = N[0].lo; for (let t = Math.floor((N[0].t + lo * 240) / 86400) * 86400 + 97200 - lo * 240; t < N.at(-1).t; t += 86400) { while (j < V.length - 1 && V[j].b < t) j++; const c = [V[j - 1], V[j]].filter(Boolean).map(v => [Math.max(v.a - t, t - v.b, 0), v]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < 5 * 3600) nights.push({ t, la: c[1].la, lo: c[1].lo }); } }
    if (!nights.length) nights.push({ t: N[0].t, la: N[0].la, lo: N[0].lo });
    const homes = nights.map((n, i) => { const w = nights.slice(Math.max(0, i - 40), i + 41).filter(x => Math.abs(x.t - n.t) < 30.5 * 86400), u = []; for (const x of w) { const g = u.find(g => km(g, x) < 15); g ? g.n++ : u.push({ ...x, n: 1 }); } u.sort((a, b) => b.n - a.n); return { t: n.t, la: u[0].la, lo: u[0].lo }; });
    { let cur = homes[0]; for (let i = 0; i < homes.length; i++) { const q = homes[i]; if (km(q, cur) > 15 && km(nights[i], q) < 15) { cur = q; for (let j = i - 1; j >= 0 && km(nights[j], cur) < 15; j--) Object.assign(homes[j], { la: cur.la, lo: cur.lo }); } homes[i] = { t: homes[i].t, la: cur.la, lo: cur.lo }; } }   // a move counts from the first night in the new home
    let h = 0; const home = t => { while (h < homes.length - 1 && homes[h + 1].t <= t) h++; while (h > 0 && homes[h].t > t) h--; return homes[h]; };
    const rin = Math.min(8, min * .8), v = (x, y) => km(x, y) / Math.max(.05, (y.t - x.t) / 3600), T = [];
    const bases = []; for (const q of homes) if (!bases.some(b => km(b, q) < 15)) bases.push(q);   // every place that has been home
    // journeys away from a base between two points in the record
    const scan = (from, to, at) => {
      const out = i => km(N[i], at(N[i].t)), o = [];
      for (let i = from; i <= to; i++) {
        if (out(i) < min) continue; let a = i, b = i; while (a > from && out(a) > rin) a--;
        while (b < to) {
          if (out(b) <= rin) { let c = b; while (c < to && out(c) < min && N[c].t - N[b].t < 10800) c++;   // a false "back home" in the middle of a journey: it needs an impossible speed
            if (b > from && out(c) >= min && N[c].t - N[b].t < 10800 && (v(N[b - 1], N[b]) > 160 && km(N[b - 1], N[b]) > 8 || v(N[c - 1], N[c]) > 160 && km(N[c - 1], N[c]) > 8)) { b = c; continue; } break; } b++; }
        o.push([a, b]); i = b;
      } return o;
    };
    for (const [a, b] of scan(0, N.length - 1, home)) {
      // staying at an earlier home (such as the family's) during the journey: what is done from there counts as its own trips
      let q = null; for (const s of bases) { if (km(s, home(N[a].t)) < 40 || nights.filter(n => n.t > N[a].t && n.t < N[b].t && km(n, s) < 15).length < 2) continue; let x = a, y = b; while (x < b && km(N[x], s) > rin) x++; while (y > a && km(N[y], s) > rin) y--; if (y > x && (!q || y - x > q.y - q.x)) q = { s, x, y }; }
      const add = (x, y, H) => { const t = y > x && one(x, y, H); if (t) T.push(t); }; if (!q) { add(a, b); continue; }
      add(a, q.x); for (const [x, y] of scan(q.x, q.y, () => q.s)) add(x, y, q.s); add(q.y, b);
    }
    return T;

    function one(a, b, H0) {
      const t0 = N[a].t, t1 = N[b].t, H = H0 || home(t0), vs = V.filter(v => v.b >= t0 && v.a <= t1); if (t1 - t0 < 1200) return null;
      // flights: logged ones, anything that moved too fast for the ground, and big jumps between two visits
      let F = A.filter(x => x.a >= t0 - 60 && x.b <= t1 + 60 && km(x.p, x.q) > 100 && (x.m === 'flight' || (km(x.p, x.q) > 150 && km(x.p, x.q) / Math.max(.2, (x.b - x.a) / 3600) > (x.m === 'train' ? 260 : 180)))).map(x => ({ a: x.a, b: x.b, p: x.p, q: x.q }));
      for (let i = 0; i + 1 < vs.length; i++) { const u = vs[i], v = vs[i + 1], d = km(u, v); if (d > 150 && d / Math.max(.5, (v.a - u.b) / 3600) > 180 && !(vs[i + 2] && km(u, vs[i + 2]) < 60) && !(vs[i - 1] && km(v, vs[i - 1]) < 60) && !F.some(f => f.a < v.a && f.b > u.b)) F.push({ a: u.b, b: v.a, p: u, q: v }); }
      F.sort((x, y) => x.a - y.a); F = F.filter((f, i) => !i || f.a >= F[i - 1].b - 60);
      const W = N.slice(a, b + 1), parts = []; let at = -1e12;
      for (const f of [...F, null]) { const g = W.filter(n => n.t > at && n.t < (f ? f.a : 1e12)); if (g.length > 1) parts.push({ r: walkable(g) }); if (f) { parts.push({ f }); at = f.b; } }
      // path as one list of points, each with the way it was reached
      const X = []; for (const s of parts) {
        if (s.f) { X.push({ t: s.f.a, la: s.f.p.la, lo: s.f.p.lo, m: X.length ? X.at(-1).m0 || 'car' : null, w: 6, fl: 1 }, { t: s.f.b, la: s.f.q.la, lo: s.f.q.lo, m: 'flight', w: 6, fl: 1 }); continue; }
        const r = settle(s.r), m = ways(r); r.forEach((n, i) => X.push({ ...n, m: i ? m[i - 1] : m[0] }));
      }
      if (X.length < 2) return null; let tot = 0, far = 0; X.forEach((n, i) => { if (i) tot += km(X[i - 1], n); far = Math.max(far, H0 ? km(n, H) : Math.min(km(n, H), km(n, home(n.t))), n.fl ? 100 : 0); }); if (tot < min * 1.7 || far < min) return null;
      // stops worth naming: the longest stays, kept apart from each other
      const big = min > 60 ? 20 : 10, S = vs.map(v => ({ ...v, d: Math.min(v.b, t1) - Math.max(v.a, t0) })).filter(v => v.d > 2400 && km(v, X[0]) > big && km(v, X.at(-1)) > big && X.some(n => km(n, v) < 2)).sort((x, y) => y.d - x.d), pick = []; { const l = S.filter(v => v.d > 5400); if (l.length > 1) { S.length = 0; S.push(...l); } }
      for (const v of S) { if (pick.length > 6) break; if (!pick.some(q => Math.abs(q.t - v.a) < 6 * 86400 && km(q, v) < big)) pick.push({ t: v.a, la: v.la, lo: v.lo, d: v.d }); }
      const cut = new Set([0, X.length - 1]); for (const v of pick) { let bi = -1, bd = 3; X.forEach((n, i) => { const d = km(n, v) + Math.abs(n.t - v.t) / 86400; if (d < bd) { bd = d; bi = i; } }); if (bi > 0) cut.add(bi); }
      if (!pick.length) { let bi = 0; X.forEach((n, i) => { if (km(n, X[0]) > km(X[bi], X[0])) bi = i; }); cut.add(bi); }
      X.forEach((n, i) => { if (i > 1 && n.m !== X[i - 1].m) cut.add(i - 1); });
      const C = [...cut].sort((x, y) => x - y), stops = [], legs = [], paths = [];
      for (let i = 0; i + 1 < C.length; i++) {
        const g = X.slice(C[i], C[i + 1] + 1), m = g[1].m || 'car', L = g.reduce((s, n, j) => s + (j ? km(g[j - 1], n) : 0), 0), last = i + 2 === C.length; if (L < 4 && !last && m !== 'flight' && stops.length) { if (paths.at(-1)) join(paths.at(-1), g); stops[stops.length - 1] = name(g.at(-1)); continue; }
        if (!stops.length) stops.push(name(g[0])); stops.push(name(g.at(-1))); legs.push(m); paths.push(m === 'flight' ? null : thin(g));
      }
      function join(p, g) { const q = thin(g); q.g.forEach(z => p.g.push(z + p.p.length)); p.p.push(...q.p); }
      const near0 = (n, i) => { const q = H0 || home(n.t); if (!n.fl && km(n, q) <= rin + 3) stops[i] = name({ ...n, la: q.la, lo: q.lo }); }; near0(X[0], 0); near0(X.at(-1), stops.length - 1);
      for (let i = 0; i < legs.length && legs.length > 1; i++) if (stops[i].name === stops[i + 1].name && paths[i]) {   // same town twice in a row: one stop
        const l = paths[i].p.reduce((s, q, j, a) => s + (j ? km({ la: a[j - 1][1], lo: a[j - 1][0] }, { la: q[1], lo: q[0] }) : 0), 0), nx = i + 1 < legs.length ? i + 1 : -1, pv = i - 1, ok = k => k >= 0 && k < legs.length && paths[k] && (legs[k] === legs[i] || l < 30);
        if (ok(nx) && !(ok(pv) && legs[pv] === legs[i] && legs[nx] !== legs[i])) { const q = paths[nx], n = paths[i].p.length; paths[nx] = { p: [...paths[i].p, ...q.p], g: [...paths[i].g, ...q.g.map(z => z + n)] }; } else if (ok(pv)) { const q = paths[pv], n = q.p.length; paths[pv] = { p: [...q.p, ...paths[i].p], g: [...q.g, ...paths[i].g.map(z => z + n)] }; } else if (l >= 5) continue;
        paths.splice(i, 1); legs.splice(i, 1); stops.splice(i + 1, 1); i--; }
      const hs = new Set([stops[0].name, stops.at(-1).name]), pk = pick.sort((x, y) => y.d - x.d), aw = pk.filter(v => !F.some(f => km(f.p, v) < 20 || km(f.q, v) < 20)), best = (aw.length ? aw : pk).map(v => name(v)).filter(s => !hs.has(s.name)); let tn = [...new Set(best.map(s => s.name))].slice(0, 4); const ord = stops.map(s => s.name); tn.sort((x, y) => ord.indexOf(x) - ord.indexOf(y)); if (!tn.length) tn = [...new Set(ord)].filter(n => !hs.has(n)).slice(0, 4); if (!tn.length && stops[0].name !== stops.at(-1).name) tn = [`${stops[0].name} → ${stops.at(-1).name}`]; else if (tn.length && stops[0].name !== stops.at(-1).name && !tn.includes(stops.at(-1).name) && !tn[0].includes('→')) tn = [...tn.slice(0, 3), stops.at(-1).name]; if (!tn.length) tn = [`Around ${stops[0].name}`];
      return { title: tn.join(' · '), from: day(t0, H.lo), to: day(t1, X.at(-1).lo), stops, legs, paths, back: false, km: tot, far };
    }
    // drop fixes that would need impossible speed, then lone spikes that jump out and straight back
    function walkable(o) {
      const n = o.length, S = new Float64Array(n), B = new Int32Array(n).fill(-1), VM = 125 / 3600; let e = 0;
      for (let i = 0; i < n; i++) { let bs = 0; for (let j = i - 1; j >= Math.max(0, i - 70); j--) if (S[j] > bs && km(o[j], o[i]) <= (o[i].w > 1 && o[j].w > 1 ? 4 : 1.2) + VM * (o[i].t - o[j].t)) { bs = S[j]; B[i] = j; } S[i] = o[i].w + bs; if (S[i] >= S[e]) e = i; }
      const c = []; for (let i = e; i >= 0; i = B[i]) c.push(o[i]); c.reverse();
      for (let ch = true; ch;) { ch = false; for (let i = 1; i + 1 < c.length; i++) { if (c[i].w > 1) continue; const s = km(c[i - 1], c[i]) + km(c[i], c[i + 1]), d = km(c[i - 1], c[i + 1]); if (s - d > 3 && s > 3 * Math.max(d, .3)) { c.splice(i, 1); ch = true; i--; } } } return c;
    }
    // several nights in one place: leave out the pottering about near it
    function settle(r) {
      const ns = nights.filter(n => n.t > r[0].t && n.t < r.at(-1).t), g = []; for (const n of ns) { const l = g.at(-1); l && km(l, n) < 6 ? l.b = n.t : g.push({ la: n.la, lo: n.lo, a: n.t, b: n.t }); }
      let o = r; for (const s of g) if (s.b > s.a) { const keep = [], run = []; const flush = () => { if (run.some(n => km(n, s) >= 20)) keep.push(...run); run.length = 0; }; for (const n of o) { if (n.t < s.a || n.t > s.b) { flush(); keep.push(n); } else if (km(n, s) < 3) { flush(); if (!keep.length || km(keep.at(-1), s) >= .5) keep.push({ ...n, la: s.la, lo: s.lo }); } else run.push(n); } flush(); o = keep; } return o;
    }
    function ways(r) {
      const n = r.length - 1, a = r[0].t, b = r.at(-1).t, L = A.filter(x => x.b > a - 90 && x.a < b + 90 && x.m && x.m !== 'flight' && !(x.m === 'walk' && x.d < 6)), m = []; for (let i = 0; i < n; i++) { const t = (r[i].t + r[i + 1].t) / 2; let c = null, s = 1e12; for (const x of L) { const d = Math.max(x.a - t, t - x.b, 0) - x.d * 1e-3; if (d < s) { s = d; c = x; } } m.push(c?.m || 'car'); }
      const d = [0]; for (let i = 0; i < n; i++) d.push(d[i] + km(r[i], r[i + 1]));
      for (;;) { const g = []; for (let i = 0; i < n; i++) g.length && m[g.at(-1)[0]] === m[i] ? g.at(-1)[1] = i + 1 : g.push([i, i + 1]); if (g.length < 2) return m; const l = g.map(q => d[q[1]] - d[q[0]]), i = l.indexOf(Math.min(...l)); if (l[i] >= 8) return m; const j = i && (i + 1 === g.length || l[i - 1] >= l[i + 1]) ? i - 1 : i + 1, v = m[g[j][0]]; for (let q = g[i][0]; q < g[i][1]; q++) m[q] = v; }
    }
    function thin(g) {   // fewer points for storage; long hops are marked so they can be drawn dashed
      const keep = new Set([0, g.length - 1]), st = [[0, g.length - 1]]; g.forEach((n, i) => { if (i && km(g[i - 1], n) > 30) { keep.add(i - 1); keep.add(i); } });
      while (st.length) { const [a, b] = st.pop(); if (b - a < 2) continue; const dx = g[b].lo - g[a].lo, dy = g[b].la - g[a].la, l = Math.hypot(dx, dy); let bd = 0, bi = a; for (let i = a + 1; i < b; i++) { const ex = g[i].lo - g[a].lo, ey = g[i].la - g[a].la, d = l > 1e-9 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey), u = l > 1e-9 ? (ex * dx + ey * dy) / l : 0, e = u < 0 ? Math.hypot(ex, ey) : u > l ? Math.hypot(g[i].lo - g[b].lo, g[i].la - g[b].la) : d; if (e > bd) { bd = e; bi = i; } } if (bd > .004) { keep.add(bi); st.push([a, bi], [bi, b]); } }
      const I = [...keep].sort((x, y) => x - y), p = [], q = []; I.forEach((i, j) => { if (j && km(g[I[j - 1]], g[i]) > 30 && i - I[j - 1] === 1) q.push(p.length); p.push([+g[i].lo.toFixed(3), +g[i].la.toFixed(3)]); }); return { p, g: q };
    }
    function name(n) {
      let c = null, s = 1e9; for (const p of places) { const y = Math.abs(p.lat - n.la); if (y > .5) continue; const x = Math.abs(p.lon - n.lo); if (x > 1) continue; const d = km(n, { la: p.lat, lo: p.lon }); if (d > 45) continue; let v = d / (Math.log10(p.pop + 1) + .6); if (n.fl && p.pop > 250 && p.pop !== 900) v = -10 + d / 20 - Math.log10(p.pop); else if (p.pop > 1500 && d < 16) v = -3 + d / 100; else if (p.pop === 900 && d < 7) v = -2 + d / 100; else if (p.pop > 300 && d < 10) v = -1 + d / 100;  if (v < s) { s = v; c = p; } }
      return { name: c ? c.name : 'Stop', lat: +n.la.toFixed(3), lon: +n.lo.toFixed(3) };
    }
  }
  return { parse, trips };
})();
if (typeof module !== 'undefined') module.exports = Timeline;
