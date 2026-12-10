// Trip app: hash router + renderers. All content comes from trip-data.json (spec section 1).
// Routes: #/  ·  #/day/2027-07-15  ·  #/bookings?f=todo

const ICONS = {
  paid: 'M5 12.5l4.5 4.5L19 7.5',
  partial: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 3.5v17',
  reserved: 'M7 4h10v16l-5-3.5L7 20z',
  todo: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8v5M12 16v.2',
  onsite: 'M12 21s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10zM12 8.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
};
const TYPE_ICONS = {
  boat: 'M12 3v10M12 4l6 9H12M4 15h16l-2 4H6z',
  animals: 'M8 10a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM16 10a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM4.5 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM19.5 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 12c3 0 5 2.6 5 4.7 0 1.6-1.2 2.3-2.6 2.3-1 0-1.6-.4-2.4-.4s-1.4.4-2.4.4C8.2 19 7 18.3 7 16.7 7 14.6 9 12 12 12z',
  nature: 'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5',
  viking: 'M4 16a8 8 0 0 1 16 0v2H4zM12 8v10M3 7l3 3M21 7l-3 3',
  beach: 'M3 18q3-3 6 0t6 0t6 0M8 13a4 4 0 0 1 8 0M12 4v2M5.6 7.6l1.4 1.4M18.4 7.6L17 9',
  city: 'M4 21V9h6v12M10 21V4h10v17M13 8h4M13 12h4M13 16h4',
  other: 'M12 21s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10z',
};
const TYPE_LABELS = { boat: 'שייט', animals: 'חיות', nature: 'טבע', viking: 'ויקינגים', beach: 'חוף', city: 'עיר', other: 'מקום' };
const REGIONS = { DK: 'דנמרק', DE: 'גרמניה', 'DE→DK': 'גרמניה ← דנמרק', 'DK→DE': 'דנמרק ← גרמניה' };
const ORDER = ['todo', 'partial', 'reserved', 'paid', 'onsite'];
const OK_STATES = ['paid', 'partial', 'reserved'];
const HE_MONTHS = ['', 'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
// Route map, from design-reference/Main.dc.html: real coastline, stops placed by their real coordinates
// (taken from each day's sleep_g link), road waypoints illustrative. viewBox 342x610.
const MAP_W = 342, MAP_H = 610;
const MAP_STATIC = `<defs><pattern id="studs" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="3.2" style="fill:rgba(255,255,255,.32)"/></pattern></defs>
<path d="M45.5 0.0L342.0 0.0L342.0 19.3L323.5 27.8L306.3 40.7L301.4 59.9L289.1 79.2L270.6 83.5L276.8 100.6L279.3 113.4L257.1 117.7L239.9 126.3L247.3 134.8L248.5 145.5L242.4 156.2L230.1 160.5L215.3 156.2L209.1 154.1L217.7 164.8L235.0 171.2L239.9 186.2L242.4 203.3L249.7 216.2L239.9 235.4L247.3 254.7L249.7 271.8L252.2 288.9L221.4 301.8L206.7 312.5L230.1 310.4L262.0 303.9L276.8 323.2L282.9 338.2L274.3 353.2L270.6 370.3L262.0 381.0L279.3 385.3L294.0 400.2L311.2 408.8L332.2 396.0L342.0 400.2L342.0 610.0L0.0 610.0L0.0 541.5L43.1 545.8L57.8 577.9L80.0 584.3L92.3 562.9L98.4 528.7L116.9 509.4L126.7 492.3L139.0 481.6L135.3 455.9L135.3 423.8L107.0 417.4L104.6 406.7L135.3 391.7L151.3 378.8L135.3 353.2L123.0 331.8L114.4 293.2L111.9 256.8L107.0 224.7L104.6 199.1L102.1 181.9L86.1 164.8L65.2 156.2L48.0 143.4L40.6 147.7L45.5 126.3L50.4 104.9L45.5 64.2L43.1 32.1Z" style="fill:var(--map-land);stroke:var(--coast);stroke-width:1.8;stroke-linejoin:round"/>
<path d="M254.7 160.5L267.0 152.0L286.6 147.7L313.7 134.8L342.0 134.8L342.0 241.9L313.7 246.1L289.1 252.6L267.0 241.9L259.6 220.5L259.6 194.8L254.7 173.4Z" style="fill:var(--map-land);stroke:var(--coast);stroke-width:1.8;stroke-linejoin:round"/>
<path d="M80.0 169.1L83.7 173.4L83.7 186.2L81.2 196.9L76.3 190.5L76.3 177.6Z M91.0 220.5L100.9 224.7L102.1 246.1L94.7 252.6L84.9 241.9L84.9 231.2Z M67.7 256.8L77.5 271.8L80.0 297.5L70.1 310.4L65.2 288.9L65.2 267.5Z M98.4 325.3L102.1 329.6L94.7 336.0L87.3 331.8Z" style="fill:var(--map-land);stroke:var(--coast);stroke-width:1.5;stroke-linejoin:round"/>
<path d="M45.5 0.0L342.0 0.0L342.0 19.3L323.5 27.8L306.3 40.7L301.4 59.9L289.1 79.2L270.6 83.5L276.8 100.6L279.3 113.4L257.1 117.7L239.9 126.3L247.3 134.8L248.5 145.5L242.4 156.2L230.1 160.5L215.3 156.2L209.1 154.1L217.7 164.8L235.0 171.2L239.9 186.2L242.4 203.3L249.7 216.2L239.9 235.4L247.3 254.7L249.7 271.8L252.2 288.9L221.4 301.8L206.7 312.5L230.1 310.4L262.0 303.9L276.8 323.2L282.9 338.2L274.3 353.2L270.6 370.3L262.0 381.0L279.3 385.3L294.0 400.2L311.2 408.8L332.2 396.0L342.0 400.2L342.0 610.0L0.0 610.0L0.0 541.5L43.1 545.8L57.8 577.9L80.0 584.3L92.3 562.9L98.4 528.7L116.9 509.4L126.7 492.3L139.0 481.6L135.3 455.9L135.3 423.8L107.0 417.4L104.6 406.7L135.3 391.7L151.3 378.8L135.3 353.2L123.0 331.8L114.4 293.2L111.9 256.8L107.0 224.7L104.6 199.1L102.1 181.9L86.1 164.8L65.2 156.2L48.0 143.4L40.6 147.7L45.5 126.3L50.4 104.9L45.5 64.2L43.1 32.1Z" style="fill:url(#studs)"/>
<path d="M254.7 160.5L267.0 152.0L286.6 147.7L313.7 134.8L342.0 134.8L342.0 241.9L313.7 246.1L289.1 252.6L267.0 241.9L259.6 220.5L259.6 194.8L254.7 173.4Z" style="fill:url(#studs)"/>
<path d="M98.4 481.6L123.0 496.6L153.8 503.0L173.5 505.1L200.5 520.1L221.4 545.8L242.4 567.2L262.0 582.2L279.3 582.2" style="fill:none;stroke:var(--map-sea);stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round"/>
<path d="M111.9 286.8L153.8 286.8L196.8 295.4L239.9 306.1" style="fill:none;stroke:var(--coast);stroke-width:1.4;stroke-dasharray:2 3"/>
<text x="104" y="78" font-size="13" font-weight="700" text-anchor="middle" style="fill:var(--map-ink);font-family:'Assistant',sans-serif">דנמרק</text>
<text x="86" y="580" font-size="13" font-weight="700" text-anchor="middle" style="fill:var(--map-ink);font-family:'Assistant',sans-serif">גרמניה</text>
<text x="8" y="342" font-size="11" text-anchor="start" style="fill:var(--map-ink);font-family:'Assistant',sans-serif;font-style:italic">הים הצפוני</text>
<text x="312" y="332" font-size="11" text-anchor="middle" style="fill:var(--map-ink);font-family:'Assistant',sans-serif;font-style:italic">הים הבלטי</text>`;
const MAP_HAMBURG = `<circle cx="276.0" cy="577.7" r="7" style="fill:var(--card);stroke:var(--route);stroke-width:3"/>
<text x="264.0" y="582.7" font-size="14" font-weight="700" text-anchor="end" style="fill:var(--map-ink);font-family:'Assistant',sans-serif;paint-order:stroke;stroke:var(--map-land);stroke-width:3.5px;stroke-linejoin:round">המבורג</text>`;
const HAMB = [276.0, 577.7];
const proj = (lat, lon) => [(lon - 7.75) / 2.78 * MAP_W, (56.25 - lat) / 2.85 * MAP_H];
const coordOf = (u, key) => { const m = new RegExp(`${key}=([\\d.]+)%2C([\\d.]+)`).exec(u || ''); return m ? [parseFloat(m[1]), parseFloat(m[2])] : null; };
const VIA = [
  [[53.60, 9.98], [53.75, 9.92]],
  [[54.30, 9.72], [54.50, 9.56], [54.78, 9.43], [55.0, 9.38], [55.25, 9.49]],
  [[55.359, 9.4905], [55.50, 9.35], [55.65, 9.22]],
  [[55.95, 9.45], [56.05, 9.62]],
  [[56.0, 9.3], [55.8, 8.85], [55.65, 8.5], [55.58, 8.3]],
  [[55.47, 8.45], [55.33, 8.76], [54.95, 8.87], [54.75, 8.95], [54.6, 8.98]],
  [[54.2, 9.1], [53.92, 9.52], [53.75, 9.7]],
];
const fx = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

// true positions, dot positions pushed apart so they don't overlap, route path and leader lines
function mapGeometry(stops) {
  const tp = stops.map((s) => (s.ll ? proj(s.ll[0], s.ll[1]) : [171, 305]));
  const pos = tp.map((p) => [p[0], p[1]]);
  for (let it = 0; it < 80; it++) {
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], dd = Math.hypot(dx, dy) || 0.01;
        if (dd < 44) { const k = (44 - dd) / 2 / dd; pos[i][0] -= dx * k; pos[i][1] -= dy * k; pos[j][0] += dx * k; pos[j][1] += dy * k; }
      }
      const ox = pos[i][0] - HAMB[0], oy = pos[i][1] - HAMB[1], od = Math.hypot(ox, oy) || 0.01;
      if (od < 34) { const k = (34 - od) / od; pos[i][0] += ox * k; pos[i][1] += oy * k; }
      pos[i][0] = Math.min(Math.max(pos[i][0], 20), MAP_W - 20); pos[i][1] = Math.min(Math.max(pos[i][1], 20), MAP_H - 20);
    }
  }
  const leg0 = DATA.days[0].legs && DATA.days[0].legs[0];
  const sg = leg0 ? coordOf(leg0.g, 'origin') : null;
  const startXY = sg ? proj(sg[0], sg[1]) : null;
  const chain = (startXY ? [startXY] : []).concat(tp).concat(startXY ? [startXY] : []);
  let routeD = '';
  chain.forEach((p, i) => {
    routeD += (i === 0 ? 'M' : 'L') + fx(p);
    if (i < chain.length - 1 && VIA[i] && (i > 0 || startXY)) VIA[i].forEach((v) => { routeD += `L${fx(proj(v[0], v[1]))}`; });
  });
  let leadersD = '';
  tp.forEach((p, i) => {
    leadersD += `M${(p[0] - 3).toFixed(1)} ${p[1].toFixed(1)}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`;
    if (Math.hypot(pos[i][0] - p[0], pos[i][1] - p[1]) > 6) leadersD += `M${fx(p)}L${fx(pos[i])}`;
  });
  return { pos, routeD, leadersD };
}

