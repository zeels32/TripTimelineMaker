{
const $ = i => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); for (const [a, v] of Object.entries(p)) if (a.includes('-') || a === 'role') e.setAttribute(a, v); e.append(...k.filter(x => x != null)); return e; };
const ICON = {"car": "M16,6L19,10H21C22.11,10 23,10.89 23,12V15H21A3,3 0 0,1 18,18A3,3 0 0,1 15,15H9A3,3 0 0,1 6,18A3,3 0 0,1 3,15H1V12C1,10.89 1.89,10 3,10L6,6H16M10.5,7.5H6.75L4.86,10H10.5V7.5M12,7.5V10H17.14L15.25,7.5H12M6,13.5A1.5,1.5 0 0,0 4.5,15A1.5,1.5 0 0,0 6,16.5A1.5,1.5 0 0,0 7.5,15A1.5,1.5 0 0,0 6,13.5M18,13.5A1.5,1.5 0 0,0 16.5,15A1.5,1.5 0 0,0 18,16.5A1.5,1.5 0 0,0 19.5,15A1.5,1.5 0 0,0 18,13.5Z", "bike": "M17.42,10L13.41,6H9V8H12.59L14.59,10H6.5C4,10 2,12 2,14.5C2,17 4,19 6.5,19C8.72,19 10.56,17.38 10.92,15.27L13.04,14C13,14.17 13,14.33 13,14.5C13,17 15,19 17.5,19C20,19 22,17 22,14.5C22,12 20,10 17.5,10M8.84,15.26C8.5,16.27 7.58,17 6.47,17C5.09,17 3.97,15.88 3.97,14.5C3.97,13.12 5.09,12 6.47,12C7.59,12 8.5,12.74 8.84,13.75H6V15.25L8.84,15.26M17.47,17C16.09,17 14.97,15.88 14.97,14.5C14.97,13.12 16.09,12 17.47,12A2.5,2.5 0 0,1 19.97,14.5A2.5,2.5 0 0,1 17.47,17Z", "bus": "M3,6C1.89,6 1,6.89 1,8V15H3A3,3 0 0,0 6,18A3,3 0 0,0 9,15H15A3,3 0 0,0 18,18A3,3 0 0,0 21,15H23V8C23,6.89 22.11,6 21,6H3M2.5,7.5H6.5V10H2.5V7.5M8,7.5H12V10H8V7.5M13.5,7.5H17.5V10H13.5V7.5M19,7.5H21.5V13L19,11V7.5M6,13.5A1.5,1.5 0 0,1 7.5,15A1.5,1.5 0 0,1 6,16.5A1.5,1.5 0 0,1 4.5,15A1.5,1.5 0 0,1 6,13.5M18,13.5A1.5,1.5 0 0,1 19.5,15A1.5,1.5 0 0,1 18,16.5A1.5,1.5 0 0,1 16.5,15A1.5,1.5 0 0,1 18,13.5Z", "train": "M12,2C8,2 4,2.5 4,6V15.5A3.5,3.5 0 0,0 7.5,19L6,20.5V21H8.23L10.23,19H14L16,21H18V20.5L16.5,19A3.5,3.5 0 0,0 20,15.5V6C20,2.5 16.42,2 12,2M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M11,10H6V6H11V10M13,10V6H18V10H13M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17Z", "flight": "M20.56 3.91C21.15 4.5 21.15 5.45 20.56 6.03L16.67 9.92L18.79 19.11L17.38 20.53L13.5 13.1L9.6 17L9.96 19.47L8.89 20.53L7.13 17.35L3.94 15.58L5 14.5L7.5 14.87L11.37 11L3.94 7.09L5.36 5.68L14.55 7.8L18.44 3.91C19 3.33 20 3.33 20.56 3.91Z", "ferry": "M6,6H18V9.96L12,8L6,9.96M3.94,19H4C5.6,19 7,18.12 8,17C9,18.12 10.4,19 12,19C13.6,19 15,18.12 16,17C17,18.12 18.4,19 20,19H20.05L21.95,12.31C22.03,12.06 22,11.78 21.89,11.54C21.76,11.3 21.55,11.12 21.29,11.04L20,10.62V6C20,4.89 19.1,4 18,4H15V1H9V4H6A2,2 0 0,0 4,6V10.62L2.71,11.04C2.45,11.12 2.24,11.3 2.11,11.54C2,11.78 1.97,12.06 2.05,12.31M20,21C18.61,21 17.22,20.53 16,19.67C13.56,21.38 10.44,21.38 8,19.67C6.78,20.53 5.39,21 4,21H2V23H4C5.37,23 6.74,22.65 8,22C10.5,23.3 13.5,23.3 16,22C17.26,22.65 18.62,23 20,23H22V21H20Z", "cycle": "M19 10C18.44 10 17.91 10.11 17.41 10.28L14.46 4.5H11V6H13.54L14.42 7.72L12 13.13L10.23 8.95C10.5 8.85 10.74 8.58 10.74 8.25C10.74 7.84 10.41 7.5 10 7.5H8C7.58 7.5 7.24 7.84 7.24 8.25S7.58 9 8 9H8.61L10.86 14.25H9.92C9.56 11.85 7.5 10 5 10C2.24 10 0 12.24 0 15S2.24 20 5 20C7.5 20 9.56 18.15 9.92 15.75H12.5L15.29 9.43L16.08 10.96C14.82 11.87 14 13.34 14 15C14 17.76 16.24 20 19 20S24 17.76 24 15 21.76 10 19 10M5 18.5C3.07 18.5 1.5 16.93 1.5 15S3.07 11.5 5 11.5C6.67 11.5 8.07 12.68 8.41 14.25H4V15.75H8.41C8.07 17.32 6.67 18.5 5 18.5M19 18.5C17.07 18.5 15.5 16.93 15.5 15C15.5 13.92 16 12.97 16.77 12.33L18.57 15.85L19.89 15.13L18.1 11.63C18.39 11.56 18.69 11.5 19 11.5C20.93 11.5 22.5 13.07 22.5 15S20.93 18.5 19 18.5Z", "walk": "M14.12,10H19V8.2H15.38L13.38,4.87C13.08,4.37 12.54,4.03 11.92,4.03C11.74,4.03 11.58,4.06 11.42,4.11L6,5.8V11H7.8V7.33L9.91,6.67L6,22H7.8L10.67,13.89L13,17V22H14.8V15.59L12.31,11.05L13.04,8.18M14,3.8C15,3.8 15.8,3 15.8,2C15.8,1 15,0.2 14,0.2C13,0.2 12.2,1 12.2,2C12.2,3 13,3.8 14,3.8Z"};
Reel.setIcons(ICON);
const ico = m => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[m]); s.append(p); return s; };
const EMBED = window.EMBED || null, KEY = 'tripreel.v3', LENS = ['15', '30', '45', '60'], MODES = Object.keys(Reel.NAMES), MAX = 150;
Reel.get = async p => { if (EMBED) { const b = atob(EMBED[p]), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new Blob([u]); } const r = await fetch(p); if (!r.ok) throw new Error('Could not load ' + p); return r.blob(); };
const json = async p => JSON.parse(await (await Reel.get(p)).text());

