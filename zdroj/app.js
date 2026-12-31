/* ================= APLIKACE ================= */
const CISLO_VERZE = 101;
const VERZE = '10.1';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IK = {
  dnes:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', zahony:'<path d="M3 5h7v6H3zM14 5h7v6h-7zM3 15h7v5H3zM14 15h7v5h-7z"/>',
  rok:'<path d="M4 6h9M8 12h12M4 18h7"/>', plodiny:'<path d="M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7ZM12 14c0-4 3-6 8-6 0 4-3 6-8 6Z"/>', denik:'<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM9 8h6M9 12h6"/>',
  nast:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', zaliv:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/>', hnoj:'<path d="M5 9h14l-1.5 11h-11zM8 9a4 4 0 0 1 8 0"/>',
  skliz:'<path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6"/>', vysev:'<path d="M4 20h16M12 20v-7M12 13c0-4-3-5-6-5 0 4 2 5 6 5ZM12 11c0-3 2-5 6-5 0 4-2 5-6 5Z"/>', pece:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5 20 18M8.5 15.5 20 6"/>',
  mraz:'<path d="M12 2v20M4 7l16 10M20 7 4 17M9 4l3 2 3-2M9 20l3-2 3 2"/>', nemoc:'<path d="M12 3 2 20h20zM12 10v4M12 17v.1"/>', uklid:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', ok:'<path d="m5 13 4 4L19 7"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  pozn:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>', foto:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>', dest:'<path d="M7 14a4 4 0 0 1 .5-8A5 5 0 0 1 17 7a3.5 3.5 0 0 1 0 7M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>' };
Object.assign(IK, { pre: IK.vysev, vysadba: IK.vysev, vlastni: IK.pozn, uhyn: IK.x });
const ik = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IK[n] || IK.pozn) + '</svg>';
const LOGO = '<svg viewBox="14 8 92 108" aria-hidden="true"><path d="M60 10c-9.5 0-19 14-27.5 30.5C28 48.5 24 56.5 21.5 61.5c16 7.5 61 7.5 77 0-2.5-5-6.5-13-11-21C79 24 69.5 10 60 10Z" fill="#d8402b"/><path d="M21.5 61.5c16 7.5 61 7.5 77 0l3 7.5c-17 8.2-66 8.2-83 0Z" fill="#9c2c1e"/><ellipse cx="60" cy="79" rx="21" ry="15" fill="#efd6bb"/><circle cx="50.5" cy="76" r="2.6" fill="#3f322a"/><circle cx="69.5" cy="76" r="2.6" fill="#3f322a"/><path d="M33 80c-2.5 18 3 33 27 33s29.5-15 27-33c-12 7-42 7-54 0Z" fill="#f7f5ee"/><circle cx="60" cy="85.5" r="8.6" fill="#e7a989"/></svg>';
const txt = (b) => { const n = parseInt(b.slice(1), 16), f = (x) => { x /= 255; return x <= .03928 ? x/12.92 : ((x+.055)/1.055)**2.4; }; const L = .2126*f(n>>16) + .7152*f(n>>8&255) + .0722*f(n&255); return L > .2 ? '#14231a' : '#fff'; };
const barva = (c) => `--b:${c.b};--t:${txt(c.b)}`;
const zn = (c) => `<span class="zn1" style="background:${c.b};color:${txt(c.b)}">${esc(c.n.slice(0, c.n.startsWith('Ch') ? 2 : 1))}</span>`;

/* ---------- stav a ukládání ---------- */
const KLIC = 'trpaslik10';
const prazdny = () => ({ v:10, upd:0, misto:null, vyska:0, mista:[], vys:[], log:[], ukoly:[], hotovo:{}, mam:{}, pocasi:null, tema:'', radit:1 });
let S = prazdny(), tab = 'dnes', DB = null, uloz_t = 0, zpet = null;
function nacti() { try { const j = JSON.parse(localStorage.getItem(KLIC)); if (j && j.v === 10) { S = Object.assign(prazdny(), j); return true; } } catch (e) {} return false; }
function uloz() {
  S.upd = Date.now();
  try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) { toast('Úložiště telefonu je plné. Ulož si zálohu v Nastavení.'); }
  clearTimeout(uloz_t); uloz_t = setTimeout(() => { ulozVen(); pripominky(); }, 1200);
}
/* Na claude.ai navíc soukromá kopie u účtu: přežije vymazání prohlížeče i jiné zařízení. */
let pise = false, znovu = false; const psano = {};
async function ulozVen() {
  if (!DB || S.demo || (!S.mista.length && !S.sync)) return; if (pise) { znovu = true; return; } pise = true;
  try {
    S.sync = 1; const { log, pocasi, ...zb } = S, mm = {}, upd = S.upd;
    log.forEach(l => (mm[l.d.slice(0,7)] = mm[l.d.slice(0,7)] || []).push(l)); /* dokument smí mít nejvýš 256 KiB, proto po měsících */
    for (const k of Object.keys(mm)) { const j = JSON.stringify(mm[k]); if (psano[k] !== j) { await DB.doc('denik-' + k).set({ j }); psano[k] = j; } }
    await DB.doc('zahrada').set({ upd, mesice: Object.keys(mm), j: JSON.stringify(zb) }); DBchyba = 0;
  } catch (e) { DBchyba = 1; }
  pise = false; if (znovu) { znovu = false; ulozVen(); }
}
let DBchyba = 0, pokus = 0;
async function pripojVen() {
  if (!window.claude || !claude.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const kol = db.collection('data/users/' + id), z = await kol.doc('zahrada').get();
    if (z.metadata && z.metadata.fromCache) { if (pokus++ < 6) setTimeout(pripojVen, 5000); return; } /* neověřené, nesmí se podle toho nic přepsat */
    if (z.exists) { const h = z.data(), n = Object.assign(prazdny(), JSON.parse(h.j)); if ((!S.sync && (n.mista.length || !S.mista.length)) || (S.sync && h.upd > S.upd)) {
      n.log = [];
      const d = await Promise.all((h.mesice || []).map(m => kol.doc('denik-' + m).get()));
      d.forEach((q, i) => { if (q.exists) { psano[h.mesice[i]] = q.data().j; n.log.push(...JSON.parse(q.data().j)); } });
      if (!S.demo && S.mista.length) try { localStorage.setItem(KLIC + '-mistni', JSON.stringify(S)); } catch (e) {}
      n.pocasi = S.pocasi; n.sync = 1; S = n; try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) {} if (!$('dlg').open) kresli();
    } }
    DB = kol; if (!S.demo && (!z.exists || z.data().upd < S.upd)) ulozVen();
  } catch (e) { DBchyba = 1; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && DB && !pise && !$('dlg').open) pripojVen(); });
function zmena(fn, zprava) {
  const pred = JSON.stringify(S); fn(); uloz(); kresli();
  if (zprava) toast(zprava, () => { S = JSON.parse(pred); uloz(); kresli(); });
}
let tT = 0;
function toast(t, vrat) {
  const e = $('toast'); e.hidden = false; e.innerHTML = '<span></span>' + (vrat ? '<button type="button">Vrátit</button>' : ''); e.firstChild.textContent = t;
  if (vrat) e.lastChild.onclick = () => { e.hidden = true; vrat(); };
  if ($('dlg').open) $('dlg').appendChild(e); else document.body.appendChild(e);
  clearTimeout(tT); tT = setTimeout(() => { e.hidden = true; }, vrat ? 6000 : 3500);
}
const pisLog = (o) => S.log.push(Object.assign({ id: uid(), d: dnesISO(), m: [] }, o));