const app = document.getElementById('app');
const view = document.getElementById('view');
let DATA = null;

// ---------- helpers ----------
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : null);
const parts = (s) => { const p = String(s).split('-').map(Number); return { y: p[0], m: p[1], d: p[2] }; };
const dm = (s) => { const p = parts(s); return `${p.d}/${p.m}`; };
const dayNum = (s) => { const p = parts(s); return Date.UTC(p.y, p.m - 1, p.d) / 86400000; };
const todayNum = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000; };
const fmtMin = (m) => {
  if (!m) return '0 ד׳';
  if (m >= 60) { const h = Math.floor(m / 60), r = m % 60; return `${h} ש׳${r ? ` ${r} ד׳` : ''}`; }
  return `${m} ד׳`;
};
const svgPath = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${esc(d)}"/></svg>`;
const stamp = (state) => {
  const s = ICONS[state] ? state : 'onsite';
  return `<span class="stamp st-${s}">${svgPath(ICONS[s])}${esc(DATA.trip.status_labels[s] || s)}</span>`;
};
const extBtn = (href, label, cls = '') => {
  const u = safeUrl(href);
  return u ? `<a class="btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>` : '';
};
const navBtns = (g, w) => extBtn(g, 'Google Maps', 'btn-solid') + extBtn(w, 'Waze');
const linkLabel = (state) => (state === 'todo' ? 'להזמנה ←' : 'לאתר ←');
const dayHref = (date) => `#/day/${date}`;