// ---------- trips ----------
let uid = 1; const P = (name, lat, lon) => ({ name, lat, lon });
const clean = o => {   // accepts anything saved or restored; keeps only what fits
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', num = v => typeof v === 'number' && isFinite(v) ? v : null, md = v => MODES.includes(v) ? v : 'car';
  const path = q => { if (!Array.isArray(q?.p) || q.p.length < 2 || q.p.length > 5000) return null; const p = q.p.map(a => [num(a?.[0]), num(a?.[1])]); return p.every(a => a[0] != null && a[1] != null && Math.abs(a[0]) <= 180 && Math.abs(a[1]) <= 84) ? { p, g: (Array.isArray(q.g) ? q.g : []).filter(i => Number.isInteger(i) && i > 0 && i < p.length) } : null; };
  const trips = (Array.isArray(o?.trips) ? o.trips : []).slice(0, MAX).map(t => { const stops = (Array.isArray(t?.stops) ? t.stops : []).slice(0, 60).map(s => { const la = num(s?.lat), lo = num(s?.lon), ok = la != null && lo != null && Math.abs(la) <= 84 && Math.abs(lo) <= 180; return { name: str(s?.name, 40), lat: ok ? la : null, lon: ok ? lo : null }; }); while (stops.length < 2) stops.push({ name: '', lat: null, lon: null }); return { id: uid++, title: str(t?.title, 60), from: Reel.D(t?.from) ? t.from : '', to: Reel.D(t?.to) ? t.to : '', stops, legs: stops.slice(1).map((_, i) => md(t?.legs?.[i])), back: !!t?.back, backMode: md(t?.backMode || t?.legs?.[0]), ...(t?.tl && { tl: true, paths: stops.slice(1).map((_, i) => path(t.paths?.[i])) }) }; });
  return { title: str(o?.title, 28), secs: LENS.includes(o?.secs) ? o.secs : '30', trips };
};
let S, open = null, undo = null;
const store = () => { try { S.trips.length ? sessionStorage.setItem(KEY, JSON.stringify(S)) : sessionStorage.removeItem(KEY); } catch {} };
const ready = t => t.stops.filter(s => s.lat != null).length > 1;
const nameOf = t => t.title || [...new Set(t.stops.map(s => s.name).filter(Boolean))].slice(1, 5).join(' · ') || t.stops[0].name || 'New trip';
const secs = () => +S.secs;

// ---------- place search ----------
let PL = null, CN = null; try { CN = new Intl.DisplayNames(['en'], { type: 'region' }); } catch {}
const fold = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cname = c => { try { return CN?.of(c) || c; } catch { return c; } };
function find(q) {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*(.*)$/.exec(q);
  if (m && Math.abs(m[1]) <= 84 && Math.abs(m[2]) <= 180) return [{ name: m[3].trim().slice(0, 40) || 'My place', sub: `${(+m[1]).toFixed(3)}, ${(+m[2]).toFixed(3)}`, lat: +m[1], lon: +m[2] }];
  q = fold(q.trim()); if (!PL || q.length < 2) return []; const r = [];
  for (const p of PL) { const i = p.key.indexOf('|' + q); if (i < 0) continue; const exact = p.key.startsWith('|' + q + '|'); r.push([(exact ? 6 : i === 0 ? 2 : 0) + Math.log10(p.pop + 1) + (p.key.includes('|' + q + '|') ? 2 : 0), p]); }
  return r.sort((a, b) => b[0] - a[0]).slice(0, 6).map(([, p]) => ({ name: p.name, sub: cname(p.cc), lat: p.lat, lon: p.lon }));
}

