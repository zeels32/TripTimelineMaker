// Trip reel engine: routing, camera, 3D map (WebGL2) and overlay (2D canvas).
// All drawing is in a 1080 x 1920 space; the canvas may be any scale of it.
const Reel = (() => {
  const W = 1080, H = 1920, FPS = 30, F = H / 2 / Math.tan(20 * Math.PI / 180), RAD = Math.PI / 180;
  const FONT = 'Montserrat, "Segoe UI", system-ui, sans-serif';
  const COLORS = [[255,112,72],[70,170,255],[255,205,60],[225,110,255],[70,255,140],[255,70,130],[50,235,255],[255,160,70],[160,130,255],[190,255,80],[255,95,95],[60,255,205],[255,140,200],[255,235,130]];
  const NAMES = { car: 'Car', bike: 'Bike', bus: 'Bus', train: 'Train', flight: 'Flight', ferry: 'Ferry', cycle: 'Cycle', walk: 'Walk' };

  // ---------- geography ----------
  const mY = lat => -Math.log(Math.tan((45 + Math.max(-84, Math.min(84, lat)) / 2) * RAD)) / RAD;   // Mercator, degrees, south positive
  const latOf = y => 2 * Math.atan(Math.exp(-y * RAD)) / RAD - 90;
  const km = (a, b) => {
    const q = Math.sin((b[1] - a[1]) * RAD / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin((b[0] - a[0]) * RAD / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(q)));
  };
  const lenOf = p => { let s = 0; for (let i = 1; i < p.length; i++) s += km(p[i - 1], p[i]); return s; };

  // ---------- road and rail networks (Natural Earth) ----------
  const nets = {};
  function loadNet(name, b64) {
    const bin = atob(b64), n = bin.length; let i = 0;
    const v = () => { let r = 0, m = 1, c; do { c = bin.charCodeAt(i++); r += (c & 127) * m; m *= 128; } while (c > 127); return r % 2 ? -(r + 1) / 2 : r / 2; };
    const nn = v(), nx = new Float32Array(nn), ny = new Float32Array(nn); let x = 0, y = 0;
    for (let k = 0; k < nn; k++) { x += v(); y += v(); nx[k] = x / 200; ny[k] = y / 200; }
    const ne = v(), ed = [], adj = Array.from({ length: nn }, () => []); let a = 0;
    for (let k = 0; k < ne; k++) {
      a += v(); const b = a + v(), c = v(), p = [[nx[a], ny[a]]]; let lx = Math.round(nx[a] * 200), ly = Math.round(ny[a] * 200);
      for (let j = 0; j < c; j++) { lx += v(); ly += v(); p.push([lx / 200, ly / 200]); }
      p.push([nx[b], ny[b]]);
      const w = lenOf(p); adj[a].push([b, w, k]); adj[b].push([a, w, k]); ed.push({ a, b, p, w });
    }
    nets[name] = { ed, adj, nn };
  }
  function snap(net, q) {
    let best = 1e9, be = 0, bi = 0; const c = Math.cos(q[1] * RAD) ** 2;
    net.ed.forEach((e, k) => { for (let i = 0; i < e.p.length; i++) { const dx = e.p[i][0] - q[0], dy = e.p[i][1] - q[1], d = dx * dx * c + dy * dy; if (d < best) { best = d; be = k; bi = i; } } });
    const e = net.ed[be]; return { e, i: bi, k: be, gap: km(q, e.p[bi]), da: lenOf(e.p.slice(0, bi + 1)), db: lenOf(e.p.slice(bi)) };
  }
  function shortest(net, A, B) {
    const S = snap(net, A), T = snap(net, B), D = new Float64Array(net.nn).fill(1e9), P = new Int32Array(net.nn).fill(-1), Pe = new Int32Array(net.nn).fill(-1), h = [];
    const push = (d, n) => { let i = h.length; h.push([d, n]); while (i) { const p = (i - 1) >> 1; if (h[p][0] <= d) break; h[i] = h[p]; i = p; } h[i] = [d, n]; };
    const pop = () => { const r = h[0], l = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= l[0]) break; h[i] = h[c]; i = c; } h[i] = l; } return r; };
    D[S.e.a] = S.da; push(S.da, S.e.a); if (S.db < D[S.e.b]) { D[S.e.b] = S.db; push(S.db, S.e.b); }
    let end = -1, tot = 1e9;
    while (h.length) {
      const [d, u] = pop(); if (d > D[u]) continue; if (d >= tot) break;
      if (u === T.e.a && d + T.da < tot) { tot = d + T.da; end = u; }
      if (u === T.e.b && d + T.db < tot) { tot = d + T.db; end = u; }
      for (const [v, w, k] of net.adj[u]) if (d + w < D[v]) { D[v] = d + w; P[v] = u; Pe[v] = k; push(d + w, v); }
    }
    if (S.k === T.k) { const lo = Math.min(S.i, T.i), hi = Math.max(S.i, T.i), p = S.e.p.slice(lo, hi + 1), l = lenOf(p); if (l <= tot) return { p: [A, ...(S.i > T.i ? p.reverse() : p), B], gap: Math.max(S.gap, T.gap) }; }
    if (end < 0) return null;
    let mid = [], u = end;
    while (P[u] >= 0) { const e = net.ed[Pe[u]], q = e.b === u ? e.p : [...e.p].reverse(); mid = [...q.slice(1), ...mid]; u = P[u]; }
    const head = u === S.e.a ? S.e.p.slice(0, S.i + 1).reverse() : S.e.p.slice(S.i), tail = end === T.e.a ? T.e.p.slice(0, T.i + 1) : T.e.p.slice(T.i).reverse();
    return { p: [A, ...head, ...mid, ...tail.slice(1), B], gap: Math.max(S.gap, T.gap) };
  }
  function curve(A, B, bend) {
    const o = [], dx = B[0] - A[0], dy = B[1] - A[1];
    for (let i = 0; i <= 40; i++) { const f = i / 40, s = Math.sin(Math.PI * f) * bend; o.push([A[0] + dx * f - dy * s, A[1] + dy * f + dx * s]); }
    return o;
  }
  function great(A, B) {
    const v = p => [Math.cos(p[1] * RAD) * Math.cos(p[0] * RAD), Math.cos(p[1] * RAD) * Math.sin(p[0] * RAD), Math.sin(p[1] * RAD)], a = v(A), b = v(B);
    const w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), o = []; if (w < 1e-6) return [A, B];
    let last = A[0];
    for (let i = 0; i <= 70; i++) {
      const f = i / 70, s = Math.sin((1 - f) * w) / Math.sin(w), t = Math.sin(f * w) / Math.sin(w), c = a.map((q, k) => q * s + b[k] * t);
      let lo = Math.atan2(c[1], c[0]) / RAD; while (lo - last > 180) lo -= 360; while (lo - last < -180) lo += 360; last = lo;
      o.push([lo, Math.atan2(c[2], Math.hypot(c[0], c[1])) / RAD]);
    }
    return o;
  }
  const cache = new Map();
  function route(A, B, mode) {   // [lon,lat] -> polyline; roads and rails are the main ones only, so this is approximate
    const key = [A, B, mode].join(); if (cache.has(key)) return cache.get(key);
    const wrap = l => ((l + 180) % 360 + 360) % 360 - 180, sh = A[0] - wrap(A[0]), a = [wrap(A[0]), A[1]], b = [wrap(B[0]), B[1]], st = km(a, b); let p = null;
    if (mode === 'flight') p = great(a, b);
    else if (mode === 'ferry') p = curve(A, B, .07).map(q => [q[0] - sh, q[1]]);
    else if (mode !== 'walk' || st > 40) {
      const r = nets[mode === 'train' ? 'rail' : 'road'] && shortest(nets[mode === 'train' ? 'rail' : 'road'], a, b);
      if (r && r.gap < Math.max(25, Math.min(110, st * .6)) && lenOf(r.p) < st * 2.5 + 15) p = r.p;
    }
    if (!p) p = curve(a, b, .05);
    p = p.map(q => [q[0] + sh, q[1]]); cache.set(key, p); return p;
  }

  function real(P, A, B, mode) {   // a recorded path; long stretches without points follow main roads or railways
    const sh = Math.round((A[0] - P.p[0][0]) / 360) * 360, o = [A], gap = new Set(P.g); P.p.forEach((q, i) => { if (gap.has(i) && i && mode !== 'ferry') o.push(...route(P.p[i - 1], q, mode).slice(1, -1).map(r => [r[0] + sh, r[1]])); o.push([q[0] + sh, q[1]]); }); o.push(B); return o;
  }

  // ---------- timeline ----------
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const D = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null; };
  function dates(a, b) {
    a = D(a); b = D(b); if (!a) return ''; const s = q => MON[q.m].slice(0, 3).toUpperCase();
    if (!b || (a.y === b.y && a.m === b.m && a.d === b.d)) return `${a.d} ${s(a)} ${a.y}`;
    if (a.y !== b.y) return `${a.d} ${s(a)} ${a.y} – ${b.d} ${s(b)} ${b.y}`;
    return a.m === b.m ? `${a.d}–${b.d} ${s(a)} ${a.y}` : `${a.d} ${s(a)} – ${b.d} ${s(b)} ${a.y}`;
  }
  const ease = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);

  function build(list, opt) {
    const tr = list.filter(t => t.stops.filter(s => s.lat != null).length > 1).slice().sort((a, b) => (a.from || '9').localeCompare(b.from || '9'));
    if (!tr.length) return null;
    const total = opt.secs, INTRO = 1.5, OUT = total - 4.5; let ref = null;
    const T = tr.map((t, i) => {
      const st = t.stops.filter(s => s.lat != null).map(s => ({ ...s })), modes = t.legs.slice(0, st.length - 1), rec = st.length === t.stops.length && t.paths || []; while (modes.length < st.length - 1) modes.push('car');
      if (t.back && st.length > 1 && km([st[0].lon, st[0].lat], [st.at(-1).lon, st.at(-1).lat]) > .5) { st.push({ ...st[0] }); modes.push(t.backMode || modes.at(-1)); }
      let last = ref ?? st[0].lon; if (ref == null) ref = last;
      for (const s of st) { while (s.lon - last > 180) s.lon -= 360; while (s.lon - last < -180) s.lon += 360; last = s.lon; }
      const L = modes.map((mode, k) => {
        const A = [st[k].lon, st[k].lat], B = [st[k + 1].lon, st[k + 1].lat], g = mode !== 'flight' && rec[k]?.p?.length > 1 ? real(rec[k], A, B, mode) : route(A, B, mode), step = mode === 'flight' ? 1e9 : Math.max(1.2, lenOf(g) / 450), X = [], K = []; let c = 0;
        for (let a = 0; a < g.length - 1; a++) { const s = km(g[a], g[a + 1]); if (s < 1e-6) continue; const n = Math.max(1, Math.min(400, Math.floor(s / step))); for (let j = 0; j < n; j++) { const f = j / n; X.push([g[a][0] + (g[a + 1][0] - g[a][0]) * f, mY(g[a][1] + (g[a + 1][1] - g[a][1]) * f)]); K.push(c + s * f); } c += s; }
        X.push([g.at(-1)[0], mY(g.at(-1)[1])]); K.push(c); if (X.length < 2) { X.push([...X[0]]); K.push(c); }
        if (mode !== 'flight') for (let r = 0; r < 3; r++) { const q = X.map(p => [...p]); for (let j = 1; j < X.length - 1; j++) X[j] = [.25 * q[j - 1][0] + .5 * q[j][0] + .25 * q[j + 1][0], .25 * q[j - 1][1] + .5 * q[j][1] + .25 * q[j + 1][1]]; }
        const Z = K.map(v => { if (mode !== 'flight' || !c) return 0; const f = v / c; return 4 * f * (1 - f) * c * (.075 + .035 * (i % 3)) / 111.32 / Math.cos((A[1] + B[1]) / 2 * RAD); });
        return { mode, X, K, Z, km: c, a: st[k], b: st[k + 1] };
      });
      return { t, i, st, L, km: L.reduce((s, l) => s + l.km, 0), col: COLORS[i % COLORS.length] };
    });
    const body = OUT - INTRO, mn = Math.min(.7, body / T.length * .7); let w = T.map(t => Math.max(1, t.km) ** .42 * (1 + .18 * (t.L.length - 1))), sw = w.reduce((a, b) => a + b, 0);
    let free = body - mn * T.length, at = INTRO, cum = 0;
    for (const t of T) {
      t.sec = mn + free * w[t.i] / sw; t.t0 = at; t.c0 = cum; let ws = t.L.map(l => Math.max(.5, l.km) ** .55 * ({ flight: .62, ferry: 1.5 }[l.mode] || 1)), s = ws.reduce((a, b) => a + b, 0); ws = ws.map(v => Math.max(v, s * .09)); s = ws.reduce((a, b) => a + b, 0);
      t.L.forEach((l, k) => { l.t0 = at; l.t1 = at += t.sec * ws[k] / s; l.c0 = cum; cum += l.km; }); t.t1 = at;
      t.lab = []; t.L.forEach((l, k) => { if (!k) t.lab.push([l.a, l.t0]); if (!t.lab.some(q => q[0].name === l.b.name)) t.lab.push([l.b, l.t1 - .08]); });
      t.name = t.t.title || [...new Set(t.st.slice(1).map(s => s.name))].filter(n => n !== t.st[0].name).slice(0, 4).join(' · ') || t.st[0].name;
    }
    // camera
    const N = Math.round(total * FPS), tg = [], box = xs => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const X of xs) for (const p of X) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [a, b, c, d]; };
    const deg = (k, y) => k / 111.32 / Math.cos(latOf(y) * RAD);
    const fit = (b, tilt) => { const c = Math.cos(tilt * RAD), y = (b[2] + b[3]) / 2, d = Math.min(620, Math.max((b[1] - b[0]) / .3, (b[3] - b[2]) * c / .265, deg(270, y))); return [(b[0] + b[1]) / 2, y + 60 * d / (F * c), Math.log(d)]; };
    const all = box(T.flatMap(t => t.L.map(l => l.X))), oc = Math.cos(24 * RAD), od = Math.min(640, Math.max((all[1] - all[0]) / .31, (all[3] - all[2]) * oc / .27, deg(700, (all[2] + all[3]) / 2))), oT = [(all[0] + all[1]) / 2, (all[2] + all[3]) / 2 + 105 * od / (F * oc), Math.log(od), 24, -2];
    const s0 = T[0].L[0].X[0];
    for (let f = 0; f < N; f++) {
      const t = f / FPS;
      if (t < INTRO) { const e = ease(t / INTRO), d0 = Math.log(Math.min(110, Math.max(38, od * 1.3))), d1 = Math.log(deg(750, s0[1])); tg.push([s0[0], s0[1], d0 + (d1 - d0) * e, 24 + 18 * e, -6]); }
      else if (t < OUT) {
        const q = T.find(q => t < q.t1) || T.at(-1), l = q.L.find(l => t < l.t1) || q.L.at(-1), tilt = l.mode === 'flight' ? 40 : 50;
        q.bb ??= box(q.L.map(l => l.X)); l.bb ??= box([l.X]);
        const whole = q.sec / q.L.length < 1.3 || (q.bb[1] - q.bb[0] < 1.7 * (l.bb[1] - l.bb[0]) && q.bb[3] - q.bb[2] < 1.7 * (l.bb[3] - l.bb[2])), c = fit(whole ? q.bb : l.bb, tilt), hd = headAt(l, t).p;
        tg.push([c[0] + (hd[0] - c[0]) * .2, c[1] + (hd[1] - c[1]) * .2, c[2], tilt, -7 + 12 * Math.sin(t * .3)]);
      } else tg.push(oT);
    }
    const sg = FPS * .27, R = Math.round(sg * 4), kn = []; let ks = 0; for (let i = -R; i <= R; i++) { const v = Math.exp(-.5 * (i / sg) ** 2); kn.push(v); ks += v; }
    const cam = tg.map((_, f) => [0, 1, 2, 3, 4].map(j => { let s = 0; for (let i = -R; i <= R; i++) s += kn[i + R] * tg[Math.max(0, Math.min(N - 1, f + i))][j]; return s / ks; }));
    const a = Math.round(OUT * FPS) - 6, b = a + Math.round(2.4 * FPS), c0 = [...cam[a]];
    for (let f = a; f < N; f++) { const u = Math.min(1, (f - a) / (b - a)), e = u * u * u * (u * (6 * u - 15) + 10); cam[f] = c0.map((v, j) => v + (oT[j] - v) * e); cam[f][2] -= .035 * Math.max(0, (f - b) / (N - b)); }
    const mk = {}; for (const t of T) for (const l of t.L) mk[l.mode] = (mk[l.mode] || 0) + l.km;
    const ds = T.flatMap(t => [t.t.from, t.t.to]).filter(Boolean).sort(), fd = D(ds[0]), ld = D(ds.at(-1)), sm = q => `${MON[q.m].slice(0, 3).toUpperCase()} ${q.y}`;
    return { T, N, total, INTRO, OUT, cam, km: cum, mk, all, title: (opt.title || 'My trips').toUpperCase(), range: fd ? (sm(fd) === sm(ld) ? sm(fd) : `${sm(fd)} – ${sm(ld)}`) : '', st: { last: {}, al: {}, flip: false } };
  }
  function headAt(l, t) {
    const f = Math.min(1, Math.max(0, (t - l.t0) / (l.t1 - l.t0))), k = f * l.km; let lo = 0, hi = l.K.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; l.K[m] <= k ? lo = m : hi = m; }
    const s = Math.min(1, Math.max(0, (k - l.K[lo]) / Math.max(1e-9, l.K[hi] - l.K[lo])));
    return { i: lo, k, p: [l.X[lo][0] + (l.X[hi][0] - l.X[lo][0]) * s, l.X[lo][1] + (l.X[hi][1] - l.X[lo][1]) * s], z: l.Z[lo] + (l.Z[hi] - l.Z[lo]) * s };
  }

  // ---------- 3D map ----------
  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 R;uniform vec2 C;uniform vec3 O,rt,up,fw;uniform float foc,ex,dref,dens,cl;uniform vec4 B;