// Mixed Hebrew + Latin text: isolate each Latin run (2+ letters) in <bdi> so commas and numbers
// next to it keep their Hebrew order (spec 1.5). Runs on text nodes after each render.
const HEB = /[\u0590-\u05FF]/;
const EXPR = String.raw`\d[\d,.]*(?:[x×]\d[\d,.]*)?(?:\s*[+=]\s*\d[\d,.]*(?:[x×]\d[\d,.]*)?)+(?:\s+[A-Z]{2,4}\b)?`;
const LAT = String.raw`[A-Za-zÀ-ɏ](?:[A-Za-zÀ-ɏ]|&(?=[A-Za-z]))[A-Za-zÀ-ɏ]*(?:[A-Za-zÀ-ɏ0-9'&]|[.\-](?=[A-Za-zÀ-ɏ0-9])|\s(?=[A-Za-zÀ-ɏ0-9]))*`;
const LATIN_RUN = new RegExp(`${EXPR}|${LAT}`, 'g');
function isolateLatin(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (HEB.test(n.nodeValue) && /[A-Za-z][A-Za-z&]|\d\s*[+=x×]\s*\d/.test(n.nodeValue) && !n.parentElement.closest('bdi,svg,[dir="ltr"]')
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const text = node.nodeValue, frag = document.createDocumentFragment();
    let last = 0;
    text.replace(LATIN_RUN, (m, off) => {
      if (off > last) frag.append(text.slice(last, off));
      const b = document.createElement('bdi'); b.textContent = m; frag.append(b);
      last = off + m.length; return m;
    });
    if (last < text.length) frag.append(text.slice(last));
    node.replaceWith(frag);
  });
}