// ---------- editor ----------
function change(keep) { store(); if (!keep) list(); else heads(); plan(); }
function heads() { const n = S.trips.length; $('cnt').textContent = !n ? 'Your trips' : n === 1 ? '1 trip' : `${n} trips`; for (const t of S.trips) { const h = $('h' + t.id); if (h) { h.textContent = nameOf(t); h.nextSibling.textContent = Reel.dates(t.from, t.to) || 'No date yet'; h.closest('.head').firstChild.style.background = colOf(t); } } $('make').disabled = !booted || busy || !S.trips.some(ready); }
function legPick(t, get, set, id) { return el('div', { className: 'leg', role: 'group', 'aria-label': 'How you travelled' }, ...MODES.map(m => { const b = el('button', { type: 'button', id: `${id}-${m}`, 'aria-pressed': String(get() === m), 'aria-label': Reel.NAMES[m], title: Reel.NAMES[m] }, ico(m), el('span', {}, Reel.NAMES[m])); b.onclick = () => { set(m); for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b)); change(true); }; return b; })); }
function stopRow(t, i) {
  const s = t.stops[i], id = `s${t.id}-${i}`, inp = el('input', { id, value: s.name, placeholder: i ? 'Where to? City, town or place' : 'Starting place', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-label': i ? `Stop ${i + 1}` : 'Starting place', 'aria-autocomplete': 'list', 'aria-controls': id + 'l' });
  inp.maxLength = 80; if (s.name && s.lat == null) inp.classList.add('bad'); let ul = null, res = [], at = 0;
  const close = () => { ul?.remove(); ul = null; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const moved = () => { if (t.paths) t.paths[i - 1] = t.paths[i] = null; };   // a changed stop no longer matches the recorded route
  const pick = p => { moved(); t.stops[i] = { name: p.name, lat: p.lat, lon: p.lon }; inp.value = p.name; inp.classList.remove('bad'); close(); change(true); show(t); };
  const mark = () => { [...ul.children].forEach((l, k) => l.setAttribute('aria-selected', String(k === at))); inp.setAttribute('aria-activedescendant', `${id}o${at}`); };
  inp.oninput = () => { moved(); t.stops[i] = { name: inp.value.slice(0, 40), lat: null, lon: null }; close(); res = find(inp.value); at = 0; store();
    if (res.length) { ul = el('ul', { className: 'opts', role: 'listbox', id: id + 'l' }, ...res.map((p, k) => { const l = el('li', { role: 'option', id: `${id}o${k}` }, p.name + ' ', el('small', {}, p.sub)); l.onpointerdown = e => { e.preventDefault(); pick(p); }; return l; })); inp.after(ul); inp.setAttribute('aria-expanded', 'true'); mark(); }
    else if (fold(inp.value.trim()).length > 2 && PL) { ul = el('ul', { className: 'opts', id: id + 'l' }, el('li', {}, 'Not found. Try a nearby town, or type coordinates such as 11.41, 76.69 My camp')); inp.after(ul); } };
  inp.onkeydown = e => { if (!ul || !res.length) return; if (e.key === 'ArrowDown') { at = (at + 1) % res.length; mark(); e.preventDefault(); } else if (e.key === 'ArrowUp') { at = (at + res.length - 1) % res.length; mark(); e.preventDefault(); } else if (e.key === 'Enter') { pick(res[at]); e.preventDefault(); } else if (e.key === 'Escape') close(); };
  inp.onblur = () => { const r = res[at]; if (t.stops[i]?.lat == null && inp.value.trim() && r && ul) pick(r); else { close(); inp.classList.toggle('bad', !!inp.value.trim() && t.stops[i]?.lat == null); if (!inp.value.trim()) change(true); } };
  const x = el('button', { type: 'button', 'aria-label': `Remove stop ${i + 1}`, disabled: t.stops.length < 3 }, '×'); x.onclick = () => { t.stops.splice(i, 1); t.legs.splice(Math.max(0, i - 1), 1); if (t.paths) { t.paths.splice(Math.max(0, i - 1), 1); if (i && i < t.stops.length) t.paths[i - 1] = null; } change(); };
  return el('div', { className: 'stop' }, inp, x);
}
function form(t) {
  const d = (k, l) => { const i = el('input', { type: 'date', id: `${k}${t.id}`, value: t[k], max: '2100-12-31' }); i.onchange = () => { t[k] = i.value; if (k === 'from' && t.to && t.to < t.from) { t.to = ''; } if (k === 'to' && t.from && t.to && t.to < t.from) { t.to = t.from; i.value = t.from; } change(true); }; return el('label', {}, l, i); };
  const rows = []; t.stops.forEach((_, i) => { if (i) rows.push(legPick(t, () => t.legs[i - 1], m => { if (i === t.stops.length - 1 && t.backMode === t.legs[i - 1]) { t.backMode = m; t.legs[i - 1] = m; if (t.back) list(); } t.legs[i - 1] = m; }, `m${t.id}-${i}`)); rows.push(stopRow(t, i)); });
  const more = el('button', { type: 'button', id: `more${t.id}` }, 'Add a stop'); more.onclick = () => { t.stops.push({ name: '', lat: null, lon: null }); t.legs.push(t.legs.at(-1) || 'car'); t.paths?.push(null); change(); $(`s${t.id}-${t.stops.length - 1}`)?.focus(); };
  const bk = el('input', { type: 'checkbox', id: `b${t.id}`, checked: t.back }); bk.onchange = () => { t.back = bk.checked; if (t.back) t.backMode = t.legs.at(-1); change(); };
  const nm = el('input', { id: `n${t.id}`, value: t.title, maxLength: 60, placeholder: nameOf({ ...t, title: '' }), autocomplete: 'off' }); nm.onchange = () => { t.title = nm.value.trim(); change(true); };
  const del = el('button', { type: 'button' }, 'Delete trip'); del.onclick = () => { const k = S.trips.indexOf(t); S.trips.splice(k, 1); open = null; undo = () => { S.trips.splice(k, 0, t); }; change(); toast('Trip deleted', true); };
  const cp = el('button', { type: 'button' }, 'Duplicate'); cp.onclick = () => { const c = clean({ trips: [t] }).trips[0]; S.trips.splice(S.trips.indexOf(t) + 1, 0, c); open = c.id; change(); };
  const ok = el('button', { type: 'button' }, 'Done'); ok.onclick = () => { open = null; S.trips.sort((a, b) => (a.from || '9').localeCompare(b.from || '9')); store(); list(); };
  return el('div', { className: 'form' }, el('div', { className: 'two' }, d('from', 'From'), d('to', 'To (optional)')), el('div', { className: 'stops' }, ...rows), more, el('label', { className: 'chk' }, bk, 'I went back to the starting place'), t.back ? legPick(t, () => t.backMode, m => { t.backMode = m; }, `k${t.id}`) : null, el('label', {}, 'Trip name (optional)', nm), el('div', { className: 'row' }, ok, cp, del));
}
function list() {
  const box = $('list'), f = document.activeElement?.id; box.replaceChildren(...S.trips.map(t => {
    const col = colOf(t), b = el('button', { type: 'button', id: `e${t.id}`, 'aria-expanded': String(open === t.id) }, open === t.id ? 'Close' : 'Edit'); b.onclick = () => { open = open === t.id ? null : t.id; list(); show(t); };
    const way = el('div', { className: 'way' }), st = t.stops.filter(s => s.name); st.forEach((s, i) => { if (i) way.append(ico(t.legs[t.stops.indexOf(s) - 1] || 'car')); if (!i || s.name !== st[i - 1].name) way.append(s.name); }); if (t.back && st.length > 1) way.append(ico(t.backMode), st[0].name);
    const dot = el('i'); dot.style.background = col;
    return el('div', { className: 'trip' }, el('div', { className: 'head' }, dot, el('div', {}, el('b', { id: 'h' + t.id }, nameOf(t)), el('span', {}, Reel.dates(t.from, t.to) || 'No date yet')), b), open === t.id ? form(t) : way);
  })); if (!S.trips.length) box.append(el('p', { className: 'mut', style: 'padding:18px 0' }, 'No trips yet. Add your first one to see it on the map.')); heads(); if (f) $(f)?.focus({ preventScroll: true });
}
const colOf = t => { const a = S.trips.filter(ready).slice().sort((a, b) => (a.from || '9').localeCompare(b.from || '9')), i = a.indexOf(t); return i < 0 ? '#8aa0b5' : `rgb(${Reel.COLORS[i % Reel.COLORS.length].join()})`; };
let tt; function toast(m, u) { $('toast').firstElementChild.textContent = m; $('toast').lastElementChild.hidden = !u; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 6000); }
$('toast').lastElementChild.onclick = () => { undo?.(); undo = null; $('toast').hidden = true; store(); list(); plan(); };

// ---------- preview ----------
const cv = $('cv'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let plan0 = null, booted = false, busy = false, playing = !still, now = 0, lastT = 0, dirty = true, seen = true, au = null, urls = {}, pt;
function plan() { clearTimeout(pt); pt = setTimeout(replan, 120); }
async function replan() {
  if (!booted || busy) return; const p = Reel.build(S.trips, { secs: secs(), title: S.title }); plan0 = p; dirty = true; $('wait').hidden = !!p; $('ctl').hidden = !p; if (!p) { au?.pause(); $('wait').textContent = S.trips.length ? 'Add two places to see your trip here.' : 'Add your first trip to see it here.'; Reel.idle(cv); return; }
  now = Math.min(now, p.total - .1); const tgt = pend; pend = null; if (tgt) { const T = p.T.find(q => q.t.id === tgt); if (T) { now = T.t0 + .02; } } sync(true);
  try { await Reel.region(p); dirty = true; } catch { $('note').textContent = 'Some sharper map tiles did not load, so parts may look soft.'; }
}
let pend = null; const show = t => { pend = t.id; plan(); };
let falls = 0; async function recover() {   // the phone took the 3D map's memory back: start it again, lighter
  booted = false; $('wait').hidden = false; if (++falls > 2) { $('wait').textContent = 'The map ran out of memory. Close other tabs and reload the page.'; return; }
  $('wait').textContent = 'Reloading the map…'; try { await Reel.again(); booted = true; await replan(); } catch { $('wait').textContent = 'The map could not start again. Reload the page.'; }
}
if (location.search.includes('info')) setInterval(() => { if (booted) $('note').textContent = Reel.info(); }, 1500);
function tick(ts) {
  requestAnimationFrame(tick); if (booted && !busy && Reel.lost()) { recover(); return; } const dt = Math.min(.1, (ts - lastT) / 1000); lastT = ts; if (!plan0 || busy || !seen || document.hidden) return;
  if (playing) { now += dt; if (au && !au.paused && Math.abs(au.currentTime - now) > .25) now = au.currentTime; if (now >= plan0.total - .02) { now = 0; sync(true); } dirty = true; }
  if (dirty) { dirty = false; Reel.draw(plan0, Math.floor(now * Reel.FPS), cv); if (document.activeElement !== $('seek') || playing) $('seek').value = now / plan0.total * 1000; }
}
let MUS = null; const musicOf = async s => { MUS ??= json('data/music.json'); return Uint8Array.from(atob((await MUS)[s]), c => c.charCodeAt(0)); };
let sound = false; async function sync(jump) {
  if (!sound || !plan0 || busy) { au?.pause(); return; } const s = plan0.total; if (au?.dataset.s !== String(s)) { au?.pause(); urls[s] ??= URL.createObjectURL(new Blob([await musicOf(s)], { type: 'audio/aac' })); au = new Audio(urls[s]); au.dataset.s = s; jump = true; }
  if (jump) try { au.currentTime = now; } catch {} if (playing) au.play().catch(() => { sound = false; lab(); }); else au.pause();
}
const lab = () => { $('play').textContent = playing ? 'Pause' : 'Play'; $('play').setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' preview'); $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', String(sound)); };
$('play').onclick = () => { playing = !playing; lab(); sync(true); }; $('snd').onclick = () => { sound = !sound; lab(); sync(true); };
$('seek').oninput = e => { if (plan0) { now = e.target.value / 1000 * (plan0.total - .1); dirty = true; sync(true); } };
const io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (!seen && !busy) au?.pause(); else sync(true); }); io.observe(cv);

// ---------- video ----------
let stop = false, made = null; const dl = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
const nap = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const say = (v, m) => { $('pbar').value = v; $('ptxt').textContent = m; };
async function config() {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const [w, h, c, b] of [[1080, 1920, 'avc1.640028', 12e6], [1080, 1920, 'avc1.4d0028', 12e6], [1080, 1920, 'avc1.42e028', 12e6], [720, 1280, 'avc1.42e01f', 6e6]]) { const o = { codec: c, width: w, height: h, bitrate: b, framerate: 30, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(o)).supported) return o; } catch {} } return null;
}
function adts(u) { const o = []; let i = 0; while (i + 7 <= u.length && u[i] === 255 && (u[i + 1] & 240) === 240) { const n = (u[i + 3] & 3) << 11 | u[i + 4] << 3 | u[i + 5] >> 5, h = u[i + 1] & 1 ? 7 : 9; o.push(u.slice(i + h, i + n)); i += n; } return o; }
async function fast(p, c, mus) {
  const x = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }); let err = null;
  const mx = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', video: { codec: 'avc', width: c.width, height: c.height, frameRate: 30 }, ...(mus ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } } : {}) });
  const en = new VideoEncoder({ output: (k, m) => mx.addVideoChunk(k, m), error: e => err = e }); en.configure(c); const t0 = performance.now();
  if (mus) { const meta = { decoderConfig: { codec: 'mp4a.40.2', numberOfChannels: 2, sampleRate: 48000, description: new Uint8Array([0x11, 0x90]) } }, dur = 1024e6 / 48000; adts(mus).forEach((a, i) => { if (i * dur < p.total * 1e6) mx.addAudioChunkRaw(a, 'key', Math.round(i * dur), Math.round(dur), i ? undefined : meta); }); }
  const cuts = new Map(); if (Reel.density() < 200) { p.T.forEach(t => cuts.set(Math.round(t.t0 * 30), t.bb)); cuts.set(Math.round(p.OUT * 30), null); }
  try {
    for (let f = 0; f < p.N; f++) {
      if (cuts.has(f)) await Reel.region(p, null, cuts.get(f), cuts.get(f) ? 1.3 : 1).catch(() => {});
      if (stop) return null; if (err) throw err; if (Reel.lost()) throw new Error('The browser dropped the 3D map. Reload the page and try again.');
      Reel.draw(p, f, x); const v = new VideoFrame(x, { timestamp: Math.round(f * 1e6 / 30), duration: Math.round(1e6 / 30) }); en.encode(v, { keyFrame: f % 60 === 0 }); v.close();
      while (en.encodeQueueSize > 6 && !err) await new Promise(r => setTimeout(r, 4)); if (f % 3 === 0) { const left = (performance.now() - t0) / (f + 1) * (p.N - f - 1) / 1000; say(f / p.N, f < 20 ? 'Making your video. Keep this page open.' : `Making your video: about ${left < 60 ? Math.max(1, Math.round(left)) + ' s' : Math.ceil(left / 60) + ' min'} left. Keep this page open.`); await nap(); }
    }
    await en.flush(); if (err) throw err; mx.finalize(); return { blob: new Blob([mx.target.buffer], { type: 'video/mp4' }), ext: 'mp4' };
  } finally { if (en.state !== 'closed') en.close(); }
}
async function live(p, mus) {   // browsers without a frame encoder: record it as it plays
  const x = Object.assign(document.createElement('canvas'), { width: 720, height: 1280 }); if (!x.captureStream || typeof MediaRecorder === 'undefined') throw new Error('This browser cannot make videos. Try the latest Chrome, Edge or Safari.');
  Reel.draw(p, 0, x); const s = x.captureStream(30); let ac, src; if (mus) { try { ac = new AudioContext(); await ac.resume(); const b = await ac.decodeAudioData(mus.buffer.slice(0)), d = ac.createMediaStreamDestination(); src = ac.createBufferSource(); src.buffer = b; src.connect(d); s.addTrack(d.stream.getAudioTracks()[0]); } catch { src = null; } }
  const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 8e6 }), ch = []; r.ondataavailable = e => e.data.size && ch.push(e.data);
  const end = new Promise(q => r.onstop = q); r.start(500); src?.start(); const t0 = performance.now();
  await new Promise(q => { const go = () => { const t = (performance.now() - t0) / 1000; if (stop || t >= p.total) return q(); Reel.draw(p, Math.floor(t * 30), x); say(t / p.total, `Recording your video: ${Math.ceil(p.total - t)} s left. Keep this page in view.`); requestAnimationFrame(go); }; go(); });
  r.stop(); await end; ac?.close(); return stop ? null : { blob: new Blob(ch, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
}
$('make').onclick = async () => {
  if (busy) { stop = true; return; } const p = Reel.build(S.trips, { secs: secs(), title: S.title }); if (!p) return; busy = true; stop = false; au?.pause(); $('make').textContent = 'Cancel'; $('prog').hidden = false; $('note').textContent = ''; $('wait').textContent = 'Making your video…'; $('wait').hidden = false; say(0, 'Getting the sharpest map ready.'); let lock; 
  try {
    navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); await Promise.all([600, 650, 700, 800].map(w => document.fonts.load(`${w} 40px Montserrat`))).catch(() => {}); await Reel.region(p, v => say(v * .02, 'Getting the sharpest map ready.')); const mus = await musicOf(p.total), c = await config();
    let r = null; if (c) try { r = await fast(p, c, mus); } catch (e) { if (Reel.lost() || stop) throw e; p.st = { last: {}, al: {}, flip: false }; r = await live(p, mus); } else r = await live(p, mus);
    if (r) { made = r; const v = $('vid'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(r.blob); result(true); v.play().catch(() => {}); }
  } catch (e) { $('note').textContent = 'The video could not be made. ' + (e?.message || ''); } finally { busy = false; lock?.release?.(); $('make').textContent = 'Create video'; $('prog').hidden = true; $('wait').hidden = true; heads(); dirty = true; }
};
function result(on) { $('vid').hidden = !on; cv.hidden = on; $('ctl').hidden = on; $('make').hidden = on; $('res').hidden = !on; if (!on) { $('vid').pause(); plan(); return; } au?.pause(); playing = false; lab(); $('note').textContent = `Your video is ready: ${plan0.total} seconds, ${(made.blob.size / 1e6).toFixed(0)} MB.`;
  const f = file(); $('share').hidden = !!window.claude?.use || !navigator.canShare?.({ files: [f] }); if (dl) dl.then(d => { if (!d) nosave(); }); }
const file = () => new File([made.blob], `trip-timeline.${made.ext}`, { type: made.blob.type });
const nosave = () => { $('save').hidden = true; $('note').textContent = 'Your video is ready. This shared page cannot save files on your account, so press Full screen and screen-record it.'; };
$('save').onclick = async () => {
  if (!dl) { const a = el('a', { href: $('vid').src, download: `trip-timeline.${made.ext}` }); document.body.append(a); a.click(); a.remove(); $('note').textContent = 'Saved to your downloads.'; return; }
  $('save').disabled = true; try { const d = await dl; if (!d) { nosave(); return; } await d.save({ filename: `trip-timeline.${made.ext}`, data: made.blob }); $('note').textContent = 'Video saved.'; } catch (e) { $('note').textContent = e?.code === 'declined' ? 'Not saved. Press Save video when you want it.' : e?.code === 'host_unavailable' ? 'This app cannot save files. Open the page in a browser to save the video.' : 'The video could not be saved here. Try again, or press Full screen and screen-record it.'; } finally { $('save').disabled = false; }
};
const SITE = 'https://triptimelinemaker.vercel.app/', CAP = 'Made with Trip Timeline Maker 🗺️ Turn your own trips into a video, free: ' + SITE;
const copyText = async (s, ok) => { try { await navigator.clipboard.writeText(s); toast(ok); } catch { const a = el('textarea', { value: s, readOnly: true, style: 'position:fixed;top:0;opacity:0' }), h = document.querySelector('dialog[open]') || document.body; h.append(a); a.select(); const y = document.execCommand('copy'); a.remove(); toast(y ? ok : 'Could not copy. Press and hold the text to copy it.'); } };
$('share').onclick = () => {   // some apps (Instagram) drop the text, so it is also copied, ready to paste
  copyText(CAP, 'Caption with link copied. Paste it if your app leaves it out.'); const f = [file()], a = { files: f, text: CAP }; navigator.share(navigator.canShare(a) ? a : { files: f }).catch(e => { if (e?.name !== 'AbortError') $('note').textContent = 'Sharing did not open. Press Save video, then share it from your gallery.'; }); };
$('cap').onclick = () => copyText(CAP, 'Caption with link copied');
const tip = $('tip'); document.querySelectorAll('.tipb').forEach(b => b.onclick = () => { $('upic').textContent = 'Copy'; tip.showModal(); }); $('tclose').onclick = () => tip.close(); tip.onclick = e => { if (e.target === tip) tip.close(); };
$('upic').onclick = async () => { await copyText($('upi').textContent, 'UPI ID copied'); $('upic').textContent = 'Copied'; };
$('full').onclick = () => { const v = $('vid'), q = v.requestFullscreen?.() || v.webkitEnterFullscreen?.(); q?.catch?.(() => {}); v.currentTime = 0; v.play().catch(() => {}); };
$('again').onclick = () => { playing = !still; lab(); result(false); $('note').textContent = ''; };

// ---------- the rest ----------
$('add').onclick = () => { const l = S.trips.at(-1), s = l ? { ...l.stops[0] } : { name: '', lat: null, lon: null }, t = { id: uid++, title: '', from: '', to: '', stops: [s, { name: '', lat: null, lon: null }], legs: ['car'], back: true, backMode: 'car' }; S.trips.push(t); open = t.id; change(); $(`s${t.id}-${s.name ? 1 : 0}`)?.focus(); };
$('title').onchange = e => { S.title = e.target.value.trim(); store(); now = 0; plan(); }; $('secs').onchange = e => { S.secs = e.target.value; store(); plan(); };
// ---------- Google Timeline ----------
let TL = null, found = [], off = new Set(); const tnote = m => $('tnote').textContent = m;
const way = v => { for (const b of ['byhand', 'bytl']) $(b).setAttribute('aria-pressed', String(b === v)); $('tl').hidden = v !== 'bytl'; };
$('byhand').onclick = () => { way('byhand'); if (!S.trips.length) $('add').click(); else $('cnt').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); }; $('bytl').onclick = () => way('bytl');
$('tfile').onchange = async e => {
  const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; $('tpick').disabled = true; tnote('Reading your Timeline…'); await new Promise(r => setTimeout(r, 60));
  try {
    const js = []; for (const f of fs) { let s = await f.text(); try { js.push(JSON.parse(s)); } catch { throw new Error(/\.zip$/i.test(f.name) ? 'That is a zip file. Open it first, then choose the .json file inside.' : `${f.name} is not a complete Timeline file. Export it again and choose the .json file.`); } s = null; }
    const d = Timeline.parse(js); if (!d) throw new Error('This file is not a Google Maps Timeline export. Choose the .json file made by Export Timeline data.'); await places(); TL = d; $('tfrom').value = $('tto').value = ''; off.clear(); search();
  } catch (x) { tnote(x.message || 'The file could not be read.'); $('tres').hidden = !TL; } finally { $('tpick').disabled = false; }
};
$('tpick').onclick = () => $('tfile').click();
const keyOf = t => t.from + t.stops[0].name + Math.round(t.km);
function search() {
  found = Timeline.trips(TL, PL); off.clear(); const big = found.filter(near), go = big.length ? big : found; found.forEach(t => go.includes(t) || off.add(keyOf(t)));
  if (go.length > MAX) go.slice().sort((a, b) => b.km - a.km).slice(MAX).forEach(t => off.add(keyOf(t))); $('tres').hidden = false; drawFound();
}
const near = t => t.far >= 20 && !t.title.startsWith('Around ');   // worth ticking from the start; short local rides are listed but left to the person
const inRange = () => { const a = $('tfrom').value, b = $('tto').value; return found.filter(t => (!a || t.to >= a) && (!b || t.from <= b)); }, chosen = () => inRange().filter(t => !off.has(keyOf(t)));
function drawFound() {
  const r = inRange(), km = n => Math.round(n).toLocaleString('en-IN') + ' km'; tnote(!found.length ? 'No trips more than 10 km from home were found in this file.' : `${found.length} ${found.length === 1 ? 'trip' : 'trips'} found, ${Reel.dates(found[0].from, found.at(-1).to)}.` + (off.size ? ` ${found.length - off.size} are ticked. The other ${off.size} are mostly short local rides, so tick any you want.` : ''));
  $('tlist').replaceChildren(...r.map(t => { const k = keyOf(t), c = el('input', { type: 'checkbox', checked: !off.has(k) }); c.onchange = () => { c.checked ? off.delete(k) : off.add(k); count(); }; const w = el('span', { className: 'tw' }, `${Reel.dates(t.from, t.to)} · ${km(t.km)}`); for (const m of new Set(t.legs)) w.append(ico(m)); return el('label', { className: 'chk' }, c, el('span', {}, t.title || t.stops[0].name, w)); }));
  if (found.length && !r.length) $('tlist').append(el('p', { className: 'mut' }, 'No trips between these dates.')); count();
}
function count() { const n = chosen().length; $('tuse').disabled = !n; $('tuse').textContent = n ? `Use ${n === 1 ? 'this trip' : `these ${n} trips`}` : 'Tick at least one trip'; }
$('tfrom').onchange = $('tto').onchange = drawFound;
$('tall').onclick = () => { inRange().forEach(t => off.delete(keyOf(t))); drawFound(); }; $('tnone').onclick = () => { inRange().forEach(t => off.add(keyOf(t))); drawFound(); };
$('tuse').onclick = () => {
  const keep = S.trips.filter(t => !t.tl && ready(t)), pick = chosen(); if (keep.length + pick.length > MAX) { toast(`A video can hold ${MAX} trips. Untick ${keep.length + pick.length - MAX}.`); return; }
  const was = S, add = clean({ trips: pick.map(t => ({ ...t, tl: true })) }).trips; undo = () => { S = was; fill(); }; S = { ...S, trips: [...keep, ...add].sort((a, b) => (a.from || '9').localeCompare(b.from || '9')) }; open = null; now = 0; store(); list(); plan(); toast(`${add.length} ${add.length === 1 ? 'trip' : 'trips'} added from your Timeline`, true);
  if (matchMedia('(max-width:860px)').matches) $('stage').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
};
// ---------- data safety ----------
const box = $('safe'); let sure; const calm = () => { clearTimeout(sure); sure = 0; $('wipe').textContent = 'Delete all my data'; };
$('safety').onclick = () => { calm(); $('wiped').textContent = ''; box.showModal(); }; $('sclose').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
$('wipe').onclick = () => {
  if (!sure) { $('wipe').textContent = 'Press again to delete everything'; sure = setTimeout(calm, 5000); return; } calm(); if (busy) stop = true;
  try { sessionStorage.removeItem(KEY); } catch {} TL = null; found = []; off.clear(); undo = null; made = null; open = null; $('toast').hidden = true; $('tres').hidden = true; tnote(''); $('tfile').value = $('tfrom').value = $('tto').value = '';
  const v = $('vid'); if (v.src) { URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); } if (!$('res').hidden) { playing = !still; result(false); $('note').textContent = ''; } S = clean({ title: 'My trips' }); now = 0; plan0 = null; fill(); list(); lab(); plan(); $('wiped').textContent = 'Done. Your trips, the Timeline data and any video still on this page are gone.';
};
const fill = () => { $('title').value = S.title; $('secs').value = S.secs; };
function start(d) {
  let o; try { for (const k of ['tripreel.v1', 'tripreel.v2']) localStorage.removeItem(k); } catch {}   // earlier versions kept trips between visits
  try { o = JSON.parse(sessionStorage.getItem(KEY)); } catch {}   // only this tab, so a reload is safe but every new visit starts empty
  S = clean(o || { title: 'My trips' }); if (d?.open != null) open = S.trips[d.open]?.id ?? null;
  fill(); list(); lab(); boot();
}
async function boot() {
  try {
    await Reel.init(v => $('wait').textContent = `Loading the map… ${Math.round(v * 60)}%`); const net = await json('data/net.json'); $('wait').textContent = 'Loading the map… 90%'; await nap(); Reel.loadNet('road', net.road); Reel.loadNet('rail', net.rail); booted = true; heads(); replan(); requestAnimationFrame(tick); document.fonts?.ready.then(() => dirty = true);
    places().catch(() => toast('Place search did not load. Reload the page to try again.'));
  } catch (e) { $('wait').hidden = false; $('wait').textContent = e.message + ' Reload the page to try again.'; }
}
let PLP = null; const places = () => PLP ??= json('data/places.json').then(s => { PL = s.split('\n').map(l => { const [name, cc, lat, lon, pop, al] = l.split('|'); return { name, cc, lat: +lat, lon: +lon, pop: +pop, key: '|' + fold(name) + '|' + (al ? fold(al).replaceAll(',', '|') + '|' : '') }; }); }).catch(e => { PLP = null; throw e; });
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
window.__reel = { state: () => ({ booted, busy, plan0, made }), frame: s => { playing = false; now = s; dirty = true; } };
}
