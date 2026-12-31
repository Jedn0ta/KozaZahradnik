/* ================= JÁDRO =================
   Čisté výpočty: počasí × místo × plodina × zápisy = co dnes udělat. */
const P = Object.fromEntries(PLODINY.map(c => [c.id, c]));
const TYPY = {
  bed:    { n:'Záhon', mn:'Záhony', w:4, h:1.2 },
  raised: { n:'Vyvýšený záhon', mn:'Vyvýšené záhony', w:2, h:.8 },
  trough: { n:'Truhlík', mn:'Truhlíky', w:.8, h:.25, nad:2 },
  pot:    { n:'Květináč', mn:'Květináče a kýble', w:.4, h:.4, nad:1 },
  sklenik:{ n:'Skleník', mn:'Skleníky', w:3, h:2, kryt:1 }
};
const MES = ['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const MESG = ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
const DNY = ['neděle','pondělí','úterý','středa','čtvrtek','pátek','sobota'];
const DN = ['ne','po','út','st','čt','pá','so'];
const DEN = 864e5;
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const dnesISO = () => iso(new Date());
const num = (s) => { const [y,m,d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m-1, d) / DEN); };
const zN = (n) => new Date(n * DEN).toISOString().slice(0,10);
const plus = (s, n) => zN(num(s) + Math.round(n));
const mezi = (a, b) => num(b) - num(a);
const mes = (s) => +s.slice(5,7);
const dow = (s) => (num(s) + 4) % 7;
const datum = (s) => (+s.slice(8)) + '. ' + mes(s) + '.';
const datumR = (s) => datum(s) + (Math.abs(mezi(dnesISO(), s)) < 300 ? '' : ' ' + s.slice(0,4));
const cz = (n, d=1) => (Math.round(n * 10**d) / 10**d).toLocaleString('cs-CZ');
const mn = (n, a, b, c) => n === 1 ? a : (n >= 2 && n <= 4 ? b : c);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const nadoba = (m) => m.typ === 'trough' || m.typ === 'pot';
const kryte = (m) => !!m.kryt || m.typ === 'sklenik';

/* --- počasí ---
   Živá předpověď z Open-Meteo. Kde není (náhled, bez signálu, vzdálený den),
   nastoupí přibližné měsíční průměry pro ČR a aplikace to přizná. */
const NORM = { /* průměrná teplota, srážky mm/měsíc, výpar mm/den, půda °C */
  t:[-1,0,4,9,13.5,17,18.7,18.3,13.7,8.6,3.6,0], r:[44,38,45,40,69,80,88,78,60,49,44,45],
  e:[.4,.7,1.5,2.6,3.5,4.1,4.2,3.6,2.3,1.2,.6,.4], p:[1,1,5,10,15,19,20.5,20,16,10.5,6,2.5] };
function norma(d) {
  const n = num(d), m = mes(d) - 1, den = +d.slice(8), s = (den - 15) / 30, m2 = (m + (s < 0 ? 11 : 1)) % 12, a = Math.abs(s);
  const L = (k) => NORM[k][m] * (1-a) + NORM[k][m2] * a, t = L('t'), amp = 2.6 + L('e') * .9;
  return { d, min: t - amp, max: t + amp, mm: n % 3 ? 0 : NORM.r[m] / 10, et: L('e'), puda: L('p'), rh: 0, pp: null, norma: 1 };
}
function den(S, d) { const z = S.pocasi && S.pocasi.dny && S.pocasi.dny[d]; return z || norma(d); }
const zive = (S) => !!(S.pocasi && S.pocasi.dny && S.pocasi.dny[dnesISO()]);
function zpracujPredpoved(j) {
  const dny = {}, D = j.daily, H = j.hourly || {};
  D.time.forEach((d, i) => {
    const od = i * 24, sl = (k) => (H[k] || []).slice(od, od + 24).filter(x => x != null), pu = sl('soil_temperature_6cm');
    dny[d] = { d, min: D.temperature_2m_min[i], max: D.temperature_2m_max[i], mm: D.precipitation_sum[i] || 0,
      pp: D.precipitation_probability_max ? D.precipitation_probability_max[i] : null,
      et: D.et0_fao_evapotranspiration[i] == null ? norma(d).et : D.et0_fao_evapotranspiration[i],
      puda: pu.length ? pu.reduce((a,b) => a+b, 0) / pu.length : norma(d).puda,
      rh: sl('relative_humidity_2m').filter(x => x >= 90).length };
    if (dny[d].min == null || dny[d].max == null) delete dny[d];
  });
  return dny;
}