function allItems() {
  const items = [];
  DATA.days.forEach((d) => (d.book || []).forEach((bk, i) => items.push({ d, bk, i })));
  return items;
}

// legs: drop exact duplicates, order as a chain (spec 3, known data quirks 1-2)
function orderedLegs(day) {
  const seen = new Set(), uniq = [];
  (day.legs || []).forEach((l) => { const k = `${l.frm}|${l.to}`; if (!seen.has(k)) { seen.add(k); uniq.push(l); } });
  const used = new Set(), out = [];
  const tos = new Set(uniq.map((l) => l.to));
  let cur = uniq.find((l) => !tos.has(l.frm)) || uniq[0];
  while (cur && !used.has(cur)) {
    out.push(cur); used.add(cur);
    cur = uniq.find((l) => !used.has(l) && l.frm === cur.to);
  }
  uniq.forEach((l) => { if (!used.has(l)) out.push(l); });
  return out;
}

function checkData() {
  DATA.days.forEach((d) => {
    const legs = orderedLegs(d).filter((l) => !l.optional);
    const sum = legs.reduce((a, l) => a + (Number(l.km) || 0), 0);
    if (legs.length && Math.round(sum) !== Math.round(Number(d.km))) {
      console.warn(`trip-data: ${d.date} km=${d.km}, but legs (deduplicated) sum to ${Math.round(sum)} km`);
    }
    if ((d.legs || []).length !== orderedLegs(d).length) console.warn(`trip-data: ${d.date} has duplicate legs`);
  });
}

// ---------- theme ----------
const THEME_KEY = 'trip-theme';
function applyTheme(t) {
  app.dataset.theme = ['light', 'dark'].includes(t) ? t : 'auto';
  try { localStorage.setItem(THEME_KEY, app.dataset.theme); } catch (e) { /* storage blocked */ }
}
try { applyTheme(localStorage.getItem(THEME_KEY) || 'auto'); } catch (e) { applyTheme('auto'); }

// ---------- home ----------
function stopsList() {
  const stops = [];
  DATA.days.forEach((d) => {
    if (!d.sleep) return;
    const last = stops[stops.length - 1];
    if (last && last.name === d.sleep) last.dates.push(d.date); else stops.push({ name: d.sleep, dates: [d.date], ll: coordOf(d.sleep_g, 'destination') });
  });
  return stops.map((s, i) => {
    const a = parts(s.dates[0]), b = parts(s.dates[s.dates.length - 1]);
    const text = s.dates.length > 1 ? `${a.d}–${b.d}/${b.m}` : `${a.d}/${a.m}`;
    return { ...s, n: i + 1, text };
  });
}

function nightsState() {
  const days = DATA.days;
  return days.filter((d) => d.sleep).map((d) => {
    const idx = days.indexOf(d);
    const token = d.sleep.split(/[\s,]/)[0].toLowerCase();
    const cands = [d];
    if (idx > 0 && days[idx - 1].sleep === d.sleep) cands.push(days[idx - 1]);
    const ok = cands.some((c) => (c.book || []).some((bk) => OK_STATES.includes(bk.state) && String(bk.what).toLowerCase().includes(token)));
    return { d, ok };
  });
}

function countdown() {
  const days = DATA.days, first = days[0].date;
  const left = dayNum(first) - todayNum();
  if (left > 1) return [String(left), `ימים עד היציאה, ${days[0].dow} ${dm(first)}`];
  if (left === 1) return ['1', `יום אחד עד היציאה, ${days[0].dow} ${dm(first)}`];
  if (left === 0) return ['היום', 'יוצאים לדרך'];
  const k = -left + 1;
  if (k <= days.length) return [String(k), `מתוך ${days.length}, הטיול בעיצומו`];
  return ['✓', 'הטיול הסתיים'];
}

function inText(due) {
  const n = dayNum(due) - todayNum();
  if (n < 0) return 'המועד עבר';
  if (n === 0) return 'היום';
  if (n === 1) return 'מחר';
  if (n <= 60) return `בעוד ${n} ימים`;
  return `בעוד כ-${Math.round(n / 30)} חודשים`;
}