/* fotky mimo hlavní uložení, ať se nezaplní */
const fdb = () => new Promise((ok, ko) => { const r = indexedDB.open('trpaslik-foto', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const fotoOp = async (rez, fn) => { const d = await fdb(); return new Promise((ok, ko) => { const q = fn(d.transaction('f', rez).objectStore('f')); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); }); };
const fotoUloz = (k, data) => fotoOp('readwrite', s => s.put(data, k));
const fotoNacti = (k) => fotoOp('readonly', s => s.get(k)).catch(() => null);
function zmensi(file) { return new Promise((ok, ko) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const m = Math.min(1, 1100 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * m; c.height = i.height * m; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; i.onerror = ko; i.src = u; }); }
function doplnFotky(k) { k.querySelectorAll('img[data-f]').forEach(async i => { const d = await fotoNacti(i.dataset.f); if (d && /^data:image\//.test(d)) i.src = d; else i.remove(); }); }

/* ---------- síť ---------- */
async function httpGet(url, accept) {
  if (window.KozaNative && KozaNative.get) { const r = KozaNative.get(url, accept || ''); if (!r || r.indexOf('KOZA_ERR:') === 0) throw new Error(r ? r.slice(9) : 'prázdná odpověď'); return r; }
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text();
}
let pocStav = '';
async function nactiPocasi(sil) {
  if (!S.misto || (!sil && S.pocasi && Date.now() - S.pocasi.kdy < 3 * 36e5)) return;
  try {
    const j = JSON.parse(await httpGet('https://api.open-meteo.com/v1/forecast?latitude=' + S.misto.lat + '&longitude=' + S.misto.lon + '&timezone=auto&past_days=14&forecast_days=10&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration&hourly=soil_temperature_6cm,relative_humidity_2m', 'application/json'));
    S.pocasi = { kdy: Date.now(), dny: zpracujPredpoved(j) }; pocStav = 'ok'; uloz(); if (!$('dlg').open) kresli();
  } catch (e) { pocStav = 'chyba'; }
}
async function najdiObec(q) {
  const j = JSON.parse(await httpGet('https://geocoding-api.open-meteo.com/v1/search?count=5&language=cs&format=json&name=' + encodeURIComponent(q), 'application/json'));
  return j.results || [];
}

/* ---------- ukázka ---------- */
function ukazka() {
  S = prazdny(); S.demo = 1; const D = dnesISO(), y = +D.slice(0,4), L = mes(D) >= 11 ? y : y - 1, Z = (mes(D) > 10 || (mes(D) === 10 && +D.slice(8) > 15)) ? y : y - 1;
  S.mista.push({ id:'z1', nazev:'Záhon 1', typ:'bed', m2:19 }, { id:'z2', nazev:'Záhon 2', typ:'bed', m2:8 });
  for (let i = 1; i <= 22; i++) S.mista.push({ id:'t'+i, nazev:'Truhlík '+i, typ:'trough', m2:.2 });
  for (let i = 1; i <= 5; i++) S.mista.push({ id:'k'+i, nazev:'Květináč '+i, typ:'pot', m2:.16 });
  const M = (id) => S.mista.find(m => m.id === id), dej = (id, c, od, m2) => { const v = novaVys(S, M(id), P[c], od, null, m2); v.st = v.do && v.do < D ? 'konec' : 'roste'; v.preOk = 1; S.vys.push(v); };
  dej('z1','cesnek', Z + '-10-15', 4); dej('z2','jahody', (L-1) + '-08-25', 3); dej('z2','polnicek', Z + '-09-01', 1.5); ['t21','t22'].forEach(t => dej(t, 'polnicek', Z + '-09-05'));
  M('z1').hist = [{ rok: L, c:'rajce' }, { rok: L-1, c:'mrkev' }]; M('z2').hist = [{ rok: L, c:'cuketa' }];
  [['06-12','jahody',2.4,'kg','z2'],['06-20','jahody',3.1,'kg','z2'],['07-14','cesnek',62,'ks','z1'],['07-28','cuketa',7,'ks','z2'],['08-09','rajce',4.2,'kg','z1'],['08-21','rajce',6.8,'kg','z1'],['09-03','rajce',5.1,'kg','z1'],['09-18','cuketa',4,'ks','z2'],['10-02','mrkev',3.6,'kg','z1']].forEach(([d,c,k,j,m]) => S.log.push({ id: uid(), d: L + '-' + d, typ:'skliz', c, kolik:k, j, m:[m] }));
  S.log.push({ id: uid(), d: L + '-08-23', typ:'pozn', t:'Rajčata u zdi zrála o týden dřív než ta uprostřed.', m:['z1'] });
  S.vys.push(...navrh(S, ['rajce','paprika','salat','redkvicka','mrkev','fazole','cuketa','kedluben','bazalka','spenat','repa','hrasek'], D));
}

/* ---------- převod z Trpaslíka 9 ---------- */
function prevedStare(stare) {
  const N = prazdny(), D = dnesISO(); let bezPlodiny = 0; const fot = [];
  Object.values(stare.items || {}).forEach(it => {
    if (!it || !['bed','raised','trough','pot','sklenik','pareniste'].includes(it.typ)) return;
    const m = { id: 'm' + String(it.id || uid()).replace(/\W/g,''), nazev: String(it.nazev || 'Místo'), typ: it.typ === 'pareniste' ? 'raised' : it.typ, kryt: it.typ === 'pareniste' ? 1 : 0,
      m2: Math.max(.05, Math.round((it.rozmer ? it.rozmer.w * it.rozmer.h : (it.cells || []).length || 1) * 100) / 100), hist: (it.historie || []).filter(h => P[h.cropId]).map(h => ({ rok: +h.rok, c: h.cropId })) };
    N.mista.push(m); const log = (d, o) => { if (/^\d{4}-\d\d-\d\d/.test(d || '')) N.log.push(Object.assign({ id: uid(), d: d.slice(0,10), m:[m.id] }, o)); };
    (it.zalivka || []).forEach(d => log(typeof d === 'string' ? d : d.datum, { typ:'zaliv' }));
    (it.hnojeni || []).forEach(h => log(h.datum, { typ:'hnoj', t: h.co || '' }));
    (it.sklizen || []).forEach(h => log(h.datum, { typ:'skliz', c: h.cropId || it.cropId, kolik: +h.mnozstvi || 0, j: h.jednotka || 'kg' }));
    (it.poznamky || []).forEach(p => log(p.datum, { typ:'pozn', t: String(p.text || '') }));
    (it.fotky || []).forEach(f => { if (f && /^data:image\//.test(f.data || '')) { const k = uid(); fot.push([k, f.data]); log(f.datum || D, { typ:'foto', f: k }); } });
    const c = P[it.cropId]; if (it.cropId && !c) bezPlodiny++; if (!c) return;
    let v; if (c.tr) { v = novaVys(N, m, c, plus(D, -400)); v.st = 'roste'; }
    else { const od = termin(N, c, plus(D, -300)); v = novaVys(N, m, c, od || D); if (v.od <= D && v.do >= D) { v.st = 'roste'; v.preOk = 1; } else v = novaVys(N, m, c, termin(N, c, D) || D); }
    if (it.rostliny) v.n = it.rostliny; N.vys.push(v);
  });
  N.log.forEach(l => { if (l.typ === 'skliz' && !P[l.c]) delete l.c; });
  return { N, fot, bezPlodiny };
}
async function nahraj(j) {
  let N, fot = [], pozn = '';
  if (j && j.v === 10 && Array.isArray(j.mista)) { N = Object.assign(prazdny(), j); fot = Object.entries(j.fotky || {}); delete N.fotky; delete N.demo; }
  else if (j && j.items) { const r = prevedStare(j); N = r.N; fot = r.fot; if (r.bezPlodiny) pozn = ' Vlastní plodiny (' + r.bezPlodiny + ') je potřeba zadat znovu.'; }
  else throw 0;
  for (const [k, d] of fot) try { await fotoUloz(k, d); } catch (e) {}
  N.tema = S.tema; N.misto = N.misto || S.misto; S = N; uloz(); $('dlg').close(); jdi('zahrada'); toast('Nahráno: ' + S.mista.length + ' ' + mn(S.mista.length, 'místo', 'místa', 'míst') + '.' + pozn);
}
function stareVTelefonu() { try { const i = JSON.parse(localStorage.getItem('zahradka-index') || 'null'); const kl = Object.keys(localStorage).filter(k => k.startsWith('zahradka-g-')); const a = i && (i.aktivni || i.akt); const k = kl.find(x => a && x.endsWith(a)) || kl[0]; const j = k && JSON.parse(localStorage.getItem(k)); return j && j.items && Object.keys(j.items).length ? j : null; } catch (e) { return null; } }

/* ---------- kostra ----------
   Čtyři obrazovky a uprostřed plus. Každá obrazovka odpovídá na jednu otázku. */
const TABY = { dnes:['Dnes', kDnes], zahrada:['Zahrada', kZahrada], plus:['Přidat'], kalendar:['Kalendář', kKalendar], plodiny:['Plodiny', kPlodiny] };
IK.zahrada = IK.zahony; IK.kalendar = '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>';
let kalRezim = 'bude', plFiltr = 'vse', plHled = '', denRok = null, start = null;
const vlastni = () => S.mista.length > 0;
function jdi(t) { tab = TABY[t] && t !== 'plus' ? t : 'dnes'; kresli(); scrollTo(0, 0); }
function kresli() {
  if (S.tema) { document.documentElement.dataset.theme = S.tema; document.documentElement.dataset.moje = 1; } else if (document.documentElement.dataset.moje) delete document.documentElement.dataset.theme;
  const uvod = !vlastni(); $('nav').hidden = uvod; $('b-nast').hidden = uvod;
  $('nav').innerHTML = Object.entries(TABY).map(([k, t]) => k === 'plus' ? `<button type="button" class="pls" data-a="pridat"><span>${ik('plus')}</span>${t[0]}</button>` : `<button type="button" data-t="${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${ik(k)}${t[0]}</button>`).join('');
  const u = $('ukazka'); u.hidden = !S.demo || uvod; if (S.demo) u.innerHTML = '<div class="w"><span>Tohle je ukázka</span><button type="button" data-a="svou">Založit svou zahradu</button></div>';
  $('main').innerHTML = uvod ? kStart() : TABY[tab][1](); doplnFotky($('main'));
}
const hint = (t) => `<p class="hint">${t}</p>`;

/* ---------- první spuštění: tři otázky ---------- */
const novyStart = () => ({ k: 1, n: { bed:0, raised:0, trough:0, pot:0, sklenik:0 }, c: new Set() });
function kStart() {
  start = start || novyStart(); const z = start, kr = (n, t, p, telo, dal) => `<div class="w st"><p class="krok">Krok ${n} ze ${jeSit() ? 3 : 2}</p><h1>${t}</h1><p class="hint">${p}</p>${telo}${dal}</div>`;
  if (z.k === 1) { const sum = Object.values(z.n).reduce((a, b) => a + b, 0);
    return kr(1, 'Kde pěstuješ?', 'Naklikej, kolik čeho máš.', `<div>${Object.entries(TYPY).map(([k, t]) => `<div class="poc"><b>${t.n}<small>${cz(t.w, 2)} × ${cz(t.h, 2)} m</small></b><div class="po"><button type="button" data-sn="${k}|-1" aria-label="${t.n}, ubrat">−</button><b>${z.n[k]}</b><button type="button" data-sn="${k}|1" aria-label="${t.n}, přidat">+</button></div></div>`).join('')}</div><p class="hint">Rozměry si pak upravíš.</p>`,
      `<button type="button" class="bt w1" data-sk="2" ${sum ? '' : 'disabled'}>Dál</button><div class="rada" style="justify-content:center"><button type="button" class="lnk" data-a="ukazka">Prohlédnout ukázku</button><button type="button" class="lnk" data-a="import">Mám zálohu</button></div>`); }
  if (z.k === 2) return kr(2, 'Co chceš pěstovat?', 'Klepni na všechno, co chceš. Rozdělím to za tebe.', chipy(z.c), `<div class="dno"><button type="button" class="bt sd" data-sk="1">Zpět</button><button type="button" class="bt" data-sk="${jeSit() ? 3 : 'hotovo'}" ${z.c.size ? '' : 'disabled'}>${jeSit() ? 'Dál' : 'Vytvořit plán'}</button></div>`);
  return kr(3, 'Kde máš zahradu?', 'Podle počasí ti řeknu, kdy zalít a kdy přijde mráz.', `<div class="dv ob"><label>Obec<input id="ob-q" autocomplete="off" value="${esc(S.misto ? S.misto.nazev : '')}"></label><button type="button" class="bt sd" data-a="hledejObec">Najít</button></div><div id="ob-v"></div>`, `<div class="dno"><button type="button" class="bt sd" data-sk="2">Zpět</button><button type="button" class="bt" data-sk="hotovo">${S.misto ? 'Vytvořit plán' : 'Přeskočit'}</button></div>`);
}
const jeSit = () => !!window.KozaNative || !window.claude;
const chipy = (v) => `<div class="ch">${PLODINY.filter(c => !c.tr).sort((a,b) => a.k.localeCompare(b.k, 'cs')).map(c => `<button type="button" data-j="${c.id}" class="${v.has(c.id) ? 'on' : ''}" aria-pressed="${v.has(c.id)}" style="${barva(c)}"><i></i>${esc(c.k)}</button>`).join('')}</div>`;
function dokonciStart() {
  const z = start, D = dnesISO(); Object.entries(z.n).forEach(([t, n]) => { for (let i = 1; i <= n; i++) S.mista.push({ id: uid() + i, nazev: TYPY[t].n + ' ' + i, typ: t, m2: Math.round(TYPY[t].w * TYPY[t].h * 100) / 100, kryt: TYPY[t].kryt || 0 }); });
  S.vys = navrh(S, [...z.c], D); start = null; delete S.demo; uloz(); jdi('dnes'); toast('Plán je hotový. Uvidíš ho v Kalendáři.');
  if (window.KozaNative && KozaNative.upozorneni) dPripomenout();
}

/* ---------- Dnes: co mám udělat ---------- */
function titulek(U) {
  const f = (t) => U.find(u => u.typ === t), m = f('mraz');
  if (m) return 'Přijde mráz, přikryj rostliny'; if (f('nemoc')) return 'Hrozí plíseň, zkontroluj listy';
  const n = U.filter(u => u.p < 7).length; if (n) return n + ' ' + mn(n, 'práce', 'práce', 'prací') + ' na dnešek';
  const e = udalosti(S, plus(dnesISO(), 1), plus(dnesISO(), 300))[0]; return e ? 'Dnes nemusíš nic' : 'Dnes je volno';
}
const davka = (u) => S.mista.some(m => m.id === u.m[0] && nadoba(m)) ? (u.m.length > 1 ? cz(u.l / u.m.length, 0) + ' l do každého' : cz(u.l) + ' l') : cz(u.l / u.pl, 0) + ' l na m²';
function radekUkolu(u, omez) {
  const kde = u.m.length ? nazvy(S, u.m) : '', o = omez ? ` data-om="${esc(omez.join(','))}"` : '';
  return `<div class="ur"><button type="button" class="ub" data-u="${esc(u.key)}"${o}><span class="ico ${u.typ}">${ik(u.typ)}</span><span><b>${esc(u.t)}${u.l ? ' ' + davka(u) : ''}</b>${kde && !omez ? `<span class="kd">${esc(kde)}</span>` : ''}${u.proc ? `<small>${esc(u.proc)}</small>` : ''}</span></button>${u.stop ? '' : `<button type="button" class="hot" data-ok="${esc(u.key)}"${o}>Hotovo</button>`}</div>`;
}
const radekUd = (e) => `<button type="button" class="ud" ${e.m.length ? `data-g="${esc(e.m.join(','))}"` : 'disabled'}><b>${datum(e.d)}</b><i style="background:${e.c ? P[e.c].b : 'var(--mu)'}"></i><span><b>${esc(e.t)}</b>${e.m.length ? `<small>${esc(nazvy(S, e.m))}</small>` : ''}</span></button>`;
function pasPocasi() {
  const D = dnesISO(); if (!zive(S)) return `<button type="button" class="obec" data-a="obec">${S.misto ? 'Počasí se nenačetlo, zkusit znovu' : 'Zadat obec kvůli počasí'}</button>`;
  return `<div class="dny">${Array.from({ length: 5 }, (_, i) => { const x = den(S, plus(D, i)); return `<div><b>${i ? DN[dow(x.d)] : 'dnes'}</b><span class="hi">${cz(x.max,0)}°</span><span class="lo ${x.min <= 1 ? 'mr' : ''}">${cz(x.min,0)}°</span><span class="mm">${x.mm >= .5 ? cz(x.mm, 0) + ' mm' : 'sucho'}</span></div>`; }).join('')}</div>`;
}
function kDnes() {
  const D = dnesISO(), U = ukoly(S, D), ted = U.filter(u => u.p < 7), cek = U.filter(u => u.stop), poz = U.filter(u => u.p === 8), E = udalosti(S, plus(D, 1), plus(D, 120)).filter(e => e.typ !== 'uklid').slice(0, 3), volno = S.mista.filter(m => !S.vys.some(v => v.m === m.id && v.st !== 'konec'));
  return `<div class="pas"><div class="w"><p class="mal">${DNY[dow(D)].replace(/^./, x => x.toUpperCase())} ${+D.slice(8)}. ${MESG[mes(D)-1]}</p><h1>${esc(titulek(U))}</h1>${pasPocasi()}</div></div>
  <div class="w ob1">${ted.length ? `<section>${S.log.length < 4 || S.demo ? hint('Až to uděláš, klepni na Hotovo.') : ''}${ted.map(u => radekUkolu(u)).join('')}</section>` : ''}
  ${cek.length ? `<section><h2>Ještě počkej</h2>${cek.map(u => radekUkolu(u)).join('')}</section>` : ''}
  ${poz.length ? `<section><h2>Když máš čas</h2>${poz.map(u => radekUkolu(u)).join('')}</section>` : ''}
  ${E.length ? `<section><h2>Co přijde</h2>${E.map(radekUd).join('')}<button type="button" class="lnk" data-a="celyplan">Ukázat celý plán</button></section>` : ''}
  ${volno.length ? `<section class="vol"><h2>${volno.length} ${mn(volno.length, 'místo je volné', 'místa jsou volná', 'míst je volných')}</h2><button type="button" class="bt w1" data-a="navrh">Navrhnout, co tam dát</button></section>` : ''}</div>`;
}
function omezit(u, om) { if (!om) return u; const ids = om.split(','), n = u.m.filter(i => ids.includes(i)), k = n.length / (u.m.length || 1); return Object.assign({}, u, u.typ === 'hnoj' ? { proc: [...new Set(S.vys.filter(v => u.v.includes(v.id) && n.includes(v.m)).map(v => P[v.c].k))].join(', ') } : {}, { m: n, l: u.l * k, pl: (u.pl || 0) * k, v: u.v.filter(x => S.vys.some(v => v.id === x && n.includes(v.m))) }); }
const najdiUkol = (key, om) => { const u = ukoly(S, dnesISO()).find(x => x.key === key); return u && omezit(u, om); };
function splnit(key, om) { const u = najdiUkol(key, om); if (!u) return; if (u.typ === 'skliz') return dSklizen(u.m, u.c, u.v); zavri(); provest(u, S.vys.filter(v => u.v.includes(v.id)), dnesISO()); }
function provest(u, vs, D) {
  zmena(() => {
    if (u.typ === 'zaliv') pisLog({ typ:'zaliv', m: u.m, cel: Math.round(u.l * 10) / 10 });
    else if (u.typ === 'hnoj') pisLog({ typ:'hnoj', m: u.m });
    else if (u.typ === 'pre') { vs.forEach(v => { v.preOk = 1; }); pisLog({ typ:'vysev', c: u.c, m: u.m, t:'doma' }); }
    else if (u.typ === 'vysev' || u.typ === 'vysadba') { zasazeno(vs, D); pisLog({ typ: u.typ, c: u.c, m: u.m }); }
    else if (u.typ === 'uklid') { vs.forEach(v => { v.st = 'konec'; }); pisLog({ typ:'uklid', c: u.c, m: u.m }); }
    else if (u.typ === 'vlastni') { const x = S.ukoly.find(q => q.id === u.uid); x.ok = 1; pisLog({ typ:'pozn', t: x.t }); }
    else { S.hotovo[u.key] = 1; pisLog({ typ:'pece', t: u.t, m: u.m }); }
  }, 'Zapsáno: ' + u.t.toLowerCase());
}
function zasazeno(vs, D) { vs.forEach(v => { const k = mezi(v.od, D); v.od = D; if (v.hs) { v.hs = plus(v.hs, k); v.do = plus(v.do, k); } v.st = 'roste'; v.preOk = 1; }); }

/* ---------- Zahrada: co kde je ----------
   Stejná místa drží pohromadě: „Truhlík 1–4, Salát“ je jedna karta. */
function skupiny(t) {
  const g = {}; S.mista.filter(m => m.typ === t).sort((a,b) => a.nazev.localeCompare(b.nazev, 'cs', { numeric: true })).forEach(m => { const vs = roste(S, m.id).concat(planuje(S, m.id)); const k = nadoba(m) ? vs.map(v => v.c + v.od + v.st).join() || 'volne' : m.id; (g[k] = g[k] || { ids: [], vs }).ids.push(m.id); }); return Object.values(g);
}
const SLOVO = { zaliv:'Zalít', skliz:'Sklidit', mraz:'Přikrýt', nemoc:'Zkontrolovat', vysev:'Vysít', vysadba:'Vysadit', pre:'Vysít doma', uklid:'Uklidit' };
const stavV = (v) => { const c = P[v.c], D = dnesISO(); return v.st === 'plan' ? (v.zp === 's' ? 'vysít ' : 'vysadit ') + datum(v.od) : c.tr ? 'roste' : sklizi(v, D) ? 'sklízí se' : 'sklizeň od ' + datum(v.hs); };
function kZahrada() {
  const U = ukoly(S, dnesISO()).filter(u => u.p < 5 && !u.stop), co = (ids, c) => U.find(u => u.m.some(i => ids.includes(i)) && (!c || !u.c || u.c === c)), rgb = (h) => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16)).join(',');
  return `<div class="w"><div class="hl"><h1>Zahrada</h1></div>${hint('Klepni na místo a uvidíš, co s ním.')}${Object.entries(TYPY).map(([t, T]) => { const G = skupiny(t); if (!G.length) return '';
    return `<section class="sk"><h2>${T.mn}</h2><div class="ka">${G.map(g => { const u = co(g.ids), n = esc(nazvy(S, g.ids)), akce = u ? `<em class="${u.typ}">${ik(u.typ)}${SLOVO[u.typ] || esc(u.t)}</em>` : '';
      if (!g.vs.length) return `<button type="button" class="kr0" data-g="${esc(g.ids.join(','))}"><b>${n}</b><span>Volné</span></button>`;
      if (!T.nad) { const uk = g.vs.filter(v => v.st === 'roste'), vid = uk.concat(g.vs.filter(v => v.st === 'plan').slice(0, Math.max(1, 3 - uk.length))), zb = g.vs.length - vid.length; return `<button type="button" class="kz" data-g="${esc(g.ids.join(','))}"><span class="nz"><b>${n}</b>${akce}</span>${vid.map(v => `<span class="rz"><i style="background:${P[v.c].b}"></i><b>${esc(P[v.c].k)}</b><span>${stavV(v)}</span></span>`).join('')}${zb > 0 ? `<span class="dl2">Potom ještě ${zb} ${mn(zb, 'plodina', 'plodiny', 'plodin')}</span>` : ''}</button>`; }
      const v = g.vs[0], c = P[v.c], r = v.st === 'roste'; return `<button type="button" class="kn" data-g="${esc(g.ids.join(','))}"><span class="hk" style="${r ? `background:${c.b};color:${txt(c.b)}` : `background:rgba(${rgb(c.b)},.24)`}">${esc(c.k)}</span><b>${n}</b>${akce || `<span>${stavV(v)}</span>`}</button>`; }).join('')}</div></section>`; }).join('')}
  <button type="button" class="bt sd w1" data-a="misto" style="margin:14px 0 26px">${ik('plus')}Přidat záhon nebo truhlík</button></div>`;
}
function dMisto(ids) {
  const ms = S.mista.filter(m => ids.includes(m.id)); if (!ms.length) return zavri(); const m = ms[0], jed = ms.length === 1, D = dnesISO(), U = ukoly(S, D).filter(u => u.m.some(i => ids.includes(i)) && u.p <= 7).map(u => omezit(u, ids.join(',')));
  const vs = roste(S, m.id).concat(planuje(S, m.id)), L = S.log.filter(l => l.m && l.m.some(i => ids.includes(i))).sort((a,b) => a.d < b.d ? 1 : -1), zal = L.find(l => l.typ === 'zaliv'), hist = {};
  (m.hist || []).forEach(h => (hist[h.rok] = hist[h.rok] || new Set()).add(P[h.c] ? P[h.c].k : '')); vMiste(S, m.id).filter(v => v.st === 'konec').forEach(v => (hist[v.od.slice(0,4)] = hist[v.od.slice(0,4)] || new Set()).add(P[v.c].k));
  const vse = (v) => S.vys.filter(x => ids.includes(x.m) && x.c === v.c && x.od === v.od && x.st === v.st).map(x => x.id).join(',');
  list(nazvy(S, ids), '', `${jed ? '' : `<div><p class="hint">Platí pro všechny. Jen jedno místo:</p><div class="ch" style="--b:var(--g);--t:#fff">${ms.map(x => `<button type="button" data-g="${esc(x.id)}">${esc((x.nazev.match(/(\d+)$/) || [x.nazev])[0])}</button>`).join('')}</div></div>`}
    ${U.length ? `<section><h3>Co udělat</h3>${U.map(u => radekUkolu(u, ids)).join('')}</section>` : ''}
    <section><h3>${vs.length ? 'Co tu je' : 'Nic tu není'}</h3>${vs.map(v => { const c = P[v.c]; return `<div class="co"><i style="background:${c.b}"></i><span><b>${esc(c.n)}</b><small>${stavV(v)}${jed && !nadoba(m) ? ', ' + cz(v.m2) + ' m²' : ''}</small></span><button type="button" class="lnk" data-c="${c.id}">Rady</button><button type="button" class="lnk" data-vx="${esc(vse(v))}">${v.st === 'plan' ? 'Zrušit' : 'Ukončit'}</button></div>`; }).join('')}</section>
    <button type="button" class="bt ${vs.length ? 'sd' : ''} w1" id="dm-z">${ik('vysev')}Zasadit sem</button>
    ${vs.some(v => v.st === 'roste') ? `<section><h3>Zapsat, co je hotové</h3><div class="zp"><button type="button" id="dm-v">${ik('zaliv')}Zalito</button><button type="button" id="dm-h">${ik('hnoj')}Pohnojeno</button><button type="button" id="dm-s">${ik('skliz')}Sklizeno</button><button type="button" id="dm-p">${ik('foto')}Poznámka, fotka</button></div>${zal ? `<p class="hint" style="margin-top:8px">Naposledy zalito ${datumR(zal.d)}</p>` : ''}</section>` : ''}
    ${AI && jed && vs.length ? `<button type="button" class="bt sd w1" id="dm-ai">Něco mu je? Zeptat se</button>` : ''}
    <details><summary>Co tu bylo a úpravy</summary><div style="display:grid;gap:12px;padding-top:12px">${Object.keys(hist).length ? `<dl class="fk">${Object.entries(hist).sort((a,b) => b[0]-a[0]).map(([r, s]) => `<dt>${esc(r)}</dt><dd>${esc([...s].join(', '))}</dd>`).join('')}</dl>` : ''}${L.length ? `<div class="zd" style="display:block;border:0;padding:0">${L.slice(0, 10).map(l => `<p>${ik(l.typ)}<span><b>${datumR(l.d)}</b> ${esc(logText(l))}${l.f ? `<span class="fo"><img data-f="${esc(l.f)}" alt="Fotka"></span>` : ''}</span></p>`).join('')}</div>` : ''}${jed ? '<button type="button" class="bt sd" id="dm-e">Název, rozměr, smazat</button>' : '<button type="button" class="bt z" id="dm-x">Smazat všechna tato místa</button>'}</div></details>`);
  const on = (i, f) => { if ($(i)) $(i).onclick = f; }; on('dm-z', () => dZasadit(ids)); on('dm-v', () => { zavri(); zapisRychle('zaliv', ids); }); on('dm-h', () => { zavri(); zapisRychle('hnoj', ids); }); on('dm-p', () => dZapis(ids)); on('dm-ai', () => dPorada(m.id)); on('dm-e', () => dUprav(m.id));
  on('dm-s', () => { const r = S.vys.filter(v => ids.includes(v.m) && v.st === 'roste'), cs = [...new Set(r.map(v => v.c))]; const jo = (c) => dSklizen(ids, c, r.filter(v => v.c === c).map(v => v.id)); cs.length === 1 ? jo(cs[0]) : dCo(cs, jo); });
  on('dm-x', () => { zavri(); zmena(() => { S.mista = S.mista.filter(x => !ids.includes(x.id)); S.vys = S.vys.filter(v => !ids.includes(v.m)); }, 'Smazáno'); });
}
const zapisRychle = (typ, ids) => zmena(() => pisLog({ typ, m: ids }), (typ === 'zaliv' ? 'Zapsáno: zalito ' : 'Zapsáno: pohnojeno ') + nazvy(S, ids));
const dCo = (cs, fn) => { list('Co je sklizené?', '', cs.map(c => `<button type="button" class="pk" data-co="${c}">${zn(P[c])}<b>${esc(P[c].n)}</b></button>`).join('')); $('dlg').querySelectorAll('[data-co]').forEach(b => b.onclick = () => fn(b.dataset.co)); };

/* ---------- plus: nejdřív co, pak kde ---------- */
function dPridat2() {
  const R = [['vysev','Zasadit nebo vysít'],['zaliv','Zalito'],['skliz','Sklizeno'],['hnoj','Pohnojeno'],['foto','Poznámka nebo fotka'],['ok','Úkol na později'],['dest','Napršelo'],['zahony','Nový záhon nebo truhlík']];
  list('Co chceš zapsat?', '', `<div>${R.map(([k, t]) => `<button type="button" class="vo" data-pr="${k}"><span class="ico ${k}">${ik(k)}</span><b>${t}</b></button>`).join('')}</div>`);
  const F = { vysev: () => dKde('Kam zasadit?', () => true, dZasadit), zaliv: () => dKde('Co je zalité?', m => roste(S, m.id).length, i => { zavri(); zapisRychle('zaliv', i); }), hnoj: () => dKde('Kde je pohnojeno?', m => roste(S, m.id).length, i => { zavri(); zapisRychle('hnoj', i); }),
    skliz: () => { const r = S.vys.filter(v => v.st === 'roste'), cs = [...new Set(r.map(v => v.c))]; if (!cs.length) return toast('Zatím tu nic neroste.'); dCo(cs, c => { const q = r.filter(v => v.c === c); dSklizen([...new Set(q.map(v => v.m))], c, q.map(v => v.id)); }); }, foto: () => dZapis([]), ok: dVlastni, dest: dDest, zahony: dPridat };
  $('dlg').querySelectorAll('[data-pr]').forEach(b => b.onclick = () => F[b.dataset.pr]());
}
function dKde(titul, filtr, fn, pred) {
  const ms = S.mista.filter(filtr), sel = new Set(pred || []); if (!ms.length) return toast('Zatím tu nic neroste.'); if (ms.length === 1) return fn([ms[0].id]);
  list(titul, '', `${Object.entries(TYPY).map(([t, T]) => { const x = ms.filter(m => m.typ === t).sort((a,b) => a.nazev.localeCompare(b.nazev, 'cs', { numeric: true })); if (!x.length) return ''; return `<section><div class="kh"><h3>${T.mn}</h3>${x.length > 1 ? `<button type="button" class="lnk" data-kv="${t}">Všechny</button>` : ''}</div><div class="ki">${x.map(m => { const v = roste(S, m.id)[0] || planuje(S, m.id)[0], c = v && P[v.c]; return `<button type="button" data-ks="${esc(m.id)}" data-kt="${t}" aria-pressed="${sel.has(m.id)}" class="${sel.has(m.id) ? 'on' : ''}"><b>${esc((m.nazev.match(/(\d+)$/) || [m.nazev])[0])}</b><small>${c ? esc(c.k) : 'volné'}</small></button>`; }).join('')}</div></section>`; }).join('')}<div class="dno"><button type="button" class="bt w1" id="ki-a" disabled></button></div>`);
  const ob = () => { $('dlg').querySelectorAll('[data-ks]').forEach(b => { const o = sel.has(b.dataset.ks); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); const n = sel.size; $('ki-a').disabled = !n; $('ki-a').textContent = n ? 'Pokračovat, ' + n + ' ' + mn(n, 'místo', 'místa', 'míst') : 'Klepni na místa'; };
  $('dlg').querySelectorAll('[data-ks]').forEach(b => b.onclick = () => { const i = b.dataset.ks; sel.has(i) ? sel.delete(i) : sel.add(i); ob(); }); $('dlg').querySelectorAll('[data-kv]').forEach(b => b.onclick = () => { const x = ms.filter(m => m.typ === b.dataset.kv), vse = x.every(m => sel.has(m.id)); x.forEach(m => vse ? sel.delete(m.id) : sel.add(m.id)); ob(); }); $('ki-a').onclick = () => fn([...sel]); ob();
}

/* ---------- Kalendář: co bude, celý rok, co bylo ---------- */
function kKalendar() {
  return `<div class="w"><div class="hl"><h1>Kalendář</h1></div><div class="pr p3">${[['bude','Co bude'],['rok','Celý rok'],['bylo','Co bylo']].map(([k, t]) => `<button type="button" data-kr="${k}" class="${k === kalRezim ? 'on' : ''}" aria-pressed="${k === kalRezim}">${t}</button>`).join('')}</div>${{ bude: kBude, rok: kRok, bylo: kBylo }[kalRezim]()}</div>`;
}
function kBude() {
  const D = dnesISO(), g = {}; udalosti(S, D, plus(D, 365)).forEach(e => (g[e.d.slice(0,7)] = g[e.d.slice(0,7)] || []).push(e));
  return `${Object.entries(g).map(([m, E]) => `<section class="me"><h2>${MES[+m.slice(5)-1].replace(/^./, x => x.toUpperCase())}${m.slice(0,4) === D.slice(0,4) ? '' : ' ' + m.slice(0,4)}</h2>${E.map(radekUd).join('')}</section>`).join('') || '<p class="nic">V plánu zatím nic není.</p>'}
  <div class="kon"><button type="button" class="bt w1" data-a="navrh">${Object.keys(g).length ? 'Navrhnout plán znovu' : 'Navrhnout plán'}</button>${Object.keys(g).length ? '<button type="button" class="bt sd w1" data-a="ics">Poslat do kalendáře v telefonu</button>' : ''}</div>`;
}
function kRok() {
  const D = dnesISO(), z = D.slice(0,8) + '01', kon = plus(z, 365), x = (d) => Math.max(0, Math.min(100, mezi(z, d) / 366 * 100)), sk = {}; const ms = Array.from({ length: 12 }, (_, i) => (mes(z) - 1 + i) % 12 + 1);
  S.mista.forEach(m => { const vs = S.vys.filter(v => v.m === m.id && v.st !== 'konec' && v.od <= kon && (!v.do || v.do >= z)).sort((p, q) => p.od < q.od ? -1 : 1); if (!vs.length) return; const k = nadoba(m) ? m.typ + vs.map(v => v.c + v.od + v.do).join() : m.id; (sk[k] = sk[k] || { ids: [], vs }).ids.push(m.id); });
  return `${hint('Pruh ukazuje, kdy plodina místo zabírá. Šrafovaný konec je sklizeň.')}<div class="osa">${ms.map(m => `<span>${m}.</span>`).join('')}</div>${Object.values(sk).map(g => `<button type="button" class="ro" data-g="${esc(g.ids.join(','))}"><b>${esc(nazvy(S, g.ids))}</b>${g.vs.map(v => { const c = P[v.c], p = x(v.od), k = v.do ? x(plus(v.do, 1)) : 100, h = v.hs ? Math.max(0, Math.min(100, (k - Math.max(p, x(v.hs))) / Math.max(.1, k - p) * 100)) : 0, vp = p > 60; return `<span class="ln"><i style="left:${p}%;width:${Math.max(1.5, k - p)}%;background:${c.b}"><u style="width:${h}%"></u></i><em style="${k - p > 45 ? `left:${p}%;color:${txt(c.b)};padding-left:8px` : vp ? `right:${100 - p}%;padding-right:6px` : `left:${k}%;padding-left:6px`}">${esc(c.k)}</em></span>`; }).join('')}</button>`).join('') || '<p class="nic">V plánu zatím nic není.</p>'}`;
}
const LT = { zaliv:'Zalito', hnoj:'Přihnojeno', skliz:'Sklizeno', vysev:'Vyseto', vysadba:'Vysazeno', pece:'Hotovo', pozn:'', foto:'Fotka', dest:'Napršelo', uhyn:'Uhynulo', uklid:'Uklizeno' };
function logText(l) {
  const c = l.c && P[l.c] ? P[l.c].k : '';
  return [LT[l.typ], c, l.kolik != null ? cz(l.kolik) + ' ' + (l.typ === 'dest' ? 'mm' : l.j || '') : '', l.cel ? cz(l.cel, 0) + ' l' : '', l.t || ''].filter(Boolean).join(' ') || 'Zápis';
}
const logRadek = (l) => `<p>${ik(l.typ)}<span>${esc(logText(l))}${l.m && l.m.length ? `<em>${esc(nazvy(S, l.m))}</em>` : ''}${l.f ? `<span class="fo"><img data-f="${esc(l.f)}" alt="Fotka ze zahrady"></span>` : ''}</span><button type="button" data-lx="${esc(l.id)}" aria-label="Smazat zápis">${ik('x')}</button></p>`;
function kBylo() {
  const roky = [...new Set(S.log.map(l => l.d.slice(0,4)).concat(dnesISO().slice(0,4)))].sort().reverse(); if (!roky.includes(denRok)) denRok = roky.find(r => S.log.some(l => l.d.startsWith(r))) || roky[0];
  const L = S.log.filter(l => l.d.startsWith(denRok)), sk = {}; L.filter(l => l.typ === 'skliz' && l.c && l.kolik).forEach(l => { const k = l.c + '|' + (l.j || 'kg'); sk[k] = (sk[k] || 0) + l.kolik; });
  const R = Object.entries(sk).map(([k, n]) => ({ c: P[k.split('|')[0]], j: k.split('|')[1], n })).sort((a,b) => a.j.localeCompare(b.j) || b.n - a.n), mx = (j) => Math.max(...R.filter(r => r.j === j).map(r => r.n)), dny = {};
  L.slice().sort((a,b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0).forEach(l => (dny[l.d] = dny[l.d] || []).push(l));
  return `<div class="hl2">${roky.length > 1 ? `<div class="pr">${roky.slice(0,4).map(r => `<button type="button" data-r="${r}" class="${r === denRok ? 'on' : ''}">${r}</button>`).join('')}</div>` : ''}</div>
  ${R.length ? `<section style="padding-block:10px 18px"><h2 style="margin-bottom:8px">Sklizeno</h2>${R.map(r => `<div class="sb"><span>${esc(r.c.k)}</span><div style="width:${Math.max(3, r.n / mx(r.j) * 100)}%;background:${r.c.b}"></div><span>${cz(r.n)} ${esc(r.j)}</span></div>`).join('')}</section>` : ''}
  <section style="padding-bottom:30px">${Object.entries(dny).slice(0, 120).map(([d, ls]) => `<div class="zd"><b>${datum(d)}</b><div>${ls.map(logRadek).join('')}</div></div>`).join('') || '<p class="nic">Zatím nic. Co označíš jako hotové, objeví se tady.</p>'}</section>`;
}

/* ---------- Plodiny: kdy co sít ---------- */
const bezD = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const kdy = (c, t) => (zpusob(c) === 's' ? 'vysít ' : 'vysadit ') + datum(t);
function plSeznam() {
  const D = dnesISO(), q = bezD(plHled), moje = new Set(S.vys.filter(v => v.st !== 'konec').map(v => v.c)), g = {};
  PLODINY.filter(c => q ? bezD(c.n + ' ' + c.kat + ' ' + c.cel).includes(q) : plFiltr === 'vse' || moje.has(c.id)).map(c => ({ c, t: termin(S, c, D) || D })).sort((a,b) => a.t < b.t ? -1 : a.t > b.t ? 1 : a.c.n.localeCompare(b.c.n, 'cs')).forEach(x => (g[x.t.slice(0,7)] = g[x.t.slice(0,7)] || []).push(x));
  return Object.entries(g).map(([m, X]) => `<section class="me"><h2>Od ${MESG[+m.slice(5)-1]}</h2>${X.map(({ c, t }) => `<button type="button" class="pk" data-c="${c.id}">${zn(c)}<b>${esc(c.n)}</b><span>${kdy(c, t)}</span></button>`).join('')}</section>`).join('') || `<p class="nic">${q ? 'Tuhle plodinu nemám.' : 'Zatím nic nepěstuješ.'}</p>`;
}
function nakup() {
  const o = {}; S.vys.filter(v => v.st === 'plan').forEach(v => { const c = P[v.c], sem = v.zp === 's' || v.pre, k = c.id + (sem ? 's' : 'p'); o[k] = o[k] || { k, c, sem, n: 0, od: v.pre || v.od }; o[k].n += v.n; if ((v.pre || v.od) < o[k].od) o[k].od = v.pre || v.od; });
  return Object.values(o).sort((a,b) => a.od < b.od ? -1 : 1);
}
function kPlodiny() {
  const N = nakup(), zb = N.filter(x => !S.mam[x.k]).length;
  return `<div class="w"><div class="hl"><h1>Plodiny</h1></div>${N.length ? `<button type="button" class="bt sd w1" data-a="nakup" style="margin-bottom:10px">${ik('skliz')}Nákupní seznam${zb ? ', zbývá ' + zb : ', vše máš'}</button>` : ''}
  <input id="pl-q" type="search" placeholder="Hledat plodinu" aria-label="Hledat plodinu" value="${esc(plHled)}" autocomplete="off"><div class="pr p3" style="margin-top:10px">${[['vse','Všechny'],['moje','Moje']].map(([k,t]) => `<button type="button" data-pf="${k}" class="${plFiltr === k ? 'on' : ''}" aria-pressed="${plFiltr === k}">${t}</button>`).join('')}</div><div id="pl-s">${plSeznam()}</div></div>`;
}
function dNakup() {
  const N = nakup(); list('Nákupní seznam', 'Podle tvého plánu', `<div>${N.map(x => `<button type="button" class="nk ${S.mam[x.k] ? 'ma' : ''}" data-mam="${x.k}" aria-pressed="${!!S.mam[x.k]}"><span class="bx">${S.mam[x.k] ? ik('ok') : ''}</span><span class="tx"><b>${esc(x.c.n)}</b><small>${x.sem ? 'semínka' : x.c.id === 'cesnek' || x.c.id === 'brambory' ? 'sadba' : 'sazenice'}, ${cz(x.sem ? x.n * 1.3 : x.n, 0)} ks</small></span><span>do ${datum(x.od)}</span></button>`).join('')}</div>${hint('Semínek je o třetinu víc, všechna nevzejdou.')}`);
}
const souvisle = (a) => { if (!a.length) return ''; const r = []; let z = a.find(m => !a.includes(m === 1 ? 12 : m - 1)) || a[0]; const zb = new Set(a); while (zb.size) { if (!zb.has(z)) { z = [...zb].find(m => !zb.has(m === 1 ? 12 : m-1)) || [...zb][0]; } let k = z; zb.delete(k); while (zb.has(k % 12 + 1)) { k = k % 12 + 1; zb.delete(k); } r.push(z === k ? MES[z-1] : MES[z-1] + ' až ' + MES[k-1]); } return r.join(', '); };
function dPlodina(id) {
  const c = P[id], t = termin(S, c, dnesISO());
  list(c.n, '', `<dl class="fk">${c.sow.length ? `<dt>${c.plant.length ? 'Doma vysít' : 'Vysít ven'}</dt><dd>${souvisle(c.sow)}</dd>` : ''}${c.plant.length ? `<dt>Vysadit ven</dt><dd>${souvisle(c.plant)}</dd>` : ''}<dt>Sklízet</dt><dd>${souvisle(c.har)}</dd><dt>Rozestup</dt><dd>${esc(c.roz)}</dd>${c.hl ? `<dt>Hloubka</dt><dd>${esc(c.hl)}</dd>` : ''}<dt>Kde</dt><dd>${['jen na záhon','záhon nebo velký květináč','záhon, truhlík i květináč'][c.nad]}, ${esc(c.sl.charAt(0).toLowerCase() + c.sl.slice(1))}</dd><dt>Mráz</dt><dd>${c.mr >= 0 ? 'nesnese' : 'snese do ' + c.mr + ' °C'}</dd></dl>
    <button type="button" class="bt w1" id="pd-a">Zasadit${t ? ', nejdřív ' + datum(t) : ''}</button>
    ${[['Jak na to', c.rad], ['Zalévání', c.zal], ['Pozor na', c.poz], ['Sousedi', c.sou]].filter(x => x[1]).map(([a, x]) => `<div><h3>${a}</h3><p>${esc(x)}</p></div>`).join('')}
    <a class="lnk" href="https://eagri.cz/public/app/srs_pub/fytoportal/public/" target="_blank" rel="noopener">Choroby a povolené přípravky (ÚKZÚZ)</a>`);
  $('pd-a').onclick = () => dKde('Kam zasadit?', () => true, i => dTermin(S.mista.filter(m => i.includes(m.id)), c));
}

/* ---------- dialogy ---------- */
function list(titul, pod, telo) {
  const d = $('dlg'); d.innerHTML = `<div class="li"><header><div style="flex:1"><h2>${esc(titul)}</h2>${pod ? `<p>${esc(pod)}</p>` : ''}</div><button type="button" class="zav" data-zavri aria-label="Zavřít">${ik('x')}</button></header>${telo}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; doplnFotky(d); return d;
}
const zavri = () => { if ($('dlg').open) $('dlg').close(); };
const potvrd = (t, p, b, fn) => { list(t, '', `<p>${esc(p)}</p><div class="rada"><button type="button" class="bt z" id="po-a">${esc(b)}</button><button type="button" class="bt sd" data-zavri>Nechat být</button></div>`); $('po-a').onclick = () => { zavri(); fn(); }; };

function dUkol(key, om) {
  const u = najdiUkol(key, om); if (!u) return; const c = u.c && P[u.c];
  list(u.t, u.m.length ? nazvy(S, u.m) : '', `${u.l ? `<div class="vod">${davka(u)}, celkem ${cz(u.l, u.l < 10 ? 1 : 0)} l<small>Podle horka, deště a posledního zalití.</small></div>` : ''}${u.proc ? `<p>${esc(u.proc)}</p>` : ''}${c && u.typ === 'pece' ? `<p>${esc(c.rad)}</p>` : ''}${u.typ === 'nemoc' ? `<p>${esc(c.poz)}</p>` : ''}
    <button type="button" class="bt w1" id="du-ok">${u.stop ? 'Už je to hotové' : 'Hotovo'}</button><div class="rada" style="justify-content:center"><button type="button" class="lnk" id="du-ne">Dnes přeskočit</button>${c ? `<button type="button" class="lnk" data-c="${c.id}">Rady k plodině</button>` : ''}</div>`);
  $('du-ok').onclick = () => splnit(key, om); $('du-ne').onclick = () => { zavri(); zmena(() => { S.hotovo[u.key] = 1; }, 'Přeskočeno'); };
}
function dSklizen(mids, cid, vids) {
  const c = P[cid], vs = S.vys.filter(v => vids.includes(v.id));
  list('Sklizeň: ' + c.k, nazvy(S, mids), `<div class="dv"><label>Kolik<input id="sk-n" type="text" inputmode="decimal" autocomplete="off"></label><label>Jednotka<select id="sk-j">${['kg','ks','g','svazek'].map(j => `<option ${j === c.j ? 'selected' : ''}>${j}</option>`).join('')}</select></label></div>
    <div class="rada"><button type="button" class="bt" id="sk-a">Zapsat</button>${c.tr ? '' : '<button type="button" class="bt sd" id="sk-k">Zapsat a uvolnit místo</button>'}</div>`);
  const jo = (kon) => { const n = parseFloat($('sk-n').value.replace(',', '.')), j = $('sk-j').value; zavri(); zmena(() => { pisLog({ typ:'skliz', c: cid, m: mids, kolik: n > 0 ? (j === 'g' ? n / 1000 : n) : null, j: j === 'g' ? 'kg' : j }); if (kon) vs.forEach(v => { v.st = 'konec'; if (v.do > dnesISO()) v.do = dnesISO(); }); }, 'Sklizeň zapsaná'); };
  $('sk-a').onclick = () => jo(0); if ($('sk-k')) $('sk-k').onclick = () => jo(1);
}
function dUprav(id) {
  const m = S.mista.find(x => x.id === id);
  list('Upravit místo', '', `<label>Název<input id="up-n" value="${esc(m.nazev)}"></label><div class="dv"><label>Plocha v m²<input id="up-m" inputmode="decimal" value="${cz(m.m2, 2)}"></label><label>Typ<select id="up-t">${Object.entries(TYPY).map(([k, t]) => `<option value="${k}" ${k === m.typ ? 'selected' : ''}>${t.n}</option>`).join('')}</select></label></div>
    <label style="display:flex;align-items:center;gap:10px"><input type="checkbox" id="up-k" style="width:24px;min-height:24px" ${m.kryt ? 'checked' : ''}>Neprší sem (balkon, fólie)</label><div class="rada"><button type="button" class="bt" id="up-a">Uložit</button><button type="button" class="bt z" id="up-x">Smazat</button></div>`);
  $('up-a').onclick = () => { const a = parseFloat($('up-m').value.replace(',', '.')); if (!(a > 0)) return toast('Plocha musí být víc než nula.'); const n = $('up-n').value.trim() || m.nazev, t = $('up-t').value, k = $('up-k').checked ? 1 : 0; zavri(); zmena(() => { const pr = a / m.m2; S.vys.filter(v => v.m === id && v.st !== 'konec').forEach(v => { v.n = Math.max(1, Math.round(v.n * pr)); v.m2 = Math.round(v.m2 * pr * 100) / 100; }); Object.assign(m, { nazev: n, m2: a, typ: t, kryt: k }); }, 'Uloženo'); };
  $('up-x').onclick = () => { zavri(); zmena(() => { S.mista = S.mista.filter(x => x.id !== id); S.vys = S.vys.filter(v => v.m !== id); }, m.nazev + ' smazáno'); };
}
function dPridat() {
  let t = 'bed', n = 1; const k = () => { const T = TYPY[t];
    list('Nový záhon nebo truhlík', '', `<div class="ch" style="--b:var(--g2);--t:#fff">${Object.entries(TYPY).map(([x, q]) => `<button type="button" data-tp="${x}" class="${x === t ? 'on' : ''}">${q.n}</button>`).join('')}</div>
      <div class="dv"><label>Délka v metrech<input id="pr-w" inputmode="decimal" value="${cz(T.w, 2)}"></label><label>Šířka v metrech<input id="pr-h" inputmode="decimal" value="${cz(T.h, 2)}"></label></div>
      <div class="po"><span style="font-weight:600;margin-right:auto">Počet stejných</span><button type="button" id="pr-m" aria-label="Méně">−</button><b id="pr-n">${n}</b><button type="button" id="pr-p" aria-label="Více">+</button></div>
      <label style="display:flex;align-items:center;gap:10px"><input type="checkbox" id="pr-k" style="width:24px;min-height:24px" ${T.kryt ? 'checked' : ''}>Neprší sem (balkon, fólie)</label><button type="button" class="bt w1" id="pr-a">Přidat</button>`);
    $('dlg').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { t = b.dataset.tp; k(); }); $('pr-m').onclick = () => { n = Math.max(1, n-1); $('pr-n').textContent = n; }; $('pr-p').onclick = () => { n = Math.min(60, n+1); $('pr-n').textContent = n; };
    $('pr-a').onclick = () => { const w = parseFloat($('pr-w').value.replace(',', '.')), h = parseFloat($('pr-h').value.replace(',', '.')); if (!(w > 0 && h > 0)) return toast('Zadej délku i šířku.'); const kr = $('pr-k').checked ? 1 : 0; zavri(); if (S.demo) S = Object.assign(prazdny(), { tema: S.tema, misto: S.misto, pocasi: S.pocasi });
      tab = 'zahrada'; zmena(() => { let i = Math.max(0, ...S.mista.filter(m => m.typ === t).map(m => +(m.nazev.match(/(\d+)$/) || [0,0])[1])); for (let q = 0; q < n; q++) S.mista.push({ id: uid() + q, nazev: TYPY[t].n + ' ' + (++i), typ: t, m2: Math.round(w * h * 100) / 100, kryt: kr }); }, 'Přidáno: ' + n); }; }; k();
}
function dZasadit(ids) {
  const ms = S.mista.filter(m => ids.includes(m.id)), D = dnesISO(); let q = '';
  const verd = PLODINY.map(c => { const od = termin(S, c, D); let nej = { ok: 3 }, sp = 0; for (const m of ms) { const v = vhodnost(S, m, c, od); if (v.ok < 2) sp++; if (v.ok < nej.ok) nej = v; } return { c, od, ok: nej.ok === 3 ? 2 : nej.ok, proc: nej.proc, sp }; }).filter(x => x.od).sort((a,b) => b.ok - a.ok || (a.od < b.od ? -1 : 1) || a.c.n.localeCompare(b.c.n, 'cs'));
  const s = () => verd.filter(x => !q || bezD(x.c.n).includes(q)).map((x) => `<button type="button" class="pk ${x.ok === 0 ? 'n' : ''}" data-zc="${x.c.id}">${zn(x.c)}<span><b>${esc(x.c.n)}</b>${x.proc ? `<small>${esc(x.proc)}${ms.length > 1 && x.sp < ms.length ? ' (' + x.sp + ' z ' + ms.length + ')' : ''}</small>` : ''}</span><span>${zpusob(x.c) === 's' ? 'výsev' : 'ven'} ${datum(x.od)}</span></button>`).join('') || '<p class="nic">Tuhle plodinu nemám.</p>';
  list('Co zasadit?', nazvy(S, ids), `<input id="za-q" type="search" placeholder="Hledat" aria-label="Hledat plodinu" autocomplete="off"><div id="za-s">${s()}</div>`);
  const nav = () => $('za-s').querySelectorAll('[data-zc]').forEach(b => b.onclick = () => dTermin(ms, P[b.dataset.zc])); nav(); $('za-q').oninput = (e) => { q = bezD(e.target.value); $('za-s').innerHTML = s(); nav(); };
}
function dTermin(ms, c) {
  const D = dnesISO(); let zp = zpusob(c), od = termin(S, c, D, zp) || D, m2 = null; const bed = ms.length === 1 && !nadoba(ms[0]);
  if (bed) m2 = Math.min(Math.round((volneM2(S, ms[0], od, novaVys(S, ms[0], c, od, zp).do) || ms[0].m2) * 10) / 10, ms[0].m2);
  const k = () => {
    const vs = ms.map(m => novaVys(S, m, c, od, zp, m2)), v = vs[0], n = vs.reduce((a, x) => a + x.n, 0), kol = ms.map(m => [m, kolize(S, m, c, od)]).filter(x => x[1]), pl = ms.filter((m, i) => volneM2(S, m, od, vs[i].do) < (vs[i].m2 || m.m2) * .95), vel = ms.filter(m => vhodnost(S, m, c).ok === 0);
    list(c.n, nazvy(S, ms.map(m => m.id)), `${c.sow.length && c.plant.length ? `<div class="pr" style="justify-self:start">${[['p','Sazenice'],['s','Semínka']].map(([a, t]) => `<button type="button" data-zp="${a}" class="${a === zp ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}
      <div class="dv"><label>${zp === 's' ? 'Datum výsevu' : 'Datum výsadby'}<input type="date" id="te-d" value="${od}"></label>${bed ? `<label>Plocha z ${cz(ms[0].m2)} m²<input id="te-m" inputmode="decimal" value="${cz(m2)}"></label>` : ''}</div>
      <dl class="fk">${v.pre ? `<dt>Doma vysít</dt><dd>${datumR(v.pre)}</dd>` : ''}${v.hs ? `<dt>Sklizeň</dt><dd>${datumR(v.hs)} až ${datumR(v.do)}</dd>` : ''}<dt>Rostlin</dt><dd>${cz(n, 0)}, rozestup ${esc(c.roz)}</dd></dl>
      ${kol.length ? `<div class="vr">Po čeledi ${esc(c.cel.toLowerCase())} (${esc(kol[0][1].c.k)}, ${kol[0][1].rok}) počkej tři roky, jinak hrozí choroby z půdy. ${ms.length > 1 ? 'Týká se: ' + esc(nazvy(S, kol.map(x => x[0].id))) + '.' : ''}</div>` : ''}${vel.length ? `<div class="vr">Potřebuje víc místa, než tu je.</div>` : ''}${pl.length ? `<div class="vr">V té době je obsazeno: ${esc(nazvy(S, pl.map(m => m.id)))}.</div>` : ''}
      <div class="rada"><button type="button" class="bt" id="te-a">Uložit do plánu</button>${od <= D ? '<button type="button" class="bt sd" id="te-n">Už to tam roste</button>' : ''}<button type="button" class="lnk" id="te-z">Jiná plodina</button></div>`);
    $('dlg').querySelectorAll('[data-zp]').forEach(b => b.onclick = () => { zp = b.dataset.zp; od = termin(S, c, D, zp) || od; k(); }); $('te-d').onchange = (e) => { if (/^\d{4}-/.test(e.target.value)) { od = e.target.value; k(); } }; if (bed) $('te-m').onchange = (e) => { const a = parseFloat(e.target.value.replace(',', '.')); if (a > 0) m2 = Math.min(a, ms[0].m2); k(); };
    const jo = (r) => { zavri(); zmena(() => { if (r) vs.forEach(x => { x.st = 'roste'; x.preOk = 1; }); S.vys.push(...vs); if (r) S.log.push({ id: uid(), d: od, typ: zp === 's' ? 'vysev' : 'vysadba', c: c.id, m: ms.map(m => m.id) }); }, c.k + ': ' + ms.length + ' ' + mn(ms.length, 'místo', 'místa', 'míst')); };
    $('te-a').onclick = () => jo(0); if ($('te-n')) $('te-n').onclick = () => jo(1); $('te-z').onclick = () => dZasadit(ms.map(m => m.id));
  }; k();
}
function dNavrh() {
  if (!S.mista.length) return dPridat(); const vy = new Set(['rajce','salat','redkvicka','mrkev','fazole','kedluben']), D = dnesISO();
  const k1 = () => { list('Co chceš pěstovat?', 'Rozdělím to na místa a termíny za tebe.', `${chipy(vy)}<button type="button" class="bt w1" id="na-a">Navrhnout</button>`);
    $('dlg').querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const j = b.dataset.j; vy.has(j) ? vy.delete(j) : vy.add(j); b.classList.toggle('on', vy.has(j)); b.setAttribute('aria-pressed', vy.has(j)); }); $('na-a').onclick = () => { if (vy.size) k2(); else toast('Vyber aspoň jednu plodinu.'); }; };
  const k2 = () => {
    const Z = Object.assign({}, S, { vys: S.vys.filter(v => v.st !== 'plan') }), N = navrh(Z, [...vy], D), g = {}; N.forEach(v => { const k = v.c + v.od; (g[k] = g[k] || { v, m: [] }).m.push(v.m); });
    const chybi = [...vy].filter(c => !N.some(v => v.c === c)), stary = S.vys.some(v => v.st === 'plan');
    list('Takhle bych to udělal', '', `<div>${Object.values(g).sort((a,b) => a.v.od < b.v.od ? -1 : 1).map(({ v, m }) => `<div class="ud"><b>${datum(v.od)}</b><i style="background:${P[v.c].b}"></i><span><b>${esc(P[v.c].n)}</b><small>${esc(nazvy(S, m))}, sklizeň od ${datum(v.hs)}</small></span></div>`).join('') || '<p class="nic">Pro tenhle výběr není volné vhodné místo.</p>'}</div>${chybi.length ? `<div class="vr">Nevešlo se: ${esc(chybi.map(c => P[c].k).join(', '))}</div>` : ''}${stary && N.length ? '<p style="color:var(--mu)">Nahradí dosavadní plán. Co už roste, zůstane.</p>' : ''}
      <div class="rada">${N.length ? '<button type="button" class="bt" id="n2-a">Uložit plán</button>' : ''}<button type="button" class="bt sd" id="n2-z">Změnit výběr</button></div>`);
    if ($('n2-a')) $('n2-a').onclick = () => { zavri(); tab = 'kalendar'; kalRezim = 'bude'; zmena(() => { S.vys = Z.vys.concat(N); }, 'Plán je hotový'); }; $('n2-z').onclick = k1;
  }; k1();
}
function dZapis(ids) {
  let foto = null;
  list('Poznámka', ids && ids.length ? nazvy(S, ids) : '', `<label>Co se dělo<textarea id="zp-t"></textarea></label><div class="dv"><label>Datum<input type="date" id="zp-d" value="${dnesISO()}" max="${dnesISO()}"></label><button type="button" class="bt sd" id="zp-f">${ik('foto')}Přidat fotku</button></div><input type="file" accept="image/*" id="zp-i" hidden><div class="fo" id="zp-n"></div><button type="button" class="bt w1" id="zp-a">Uložit</button>`);
  $('zp-f').onclick = () => $('zp-i').click(); $('zp-i').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { foto = await zmensi(f); $('zp-n').innerHTML = '<img alt="Vybraná fotka">'; $('zp-n').firstChild.src = foto; } catch (x) { toast('Tuhle fotku neumím otevřít.'); } };
  $('zp-a').onclick = async () => { const t = $('zp-t').value.trim(), d = $('zp-d').value || dnesISO(); if (!t && !foto) return toast('Napiš větu nebo přidej fotku.'); let f; if (foto) { f = uid(); try { await fotoUloz(f, foto); } catch (e) { return toast('Fotku se nepodařilo uložit.'); } } zavri(); denRok = d.slice(0,4); zmena(() => S.log.push(Object.assign({ id: uid(), d, typ: f ? 'foto' : 'pozn', m: ids || [] }, t ? { t } : {}, f ? { f } : {})), 'Zapsáno'); };
}
function dDest() {
  list('Napršelo', 'Údaj ze srážkoměru má přednost před modelem.', `<div class="dv"><label>Milimetrů<input id="de-n" inputmode="decimal" autocomplete="off"></label><label>Den<input type="date" id="de-d" value="${dnesISO()}" max="${dnesISO()}"></label></div><button type="button" class="bt w1" id="de-a">Uložit</button>`);
  $('de-a').onclick = () => { const n = parseFloat($('de-n').value.replace(',', '.')), d = $('de-d').value; if (!(n >= 0) || !d) return toast('Zadej milimetry, klidně nulu.'); zavri(); zmena(() => { S.log = S.log.filter(l => !(l.typ === 'dest' && l.d === d)); S.log.push({ id: uid(), d, typ:'dest', kolik: n, m: [] }); }, 'Zapsáno ' + cz(n) + ' mm'); };
}
function dVlastni() {
  list('Vlastní úkol', '', `<label>Co<input id="vl-t" autocomplete="off"></label><label>Kdy<input type="date" id="vl-d" value="${dnesISO()}"></label><button type="button" class="bt w1" id="vl-a">Přidat</button>`);
  $('vl-a').onclick = () => { const t = $('vl-t').value.trim(); if (!t) return toast('Napiš, co je potřeba.'); const d = $('vl-d').value || dnesISO(); zavri(); zmena(() => S.ukoly.push({ id: uid(), t, d }), 'Přidáno na ' + datum(d)); };
}
/* porada nad rostlinou, jen kde je k dispozici Claude */
let AI = null;
async function dPorada(id) {
  const m = S.mista.find(x => x.id === id), vs = roste(S, id); let foto = null, lim = {}; try { lim = await AI.limits(); } catch (e) {}
  list('Co mu je?', m.nazev, `<label>Co vidíš<textarea id="ai-t" placeholder="Žluté spodní listy, hnědé skvrny…"></textarea></label>${lim.images ? `<button type="button" class="bt sd" id="ai-f">${ik('foto')}Přidat fotku</button><input type="file" accept="image/*" id="ai-i" hidden><div class="fo" id="ai-n"></div>` : ''}<button type="button" class="bt w1" id="ai-a">Zeptat se</button><div class="odp" id="ai-o" hidden aria-live="polite"></div>`);
  if (lim.images) { $('ai-f').onclick = () => $('ai-i').click(); $('ai-i').onchange = (e) => { foto = e.target.files[0] || null; if (foto) { $('ai-n').innerHTML = '<img alt="Vybraná fotka">'; $('ai-n').firstChild.src = URL.createObjectURL(foto); } }; }
  $('ai-a').onclick = async () => {
    const t = $('ai-t').value.trim(), o = $('ai-o'); if (!t && !foto) return toast('Popiš, co vidíš, nebo přidej fotku.'); $('ai-a').disabled = true; o.hidden = false; o.textContent = 'Přemýšlím…'; const D = dnesISO(), w = voda(S, m, D);
    const p = 'Jsi zkušený český zahradník. Odpověz česky, prostým textem bez nadpisů a odrážek, do 110 slov: nejpravděpodobnější příčina, jak si ji ověřit, co udělat dnes. Když si nejsi jistý, řekni to. Nejmenuj konkrétní chemické přípravky, případně odkaž na registr ÚKZÚZ.\nMísto: ' + (TYPY[m.typ] || TYPY.bed).n + ' ' + m.m2 + ' m2' + (m.kryt ? ', pod krytem' : '') + '. Datum: ' + D + '. Roste: ' + (vs.map(v => P[v.c].n + ' od ' + v.od).join(', ') || 'neuvedeno') + '. Zálivka naposledy: ' + ((S.log.filter(l => l.typ === 'zaliv' && l.m.includes(id)).map(l => l.d).sort().pop()) || 'nezapsána') + (w ? '. Odhad deficitu vody ' + Math.round(w.D) + ' mm z ' + Math.round(w.taw) : '') + '.\nPěstitel píše: ' + (t || '(jen fotka)');
    try { const r = await AI(p, Object.assign({ onText: ({ text }) => { o.textContent = text; } }, foto ? { images: [foto] } : {})); o.textContent = r.text; const b = document.createElement('button'); b.type = 'button'; b.className = 'bt sd'; b.textContent = 'Uložit do deníku'; b.onclick = () => { zavri(); zmena(() => pisLog({ typ:'pozn', m:[id], t: r.text }), 'Uloženo'); }; o.after(b); }
    catch (e) { o.textContent = e && e.code === 'rate_limited' ? 'Teď je toho moc, zkus to za chvíli.' : 'Odpověď se nepodařilo získat.'; } $('ai-a').disabled = false;
  };
}

/* ---------- nastavení, zálohy, aktualizace ---------- */
async function dejSoubor(jm, data, typ) {
  if (window.KozaNative && KozaNative.ulozSoubor) { const r = KozaNative.ulozSoubor(jm, typ, data); return toast(r === 'OK' ? 'Uloženo do Stažených souborů' : 'Soubor se neuložil.'); }
  try { const d = window.claude && claude.use && await claude.use('downloads'); if (d) { await d.save({ filename: jm, data }); return; } } catch (e) { return toast('Soubor se neuložil.'); }
  const a = document.createElement('a'); a.href = 'data:' + typ + ';charset=utf-8,' + encodeURIComponent(data); a.download = jm; document.body.appendChild(a); a.click(); a.remove();
}
async function zaloha() { const f = {}; for (const l of S.log) if (l.f) { const d = await fotoNacti(l.f); if (d) f[l.f] = d; } dejSoubor('trpaslik-' + dnesISO() + '.json', JSON.stringify(Object.assign({}, S, { pocasi: null, fotky: f })), 'application/json'); }
function ics() {
  const E = udalosti(S, dnesISO(), plus(dnesISO(), 365)), e = (s) => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), d = (x) => x.replace(/-/g, ''); if (!E.length) return toast('V plánu zatím nic není.');
  dejSoubor('trpaslik-kalendar.ics', ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Trpaslik//CS'].concat(E.flatMap((x, i) => ['BEGIN:VEVENT','UID:' + d(x.d) + '-' + i + '@trpaslik','DTSTAMP:' + d(dnesISO()) + 'T000000Z','DTSTART;VALUE=DATE:' + d(x.d),'DTEND;VALUE=DATE:' + d(plus(x.d, 1)),'SUMMARY:' + e(x.t),'DESCRIPTION:' + e(x.m.length ? nazvy(S, x.m) : ''),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:' + e(x.t),'TRIGGER:PT7H','END:VALARM','END:VEVENT']), 'END:VCALENDAR').join('\r\n'), 'text/calendar');
}
function dObec() {
  list('Kde máš zahradu?', '', `<p>Podle počasí ti řeknu, kdy zalít a kdy přijde mráz.</p><div class="dv ob"><label>Obec<input id="ob-q" value="${esc(S.misto ? S.misto.nazev : '')}" autocomplete="off"></label><button type="button" class="bt" data-a="hledejObec">Najít</button></div><div id="ob-v"></div>
    <label>Nadmořská výška<select id="ob-a">${['do 350 m','350 až 550 m','nad 550 m'].map((t, i) => `<option value="${i}" ${i === S.vyska ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${hint('Výš se sází o týden až dva později.')}`);
  $('ob-a').onchange = (e) => { S.vyska = +e.target.value; uloz(); };
}
function dImport() {
  const st = stareVTelefonu();
  list('Nahrát zahradu', '', `${st ? '<button type="button" class="bt w1" id="im-t">Převzít z Trpaslíka v tomhle telefonu</button>' : ''}<p>Ve starém Trpaslíkovi: Nastavení, Uložit zálohu. Soubor .json pak vyber tady. Převedou se místa, plodiny, zápisy, sklizně i fotky.</p><label>Soubor se zálohou<input type="file" accept="application/json,.json" id="im-f"></label><p style="color:var(--mu);font-size:14px">Nahradí to, co je v aplikaci teď.</p>`);
  if (st) $('im-t').onclick = () => nahraj(st); $('im-f').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { await nahraj(JSON.parse(await f.text())); } catch (x) { toast('Tohle není záloha Trpaslíka.'); } };
}
const AKT = 'https://raw.githubusercontent.com/Jedn0ta/koza_update/main/';
const most = () => (window.KozaNative && typeof KozaNative.ulozAktualizaci === 'function') ? KozaNative : null;
function dNast() {
  list('Nastavení', 'Trpaslík ' + VERZE, `${window.KozaNative && KozaNative.upozorneni ? `<button type="button" class="bt sd" id="na-p">Ranní připomínka: ${S.upo ? 'zapnutá' : 'vypnutá'}</button>` : ''}<div class="pr" style="justify-self:start" role="group" aria-label="Vzhled">${[['','Podle telefonu'],['light','Světlý'],['dark','Tmavý']].map(([k, t]) => `<button type="button" data-th="${k}" class="${S.tema === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div style="display:grid;gap:8px"><button type="button" class="bt sd" data-a="obec">Obec a výška: ${esc(S.misto ? S.misto.nazev : 'nezadáno')}</button><button type="button" class="bt sd" id="na-z">Uložit zálohu</button><button type="button" class="bt sd" data-a="import">Nahrát zálohu</button>${most() ? '<button type="button" class="bt" id="na-u">Aktualizovat</button>' : ''}<button type="button" class="bt z" id="na-x">Začít od nuly</button></div>
    <p style="font-size:14px;color:var(--mu)">Počasí Open-Meteo (CC BY 4.0). Potřeba vody podle FAO-56. Tlak plísně podle Hutton Criteria. ${DB && !DBchyba ? 'Zahrada se ukládá i k tvému účtu, fotky zůstávají v tomhle zařízení.' : 'Všechno zůstává v tomhle zařízení, občas si ulož zálohu.'}</p>`);
  $('dlg').querySelectorAll('[data-th]').forEach(b => b.onclick = () => { S.tema = b.dataset.th; uloz(); kresli(); dNast(); }); $('na-z').onclick = zaloha;
  $('na-x').onclick = () => potvrd('Smazat celou zahradu?', 'Zmizí místa, plán i deník. Vrátit to jde jen ze zálohy.', 'Smazat', () => { S = Object.assign(prazdny(), { tema: S.tema, misto: S.misto, pocasi: S.pocasi, vyska: S.vyska, sync: S.sync }); uloz(); start = null; jdi('dnes'); });
  if ($('na-p')) $('na-p').onclick = () => { S.upo = S.upo ? 0 : 1; if (S.upo) KozaNative.povolUpozorneni(); uloz(); dNast(); };
  if (most()) $('na-u').onclick = async () => { const b = $('na-u'); b.disabled = true; b.textContent = 'Hledám…'; try { const j = JSON.parse(await httpGet(AKT + 'nova.json?t=' + Date.now(), 'application/json')); if (!(j.cislo > CISLO_VERZE)) { b.textContent = 'Máš nejnovější verzi'; return; } b.textContent = 'Stahuji ' + j.verze + '…'; const h = await httpGet(AKT + 'nova.html?t=' + Date.now(), 'text/html'); if (h.length < 20000 || h.indexOf('KOZA_APP') < 0) throw 0; const r = most().ulozAktualizaci(JSON.stringify({ cislo: j.cislo|0, verze: String(j.verze), popis: String(j.popis || ''), kdy: dnesISO() }), h); if (r !== 'OK') throw 0; most().restart(); } catch (e) { b.disabled = false; b.textContent = 'Nepovedlo se, zkusit znovu'; } };
}


/* ranní připomínka: telefon dostane texty na 14 dní dopředu a ukáže je v 7 ráno */
function pripominky() {
  if (!window.KozaNative || !KozaNative.upozorneni) return; const o = {}, D = dnesISO();
  if (S.upo && !S.demo) for (let i = 0; i < 14; i++) { const d = plus(D, i), U = ukoly(S, d).filter(u => u.p < 5 && !u.stop); if (U.length) o[d] = U.slice(0, 3).map(u => u.t + (u.m.length ? ' (' + nazvy(S, u.m) + ')' : '')).join(', ') + (U.length > 3 ? ' a další' : ''); }
  try { KozaNative.upozorneni(JSON.stringify(o)); } catch (e) {}
}
function dPripomenout() { list('Připomenout ráno práci?', '', '<p>V 7 ráno ti napíšu, co je potřeba. Jen když něco je.</p><button type="button" class="bt w1" id="pp-a">Ano, připomínat</button><button type="button" class="bt sd w1" data-zavri>Ne</button>'); $('pp-a').onclick = () => { S.upo = 1; KozaNative.povolUpozorneni(); uloz(); zavri(); }; }
/* tlačítko Zpět v telefonu */
window.trpaslikZpet = () => { if ($('dlg').open) { zavri(); return true; } if (!vlastni() && start && start.k > 1) { start.k--; kresli(); return true; } if (vlastni() && tab !== 'dnes') { jdi('dnes'); return true; } return false; };
async function hledejObec() {
  const q = $('ob-q').value.trim(), v = $('ob-v'); if (!q) return; v.textContent = 'Hledám…';
  try { const r = await najdiObec(q); if (!r.length) { v.textContent = 'Nenašel jsem. Zkus větší obec poblíž.'; return; }
    v.innerHTML = r.map((x, i) => `<button type="button" class="nk" data-o="${i}"><span class="tx"><b>${esc(x.name)}</b><small>${esc([x.admin2, x.admin1, x.country_code !== 'CZ' ? x.country : ''].filter(Boolean).join(', '))}</small></span></button>`).join('');
    v.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { const x = r[+b.dataset.o]; S.misto = { nazev: x.name, lat: +x.latitude, lon: +x.longitude }; if (x.elevation) S.vyska = x.elevation > 550 ? 2 : x.elevation > 350 ? 1 : 0; if (vlastni()) { uloz(); zavri(); } kresli(); await nactiPocasi(1); if (vlastni()) kresli(); toast(pocStav === 'ok' ? 'Počasí pro ' + x.name : 'Počasí se nenačetlo'); });
  } catch (e) { v.innerHTML = '<div class="vr"></div>'; v.firstChild.textContent = window.claude ? 'V náhledu na claude.ai to nejde. V telefonu se počasí načte.' : 'Není spojení. Zkus to později.'; }
}

/* ---------- ovládání ---------- */
const AKCE = { pridat: dPridat2, svou: () => { S = Object.assign(prazdny(), { tema: S.tema, misto: S.misto, pocasi: S.pocasi }); start = novyStart(); try { localStorage.removeItem(KLIC); } catch (e) {} kresli(); scrollTo(0, 0); }, ukazka: () => { ukazka(); jdi('dnes'); }, import: dImport, obec: () => S.misto && !zive(S) ? nactiPocasi(1).then(() => { kresli(); if (pocStav !== 'ok') dObec(); }) : dObec(), hledejObec, navrh: dNavrh, misto: dPridat, nakup: dNakup, ics, celyplan: () => { kalRezim = 'bude'; jdi('kalendar'); } };
document.addEventListener('click', (e) => {
  if (e.target === $('dlg')) return zavri(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset, y = scrollY;
  if (d.zavri != null) return zavri(); if (d.t) return jdi(d.t); if (b.id === 'b-nast') return dNast(); if (d.a) return AKCE[d.a]();
  if (d.sn) { const [k, n] = d.sn.split('|'); start.n[k] = Math.max(0, Math.min(60, start.n[k] + +n)); kresli(); return scrollTo(0, y); }
  if (d.sk) { if (d.sk === 'hotovo') return dokonciStart(); start.k = +d.sk; kresli(); return scrollTo(0, 0); }
  if (d.j && !$('dlg').open) { const c = start.c; c.has(d.j) ? c.delete(d.j) : c.add(d.j); kresli(); return scrollTo(0, y); }
  if (d.ok) return splnit(d.ok, d.om); if (d.u) return dUkol(d.u, d.om); if (d.g) return dMisto(d.g.split(',')); if (d.c) return dPlodina(d.c);
  if (d.kr) { kalRezim = d.kr; return kresli(); } if (d.pf) { plFiltr = d.pf; plHled = ''; return kresli(); } if (d.r) { denRok = d.r; return kresli(); }
  if (d.mam) { S.mam[d.mam] = S.mam[d.mam] ? 0 : 1; uloz(); const t = $('dlg').scrollTop; dNakup(); $('dlg').scrollTop = t; return; }
  if (d.lx) return zmena(() => { S.log = S.log.filter(l => l.id !== d.lx); }, 'Zápis smazaný');
  if (d.vx) { const ids = d.vx.split(','), v = S.vys.filter(x => ids.includes(x.id)); zavri(); return zmena(() => { if (v[0].st === 'plan') S.vys = S.vys.filter(x => !v.includes(x)); else v.forEach(x => { x.st = 'konec'; if (!x.do || x.do > dnesISO()) x.do = dnesISO(); }); }, P[v[0].c].k + (v[0].st === 'plan' ? ': zrušeno' : ': ukončeno')); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'pl-q') { plHled = e.target.value; $('pl-s').innerHTML = plSeznam(); } });
$('dlg').addEventListener('close', () => { document.body.appendChild($('toast')); kresli(); });

/* ---------- start ---------- */
$('logo').innerHTML = LOGO + '<span>Trpaslík</span>';
if (!nacti()) { const st = window.KozaNative && stareVTelefonu(); if (st) { try { const r = prevedStare(st); S = r.N; r.fot.forEach(([k, d]) => fotoUloz(k, d).catch(() => {})); if (st.live && st.liveDotaz) S.obecStara = st.liveDotaz; uloz(); } catch (e) { S = prazdny(); } } }
let posledniDen = dnesISO(); setInterval(() => { if (dnesISO() !== posledniDen && !$('dlg').open) { posledniDen = dnesISO(); kresli(); } nactiPocasi(); }, 6e5);
kresli(); nactiPocasi(); pripojVen();
if (window.claude && claude.use) claude.use('sample').then(s => { AI = s || null; }).catch(() => {});
if (window.KozaNative && KozaNative.aktualizaceOk) try { KozaNative.aktualizaceOk(); } catch (e) {}