/* --- pěstování --- */
const bezi = (v, d) => v.st !== 'konec' && v.od <= d && (!v.do || v.do >= d);
const vMiste = (S, id) => S.vys.filter(v => v.m === id);
const roste = (S, id) => vMiste(S, id).filter(v => v.st === 'roste');
const planuje = (S, id) => vMiste(S, id).filter(v => v.st === 'plan').sort((a,b) => a.od < b.od ? -1 : 1);
const sklizi = (v, d) => { const c = P[v.c]; return c.tr ? c.har.includes(mes(d)) && mezi(v.od, d) > 60 : d >= v.hs && d <= v.do; };
const zpusob = (c) => c.plant.length ? 'p' : 's';
const posunVysky = (S) => [0, 7, 14][S.vyska || 0];

/* Nejbližší rozumný termín od data E. */
function termin(S, c, E, zp) {
  const M = (zp === 's' && c.sow.length) ? c.sow : (c.plant.length ? c.plant : c.sow);
  let y = +E.slice(0,4), m = mes(E);
  for (let i = 0; i < 15; i++) {
    if (M.includes(m)) {
      const zac = !M.includes(m === 1 ? 12 : m - 1);
      let den0 = zac ? 10 : 1;
      if (m === 5 && c.mr >= 1) den0 = 15;
      let d = plus(y + '-' + String(m).padStart(2,'0') + '-01', den0 - 1 + (zac && m <= 5 ? posunVysky(S) : 0));
      if (d >= E) return d;
      if (mes(E) === m && +E.slice(0,4) === y) return E;
    }
    if (++m > 12) { m = 1; y++; }
  }
  return null;
}
function novaVys(S, m, c, od, zp, m2) {
  zp = zp || zpusob(c); m2 = m2 || m.m2;
  const dny = c.dny + (zp === 's' && c.plant.length && c.pre ? Math.round(c.pre * .6) : 0);
  const hs = c.tr ? null : plus(od, dny);
  return { id: uid(), m: m.id, c: c.id, zp, od, hs, do: c.tr ? null : plus(hs, c.trv), m2,
    pre: zp === 'p' && c.pre && c.sow.length ? plus(od, -c.pre) : null, n: Math.max(1, Math.round(c.hus * m2)), st: 'plan' };
}
function volneM2(S, m, od, doo) {
  const kryje = vMiste(S, m.id).filter(v => v.st !== 'konec' && v.od <= (doo || '9999') && (!v.do || v.do >= od));
  return Math.max(0, m.m2 - kryje.reduce((a, v) => a + (v.m2 || m.m2), 0));
}
/* Osevní postup: stejná čeleď na stejném místě dřív než po třech letech. */
function kolize(S, m, c, od) {
  if (c.tr) return null;
  const y = +od.slice(0,4), out = [];
  vMiste(S, m.id).forEach(v => { const k = P[v.c]; if (k && k.cel === c.cel && !k.tr && v.od < od) out.push([+v.od.slice(0,4), k]); });
  (m.hist || []).forEach(h => { const k = P[h.c]; if (k && k.cel === c.cel) out.push([h.rok, k]); });
  const z = out.filter(x => y - x[0] < 3).sort((a,b) => b[0] - a[0])[0];
  return z ? { rok: z[0], c: z[1] } : null;
}
function vhodnost(S, m, c, od) {
  const t = TYPY[m.typ] || TYPY.bed;
  if (t.nad && c.nad < t.nad) return { ok: 0, proc: 'potřebuje větší prostor' };
  if (c.hus * m.m2 < .6) return { ok: 0, proc: 'potřebuje větší prostor' };
  const k = od && kolize(S, m, c, od);
  if (k) return { ok: 1, proc: k.c.k + ' tu byla čeleď ' + k.c.cel.toLowerCase() + ' v roce ' + k.rok, kol: k };
  return { ok: 2, proc: '' };
}

/* --- vodní bilance ---
   Deficit roste o výpar plodiny (ET0 × Kc), klesá o déšť a zálivku. 1 mm = 1 l/m². */