uniform sampler2D base,reg,demw,demi;out vec4 o;
const float RAD=.017453292519943295;
float lat(float y){return 2.*atan(exp(-y*RAD))/RAD-90.;}
float hgt(vec2 q){float la=lat(q.y+C.y),lo=q.x+C.x;vec2 u=vec2((lo+180.)/360.,(90.-la)/180.);float v;
 float l2=mod(lo+180.,360.)-180.;vec2 i=vec2((l2-64.)/36.,(40.-la)/36.);
 if(i.x>.002&&i.x<.998&&i.y>.002&&i.y<.998)v=textureLod(demi,i,0.).r;else v=textureLod(demw,u,0.).r;
 return v*v*8.85/111.32/cl*ex;}
void main(){
 vec2 s=(gl_FragCoord.xy-R*.5)/foc;vec3 d=fw+rt*s.x+up*s.y,hz=vec3(16.,34.,58.)/255.;
 if(d.z>-.03){o=vec4(hz,1.);return;}
 float hm=8.85/111.32/cl*ex,t0=max(0.,(hm-O.z)/d.z),t1=-O.z/d.z,dt=(t1-t0)/40.,lo=t0,hi=t1,t=t0;
 for(int k=0;k<40;k++){t+=dt;if(O.z+d.z*t<=hgt(O.xy+d.xy*t)){hi=t;lo=t-dt;break;}}
 for(int k=0;k<6;k++){t=.5*(lo+hi);if(O.z+d.z*t<=hgt(O.xy+d.xy*t))hi=t;else lo=t;}
 vec2 q=O.xy+d.xy*hi;float la=lat(q.y+C.y),L=q.x+C.x,dl=length(d),fp=hi/foc*sqrt(dl/-d.z);
 vec3 c=textureLod(base,vec2((L+180.)/360.,(90.-la)/180.),log2(max(1.,fp*11.38))).rgb;
 vec2 u=vec2((L-B.x)/(B.y-B.x),(B.w-la)/(B.w-B.z));float e=min(min(u.x,1.-u.x),min(u.y,1.-u.y));
 if(e>0.)c=mix(c,textureLod(reg,u,log2(max(1.,fp*dens))).rgb,smoothstep(0.,.03,e));
 c=mix(c*.9,hz,smoothstep(150.,170.,abs(q.y+C.y)));float r=hi*dl/dref,f=1.-exp(-pow(max(0.,(r-.95)*.75),1.6));o=vec4(mix(c,hz,f),1.);}`;
  let gl, glc, U, tex = {}, regKey = '', B = [0, 1, 0, 1], dens = 1, MAXT = 4096;
  // Safari and every iPhone browser: ImageBitmap textures can come out black or missing there, and graphics memory is tight.
  const WK = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent); let shrink = 1;
  function initGL() {
    tex = {}; regKey = ''; glc = document.createElement('canvas'); glc.width = 540; glc.height = 960; glc.addEventListener('webglcontextlost', e => e.preventDefault()); gl = glc.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This browser has no WebGL 2, which the 3D map needs.');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    U = n => gl.getUniformLocation(p, n); const u = {}; for (const n of ['R', 'C', 'O', 'rt', 'up', 'fw', 'foc', 'ex', 'dref', 'dens', 'cl', 'B', 'base', 'reg', 'demw', 'demi']) u[n] = U(n); U = u;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['base', 'reg', 'demw', 'demi'].forEach((n, i) => gl.uniform1i(U[n], i)); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    MAXT = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), (WK ? 3072 : matchMedia('(pointer:coarse)').matches ? 4096 : 6144) / shrink);
  }
  function setTex(name, unit, img, mip, one) {
    if (tex[name]) gl.deleteTexture(tex[name]); const t = tex[name] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, one ? gl.R8 : gl.RGBA, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, img); img.close?.(); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, unit === 0 || unit === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  const bmp1 = async path => {
    const b = await Reel.get(path); if (!WK) return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const im = new Image(), u = URL.createObjectURL(b.type.startsWith('image/') ? b : new Blob([b], { type: 'image/webp' })); im.src = u; im.close = () => { URL.revokeObjectURL(u); im.removeAttribute('src'); };
    try { await im.decode(); } catch (e) { im.close(); throw e; } return im;
  };
  const bmp = path => bmp1(path).catch(() => new Promise(r => setTimeout(r, 400)).then(() => bmp1(path)));   // one more try for a dropped request
  function blank() { const c = document.createElement('canvas'); c.width = c.height = 4; c.getContext('2d').fillRect(0, 0, 4, 4); setTex('reg', 1, c, true); B = [900, 901, 0, 1]; }
  async function init(onStep) {
    initGL(); const s = ['map/base.webp', 'map/dem_w.webp', 'map/dem_i.webp']; let n = 0;
    const [b, w, i] = await Promise.all(s.map(p => bmp(p).then(x => { onStep?.(++n / 3); return x; })));
    setTex('base', 0, b, true); setTex('demw', 2, w, false, true); setTex('demi', 3, i, false, true); blank();
  }
  // Sharper imagery for the part of the world these trips cover, put together from the tiles it touches.
  async function region(P, onStep, box, pad = 1) {
    const a = box || P.all, la1 = latOf(a[2]), la0 = latOf(a[3]), w = Math.max(5, (a[1] - a[0]) * .22) * pad, h = Math.max(6, (la1 - la0) * .25) * pad;
    let x0 = Math.floor(a[0] - w), x1 = Math.ceil(a[1] + w), y0 = Math.max(-84, Math.floor(la0 - h)), y1 = Math.min(84, Math.ceil(la1 + h)); if (x1 - x0 > 360) { x0 = -180; x1 = 180; }
    const key = [x0, x1, y0, y1].join(); if (key === regKey) return; const my = regKey = key;
    const inI = [x0 < 100 && x1 > 64 && y0 < 40 && y1 > 4], dn = Math.min(inI[0] ? 240 : 60, MAXT / Math.max(x1 - x0, y1 - y0)), TW = Math.round((x1 - x0) * dn), TH = Math.round((y1 - y0) * dn), jobs = [];
    const inside = dn > 46 && x0 >= 64 && x1 <= 100 && y0 >= 4 && y1 <= 40;   // the detailed tiles cover it all
    if (!inside) for (let k = Math.floor((x0 + 180) / 45); k * 45 - 180 < x1; k++) for (let r = Math.floor((90 - y1) / 45); 90 - r * 45 > y0; r++) jobs.push([`map/w${r}${((k % 8) + 8) % 8}.webp`, k * 45 - 180, 90 - r * 45, 45]);
    const nW = jobs.length; if (dn > 46) for (let k = 0; k < 6; k++) for (let r = 0; r < 6; r++) { const lo = 64 + k * 6, la = 40 - r * 6; if (lo < x1 && lo + 6 > x0 && la > y0 && la - 6 < y1) jobs.push([`map/i${r}${k}.webp`, lo, la, 6]); }
    if (WK) blank();   // free the old one first
    const t = gl.createTexture(), par = WK ? 1 : 4; let done = 0; const lv = Math.floor(Math.log2(Math.max(TW, TH))) + 1;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, TW, TH);
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { alpha: false }), put = async ([p, lo, la, sz]) => {
      const im = await bmp(p); if (my !== regKey) { im.close?.(); return; } const X0 = Math.max(0, Math.round((lo - x0) * dn)), X1 = Math.min(TW, Math.round((lo + sz - x0) * dn)), Y0 = Math.max(0, Math.round((y1 - la) * dn)), Y1 = Math.min(TH, Math.round((y1 - la + sz) * dn)); if (X1 <= X0 || Y1 <= Y0) return;
      const s = im.width / (sz * dn); cv.width = X1 - X0; cv.height = Y1 - Y0; cx.imageSmoothingQuality = 'high'; cx.drawImage(im, (X0 - (lo - x0) * dn) * s, (Y0 - (y1 - la) * dn) * s, (X1 - X0) * s, (Y1 - Y0) * s, 0, 0, X1 - X0, Y1 - Y0); im.close?.();
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, X0, Y0, gl.RGBA, gl.UNSIGNED_BYTE, cv); onStep?.(++done / jobs.length);
      if (tex.reg !== t) gl.bindTexture(gl.TEXTURE_2D, tex.reg);
    };
    try { for (const part of [jobs.slice(0, nW), jobs.slice(nW)]) for (let i = 0; i < part.length; i += par) await Promise.all(part.slice(i, i + par).map(put)); }
    catch (e) { if (my === regKey) regKey = ''; gl.deleteTexture(t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.reg); throw e; }
    if (my !== regKey) { gl.deleteTexture(t); return; }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (tex.reg) gl.deleteTexture(tex.reg); tex.reg = t; B = [x0, x1, y0, y1]; dens = dn;
  }
  function camera(P, f) {
    const [cx, cy, ld, ti, ya] = P.cam[Math.max(0, Math.min(P.N - 1, f))], d = Math.exp(ld), th = ti * RAD, ps = ya * RAD, S = Math.sin, C = Math.cos;
    const fw = [S(ps) * S(th), -C(ps) * S(th), -C(th)], r = [C(ps), S(ps), 0], u = [S(ps) * C(th), -C(ps) * C(th), S(th)];
    return { cx, cy, d, fw, r, u, o: [-fw[0] * d, -fw[1] * d, -fw[2] * d] };
  }
  const proj = (c, x, y, z) => { const a = x - c.cx - c.o[0], b = y - c.cy - c.o[1], e = z - c.o[2], w = Math.max(1e-6, a * c.fw[0] + b * c.fw[1] + e * c.fw[2]); return [W / 2 + F * (a * c.r[0] + b * c.r[1]) / w, H / 2 - F * (a * c.u[0] + b * c.u[1] + e * c.u[2]) / w]; };

  function idle(cv) {   // no trips yet: the bare map
    if (glc.width !== cv.width || glc.height !== cv.height) { glc.width = cv.width; glc.height = cv.height; } const c = camera({ cam: [[79, mY(19), Math.log(26), 34, -4]], N: 1 }, 0), cl = Math.cos(latOf(c.cy) * RAD);
    gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.R, glc.width, glc.height); gl.uniform2f(U.C, c.cx, c.cy); gl.uniform3fv(U.O, c.o); gl.uniform3fv(U.rt, c.r); gl.uniform3fv(U.up, c.u); gl.uniform3fv(U.fw, c.fw); gl.uniform1f(U.foc, F * cv.width / W); gl.uniform1f(U.ex, 6); gl.uniform1f(U.dref, c.d); gl.uniform1f(U.dens, dens); gl.uniform1f(U.cl, cl); gl.uniform4fv(U.B, B); gl.drawArrays(gl.TRIANGLES, 0, 3); if (WK) gl.finish();
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(glc, 0, 0);
  }

  // ---------- overlay ----------
  const icons = {}; const rgb = (c, a = 1) => `rgba(${c.map(v => Math.max(0, Math.min(255, v | 0))).join()},${a})`, tint = c => c.map(v => v * .72 + 72);
  const nf = n => Math.round(n).toLocaleString('en-IN');
  function text(g, s, x, y, size, wt, o = {}) {   // y is the top of the letters' line box, as in the reel
    if ((o.a ?? 1) <= 0) return 0; g.font = `${wt} ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = (o.sp || 0) + 'px'; g.textBaseline = 'alphabetic'; g.textAlign = o.al || 'left'; g.globalAlpha = o.a ?? 1;
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(5, size * .13); g.strokeText(s, x, y + size * .97); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(2.5, size * .05); g.strokeText(s, x, y + size * .97);
    g.fillStyle = o.c || '#fff'; g.fillText(s, x, y + size * .97); const w = g.measureText(s).width; g.globalAlpha = 1; if ('letterSpacing' in g) g.letterSpacing = '0px'; return w;
  }
  const fitText = (g, s, max, size, wt) => { do { g.font = `${wt} ${size}px ${FONT}`; if (g.measureText(s).width <= max) break; size -= 2; } while (size > 22); return size; };
  function icon(g, m, x, y, s, c, a = 1, rot = 0, flip = false) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(s / 24 * (flip ? -1 : 1), s / 24); g.translate(-12, -12); g.fillStyle = c; g.fill(icons[m]); g.restore(); }
  const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  const line = (g, P, w, c) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

  function draw(P, f, cv) {
    const k = cv.width / W, t = f / FPS, c = camera(P, f), g = cv.getContext('2d'), tl = latOf(c.cy), cl = Math.cos(tl * RAD), dkm = c.d * 111.32 * cl, ex = 1.8 + Math.min(dkm, 2600) / 420, S = P.st;
    if (glc.width !== cv.width || glc.height !== cv.height) { glc.width = cv.width; glc.height = cv.height; }
    gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.R, glc.width, glc.height); gl.uniform2f(U.C, c.cx, c.cy); gl.uniform3fv(U.O, c.o); gl.uniform3fv(U.rt, c.r); gl.uniform3fv(U.up, c.u); gl.uniform3fv(U.fw, c.fw);
    gl.uniform1f(U.foc, F * k); gl.uniform1f(U.ex, ex); gl.uniform1f(U.dref, c.d); gl.uniform1f(U.dens, dens); gl.uniform1f(U.cl, cl); gl.uniform4fv(U.B, B); gl.drawArrays(gl.TRIANGLES, 0, 3); if (WK) gl.finish();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(glc, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round';
    let v = g.createLinearGradient(0, 0, 0, 620); v.addColorStop(0, 'rgba(4,8,14,.62)'); v.addColorStop(1, 'rgba(4,8,14,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 620); v = g.createLinearGradient(0, 1300, 0, H); v.addColorStop(0, 'rgba(4,8,14,0)'); v.addColorStop(1, 'rgba(4,8,14,.5)'); g.fillStyle = v; g.fillRect(0, 1300, W, 620);
    // routes
    const out = ease((t - P.OUT) / 1); let cur = null, head = null, kmNow = 0, hl = null; const past = [], live = [], lift = 0;
    for (const T of P.T) {
      if (t < T.t0) break; const act = t < T.t1 && t < P.OUT; cur = T;
      for (const l of T.L) {
        if (t < l.t0) break; const h = headAt(l, t), Q = [], n = t >= l.t1 ? l.X.length : h.i + 1, st = act ? 1 : Math.max(1, Math.floor(l.X.length / 160));
        for (let i = 0; i < n; i += st) Q.push(proj(c, l.X[i][0], l.X[i][1], l.Z[i] + lift)); if (n > 1 && (n - 1) % st) Q.push(proj(c, l.X[n - 1][0], l.X[n - 1][1], l.Z[n - 1]));
        if (t < l.t1) { Q.push(proj(c, h.p[0], h.p[1], h.z)); }
        kmNow = l.c0 + (t >= l.t1 ? l.km : h.k); if (act && t < l.t1) { head = Q.at(-1); hl = l; S.back = Q[Math.max(0, Q.length - 9)]; if (l.mode === 'flight') { g.globalAlpha = .4; line(g, l.X.slice(0, h.i + 1).map(p => proj(c, p[0], p[1], 0)).concat([proj(c, h.p[0], h.p[1], 0)]), 7, '#000'); g.globalAlpha = 1; } }
        if (Q.length > 1) (act ? live : past).push([Q, T.col]);
      }
    }
    const fade = .6 + .4 * out; g.globalCompositeOperation = 'lighter';
    for (const [Q, col] of past) { line(g, Q, 22, rgb(col, .09 * fade)); line(g, Q, 11, rgb(col, .17 * fade)); }
    for (const [Q, col] of live) { line(g, Q, 46, rgb(col, .08)); line(g, Q, 30, rgb(col, .13)); line(g, Q, 17, rgb(col, .3)); }
    g.globalCompositeOperation = 'source-over';
    for (const [Q, col] of past) { line(g, Q, 4.5, rgb(col.map(v => v * fade))); if (out > .3) line(g, Q, 1.4, rgb(col.map(v => v * .35 + 165), out)); }
    for (const [Q, col] of live) { line(g, Q, 8, rgb(col)); line(g, Q, 3, rgb(col.map(v => v * .35 + 165))); }
    // place names
    const labs = new Map(), add = (s, a) => { if (a > (labs.get(s.name)?.a || .04)) labs.set(s.name, { s, a }); };
    if (cur && t < cur.t1 + .25) for (const [s, a] of cur.lab) add(s, ease((t - a) / .15) * (1 - ease((t - cur.t1) / .25)));
    if (t > P.OUT + 1.3) { const seen = []; P.T.forEach(T => { const far = T.st.reduce((a, b) => km([a.lon, a.lat], [T.st[0].lon, T.st[0].lat]) > km([b.lon, b.lat], [T.st[0].lon, T.st[0].lat]) ? a : b); seen.push(T.st[0], far); }); seen.slice(0, 24).forEach((s, i) => add(s, ease((t - P.OUT - 1.3 - i * .05) / .25))); }
    const top = t > P.OUT + 1 ? 380 : 470, boxes = [[0, 0, W, top - 8], [0, 1345, W, H]], it = []; for (const { s, a } of labs.values()) { const p = proj(c, s.lon, mY(s.lat), 0); if (p[0] > 24 && p[0] < W - 24 && p[1] > top && p[1] < 1330) it.push([s.name, a, p]); }
    const want = {}, hitb = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]); g.font = `650 34px ${FONT}`;
    for (const [n, a0, p] of it) {
      const tw = g.measureText(n).width, pos = [[18, -24, 0], [-18, -24, 1], [0, 18, .5], [0, -66, .5], [18, 20, 0], [-18, 20, 1]], tr = [...(S.last[n] != null ? [S.last[n]] : []), 0, 1, 2, 3, 4, 5];
      for (const q of tr) { const [dx, dy, an] = pos[q], x = p[0] + dx - tw * an, b = [x, p[1] + dy, x + tw, p[1] + dy + 42]; if (x < 24 || x + tw > W - 24 || boxes.some(z => hitb(b, z)) || it.some(z => z[0] !== n && hitb(b, [z[2][0] - 9, z[2][1] - 9, z[2][0] + 9, z[2][1] + 9]))) continue; S.last[n] = q; boxes.push(b); want[n] = 1; const a = a0; g.globalAlpha = a; dot(g, p[0], p[1], 8.5, '#141414'); dot(g, p[0], p[1], 6, '#fff'); g.globalAlpha = 1; text(g, n, x, p[1] + dy, 34, 650, { a }); g.font = `650 34px ${FONT}`; break; }
    }
    // vehicle
    if (head) {
      const m = hl.mode, dx = head[0] - S.back[0], dy = head[1] - S.back[1], pin = m !== 'flight' && m !== 'ferry', y = pin ? head[1] - 72 : head[1]; if (Math.abs(dx) > 2.5) S.flip = dx < 0;
      if (pin) { dot(g, head[0], head[1], 12, '#0c0c0c'); dot(g, head[0], head[1], 10, '#fff'); g.beginPath(); g.moveTo(head[0] - 20, y + 38); g.lineTo(head[0] + 20, y + 38); g.lineTo(head[0], y + 66); g.fillStyle = rgb(cur.col); g.fill(); }
      dot(g, head[0], y + 3, 50, 'rgba(12,12,12,.9)'); dot(g, head[0], y, 48, rgb(cur.col)); dot(g, head[0], y, 41, '#fff');
      icon(g, m, head[0], y, 58, '#14181e', 1, m === 'flight' ? Math.atan2(dx, -dy) - (45 * RAD) : 0, S.flip && ['car', 'bike', 'bus', 'cycle', 'walk'].includes(m));
    }
    // titles
    const X = 72;
    if (t < P.INTRO + .1) { const a = ease(t / .12 + .35) * (1 - ease((t - P.INTRO + .1) / .25)); text(g, P.title, W / 2, 600, fitText(g, P.title, W - 130, 140, 800), 800, { a, al: 'center' }); text(g, P.range, W / 2, 790, 46, 600, { a, al: 'center', sp: 5, c: '#ffd07a' }); }
    if (cur && t < P.OUT + .35) {
      const a = ease((t - cur.t0) / .12 + .25) * (1 - ease((t - P.OUT) / .3)), d = D(cur.t.from), pv = P.T[cur.i - 1], pd = pv && D(pv.t.from), same = pd && d && pd.m === d.m && pd.y === d.y, a2 = 1 - ease((t - P.OUT) / .3), col = rgb(tint(cur.col));
      if (d) text(g, MON[d.m].toUpperCase(), X, 232, 96, 800, { a: same ? a2 : a }); text(g, dates(cur.t.from, cur.t.to), X + 2, 350, 38, 600, { a, sp: 2 });
      text(g, cur.name, X, 400, fitText(g, cur.name, W - 2 * X, 50, 700), 700, { a, c: col });
      const b = ease((t - P.INTRO + .1) / .2) * (1 - ease((t - P.OUT) / .3)), w = text(g, nf(Math.floor(kmNow)), X, 1345, 150, 800, { a: b }); text(g, 'km', X + w + 16, 1428, 62, 600, { a: b });
      const l = hl || cur.L.at(-1), mw = (icon(g, l.mode, X + 30, 1553, 60, col, b), text(g, NAMES[l.mode].toUpperCase(), X + 78, 1528, 42, 800, { a: b, c: col, sp: 2 })), cap = l.a.name === l.b.name ? l.a.name : `${l.a.name} → ${l.b.name}`; text(g, cap, X + 78 + mw + 22, 1528, fitText(g, cap, W - X * 2 - 100 - mw, 42, 600), 600, { a: b });
      text(g, `TRIP ${cur.i + 1} OF ${P.T.length}`, X + 4, 1596, 28, 600, { a: b, c: '#d7d7d7', sp: 3 });
    }
    if (t > P.OUT + .25) {
      const a = ease((t - P.OUT - .25) / .5), b = ease((t - P.OUT - .9) / .4), m = Object.entries(P.mk).sort((x, y) => y[1] - x[1]).slice(0, 6), s = `${nf(P.km)} km`;
      text(g, P.title, W / 2, 206, fitText(g, P.title, W - 140, 54, 700), 700, { a, al: 'center', sp: 4 }); text(g, P.range, W / 2, 278, 42, 600, { a, al: 'center', sp: 5, c: '#ffd07a' }); text(g, s, W / 2, 1345, fitText(g, s, W - 120, 150, 800), 800, { a, al: 'center' });
      text(g, 'Made with triptimelinemaker.vercel.app', W / 2, 336, 29, 600, { a: b, al: 'center' });
      const pl = new Set(P.T.flatMap(T => T.st.map(q => q.name))).size; text(g, `${P.T.length} ${P.T.length > 1 ? 'trips' : 'trip'}  ·  ${pl} places`, W / 2, 1506, 42, 600, { a: b, al: 'center' });
      m.forEach(([n, v], i) => { const x = W / 2 + (i - (m.length - 1) / 2) * 162, q = ease((t - P.OUT - 1.2 - i * .1) / .3); icon(g, n, x, 1602, 60, '#fff', q); text(g, `${nf(v)} km`, x, 1636, 27, 700, { a: q, al: 'center' }); });
      text(g, 'Imagery: NASA Blue Marble  ·  Terrain: NOAA ETOPO 2022  ·  Routes and distances approximate', W / 2, 1712, 19, 500, { a: b, al: 'center', c: '#cdcdcd' });
    }
  }
  return { W, H, FPS, COLORS, NAMES, build, route, lenOf, km, loadNet, init, region, draw, idle, dates, D, MON, setIcons: o => { for (const k in o) icons[k] = new Path2D(o[k]); }, get: null, lost: () => gl?.isContextLost(), again: () => { shrink = Math.min(4, shrink * 2); return init(); }, info: () => `${WK ? 'WebKit' : 'other'}, map ${B[0] === 900 ? 'basic' : Math.round(dens) + ' px/deg'}, texture ${MAXT} of ${gl.getParameter(gl.MAX_TEXTURE_SIZE)}, retries ${Math.log2(shrink)}, error ${gl.getError()}, lost ${gl.isContextLost()}`, density: () => dens };
})();