function renderHome() {
  const t = DATA.trip, days = DATA.days;
  const [a, b] = String(t.dates).split('..').map(parts);
  const datesText = a.m === b.m ? `${a.d}–${b.d} ב${HE_MONTHS[a.m]} ${a.y}` : `${a.d} ב${HE_MONTHS[a.m]} – ${b.d} ב${HE_MONTHS[b.m]} ${b.y}`;
  const [cNum, cLabel] = countdown();
  const stops = stopsList();
  const nights = nightsState();
  const nOk = nights.filter((x) => x.ok).length;
  const nightsText = `${nOk} מתוך ${nights.length} לילות שמורים`;
  const items = allItems();

  const geo = mapGeometry(stops);
  const dots = stops.map((s, i) => `<a class="dot" href="${dayHref(s.dates[0])}" style="left:${(geo.pos[i][0] / MAP_W * 100).toFixed(2)}%;top:${(geo.pos[i][1] / MAP_H * 100).toFixed(2)}%" aria-label="לילה ${s.n}: ${esc(s.name)}, ${esc(s.text)}">${s.n}</a>`).join('');

  const counts = ORDER.map((s) => {
    const n = items.filter((x) => x.bk.state === s).length;
    return `<a class="c-${s}" href="#/bookings?f=${s}" aria-label="${esc(t.status_labels[s])}: ${n} פריטים">${stamp(s)}<b>${n}</b></a>`;
  }).join('');

  const withDue = items.filter((x) => x.bk.due).map((x, i) => ({ ...x, k: i }));
  withDue.sort((p, q) => (dayNum(p.bk.due) - dayNum(q.bk.due)) || (p.k - q.k));
  const todo = withDue.map(({ d, bk }) => {
    const p = parts(bk.due);
    return `<li class="row card-${esc(bk.state)}">
      <div class="when-col"><b><bdi>${p.d}/${p.m}</bdi></b><small><bdi>${p.y}</bdi></small></div>
      <div class="body-col">
        <div class="what">${esc(bk.what)}</div>
        ${bk.when ? `<div class="muted">${esc(bk.when)}</div>` : ''}
        <div class="chips">${stamp(bk.state)}<span class="in">${esc(inText(bk.due))}</span></div>
        <div class="btns">${extBtn(bk.link, linkLabel(bk.state), `btn-${bk.state}`)}<a class="btn" href="${dayHref(d.date)}">יום ${esc(d.dow)} <bdi>${dm(d.date)}</bdi></a></div>
      </div></li>`;
  }).join('');

  const pays = items.filter((x) => x.bk.state === 'partial' || (x.bk.state === 'reserved' && x.bk.due && String(x.bk.when || '').includes('לשלם')));
  pays.sort((p, q) => (p.bk.due ? dayNum(p.bk.due) : 1e9) - (q.bk.due ? dayNum(q.bk.due) : 1e9));
  const payHtml = pays.map(({ bk }) => `<li class="row" style="flex-direction:column;gap:8px;align-items:flex-start">
      <div class="chips">${stamp(bk.state)}<span class="what">${esc(bk.what)}</span></div>
      ${bk.when ? `<div class="pay-when">${esc(bk.when)}</div>` : ''}
      ${bk.detail ? `<div class="muted">${esc(bk.detail)}</div>` : ''}
      ${extBtn(bk.link, 'לאתר ←')}
    </li>`).join('');

  const noDrive = days.filter((d) => d.sleep && d.km === 0).length;
  const sleepDays = days.filter((d) => d.sleep);
  const theme = app.dataset.theme;
  const themeBtn = (v, l) => `<button type="button" class="btn" data-theme-set="${v}" aria-pressed="${theme === v}">${l}</button>`;

  view.innerHTML = `
  <div class="studrow"></div>
  <header class="hero">
    <div class="eyebrow">יומן מסע · חוף הים הצפוני</div>
    <h1>${esc(t.title)}</h1>
    <div class="hero-meta"><span>${esc(datesText)}</span><span>${days.length} ימים</span></div>
    <div class="hero-fam">${esc(t.family)}<br>${esc(t.camper)}</div>
    <div class="count brick" role="status"><b>${esc(cNum)}</b><span>${esc(cLabel)}</span></div>
  </header>

  <section class="sec" aria-labelledby="h-route">
    <h2 id="h-route">המסלול</h2>
    <p class="sub">נקודות הלינה לפי המיקום האמיתי שלהן. המספרים הם סדר הלילות.</p>
    <div class="map">
      <svg viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="מפה של המסלול: מהמבורג צפונה לדנמרק, מערבה לחוף, וחזרה דרך חוף הים הצפוני להמבורג">
        ${MAP_STATIC}
        <path d="${geo.routeD}" style="fill:none;stroke:var(--route);stroke-width:2.6;stroke-dasharray:7 6;stroke-linecap:round;stroke-linejoin:round"/>
        <path d="${geo.leadersD}" style="fill:var(--route);stroke:var(--route);stroke-width:1.4"/>
        ${MAP_HAMBURG}
        <g class="camper">
          <rect x="-10" y="-8" width="20" height="12" rx="3" style="fill:#fff;stroke:var(--coast);stroke-width:1.6"/>
          <rect x="2" y="-5.5" width="5" height="4.5" rx="1" style="fill:var(--coast)"/>
          <circle cx="-5" cy="5" r="2.4" style="fill:var(--coast)"/>
          <circle cx="5" cy="5" r="2.4" style="fill:var(--coast)"/>
        </g>
      </svg>
      ${dots}
    </div>
    <ol class="list stops" style="margin-top:14px">
      ${stops.map((s) => `<li><a href="${dayHref(s.dates[0])}"><span class="badge" aria-hidden="true">${s.n}</span><span class="nm"><bdi>${esc(s.name)}</bdi></span><span class="dd"><bdi>${esc(s.text)}</bdi></span></a></li>`).join('')}
    </ol>
  </section>

  <section class="sec" aria-labelledby="h-status">
    <h2 id="h-status">מצב ההזמנות</h2>
    <div class="box" style="margin-top:12px">
      <div style="font-size:18px;font-weight:700">${esc(nightsText)}</div>
      <div class="nights" role="img" aria-label="${esc(nightsText)}">${nights.map((x) => `<i class="${x.ok ? '' : 'no'}" title="${esc(`${dm(x.d.date)} · ${x.d.sleep}`)}"></i>`).join('')}</div>
      <div class="ends"><bdi>${sleepDays.length ? dm(sleepDays[0].date) : ''}</bdi><bdi>${sleepDays.length ? dm(sleepDays[sleepDays.length - 1].date) : ''}</bdi></div>
      <div class="counts">${counts}</div>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-todo">
    <h2 id="h-todo">מה עוד צריך לעשות</h2>
    <p class="sub">לפי תאריך. ${withDue.length} פריטים.</p>
    <ul class="list">${todo}</ul>
  </section>

  <section class="sec" aria-labelledby="h-pay">
    <h2 id="h-pay">תשלומים שנשארו</h2>
    <p class="sub">סכום, למי ועד מתי.</p>
    <ul class="list">${payHtml}</ul>
  </section>

  <section class="sec end" aria-label="מספרים">
    <div class="stats">
      <div class="stat brick stat-a"><b><bdi>${Number(t.total_km).toLocaleString('en-US')}</bdi></b><span>ק״מ בסך הכול</span></div>
      <div class="stat brick stat-b"><b><bdi>כ-${Math.round(t.total_drive_min / 60)}</bdi></b><span>שעות נהיגה</span></div>
      <div class="stat brick stat-c"><b>${noDrive}</b><span>ימים בלי נהיגה</span></div>
    </div>
    <div class="theme-row" role="group" aria-label="תצוגה">תצוגה: ${themeBtn('auto', 'אוטומטי')}${themeBtn('light', 'בהיר')}${themeBtn('dark', 'כהה')}</div>
  </section>`;

  const camper = view.querySelector('.camper');
  if (camper && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const m = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
    m.setAttribute('dur', '40s'); m.setAttribute('repeatCount', 'indefinite'); m.setAttribute('path', geo.routeD);
    camper.appendChild(m);
  } else if (camper) {
    camper.setAttribute('transform', `translate(${fx(HAMB)})`);
  }
  view.querySelectorAll('[data-theme-set]').forEach((btn) => btn.addEventListener('click', () => {
    applyTheme(btn.dataset.themeSet);
    view.querySelectorAll('[data-theme-set]').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
  }));
  document.title = `יומן מסע: ${t.title}`;
}