function zasoba(m, kor) { return m.typ === 'trough' ? 40 : m.typ === 'pot' ? 60 : m.typ === 'raised' ? 48 : Math.min(kor, .6) * 150; }
function kcDne(v, c, d) {
  if (c.tr) return c.kc * (mes(d) >= 4 && mes(d) <= 10 ? .9 : .4);
  const p = mezi(v.od, d) / Math.max(1, mezi(v.od, v.hs));
  return p < .2 ? .55 : p > .7 ? c.kc : .55 + (c.kc - .55) * (p - .2) / .5;
}
const nezalevat = (c, d) => c.hus < .2 || (c.id === 'cesnek' && (mes(d) >= 6 || mes(d) <= 2)) || (c.id === 'cibule' && mes(d) >= 7);
function voda(S, m, d) {
  const vs = roste(S, m.id).filter(v => !nezalevat(P[v.c], d));
  if (!vs.length) return null;
  const kor = Math.max(...vs.map(v => P[v.c].kor)), taw = zasoba(m, kor), raw = taw * .45;
  const zal = S.log.filter(l => l.typ === 'zaliv' && l.m.includes(m.id)), dest = {};
  S.log.filter(l => l.typ === 'dest').forEach(l => { dest[l.d] = l.kolik; });
  const zac = vs.map(v => v.od).sort()[0], od = plus(d, -14) > zac ? plus(d, -14) : zac;
  const podil = Math.min(1, vs.reduce((a, v) => a + (v.m2 || m.m2), 0) / m.m2);
  let D = taw * .15;
  const krok = (x, jenDest) => {
    const w = den(S, x), et = jenDest ? 0 : vs.reduce((a, v) => a + (x >= v.od ? kcDne(v, P[v.c], x) : 0), 0) / vs.length * w.et * (nadoba(m) ? 1.2 : 1);
    const mm = dest[x] != null ? dest[x] : w.mm;
    return et - (kryte(m) || mm < 1 ? 0 : mm * (nadoba(m) ? .6 : .85));
  };
  for (let n = num(od); n <= num(d); n++) {
    const x = zN(n), z = zal.filter(l => l.d === x);
    D = Math.max(0, Math.min(taw, D + krok(x)));
    z.forEach(l => { D = l.l ? Math.max(0, D - l.l / (m.m2 * podil)) : 0; });
  }
  const prsi = Math.max(0, -(krok(plus(d,1), 1) + krok(plus(d,2), 1)));
  const zima = (den(S, d).min + den(S, d).max) / 2 < 5;
  return { D, raw, taw, plocha: m.m2 * podil, litry: Math.min(D, raw * 1.4, nadoba(m) ? 99 : 20) * m.m2 * podil, prsi, treba: !zima && D >= raw && prsi < D * .7, ceka: !zima && D >= raw && prsi >= D * .7 };
}

/* --- úkoly na den d --- */
const nazvy = (S, ids) => {
  const sk = {};
  ids.map(i => S.mista.find(m => m.id === i)).filter(Boolean).forEach(m => {
    const r = m.nazev.match(/^(.*?)\s*(\d+)$/); const k = r ? r[1] : m.nazev; (sk[k] = sk[k] || []).push(r ? +r[2] : null);
  });
  return Object.entries(sk).map(([k, c]) => {
    c = c.filter(x => x != null).sort((a,b) => a-b); if (!c.length) return k;
    const us = []; let a = c[0], b = a;
    for (const x of c.slice(1).concat(NaN)) { if (x === b + 1) { b = x; continue; } us.push(a === b ? '' + a : (b === a+1 ? a + ', ' + b : a + '–' + b)); a = b = x; }
    return k + '\u00a0' + us.join(', ');
  }).join(', ');
};
const SKL_INT = { 'Listová': 6, 'Plodová': 3, 'Luskovina': 4, 'Bylinka': 12, 'Kořenová': 7, 'Ovoce': 3, 'Cibulová': 7 };
const OBECNE = {
  1:['Zkus klíčivost starého osiva','Deset semínek na vlhký ubrousek. Když vyklíčí míň než pět, kup nové.'],
  2:['Umyj truhlíky a květináče','Na stěnách přežívají choroby z loňska.'],
  3:['Vyměň horní vrstvu substrátu v nádobách','Stačí pět centimetrů, zbytek promíchej s kompostem.'],
  4:['Připrav netkanou textilii','Ať je po ruce, až přijde noční mráz.'],
  5:['Přivykej sazenice venku','Týden předem, každý den o něco déle.'],
  6:['Zamulčuj holou půdu','Míň zalévání a míň plevele.'],
  7:['Vysej podzimní zeleninu','Po hrášku, salátu a česneku je teď místo.'],
  8:['Objednej sadbu česneku a jahod','Dobré odrůdy v září docházejí.'],
  9:['Zasej zelené hnojení na prázdné záhony','Hořčice nebo svazenka udrží živiny v půdě.'],
  10:['Shrabej zdravé listí do kompostu','Napadené listí kompost nezachrání, patří pryč.'],
  11:['Vypusť venkovní rozvod vody','Mráz roztrhne kohoutek i hadici.'],
  12:['Projdi letošní zápisy','Co se povedlo, dej do plánu znovu.'] };

function ukoly(S, d) {
  const U = {}, M = Object.fromEntries(S.mista.map(m => [m.id, m]));
  const pridej = (key, o, mid, v) => {
    if (S.hotovo[key]) return;
    const u = U[key] = U[key] || Object.assign({ key, m: [], v: [], l: 0 }, o);
    if (mid && !u.m.includes(mid)) u.m.push(mid); if (v) u.v.push(v.id); return u;
  };
  const ziv = zive(S);
  /* mráz a choroby jen ze skutečné předpovědi */
  if (ziv) for (const v of S.vys) {
    const m = M[v.m]; if (!m || v.st !== 'roste') continue; const c = P[v.c];
    for (let i = 0; i < 6; i++) {
      const x = plus(d, i), w = den(S, x); if (w.norma) break;
      if (w.min <= c.mr + 1 && !kryte(m)) {
        pridej('mraz|' + x + '|' + c.id, { typ:'mraz', p:0, c:c.id, t:'Přikrýt: ' + c.k, proc:'V noci na ' + DN[dow(x)] + ' ' + datum(x) + ' bude ' + cz(w.min,0) + ' °C, snese ' + c.mr + ' °C.', z:'předpověď' }, m.id, v); break; }
    }
    if ((c.id === 'rajce' || c.id === 'brambory') && !kryte(m)) for (let i = -1; i < 4; i++) {
      const a = den(S, plus(d,i)), b = den(S, plus(d,i+1));
      if (!a.norma && !b.norma && a.min >= 10 && b.min >= 10 && a.rh >= 6 && b.rh >= 6) {
        pridej('plisen|' + c.id + '|' + Math.floor(num(d)/7), { typ:'nemoc', p:1, c:c.id, t:'Zkontrolovat plíseň: ' + c.k, proc:'Dva dny po sobě teplo a vlhko nad 90\u00a0%. Otrhej spodní listy, zalévej jen ke kořenům.', z:'vlhkost z předpovědi' }, m.id, v); break; }
    }
  }
  /* voda */
  for (const m of S.mista) {
    const w = voda(S, m, d); if (!w || !w.treba) continue;
    const u = pridej('voda|' + m.typ + '|' + d, { typ:'zaliv', p:2, t:'Zalít', proc:'', z: ziv ? 'déšť a výpar' : 'odhad z průměrů' }, m.id); if (u) { u.l += w.litry; u.pl = (u.pl || 0) + w.plocha; }
  }
  for (const v of S.vys) {
    const m = M[v.m], c = P[v.c]; if (!m || !c || v.st === 'konec') continue;
    const w = den(S, d);
    if (v.st === 'plan') {
      if (v.pre && !v.preOk && d >= plus(v.pre, -2) && d < v.od)
        pridej('pre|' + c.id + '|' + v.pre, { typ:'pre', p:4, c:c.id, t:'Vysít doma: ' + c.k, proc:'Ven půjde ' + datum(v.od) + ' ' + (c.hl ? 'Hloubka ' + c.hl + '.' : ''), z:'plán' }, m.id, v);
      if (d >= plus(v.od, -2)) {
        let stop = '';
        if (v.zp === 's' && !kryte(m) && w.puda < c.tp) stop = 'Půda má ' + cz(w.puda,0) + ' °C, potřebuje ' + c.tp + ' °C.';
        else if (c.mr >= 0 && !kryte(m)) for (let i = 0; i < 7; i++) { const q = den(S, plus(d,i)); if (!q.norma && q.min <= c.mr + 1) { stop = datum(q.d) + ' má být ' + cz(q.min,0) + ' °C.'; break; } }
        pridej('ven|' + c.id + '|' + v.od + v.zp, { typ: v.zp === 's' ? 'vysev' : 'vysadba', p: stop ? 7 : 3, stop, c:c.id,
          t: (stop ? 'Počkat: ' : v.zp === 's' ? 'Vysít: ' : 'Vysadit: ') + c.k, proc: stop || 'Rozestup ' + c.roz + '.', z: stop ? (w.norma ? 'průměrná teplota půdy' : 'předpověď') : 'plán' }, m.id, v);
      }
      if (mezi(d, v.od) < 45 && v.od >= d) c.uk.forEach((u, i) => { if (u[0] === mes(d) && /kompost|prorýt|připravit|zarýt|nahrabat/i.test(u[1])) pridej('uk|' + c.id + '|' + i + '|' + d.slice(0,7), { typ:'pece', p:5, c:c.id, t:c.k + ': ' + u[1].toLowerCase(), proc:'Na záhon jde ' + datum(v.od), z:'plán' }, m.id, v); });
      continue;
    }
    if (sklizi(v, d)) {
      const l = S.log.filter(x => x.typ === 'skliz' && x.m.includes(m.id) && x.c === c.id).map(x => x.d).sort().pop();
      if (!l || mezi(l, d) >= SKL_INT[c.kat]) pridej('skl|' + c.id + '|' + Math.floor(num(d) / SKL_INT[c.kat]), { typ:'skliz', p:3, c:c.id, t:'Sklidit: ' + c.k, proc: c.tr ? 'Teď je v sezóně.' : 'Sklizeň do ' + datum(v.do), z: c.tr ? 'sezóna' : mezi(v.od, d) + ' dní od ' + (v.zp === 's' ? 'výsevu' : 'výsadby') }, m.id, v);
    } else if (!c.tr && d > v.do) pridej('uklid|' + c.id + '|' + v.do, { typ:'uklid', p:4, c:c.id, t:'Uklidit po sklizni: ' + c.k, proc:'Uvolní se místo pro další plodinu.', z:'plán' }, m.id, v);
    /* hnojení podle nároků */
    if (c.nar >= 2 && mes(d) >= 4 && mes(d) <= 9 && c.hus >= .2 && mezi(v.od, d) >= 28 && (c.tr || d < plus(v.do, -14)) && !(c.id === 'cesnek' && mes(d) > 5)) {
      const int = (c.nar === 3 ? 21 : 35) * (nadoba(m) ? .67 : 1);
      const l = S.log.filter(x => x.typ === 'hnoj' && x.m.includes(m.id)).map(x => x.d).sort().pop();
      if (!l || mezi(l, d) >= int) { const u = pridej('hnoj|' + Math.floor(num(d) / 14), { typ:'hnoj', p:5, t:'Přihnojit', proc:'', z:'nároky plodin', cs:[] }, m.id, v);
        if (u && !u.cs.includes(c.k)) { u.cs.push(c.k); u.proc = u.cs.join(', ') + (nadoba(m) ? '. V nádobách živiny rychle dojdou.' : ''); } }
    }
    c.uk.forEach((u, i) => { if (u[0] === mes(d) && mezi(v.od, d) > 10 && !/kompost|prorýt|připravit/i.test(u[1])) pridej('uk|' + c.id + '|' + i + '|' + d.slice(0,7), { typ:'pece', p:6, c:c.id, t:c.k + ': ' + u[1].charAt(0).toLowerCase() + u[1].slice(1), proc:'', z:MES[mes(d)-1] }, m.id, v); });
  }
  S.ukoly.forEach(u => { if (!u.ok && u.d <= d) U['vl|' + u.id] = { key:'vl|' + u.id, typ:'vlastni', p:3, t:u.t, proc: u.d < d ? 'Od ' + datum(u.d) : '', z:'tvůj úkol', m:[], v:[], l:0, uid:u.id }; });
  const o = OBECNE[mes(d)]; pridej('ob|' + d.slice(0,7), { typ:'pece', p:8, t:o[0], proc:o[1], z:MES[mes(d)-1] });
  return Object.values(U).sort((a,b) => a.p - b.p || b.m.length - a.m.length);
}