// ---------- day ----------
function ticket(bk) {
  return `<div class="ticket ticket-${esc(bk.state)}">
    <div class="tbody">
      <div class="what">${esc(bk.what)}</div>
      ${bk.detail ? `<div class="muted">${esc(bk.detail)}</div>` : ''}
      ${bk.when ? `<div class="whenline">מתי: ${esc(bk.when)}</div>` : ''}
      ${extBtn(bk.link, linkLabel(bk.state), `btn-${bk.state}`)}
    </div>
    <div class="stub">${stamp(bk.state)}</div>
  </div>`;
}

function renderDay(date) {
  const days = DATA.days;
  const idx = Math.max(0, days.findIndex((d) => d.date === date));
  const day = days[idx];
  const legs = orderedLegs(day);
  const strip = days.map((d) => `<a class="dchip ${d.date === day.date ? 'dchip-on' : ''}" href="${dayHref(d.date)}" ${d.date === day.date ? 'aria-current="page"' : ''} aria-label="יום ${esc(d.dow)} ${dm(d.date)}"><bdi>${dm(d.date)}</bdi><small>${esc(d.dow)}</small></a>`).join('');
  const drives = (day.km || 0) > 0
    ? `<span class="chip"><bdi>${esc(day.km)}</bdi> ק״מ</span><span class="chip">נהיגה ${esc(fmtMin(day.drive))}</span><span class="chip">הקטע הארוך: ${esc(fmtMin(day.longest))}</span>`
    : '<span class="chip">בלי נהיגה עם הקרוואן</span>';
  const prev = days[idx - 1], next = days[idx + 1];

  const legsHtml = legs.map((l, i) => `<div class="box">
      <div class="leg-top"><span class="legn" aria-hidden="true">${i + 1}</span>
        <div class="legft"><span>מ-<bdi>${esc(l.frm)}</bdi></span>
          <span>${svgPath('M20 12H5M11 6l-6 6 6 6')}<span>אל <bdi>${esc(l.to)}</bdi></span></span></div></div>
      <div class="chips"><span class="chip"><bdi>${esc(l.km)}</bdi> ק״מ</span><span class="chip">${esc(fmtMin(l.mins))}</span>
        ${l.over ? '<span class="tag">לעצור להפסקה</span>' : ''}${l.optional ? '<span class="chip">אופציונלי</span>' : ''}</div>
      <div class="btns">${navBtns(l.g, l.w)}</div>
    </div>`).join('');
  const extraHtml = (day.extra || []).map((x) => `<div class="box"><div class="what">${esc(x.name)}</div><div class="btns">${navBtns(x.g, x.w)}</div></div>`).join('');

  const destsHtml = (day.dests || []).map((ds) => `<div class="dest">
      <h3 style="font-size:20px;line-height:1.3">${esc(ds.name_he)}</h3>
      ${ds.intro_he ? `<p>${esc(ds.intro_he)}</p>` : ''}
      <div class="list">${(ds.activities || []).map((a) => {
        const ty = TYPE_ICONS[a.type] ? a.type : 'other';
        return `<article class="box act">
          <div class="chips"><span class="chip">${svgPath(TYPE_ICONS[ty])}${esc(TYPE_LABELS[ty])}</span>${a.duration ? `<span class="chip">${svgPath('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2')}${esc(a.duration)}</span>` : ''}</div>
          <div><h3>${esc(a.name_he)}</h3>${a.name_local ? `<div class="loc" dir="ltr">${esc(a.name_local)}</div>` : ''}</div>
          ${a.why_kids_he ? `<p>${esc(a.why_kids_he)}</p>` : ''}
          ${a.price ? `<div class="price"><div><b>מחיר</b>${a.price_status !== 'verified' ? '<span class="tag">הערכה</span>' : ''}</div><span>${esc(a.price)}</span></div>` : ''}
          ${a.season_hours ? `<div class="hours"><b>שעות: </b>${esc(a.season_hours)}</div>` : ''}
          <div class="btns">${extBtn(a.link, 'לאתר ←')}${navBtns(a.g, a.w)}</div>
        </article>`;
      }).join('')}</div></div>`).join('');

  view.innerHTML = `
  <nav class="daystrip" aria-label="ימי הטיול">${strip}</nav>
  <div class="studrow" style="margin-top:8px"></div>
  <header class="hero dayhero">
    <a class="home-link" href="#/">${svgPath('M9 6l6 6-6 6')}בית</a>
    <div class="dayhead">
      <div class="datebrick brick"><b><bdi>${dm(day.date)}</bdi></b><div class="dw">יום ${esc(day.dow)}</div>
        <div><span class="chip"><bdi>${esc(day.region)}</bdi> ${esc(REGIONS[day.region] || '')}</span></div></div>
      <h1>${esc(day.title)}</h1>
    </div>
    <div class="chips">${drives}</div>
  </header>

  ${(day.book || []).length ? `<section class="sec" aria-labelledby="h-book"><h2 id="h-book">הזמנות ותשלומים</h2>
    <div class="list" style="margin-top:12px;gap:12px">${day.book.map(ticket).join('')}</div></section>` : ''}

  ${(day.notes || []).length ? `<section class="sec" aria-labelledby="h-notes"><h2 id="h-notes">הערות היום</h2>
    <ul class="notes">${day.notes.map((n) => `<li><span class="mk" aria-hidden="true"></span><span style="flex:1">${esc(n)}</span></li>`).join('')}</ul></section>` : ''}

  ${legs.length || extraHtml ? `<section class="sec" aria-labelledby="h-legs"><h2 id="h-legs">נסיעות</h2>
    ${legs.length ? `<div class="list" style="margin-top:12px;gap:12px">${legsHtml}</div>` : ''}
    ${extraHtml ? `<h3 class="h3">עוד נקודות ניווט</h3><div class="list">${extraHtml}</div>` : ''}</section>` : ''}

  ${destsHtml ? `<section class="sec" aria-labelledby="h-acts"><h2 id="h-acts">מה עושים</h2>${destsHtml}</section>` : ''}

  ${day.sleep ? `<section class="sec" aria-labelledby="h-sleep"><h2 id="h-sleep">ישנים ב</h2>
    <div class="sleepbox"><div class="nm"><bdi>${esc(day.sleep)}</bdi></div>
      <div class="btns">${extBtn(day.sleep_link, 'לאתר ←')}${navBtns(day.sleep_g, day.sleep_w)}</div></div></section>` : ''}

  <nav class="sec end daynav" aria-label="מעבר בין ימים">
    ${prev ? `<a class="btn" href="${dayHref(prev.date)}">→ יום ${esc(prev.dow)} <bdi>${dm(prev.date)}</bdi></a>` : '<span></span>'}
    ${next ? `<a class="btn" href="${dayHref(next.date)}">יום ${esc(next.dow)} <bdi>${dm(next.date)}</bdi> ←</a>` : '<span></span>'}
  </nav>`;

  const on = view.querySelector('.dchip-on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  document.title = `יום ${dm(day.date)}: ${day.title}`;
}

// swipe between days (RTL: swipe left = next day)
let touch = null;
view.addEventListener('touchstart', (e) => {
  if (!location.hash.startsWith('#/day/') || e.touches.length !== 1 || e.target.closest('.daystrip')) { touch = null; return; }
  touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
view.addEventListener('touchend', (e) => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
  touch = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const days = DATA.days, cur = location.hash.slice(6);
  const i = days.findIndex((d) => d.date === cur);
  const target = days[i + (dx < 0 ? 1 : -1)];
  if (target) location.hash = dayHref(target.date);
}, { passive: true });

// ---------- bookings ----------
function renderBookings(filter) {
  const items = allItems();
  const n = (s) => (s === 'all' ? items.length : items.filter((x) => x.bk.state === s).length);
  const valid = ['all', ...ORDER];
  let f = valid.includes(filter) ? filter : (n('todo') ? 'todo' : 'all');
  const tabs = [['all', 'הכול'], ...ORDER.map((s) => [s, DATA.trip.status_labels[s]])];
  const groups = DATA.days.map((d) => ({ d, list: (d.book || []).filter((bk) => f === 'all' || bk.state === f) })).filter((g) => g.list.length);

  view.innerHTML = `
  <div class="studrow" style="margin-top:8px"></div>
  <header class="hero" style="padding-bottom:20px"><h1>הזמנות</h1><div class="hero-fam">כל ההזמנות של הטיול, לפי יום.</div></header>
  <div class="filters" role="tablist" aria-label="סינון לפי סטטוס">
    ${tabs.map(([k, l]) => `<button type="button" role="tab" class="f-${k}" aria-selected="${k === f}" aria-controls="bk-list" data-f="${k}">${esc(l)} <span class="n">${n(k)}</span></button>`).join('')}
  </div>
  <section class="sec end" id="bk-list" role="tabpanel" aria-label="הזמנות מסוננות" style="padding-top:4px">
    ${groups.length ? groups.map((g) => `
      <a class="dayhdr" href="${dayHref(g.d.date)}"><span class="datebrick-s"><bdi>${dm(g.d.date)}</bdi></span><span class="t">יום ${esc(g.d.dow)} · ${esc(g.d.title)}</span></a>
      <div class="list" style="gap:12px">${g.list.map(ticket).join('')}</div>`).join('') : '<p class="empty">אין פריטים בסטטוס הזה.</p>'}
  </section>`;

  view.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    location.hash = `#/bookings?f=${b.dataset.f}`;
  }));
  document.title = 'הזמנות: יומן מסע';
}