/* --- co je naplánované v rozmezí (kalendář) --- */
function udalosti(S, od, doo) {
  const E = {}, je = (x) => x && x >= od && x <= doo;
  const add = (k, d, typ, c, t, m) => { const e = E[k] = E[k] || { d, typ, c, t, m: [] }; if (m && !e.m.includes(m)) e.m.push(m); };
  for (const v of S.vys) {
    if (v.st === 'konec') continue; const c = P[v.c]; if (!c) continue;
    if (v.st === 'plan') { if (!v.preOk && je(v.pre)) add('p' + v.c + v.pre, v.pre, 'pre', v.c, 'Vysít doma: ' + c.k, v.m); if (je(v.od)) add('o' + v.c + v.od + v.zp, v.od, v.zp === 's' ? 'vysev' : 'vysadba', v.c, (v.zp === 's' ? 'Vysít: ' : 'Vysadit: ') + c.k, v.m); }
    if (je(v.hs)) add('h' + v.c + v.hs, v.hs, 'skliz', v.c, 'Začíná sklizeň: ' + c.k, v.m);
    if (je(v.do)) add('d' + v.c + v.do, v.do, 'uklid', v.c, 'Končí: ' + c.k, v.m);
    if (c.tr) for (let y = +od.slice(0,4); y <= +doo.slice(0,4); y++) { const z = c.har.find((m) => !c.har.includes(m === 1 ? 12 : m-1)) || c.har[0], x = y + '-' + String(z).padStart(2,'0') + '-10'; if (je(x) && mezi(v.od, x) > 60) add('t' + v.c + x, x, 'skliz', v.c, 'Začíná sklizeň: ' + c.k, v.m); }
  }
  S.ukoly.forEach(u => { if (!u.ok && je(u.d)) add('u' + u.id, u.d, 'vlastni', null, u.t); });
  return Object.values(E).sort((a,b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}

/* --- návrh celého roku ---
   Z vybraných plodin rozdělí volná místa: nádoby, záhony, následné plodiny. */
function navrh(S, ids, E) {
  const T = { vys: S.vys.slice(), mista: S.mista, vyska: S.vyska }, out = [];
  const dej = (m, c, od, m2) => { const v = novaVys(S, m, c, od, null, m2); T.vys.push(v); out.push(v); return v; };
  const cs = ids.map(i => P[i]).filter(Boolean);
  const lze = (m, c, e) => { const od = termin(S, c, e); if (!od || mezi(e, od) > 330) return null; const v = novaVys(S, m, c, od); return vhodnost(T, m, c, od).ok === 2 && volneM2(T, m, od, v.do) >= m.m2 * .99 ? od : null; };
  const nasl = (m, v, z) => {
    if (!v.do || v.do.slice(5) > '08-31') return;
    for (const c of z) { if (c.id === v.c || c.cel === P[v.c].cel || c.tr) continue; const e = plus(v.do, 2), od = termin(S, c, e);
      if (!od || od.slice(0,4) !== v.do.slice(0,4) || mezi(e, od) > 60) continue; const n = novaVys(S, m, c, od, null, v.m2);
      if (c.kat !== 'Listová' && n.hs.slice(5) > '10-20' || n.hs.slice(0,4) !== od.slice(0,4)) continue;
      if (vhodnost(T, m, c, od).ok === 2 && volneM2(T, m, od, n.do) >= v.m2 * .99) { dej(m, c, od, v.m2); return; } }
  };
  for (const typ of ['trough','pot']) {
    const ms = S.mista.filter(m => m.typ === typ && !S.vys.some(v => v.m === m.id && v.st === 'plan')), z = cs.filter(c => c.nad >= TYPY[typ].nad && (typ === 'trough' || c.nad === 1 || !cs.some(q => q.nad === 1)));
    if (!z.length) continue; const blok = Math.max(1, Math.ceil(ms.length / z.length));
    ms.forEach((m, i) => { for (let k = 0; k < z.length; k++) { const c = z[(Math.floor(i / blok) + k) % z.length], od = lze(m, c, E); if (od) { nasl(m, dej(m, c, od), z); break; } } });
  }
  const zah = S.mista.filter(m => !nadoba(m)), zc = cs.filter(c => c.hus >= .2).sort((a,b) => a.nad - b.nad);
  for (let kolo = 0; kolo < 2; kolo++) for (const c of zc) {
    const od = termin(S, c, E); if (!od || mezi(E, od) > 330) continue;
    let best = null; for (const m of zah) { const v = novaVys(S, m, c, od), f = volneM2(T, m, od, v.do); if (f >= Math.max(.5, .8 / c.hus) && vhodnost(T, m, c, od).ok === 2 && !out.some(o => o.m === m.id && o.c === c.id) && (!best || f > best.f)) best = { m, f }; }
    if (best) { const dil = best.m.m2 / Math.max(2, Math.ceil(zc.length / zah.length)); nasl(best.m, dej(best.m, c, od, Math.round(Math.min(best.f, Math.max(dil, 1 / c.hus), 5) * 10) / 10), zc); }
  }
  return out;
}