// ---------- router ----------
function defaultDay() {
  const t = todayNum();
  const hit = DATA.days.find((d) => dayNum(d.date) === t);
  return (hit || DATA.days[0]).date;
}

let lastRoute = '';
function route() {
  if (!DATA) return;
  const h = location.hash || '#/';
  let tab = 'home';
  const [path, query] = h.slice(1).split('?');
  if (path.startsWith('/day')) {
    tab = 'day';
    const date = path.split('/')[2];
    if (!date || !DATA.days.some((d) => d.date === date)) { location.replace(dayHref(defaultDay())); return; }
    renderDay(date);
  } else if (path.startsWith('/bookings')) {
    tab = 'bookings';
    renderBookings(new URLSearchParams(query || '').get('f'));
  } else {
    renderHome();
  }
  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  isolateLatin(view);
  const base = `${tab}:${path}`;
  if (base !== lastRoute) { window.scrollTo(0, 0); lastRoute = base; }
}

window.addEventListener('hashchange', route);

fetch('trip-data.json', { cache: 'no-cache' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((d) => { DATA = d; checkData(); route(); })
  .catch((err) => {
    console.error('trip-data.json', err);
    view.innerHTML = '<p class="loading">לא הצלחתי לטעון את trip-data.json. אם פתחת את הקובץ ישירות מהדיסק, צריך להריץ שרת קטן: python3 -m http.server</p>';
  });
