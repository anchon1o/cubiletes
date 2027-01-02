// Regras dos xogos. Cada xogo é un obxecto puro: novo(), ctl(), facer() e bot().
// Estado: s.dados=[{v,g}]  g: 0 libre · 1 gardado · 2 escollido agora
const rnd = n => { const a = new Uint32Array(1); let lim = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
export const D6 = () => 1 + rnd(6);
const suma = a => a.reduce((x, y) => x + y, 0);
const conta = v => { const c = [0, 0, 0, 0, 0, 0, 0]; v.forEach(x => c[x]++); return c; };
const novosDados = n => Array.from({ length: n }, () => ({ v: 0, g: 0 }));
const libres = s => s.dados.map((d, i) => d.g ? -1 : i).filter(i => i >= 0);
const vals = (s, g) => s.dados.filter(d => g === undefined || d.g === g).map(d => d.v);
function tira(s, idx, oculta) {
  idx.forEach(i => { s.dados[i].v = 1 + rnd(s.dados[i].l || 6); s.dados[i].g = 0; });
  s.tir = { n: (s.tir ? s.tir.n : 0) + 1, idx, j: s.quenda, oculta: !!oculta };
}
const di = (s, k, p) => { s.msg = { k, p: p || {} }; };
const agarda = (s, ms, segue) => { s.fase = 'agarda'; s.auto = ms; s.segue = segue; };
const seguinte = (s, de) => { let j = de === undefined ? s.quenda : de; do j = (j + 1) % s.n; while (s.fora && s.fora[j]); return j; };
function fin(s, menor) {
  s.fin = true; s.fase = 'fin'; s.auto = 0;
  s.orde = [...Array(s.n).keys()].sort((a, b) => menor ? s.puntos[a] - s.puntos[b] : s.puntos[b] - s.puntos[a]);
  const m = s.puntos[s.orde[0]]; s.gan = s.orde.filter(j => s.puntos[j] === m);
}
const base = (n, nd, ini) => ({ n, quenda: 0, dados: novosDados(nd), puntos: Array(n).fill(ini || 0), fase: 'tirar', rolda: 1, tir: null, msg: { k: 'm_empeza', p: { j: 0 } } });
// pasa a quenda; cando dá a volta chama a volta() e, se se acaban as roldas, remata
function pasa(s, menor, limpa) {
  s.quenda = seguinte(s);
  if (s.quenda === 0) { if (s.rolda >= s.roldas) return fin(s, menor); s.rolda++; }
  s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); limpa && limpa();
}
const BTN = (a, k, p, extra) => Object.assign({ t: 'btn', a, k, p }, extra);
const TIRAR = (n, k, a) => ({ t: 'tirar', n, k: k || 'tirar', a: a || 'tirar' });

/* ---------- Dez mil ---------- */
export function puntosDezmil(v) {
  if (!v.length) return 0;
  const c = conta(v), pares = c.filter(x => x === 2).length;
  if (v.length === 6) {
    if (c.slice(1).every(x => x === 1)) return 1500;
    if (c.filter(x => x === 3).length === 2) return 2500;
    if (pares === 3 || (pares === 1 && c.includes(4))) return 1500;
  }
  let t = 0;
  for (let f = 1; f <= 6; f++) {
    const n = c[f]; if (!n) continue;
    const solto = f === 1 ? 100 : f === 5 ? 50 : 0; let m = solto * n;
    for (let k = 3; k <= n; k++) { if (k < n && !solto) continue; m = Math.max(m, [0, 0, 0, f === 1 ? 1000 : f * 100, 1000, 2000, 3000][k] + (n - k) * solto); }
    if (!m) return 0; t += m;
  }
  return t;
}
const subs = idx => { const r = []; for (let m = 1; m < 1 << idx.length; m++) r.push(idx.filter((_, i) => m >> i & 1)); return r; };
const dezmil = {
  id: 'dezmil', min: 1, max: 8, nd: 6, uni: 'pts', ops: { meta: [5000, 10000, 3000] },
  novo: (n, o) => Object.assign(base(n, 6), { meta: o.meta, acum: 0 }),
  ctl(s) {
    if (s.fase === 'tirar') return [TIRAR(6)];
    const p = puntosDezmil(vals(s, 2)), q = libres(s).length || 6;
    return [{ t: 'dados', toc: s.dados.map((d, i) => d.g === 1 ? -1 : i).filter(i => i >= 0) }, { t: 'info', k: 'i_acum', p: { n: s.acum + p } },
      Object.assign(TIRAR(q, 'tirar_n'), { off: !p }), BTN('plantar', 'plantar_n', { n: s.acum + p }, { off: !p })];
  },
  facer(s, a, x) {
    if (a === 'tocar') { const d = s.dados[x]; if (d.g !== 1) d.g = d.g ? 0 : 2; return; }
    if (a === 'escoller') { s.dados.forEach((d, i) => { if (d.g !== 1) d.g = x.includes(i) ? 2 : 0; }); return; }
    const p = puntosDezmil(vals(s, 2));
    if (a === 'plantar' && p) {
      const t = s.acum + p; s.puntos[s.quenda] += t; di(s, 'm_suma', { j: s.quenda, n: t });
      if (s.puntos[s.quenda] >= s.meta && s.ultima === undefined) { s.ultima = s.quenda; di(s, 'm_ultima', { j: s.quenda }); }
      return agarda(s, 1900);
    }
    if (a === 'tirar') {
      if (s.fase === 'escoller') { if (!p) return; s.acum += p; s.dados.forEach(d => { if (d.g === 2) d.g = 1; }); if (!libres(s).length) s.dados.forEach(d => d.g = 0); }
      const ix = libres(s); tira(s, ix);
      if (!subs(ix).some(q => puntosDezmil(q.map(i => s.dados[i].v)))) { s.acum = 0; di(s, 'm_nada', { j: s.quenda }); s.mal = 1; return agarda(s, 2300); }
      s.fase = 'escoller'; di(s, 'm_aparta', {});
    }
    if (a === 'seguir') {
      s.quenda = seguinte(s); s.acum = 0; s.dados.forEach(d => { d.g = 0; });
      if (s.quenda === 0) s.rolda++;
      if (s.quenda === s.ultima) return fin(s);
      s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar'];
    if (!vals(s, 2).length) {
      const ix = libres(s); let m = null, mv = -1e9;
      subs(ix).forEach(q => { const p = puntosDezmil(q.map(i => s.dados[i].v)); if (!p) return; const r = ix.length - q.length, v = p + (r === 0 ? 400 : r * 45); if (v > mv) { mv = v; m = q; } });
      return ['escoller', m];
    }
    const t = s.acum + puntosDezmil(vals(s, 2)), r = libres(s).length || 6, max = Math.max(...s.puntos);
    if (s.ultima !== undefined && s.puntos[s.quenda] + t <= max) return ['tirar'];
    return t >= [0, 200, 250, 400, 700, 1500, 2500][r] || s.puntos[s.quenda] + t >= s.meta && s.ultima === undefined ? ['plantar'] : ['tirar'];
  }
};

/* ---------- Wimpout (Cosmic Wimpout): cinco dados, tríos e un sol comodín. Caras orixinais: 1→«10» · 2 lúas · 3 triángulos · 4 raios · 5→«5» · 6 estrelas ---------- */
// Devolve as maneiras legais de puntuar unha tirada: [{ x: índices, p: puntos, f: cara do trío, tren }], a mellor primeiro.
// sol: posición (en v) do dado negro, que ten un sol no sitio do 3
export function xogadasWimp(v, sol) {
  const S = sol >= 0 && v[sol] === 3 ? sol : -1, ix = v.map((_, i) => i).filter(i => i !== S).sort((a, b) => (a === sol) - (b === sol)), de = f => ix.filter(i => v[i] === f), val = f => f === 1 ? 10 : f, O = [];
  if (v.length === 5 && S < 0 && v.every(x => x === v[0])) return [{ x: v.map((_, i) => i), p: val(v[0]) * 100, f: 0, tren: v[0] }];
  const pon = (x, f, p) => { const y = x.slice(); let t = p; ix.forEach(i => { if (!y.includes(i) && (v[i] === 1 || v[i] === 5)) { y.push(i); t += val(v[i]); } }); return { x: y, p: t, f }; };
  const trio = [1, 2, 3, 4, 5, 6].find(f => de(f).length >= 3), pares = [1, 2, 3, 4, 5, 6].filter(f => de(f).length === 2);
  if (S >= 0 && pares.length && !trio) pares.forEach(f => O.push(pon([...de(f), S], f, val(f) * 10))); // o sol cunha parella fai trío por forza
  else { const b = trio ? pon(de(trio).slice(0, 3), trio, val(trio) * 10) : pon([], 0, 0); if (S >= 0) O.push({ ...b, x: [...b.x, S], p: b.p + 10 }); if (b.x.length) O.push(b); }
  return O.sort((a, b) => b.p - a.p);
}
const wimpout = {
  id: 'wimpout', min: 2, max: 8, nd: 5, uni: 'pts', ops: { meta: [300, 500, 200], sol: [1, 0], dad: [1, 0] },
  novo(n, o) { const s = Object.assign(base(n, 5), { meta: o.meta, acum: 0, trio: 0, op: null, ops: [], dentro: Array(n).fill(false), fora: Array(n).fill(false) }); s.sol = o.sol !== 0; s.orix = o.dad !== 0; if (s.orix) s.dados.forEach(d => { d.tipo = 'wimp'; }); if (s.sol) s.dados[4].tipo = s.orix ? 'wsol' : 'sol'; return s; },
  // por que hai que seguir tirando (ou null se un se pode plantar)
  obriga(s) { const o = s.op; if (!o) return 'i_wrepite'; if (!libres(s).length) return 'i_wcinco'; if (o.f) return 'i_wtrio'; return !s.dentro[s.quenda] && s.acum + o.p < 35 ? 'i_w35' : null; },
  pon(s, o) { s.op = o; s.dados.forEach((d, i) => { if (d.g !== 1) d.g = o && o.x.includes(i) ? 2 : 0; }); },
  ctl(s) {
    if (s.fase === 'tirar') return [TIRAR(5)];
    const n = s.acum + (s.op ? s.op.p : 0), ob = this.obriga(s);
    return [{ t: 'dados', toc: s.ops.length > 1 ? s.dados.map((d, i) => d.g !== 1 && s.ops.some(o => o.x.includes(i) !== s.op.x.includes(i)) ? i : -1).filter(i => i >= 0) : [] }, { t: 'info', k: ob || 'i_acum', p: { n, f: s.trio === 1 && s.orix ? 10 : s.trio } },
      TIRAR(libres(s).length || 5, 'tirar_n'), BTN('plantar', 'plantar_n', { n }, { off: !!ob })];
  },
  facer(s, a, x) {
    const j = s.quenda;
    if (a === 'tocar') { if (!s.op) return; const era = s.op.x.includes(x), o = s.ops.find(o => o.x.includes(x) !== era); if (o) this.pon(s, o); return; }
    if (a === 'plantar' && s.fase === 'escoller' && !this.obriga(s)) {
      const t = s.acum + s.op.p; s.puntos[j] += t; s.dentro[j] = true; di(s, 'm_suma', { j, n: t });
      if (s.puntos[j] >= s.meta && s.ultima === undefined) { s.ultima = j; di(s, 'm_ultima', { j }); } return agarda(s, 1900);
    }
    if (a === 'tirar' && (s.fase === 'tirar' || s.fase === 'escoller')) {
      if (s.fase === 'escoller' && s.op) { s.acum += s.op.p; s.trio = s.op.f; s.dados.forEach(d => { if (d.g === 2) d.g = 1; }); }
      if (!libres(s).length) s.dados.forEach(d => { d.g = 0; });
      const ix = libres(s); tira(s, ix); s.fase = 'escoller'; const v = ix.map(i => s.dados[i].v);
      const O = xogadasWimp(v, s.sol ? ix.indexOf(4) : -1).map(o => ({ ...o, x: o.x.map(k => ix[k]) }));
      if (O.length && O[0].tren === 6) { s.puntos[j] = Math.max(s.meta, ...s.puntos.map(p => p + 1)); di(s, 'm_wgana', { j }); s.todo = j; return agarda(s, 3200); }
      if (O.length && O[0].tren === 1) { s.fora[j] = true; s.puntos[j] = 0; s.mal = 1; di(s, 'm_wnova', { j }); return agarda(s, 3200); }
      if (s.trio && !(O.length && O[0].tren) && ix.some(i => s.dados[i].v === s.trio && !(s.sol && i === 4 && s.trio === 3))) { s.ops = []; this.pon(s, null); return di(s, 'm_wrepite', { n: s.trio === 1 && s.orix ? 10 : s.trio }); }
      if (!O.length) { s.acum = 0; s.mal = 1; di(s, 'm_wnada', { j }); return agarda(s, 2400); }
      s.ops = O; this.pon(s, O[0]); return di(s, O[0].tren ? 'm_wtren' : O[0].f ? 'm_wtrio' : 'm_waparta', { n: O[0].p });
    }
    if (a === 'seguir') {
      const vivos = s.fora.filter(f => !f).length; if (s.todo !== undefined) return fin(s);
      if (vivos < 2) { fin(s); s.gan = [s.fora.indexOf(false)]; s.orde.sort((a, b) => s.fora[a] - s.fora[b]); return; }
      const era = j; s.quenda = seguinte(s); if (s.quenda <= era) s.rolda++; s.acum = 0; s.trio = 0; s.op = null; s.ops = []; s.dados.forEach(d => { d.g = 0; });
      if (s.quenda === s.ultima) return fin(s); s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot(s) {
    if (s.fase === 'tirar' || this.obriga(s)) return ['tirar'];
    const j = s.quenda, t = s.acum + s.op.p, r = libres(s).length;
    if (s.ultima !== undefined) return [s.puntos[j] + t > Math.max(...s.puntos) ? 'plantar' : 'tirar'];
    return s.puntos[j] + t >= s.meta || t >= [0, 15, 20, 30, 45][r] ? ['plantar'] : ['tirar'];
  }
};

/* ---------- familia «gardar e repetir»: Xeneral, póker, 421 ---------- */
function melloraGardando(s, valor, mostras) { // Monte Carlo sinxelo: que dados gardar
  const v = vals(s), n = v.length; let mb = [], mv = -1e9;
  for (let m = 0; m < 1 << n; m++) {
    let t = 0; const k = m === (1 << n) - 1 ? 1 : mostras;
    for (let i = 0; i < k; i++) t += valor(v.map((x, j) => m >> j & 1 ? x : 1 + Math.floor(Math.random() * 6)));
    t /= k; if (t > mv + 1e-9) { mv = t; mb = v.map((_, j) => j).filter(j => m >> j & 1); }
  }
  return { gardar: mb, valor: mv };
}
function gardarFacer(s, a, x) {
  if (a === 'tocar' && s.tiro > 0 && s.tiro < s.maxT) { s.dados[x].g = s.dados[x].g ? 0 : 1; return true; }
  if (a === 'escoller') { s.dados.forEach((d, i) => d.g = x.includes(i) ? 1 : 0); return true; }
  if (a === 'tirar' && s.tiro < s.maxT && (s.fase === 'tirar' || s.fase === 'escoller')) {
    if (s.tiro === 0) s.dados.forEach(d => d.g = 0);
    const ix = libres(s); if (!ix.length) return true;
    tira(s, ix); s.tiro++; s.fase = 'escoller'; s.pens = 0; di(s, s.tiro < s.maxT ? 'm_garda' : 'm_decide', { n: s.maxT - s.tiro }); return true;
  }
  return false;
}
const gardarCtl = s => s.fase === 'tirar' ? [TIRAR(s.dados.length)] : [
  { t: 'dados', toc: s.tiro < s.maxT ? s.dados.map((_, i) => i) : [] },
  ...(s.tiro < s.maxT ? [Object.assign(TIRAR(libres(s).length, 'tirar_n'), { off: !libres(s).length, quedan: s.maxT - s.tiro })] : [])];

export const CATS = ['1', '2', '3', '4', '5', '6', 'esc', 'full', 'poker', 'xen'];
export function puntosXen(cat, v, servida) {
  const c = conta(v), b = servida ? 5 : 0, o = [...new Set(v)].sort().join('');
  if (+cat) return +cat * c[+cat];
  if (cat === 'esc') return ['12345', '23456', '13456'].includes(o) ? 20 + b : 0;
  if (cat === 'full') return c.includes(3) && c.includes(2) ? 30 + b : 0;
  if (cat === 'poker') return c.some(x => x >= 4) ? 40 + b : 0;
  return c.includes(5) ? 50 : 0;
}
export const CATS_I = ['1', '2', '3', '4', '5', '6', 'trio', 'poker', 'full', 'esc4', 'esc5', 'iate', 'azar'];
export function puntosIate(cat, v) {
  const c = conta(v), o = [...new Set(v)].sort().join(''), t = suma(v), mx = Math.max(...c);
  if (+cat) return +cat * c[+cat];
  if (cat === 'trio') return mx >= 3 ? t : 0; if (cat === 'poker') return mx >= 4 ? t : 0; if (cat === 'full') return c.includes(3) && c.includes(2) || mx === 5 ? 25 : 0;
  if (cat === 'esc4') return /1234|2345|3456/.test(o) ? 30 : 0; if (cat === 'esc5') return /12345|23456/.test(o) ? 40 : 0; if (cat === 'iate') return mx === 5 ? 50 : 0; return t;
}
function folla(id, cats, pt, media, serv) {
  const G = {
    id, min: 1, max: 6, nd: 5, uni: 'pts', ops: {},
    novo: n => Object.assign(base(n, 5), { tiro: 0, maxT: 3, roldas: cats.length, foll: Array.from({ length: n }, () => ({})) }),
    taboa(s, ac) { const f = s.foll[s.quenda], T = { t: 'planilla', filas: cats.map(c => ({ c, feito: f[c], pon: ac && s.tiro ? pt(c, vals(s), s.tiro === 1) : null })) }; if (!serv) T.bono = [suma(['1', '2', '3', '4', '5', '6'].map(c => f[c] || 0)), 63]; return T; },
    ctl: s => [...gardarCtl(s), G.taboa(s, true)],
    facer(s, a, x) {
      if (gardarFacer(s, a, x)) return;
      if (a === 'anotar' && s.tiro && s.fase === 'escoller' && cats.includes(x) && s.foll[s.quenda][x] === undefined) {
        const f = s.foll[s.quenda], p = pt(x, vals(s), s.tiro === 1); f[x] = p; s.puntos[s.quenda] += p;
        if (serv && x === 'xen' && p && s.tiro === 1) { const g = s.quenda; fin(s); s.gan = [g]; s.orde = [g, ...s.orde.filter(j => j !== g)]; return di(s, 'm_xenserv', { j: g }); }
        di(s, 'm_anota', { j: s.quenda, n: p, c: x });
        if (!serv && !f.bono && suma(['1', '2', '3', '4', '5', '6'].map(c => f[c] || 0)) >= 63) { f.bono = 1; s.puntos[s.quenda] += 35; di(s, 'm_bono', { j: s.quenda }); }
        return agarda(s, 1300);
      }
      if (a === 'seguir') { s.tiro = 0; pasa(s, false, () => s.dados.forEach(d => d.g = 0)); }
    },
    bot(s) {
      if (s.fase === 'tirar') return ['tirar'];
      const f = s.foll[s.quenda], ab = cats.filter(c => f[c] === undefined), vv = (c, v) => pt(c, v, false) - media[c], val = v => Math.max(...ab.map(c => vv(c, v)));
      if (s.tiro < 3 && !s.pens) { const r = melloraGardando(s, val, 60); s.pens = 1; if (r.gardar.length < 5) return ['escoller', r.gardar]; }
      else if (s.tiro < 3 && libres(s).length) return ['tirar'];
      return ['anotar', ab.slice().sort((a, b) => vv(b, vals(s)) - vv(a, vals(s)))[0]];
    }
  }; return G;
}
const xenerala = folla('xenerala', CATS, puntosXen, { 1: 2, 2: 5, 3: 8, 4: 11, 5: 14, 6: 17, esc: 10, full: 12, poker: 11, xen: 4 }, true);
const iate = folla('iate', CATS_I, puntosIate, { 1: 2, 2: 5, 3: 8, 4: 11, 5: 14, 6: 17, trio: 21, poker: 13, full: 14, esc4: 18, esc5: 16, iate: 9, azar: 22 }, false);

// caras do póker: 1 negros (7) · 2 vermellos (8) · 3 J · 4 Q · 5 K · 6 A
export function manPoker(v) {
  const c = conta(v), g = [6, 5, 4, 3, 2, 1].filter(f => c[f]).sort((a, b) => c[b] - c[a] || b - a), f = g.map(x => c[x]).join('');
  const o = [...new Set(v)].sort().join('');
  const t = f === '5' ? 7 : f === '41' ? 6 : f === '32' ? 5 : (o === '12345' || o === '23456') ? 4 : f === '311' ? 3 : f === '221' ? 2 : f === '2111' ? 1 : 0;
  return { t, val: g.reduce((a, x) => a * 7 + x, t) * 7 ** (5 - g.length), cara: g[0] };
}
const poker = {
  id: 'poker', caras: 'poker', min: 2, max: 8, nd: 5, uni: 'pts', ops: { meta: [3, 5, 1] },
  novo: (n, o) => Object.assign(base(n, 5), { meta: o.meta, tiro: 0, maxT: 3, maos: Array(n).fill(null), primeiro: 0 }),
  taboa: () => ({ t: 'orde' }),
  ctl: s => s.fase === 'tirar' ? gardarCtl(s) : [...gardarCtl(s), { t: 'info', k: 'pk' + manPoker(vals(s)).t }, BTN('plantar', 'plantar')],
  facer(s, a, x) {
    if (gardarFacer(s, a, x)) return;
    if (a === 'plantar' && s.fase === 'escoller') {
      const m = manPoker(vals(s)); s.maos[s.quenda] = m; di(s, 'm_man', { j: s.quenda, c: 'pk' + m.t });
      if (s.quenda === s.primeiro) s.maxT = s.tiro;
      return agarda(s, 1700);
    }
    if (a === 'seguir') {
      s.tiro = 0; s.dados.forEach(d => d.g = 0);
      if (s.resolto) { s.resolto = 0; if (Math.max(...s.puntos) >= s.meta) return fin(s); s.rolda++; s.primeiro = (s.primeiro + 1) % s.n; s.quenda = s.primeiro; s.maxT = 3; s.maos.fill(null); }
      else {
        s.quenda = (s.quenda + 1) % s.n;
        if (s.quenda === s.primeiro) {
          const mx = Math.max(...s.maos.map(m => m.val)), g = s.maos.map((m, j) => m.val === mx ? j : -1).filter(j => j >= 0);
          s.resolto = 1; if (g.length === 1) { s.puntos[g[0]]++; di(s, 'm_ganarolda', { j: g[0], c: 'pk' + s.maos[g[0]].t }); } else di(s, 'm_empate');
          return agarda(s, 2600);
        }
      }
      s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar'];
    if (s.tiro < s.maxT) {
      const cmp = Math.max(0, ...s.maos.filter(Boolean).map(m => m.val));
      if (cmp && s.maos.filter(Boolean).length === s.n - 1 && manPoker(vals(s)).val > cmp) return ['plantar'];
      if (!s.pens) { const r = melloraGardando(s, v => { const m = manPoker(v); return m.t * 10 + m.cara; }, 60); s.pens = 1; return r.gardar.length < 5 ? ['escoller', r.gardar] : ['plantar']; }
      if (libres(s).length) return ['tirar'];
    }
    return ['plantar'];
  }
};

export function man421(v) { // {ord: canto maior mellor, val: fichas que reparte}
  const o = v.slice().sort((a, b) => b - a), k = o.join('');
  if (k === '421') return { ord: 2000, val: 10, k };
  if (k === '111') return { ord: 1900, val: 7, k };
  if (o[1] === 1 && o[2] === 1) return { ord: 1000 + o[0] * 10 + 5, val: o[0], k };
  if (o[0] === o[2]) return { ord: 1000 + o[0] * 10, val: o[0], k };
  if (o[0] - o[1] === 1 && o[1] - o[2] === 1) return { ord: 900 + o[0], val: 2, k };
  return { ord: +k === 221 ? 0 : +k, val: 1, k };
}
const x421 = {
  id: 'x421', min: 2, max: 8, nd: 3, uni: 'fichas', menor: true, ops: {},
  novo: n => Object.assign(base(n, 3), { tiro: 0, maxT: 3, maos: Array(n).fill(null), primeiro: 0, pote: 21, fora: Array(n).fill(false) }),
  ctl: s => [...(s.fase === 'tirar' ? gardarCtl(s) : [...gardarCtl(s), BTN('plantar', 'plantar')]), { t: 'info', k: s.pote ? 'i_pote' : 'i_descarga', p: { n: s.pote } }],
  facer(s, a, x) {
    if (gardarFacer(s, a, x)) return;
    if (a === 'plantar' && s.fase === 'escoller') {
      const m = man421(vals(s)); s.maos[s.quenda] = m; di(s, 'm_man421', { j: s.quenda, k: m.k, n: m.val });
      if (s.quenda === s.primeiro) s.maxT = s.tiro;
      return agarda(s, 1600);
    }
    if (a === 'seguir') {
      s.tiro = 0; s.dados.forEach(d => d.g = 0);
      if (s.resolto) {
        s.resolto = 0; const p = s.perde;
        if (!s.pote) { s.puntos.forEach((q, j) => s.fora[j] = q === 0); if (s.puntos[p] === 21) { fin(s, true); s.gan = s.orde.filter(j => j !== p); return di(s, 'm_pierde421', { j: p }); } }
        s.rolda++; s.primeiro = s.quenda = s.fora[p] ? seguinte(s, p) : p; s.maxT = 3; s.maos.fill(null);
      } else {
        s.quenda = seguinte(s);
        if (s.quenda === s.primeiro) {
          const vivos = [...s.puntos.keys()].filter(j => !s.fora[j]), o = vivos.slice().sort((a, b) => s.maos[b].ord - s.maos[a].ord), g = o[0], p = o[o.length - 1];
          s.resolto = 1; s.perde = p;
          if (s.maos[g].ord === s.maos[p].ord) { di(s, 'm_empate'); return agarda(s, 2000); }
          const v = s.maos[g].val; let q;
          if (s.pote) { q = Math.min(v, s.pote); s.pote -= q; s.puntos[p] += q; di(s, 'm_carga', { j: p, n: q }); }
          else { q = Math.min(v, s.puntos[g]); s.puntos[g] -= q; s.puntos[p] += q; di(s, 'm_descarga', { j: g, q: p, n: q }); }
          return agarda(s, 2700);
        }
      }
      s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar'];
    if (s.tiro < s.maxT) {
      if (!s.pens) { const r = melloraGardando(s, v => { const m = man421(v); return m.val * 3 + m.ord / 400; }, 80); s.pens = 1; return r.gardar.length < 3 ? ['escoller', r.gardar] : ['plantar']; }
      if (libres(s).length) return ['tirar'];
    }
    return ['plantar'];
  }
};

/* ---------- Pechar a caixa ---------- */
const combina = (ab, t) => subs(ab).filter(q => suma(q) === t);
const caixa = {
  id: 'caixa', min: 1, max: 8, nd: 2, uni: 'pts', menor: true, ops: { roldas: [1, 3, 5] },
  novo: (n, o) => Object.assign(base(n, 2), { roldas: o.roldas, ab: [1, 2, 3, 4, 5, 6, 7, 8, 9], sel: [] }),
  taboa: s => ({ t: 'tellas', ab: s.ab, sel: [], on: false }),
  ctl(s) {
    const T = { t: 'tellas', ab: s.ab, sel: s.sel, on: s.fase === 'escoller' }, un = !s.ab.some(x => x > 6);
    if (s.fase === 'tirar') return [T, TIRAR(2, 'tirar_n'), ...(un ? [TIRAR(1, 'tirar_n', 'tirar1')] : [])];
    const t = suma(vals(s)); return [T, { t: 'info', k: 'i_suma', p: { a: suma(s.sel), b: t } }, BTN('pechar', 'pechar', {}, { off: suma(s.sel) !== t, pri: 1 })];
  },
  facer(s, a, x) {
    if ((a === 'tirar' || a === 'tirar1' && !s.ab.some(x => x > 6)) && s.fase === 'tirar') {
      s.dados = novosDados(a === 'tirar' ? 2 : 1); tira(s, libres(s)); s.sel = []; const t = suma(vals(s));
      if (!combina(s.ab, t).length) { const q = suma(s.ab); s.puntos[s.quenda] += q; di(s, 'm_caixafin', { j: s.quenda, n: q }); return agarda(s, 2500); }
      s.fase = 'escoller'; return di(s, 'm_caixa', { n: t });
    }
    if (a === 'tella' && s.fase === 'escoller' && s.ab.includes(x)) { s.sel = s.sel.includes(x) ? s.sel.filter(y => y !== x) : [...s.sel, x]; return; }
    if (a === 'escoller') { s.sel = x; return; }
    if (a === 'pechar' && s.fase === 'escoller' && suma(s.sel) === suma(vals(s))) {
      s.ab = s.ab.filter(y => !s.sel.includes(y)); s.sel = [];
      if (!s.ab.length) { di(s, 'm_caixazero', { j: s.quenda }); return agarda(s, 2500); }
      s.fase = 'tirar'; di(s, 'm_segue', { j: s.quenda });
    }
    if (a === 'seguir') pasa(s, true, () => { s.ab = [1, 2, 3, 4, 5, 6, 7, 8, 9]; s.sel = []; });
  },
  bot(s) {
    if (s.fase === 'tirar') return [suma(s.ab) < 7 && !s.ab.some(x => x > 6) ? 'tirar1' : 'tirar'];
    if (!s.sel.length) return ['escoller', combina(s.ab, suma(vals(s))).sort((a, b) => a.length - b.length || Math.max(...b) - Math.max(...a))[0]];
    return ['pechar'];
  }
};

/* ---------- Barco, capitán e tripulación ---------- */
const barco = {
  id: 'barco', min: 1, max: 8, nd: 5, uni: 'pts', ops: { roldas: [3, 5, 1] },
  novo: (n, o) => Object.assign(base(n, 5), { roldas: o.roldas, tiro: 0 }),
  ctl: s => { const l = libres(s).length, listo = l === 2; return [TIRAR(l, 'tirar_n'), ...(listo && s.tiro ? [BTN('plantar', 'plantar_n', { n: suma(vals(s, 0)) })] : [])]; },
  facer(s, a) {
    if (a === 'tirar' && s.tiro < 3) {
      tira(s, libres(s)); s.tiro++;
      for (const f of [6, 5, 4]) { if (s.dados.some(d => d.g && d.v === f)) continue; const d = s.dados.find(d => !d.g && d.v === f); if (!d) break; d.g = 1; }
      const l = libres(s).length;
      if (s.tiro === 3) return this.fecha(s);
      s.fase = 'escoller'; di(s, l === 2 ? 'm_carga_ok' : 'm_barco' + l, { n: suma(vals(s, 0)) }); return;
    }
    if (a === 'plantar' && libres(s).length === 2) return this.fecha(s);
    if (a === 'seguir') { s.tiro = 0; pasa(s, false, () => s.dados.forEach(d => d.g = 0)); }
  },
  fecha(s) { const ok = libres(s).length === 2, p = ok ? suma(vals(s, 0)) : 0; s.puntos[s.quenda] += p; if (!ok) s.mal = 1; di(s, ok ? 'm_suma' : 'm_afunde', { j: s.quenda, n: p }); agarda(s, 2100); },
  bot: s => s.tiro && libres(s).length === 2 && suma(vals(s, 0)) >= (s.tiro === 1 ? 8 : 7) ? ['plantar'] : ['tirar']
};

/* ---------- Medianoite e Tres fóra: hai que gardar polo menos un ---------- */
function gardaUn(id, nd, menor, remate, elixe) {
  return {
    id, min: 1, max: 8, nd, uni: 'pts', menor, ops: { roldas: [3, 5, 1] },
    novo: (n, o) => Object.assign(base(n, nd), { roldas: o.roldas }),
    ctl(s) {
      if (s.fase === 'tirar') return [TIRAR(nd)];
      const l = libres(s).length, e = vals(s, 2).length;
      return [{ t: 'dados', toc: s.dados.map((d, i) => d.g === 1 ? -1 : i).filter(i => i >= 0) }, l || !e ? Object.assign(TIRAR(l, 'tirar_n'), { off: !e }) : BTN('plantar', 'gardar_todo', {}, { pri: 1 })];
    },
    facer(s, a, x) {
      if (a === 'tocar') { const d = s.dados[x]; if (d.g !== 1) d.g = d.g ? 0 : 2; return; }
      if (a === 'escoller') { s.dados.forEach((d, i) => { if (d.g !== 1) d.g = x.includes(i) ? 2 : 0; }); return; }
      const pecha = () => { s.dados.forEach(d => d.g = 1); const r = remate(vals(s)); s.puntos[s.quenda] += r.p; if (r.mal) s.mal = 1; di(s, r.k, { j: s.quenda, n: r.p }); agarda(s, 2200); };
      if (a === 'plantar' && !libres(s).length && vals(s, 2).length) return pecha();
      if (a === 'tirar') {
        if (s.fase === 'escoller') { if (!vals(s, 2).length) return; s.dados.forEach(d => { if (d.g) d.g = 1; }); }
        const ix = libres(s); tira(s, ix); if (ix.length === 1) return pecha();
        s.fase = 'escoller'; return di(s, 'm_gardaun', {});
      }
      if (a === 'seguir') pasa(s, menor, () => s.dados.forEach(d => d.g = 0));
    },
    bot(s) { if (s.fase === 'tirar') return ['tirar']; if (!vals(s, 2).length) return ['escoller', elixe(s, libres(s))]; return libres(s).length ? ['tirar'] : ['plantar']; }
  };
}
const medianoite = gardaUn('medianoite', 6, false, v => v.includes(1) && v.includes(4) ? { p: suma(v) - 5, k: suma(v) === 29 ? 'm_media24' : 'm_suma' } : { p: 0, k: 'm_sen14', mal: 1 }, (s, l) => {
  const g = vals(s, 1), r = []; for (const f of [1, 4]) if (!g.includes(f)) { const i = l.find(i => s.dados[i].v === f); if (i !== undefined) r.push(i); }
  const faltan = [1, 4].filter(f => !g.includes(f) && !r.some(i => s.dados[i].v === f)).length; let hoco = l.length - r.length - faltan;
  l.filter(i => !r.includes(i) && s.dados[i].v === 6).forEach(i => { if (hoco-- > 0) r.push(i); });
  if (!r.length) r.push(l.slice().sort((a, b) => s.dados[b].v - s.dados[a].v)[0]); return r;
});
const tresfora = gardaUn('tresfora', 5, true, v => { const p = suma(v.map(x => x === 3 ? 0 : x)); return { p, k: p ? 'm_suma' : 'm_tres0' }; }, (s, l) => {
  const r = l.filter(i => [3, 1].includes(s.dados[i].v)); return r.length ? r : [l.slice().sort((a, b) => s.dados[a].v - s.dados[b].v)[0]];
});

/* ---------- Porco ---------- */
const porco = {
  id: 'porco', min: 1, max: 8, nd: 1, uni: 'pts', ops: { meta: [100, 50] },
  novo: (n, o) => Object.assign(base(n, 1), { meta: o.meta, acum: 0 }),
  ctl: s => [{ t: 'info', k: 'i_acum', p: { n: s.acum } }, TIRAR(1, 'tirar'), ...(s.acum ? [BTN('plantar', 'plantar_n', { n: s.acum })] : [])],
  facer(s, a) {
    if (a === 'tirar') { tira(s, [0]); const v = s.dados[0].v; if (v === 1) { s.acum = 0; s.mal = 1; di(s, 'm_porco1', { j: s.quenda }); return agarda(s, 2000); } s.acum += v; s.fase = 'escoller'; return di(s, 'm_porco', { n: s.acum }); }
    if (a === 'plantar' && s.acum) { s.puntos[s.quenda] += s.acum; di(s, 'm_suma', { j: s.quenda, n: s.acum }); s.acum = 0; if (s.puntos[s.quenda] >= s.meta) return fin(s); return agarda(s, 1500); }
    if (a === 'seguir') { s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot: s => s.acum >= 20 || s.puntos[s.quenda] + s.acum >= s.meta ? ['plantar'] : ['tirar']
};

/* ---------- xogos de fichas ---------- */
export function manChin(v) {
  const o = v.slice().sort().join(''), c = conta(v);
  if (o === '111') return { r: 9, m: 5, k: 'ch_111' }; if (c.includes(3)) return { r: 8, m: 3, k: 'ch_trio' };
  if (o === '456') return { r: 7, m: 2, k: 'ch_456' }; if (o === '123') return { r: -1, m: 2, k: 'ch_123' };
  const p = c.indexOf(2); if (p > 0) return { r: c.indexOf(1), m: 1, k: 'ch_punto', n: c.indexOf(1) };
  return null;
}
const chin = {
  id: 'chin', min: 2, max: 6, nd: 3, uni: 'fichas', ops: { voltas: [2, 1, 3] },
  novo(n, o) { const s = Object.assign(base(n, 3, 20), { voltas: o.voltas, banca: 0, rolda: 0 }); this.rolda(s, 0); return s; },
  rolda(s, b) {
    while (s.puntos[b] <= 0) b = (b + 1) % s.n;
    s.rolda++; s.banca = b; s.quenda = b; s.ap = Array(s.n).fill(0); s.maos = Array(s.n).fill(null); s.tiro = 0;
    s.pend = s.puntos.map((p, j) => j !== b && p > 0 ? j : -1).filter(j => j >= 0); s.fase = 'apostas'; di(s, 'm_banca', { j: b });
  },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  ctl: (s, j) => s.fase === 'apostas' ? [{ t: 'cantidade', a: 'apostar', max: Math.min(10, s.puntos[j]) }] : [TIRAR(3), { t: 'info', k: 'i_tiros', p: { n: 3 - s.tiro } }],
  facer(s, a, x, j) {
    if (a === 'apostar' && s.pend.includes(j)) { s.ap[j] = Math.max(1, Math.min(10, s.puntos[j], x | 0)); s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { s.fase = 'tirar'; di(s, 'm_tirabanca', { j: s.banca }); } return; }
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => d.g = 0); tira(s, [0, 1, 2]); s.tiro++; const m = manChin(vals(s)) || (s.tiro >= 3 ? { r: 0, m: 1, k: 'ch_nada' } : null);
      if (!m) return di(s, 'm_repite', { n: 3 - s.tiro });
      s.maos[s.quenda] = m; di(s, 'm_chin', { j: s.quenda, c: m.k, cn: m.n }); return agarda(s, 1900);
    }
    if (a === 'seguir') {
      if (s.resolto) { s.resolto = 0; if (s.rolda >= s.voltas * s.n || s.puntos.filter(p => p > 0).length < 2) return fin(s); return this.rolda(s, (s.banca + 1) % s.n); }
      s.tiro = 0; const b = s.maos[s.banca], xog = s.ap.map((q, j) => q ? j : -1).filter(j => j >= 0);
      const directo = b.r >= 6 || b.r <= 1; const prox = directo ? undefined : xog.find(j => !s.maos[j]);
      if (prox !== undefined) { s.quenda = prox; s.fase = 'tirar'; return di(s, 'm_quenda', { j: prox }); }
      let dB = 0; xog.forEach(j => {
        let g; if (directo) g = b.r >= 6 ? -b.m : (b.r === -1 ? 2 : 1); else { const m = s.maos[j]; g = m.r === b.r ? 0 : m.r > b.r ? m.m : -m.m; }
        const q = g < 0 ? Math.min(s.puntos[j], -g * s.ap[j]) : Math.min(g * s.ap[j], Math.max(0, s.puntos[s.banca] + dB)); const d = g < 0 ? -q : q; s.puntos[j] += d; dB -= d;
      });
      s.puntos[s.banca] += dB; s.resolto = 1; s.quenda = s.banca; di(s, dB > 0 ? 'm_bancag' : dB < 0 ? 'm_bancap' : 'm_bancai', { j: s.banca, n: Math.abs(dB) }); return agarda(s, 2800);
    }
  },
  bot: (s, j) => s.fase === 'apostas' ? ['apostar', 1 + Math.floor(Math.random() * 4)] : ['tirar']
};
function rondaFichas(s) { // reparte quen tira e quen aposta
  s.pend = s.puntos.map((p, j) => p > 0 ? j : -1).filter(j => j >= 0); let q = s.quenda; do q = (q + 1) % s.n; while (s.puntos[q] <= 0); s.quenda = q;
}
const fichasFin = s => s.rolda >= s.roldas || s.puntos.filter(p => p > 0).length < (s.n > 1 ? 2 : 1);
const chohan = {
  id: 'chohan', min: 1, max: 8, nd: 2, uni: 'fichas', ops: { roldas: [8, 5, 12] },
  novo(n, o) { const s = Object.assign(base(n, 2, 20), { roldas: o.roldas, ap: Array(n).fill(0), tapa: 0 }); di(s, 'm_chotapa', { j: 0 }); return s; },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  ctl: (s, j) => s.fase === 'apostas' ? [{ t: 'parimpar', max: Math.min(10, s.puntos[j]) }] : [TIRAR(2, 'axita_tapa')],
  facer(s, a, x, j) {
    if (a === 'tirar' && s.fase === 'tirar') { s.ap = Array(s.n).fill(0); tira(s, [0, 1], true); s.tapa = 1; s.pend = s.puntos.map((p, q) => p > 0 ? q : -1).filter(q => q >= 0); s.fase = 'apostas'; return di(s, 'm_choapostas'); }
    if (a === 'apostar' && s.pend.includes(j)) { // x: positivo par, negativo impar
      s.ap[j] = Math.sign(x) * Math.max(1, Math.min(10, s.puntos[j], Math.abs(x))); s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { di(s, 'm_choergue'); agarda(s, 900); s.paso = 1; } return;
    }
    if (a === 'seguir' && s.paso === 1) { s.paso = 0; s.tapa = 0; const t = suma(vals(s)), par = t % 2 === 0; s.puntos = s.puntos.map((p, q) => s.ap[q] ? p + (s.ap[q] > 0 === par ? 1 : -1) * Math.abs(s.ap[q]) : p); di(s, par ? 'm_cho' : 'm_han', { n: t }); return agarda(s, 2800); }
    if (a === 'seguir') { if (fichasFin(s)) return fin(s); s.rolda++; rondaFichas(s); s.ap.fill(0); s.fase = 'tirar'; di(s, 'm_chotapa', { j: s.quenda }); }
  },
  bot: s => s.fase === 'apostas' ? ['apostar', (Math.random() < .5 ? 1 : -1) * (1 + Math.floor(Math.random() * 4))] : ['tirar']
};
const bau = {
  id: 'bau', caras: 'bau', min: 1, max: 8, nd: 3, uni: 'fichas', ops: { roldas: [8, 5, 12] },
  novo(n, o) { const s = Object.assign(base(n, 3, 20), { roldas: o.roldas, ap: Array.from({ length: n }, () => Array(7).fill(0)) }); s.pend = [...Array(n).keys()]; s.fase = 'apostas'; di(s, 'm_bauap'); return s; },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  ctl: (s, j) => s.fase === 'apostas' ? [{ t: 'simbolos', max: Math.min(6, s.puntos[j]) }] : [TIRAR(3)],
  facer(s, a, x, j) {
    if (a === 'apostar' && s.pend.includes(j)) {
      let r = Math.min(6, s.puntos[j]); s.ap[j] = Array(7).fill(0); for (let f = 1; f <= 6; f++) { const q = Math.max(0, Math.min(r, x[f] | 0)); s.ap[j][f] = q; r -= q; }
      s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); } return;
    }
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => d.g = 0); tira(s, [0, 1, 2]); const c = conta(vals(s)); let mx = 0, mj = -1;
      s.puntos = s.puntos.map((p, q) => { let g = 0; for (let f = 1; f <= 6; f++) g += s.ap[q][f] * (c[f] || -1); if (g > mx) { mx = g; mj = q; } return p + g; });
      di(s, mj >= 0 ? 'm_baug' : 'm_baun', { j: mj, n: mx }); return agarda(s, 2900);
    }
    if (a === 'seguir') { if (fichasFin(s)) return fin(s); s.rolda++; rondaFichas(s); s.ap = s.ap.map(() => Array(7).fill(0)); s.fase = 'apostas'; di(s, 'm_bauap'); }
  },
  bot: (s, j) => { if (s.fase !== 'apostas') return ['tirar']; const x = Array(7).fill(0); for (let i = 0; i < Math.min(3, s.puntos[j]); i++) x[1 + Math.floor(Math.random() * 6)]++; return ['apostar', x]; }
};

/* ---------- Bo Bing ---------- */
export const PREMIOS = [['xiucai', 32, 1], ['juren', 16, 2], ['jinshi', 8, 4], ['tanhua', 4, 8], ['bangyan', 2, 16]];
export function manBobing(v) {
  const c = conta(v), q = c[4], mx = Math.max(...c), f = c.indexOf(mx);
  if (mx === 6 && f !== 4) return { p: 5, z: 500 }; if (q >= 5) return { p: 5, z: 400 + q }; if (mx === 5) return { p: 5, z: c[4] ? 300 : 200 };
  if (q === 4) return { p: 5, z: 100 + suma(v) - 16 };
  if (c.slice(1).every(x => x === 1)) return { p: 4 }; if (q === 3) return { p: 3 }; if (mx === 4) return { p: 2 }; if (q === 2) return { p: 1 }; if (q === 1) return { p: 0 };
  return null;
}
const bobing = {
  id: 'bobing', min: 2, max: 10, nd: 6, uni: 'pts', ops: { roldas: [8, 5, 12] },
  novo: (n, o) => Object.assign(base(n, 6), { roldas: o.roldas, stock: PREMIOS.map(p => p[1]), zy: null }),
  ctl: s => [TIRAR(6), { t: 'premios', stock: s.stock, zy: s.zy ? s.zy.j : -1 }],
  facer(s, a) {
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => d.g = 0); tira(s, [0, 1, 2, 3, 4, 5]); const m = manBobing(vals(s)), j = s.quenda;
      if (!m) di(s, 'm_bobno', { j });
      else if (m.p === 5) { if (!s.zy || m.z > s.zy.z) { if (s.zy) s.puntos[s.zy.j] -= 32; s.puntos[j] += 32; di(s, s.zy && s.zy.j !== j ? 'm_zyrouba' : 'm_zy', { j }); s.zy = { j, z: m.z }; } else di(s, 'm_zyno', { j }); }
      else if (s.stock[m.p]) { s.stock[m.p]--; s.puntos[j] += PREMIOS[m.p][2]; di(s, 'm_premio', { j, c: 'bb_' + PREMIOS[m.p][0], n: PREMIOS[m.p][2] }); }
      else di(s, 'm_bobno', { j });
      return agarda(s, 1900);
    }
    if (a === 'seguir') pasa(s, false);
  },
  bot: () => ['tirar']
};

/* ---------- Mentireiro (Dudo) ---------- */
export function valeAposta(prev, c, f, pal, total) {
  if (c < 1 || c > total || f < 1 || f > 6) return false;
  if (!prev) return pal || f !== 1;
  if (pal) return f === prev.f && c > prev.c;
  if (prev.f !== 1) return f === 1 ? c >= Math.ceil(prev.c / 2) : c > prev.c || c === prev.c && f > prev.f;
  return f === 1 ? c > prev.c : c >= prev.c * 2 + 1;
}
const dudo = {
  id: 'dudo', min: 2, max: 6, nd: 5, uni: 'dados', oculto: true, ops: { ini: [5, 3] },
  novo(n, o) { const s = Object.assign(base(n, 0, o.ini), { fora: Array(n).fill(false), foiPal: Array(n).fill(false), rolda: 0 }); this.rolda(s, 0); return s; },
  rolda(s, j) { s.rolda++; s.quenda = j; s.ap = null; s.apj = -1; s.maos = s.puntos.map(() => null); s.rev = 0; s.dados = []; s.pend = s.puntos.map((p, q) => p > 0 ? q : -1).filter(q => q >= 0); s.fase = 'cubilete'; di(s, s.pal ? 'm_palifico' : 'm_dudotira', { j }); },
  activos: s => s.fase === 'cubilete' ? s.pend : [s.quenda],
  ctl(s, j) {
    if (s.fase === 'cubilete') return [TIRAR(s.puntos[j], 'axita_tapa')];
    return [{ t: 'privado', d: s.maos[j] }, { t: 'aposta', prev: s.ap, pal: !!s.pal, total: suma(s.puntos) }, ...(s.ap ? [BTN('dubido', 'dubido', {}, { mal: 1 })] : [])];
  },
  facer(s, a, x, j) {
    if (a === 'tirar' && s.fase === 'cubilete' && s.pend.includes(j)) {
      s.maos[j] = Array.from({ length: s.puntos[j] }, D6).sort(); s.pend = s.pend.filter(q => q !== j); s.tir = { n: (s.tir ? s.tir.n : 0) + 1, idx: [], j, oculta: true };
      if (!s.pend.length) { s.fase = 'apostas'; di(s, 'm_dudoabre', { j: s.quenda }); } return;
    }
    if (a === 'apostar' && s.fase === 'apostas' && valeAposta(s.ap, x[0], x[1], s.pal, suma(s.puntos))) { s.ap = { c: x[0], f: x[1] }; s.apj = s.quenda; di(s, 'm_dudoap', { j: s.quenda, c: x[0], f: x[1] }); s.quenda = seguinte(s); return; }
    if (a === 'dubido' && s.fase === 'apostas' && s.ap) {
      const t = s.maos.flat().filter(v => v === s.ap.f || !s.pal && v === 1).length, menteu = t < s.ap.c, p = menteu ? s.apj : s.quenda;
      s.rev = 1; s.perde = p; s.tot = t; di(s, menteu ? 'm_dudomente' : 'm_dudocerto', { j: s.quenda, q: s.apj, n: t, c: s.ap.c, f: s.ap.f, p }); return agarda(s, 5200);
    }
    if (a === 'seguir') {
      const p = s.perde; s.puntos[p]--; s.pal = 0; if (!s.puntos[p]) s.fora[p] = true;
      const vivos = s.fora.filter(x => !x).length; if (vivos === 1) { s.maos = s.puntos.map(() => null); return fin(s); }
      if (s.puntos[p] === 1 && !s.foiPal[p] && vivos > 2) { s.foiPal[p] = true; s.pal = 1; }
      this.rolda(s, s.fora[p] ? seguinte(s, p) : p);
    }
  },
  bot(s, j) {
    if (s.fase === 'cubilete') return ['tirar'];
    const m = s.maos[j], tot = suma(s.puntos), o = tot - m.length;
    const prob = (c, f) => { const q = f === 1 || s.pal ? 1 / 6 : 1 / 3, k = c - m.filter(v => v === f || !s.pal && v === 1).length; if (k <= 0) return 1; let p = 0, b = 1; for (let i = 0; i <= o; i++) { if (i >= k) p += b * q ** i * (1 - q) ** (o - i); b = b * (o - i) / (i + 1); } return p; };
    const l = []; for (let c = 1; c <= tot; c++) for (let f = 1; f <= 6; f++) if (valeAposta(s.ap, c, f, s.pal, tot)) l.push([c, f, prob(c, f) + Math.random() * .12]);
    if (!s.ap) { const b = l.filter(x => x[2] > .55).sort((a, b) => b[0] - a[0] || b[2] - a[2]); return ['apostar', (b[Math.floor(Math.random() * Math.min(3, b.length))] || l[0]).slice(0, 2)]; }
    const b = l.sort((a, b) => b[2] - a[2])[0], pp = prob(s.ap.c, s.ap.f);
    return !b || pp < .28 || 1 - pp > b[2] ? ['dubido'] : ['apostar', b.slice(0, 2)];
  }
};

/* ---------- Mia / Mäxchen ---------- */
export const ESCALA = [31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21];
const nMia = v => Math.max(...v) * 10 + Math.min(...v);
const mia = {
  id: 'mia', min: 2, max: 8, nd: 2, uni: 'vidas', oculto: true, ops: { vidas: [3, 5] },
  novo(n, o) { const s = Object.assign(base(n, 2, o.vidas), { fora: Array(n).fill(false), prev: -1, tapa: 0, apj: -1 }); di(s, 'm_miatira', { j: 0 }); return s; },
  ctl(s) {
    if (s.fase === 'tirar') return [TIRAR(2, 'axita_tapa')];
    if (s.fase === 'anuncio') return [{ t: 'privado', d: vals(s) }, { t: 'mia', prev: s.prev, real: ESCALA.indexOf(nMia(vals(s))) }];
    return [BTN('creo', s.prev === 20 ? 'creo_mia' : 'creo', {}, { pri: 1 }), BTN('dubido', 'mentira', {}, { mal: 1 })];
  },
  facer(s, a, x) {
    if (a === 'tirar' && s.fase === 'tirar') { s.dados.forEach(d => d.g = 0); tira(s, [0, 1], true); s.tapa = 1; s.fase = 'anuncio'; return di(s, 'm_miaanuncia', { j: s.quenda }); }
    if (a === 'anunciar' && s.fase === 'anuncio' && x > s.prev && x < 21) { s.prev = x; s.apj = s.quenda; s.quenda = seguinte(s); s.fase = 'resposta'; return di(s, 'm_miadi', { j: s.apj, v: ESCALA[x], q: s.quenda }); }
    if (a === 'creo' && s.fase === 'resposta') { if (s.prev === 20) { s.perde = s.quenda; s.perden = 1; di(s, 'm_miacre', { j: s.quenda }); return agarda(s, 2200); } s.fase = 'tirar'; s.tapa = 0; return di(s, 'm_miasupera', { j: s.quenda, v: ESCALA[s.prev] }); }
    if (a === 'dubido' && s.fase === 'resposta') { s.tapa = 0; s.rev = 1; const r = ESCALA.indexOf(nMia(vals(s))), menteu = r < s.prev; s.perde = menteu ? s.apj : s.quenda; s.perden = !menteu && s.prev === 20 ? 2 : 1; di(s, menteu ? 'm_miamente' : 'm_miacerto', { q: s.apj, j: s.quenda, v: ESCALA[r], n: s.perden }); return agarda(s, 3400); }
    if (a === 'seguir') { const p = s.perde; s.rev = 0; s.puntos[p] = Math.max(0, s.puntos[p] - s.perden); if (!s.puntos[p]) s.fora[p] = true; s.tapa = 0; if (s.fora.filter(x => !x).length === 1) return fin(s); s.rolda++; s.prev = -1; s.quenda = s.fora[p] ? seguinte(s, p) : p; s.fase = 'tirar'; di(s, 'm_miatira', { j: s.quenda }); }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar'];
    const w = i => i >= 14 && i < 20 ? 1 : 2, pmais = i => { let t = 0; for (let k = i; k < 21; k++) t += w(k); return t / 36; };
    if (s.fase === 'anuncio') { const r = ESCALA.indexOf(nMia(vals(s))); if (r > s.prev) return ['anunciar', r]; return ['anunciar', Math.min(20, s.prev + 1 + Math.floor(Math.random() * 3))]; }
    return Math.random() < Math.pow(1 - pmais(s.prev), 2.2) * (s.prev >= 14 ? 1 : .75) ? ['dubido'] : ['creo'];
  }
};

/* ================= segunda fornada ================= */
const metaUltima = (s) => { s.quenda = seguinte(s); if (s.quenda === 0) s.rolda++; if (s.quenda === s.ultima) { fin(s); return true; } return false; };

/* ---------- Strike: os dados da area quedan e pódense mover a golpes (física real) ---------- */
export const nChoque = s => s.dados.length ? 1 : Math.min(8, s.puntos[s.quenda]);
const choque = {
  id: 'choque', caras: 'x', fisica: true, min: 2, max: 6, nd: 0, uni: 'dados', ops: {},
  novo(n) { const s = Object.assign(base(n, 0, [0, 0, 8, 7, 6, 5, 4][n]), { fora: Array(n).fill(false), sid: 1, tirou: 0 }); s.dados = [{ id: 0, v: 2 + rnd(5), g: 0 }]; return s; },
  ctl: s => [Object.assign(TIRAR(nChoque(s), nChoque(s) > 1 ? 'tirar_n' : 'tirar_un')), ...(s.tirou ? [BTN('plantar', 'pasar')] : []), { t: 'info', k: 'i_man', p: { n: s.puntos[s.quenda] } }],
  facer(s, a, x) { // x: caras de todos os dados tras o choque (vén da física); sen física, sortéase
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') {
      const n = nChoque(s), v = Array.isArray(x) && x.length === s.dados.length + n ? x : [...s.dados.map(d => Math.random() < .25 ? D6() : d.v), ...Array.from({ length: n }, D6)];
      s.puntos[j] -= n; for (let i = 0; i < n; i++) s.dados.push({ id: s.sid++, v: 0, g: 0 }); s.dados.forEach((d, i) => { d.v = v[i]; d.g = 0; });
      s.tir = { n: (s.tir ? s.tir.n : 0) + 1, idx: s.dados.map((_, i) => i).slice(-n), j }; s.tirou = 1;
      const c = conta(vals(s)), xs = c[1]; let q = 0; s.dados.forEach(d => { if (d.v > 1 && c[d.v] > 1) { d.g = 2; q++; } }); s.colle = q; s.mal = !q && xs ? 1 : 0;
      di(s, q ? 'm_chcolle' : xs ? 'm_chx' : 'm_chnada', { j, n: q || xs }); return agarda(s, q || xs ? 1500 : 500);
    }
    if (a === 'plantar' && s.tirou && s.fase === 'tirar') { s.colle = 1; return this.facer(s, 'seguir'); }
    if (a === 'seguir') {
      const q = s.dados.filter(d => d.g === 2).length; s.puntos[j] += q; s.dados = s.dados.filter(d => d.g !== 2 && d.v !== 1);
      if (!s.colle && s.puntos[j] > 0) { s.fase = 'tirar'; return di(s, 'm_chsegue', { j }); }
      if (!s.puntos[j]) s.fora[j] = true; const vivos = s.fora.map((f, k) => f ? -1 : k).filter(k => k >= 0);
      if (vivos.length <= 1) return fin(s); const ant = j; s.quenda = seguinte(s); if (s.quenda <= ant) s.rolda++; s.tirou = 0; s.colle = 0; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot: s => !s.tirou ? ['tirar'] : s.puntos[s.quenda] > 1 && (s.dados.length >= 3 || Math.random() < .35) && s.dados.length ? ['tirar'] : ['plantar']
};

/* ---------- Zombie Dice: tres disparos e fóra ---------- */
export const marSimb = (c, v) => v <= [3, 2, 1][c] ? 0 : v <= [5, 4, 3][c] ? 1 : 2; // 0 cerebro · 1 pegadas · 2 disparo
const percebes = {
  id: 'percebes', min: 1, max: 8, nd: 3, uni: 'pts', ops: { meta: [13, 20, 8] },
  novo: (n, o) => { const s = Object.assign(base(n, 3), { meta: o.meta, acum: 0, ondas: 0, bolsa: [6, 4, 3], usados: [0, 0, 0] }); s.dados.forEach(d => d.tipo = 'mar0'); return s; },
  taboa: s => ({ t: 'mar', p: s.acum, o: s.ondas, b: s.bolsa }),
  ctl(s) { return [this.taboa(s), TIRAR(3), ...(s.fase === 'escoller' && s.acum ? [BTN('plantar', 'plantar_n', { n: s.acum })] : [])]; },
  facer(s, a) {
    const j = s.quenda, col = d => +d.tipo[3];
    if (a === 'tirar' && (s.fase === 'tirar' || s.fase === 'escoller')) {
      let q = s.fase === 'tirar' ? [] : s.dados.filter(d => marSimb(col(d), d.v) === 1).map(col);
      while (q.length < 3) { let t = suma(s.bolsa); if (!t) { s.bolsa = s.usados.slice(); s.usados = [0, 0, 0]; t = suma(s.bolsa); if (!t) { s.bolsa = [6, 4, 3]; t = 13; } } let r = rnd(t), c = 0; while (r >= s.bolsa[c]) r -= s.bolsa[c++]; s.bolsa[c]--; q.push(c); }
      s.dados = q.map(c => ({ v: 0, g: 0, tipo: 'mar' + c })); tira(s, [0, 1, 2]); const r = s.dados.map(d => marSimb(col(d), d.v)); let p = 0, o = 0; r.forEach((x, i) => { if (x === 0) { p++; s.usados[col(s.dados[i])]++; } if (x === 2) o++; });
      s.acum += p; s.ondas += o; if (s.ondas >= 3) { s.acum = 0; s.mal = 1; di(s, 'm_ondas', { j }); return agarda(s, 2400); }
      s.fase = 'escoller'; return di(s, 'm_percebes', { n: s.acum, o: s.ondas });
    }
    if (a === 'plantar' && s.fase === 'escoller' && s.acum) { s.puntos[j] += s.acum; di(s, 'm_suma', { j, n: s.acum }); if (s.puntos[j] >= s.meta && s.ultima === undefined) { s.ultima = j; di(s, 'm_ultima', { j }); } return agarda(s, 1700); }
    if (a === 'seguir') { if (metaUltima(s)) return; s.acum = s.ondas = 0; s.bolsa = [6, 4, 3]; s.usados = [0, 0, 0]; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot(s) { if (s.fase === 'tirar' || !s.acum) return ['tirar']; if (s.ultima !== undefined && s.puntos[s.quenda] + s.acum <= Math.max(...s.puntos)) return ['tirar']; return s.ondas === 2 || s.ondas === 1 && s.acum >= 4 || s.acum >= 7 || s.puntos[s.quenda] + s.acum >= s.meta ? ['plantar'] : ['tirar']; }
};

/* ---------- Pickomino: pezas do 21 ao 36 ---------- */
export const chourizos = n => Math.ceil((n - 20) / 4);
const churrasco = {
  id: 'churrasco', caras: 'chur', min: 2, max: 7, nd: 8, uni: 'pts', ops: {},
  novo: n => Object.assign(base(n, 8), { grella: Array.from({ length: 16 }, (_, i) => 21 + i), pilas: Array.from({ length: n }, () => []) }),
  total: s => suma(s.dados.filter(d => d.g).map(d => Math.min(5, d.v))),
  alvo(s) { const t = this.total(s), j = s.quenda; if (!s.dados.some(d => d.g && d.v === 6)) return null; const r = s.pilas.findIndex((p, k) => k !== j && p.length && p[p.length - 1] === t); if (r >= 0) return { n: t, de: r }; const g = s.grella.filter(x => x <= t); return g.length ? { n: g[g.length - 1], de: -1 } : null; },
  taboa(s) { const a = s.fase === 'escoller' ? this.alvo(s) : null; return { t: 'grella', g: s.grella, tops: s.pilas.map(p => p[p.length - 1] || 0), alvo: a ? a.n : 0 }; },
  // as seis caras: cantas saíron, cales están xa usadas e cal está escollida
  grupos: s => ({ t: 'grupos', l: [1, 2, 3, 4, 5, 6].map(v => ({ v, n: s.dados.filter(d => d.g !== 1 && d.v === v).length, u: s.dados.filter(d => d.g === 1 && d.v === v).length, s: s.dados.some(d => d.g === 2 && d.v === v) })) }),
  estado(s, a) { // por que se pode (ou non) coller peza
    const n = this.total(s), min = Math.min(s.grella[0] || 99, ...s.pilas.map((p, j) => j !== s.quenda && p.length ? p[p.length - 1] : 99));
    if (a) return { t: 'info', k: a.de >= 0 ? 'i_chrouba' : a.n === n ? 'i_chcolle' : 'i_chbaixa', p: a.de >= 0 ? { n, m: a.n, q: a.de } : { n, m: a.n } };
    if (!s.dados.some(d => d.g)) return { t: 'info', k: 'i_chescolle' };
    return { t: 'info', k: s.dados.some(d => d.g && d.v === 6) ? 'i_chpouco' : 'i_chsenverme', p: { n, m: min } };
  },
  mortas: s => { const c = new Set([...s.grella, ...s.pilas.flat()]); return Array.from({ length: 16 }, (_, i) => 21 + i).filter(n => !c.has(n)); },
  podes: s => { const g = new Set(vals(s, 1)); return s.dados.map((d, i) => d.g !== 1 && !g.has(d.v) ? i : -1).filter(i => i >= 0); },
  ctl(s) {
    if (s.fase === 'tirar') return [this.taboa(s), TIRAR(8)]; const e = vals(s, 2).length, a = this.alvo(s), l = libres(s).length;
    return [{ t: 'dados', toc: this.podes(s) }, this.taboa(s), this.grupos(s), this.estado(s, a), Object.assign(TIRAR(l, 'tirar_n'), { off: !e || !l }), BTN('plantar', !a ? 'coller' : a.de >= 0 ? 'roubar_n' : 'coller_n', { n: a ? a.n : 0 }, { off: !e || !a })];
  },
  falla(s, k) { // devolve a súa peza de arriba e dáselle a volta á máis alta, agás que sexa a mesma. Sen pezas, non pasa nada
    const j = s.quenda, p = s.pilas[j]; s.mal = 1;
    if (p.length) { const x = p.pop(); s.puntos[j] -= chourizos(x); s.grella.push(x); s.grella.sort((a, b) => a - b); const mx = s.grella[s.grella.length - 1]; if (mx !== x) s.grella.pop(); di(s, mx !== x ? 'm_devolve2' : 'm_devolve', { j, n: x, m: mx }); } else di(s, k, { j });
    agarda(s, 3600);
  },
  remata(s) { fin(s); const al = j => Math.max(0, ...s.pilas[j]); s.orde.sort((a, b) => s.puntos[b] - s.puntos[a] || al(b) - al(a)); s.gan = [s.orde[0]]; }, // empate: gaña a peza máis alta
  facer(s, a, x) {
    const j = s.quenda;
    if ((a === 'tocar' || a === 'escoller') && s.fase === 'escoller') { const i = Array.isArray(x) ? x[0] : x; if (!this.podes(s).includes(i)) return; const v = s.dados[i].v, xa = s.dados[i].g === 2; s.dados.forEach(d => { if (d.g !== 1) d.g = d.v === v && !xa ? 2 : 0; }); return; }
    if (a === 'tirar' && (s.fase === 'tirar' || s.fase === 'escoller' && vals(s, 2).length && libres(s).length)) {
      s.dados.forEach(d => { if (d.g === 2) d.g = 1; }); if (s.fase === 'tirar') s.dados.forEach(d => d.g = 0); tira(s, libres(s)); s.fase = 'escoller';
      if (!this.podes(s).length) return this.falla(s, 'm_chfalla'); return di(s, 'm_chgrupo', {});
    }
    if (a === 'plantar' && s.fase === 'escoller' && vals(s, 2).length) { const t = this.alvo(s); if (!t) return; if (t.de >= 0) { s.pilas[t.de].pop(); s.puntos[t.de] -= chourizos(t.n); di(s, 'm_churouba', { j, n: t.n, q: t.de }); } else { s.grella = s.grella.filter(y => y !== t.n); di(s, 'm_chucolle', { j, n: t.n }); } s.pilas[j].push(t.n); s.puntos[j] += chourizos(t.n); return agarda(s, 2000); }
    if (a === 'seguir') { if (!s.grella.length) return this.remata(s); s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.dados.forEach(d => { d.g = 0; }); s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar']; const l = libres(s).length;
    if (!vals(s, 2).length) { const c = conta(s.dados.filter(d => d.g !== 1).map(d => d.v)), tenC = vals(s, 1).includes(6); let m = -1, mv = -1; this.podes(s).forEach(i => { const v = s.dados[i].v, q = Math.min(5, v) * c[v] - c[v] * 1.6 + (v === 6 && !tenC ? 5 : 0); if (q > mv || m < 0) { mv = q; m = i; } }); return ['escoller', [m]]; }
    const a = this.alvo(s), novas = new Set(s.dados.filter(d => d.g).map(d => d.v)).size; if (!a) return l ? ['tirar'] : ['falla'];
    return a.de >= 0 || !l || l <= 3 || Math.pow(novas / 6, l) > .12 || a.n >= 28 ? ['plantar'] : ['tirar'];
  }
};
{ const f = churrasco.facer; churrasco.facer = function (s, a, x) { if (a === 'falla' && s.fase === 'escoller' && !libres(s).length && !this.alvo(s)) { s.dados.forEach(d => d.g = 1); return this.falla(s, 'm_chfalla'); } return f.call(this, s, a, x); };
  const c = churrasco.ctl; churrasco.ctl = function (s) { const r = c.call(this, s); if (s.fase === 'escoller' && vals(s, 2).length && !libres(s).length && !this.alvo(s)) { r.splice(r.length - 2, 2, BTN('falla', 'render')); } return r; }; }

/* ---------- Las Vegas: maiorías ---------- */
const furanchos = {
  id: 'furanchos', min: 2, max: 6, nd: 8, uni: 'pts', ops: { roldas: [4, 3, 2] },
  novo(n, o) { const s = Object.assign(base(n, 8), { roldas: o.roldas }); this.monta(s); return s; },
  monta(s) { s.resta = Array(s.n).fill(8); s.casas = Array.from({ length: 6 }, () => { const p = []; while (suma(p) < 50) p.push(10 * (1 + rnd(9))); return { p: p.sort((a, b) => b - a), c: Array(s.n).fill(0) }; }); s.dados = novosDados(8); },
  taboa: (s, on) => ({ t: 'furan', casas: s.casas, on: !!on, pon: on ? conta(vals(s)) : null }),
  ctl(s) { return s.fase === 'tirar' ? [this.taboa(s), TIRAR(s.resta[s.quenda], 'tirar_n')] : [{ t: 'dados', toc: s.dados.map((_, i) => i) }, this.taboa(s, true)]; },
  facer(s, a, x) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') { s.dados = novosDados(s.resta[j]); tira(s, libres(s)); s.fase = 'escoller'; return di(s, 'm_furan', {}); }
    if (a === 'tocar') { a = 'casa'; x = s.dados[x] && s.dados[x].v; }
    if (a === 'casa' && s.fase === 'escoller') { const q = conta(vals(s))[x]; if (!q) return; s.casas[x - 1].c[j] += q; s.resta[j] -= q; s.dados = s.dados.filter(d => d.v !== x); di(s, 'm_furpon', { j, n: q, v: x }); return agarda(s, 1000); }
    if (a === 'seguir') {
      if (s.resolto) { s.resolto = 0; if (s.rolda >= s.roldas) return fin(s); s.rolda++; this.monta(s); s.quenda = (s.rolda - 1) % s.n; s.fase = 'tirar'; return di(s, 'm_quenda', { j: s.quenda }); }
      if (s.resta.some(r => r)) { do s.quenda = (s.quenda + 1) % s.n; while (!s.resta[s.quenda]); s.dados = novosDados(s.resta[s.quenda]); s.fase = 'tirar'; return di(s, 'm_quenda', { j: s.quenda }); }
      const g = Array(s.n).fill(0); s.casas.forEach(h => { const r = h.c.map((c, k) => [c, k]).filter(([c]) => c && h.c.filter(y => y === c).length === 1).sort((p, q) => q[0] - p[0]); h.g = []; h.p.forEach((v, i) => { if (r[i]) { g[r[i][1]] += v; h.g[i] = r[i][1]; } }); });
      s.puntos = s.puntos.map((p, k) => p + g[k]); const m = Math.max(...g); s.resolto = 1; s.dados = []; di(s, 'm_furfin', { j: g.indexOf(m), n: m }); return agarda(s, 5000);
    }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar']; const c = conta(vals(s)), j = s.quenda; let m = 0, mv = -1e9;
    for (let f = 1; f <= 6; f++) { if (!c[f]) continue; const h = s.casas[f - 1], mi = h.c[j] + c[f], o = h.c.filter((_, k) => k !== j), sup = o.filter(q => q > mi).length, v = (o.includes(mi) ? -1 : h.p[sup] || 0) - c[f] * 11 - (h.c[j] > Math.max(0, ...o) ? 20 : 0); if (v > mv) { mv = v; m = f; } } return ['casa', m];
  }
};

/* ---------- Can't Stop: catro dados, dúas parellas ---------- */
export const ALTO = [0, 0, 3, 5, 7, 9, 11, 13, 11, 9, 7, 5, 3];
const cumes = {
  id: 'cumes', min: 1, max: 4, nd: 4, uni: 'cumes', ops: { meta: [3, 2, 4] },
  novo: (n, o) => Object.assign(base(n, 4), { meta: o.meta, pos: Array.from({ length: n }, () => Array(13).fill(0)), dono: Array(13).fill(-1), cor: {} }),
  taboa: s => ({ t: 'cumes', pos: s.pos, dono: s.dono, cor: s.cor }),
  mover(s, c, k) { // avanza na columna k sobre unha copia das cordadas
    if (s.dono[k] >= 0) return null; const v = c[k] !== undefined ? c[k] : Object.keys(c).length < 3 ? s.pos[s.quenda][k] : null; if (v === null || v >= ALTO[k]) return null; return { ...c, [k]: v + 1 };
  },
  xogadas(s) {
    const [a, b, c, d] = vals(s), r = [], vis = new Set(); const mete = l => { const k = l.slice().sort((x, y) => x - y).join(); if (!vis.has(k)) { vis.add(k); r.push(l); } };
    for (const [p, q] of [[a + b, c + d], [a + c, b + d], [a + d, b + c]]) { const m1 = this.mover(s, s.cor, p), m2 = m1 && this.mover(s, m1, q), n1 = this.mover(s, s.cor, q); if (m2) mete([p, q]); else { if (m1) mete([p]); if (n1) mete([q]); } } return r;
  },
  ctl(s) { if (s.fase === 'xogada') return [this.taboa(s), ...this.xogadas(s).map(l => BTN('mover', 'par_n', { n: l.join(' + ') }, { x: l, pri: 1 }))]; return [this.taboa(s), TIRAR(4), ...(s.fase === 'segue' ? [BTN('plantar', 'plantar')] : [])]; },
  facer(s, a, x) {
    const j = s.quenda;
    if (a === 'tirar' && (s.fase === 'tirar' || s.fase === 'segue')) { s.dados.forEach(d => d.g = 0); tira(s, [0, 1, 2, 3]); if (!this.xogadas(s).length) { s.cor = {}; s.mal = 1; di(s, 'm_cumecae', { j }); return agarda(s, 2400); } s.fase = 'xogada'; return di(s, 'm_cume', {}); }
    if (a === 'mover' && s.fase === 'xogada' && this.xogadas(s).some(l => l + '' === x + '')) { x.forEach(k => { const m = this.mover(s, s.cor, k); if (m) s.cor = m; }); s.fase = 'segue'; return di(s, 'm_cumesegue', {}); }
    if (a === 'plantar' && s.fase === 'segue') { let g = 0; for (const k in s.cor) { s.pos[j][k] = s.cor[k]; if (s.cor[k] >= ALTO[k]) { s.dono[k] = j; g++; } } s.cor = {}; s.puntos[j] += g; di(s, g ? 'm_cumegana' : 'm_cumepara', { j, n: s.puntos[j] }); if (s.puntos[j] >= s.meta) return fin(s); return agarda(s, 1500); }
    if (a === 'seguir') { s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot(s) {
    const w = k => Math.abs(7 - k) + 1, j = s.quenda;
    if (s.fase === 'xogada') return ['mover', this.xogadas(s).map(l => [l, suma(l.map(k => (s.cor[k] !== undefined ? 6 : 6 - w(k)) + s.pos[j][k] / ALTO[k] * 5))]).sort((a, b) => b[1] - a[1])[0][0]];
    if (s.fase === 'tirar') return ['tirar']; let p = 0, g = 0; const ks = Object.keys(s.cor); ks.forEach(k => { const av = s.cor[k] - s.pos[j][k]; p += (av + 1) * w(+k); if (s.cor[k] >= ALTO[k]) g++; }); if (ks.length < 3 && !g) return ['tirar']; return g || p >= 26 ? ['plantar'] : ['tirar'];
  }
};

/* ---------- Qwixx ---------- */
export const FILAS = [0, 1, 2, 3], numFila = (f, i) => f < 2 ? i + 2 : 12 - i; // vermella e amarela soben; verde e azul baixan
const filas = {
  id: 'filas', min: 1, max: 5, nd: 6, uni: 'pts', ops: {},
  novo(n) { const s = Object.assign(base(n, 6), { m: Array.from({ length: n }, () => [[], [], [], []]), fallos: Array(n).fill(0), pech: [0, 0, 0, 0], marcou: 0 }); s.dados.forEach((d, i) => d.tipo = i < 2 ? 'num' : 'cor' + (i - 2)); return s; },
  activos: s => s.fase === 'brancos' ? s.pend : [s.quenda],
  pode(s, j, f, v) { const i = f < 2 ? v - 2 : 12 - v, m = s.m[j][f]; if (s.pech[f] || m.length && i <= m[m.length - 1]) return -1; return i === 10 && m.length < 5 ? -1 : i; },
  opcions(s, j) { const r = [], d = s.dados; if (s.fase === 'brancos') FILAS.forEach(f => { const i = this.pode(s, j, f, d[0].v + d[1].v); if (i >= 0) r.push([f, i]); }); else if (s.fase === 'cores') FILAS.forEach(f => { if (d[f + 2].v) for (const b of [0, 1]) { const i = this.pode(s, j, f, d[b].v + d[f + 2].v); if (i >= 0 && !r.some(q => q[0] === f && q[1] === i)) r.push([f, i]); } }); return r; },
  taboa: (s, ac, j) => { j = j === undefined ? s.quenda : j; return { t: 'filas', m: s.m[j], pech: s.pech, ops: [], fallos: s.fallos[j], j }; },
  ctl(s, j) { if (s.fase === 'tirar') return [this.taboa(s, 0, j), TIRAR(6)]; return [{ ...this.taboa(s, 0, j), ops: this.opcions(s, j) }, BTN('pasar', s.fase === 'cores' && !s.marcou ? 'pasar_mal' : 'pasar')]; },
  conta(s) { s.puntos = s.m.map((m, j) => suma(m.map((r, f) => { const k = r.length + (r.includes(10) ? 1 : 0); return k * (k + 1) / 2; })) - 5 * s.fallos[j]); },
  marca(s, j, f, i) { s.m[j][f].push(i); if (i === 10) (s.novos = s.novos || []).push(f); this.conta(s); },
  pecha(s) { (s.novos || []).forEach(f => { s.pech[f] = 1; }); s.novos = []; },
  facer(s, a, x, j) {
    if (a === 'tirar' && s.fase === 'tirar') { tira(s, [0, 1, ...FILAS.filter(f => !s.pech[f]).map(f => f + 2)]); FILAS.forEach(f => { if (s.pech[f]) s.dados[f + 2].v = 0; }); s.marcou = 0; s.fase = 'brancos'; s.pend = [...Array(s.n).keys()].filter(k => this.opcions(s, k).length); di(s, 'm_brancos', { n: s.dados[0].v + s.dados[1].v }); return s.pend.length ? undefined : this.cores(s); }
    if ((a === 'marcar' || a === 'pasar') && s.fase === 'brancos' && s.pend.includes(j)) { if (a === 'marcar') { if (!this.opcions(s, j).some(o => o + '' === x + '')) return; this.marca(s, j, x[0], x[1]); if (j === s.quenda) s.marcou = 1; } s.pend = s.pend.filter(k => k !== j); if (!s.pend.length) this.cores(s); return; }
    if (a === 'marcar' && s.fase === 'cores' && this.opcions(s, j).some(o => o + '' === x + '')) { this.marca(s, j, x[0], x[1]); s.marcou = 1; return this.remata(s); }
    if (a === 'pasar' && s.fase === 'cores') return this.remata(s);
    if (a === 'seguir') { if (s.pech.reduce((p, q) => p + q, 0) >= 2 || s.fallos.some(f => f >= 4)) return fin(s); s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  cores(s) { this.pecha(s); s.fase = 'cores'; if (!this.opcions(s, s.quenda).length) return this.remata(s); di(s, 'm_cores', { j: s.quenda }); },
  remata(s) { this.pecha(s); if (!s.marcou) { s.fallos[s.quenda]++; this.conta(s); s.mal = 1; di(s, 'm_fallo', { j: s.quenda }); } else di(s, 'm_filasfin', { j: s.quenda, n: s.puntos[s.quenda] }); agarda(s, 1100); },
  bot(s, j) {
    if (s.fase === 'tirar') return ['tirar']; const o = this.opcions(s, j).map(([f, i]) => { const m = s.m[j][f]; return [[f, i], i - (m.length ? m[m.length - 1] + 1 : 0) - (i === 10 ? 5 : 0)]; }).sort((a, b) => a[1] - b[1])[0];
    const lim = s.fase === 'cores' ? (s.marcou ? 1 : 3) : j === s.quenda ? 2 : 1; return o && o[1] <= lim ? ['marcar', o[0]] : ['pasar'];
  }
};

/* ---------- Dados murcianos ---------- */
const murcia = {
  id: 'murcia', min: 1, max: 8, nd: 3, uni: 'fichas', ops: { roldas: [8, 5, 12] },
  novo(n, o) { const s = Object.assign(base(n, 3, 20), { roldas: o.roldas, ap: Array.from({ length: n }, () => [0, 0, 0]), tiro: 0 }); s.pend = [...Array(n).keys()]; s.fase = 'apostas'; di(s, 'm_muap'); return s; },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  ctl: (s, j) => s.fase === 'apostas' ? [{ t: 'postas', max: Math.min(6, s.puntos[j]), ops: [['mu_p', '5–7', 1], ['mu_a', '1·1·1', 61], ['mu_g', '14–16', 1]] }] : [TIRAR(3)],
  facer(s, a, x, j) {
    if (a === 'apostar' && s.pend.includes(j) && Array.isArray(x)) { let r = Math.min(6, s.puntos[j]); s.ap[j] = [0, 1, 2].map(i => { const q = Math.max(0, Math.min(r, x[i] | 0)); r -= q; return q; }); s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); } return; }
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => d.g = 0); tira(s, [0, 1, 2]); s.tiro++; const t = suma(vals(s)), g = t === 3 ? 1 : t >= 5 && t <= 7 ? 0 : t >= 14 && t <= 16 ? 2 : -1;
      if (g < 0) return di(s, 'm_munada', { n: t });
      s.puntos = s.puntos.map((p, q) => p + s.ap[q].reduce((m, v, i) => m + (i === g ? v * (g === 1 ? 61 : 1) : -v), 0)); di(s, ['m_mup', 'm_mua', 'm_mug'][g], { n: t }); return agarda(s, 2700);
    }
    if (a === 'seguir') { if (fichasFin(s)) return fin(s); s.rolda++; s.tiro = 0; rondaFichas(s); s.ap = s.ap.map(() => [0, 0, 0]); s.fase = 'apostas'; di(s, 'm_muap'); }
  },
  bot: (s, j) => { if (s.fase !== 'apostas') return ['tirar']; const q = Math.min(s.puntos[j], 1 + Math.floor(Math.random() * 4)), x = [0, 0, 0]; x[Math.random() < .5 ? 0 : 2] = q; if (q < Math.min(6, s.puntos[j]) && Math.random() < .2) x[1] = 1; return ['apostar', x]; }
};

/* ---------- Craps: pase, non pase e campo ---------- */
const craps = {
  id: 'craps', min: 1, max: 8, nd: 2, uni: 'fichas', ops: { roldas: [8, 5, 12] },
  novo(n, o) { const s = Object.assign(base(n, 2, 20), { roldas: o.roldas, ap: Array.from({ length: n }, () => [0, 0, 0]), punto: 0, tiro: 0, sete: false }); s.pend = [...Array(n).keys()]; s.fase = 'apostas'; di(s, 'm_crap'); return s; },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  ctl: (s, j) => s.fase === 'apostas' ? [{ t: 'postas', max: Math.min(6, s.puntos[j]) }] : [TIRAR(2)],
  paga(s, i, m) { s.puntos = s.puntos.map((p, q) => p + s.ap[q][i] * m); s.ap.forEach(a => { a[i] = 0; }); },
  facer(s, a, x, j) {
    if (a === 'apostar' && s.pend.includes(j) && Array.isArray(x)) { let r = Math.min(6, s.puntos[j]); s.ap[j] = [0, 1, 2].map(i => { const q = Math.max(0, Math.min(r, x[i] | 0)); r -= q; return q; }); s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); } return; }
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => { d.g = 0; }); tira(s, [0, 1]); s.tiro++; const n = suma(vals(s));
      if (s.tiro === 1) { // primeira tirada: resólvese o campo, e pode que tamén a liña
        this.paga(s, 2, n === 2 || n === 12 ? 2 : [3, 4, 9, 10, 11].includes(n) ? 1 : -1);
        if (n === 7 || n === 11) { this.paga(s, 0, 1); this.paga(s, 1, -1); di(s, 'm_crnat', { n }); return agarda(s, 2700); }
        if (n === 2 || n === 3 || n === 12) { this.paga(s, 0, -1); this.paga(s, 1, n === 12 ? 0 : 1); di(s, n === 12 ? 'm_crdoce' : 'm_crcraps', { n }); return agarda(s, 2700); }
        s.punto = n; return di(s, 'm_crpunto', { n });
      }
      if (n === s.punto) { this.paga(s, 0, 1); this.paga(s, 1, -1); di(s, 'm_crfeito', { n }); return agarda(s, 2700); }
      if (n === 7) { this.paga(s, 0, -1); this.paga(s, 1, 1); s.sete = true; di(s, 'm_crsete'); return agarda(s, 2700); }
      return di(s, 'm_crsegue', { n, m: s.punto });
    }
    if (a === 'seguir') {
      if (fichasFin(s)) return fin(s); const era = s.quenda, segue = !s.sete && s.puntos[era] > 0; s.rolda++; s.tiro = s.punto = 0; s.sete = false; rondaFichas(s); if (segue) s.quenda = era; // os dados só cambian de man co sete
      s.ap = s.ap.map(() => [0, 0, 0]); s.fase = 'apostas'; di(s, 'm_crap');
    }
  },
  bot: (s, j) => { if (s.fase !== 'apostas') return ['tirar']; const m = Math.min(6, s.puntos[j]), x = [0, 0, 0]; x[Math.random() < .7 ? 0 : 1] = Math.min(m, 1 + Math.floor(Math.random() * 4)); if (suma(x) < m && Math.random() < .3) x[2] = 1; return ['apostar', x]; }
};

/* ---------- LCR: 1 = L · 2 = C · 3 = R · 4, 5 e 6 = punto ---------- */
const lcr = {
  id: 'lcr', caras: 'lcr', min: 3, max: 8, nd: 3, uni: 'fichas', ops: { fichas: [3, 5] },
  novo: (n, o) => Object.assign(base(n, 3, o.fichas), { pote: 0 }),
  ctl: s => [TIRAR(Math.min(3, s.puntos[s.quenda]))],
  facer(s, a) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') {
      const k = Math.min(3, s.puntos[j]); s.dados = novosDados(k); tira(s, s.dados.map((_, i) => i)); const c = conta(vals(s)), e = (j + 1) % s.n, d = (j + s.n - 1) % s.n;
      s.puntos[j] -= c[1] + c[2] + c[3]; s.puntos[e] += c[1]; s.puntos[d] += c[3]; s.pote += c[2];
      const viv = s.puntos.map((p, q) => q).filter(q => s.puntos[q]); if (viv.length === 1) { di(s, 'm_lcfin', { j: viv[0], n: s.pote }); return agarda(s, 2600); }
      di(s, c[1] + c[2] + c[3] ? 'm_lcpasa' : 'm_lcnada', { j, a: c[1], b: c[2], c: c[3] }); return agarda(s, 2100);
    }
    if (a === 'seguir') {
      const viv = s.puntos.map((p, q) => q).filter(q => s.puntos[q]); if (viv.length === 1) { s.puntos[viv[0]] += s.pote; s.pote = 0; return fin(s); }
      do { s.quenda = (s.quenda + 1) % s.n; if (!s.quenda) s.rolda++; } while (!s.puntos[s.quenda]); s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda });
    }
  },
  bot: () => ['tirar']
};

/* ---------- Escaravello (Beetle): 6 corpo · 5 cabeza · 4 ás · 3 patas · 2 antenas · 1 ollos ---------- */
export const PEZAS = [0, 2, 2, 6, 2, 1, 1];
const escaravello = {
  id: 'escaravello', min: 1, max: 8, nd: 1, uni: 'pts', ops: { rep: [0, 1] },
  novo: (n, o) => Object.assign(base(n, 1), { rep: !!o.rep, bi: Array.from({ length: n }, () => [0, 0, 0, 0, 0, 0, 0]) }),
  vale(b, v) { return b[v] < PEZAS[v] && (v === 6 || b[6] > 0 && (v > 2 || b[5] > 0)); },
  ctl: () => [TIRAR(1)],
  facer(s, a) {
    const j = s.quenda, b = s.bi[j];
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados[0].g = 0; tira(s, [0]); const v = s.dados[0].v, ok = this.vale(b, v); s.colleu = ok;
      if (ok) { b[v]++; s.puntos[j]++; di(s, 'm_esc' + v, { j }); if (s.puntos[j] === 14) { di(s, 'm_escfin', { j }); s.todo = true; return agarda(s, 2400); } if (s.rep) return; return agarda(s, 1300); }
      di(s, !b[6] ? 'm_escsencorpo' : v < 3 && !b[5] ? 'm_escsencabeza' : 'm_escxa', { j }); return agarda(s, 1300);
    }
    if (a === 'seguir') { if (s.todo) return fin(s); s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot: () => ['tirar']
};

/* ---------- Drop Dead: os 2 e os 5 morren ---------- */
const dropdead = {
  id: 'dropdead', min: 1, max: 8, nd: 5, uni: 'pts', ops: { roldas: [1, 3, 5] },
  novo: (n, o) => Object.assign(base(n, 5), { roldas: o.roldas, acum: 0 }),
  ctl: s => [{ t: 'info', k: 'i_acum', p: { n: s.acum } }, TIRAR(libres(s).length, 'tirar_n')],
  facer(s, a) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') {
      const ix = libres(s); tira(s, ix); const mo = ix.filter(i => s.dados[i].v === 2 || s.dados[i].v === 5); mo.forEach(i => { s.dados[i].g = 1; });
      if (!mo.length) { const n = suma(ix.map(i => s.dados[i].v)); s.acum += n; s.puntos[j] += n; return di(s, 'm_ddsuma', { n }); }
      if (!libres(s).length) { s.mal = 1; di(s, 'm_ddfin', { j, n: s.acum }); return agarda(s, 2300); }
      return di(s, 'm_ddmorre', { n: mo.length });
    }
    if (a === 'seguir') pasa(s, false, () => { s.acum = 0; s.dados.forEach(d => { d.g = 0; }); });
  },
  bot: () => ['tirar']
};

/* ---------- Martian Dice: 1 tanque · 2 e 3 raio · 4 persoa · 5 vaca · 6 galiña ---------- */
const mSim = v => v === 3 ? 2 : v;
const marciano = {
  id: 'marciano', caras: 'alien', min: 1, max: 8, nd: 13, uni: 'pts', ops: { meta: [25, 15] },
  novo: (n, o) => Object.assign(base(n, 13), { meta: o.meta }),
  conta(s, tamen = true) { const c = [0, 0, 0, 0, 0, 0, 0]; s.dados.forEach(d => { if (d.g === 1 || tamen && d.g === 2) c[mSim(d.v)]++; }); return c; },
  vale(s) { const c = this.conta(s), n = c[4] + c[5] + c[6]; return c[2] < c[1] ? 0 : n + (c[4] && c[5] && c[6] ? 3 : 0); },
  podes(s) { const c = this.conta(s, false); return s.dados.map((d, i) => d.g !== 1 && d.v !== 1 && (mSim(d.v) === 2 || !c[d.v]) ? i : -1).filter(i => i >= 0); },
  grupos(s) { const c = this.conta(s, false); return { t: 'grupos', m: 1, l: [1, 2, 4, 5, 6].map(v => { const f = s.dados.filter(d => d.g !== 1 && mSim(d.v) === v); return { v, n: f.length, u: c[v], x: v === 2 && f.length ? 0 : c[v], s: f.some(d => d.g === 2) }; }) }; },
  ctl(s) {
    if (s.fase === 'tirar') return [TIRAR(13)]; const c = this.conta(s), p = this.vale(s), e = vals(s, 2).length, l = libres(s).length;
    return [{ t: 'dados', toc: this.podes(s) }, this.grupos(s), !e ? { t: 'info', k: 'i_mescolle' } : c[2] < c[1] ? { t: 'info', k: 'i_mfaltan', p: { n: c[1] - c[2] } } : { t: 'info', k: 'i_acum', p: { n: p } },
      Object.assign(TIRAR(l, 'tirar_n'), { off: !e || !l }), BTN('plantar', 'plantar_n', { n: p }, { off: !e || !p && l > 0 })];
  },
  remata(s) { const j = s.quenda, p = this.vale(s); s.puntos[j] += p; if (!p) s.mal = 1; di(s, p ? 'm_suma' : 'm_mnada', { j, n: p }); if (s.puntos[j] >= s.meta && !s.toca) s.toca = true; agarda(s, 2500); },
  facer(s, a, x) {
    if (a === 'tocar' || a === 'escoller') { const i = Array.isArray(x) ? x[0] : x; if (s.fase !== 'escoller' || !this.podes(s).includes(i)) return; const v = mSim(s.dados[i].v), xa = s.dados[i].g === 2; s.dados.forEach(d => { if (d.g !== 1) d.g = mSim(d.v) === v && !xa ? 2 : 0; }); return; }
    if (a === 'tirar' && (s.fase === 'tirar' || s.fase === 'escoller' && vals(s, 2).length && libres(s).length)) {
      s.dados.forEach(d => { if (d.g === 2) d.g = 1; if (s.fase === 'tirar') d.g = 0; }); const ix = libres(s); tira(s, ix); s.fase = 'escoller'; ix.forEach(i => { if (s.dados[i].v === 1) s.dados[i].g = 1; }); // os tanques quedan sempre
      if (!this.podes(s).length) return this.remata(s); return di(s, 'm_mescolle');
    }
    if (a === 'plantar' && s.fase === 'escoller' && vals(s, 2).length) return this.remata(s);
    if (a === 'seguir') { s.quenda = seguinte(s); if (!s.quenda) { if (s.toca) return fin(s); s.rolda++; } s.dados.forEach(d => { d.g = 0; }); s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar']; const l = libres(s).length, c = this.conta(s);
    if (!vals(s, 2).length) {
      let m = -1, mv = -1e9; const falta = c[1] - c[2];
      this.podes(s).forEach(i => { const v = mSim(s.dados[i].v), n = s.dados.filter(d => d.g !== 1 && mSim(d.v) === v).length, q = v === 2 ? (falta > 0 ? 3 + Math.min(n, falta + 1) * 1.5 : n * .3) : n + (l > 6 ? 1 : 0); if (q > mv) { mv = q; m = i; } }); return ['escoller', [m]];
    }
    const p = this.vale(s); if (!l) return ['plantar']; if (!p) return ['tirar']; const tipos = [4, 5, 6].filter(v => c[v]).length;
    return tipos === 3 || l <= 2 || p >= 7 || p >= 4 && l <= 4 && c[2] === c[1] ? ['plantar'] : ['tirar'];
  }
};

/* ---------- Button Men: duelo de dados de 4 a 20 caras ---------- */
export const LADOS = [4, 6, 8, 10, 12, 20];
const FIXOS = [4, 8, 10, 12];
const buttonmen = {
  id: 'buttonmen', min: 2, max: 2, nd: 10, uni: 'pts', ops: { vitorias: [3, 1, 2] },
  novo(n, o) { const s = Object.assign(base(2, 0), { meta: o.vitorias, x: [0, 0], pend: [0, 1], cap: [[], []], voan: null }); s.fase = 'x'; di(s, 'm_bmx'); return s; },
  activos: s => s.fase === 'x' ? s.pend : [s.quenda],
  meus: (s, j) => s.dados.map((d, i) => i).filter(i => (i > 4) === (j === 1) && s.dados[i].v),
  // valor da rolda: enteiro o capturado, a metade o que conservas
  conta(s, j) { return suma(s.cap[j]) + suma(this.meus(s, j).map(i => s.dados[i].l)) / 2; },
  legal(s, at, ob) { if (!at.length || ob === undefined) return false; const v = at.map(i => s.dados[i].v), t = s.dados[ob].v; return at.length === 1 && v[0] >= t || suma(v) === t; },
  ataques(s, j) { const r = [], sb = subs(this.meus(s, j)), al = this.meus(s, 1 - j); al.forEach(ob => sb.forEach(at => { if (this.legal(s, at, ob)) r.push([at, ob]); })); return r; },
  sel(s) { const j = s.quenda, at = this.meus(s, j).filter(i => s.dados[i].g === 2), ob = this.meus(s, 1 - j).find(i => s.dados[i].g === 2); return { at, ob }; },
  taboa(s) { const { at, ob } = this.sel(s); return { t: 'bm', at, ob }; },
  ctl(s, j) {
    if (s.fase === 'x') return [{ t: 'info', k: 'i_bmx' }, { t: 'opcs', a: 'lados', que: 'dn', m: 6, l: LADOS.map(x => ({ x })) }];
    if (s.fase === 'tirar') return [TIRAR(10)];
    const { at, ob } = this.sel(s), ok = this.legal(s, at, ob), n = suma(at.map(i => s.dados[i].v));
    return [{ t: 'dados', toc: s.dados.map((d, i) => d.v ? i : -1).filter(i => i >= 0) }, { t: 'info', k: ok ? 'i_bmok' : at.length && ob !== undefined ? 'i_bmnon' : 'i_bmescolle', p: { n, m: ob !== undefined ? s.dados[ob].v : 0 } }, Object.assign(TIRAR(at.length, 'atacar'), { off: !ok })];
  },
  monta(s) { s.cap = [[], []]; s.voan = null; s.dados = [0, 1].flatMap(j => [...FIXOS, s.x[j]].map((l, k) => ({ v: 0, g: 0, l, tipo: 'p' + l + (j ? 'b' : ''), fx: [(k - 2) * 1.42, j ? -1.9 : .55] }))); s.fase = 'tirar'; s.quenda = s.sae || 0; di(s, 'm_quenda', { j: s.quenda }); },
  segue(s, j) { // toca a j se pode atacar; se non, pasa; se ninguén pode, remata a rolda
    if (this.ataques(s, j).length) { s.quenda = j; s.fase = 'escoller'; return true; }
    if (this.ataques(s, 1 - j).length) { s.quenda = 1 - j; s.fase = 'escoller'; di(s, 'm_bmpasa', { j }); return true; }
    const a = this.conta(s, 0), b = this.conta(s, 1); s.voan = null;
    if (a === b) { s.perde = -1; di(s, 'm_bmempate', { n: a }); } else { const g = a > b ? 0 : 1; s.puntos[g]++; s.perde = 1 - g; di(s, 'm_bmrolda', { j: g, n: Math.max(a, b), m: Math.min(a, b) }); }
    agarda(s, 3600); return false;
  },
  facer(s, a, x, j) {
    if (a === 'lados' && s.fase === 'x' && s.pend.includes(j) && LADOS.includes(x)) { s.x[j] = x; s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) this.monta(s); return; }
    if (a === 'tirar' && s.fase === 'tirar') {
      tira(s, s.dados.map((_, i) => i)); const o = [0, 1].map(j => this.meus(s, j).map(i => s.dados[i].v).sort((p, q) => p - q)), k = o[0].findIndex((v, i) => v !== o[1][i]);
      if (k < 0) { s.perde = -1; di(s, 'm_bmempate', { n: 0 }); return agarda(s, 2600); }
      const ini = o[0][k] < o[1][k] ? 0 : 1; di(s, 'm_bminicia', { j: ini, n: o[ini][k] }); this.segue(s, ini); s.voan = s.fase === 'escoller' ? [] : null; return;
    }
    if (a === 'tocar' && s.fase === 'escoller') { const d = s.dados[x], meu = (x > 4) === (s.quenda === 1); if (!d || !d.v) return; const era = d.g; if (!meu) this.meus(s, 1 - s.quenda).forEach(i => { s.dados[i].g = 0; }); d.g = era ? 0 : 2; s.voan = this.sel(s).at; return; }
    if (a === 'escoller' && s.fase === 'escoller') { s.dados.forEach(d => { d.g = 0; }); [...x[0], x[1]].forEach(i => { s.dados[i].g = 2; }); s.voan = x[0]; return; }
    if (a === 'tirar' && s.fase === 'escoller') {
      const { at, ob } = this.sel(s), eu = s.quenda; if (!this.legal(s, at, ob)) return; const d = s.dados[ob]; s.cap[eu].push(d.l); const t = d.v; d.v = 0; d.g = 0; tira(s, at); di(s, 'm_bmcolle', { j: eu, n: t, m: d.l }); s.voan = [];
      if (!this.meus(s, 1 - eu).length) { this.segue(s, 1 - eu); return; } this.segue(s, 1 - eu); return;
    }
    if (a === 'seguir') { if (s.puntos.some(p => p >= s.meta)) return fin(s); s.rolda++; s.sae = 1 - (s.sae || 0); if (s.perde < 0) return this.monta(s); s.pend = [s.perde]; s.quenda = s.perde; s.fase = 'x'; s.dados = []; s.voan = null; di(s, 'm_bmcambia', { j: s.perde }); }
  },
  bot(s, j) {
    if (s.fase === 'x') return ['lados', LADOS[1 + rnd(5)]]; if (s.fase === 'tirar') return ['tirar'];
    const { at, ob } = this.sel(s); if (this.legal(s, at, ob)) return ['tirar'];
    const nota = ([at, ob]) => { const d = s.dados[ob]; return d.l * 1.5 + d.v * .4 + suma(at.map(i => (s.dados[i].l + 1) / 2 - s.dados[i].v)) * .35; }; return ['escoller', this.ataques(s, j).sort((p, q) => nota(q) - nota(p))[0]];
  }
};

/* ---------- Cthulhu Dice: un dado de 12 e tres fichas de cordura ---------- */
export const simbC = v => v <= 5 ? 1 : v <= 9 ? 2 : v - 7; // 1 signo · 2 tentáculo · 3 símbolo arcano · 4 Cthulhu · 5 ollo
const cthulhu = {
  id: 'cthulhu', caras: 'cth', min: 2, max: 8, nd: 1, uni: 'fichas', ops: { fichas: [3, 5] },
  novo(n, o) { const s = Object.assign(base(n, 1, o.fichas), { pote: 0, lanza: 0, vit: -1 }); s.dados[0].l = 12; this.abre(s, 0); di(s, 'm_empeza', { j: 0 }); return s; },
  vitimas: s => s.puntos.map((p, j) => j).filter(j => j !== s.lanza && s.puntos[j] > 0),
  abre(s, j) { s.lanza = s.quenda = j; s.vit = -1; const v = this.vitimas(s); if (v.length === 1) { s.vit = v[0]; s.fase = 'tirar'; di(s, 'm_ctcontra', { j, q: s.vit }); } else { s.fase = 'vitima'; di(s, 'm_ctquen', { j }); } },
  ctl(s) {
    if (s.fase === 'vitima') return [{ t: 'opcs', a: 'vitima', que: 'nome', m: 2, l: this.vitimas(s).map(x => ({ x })) }];
    if (s.fase === 'ollo') return [{ t: 'info', k: 'i_ctollo' }, { t: 'opcs', a: 'ollo', que: 'cth', m: 4, l: [1, 2, 3, 4].map(x => ({ x })) }];
    return [TIRAR(1)];
  },
  perde(s, j) { if (s.puntos[j] > 0) { s.puntos[j]--; return 1; } return 0; },
  efecto(s, k) {
    const eu = s.quenda, L = s.lanza, V = s.vit, alvo = eu === L ? V : L;
    if (k === 1) { s.pote += this.perde(s, alvo); di(s, 'm_ct1', { j: alvo }); }
    if (k === 2) { const n = this.perde(s, V); if (s.puntos[L] > 0) s.puntos[L] += n; else s.pote += n; di(s, n ? 'm_ct2' : 'm_ct0', { j: L, q: V }); }
    if (k === 3) { if (s.pote) { s.pote--; s.puntos[eu]++; di(s, 'm_ct3', { j: eu }); } else di(s, 'm_ct3b', { j: eu }); }
    if (k === 4) { s.puntos.forEach((p, j) => { s.pote += this.perde(s, j); }); s.mal = 1; di(s, 'm_ct4'); }
    agarda(s, 2300);
  },
  facer(s, a, x) {
    if (a === 'vitima' && s.fase === 'vitima' && this.vitimas(s).includes(x)) { s.vit = x; s.fase = 'tirar'; return di(s, 'm_ctcontra', { j: s.lanza, q: x }); }
    if (a === 'tirar' && s.fase === 'tirar') { s.dados[0].g = 0; tira(s, [0]); const k = simbC(s.dados[0].v); if (k === 5) { s.fase = 'ollo'; return di(s, 'm_ct5', { j: s.quenda }); } return this.efecto(s, k); }
    if (a === 'ollo' && s.fase === 'ollo' && x >= 1 && x <= 4) return this.efecto(s, x);
    if (a === 'seguir') {
      if (s.quenda === s.lanza) { s.quenda = s.vit; s.fase = 'tirar'; return di(s, 'm_ctresponde', { j: s.vit, q: s.lanza }); }
      const viv = s.puntos.filter(p => p > 0).length; if (viv < 2) { fin(s); if (!viv) { s.gan = []; s.casa = 'm_ctgana'; } return; }
      const j = (s.lanza + 1) % s.n; if (!j) s.rolda++; this.abre(s, j);
    }
  },
  bot(s) {
    if (s.fase === 'vitima') { const v = this.vitimas(s), m = Math.max(...v.map(j => s.puntos[j])), b = v.filter(j => s.puntos[j] === m); return ['vitima', b[rnd(b.length)]]; }
    if (s.fase === 'ollo') { const eu = s.quenda; return ['ollo', eu === s.lanza ? s.puntos[eu] ? 2 : s.pote ? 3 : 1 : s.puntos[eu] && s.puntos[s.lanza] ? 1 : s.pote ? 3 : 1]; }
    return ['tirar'];
  }
};

/* ---------- Knucklebones: dúas grellas de 3×3 enfrontadas ---------- */
export const valColuna = c => suma([1, 2, 3, 4, 5, 6].map(v => { const n = c.filter(x => x === v).length; return v * n * n; }));
const knuckle = {
  id: 'knuckle', min: 2, max: 2, nd: 1, uni: 'pts', ops: {},
  novo: () => Object.assign(base(2, 1), { m: [[[], [], []], [[], [], []]] }),
  taboa: s => ({ t: 'knu' }),
  ctl(s) { return s.fase === 'tirar' ? [TIRAR(1)] : [{ t: 'info', k: 'i_knu' }, { t: 'colunas', l: [0, 1, 2].filter(c => s.m[s.quenda][c].length < 3) }]; },
  facer(s, a, x) {
    const j = s.quenda, r = 1 - j;
    if (a === 'tirar' && s.fase === 'tirar') { s.dados[0].g = 0; tira(s, [0]); s.fase = 'escoller'; return di(s, 'm_knu', { j, n: s.dados[0].v }); }
    if (a === 'columna' && s.fase === 'escoller' && s.m[j][x] && s.m[j][x].length < 3) {
      const v = s.dados[0].v; s.m[j][x].push(v); const n = s.m[r][x].filter(q => q === v).length; s.m[r][x] = s.m[r][x].filter(q => q !== v); s.puntos = s.m.map(g => suma(g.map(valColuna)));
      if (n) di(s, 'm_knurompe', { j, n, m: v }); else di(s, 'm_knupon', { j, n: s.puntos[j] }); s.cheo = s.m[j].every(c => c.length === 3); return agarda(s, n ? 1700 : 900);
    }
    if (a === 'seguir') { if (s.cheo) return fin(s); s.quenda = r; if (!r) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: r }); }
  },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar']; const j = s.quenda, v = s.dados[0].v;
    return ['columna', [0, 1, 2].filter(c => s.m[j][c].length < 3).map(c => { const o = s.m[1 - j][c], eu = s.m[j][c]; return [c, valColuna([...eu, v]) - valColuna(eu) + (valColuna(o) - valColuna(o.filter(q => q !== v))) - (3 - o.length) * v * .12 * (eu.filter(q => q === v).length + 1) + Math.random() * .5]; }).sort((p, q) => q[1] - p[1])[0][0]];
  }
};

/* ---------- Qwinto: tres filas desprazadas; as columnas de tres casas teñen pentágono ---------- */
export const QW = { ini: [2, 1, 0], oco: [3, 5, 4], pent: [[3, 7], [8], [2, 9]] }; // laranxa, amarela, morada (columna absoluta = ini + casa)
export const casaQ = (f, i) => i !== QW.oco[f];
const QC = [4, 1, 5];
const qwinto = {
  id: 'qwinto', min: 1, max: 6, nd: 3, uni: 'pts', ops: {},
  novo(n) { const s = Object.assign(base(n, 3), { m: Array.from({ length: n }, () => [0, 1, 2].map(() => Array(10).fill(0))), fallos: Array(n).fill(0), on: [1, 1, 1] }); s.dados.forEach((d, i) => { d.tipo = 'cor' + QC[i]; }); return s; },
  activos: s => s.fase === 'anotar' ? s.pend : [s.quenda],
  total: s => suma(s.dados.map(d => d.v)),
  pode(s, j, f, i) { const v = this.total(s), m = s.m[j], c = QW.ini[f] + i; if (!s.dados[f].v || !casaQ(f, i) || m[f][i]) return false; for (let k = 0; k < 10; k++) if (m[f][k] && (k < i ? m[f][k] >= v : m[f][k] <= v)) return false; return [0, 1, 2].every(g => g === f || m[g][c - QW.ini[g]] !== v); },
  opcions(s, j) { const r = []; for (let f = 0; f < 3; f++) for (let i = 0; i < 10; i++) if (this.pode(s, j, f, i)) r.push([f, i]); return r; },
  taboa: s => ({ t: 'qw' }),
  ctl(s, j) {
    if (s.fase === 'tirar') return [{ t: 'opcs', a: 'cor', que: 'cor', m: 3, l: [0, 1, 2].map(x => ({ x, on: s.on[x] })) }, Object.assign(TIRAR(suma(s.on), 'tirar_n'), { off: !suma(s.on) })];
    if (s.fase === 'segunda') return [TIRAR(s.dados.filter(d => d.v).length, 'repetir'), BTN('vale', 'vale_n', { n: this.total(s) })];
    return [{ t: 'qw', ops: this.opcions(s, j) }, { t: 'info', k: 'i_qw', p: { n: this.total(s) } }, BTN('pasar', j === s.quenda ? 'pasar_mal' : 'pasar')];
  },
  completa: m => [0, 1, 2].map(f => m[f].every((v, i) => v || !casaQ(f, i))),
  conta(s) { s.puntos = s.m.map((m, j) => { const cp = this.completa(m); let t = -5 * s.fallos[j]; m.forEach((r, f) => { t += cp[f] ? r[9] : r.filter(v => v).length; }); QW.pent.forEach((l, f) => l.forEach(c => { if ([0, 1, 2].every(g => m[g][c - QW.ini[g]])) t += m[f][c - QW.ini[f]]; })); return t; }); },
  abre(s) { s.fase = 'anotar'; s.anotou = false; s.pend = [...Array(s.n).keys()].filter(k => this.opcions(s, k).length); di(s, 'm_qwanota', { n: this.total(s) }); if (!s.pend.length) this.pecha(s); },
  pecha(s) { const j = s.quenda; if (!s.anotou) { s.fallos[j]++; s.mal = 1; di(s, 'm_fallo', { j }); } this.conta(s); agarda(s, s.anotou ? 500 : 1500); },
  facer(s, a, x, j) {
    if (a === 'cor' && s.fase === 'tirar' && x in s.on) { s.on[x] = s.on[x] ? 0 : 1; return; }
    if (a === 'tirar' && s.fase === 'tirar' && suma(s.on)) { s.dados.forEach((d, i) => { d.v = 0; d.g = 0; }); tira(s, [0, 1, 2].filter(i => s.on[i])); s.fase = 'segunda'; s.voan = [0, 1, 2].filter(i => s.on[i]); return di(s, 'm_qwsuma', { n: this.total(s) }); }
    if (a === 'tirar' && s.fase === 'segunda') { tira(s, s.voan); s.voan = null; return this.abre(s); }
    if (a === 'vale' && s.fase === 'segunda') { s.voan = null; return this.abre(s); }
    if ((a === 'anotaq' || a === 'pasar') && s.fase === 'anotar' && s.pend.includes(j)) { if (a === 'anotaq') { if (!Array.isArray(x) || !this.pode(s, j, x[0], x[1])) return; s.m[j][x[0]][x[1]] = this.total(s); if (j === s.quenda) s.anotou = true; this.conta(s); } s.pend = s.pend.filter(k => k !== j); if (!s.pend.length) this.pecha(s); return; }
    if (a === 'seguir') { if (s.fallos.some(f => f >= 4) || s.m.some(m => this.completa(m).filter(c => c).length >= 2)) return fin(s); s.quenda = seguinte(s); if (!s.quenda) s.rolda++; s.on = [1, 1, 1]; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  // canto se afasta unha casa do sitio «natural» do número; contan os ocos que quedan aos lados
  mellor(s, j) { const v = this.total(s); return this.opcions(s, j).map(([f, i]) => { const r = s.m[j][f]; let a = i, b = i; while (a > 0 && !r[a - 1]) a--; while (b < 9 && !r[b + 1]) b++; const lo = a ? r[a - 1] : 0, hi = b < 9 ? r[b + 1] : 19, id = a + (v - lo) / (hi - lo) * (b - a + 2) - 1; return [[f, i], Math.abs(i - id) + (v - lo - 1 < i - a ? 3 : 0) + (hi - v - 1 < b - i ? 3 : 0)]; }).sort((p, q) => p[1] - q[1])[0]; },
  bot(s, j) {
    if (s.fase === 'tirar') { if (!s.pensou && suma(s.on) === 3) { const ocos = [0, 1, 2].map(f => s.m[j][f].filter((q, i) => !q && casaQ(f, i)).length), r = Math.random(); s.pensou = 1; const c = [0, 1, 2].filter(f => ocos[f]); if (r < .45 && c.length > 1) return ['cor', c[rnd(c.length)]]; } if (s.pensou === 1 && suma(s.on) === 2 && Math.random() < .25) { s.pensou = 2; return ['cor', s.on.indexOf(1)]; } s.pensou = 0; return ['tirar']; }
    const m = this.mellor(s, j); if (s.fase === 'segunda') return m && m[1] < 1.4 ? ['vale'] : ['tirar'];
    return m && m[1] < (j === s.quenda ? 5 : 1.3) ? ['anotaq', m[0]] : ['pasar'];
  }
};

/* ---------- Perinola: 1 e 2 poñen · 3 e 4 toman · 5 toma todo · 6 todos poñen ---------- */
const perinola = {
  id: 'perinola', caras: 'peri', min: 2, max: 8, nd: 1, uni: 'fichas', ops: { roldas: [10, 5, 20] },
  novo(n, o) { const s = Object.assign(base(n, 1, 10), { roldas: o.roldas, pote: 0, fora: Array(n).fill(false) }); this.enche(s); return s; },
  pon(s, j, q) { const n = Math.min(q, s.puntos[j]); s.puntos[j] -= n; s.pote += n; return n; },
  enche(s) { if (!s.pote) s.puntos.forEach((p, j) => this.pon(s, j, 1)); },
  ctl: () => [TIRAR(1)],
  facer(s, a) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados[0].g = 0; tira(s, [0]); const v = s.dados[0].v;
      if (v < 3) di(s, 'm_pepon', { j, n: this.pon(s, j, v) }); else if (v < 5) { const n = Math.min(v - 2, s.pote); s.pote -= n; s.puntos[j] += n; di(s, 'm_petoma', { j, n }); }
      else if (v === 5) { const n = s.pote; s.puntos[j] += n; s.pote = 0; s.todo = 1; di(s, 'm_petodo', { j, n }); } else { s.puntos.forEach((p, q) => this.pon(s, q, 1)); di(s, 'm_petodos'); }
      return agarda(s, 2000);
    }
    if (a === 'seguir') { this.enche(s); s.puntos.forEach((p, q) => { s.fora[q] = p <= 0; }); if (s.fora.filter(f => !f).length < 2) return fin(s); const era = s.quenda; s.quenda = seguinte(s); if (s.quenda <= era) { if (s.rolda >= s.roldas) return fin(s); s.rolda++; } s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot: () => ['tirar']
};

/* ---------- Guirguiesca (Alfonso X, 1283) ---------- */
const eAzar = t => t <= 3 || t >= 11;
const guirg = {
  id: 'guirg', min: 2, max: 6, nd: 2, uni: 'fichas', ops: { roldas: [8, 5, 12] },
  novo(n, o) { const s = Object.assign(base(n, 2, 20), { roldas: o.roldas }); this.duelo(s, 0); return s; },
  duelo(s, j) { while (s.puntos[j] <= 0) j = (j + 1) % s.n; let r = j; do r = (r + 1) % s.n; while (s.puntos[r] <= 0 || r === j); s.tirador = s.quenda = j; s.rival = r; s.posta = Math.min(2, s.puntos[j], s.puntos[r]); s.pr = s.pt = 0; s.tiro = 0; s.paso = 0; s.fase = 'tirar'; di(s, 'm_guduelo', { j, q: r }); },
  taboa: s => ({ t: 'info', k: s.pr ? s.pt ? 'i_gu2' : 'i_gu1' : 'i_gu0', p: { n: s.posta, a: s.pt, b: s.pr, j: s.tirador, q: s.rival } }),
  ctl(s) { if (s.fase === 'envite') return [this.taboa(s), BTN('envidar', 'envidar', { n: Math.min(s.posta * 2, s.puntos[s.tirador], s.puntos[s.rival]) }, { pri: 1 }), BTN('pasar', 'non_envidar')]; if (s.fase === 'resposta') return [this.taboa(s), BTN('aceptar', 'aceptar', {}, { pri: 1 }), BTN('retirarse', 'retirarse', { n: s.posta })]; return [this.taboa(s), TIRAR(2)]; },
  paga(s, g, p, k, d) { const q = Math.min(s.posta, s.puntos[p]); s.puntos[g] += q; s.puntos[p] -= q; di(s, k, Object.assign({ j: g, q: p, n: q }, d)); s.quenda = s.tirador; agarda(s, 2800); },
  facer(s, a) {
    const T = s.tirador, V = s.rival;
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados.forEach(d => d.g = 0); tira(s, [0, 1]); s.tiro++; const t = suma(vals(s));
      if (!s.pr) { if (eAzar(t)) return this.paga(s, T, V, 'm_guazar', { t }); s.pr = t; if (Math.min(s.puntos[T], s.puntos[V]) > s.posta) { s.fase = 'envite'; s.quenda = V; return di(s, 'm_guenvite', { j: V, n: t }); } return di(s, 'm_gupr', { j: V, n: t }); }
      if (!s.pt) { if (eAzar(t)) return this.paga(s, V, T, 'm_guazar', { t }); if (t === s.pr) return this.paga(s, T, V, 'm_guigual', { t }); s.pt = t; return di(s, 'm_gupt', { j: T, a: t, q: V, b: s.pr }); }
      if (t === s.pt) return this.paga(s, T, V, 'm_guson', { t }); if (t === s.pr) return this.paga(s, V, T, 'm_guson', { t }); return di(s, 'm_guoutra', { n: t });
    }
    if (a === 'pasar' && s.fase === 'envite') { s.fase = 'tirar'; s.quenda = T; return di(s, 'm_gupr', { j: V, n: s.pr }); }
    if (a === 'envidar' && s.fase === 'envite') { s.fase = 'resposta'; s.quenda = T; return di(s, 'm_guenvida', { j: V, q: T }); }
    if (a === 'aceptar' && s.fase === 'resposta') { s.posta = Math.min(s.posta * 2, s.puntos[T], s.puntos[V]); s.fase = 'tirar'; return di(s, 'm_guacepta', { n: s.posta }); }
    if (a === 'retirarse' && s.fase === 'resposta') return this.paga(s, V, T, 'm_guretira', {});
    if (a === 'seguir') { if (fichasFin(s)) return fin(s); s.rolda++; this.duelo(s, (T + 1) % s.n); }
  },
  bot(s) { if (s.fase === 'envite') return [Math.random() < (Math.abs(7 - s.pr) < 2 ? .6 : .2) ? 'envidar' : 'pasar']; if (s.fase === 'resposta') return [Math.random() < .75 ? 'aceptar' : 'retirarse']; return ['tirar']; }
};


/* ---------- Decatlón (Reiner Knizia): dez probas ----------
   run: grupos de dados que se fixan enteiros, con 5 repeticións en total · lonx: carreira (máx. 8) e salto · peso: un a un, sen 1
   alt: superar o listón · lanza: gardar pares (disco) ou impares (xavelina) */
export const PROBAS = [{ t: 'run', g: [4, 4], neg: 1 }, { t: 'lonx', n: 5 }, { t: 'peso', n: 8 }, { t: 'alt', n: 5 }, { t: 'run', g: [2, 2, 2, 2], neg: 1 }, { t: 'run', g: [5] }, { t: 'lanza', n: 5, r: 0 }, { t: 'alt', n: 0 }, { t: 'lanza', n: 6, r: 1 }, { t: 'run', g: Array(8).fill(1), neg: 1 }];
const valRun = (v, neg) => suma(v.map(q => neg && q === 6 ? -6 : q));
const distr = (() => { const m = {}; return (n, neg) => { const k = n + (neg ? 'n' : ''); if (m[k]) return m[k]; let d = { 0: 1 }; for (let i = 0; i < n; i++) { const e = {}; for (const a in d) for (let q = 1; q <= 6; q++) { const y = +a + (neg && q === 6 ? -6 : q); e[y] = (e[y] || 0) + d[a] / 6; } d = e; } return m[k] = d; }; })();
const futuro = (() => { const m = {}; return function f(q, g, r) { const P = PROBAS[q]; if (g >= P.g.length) return 0; const k = q + '-' + g + '-' + r; if (k in m) return m[k]; const D = distr(P.g[g], P.neg), segue = f(q, g + 1, r), outra = r ? f(q, g, r - 1) : -1e9; let e = 0; for (const a in D) e += D[a] * Math.max(+a + segue, outra); return m[k] = e; }; })();
const pSalto = (() => { const m = {}; return (n, h) => { const k = n + '-' + h; if (k in m) return m[k]; let d = { 0: 1 }; for (let i = 0; i < n; i++) { const e = {}; for (const a in d) for (let q = 2; q <= 6; q++) e[+a + q] = (e[+a + q] || 0) + d[a] / 6; d = e; } let p = 0; for (const a in d) if (+a >= h) p += d[a]; return m[k] = p; }; })();
const decatlon = {
  id: 'decatlon', min: 1, max: 6, nd: 8, uni: 'pts', ops: {},
  novo(n) { const s = Object.assign(base(n, 8), { roldas: 10, res: Array.from({ length: n }, () => Array(10).fill(null)) }); this.arranca(s); return s; },
  taboa: () => ({ t: 'dec' }),
  proba: s => PROBAS[s.rolda - 1],
  arranca(s) { Object.assign(s, { int: 1, mel: null, rep: 5, alt: 10, falla: 0 }); this.intento(s); di(s, 'm_dcproba', { c: 'dc' + (s.rolda - 1), j: s.quenda }); },
  intento(s) { const P = this.proba(s); s.gr = 0; s.sub = 0; s.fase = 'tirar'; if (P.t === 'alt' && !P.n) s.dados = novosDados(Math.min(8, Math.ceil(s.alt / 4))); else s.dados = novosDados(P.n || suma(P.g)); s.voan = this.prox(s); },
  grupo(s) { const g = this.proba(s).g, a = suma(g.slice(0, s.gr)); return Array.from({ length: g[s.gr] }, (_, i) => a + i); },
  prox(s) { const P = this.proba(s); return P.t === 'run' ? this.grupo(s) : P.t === 'peso' ? [s.dados.findIndex(d => !d.v)].filter(i => i >= 0) : P.t === 'alt' ? s.dados.map((_, i) => i) : libres(s); },
  total(s) { const P = this.proba(s); return P.t === 'run' ? valRun(vals(s), P.neg) : P.t === 'peso' ? suma(vals(s)) : suma(s.dados.filter(d => d.g).map(d => d.v)); },
  // dados que se poden apartar nesta tirada
  boas(s) { const P = this.proba(s), f = suma(vals(s, 1)); return s.dados.map((d, i) => d.g === 1 || !d.v ? -1 : P.t === 'lanza' ? (d.v % 2 === P.r ? i : -1) : s.sub || f + d.v <= 8 ? i : -1).filter(i => i >= 0); },
  ctl(s) {
    const P = this.proba(s), e = s.rolda - 1, n = this.total(s), r = [{ t: 'info', k: 'dh_' + e }], sel = vals(s, 2).length, q = libres(s).length;
    if (P.t === 'run') { r.push({ t: 'info', k: 'i_dcrun', p: { r: s.rep, n } }); return s.fase === 'tirar' ? [...r, TIRAR(P.g[s.gr], 'tirar_n')] : [...r, Object.assign(TIRAR(P.g[s.gr], 'repetir'), { quedan: s.rep }), BTN('vale', 'vale_n', { n: valRun(this.grupo(s).map(i => s.dados[i].v), P.neg) })]; }
    if (P.t === 'alt') return [...r, { t: 'info', k: 'i_dcalt', p: { h: s.alt, f: s.falla } }, ...(P.n ? [] : [{ t: 'opcs', a: 'cantos', que: 'num', m: 8, l: [1, 2, 3, 4, 5, 6, 7, 8].map(x => ({ x, on: x === s.dados.length })) }]), Object.assign(TIRAR(s.dados.length, 'tirar_n'), { off: s.dados.length * 6 < s.alt }), ...(!s.falla && s.alt + 2 <= (P.n ? 30 : 48) ? [BTN('subir', 'dc_subir', { n: s.alt + 2 })] : [])];
    r.push(P.t === 'lonx' && !s.sub ? { t: 'info', k: 'i_dccar', p: { i: s.int, n, b: s.mel || 0 } } : { t: 'info', k: 'i_dcint', p: { i: s.int, n, b: s.mel || 0 } });
    if (s.fase === 'tirar') return [...r, TIRAR(P.t === 'peso' ? 1 : s.dados.length, 'tirar_n')];
    if (P.t === 'peso') return [...r, TIRAR(1, 'tirar_n'), BTN('vale', 'vale_n', { n })];
    const pasa = P.t === 'lonx' && !s.sub && n > 8, mais = Object.assign(TIRAR(q, 'tirar_n'), { off: !sel || !q || pasa });
    return [{ t: 'dados', toc: this.boas(s).concat(s.dados.map((d, i) => d.g === 2 ? i : -1).filter(i => i >= 0)) }, ...r, ...(q ? [mais] : []), P.t === 'lonx' && !s.sub ? BTN('vale', 'dc_saltar', { n: s.dados.length - q }, { off: !sel || pasa }) : BTN('vale', 'vale_n', { n }, { off: !sel || s.sub && q > 0 })];
  },
  // remata un intento: v é o resultado ou null se foi nulo
  remata(s, v, ms) { const P = this.proba(s); if (v !== null && (s.mel === null || v > s.mel)) s.mel = v; if (v === null) s.mal = 1; agarda(s, ms || 1700, P.t !== 'run' && s.int < 3 ? 'intento' : 'proba'); },
  facer(s, a, x) {
    const P = this.proba(s), j = s.quenda;
    if (a === 'seguir') {
      if (s.segue === 'grupo') { s.dados.forEach(d => { if (d.v) d.g = 1; }); s.gr++; s.fase = 'tirar'; s.voan = this.prox(s); return di(s, 'm_dcgrupo', { n: this.total(s) }); }
      if (s.segue === 'intento') { s.int++; this.intento(s); return di(s, 'm_dcint', { j, i: s.int }); }
      if (s.segue === 'salto') { this.intento(s); return di(s, 'm_dclist', { h: s.alt }); }
      s.res[j][s.rolda - 1] = s.mel || 0; s.puntos[j] = suma(s.res[j]);
      pasa(s); if (!s.fin) this.arranca(s); return;
    }
    if (s.fase !== 'tirar' && s.fase !== 'escoller') return;
    if (P.t === 'run') {
      if (a === 'tirar') { if (s.fase === 'escoller') { if (!s.rep) return; s.rep--; } const ix = this.grupo(s); tira(s, ix); s.fase = 'escoller'; const n = valRun(ix.map(i => s.dados[i].v), P.neg); di(s, P.neg && ix.some(i => s.dados[i].v === 6) ? 'm_dcseis' : 'm_dcsuma', { n }); if (!s.rep) this.fixa(s); return; }
      if (a === 'vale' && s.fase === 'escoller') return this.fixa(s, 350); return;
    }
    if (P.t === 'peso') {
      if (a === 'tirar') { const i = this.prox(s)[0]; if (i === undefined) return; s.dados.forEach(d => { if (d.v) d.g = 1; }); tira(s, [i]); s.voan = this.prox(s); if (s.dados[i].v === 1) { di(s, 'm_dcnulo1', { j }); return this.remata(s, null); } s.fase = 'escoller'; const n = this.total(s); if (i === 7) { di(s, 'm_dcval', { n }); return this.remata(s, n); } return di(s, 'm_dcpeso', { n }); }
      if (a === 'vale' && s.fase === 'escoller') { const n = this.total(s); di(s, 'm_dcval', { n }); return this.remata(s, n); } return;
    }
    if (P.t === 'alt') {
      const max = P.n ? 30 : 48;
      if (a === 'cantos' && !P.n && x >= 1 && x <= 8) { s.dados = novosDados(x); s.voan = this.prox(s); return; }
      if (a === 'subir' && !s.falla && s.alt + 2 <= max) { s.alt += 2; const d = s.dados.length; this.intento(s); if (!P.n && d * 6 >= s.alt && d > s.dados.length) s.dados = novosDados(d); s.voan = this.prox(s); return di(s, 'm_dclist', { h: s.alt }); }
      if (a !== 'tirar' || s.dados.length * 6 < s.alt) return;
      tira(s, this.prox(s)); const v = vals(s), n = suma(v), h = s.alt;
      if (n >= h && (P.n || !v.includes(1))) { s.mel = h; s.alt += 2; s.falla = 0; di(s, 'm_dcpasa', { n, h }); return agarda(s, 1500, s.alt > max ? 'proba' : 'salto'); }
      s.falla++; s.mal = 1; di(s, n >= h ? 'm_dcun' : 'm_dcderr', { n, h, f: s.falla }); return agarda(s, 1700, s.falla >= 3 ? 'proba' : 'salto');
    }
    if (a === 'tocar' && s.fase === 'escoller') { const d = s.dados[x]; if (d && d.g === 2) d.g = 0; else if (this.boas(s).includes(x)) d.g = 2; return; }
    if (a === 'escoller' && s.fase === 'escoller') { const b = this.boas(s); s.dados.forEach((d, i) => { if (d.g !== 1) d.g = x.includes(i) && b.includes(i) ? 2 : 0; }); return; }
    const pasada = P.t === 'lonx' && !s.sub;
    if (s.fase === 'escoller' && (!vals(s, 2).length || pasada && this.total(s) > 8)) return;
    if (a === 'tirar') {
      if (s.fase === 'escoller') { if (!libres(s).length) return; s.dados.forEach(d => { if (d.g === 2) d.g = 1; }); }
      const ix = libres(s); tira(s, ix); s.fase = 'escoller';
      if (!this.boas(s).length) { di(s, pasada ? 'm_dcpisa' : P.r ? 'm_dcpar' : 'm_dcimp', { j }); return this.remata(s, null); }
      if (s.sub && ix.length === 1) { s.dados[ix[0]].g = 2; const n = this.total(s); di(s, 'm_dcval', { n }); return this.remata(s, n); }
      return di(s, pasada ? 'm_dccar' : s.sub ? 'm_dcsalta' : P.r ? 'm_dcxav' : 'm_dcdisco', {});
    }
    if (a === 'vale' && s.fase === 'escoller') {
      if (pasada) { const k = s.dados.filter(d => d.g).length; s.sub = 1; s.dados = novosDados(k); s.fase = 'tirar'; s.voan = this.prox(s); return di(s, 'm_dcvai', { n: k }); }
      if (s.sub && libres(s).length) return; const n = this.total(s); di(s, 'm_dcval', { n }); return this.remata(s, n);
    }
  },
  fixa(s, ms) { if (s.gr + 1 < this.proba(s).g.length) return agarda(s, ms || 1100, 'grupo'); const n = this.total(s); di(s, 'm_dcval', { n }); this.remata(s, n, 1900); },
  bot(s) {
    const P = this.proba(s), e = s.rolda - 1, b = s.mel || 0;
    if (P.t === 'alt') { if (!s.falla && s.alt < (P.n ? 14 : 12)) return ['subir']; if (!P.n) { let m = 1; for (let k = 2; k <= 8; k++) if (pSalto(k, s.alt) > pSalto(m, s.alt)) m = k; if (m !== s.dados.length) return ['cantos', m]; } return ['tirar']; }
    if (s.fase === 'tirar') return ['tirar'];
    if (P.t === 'run') { const n = valRun(this.grupo(s).map(i => s.dados[i].v), P.neg); return [n + futuro(e, s.gr + 1, s.rep) >= futuro(e, s.gr, s.rep - 1) ? 'vale' : 'tirar']; }
    if (P.t === 'peso') { const n = this.total(s); return [n > b && n >= 20 ? 'vale' : 'tirar']; }
    const ix = this.boas(s), v = i => s.dados[i].v;
    if (!vals(s, 2).length) {
      if (P.t === 'lonx' && !s.sub) { const o = ix.slice().sort((p, q) => v(p) - v(q)), un = o.filter(i => v(i) === 1); return ['escoller', un.length && suma(vals(s, 1)) + un.length <= 8 ? un : [o[0]]]; }
      const mx = Math.max(...ix.map(v)); return ['escoller', s.sub || mx >= 5 ? ix.filter(i => v(i) === mx && (mx >= 5 || i === ix.find(k => v(k) === mx))) : [ix.find(i => v(i) === mx)]];
    }
    const q = libres(s).length, n = this.total(s); if (!q) return ['vale']; if (s.sub) return ['tirar'];
    if (P.t === 'lonx') { const k = s.dados.length - q, sobra = 8 - n, p = sobra < 1 ? 0 : 1 - ((6 - Math.min(6, sobra)) / 6) ** q; return [p * 4.7 * (k + 1) > 4.7 * k ? 'tirar' : 'vale']; }
    return [n > b && n >= (1 - .5 ** q) * (n + (q > 1 ? 5 : 4)) ? 'vale' : 'tirar'];
  }
};

/* ---------- Mino Dice: bazas con dados e prognóstico ----------
   0 minotauro · 1 grifo · 2 serea · 3 vermello · 4 amarelo · 5 morado · 6 gris; valor 0 = bandeira */
export const MINO = [{ n: 1, c: 'MMMMFF' }, { n: 3, c: 'GGGGFF' }, { n: 2, c: 'SSSSFF' }, { n: 7, c: '556677' }, { n: 7, c: '334455' }, { n: 8, c: '112233' }, { n: 8, c: 'FFF117' }];
export const caraMino = (t, v) => { const c = MINO[t].c[v - 1]; return c === 'F' ? 0 : +c || c; };
export function ganaBaza(m) { // m: [{j,t,v}] en orde de tirada → índice de quen leva a baza
  const x = m.map(q => caraMino(q.t, q.v)), ult = k => x.lastIndexOf(k), M = x.includes('M'), G = x.includes('G'), S = x.includes('S');
  if (M || G || S) return S && M || !M && !G ? ult('S') : M ? ult('M') : ult('G');
  const mx = Math.max(...x); return mx ? ult(mx) : 0;
}
const mino = {
  id: 'mino', min: 3, max: 6, nd: 6, uni: 'pts', oculto: true, ops: {},
  novo(n) { const s = Object.assign(base(n, n), { roldas: n < 5 ? 8 : n === 5 ? 7 : 6, tir: { n: 0, idx: [], j: 0 } }); this.reparte(s); return s; },
  reparte(s) {
    const b = MINO.flatMap((q, t) => Array(q.n).fill(t)); for (let i = b.length; i > 1;) { const j = rnd(i--); [b[i], b[j]] = [b[j], b[i]]; }
    s.maos = s.puntos.map(() => b.splice(0, s.rolda).sort()); s.ap = Array(s.n).fill(null); s.baz = Array(s.n).fill(0); s.bon = Array(s.n).fill(0); s.dif = null; s.baza = 0; 
    s.pend = [...Array(s.n).keys()]; s.fase = 'apostas'; this.limpaMesa(s); di(s, 'm_mnap', { n: s.rolda });
  },
  limpaMesa(s) { s.mesa = []; s.pao = -1; s.esc = -1; const n = s.n, pf = n > 4 ? 3 : n; s.dados = Array.from({ length: n }, (_, i) => { const f = Math.floor(i / pf), e = Math.min(pf, n - f * pf); return { v: 0, g: 0, tipo: 'z6', fx: [(i % pf - (e - 1) / 2) * 1.55, n > 4 ? -1.7 + f * 2 : -.6] }; }); s.voan = [0]; },
  activos: s => s.fase === 'apostas' ? s.pend : [s.quenda],
  pode(s, j) { const m = s.maos[j]; return m && s.pao >= 0 && m.includes(s.pao) ? m.filter(t => t < 3 || t === s.pao) : m || []; },
  ctl(s, j) {
    const m = s.maos[j] || [], pod = s.fase === 'xogar' ? this.pode(s, j) : [], man = { t: 'man', on: s.fase === 'xogar', l: [...new Set(m)].map(t => ({ t, n: m.filter(x => x === t).length, off: s.fase === 'xogar' && !pod.includes(t), sel: s.fase === 'xogar' && s.esc === t })) };
    if (s.fase === 'apostas') return [man, { t: 'info', k: 'i_mnap' }, { t: 'opcs', a: 'puxar', que: 'num', m: s.rolda + 1, l: Array.from({ length: s.rolda + 1 }, (_, x) => ({ x })) }];
    return [man, { t: 'info', k: s.pao >= 0 && m.includes(s.pao) ? 'i_mnserve' : 'i_mncalquera', p: { c: 'mn' + Math.max(3, s.pao) } }, Object.assign(TIRAR(1), { off: s.esc < 0 })];
  },
  facer(s, a, x, j) {
    if (a === 'puxar' && s.fase === 'apostas' && s.pend.includes(j) && x >= 0 && x <= s.rolda) { s.ap[j] = x; s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { s.fase = 'xogar'; this.unica(s); di(s, 'm_mnabre', { j: s.quenda }); } return; }
    if (a === 'coller' && s.fase === 'xogar' && this.pode(s, s.quenda).includes(x)) { s.esc = x; return; }
    if (a === 'tirar' && s.fase === 'xogar' && s.esc >= 0) {
      const j = s.quenda, t = s.esc, i = s.mesa.length; s.maos[j].splice(s.maos[j].indexOf(t), 1); s.dados[i].tipo = 'z' + t; tira(s, [i]); if (t > 2 && s.pao < 0) s.pao = t; s.mesa.push({ j, t, v: s.dados[i].v }); s.esc = -1; s.voan = [i + 1];
      const c = caraMino(t, s.dados[i].v);
      if (s.mesa.length < s.n) { s.quenda = (j + 1) % s.n; this.unica(s); return di(s, c === 0 ? 'm_mnband' : +c ? 'm_mntira' : 'm_mnfig', { j, n: c, c: 'mv' + c }); }
      const k = ganaBaza(s.mesa), g = s.mesa[k], X = s.mesa.map(q => caraMino(q.t, q.v)); s.baz[g.j]++; s.leva = k; s.dados[k].g = 2;
      if (X[k] === 'S' && X.includes('M')) s.bon[g.j] += 50; if (X[k] === 'M') s.bon[g.j] += 30 * X.filter(q => q === 'G').length;
      s.quenda = g.j; di(s, 'm_mnleva', { j: g.j }); return agarda(s, 2400, 'baza');
    }
    if (a === 'seguir') {
      if (s.segue === 'baza') {
        s.baza++; if (s.baza < s.rolda) { this.limpaMesa(s); s.fase = 'xogar'; this.unica(s); return di(s, 'm_mnabre', { j: s.quenda }); }
        s.dif = s.ap.map((p, j) => p === 0 ? (s.baz[j] ? -10 : 10) * s.rolda : p === s.baz[j] ? 20 * p + s.bon[j] : -10 * Math.abs(p - s.baz[j])); s.dif.forEach((d, j) => { s.puntos[j] += d; }); s.leva = undefined; di(s, 'm_mnconta'); return agarda(s, 4200, 'man');
      }
      if (s.rolda >= s.roldas) return fin(s); s.rolda++; this.reparte(s);
    }
  },
  unica(s) { const p = [...new Set(this.pode(s, s.quenda))]; s.esc = p.length === 1 ? p[0] : -1; },
  bot(s, j) {
    const m = s.maos[j], n = s.n;
    if (s.fase === 'apostas') { const f = [.62, .5, .42, 1.55 / n, .75 / n, .15 / n, .4 / n], e = m.reduce((a, t) => a + f[t], 0); return ['puxar', Math.max(0, Math.min(s.rolda, Math.round(e + (Math.random() - .5) * .5)))]; }
    if (s.esc >= 0) return ['tirar']; const p = [...new Set(this.pode(s, j))], falta = s.ap[j] - s.baz[j], q = n - 1 - s.mesa.length;
    const prob = t => { let w = 0; for (let v = 1; v < 7; v++) { const c = caraMino(t, v), g = ganaBaza([...s.mesa, { j, t, v }]) === s.mesa.length; if (g) w += (typeof c === 'string' ? .8 : c === 0 ? 0 : .2 + c * .1) ** q; } return w / 6; };
    const l = p.map(t => [t, prob(t)]).sort((a, b) => falta > 0 ? b[1] - a[1] : a[1] - b[1] || a[0] - b[0]); return ['coller', l[0][0]];
  }
};

/* ---------- Lock 'n' Roll: 4 dados de cor nunha grella de 4×4 ----------
   casa: null · 0-15 (cor*4 + número-1) · 16 comodín */
export const GRUPOS4 = (() => { const g = []; for (let i = 0; i < 4; i++) { g.push([0, 1, 2, 3].map(k => i * 4 + k), [0, 1, 2, 3].map(k => k * 4 + i)); } g.push([0, 5, 10, 15], [3, 6, 9, 12], [0, 3, 12, 15]); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) g.push([0, 1, 4, 5].map(k => y * 4 + x + k)); return g; })();
const base4 = v => {
  const u = new Set(v).size, C = [0, 0, 0, 0], N = [0, 0, 0, 0]; v.forEach(x => { C[x >> 2]++; N[x & 3]++; }); const c = C.filter(Boolean).length, n = N.filter(Boolean).length, par = q => q.filter(x => x === 2).length === 2;
  if (c === 1 && n === 1) return 400; if (c === 1 && n === 4 || n === 1 && c === 4) return 200; if (c === 4 && n === 4) return 100; if (u === 2 && v.every(x => v.filter(y => y === x).length === 2)) return 60; if (c === 1 || n === 1) return 40; if (c === 2 && n === 2 && u === 4) return 20; if (c === 4 || n === 4) return 10; return par(C) || par(N) ? 5 : 0;
};
const memo4 = {};
export function combo4(v) { // → [puntos, limpa]
  const w = v.slice().sort((a, b) => a - b), k = w.join(); if (memo4[k]) return memo4[k]; const f = w.filter(x => x < 16), q = 4 - f.length; let m = 0;
  if (q > 2) m = 400; else { const r = a => { if (a.length === 4) { m = Math.max(m, base4(a)); return; } for (let x = 0; x < 16; x++) r([...a, x]); }; r(f); }
  return memo4[k] = [Math.round(m * .75 ** q), m >= 100];
}
const potencial = (() => { const m = {}; return v => { const w = v.filter(x => x !== null).sort((a, b) => a - b), k = w.join(); if (k in m) return m[k]; if (!w.length) return m[k] = 6; if (w.length === 4) return m[k] = 0; const f = w.filter(x => x < 16), C = new Set(f.map(x => x >> 2)).size, N = new Set(f.map(x => x & 3)).size, l = f.length || 1, H = [0, .06, .22, .62][w.length]; let p = 0; if (C === 1 && N === 1) p = 400 * H * .5; if (C === 1 && N === l) p = Math.max(p, 200 * H); if (N === 1 && C === l) p = Math.max(p, 200 * H); if (C === l && N === l) p = Math.max(p, 100 * H * 1.5); return m[k] = p; }; })();
const lock = {
  id: 'lock', min: 1, max: 6, nd: 4, uni: 'pts', ops: { tope: [0, 10, 20] },
  novo(n, o) { const s = Object.assign(base(n, 4), { m: Array.from({ length: n }, () => Array(16).fill(null)), feitos: Array.from({ length: n }, () => Array(20).fill(false)), com: Array(n).fill(0), prox: Array.from({ length: n }, () => ({ f: 250, p: 250, b: 1000 })), acabou: Array(n).fill(false), fora: Array(n).fill(false) }); if (o.tope || n > 1) s.roldas = o.tope || 20; this.abre(s); return s; },
  abre(s) { s.dados = Array.from({ length: 4 }, () => ({ v: 0, g: 0, l: 4, tipo: 'y' + rnd(4) })); s.man = []; s.sel = -1; s.novas = []; s.bri = []; s.fase = 'tirar'; },
  ctl(s) {
    if (s.fase === 'tirar') return [TIRAR(4)]; const j = s.quenda;
    return [{ t: 'lock' }, { t: 'dados', toc: s.man.map((q, i) => q === null ? -1 : i).filter(i => i >= 0) }, { t: 'pecas', l: s.man, sel: s.sel, com: s.com[j] }, { t: 'info', k: 'i_lk', p: { n: s.prox[j].f } }, BTN('fixar', 'fixar', {}, { pri: 1, off: !s.novas.length })];
  },
  facer(s, a, x) {
    const j = s.quenda, m = s.m[j];
    if (a === 'tirar' && s.fase === 'tirar') { tira(s, [0, 1, 2, 3]); s.man = s.dados.map(d => +d.tipo[1] * 4 + d.v - 1); s.sel = 0; s.fase = 'colocar'; return di(s, 'm_lkpon', { j }); }
    if (s.fase === 'colocar') {
      if (a === 'coller' || a === 'tocar') { if (x === 4 ? s.com[j] > 0 : s.man[x] !== null && x < 4) s.sel = x; return; }
      if (a === 'por') {
        const [i, c] = Array.isArray(x) ? x : [s.sel, x]; if (!(c >= 0 && c < 16)) return;
        let nv = s.novas.length - 1; while (nv >= 0 && s.novas[nv][0] !== c) nv--; if (nv >= 0 && (i !== 4 || m[c] === 16)) { const [, k, ant] = s.novas[nv]; m[c] = ant; if (k === 4) s.com[j]++; else { s.man[k] = m0(s, k); s.dados[k].v = s.dados[k].w; } s.novas.splice(nv, 1); s.sel = k; return; }
        if (i === 4 ? !s.com[j] || m[c] === 16 : !(i >= 0) || s.man[i] === null || s.man[i] === undefined || m[c] !== null) return;
        s.novas.push([c, i, m[c]]); if (i === 4) { m[c] = 16; s.com[j]--; } else { m[c] = s.man[i]; s.man[i] = null; s.dados[i].w = s.dados[i].v; s.dados[i].v = 0; }
        const q = s.man.findIndex(z => z !== null); s.sel = q >= 0 ? q : s.com[j] && i === 4 ? 4 : -1; return;
      }
      if (a === 'fixar' && s.novas.length) return this.puntua(s);
    }
    if (a === 'seguir') {
      if (s.segue === 'limpar') {
        s.limpar.forEach(c => { m[c] = null; }); GRUPOS4.forEach((g, k) => { if (g.some(c => s.limpar.includes(c))) s.feitos[j][k] = false; }); s.bri = []; if (s.limpar.length && m.every(q => q === null)) { s.com[j] < 2 ? s.com[j]++ : (s.puntos[j] += s.prox[j].b); }
        s.limpar = [];
      }
      const cheo = m.every(q => q !== null) && !s.com[j]; if (!cheo && s.man.some(q => q !== null) ) { s.fase = 'colocar'; s.sel = s.man.findIndex(q => q !== null); return; }
      if (cheo) { s.fora[j] = true; if (s.fora.every(Boolean)) return fin(s); }
      do { s.quenda = (s.quenda + 1) % s.n; if (!s.quenda) { if (s.roldas && s.rolda >= s.roldas) return fin(s); s.rolda++; } } while (s.fora[s.quenda]);
      this.abre(s); di(s, 'm_quenda', { j: s.quenda });
    }
  },
  puntua(s) {
    const j = s.quenda, m = s.m[j], F = s.feitos[j]; let t = 0; const lim = new Set(), bri = new Set(), novos = s.novas.map(q => q[0]);
    s.novas.forEach(([c]) => { if (m[c] === 16) GRUPOS4.forEach((g, k) => { if (g.includes(c)) F[k] = false; }); });
    GRUPOS4.forEach((g, k) => { if (F[k] || g.some(c => m[c] === null)) return; const [p, l] = combo4(g.map(c => m[c])); F[k] = true; if (p) { t += p; g.forEach(c => bri.add(c)); } if (l) g.forEach(c => lim.add(c)); });
    s.novas = []; s.bri = [...bri]; s.limpar = [...lim]; s.puntos[j] += t; const P = s.prox[j]; P.f -= t; let co = 0; while (P.f <= 0) { if (s.com[j] === 2) { s.puntos[j] += P.b; P.b = Math.min(64000, P.b * 2); } else { s.com[j]++; co = 1; } P.p = Math.min(1500, P.p + 250); P.f += P.p; }
    di(s, t ? co ? 'm_lkcom' : 'm_suma' : 'm_lknada', { j, n: t }); agarda(s, t ? 1700 : 600, 'limpar');
  },
  bot(s) {
    const j = s.quenda; if (s.fase === 'tirar') return ['tirar']; const m = s.m[j], F = s.feitos[j], man = s.man.map((q, i) => q === null ? -1 : i).filter(i => i >= 0), livres = m.filter(q => q === null).length;
    const nota = (mm, jk) => { let v = 0; const lim = new Set(); GRUPOS4.forEach((g, k) => { const q = g.map(c => mm[c]); if (q.includes(null)) { v += potencial(q); return; } if (F[k] && !g.some(c => jk && jk.includes(c))) return; const [p, l] = combo4(q); v += p; if (l) g.forEach(c => lim.add(c)); }); const oc = mm.filter((q, c) => q !== null && !lim.has(c)).length; return v + lim.size * 28 - (oc > 9 ? (oc - 9) ** 2 * 14 : 0); };
    if (man.length && livres) {
      let f = [{ m, r: man, a: null, v: 0 }]; for (let k = 0; k < Math.min(man.length, livres); k++) { const g = []; f.forEach(e => e.r.forEach(i => e.m.forEach((q, c) => { if (q !== null) return; const mm = e.m.slice(); mm[c] = s.man[i]; g.push({ m: mm, r: e.r.filter(z => z !== i), a: e.a || [i, c], v: nota(mm) }); }))); g.sort((a, b) => b.v - a.v); f = g.slice(0, 7); }
      return ['por', f[0].a];
    }
    if (s.com[j]) { const b0 = nota(m, s.novas.filter(q => q[1] === 4).map(q => q[0])); let b = null, mv = livres < 3 ? -1e9 : b0 + 260; m.forEach((q, c) => { if (q === 16) return; const mm = m.slice(); mm[c] = 16; const v = nota(mm, [c]); if (v > mv) { mv = v; b = c; } }); if (b !== null) return ['por', [4, b]]; }
    return ['fixar'];
  }
};
const m0 = (s, k) => +s.dados[k].tipo[1] * 4 + s.dados[k].w - 1;

/* ---------- Dungeon Roll ----------
   Equipo: 1 guerreiro · 2 clérigo · 3 maga · 4 ladrón · 5 campión · 6 pergamiño. Alxube: 1 trasno · 2 esqueleto · 3 lodo · 4 cofre · 5 poción · 6 dragón
   e: 0 dispoñible · 1 no cemiterio (equipo) ou fóra (alxube) · 2 na gorida do dragón */
export const FICHAS = [0, 3, 3, 3, 3, 4, 3, 6, 3, 4, 4]; // espada, talismán, cetro, gazúas, anel, pergamiño, escamas, poción, carnada, portal
export const FCLASE = { 1: 1, 2: 2, 3: 3, 4: 4, 6: 6 };
const HER = [null, null, [1, 2, 3, 4, 5], null, [1, 2], [2, 3], [1, 3], [3, 4]]; // 0 mercenaria · 1 cabaleira · 2 feiticeira · 3 medio trasno · 4 cruzado · 5 ocultista · 6 espadachín máxico · 7 xograr
const calab = {
  id: 'calab', min: 1, max: 4, nd: 14, uni: 'pts', ops: { herois: [1, 0] },
  novo(n, o) { const s = Object.assign(base(n, 0), { roldas: 3, tes: Array.from({ length: n }, () => Array(11).fill(0)), bolsa: FICHAS.slice(), her: null }); if (o.herois) { const h = [0, 1, 2, 3, 4, 5, 6, 7]; s.her = s.puntos.map(() => h.splice(rnd(h.length), 1)[0]); } this.parte(s); di(s, 'm_empeza', { j: 0 }); return s; },
  parte(s) { s.dados = Array.from({ length: 14 }, (_, i) => ({ v: 0, g: 0, e: i < 7 ? 0 : 1, tipo: i < 7 ? 'z10' : 'z11' })); s.nivel = 0; s.ext = []; s.sel = null; s.ult = false; s.drag = []; s.dragOn = false; s.revs = 0; s.marc = null; s.fase = 'tirar'; s.voan = [0, 1, 2, 3, 4, 5, 6]; },
  h: s => s.her ? s.her[s.quenda] : -1, mestre: s => s.puntos[s.quenda] >= 5,
  eq(s) { const c = Array(7).fill(0); for (let i = 0; i < 7; i++) if (!s.dados[i].e && s.dados[i].v) c[s.dados[i].v]++; s.ext.forEach(k => c[k]++); return c; },
  al(s) { const c = Array(7).fill(0); for (let i = 7; i < 14; i++) if (s.dados[i].e === 0) c[s.dados[i].v]++; c[6] = this.gorida(s); return c; },
  gorida: s => s.dados.filter((d, i) => i > 6 && d.e === 2).length,
  monstros(s) { const a = this.al(s); return a[1] + a[2] + a[3]; },
  como(s, k) { const H = HER[this.h(s)]; return this.h(s) === 2 ? k === 6 ? H : [k] : H && H.includes(k) ? H : [k]; }, // por que clases pode pasar un compañeiro
  poder(s) { return !s.sel ? null : s.sel.u ? { 4: [1, 2], 6: [1, 3] }[this.h(s)] || [] : s.sel.p ? this.como(s, s.sel.p) : FCLASE[s.sel.t] ? this.como(s, FCLASE[s.sel.t]) : []; },
  precisa(s) { return this.h(s) === 1 && this.mestre(s) ? 2 : 3; },
  // cantas clases distintas se poden xuntar aínda contra o dragón
  xunta(s, usadas) { const l = []; const c = this.eq(s); for (let k = 1; k < 7; k++) for (let i = 0; i < c[k]; i++) { const q = this.como(s, k).filter(z => z < 6); if (q.length) l.push(q); } for (const t in FCLASE) for (let i = 0; i < s.tes[s.quenda][t]; i++) { const q = this.como(s, FCLASE[t]).filter(z => z < 6); if (q.length) l.push(q); } if (!s.ult && [4, 6].includes(this.h(s)) && !this.mestre(s)) l.push(this.h(s) === 4 ? [1, 2] : [1, 3]); const v = new Set(usadas); const dono = {}; let n = v.size; const proba = (i, x) => { for (const k of l[i]) { if (v.has(k) || x.has(k)) continue; x.add(k); if (dono[k] === undefined || proba(dono[k], x)) { dono[k] = i; return true; } } return false; }; l.forEach((_, i) => { if (proba(i, new Set())) n++; }); return n; },
  alvos(s) { // casas do alxube onde vale quen está escollido
    if (s.fase !== 'loita' || !s.sel) return []; const a = this.al(s), M = this.monstros(s), h = this.h(s), P = this.poder(s) || [], r = [], comp = P.some(k => k < 6), saq = !M || h === 3;
    if (s.sel.u && (h === 0 || h === 2)) return [1, 2, 3].filter(k => a[k]); if (s.sel.t && !FCLASE[s.sel.t]) return [];
    if (s.dragOn || !M && a[6] >= 3) { if (P.some(k => k < 6 && !s.drag.includes(k)) && this.xunta(s, s.drag) >= this.precisa(s)) r.push(6); if (s.dragOn) return r; }
    if (comp) [1, 2, 3].forEach(k => { if (a[k]) r.push(k); }); if (saq) { if (comp && a[4]) r.push(4); if (a[5] && !s.sel.u) r.push(5); } return r;
  },
  marcables(s) { return s.dados.map((d, i) => i < 7 ? !d.e && d.v ? i : -1 : s.marc && s.marc.todo && d.e === 0 ? i : -1).filter(i => i >= 0); },
  ctl(s) {
    const T = s.tes[s.quenda], h = this.h(s), me = this.mestre(s), H = h >= 0 ? [{ t: 'info', k: 'hs_' + h + (me && [0, 1, 7].includes(h) ? 'm' : '') }] : [];
    if (s.fase === 'tirar') return [...H, TIRAR(7)]; if (s.fase === 'baixar') return [TIRAR(s.baixa, 'tirar_n')];
    if (s.fase === 'revivir') return [{ t: 'cova' }, { t: 'info', k: 'i_caviva', p: { n: s.revs } }, { t: 'opcs', a: 'vivir', que: 'eq', m: 6, l: [1, 2, 3, 4, 5, 6].map(x => ({ x })) }];
    if (s.fase === 'marcar') { const n = s.marc.x.length; return [{ t: 'cova', marcar: this.marcables(s) }, { t: 'info', k: s.marc.todo ? 'i_camarca' : 'i_camarcaeq' }, Object.assign(TIRAR(n, 'tirar_n'), { off: !n }), ...(s.marc.libre ? [BTN('deixar', 'asi_vale')] : [])]; }
    const a = this.al(s), M = this.monstros(s), al = this.alvos(s), dr = s.dragOn || !M && a[6] >= 3, ti = s.sel && s.sel.t, r = [{ t: 'cova', al, eq: s.dragOn ? [1, 2, 3, 4, 5, 6].filter(k => this.como(s, k).some(z => z < 6 && !s.drag.includes(z))) : [1, 2, 3, 4, 5, 6], te: true }];
    r.push({ t: 'info', k: ti && !FCLASE[ti] ? 'td_' + ti : s.sel && s.sel.u ? 'hu_' + h + (me ? 'm' : '') : s.sel ? s.sel.p === 6 || ti === 6 ? 'i_caperg' : al.length ? 'i_catoca' : 'i_canon' : M ? 'i_caloita' : dr ? s.dragOn || this.xunta(s, s.drag) >= this.precisa(s) ? 'i_cadrag' : 'i_cadragnon' : a[4] + a[5] ? 'i_cabotin' : 'i_calimpo', p: { n: this.precisa(s) - s.drag.length } });
    if (ti && !FCLASE[ti] && this.usable(s, ti)) r.push(BTN('usar', 'usar', {}, { pri: 1 })); if (s.sel && (s.sel.p === 6 || ti === 6) && !s.dragOn) r.push(BTN('reler', 'ca_reler', {}, { pri: 1 }));
    if (h >= 0 && !s.ult && !s.sel && this.ulti(s)) r.push(BTN('ultimo', 'hn_' + h));
    if (M || dr) r.push(BTN('fuxir', s.medo ? 'fuxir2' : 'fuxir', {}, { mal: s.medo })); else { r.push(BTN('retirar', 'ca_retirar', { n: s.nivel }, { pri: 1 })); if (s.nivel < 10) r.push(BTN('afondar', 'ca_baixar', { n: s.nivel + 1 }, { pri: 1 })); }
    return r;
  },
  salva(s) { const T = s.tes[s.quenda]; return suma(this.eq(s)) || T.some((n, t) => n && (FCLASE[t] || this.usable(s, t))) || this.h(s) >= 0 && !s.ult && this.ulti(s); },
  usable(s, t) { const a = this.al(s); return t == 5 ? a[6] > 0 : t == 8 ? !s.dragOn && s.dados.some((d, i) => i < 7 && d.e) : t == 9 ? this.monstros(s) > 0 : t == 10; },
  ulti(s) { const h = this.h(s), a = this.al(s), M = this.monstros(s), me = this.mestre(s); return [me ? !s.dragOn : M, M, M, a[1], me ? s.tes[s.quenda].some(Boolean) && (M || a[4] || a[5] || a[6]) : 1, a[2], me ? M || a[6] : 1, a[6]][h]; },
  tesouro(s) { const j = s.quenda, t = suma(s.bolsa); if (!t) { s.puntos[j]++; return 0; } let r = rnd(t), k = 1; while (r >= s.bolsa[k]) r -= s.bolsa[k++]; s.bolsa[k]--; s.tes[j][k]++; return k; },
  gasta(s) { if (s.sel.u) s.ult = true; else if (s.sel.t) this.tira1(s, s.sel.t); else { const k = s.sel.p, e = s.ext.indexOf(k); if (e >= 0) s.ext.splice(e, 1); else { const d = s.dados.find((d, i) => i < 7 && !d.e && d.v === k); d.e = 1; d.v = 0; } } s.sel = null; },
  tira1(s, t) { s.tes[s.quenda][t]--; s.bolsa[t]++; },
  fora(s, k, n) { for (let i = 7; i < 14 && n > 0; i++) { const d = s.dados[i]; if (d.e === 0 && d.v === k) { d.e = 1; d.v = 0; n--; } } },
  baleirag(s) { s.dados.forEach((d, i) => { if (i > 6 && d.e === 2) { d.e = 1; d.v = 0; } }); },
  revive(s, n) { const m = s.dados.filter((d, i) => i < 7 && d.e).length; s.revs = Math.min(n, m); if (s.revs) s.fase = 'revivir'; },
  acaba(s, xp, k, p) { const j = s.quenda; s.puntos[j] += xp; if (!xp && k === 'm_cafuxe') s.mal = 1; s.sel = null; di(s, k, Object.assign({ j, n: xp }, p)); agarda(s, 2300, 'outro'); },
  cae(s) { const g = s.dados.filter((d, i) => i > 6 && d.e === 0 && d.v === 6); g.forEach(d => { d.e = 2; }); return g.length; },
  mira(s) { if (s.fase !== 'loita') return; const M = this.monstros(s), g = this.gorida(s); if ((M || s.dragOn || g >= 3) && !this.salva(s)) return this.acaba(s, 0, 'm_cafuxe'); },
  facer(s, a, x) {
    const j = s.quenda, h = this.h(s), me = this.mestre(s), T = s.tes[j]; if (a !== 'fuxir') s.medo = 0;
    if (a === 'seguir') {
      if (s.segue === 'outro') { s.quenda = (j + 1) % s.n; if (!s.quenda) { if (s.rolda >= 3) return this.remata(s); s.rolda++; } this.parte(s); return di(s, 'm_quenda', { j: s.quenda }); }
      s.fase = 'baixar'; return;
    }
    if (a === 'tirar') {
      if (s.fase === 'tirar') { const ix = [0, 1, 2, 3, 4, 5, 6]; tira(s, ix); ix.forEach(i => { const d = s.dados[i]; if (h === 1 && !me && d.v === 6) d.v = 5; d.g = 1; }); s.baixa = 1; s.voan = [7]; if (h === 0 && !me) { s.fase = 'marcar'; s.marc = { x: [], libre: 1 }; s.voan = []; } else s.fase = 'baixar'; return di(s, 'm_caequipo', { j }); }
      if (s.fase === 'baixar') { const ix = []; s.dados.forEach((d, i) => { if (i > 6) { if (d.e === 2) d.v = 0; else if (ix.length < s.baixa) ix.push(i); else { d.e = 1; d.v = 0; } } }); s.nivel = s.baixa; s.ext = []; s.drag = []; s.dragOn = false; if (ix.length) tira(s, ix); ix.forEach(i => { s.dados[i].e = 0; }); const g = this.cae(s); s.fase = 'loita'; s.sel = null; di(s, g ? 'm_cadragon' : 'm_canivel', { n: s.nivel, g: this.gorida(s) }); return this.mira(s); }
      if (s.fase === 'marcar' && s.marc.x.length) { const ix = s.marc.x; const L = s.marc.libre; tira(s, ix); ix.forEach(i => { if (i < 7) s.dados[i].g = 1; }); const g = this.cae(s); s.marc = null; s.fase = L ? 'baixar' : 'loita'; if (L) s.voan = [7]; di(s, g ? 'm_cadragon' : 'm_carepite', { j, g: this.gorida(s) }); return this.mira(s); } return;
    }
    if (a === 'marcar' && s.fase === 'marcar') { const [z, k] = x, l = this.marcables(s).filter(i => (i < 7) === !z && s.dados[i].v === k), m = l.filter(i => s.marc.x.includes(i)); s.marc.x = m.length === l.length ? s.marc.x.filter(i => !l.includes(i)) : [...s.marc.x, l.find(i => !m.includes(i))]; s.voan = s.marc.x; return; }
    if (a === 'marcarl' && s.fase === 'marcar') { s.marc.x = x.filter(i => this.marcables(s).includes(i)); s.voan = s.marc.x; return; }
    if (a === 'deixar' && s.fase === 'marcar' && s.marc.libre) { s.marc = null; s.voan = [7]; s.fase = 'baixar'; return; }
    if (a === 'vivir' && s.fase === 'revivir' && x >= 1 && x <= 6) { const d = s.dados.find((d, i) => i < 7 && d.e); d.e = 0; d.v = x; d.g = 1; if (!--s.revs) { s.fase = 'loita'; di(s, 'm_caviva', { j }); this.mira(s); } return; }
    if (s.fase !== 'loita') return;
    if (a === 'eq') { if (this.eq(s)[x]) s.sel = s.sel && s.sel.p === x ? null : { p: x }; return; }
    if (a === 'te') { if (!T[x]) return; if (s.sel && s.sel.u && h === 4 && me) { s.ult = true; this.tira1(s, x); s.sel = null; const A = this.al(s); [1, 2, 3, 4, 5].forEach(k => this.fora(s, k, 9)); this.baleirag(s); for (let i = 0; i < A[4]; i++) this.tesouro(s); s.dragOn = false; s.drag = []; di(s, 'm_catodo', { j }); if (A[5]) this.revive(s, A[5]); return; } s.sel = s.sel && s.sel.t === x ? null : { t: x }; return; }
    if (a === 'ultimo' && h >= 0 && !s.ult && this.ulti(s)) {
      if (h === 0 && me) { s.ult = true; s.marc = { x: [], todo: 1 }; s.voan = []; s.fase = 'marcar'; return; }
      if (h === 1) { s.ult = true; s.dados.forEach((d, i) => { if (i > 6 && d.e === 0 && d.v < 4) { d.v = 6; d.e = 2; } }); di(s, 'm_cadragon', { g: this.gorida(s) }); return this.mira(s); }
      if (h === 3 || h === 5) { const k = h === 3 ? 1 : 2, n = Math.min(me ? 2 : 1, this.al(s)[k]); s.ult = true; this.fora(s, k, n); for (let i = 0; i < n; i++) s.ext.push(h === 3 ? 4 : 1); return di(s, 'm_caune', { j }); }
      if (h === 6 && me || h === 7) { s.ult = true; if (h === 6) [1, 2, 3, 4, 5].forEach(k => this.fora(s, k, 9)); this.baleirag(s); s.dragOn = false; s.drag = []; return di(s, 'm_calimpa', { j }); }
      s.sel = { u: 1 }; return;
    }
    if (a === 'reler' && s.sel && !s.dragOn && (s.sel.p === 6 || s.sel.t === 6)) { this.gasta(s); s.marc = { x: [], todo: 1 }; s.voan = []; s.fase = 'marcar'; if (!this.marcables(s).length) { s.marc = null; s.fase = 'loita'; this.mira(s); } return; }
    if (a === 'usar' && s.sel && s.sel.t && this.usable(s, s.sel.t)) {
      const t = s.sel.t; this.tira1(s, t); s.sel = null;
      if (t === 5) { this.baleirag(s); s.dragOn = false; s.drag = []; return di(s, 'm_caanel', { j }); } if (t === 8) return this.revive(s, 1);
      if (t === 9) { s.dados.forEach((d, i) => { if (i > 6 && d.e === 0 && d.v < 4) { d.v = 6; d.e = 2; } }); di(s, 'm_cadragon', { g: this.gorida(s) }); return this.mira(s); }
      return this.acaba(s, s.nivel, 'm_caportal');
    }
    if (a === 'alvo' && this.alvos(s).includes(x)) {
      const P = this.poder(s), A = this.al(s), p1 = s.sel.p || FCLASE[s.sel.t] || 0;
      if (s.sel.u && h === 0) { this.gasta(s); let n = 2; [x, 1, 2, 3].forEach(k => { const q = Math.min(n, this.al(s)[k]); this.fora(s, k, q); n -= q; }); di(s, 'm_camata', { j }); return this.mira(s); }
      if (s.sel.u && h === 2) { this.gasta(s); let n = me ? 2 : 1; [x, 1, 2, 3].forEach(k => { for (let i = 7; i < 14 && n; i++) { const d = s.dados[i]; if (d.e === 0 && d.v === k) { d.v = 5; n--; } } }); di(s, 'm_caencanta', { j }); return this.mira(s); }
      if (x < 4) { this.gasta(s); this.fora(s, x, P.includes(x) || P.includes(5) ? 9 : 1); if (me && (h === 0 && p1 === 1 || h === 7 && p1 === 5)) { const k = [x, 1, 2, 3].find(k => this.al(s)[k]); if (k) this.fora(s, k, 1); } di(s, this.monstros(s) ? 'm_camata' : 'm_calibre', { j }); return this.mira(s); }
      if (x === 4) { const n = P.includes(4) || P.includes(5) ? A[4] : 1; this.gasta(s); this.fora(s, 4, n); let u = 0; for (let i = 0; i < n; i++) u = this.tesouro(s); di(s, n > 1 ? 'm_cacofres' : u ? 'm_cacofre' : 'm_cacofrexp', { j, n, c: u ? 'te' + u : '' }); return this.mira(s); }
      if (x === 5) { this.gasta(s); const n = A[5]; this.fora(s, 5, 9); di(s, 'm_cabebe', { j }); return this.revive(s, n); }
      if (x === 6) { // compañeiros distintos contra o dragón: escóllese a clase que deixa máis opcións
        const op = P.filter(k => k < 6 && !s.drag.includes(k)); s.dragOn = true; this.gasta(s); let mk = op[0], mv = -1; op.forEach(k => { const v = this.xunta(s, [...s.drag, k]); if (v > mv) { mv = v; mk = k; } }); s.drag.push(mk);
        if (s.drag.length >= this.precisa(s)) { this.baleirag(s); s.dragOn = false; s.drag = []; [4, 5].forEach(k => this.fora(s, k, 9)); s.puntos[j]++; this.tesouro(s); s.colle = 1; return di(s, 'm_cavence', { j }); } di(s, 'm_cagolpe', { j, n: this.precisa(s) - s.drag.length }); return this.mira(s);
      }
    }
    if (a === 'fuxir' && !s.medo && this.salva(s)) { s.medo = 1; return; }
    if (a === 'fuxir' && (this.monstros(s) || this.gorida(s) >= 3 || s.dragOn)) return this.acaba(s, 0, 'm_cafuxe');
    if (this.monstros(s) || s.dragOn || this.gorida(s) >= 3) return;
    if (a === 'retirar') return this.acaba(s, s.nivel, 'm_caretira');
    if (a === 'afondar' && s.nivel < 10) { s.baixa = s.nivel + 1; s.fase = 'baixar'; s.sel = null; s.ext = []; const lib = [7, 8, 9, 10, 11, 12, 13].filter(i => s.dados[i].e !== 2); s.dados.forEach((d, i) => { if (i > 6 && d.e !== 2) { d.e = 1; d.v = 0; } }); s.voan = lib.slice(0, s.baixa); if (!lib.length) s.voan = []; s.baixa = s.nivel + 1; return di(s, 'm_cabaixa', { n: s.baixa }); }
  },
  remata(s) { s.xp = s.puntos.slice(); s.nt = s.tes.map(suma0); s.puntos = s.puntos.map((p, j) => p + s.nt[j] + s.tes[j][10] + 2 * Math.floor(s.tes[j][7] / 2)); s.dados.forEach(d => { d.v = 0; }); fin(s); const m = Math.min(...s.gan.map(j => s.nt[j])); s.gan = s.gan.filter(j => s.nt[j] === m); },
  bot(s) {
    if (s.fase === 'tirar' || s.fase === 'baixar') return ['tirar']; const c = this.eq(s), a = this.al(s), T = s.tes[s.quenda], M = this.monstros(s), h = this.h(s), me = this.mestre(s);
    if (s.fase === 'revivir') return ['vivir', c[5] < 1 || c[1] && c[2] && c[3] && c[4] ? 5 : [1, 2, 3, 4].find(k => !c[k])];
    if (s.fase === 'marcar') { if (s.marc.x.length) return ['tirar']; const l = this.marcables(s); if (s.marc.libre) { const v = l.filter(i => s.dados[i].v === 6); return v.length ? ['marcarl', v] : ['deixar']; } const m = l.filter(i => i > 6 && s.dados[i].v < 4); return ['marcarl', m.length ? m : l.filter(i => i > 6).length ? l.filter(i => i > 6) : l]; }
    if (s.sel) { const al = this.alvos(s), t = s.sel.t; if (t && !FCLASE[t]) return this.usable(s, t) ? ['usar'] : ['te', t]; if (s.sel.u && h === 4 && me) return ['te', T.findIndex(Boolean)]; if ((s.sel.p === 6 || t === 6) && s.quer === 'reler') { return ['reler']; } const o = al.length ? al.includes(6) ? 6 : al.includes(4) ? 4 : al.includes(5) && !M ? 5 : al.slice().sort((p, q) => { const P = this.poder(s), f = k => (P.includes(k) || P.includes(5) ? a[k] : 1) * 10 + a[k]; return f(q) - f(p); })[0] : 0; return o ? ['alvo', o] : s.sel.p === 6 || t === 6 ? ['reler'] : s.sel.p ? ['eq', s.sel.p] : s.sel.t ? ['te', t] : ['fuxir']; }
    const val = k => [0, 2, 2, 2, 2.5, 4, 1.500][k], pode = (k, z) => { const P = this.como(s, k); return P.includes(z) || P.includes(5); }, comp = k => this.como(s, k).some(z => z < 6), tot = suma(c);
    if (M) {
      const z = [1, 2, 3].filter(k => a[k]).sort((p, q) => a[q] - a[p])[0]; let mk = 0, mv = -1e9; for (let k = 1; k < 7; k++) if (c[k] && comp(k)) { const v = (pode(k, z) ? Math.min(a[z], 4) * 3 : 3) - val(k) + (c[k] > 1 ? .5 : 0) - ([1, 2, 3].some(q => q !== z && a[q] > 1 && k === q) ? 2 : 0); if (v > mv) { mv = v; mk = k; } }
      if (M >= 3 && h >= 0 && !s.ult && this.ulti(s) && (h !== 1 || a[6] + M < 3)) return ['ultimo']; if (mk) return ['eq', mk]; const t = [1, 2, 3, 4].find(t => T[t]); if (t) return ['te', t]; if (h >= 0 && !s.ult && this.ulti(s) && h !== 1) return ['ultimo']; if (T[9] && a[6] + M < 3) return ['te', 9]; if (T[10]) return ['te', 10]; if (c[6]) return ['eq', 6]; if (T[6]) return ['te', 6]; if (T[9] || T[8]) return ['te', T[8] && s.dados.some((d, i) => i < 7 && d.e) ? 8 : T[9] ? 9 : 10]; return ['fuxir'];
    }
    const gr = s.dados.filter((d, i) => i < 7 && d.e).length, dr = s.dragOn || a[6] >= 3;
    if (!s.dragOn && (!dr || tot > 3)) { if (a[4] && (c[4] || tot > 2 || tot && !dr)) { const k = c[4] && a[4] > 1 ? 4 : [6, 1, 2, 3, 4, 5].find(k => c[k] && comp(k) && (k < 5 || h === 2)); if (k) return ['eq', k]; } if (a[5] && tot && (a[5] > 1 || tot < 4) && gr + 1 >= a[5]) return ['eq', [6, 1, 2, 3, 4, 5].find(k => c[k])]; }
    if (dr) { if (this.xunta(s, s.drag) >= this.precisa(s)) { const k = [1, 2, 3, 4, 6, 5].find(k => c[k] && this.como(s, k).some(z => z < 6 && !s.drag.includes(z))); if (k) return ['eq', k]; const t = [1, 2, 3, 4, 6].find(t => T[t] && this.como(s, FCLASE[t]).some(z => z < 6 && !s.drag.includes(z))); if (t) return ['te', t]; if (!s.ult && this.ulti(s)) return ['ultimo']; } if (T[5]) return ['te', 5]; if (h >= 0 && !s.ult && this.ulti(s) && [4, 6, 7].includes(h) && (me || h === 7)) return ['ultimo']; if (T[10]) return ['te', 10]; return ['fuxir']; }
    const forza = tot + T[1] + T[2] + T[3] + T[4] - (a[6] === 2 ? 1.5 : a[6] * .4) + (c[5] ? .7 : 0); return s.nivel < 10 && forza >= 1.6 + s.nivel * .52 ? ['afondar'] : ['retirar'];
  }
};
const suma0 = l => suma(l);


/* ---------- Bunco: seis roldas, a cada unha o seu número ---------- */
const bunco = {
  id: 'bunco', min: 2, max: 8, nd: 3, uni: 'roldas', ops: { ata: [21, 11] },
  novo(n, o) { return Object.assign(base(n, 3), { ata: o.ata, roldas: 6, pr: Array(n).fill(0), acu: Array(n).fill(0), abre: 0 }); },
  ctl: s => [TIRAR(3)],
  facer(s, a) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') {
      s.dados = novosDados(3); tira(s, [0, 1, 2]); const v = vals(s), r = s.rolda, k = v.filter(x => x === r).length, n = k === 3 ? 21 : v[0] === v[1] && v[1] === v[2] ? 5 : k;
      s.dados.forEach(d => { if (n && (k ? d.v === r : 1)) d.g = 2; }); s.pr[j] += n; s.acu[j] += n; s.tiro = n ? 1 : 0; if (k === 3) s.colle = 1; di(s, k === 3 ? 'm_bunco' : n === 5 ? 'm_minibunco' : n ? 'm_suma' : 'm_nada', { j, n });
      if (k === 3 || s.pr[j] >= s.ata) return agarda(s, 2000, 'rolda'); if (!n) agarda(s, 1100, 'outro'); return;
    }
    if (a === 'seguir') {
      s.tiro = 0; if (s.segue === 'outro') { s.quenda = (j + 1) % s.n; s.fase = 'tirar'; return di(s, 'm_quenda', { j: s.quenda }); }
      if (s.segue === 'rolda') { s.puntos[j]++; di(s, 'm_bugana', { j, n: s.rolda }); return agarda(s, 2000, 'nova'); }
      if (s.rolda >= 6) { fin(s); const m = Math.max(...s.gan.map(q => s.acu[q])); s.gan = s.gan.filter(q => s.acu[q] === m); s.orde.sort((p, q) => s.puntos[q] - s.puntos[p] || s.acu[q] - s.acu[p]); return; }
      s.rolda++; s.pr = s.pr.map(() => 0); s.quenda = (j + 1) % s.n; s.fase = 'tirar'; di(s, 'm_burolda', { n: s.rolda, j: s.quenda });
    }
  },
  bot: () => ['tirar']
};

/* ---------- Centenario (Ohio, Martinetti): do 1 ao 12 e volta ---------- */
export const alcanza = (v, n, reusa) => reusa ? [1, 2, 3, 4, 5, 6, 7].some(m => v.reduce((a, x, i) => a + (m >> i & 1 ? x : 0), 0) === n) : null;
export function camiño(v, pos, reusa) { // casas feitas: 0-23; a casa k pide o número k+1 na ida e 23-k na volta
  const pide = k => k < 12 ? k + 1 : 23 - k; let p = pos;
  if (reusa) { while (p < 23 && alcanza(v, pide(p), 1)) p++; return p; }
  const f = (d, q) => { if (q >= 23) return q; let m = q; for (let k = 1; k < 1 << d.length; k++) if (d.reduce((a, x, i) => a + (k >> i & 1 ? x : 0), 0) === pide(q)) m = Math.max(m, f(d.filter((_, i) => !(k >> i & 1)), q + 1)); return m; }; return f(v, pos);
}
const cento = {
  id: 'cento', min: 1, max: 6, nd: 3, uni: 'casas', ops: { reusa: [1, 0], extra: [0, 1] },
  novo(n, o) { return Object.assign(base(n, 3), { reusa: o.reusa, extra: o.extra }); },
  ctl: s => [{ t: 'info', k: 'i_cento', p: { n: s.puntos[s.quenda] < 12 ? s.puntos[s.quenda] + 1 : 23 - s.puntos[s.quenda] } }, TIRAR(3)],
  facer(s, a) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') { tira(s, [0, 1, 2]); const p = camiño(vals(s), s.puntos[j], s.reusa), n = p - s.puntos[j]; s.puntos[j] = p; di(s, n ? 'm_cento' : 'm_centonon', { j, n }); if (n > 2) s.colle = 1; return agarda(s, n ? 1700 : 1200, p >= 23 ? 'fin' : n && s.extra ? 'outra' : 'outro'); }
    if (a === 'seguir') { if (s.segue === 'fin') return fin(s); if (s.segue === 'outra') { s.fase = 'tirar'; return di(s, 'm_outravez', { j }); } pasa(s); }
  },
  bot: () => ['tirar']
};

/* ---------- Can't Stop Express: parellas e quinto dado ---------- */
export const VEX = [0, 0, 100, 70, 60, 50, 40, 30, 40, 50, 60, 70, 100];
export const ptsEx = (n, k) => !k ? 0 : k < 5 ? -200 : (Math.min(k, 10) - 5) * VEX[n];
const PA = [240, 40, 10];
const expres = {
  id: 'expres', min: 1, max: 6, nd: 5, uni: 'pts', ops: {},
  novo(n) { return Object.assign(base(n, 5), { m: Array.from({ length: n }, () => Array(13).fill(0)), q: Array.from({ length: n }, () => []), qn: Array.from({ length: n }, () => []), esc: Array(n).fill(0), fora: Array(n).fill(false), pend: [] }); },
  activos: s => s.fase === 'escoller' ? s.pend : [s.quenda],
  quintos(s, j) { const v = [...new Set(vals(s))].sort(), Q = s.q[j], n = v.filter(x => !Q.includes(x)), u = v.filter(x => Q.includes(x)); return Q.length < 3 ? n.length ? n : u : u.length ? u : v; },
  parellas(s, q) { const v = vals(s); v.splice(v.indexOf(q), 1); const r = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].map(([a, b, c, d]) => [v[a] + v[b], v[c] + v[d]].sort((x, y) => x - y)); return r.filter((x, i) => r.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i); },
  ctl(s, j) {
    if (s.fase === 'tirar') return [TIRAR(5)]; const e = s.esc[j], livre = s.q[j].length === 3 && !vals(s).some(x => s.q[j].includes(x));
    if (!e) { const l = this.quintos(s, j); return [{ t: 'info', k: livre ? 'i_exlivre' : 'i_exquinto' }, { t: 'opcs', a: 'quinto', que: 'num', m: l.length, l: l.map(x => ({ x })) }]; }
    const p = this.parellas(s, e); return [{ t: 'info', k: 'i_exparellas', p: { n: e } }, { t: 'opcs', a: 'parellas', que: 'num', m: p.length, l: p.map((x, i) => ({ x: i, l: x.join(' + ') })) }, BTN('volver5', 'cambiar')];
  },
  facer(s, a, x, j) {
    if (a === 'tirar' && s.fase === 'tirar') { tira(s, [0, 1, 2, 3, 4]); s.fase = 'escoller'; s.pend = [...Array(s.n).keys()].filter(q => !s.fora[q]); s.esc = s.esc.map(() => 0); return di(s, 'm_exanota'); }
    if (s.fase === 'escoller' && s.pend.includes(j)) {
      if (a === 'quinto' && !s.esc[j] && this.quintos(s, j).includes(x)) { s.esc[j] = x; return; } if (a === 'volver5') { s.esc[j] = 0; return; }
      if (a === 'parellas' && s.esc[j]) {
        const p = this.parellas(s, s.esc[j])[x]; if (!p) return; const e = s.esc[j], Q = s.q[j]; p.forEach(n => s.m[j][n]++); let i = Q.indexOf(e); if (i < 0 && Q.length < 3) { Q.push(e); s.qn[j].push(0); i = Q.length - 1; } if (i >= 0 && ++s.qn[j][i] >= 8) s.fora[j] = true;
        s.puntos[j] = s.m[j].reduce((t, k, n) => t + ptsEx(n, k), 0); s.pend = s.pend.filter(q => q !== j); if (!s.pend.length) { di(s, s.fora[j] ? 'm_exacaba' : 'm_exfeito', { j }); agarda(s, 1100); } return;
      }
    }
    if (a === 'seguir') { if (s.fora.every(Boolean)) return fin(s); s.quenda = seguinte(s); s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); }
  },
  bot(s, j) {
    if (s.fase === 'tirar') return ['tirar']; const M = s.m[j], ini = [0, 0, 1.7, 1.4, 1.1, .75, .45, .4, .45, .75, 1.1, 1.4, 1.7], pot = (n, k) => k >= 5 ? ptsEx(n, k) + PA[2] : k ? -PA[0] * ini[n] + k * PA[1] : 0;
    const val = p => { const c = {}; p.forEach(n => { c[n] = (c[n] || 0) + 1; }); return Object.keys(c).reduce((t, n) => t + pot(+n, M[n] + c[n]) - pot(+n, M[n]), 0); }, nota = q => Math.max(...this.parellas(s, q).map(val)) - (s.q[j].includes(q) ? s.qn[j][s.q[j].indexOf(q)] * 3 : 0);
    if (!s.esc[j]) { const l = this.quintos(s, j).map(q => [q, nota(q) + Math.random() * 30]).sort((a, b) => b[1] - a[1]); return ['quinto', l[0][0]]; } const p = this.parellas(s, s.esc[j]), v = p.map(z => val(z) + Math.random() * 30); return ['parellas', v.indexOf(Math.max(...v))];
  }
};

/* ---------- Roll For It! ----------
   Número de cartas e puntos do orixinal; as combinacións concretas son nosas */
const RFI = ['11', '33', '55', '24', '26', '46', ...['111', '222', '333', '444', '555', '666', '123', '345', '456', '135', '246', '234'], ...['2222', '4444', '6666', '1155', '3344', '5566', '1234', '3456'], ...['123456', '112233', '445566', '333666']].map(x => ({ c: [...x].map(Number), p: { 2: 2, 3: 5, 4: 10, 6: 15 }[x.length] }));
const rfi = {
  id: 'rfi', min: 2, max: 6, nd: 6, uni: 'pts', ops: { meta: [40, 25] },
  novo(n, o) { const s = Object.assign(base(n, 6), { meta: o.meta, mazo: [], car: [], gañ: null }); for (let i = 0; i < (n > 4 ? 4 : 3); i++) s.car.push(this.nova(s)); return s; },
  nova(s) { if (!s.mazo.length) { s.mazo = RFI.map((_, i) => i).filter(i => !s.car.some(c => c.i === i)); for (let i = s.mazo.length; i > 1;) { const j = rnd(i--); [s.mazo[i], s.mazo[j]] = [s.mazo[j], s.mazo[i]]; } } const i = s.mazo.pop(); return { i, c: RFI[i].c, p: RFI[i].p, d: Array.from({ length: s.n }, () => []) }; },
  postos: (s, j) => suma(s.car.map(c => c.d[j].length)),
  falta(c, j) { const f = c.c.slice(); c.d[j].forEach(v => f.splice(f.indexOf(v), 1)); return f; },
  casan(s, k) { const f = this.falta(s.car[k], s.quenda), r = []; s.dados.forEach((d, i) => { if (!d.v || d.g) return; const q = f.indexOf(d.v); if (q >= 0) { f.splice(q, 1); r.push(i); } }); return r; },
  ctl(s) {
    const j = s.quenda, p = this.postos(s, j);
    if (s.fase === 'tirar') return [Object.assign(TIRAR(6 - p, 'tirar_n'), { off: p === 6 }), ...(p ? [BTN('recoller', 'rf_recoller')] : [])];
    const l = s.car.map((_, k) => this.casan(s, k).length ? k : -1).filter(k => k >= 0); return [{ t: 'cartas', l }, { t: 'info', k: l.length ? 'i_rfi' : 'i_rfinon' }, BTN('pasar', 'pasar', {}, { pri: !l.length })];
  },
  facer(s, a, x) {
    const j = s.quenda;
    if (s.fase === 'tirar') {
      if (a === 'recoller') { s.car.forEach(c => { c.d[j] = []; }); return di(s, 'm_rfrecolle', { j }); }
      if (a === 'tirar') { const n = 6 - this.postos(s, j); if (!n) return; s.dados = novosDados(6); tira(s, Array.from({ length: n }, (_, i) => i)); s.fase = 'colocar'; const h = s.car.some((_, k) => this.casan(s, k).length); di(s, h ? 'm_rfcasa' : 'm_nada', { j }); if (!h) agarda(s, 1300, 'outro'); } return;
    }
    if (a === 'carta' && s.fase === 'colocar') {
      const c = s.car[x], l = c ? this.casan(s, x) : []; if (!l.length) return; l.forEach(i => { c.d[j].push(s.dados[i].v); s.dados[i].v = 0; });
      if (c.d[j].length === c.c.length) { s.puntos[j] += c.p; s.colle = 1; s.gañ = x; di(s, 'm_rfgana', { j, n: c.p }); return agarda(s, 1700, 'carta'); }
      if (!s.car.some((_, k) => this.casan(s, k).length)) { di(s, 'm_rfpon', { j }); agarda(s, 900, 'outro'); } return;
    }
    if (a === 'pasar' && s.fase === 'colocar') return this.outro(s);
    if (a === 'seguir') {
      if (s.segue === 'carta') { s.car[s.gañ] = this.nova(s); s.gañ = null; if (s.puntos[j] >= s.meta) return fin(s); if (s.car.some((_, k) => this.casan(s, k).length)) { s.fase = 'colocar'; return di(s, 'm_rfcasa', { j }); } }
      this.outro(s);
    }
  },
  outro(s) { s.dados = novosDados(6); s.quenda = (s.quenda + 1) % s.n; if (!s.quenda) s.rolda++; s.fase = 'tirar'; di(s, 'm_quenda', { j: s.quenda }); },
  bot(s) {
    const j = s.quenda; if (s.fase === 'tirar') { const p = this.postos(s, j), n = 6 - p; if (p && s.car.every((c, k) => { const f = this.falta(c, j); return f.length > n || s.car.some((_, q) => q !== k && 0); })) return ['recoller']; return n ? ['tirar'] : ['recoller']; }
    let b = -1, bv = 0; const livres = s.dados.filter(d => d.v).length; s.car.forEach((c, k) => { const l = this.casan(s, k).length; if (!l) return; const f = this.falta(c, j).length, r = f - l; let v = r ? c.p * (.28 ** r) * (c.d[j].length ? 1.6 : 1) : c.p * 3; if (r > livres - l) v = 0; if (r && s.puntos[j] + c.p >= s.meta) v *= 1.4; if (v > bv) { bv = v; b = k; } });
    return b >= 0 && (bv > .22 || livres > 4) ? ['carta', b] : ['pasar'];
  }
};

/* ---------- EinStein würfelt nicht! ----------
   casa: null ou j*6 + (número-1); a persoa 0 vai de arriba-esquerda a abaixo-dereita e a 1 ao revés */
const einst = {
  id: 'einst', min: 2, max: 2, nd: 1, uni: 'roldas', ops: { vitorias: [3, 1, 2] },
  novo(n, o) { const s = Object.assign(base(2, 1), { meta: o.vitorias, abre: 0 }); this.monta(s); return s; },
  monta(s) { const T = Array(25).fill(null), Z = [0, 1, 2, 5, 6, 10]; [0, 1].forEach(j => { const n = [0, 1, 2, 3, 4, 5]; for (let i = 6; i > 1;) { const k = rnd(i--); [n[i], n[k]] = [n[k], n[i]]; } Z.forEach((c, i) => { T[j ? 24 - c : c] = j * 6 + n[i]; }); }); s.tab = T; s.sel = -1; s.ult = null; s.dados = novosDados(1); s.quenda = s.abre; s.fase = 'tirar'; },
  pezas: (T, j) => { const r = {}; T.forEach((q, c) => { if (q !== null && Math.floor(q / 6) === j) r[q % 6 + 1] = c; }); return r; },
  poden(T, j, v) { const P = this.pezas(T, j); if (P[v] !== undefined) return [P[v]]; const r = []; for (let k = v - 1; k; k--) if (P[k] !== undefined) { r.push(P[k]); break; } for (let k = v + 1; k < 7; k++) if (P[k] !== undefined) { r.push(P[k]); break; } return r; },
  destinos(c, j) { const x = c % 5, y = Math.floor(c / 5), d = j ? -1 : 1, r = []; [[d, 0], [0, d], [d, d]].forEach(([a, b]) => { const X = x + a, Y = y + b; if (X >= 0 && X < 5 && Y >= 0 && Y < 5) r.push(Y * 5 + X); }); return r; },
  gana(T, j) { const m = T[j ? 0 : 24]; return m !== null && Math.floor(m / 6) === j || !T.some(q => q !== null && Math.floor(q / 6) !== j); },
  ctl(s) { return s.fase === 'tirar' ? [TIRAR(1)] : [{ t: 'einst', l: this.poden(s.tab, s.quenda, s.dados[0].v), d: s.sel >= 0 ? this.destinos(s.sel, s.quenda) : [] }, { t: 'info', k: s.sel < 0 ? 'i_eiescolle' : 'i_eimove' }]; },
  facer(s, a, x) {
    const j = s.quenda;
    if (a === 'tirar' && s.fase === 'tirar') { tira(s, [0]); s.fase = 'mover'; const l = this.poden(s.tab, j, s.dados[0].v); s.sel = l.length === 1 ? l[0] : -1; return di(s, 'm_einum', { j, n: s.dados[0].v }); }
    if (a === 'casa' && s.fase === 'mover') {
      const l = this.poden(s.tab, j, s.dados[0].v); if (Array.isArray(x)) { if (!l.includes(x[0])) return; s.sel = x[0]; x = x[1]; }
      if (x === s.sel) { if (l.length > 1) s.sel = -1; return; } if (s.sel < 0) { if (l.includes(x)) s.sel = x; return; } if (!this.destinos(s.sel, j).includes(x)) { if (l.includes(x)) s.sel = x; return; }
      const m = s.tab[x]; s.tab[x] = s.tab[s.sel]; s.tab[s.sel] = null; s.ult = x; s.sel = -1; if (this.gana(s.tab, j)) { s.puntos[j]++; s.colle = 1; di(s, 'm_eigana', { j }); return agarda(s, 2600, 'rolda'); } di(s, m === null ? 'm_eimove' : 'm_eicome', { j }); return agarda(s, 750, 'outro');
    }
    if (a === 'seguir') { if (s.segue === 'outro') { s.quenda = 1 - j; s.fase = 'tirar'; return di(s, 'm_quenda', { j: s.quenda }); } if (s.puntos[j] >= s.meta) return fin(s); s.rolda++; s.abre = 1 - s.abre; this.monta(s); di(s, 'm_quenda', { j: s.quenda }); }
  },
  dist(T, j) { const L = c => { const x = c % 5, y = Math.floor(c / 5); return j ? Math.max(x, y) : 4 - Math.min(x, y); }; let t = 0; for (let v = 1; v < 7; v++) { const l = this.poden(T, j, v); if (!l.length) return 9; t += Math.min(...l.map(L)); } return t / 6; },
  bot(s) {
    if (s.fase === 'tirar') return ['tirar']; const j = s.quenda, r = 1 - j, mov = (T, q, v) => this.poden(T, q, v).flatMap(c => this.destinos(c, q).map(d => { const N = T.slice(); N[d] = N[c]; N[c] = null; return [c, d, N]; }));
    let b = null, bv = -1e9; mov(s.tab, j, s.dados[0].v).forEach(([c, d, N]) => { let v; if (this.gana(N, j)) v = 1e6; else { v = 0; for (let w = 1; w < 7; w++) { let p = 1e9; mov(N, r, w).forEach(([, , Q]) => { p = Math.min(p, this.gana(Q, r) ? -30 : this.dist(Q, r) - this.dist(Q, j)); }); v += p; } } if (v > bv) { bv = v; b = [c, d]; } }); return ['casa', b];
  }
};

/* ---------- Orlog: duelo con dados e favores dos deuses ----------
   caras: 1 e 6 machado · 2 frecha · 3 casco · 4 escudo · 5 man. En cada dado dúas caras (nunca o machado) levan bordo de ouro
   deuses: c custo de cada nivel · v valor · p prioridade · d despois de resolver os dados. Só a prioridade de Thor (6) está confirmada na fonte */
export const OURO = [[2, 5], [4, 5], [2, 3], [3, 5], [3, 4], [2, 4]];
export const DEUSES = [
  { c: [4, 8, 12], v: [2, 5, 8], p: 6, d: 1 }, { c: [4, 7, 10], v: [2, 4, 6], p: 7, d: 1 }, { c: [6, 8, 10], v: [3, 4, 5], p: 7, d: 1 }, // 0 Thor · 1 Idun · 2 Odin
  { c: [2, 4, 6], v: [2, 4, 6], p: 4 }, { c: [2, 3, 4], v: [2, 3, 6], p: 4 }, { c: [4, 7, 10], v: [1, 2, 3], p: 4 }, { c: [3, 6, 9], v: [1, 2, 3], p: 4 }, // 3 Vidar · 4 Ullr · 5 Heimdall · 6 Baldr
  { c: [6, 10, 18], v: [1.5, 2, 3], p: 4 }, { c: [4, 6, 8], v: [2, 3, 4], p: 4 }, { c: [6, 12, 18], v: [1, 2, 3], p: 4 }, { c: [6, 10, 14], v: [1, 2, 3], p: 4 }, // 7 Brunhild · 8 Freyr · 9 Hel · 10 Skadi
  { c: [4, 6, 8], v: [2, 3, 4], p: 3 }, { c: [2, 3, 4], v: [2, 3, 4], p: 2 }, { c: [3, 6, 9], v: [1, 2, 3], p: 2 }, { c: [2, 4, 6], v: [1, 2, 3], p: 2 }, // 11 Skuld · 12 Frigg · 13 Loki · 14 Freyja
  { c: [3, 5, 7], v: [1, 2, 3], p: 4 }, { c: [4, 8, 12], v: [2, 3, 4], p: 4 }, { c: [10, 14, 18], v: [1, 2, 3], p: 1 }, { c: [3, 6, 9], v: [1, 2, 3], p: 1 }, { c: [4, 6, 8], v: [2, 3, 4], p: 3 } // 15 Mimir · 16 Bragi · 17 Var · 18 Thrymr · 19 Tyr
];
const caraO = v => v === 6 ? 0 : v - 1; // 0 machado · 1 frecha · 2 casco · 3 escudo · 4 man
const orlog = {
  id: 'orlog', min: 2, max: 2, nd: 6, uni: 'vidas', ops: { deuses: [0, 1] },
  novo(n, o) {
    const s = Object.assign(base(2, 6, 15), { fav: [0, 0], abre: rnd(2), deus: o.deuses ? [[], []] : [[0, 1, 2], [0, 1, 2]], ver: [null, null] }); this.parte(s); di(s, 'm_empeza', { j: s.abre });
    if (o.deuses) { s.fase = 'elixir'; s.pend = [0, 1]; di(s, 'm_orelixe'); } return s;
  },
  activos: s => s.fase === 'elixir' ? s.pend : [s.quenda],
  parte(s) { s.man = [0, 1].map(() => [0, 1, 2, 3, 4, 5].map(k => ({ k, v: 0, g: 0 }))); s.pas = 1; s.esc = [null, null]; s.b = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; s.fl = [{}, {}]; s.cola = []; s.foco = ''; s.quenda = s.abre; this.carga(s); },
  carga(s) { s.dados = s.man[s.quenda].map(d => ({ v: d.v, g: d.g, tipo: 'z' + (20 + 10 * s.quenda + d.k) })); s.voan = libres(s); s.fase = 'tirar'; },
  dd: (s, j) => s.man[j].filter(d => d.v && d.g && !d.x),
  caras(s, j, sen) { const c = [0, 0, 0, 0, 0]; this.dd(s, j).forEach(d => c[caraO(d.v)]++); return sen ? c : c.map((n, i) => Math.max(0, n + s.b[j][i])); },
  ouros(s, j) { return this.dd(s, j).filter(d => OURO[d.k].includes(d.v)).length; },
  podo(s, j, d, l) { const D = DEUSES[d], c = D.c[l]; return c <= s.fav[j] + (D.d ? this.ouros(s, j) + Math.min(this.caras(s, j)[4], s.fav[1 - j] + this.ouros(s, 1 - j)) : 0); },
  ctl(s, j) {
    const q = s.quenda;
    if (s.fase === 'elixir') { const l = s.deus[j] || []; return [{ t: 'deuses', l }, { t: 'info', k: s.ver[j] === null ? 'i_orelixe' : 'od_' + s.ver[j], p: { v: s.ver[j] === null ? '' : DEUSES[s.ver[j]].v.map(x => s.ver[j] === 7 ? '×' + x : x).join('/') } }, BTN('chou', 'or_chou'), BTN('listo', 'or_listo', { n: l.length }, { pri: 1, off: l.length !== 3 })]; }
    if (s.fase === 'tirar') return [TIRAR(libres(s).length, 'tirar_n')];
    if (s.fase === 'gardar') { const n = vals(s, 2).length; return [{ t: 'dados', toc: libres(s).concat(s.dados.map((d, i) => d.g === 2 ? i : -1).filter(i => i >= 0)) }, { t: 'info', k: 'i_orgarda', p: { n: 3 - s.pas } }, BTN('gardar', n ? 'or_garda' : 'or_nada', { n }, { pri: 1 })]; }
    if (s.fase === 'favor') return [{ t: 'favores', l: s.deus[q].map(d => ({ d, c: DEUSES[d].c.map((n, l) => [n, this.podo(s, q, d, l)]) })) }, BTN('sen', 'or_sen')];
    if (s.fase === 'caras') return [{ t: 'orcaras', l: this.marcables(s), mk: s.mk, max: s.max }, { t: 'info', k: s.que === 13 ? 'i_orloki' : 'i_orfrigg', p: { n: s.max } }, BTN('feito', s.que === 13 ? 'or_botar' : 'or_repite', { n: s.mk.length }, { pri: 1 })];
    if (s.fase === 'canto') { const m = Math.min(14, s.puntos[q] - 1); return [{ t: 'info', k: s.que === 2 ? 'i_orodin' : 'i_ortyr', p: { n: s.max } }, { t: 'opcs', a: 'canto', que: 'num', m: Math.min(8, m + 1), l: Array.from({ length: m + 1 }, (_, x) => ({ x })) }]; }
    return [];
  },
  marcables(s) { const r = []; [0, 1].forEach(j => { if (s.que === 12 || j !== s.quenda) s.man[j].forEach((d, i) => { if (d.v && d.g && !d.x) r.push([j, i]); }); }); return r; },
  garda(s) { const M = s.man[s.quenda]; s.dados.forEach((d, i) => { M[i].g = d.g || s.pas > 2 ? 1 : 0; M[i].v = M[i].g ? d.v : 0; }); },
  segue(s) { // os dous tiran por turnos, ata tres veces cada un
    for (;;) { if (s.quenda === s.abre) s.quenda = 1 - s.abre; else { s.quenda = s.abre; s.pas++; } if (s.pas > 3) { s.fase = 'favor'; s.quenda = s.abre; return di(s, 'm_orfavor', { j: s.quenda }); } if (s.man[s.quenda].some(d => !d.g)) break; }
    this.carga(s); di(s, 'm_quenda', { j: s.quenda });
  },
  facer(s, a, x, jj) {
    const j = s.quenda;
    if (s.fase === 'elixir') {
      const q = jj === undefined ? s.pend[0] : jj, l = s.deus[q]; if (!s.pend.includes(q)) return;
      if (a === 'deus' && DEUSES[x]) { s.ver[q] = x; if (l.includes(x)) l.splice(l.indexOf(x), 1); else if (l.length < 3) l.push(x); }
      if (a === 'chou') { l.length = 0; while (l.length < 3) { const d = rnd(20); if (!l.includes(d)) l.push(d); } s.ver[q] = null; }
      if (a === 'lista') l.splice(0, 9, ...x); if ((a === 'listo' || a === 'lista') && l.length === 3) { s.pend = s.pend.filter(y => y !== q); if (!s.pend.length) { s.fase = 'tirar'; di(s, 'm_empeza', { j }); } } return;
    }
    if (a === 'tirar' && s.fase === 'tirar') {
      if (s.extra) { const n = s.dados.length; tira(s, s.dados.map((_, i) => i)); if (s.extra === 1) s.dados.forEach((d, i) => s.man[j].push({ k: i, v: d.v, g: 1, n: 1 })); else s.mk.forEach(([q, i], k) => { s.man[q][i].v = s.dados[k].v; }); s.extra = 0; s.mk = []; di(s, 'm_ortira', { j, n }); return agarda(s, 1500, 'paso'); }
      tira(s, libres(s)); if (s.pas > 2) { this.garda(s); di(s, 'm_orqueda', { j }); return agarda(s, 1500, 'segue'); } s.fase = 'gardar'; return di(s, 'm_orgarda', { j });
    }
    if (s.fase === 'gardar') {
      if (a === 'tocar') { const d = s.dados[x]; if (d && d.g !== 1) d.g = d.g ? 0 : 2; return; }
      if (a === 'escoller') { s.dados.forEach((d, i) => { if (d.g !== 1) d.g = x.includes(i) ? 2 : 0; }); s.vin = 1; return; }
      if (a === 'gardar') { s.vin = 0; this.garda(s); s.dados.forEach((d, i) => { d.g = s.man[j][i].g; }); return agarda(s, 450, 'segue'); } return;
    }
    if (s.fase === 'favor') {
      if (a === 'favor') { const [d, l] = x; if (!s.deus[j].includes(d) || !this.podo(s, j, d, l)) return; s.esc[j] = { d, l }; } else if (a !== 'sen') return;
      if (j === s.abre) { s.quenda = 1 - j; return di(s, 'm_oresc', { j: s.quenda }); } return this.ordena(s);
    }
    if (s.fase === 'caras') {
      if (a === 'marcar') { const i = s.mk.findIndex(m => m[0] === x[0] && m[1] === x[1]); if (i >= 0) s.mk.splice(i, 1); else if (s.mk.length < s.max && this.marcables(s).some(m => m[0] === x[0] && m[1] === x[1])) s.mk.push(x); return; }
      if (a === 'feito') {
        if (s.que === 13) { s.mk.forEach(([q, i]) => { s.man[q][i].x = 1; }); di(s, 'm_orloki', { j, n: s.mk.length }); s.mk = []; return agarda(s, 1400, 'paso'); }
        if (!s.mk.length) return this.paso(s); s.extra = 2; s.dados = s.mk.map(([q, i]) => ({ v: 0, g: 0, tipo: 'z' + (20 + 10 * q + s.man[q][i].k) })); s.voan = libres(s); s.fase = 'tirar';
      } return;
    }
    if (s.fase === 'canto' && a === 'canto' && x >= 0 && x < s.puntos[j]) {
      s.puntos[j] -= x; if (s.que === 2) { s.fav[j] += x * s.max; di(s, 'm_orodin', { j, n: x * s.max }); } else { const n = Math.min(s.fav[1 - j], x * s.max); s.fav[1 - j] -= n; di(s, 'm_orskuld', { q: 1 - j, n }); } return agarda(s, 1500, 'paso');
    }
    if (a === 'seguir') return s.segue === 'segue' ? this.segue(s) : this.paso(s);
  },
  ordena(s) { // a cola da resolución
    const f = [s.abre, 1 - s.abre].filter(j => s.esc[j]).sort((a, b) => DEUSES[s.esc[a].d].p - DEUSES[s.esc[b].d].p), a = s.abre;
    s.cola = [...f.filter(j => !DEUSES[s.esc[j].d].d).map(j => ['f', j]), ['o'], ['a', a], ['a', 1 - a], ['r', a], ['r', 1 - a], ...f.filter(j => DEUSES[s.esc[j].d].d).map(j => ['f', j]), ['z']]; s.foco = 'rev'; s.dados.forEach(d => { d.v = 0; });
    di(s, f.length ? 'm_orrevela' : 'm_orningun'); agarda(s, f.length ? 2000 : 1100, 'paso');
  },
  dana(s, j, n) { s.puntos[j] = Math.max(0, s.puntos[j] - n); if (n && s.fl[j].mimir) s.fav[j] += n * s.fl[j].mimir; },
  cura(s, j, n) { const v = Math.min(n, 15 - s.puntos[j]); s.puntos[j] += v; return v; },
  golpe(s, a) { const A = this.caras(s, a), B = this.caras(s, 1 - a), ig = Math.min(A[1], s.fl[a].ullr || 0), c = Math.min(A[0], B[2]), e = Math.min(A[1] - ig, B[3]); return { h: A[0] - c, f: A[1] - e, para: c + e }; },
  paso(s) {
    const p = s.cola.shift(), j = p[1], q = 1 - j; s.foco = p[0] + (j === undefined ? '' : j);
    if (p[0] === 'o') { const n = [0, 1].map(k => this.ouros(s, k)); n.forEach((v, k) => { s.fav[k] += v; }); if (!n[0] && !n[1]) return this.paso(s); di(s, 'm_orouro'); return agarda(s, 1500, 'paso'); }
    if (p[0] === 'a') {
      const g = this.golpe(s, j), n = g.h + g.f; if (!n && !g.para) return this.paso(s); if (s.fl[q].heim) this.cura(s, q, g.para * s.fl[q].heim); this.dana(s, q, n); if (s.fl[j].hel) this.cura(s, j, g.h * s.fl[j].hel);
      if (n) s.mal = 1; di(s, n ? 'm_orgolpe' : 'm_orpara', n ? { j, n } : { j: q }); if (!s.puntos[q]) { s.segue = 'paso'; s.cola = [['k']]; return agarda(s, 2200, 'paso'); } return agarda(s, 1900, 'paso');
    }
    if (p[0] === 'r') { const n = Math.min(this.caras(s, j)[4], s.fav[q]); if (!n) return this.paso(s); s.fav[j] += n; s.fav[q] -= n; di(s, 'm_orrouba', { j, n }); return agarda(s, 1500, 'paso'); }
    if (p[0] === 'k') return fin(s);
    if (p[0] === 'f') return this.invoca(s, j);
    s.rolda++; s.abre = 1 - s.abre; this.parte(s); di(s, 'm_quenda', { j: s.quenda });
  },
  invoca(s, j) {
    const q = 1 - j, { d, l } = s.esc[j], D = DEUSES[d], c = D.c[l], nome = { j, c: 'de' + d }; if (s.fav[j] < c) { di(s, 'm_orfalta', nome); return agarda(s, 1700, 'paso'); }
    s.fav[j] -= c; if (s.fl[q].vari) this.cura(s, q, c * s.fl[q].vari); const L = l - (s.fl[q].rouba || 0); if (L < 0) { di(s, 'm_oranula', nome); return agarda(s, 1700, 'paso'); }
    const v = D.v[L], A = this.caras(s, j), B = s.b[j], sen = this.caras(s, j, 1); let k = 'm_orinvoca', x = nome; s.que = d; s.max = v;
    if (d === 0) { this.dana(s, q, v); s.mal = 1; k = 'm_orthor'; x = { q, n: v }; if (!s.puntos[q]) s.cola = [['k']]; } else if (d === 1) { k = 'm_orcura'; x = { j, n: this.cura(s, j, v) }; }
    else if (d === 2 || d === 19) { s.quenda = j; if (s.puntos[j] > 1) { s.fase = 'canto'; return di(s, k, x); } } else if (d === 3) s.b[q][2] -= Math.min(v, this.caras(s, q)[2]);
    else if (d === 4) s.fl[j].ullr = v; else if (d === 5) s.fl[j].heim = v; else if (d === 6) { B[2] += v * sen[2]; B[3] += v * sen[3]; } else if (d === 7) B[0] += Math.ceil(A[0] * v) - A[0];
    else if (d === 8) { const m = Math.max(...A); B[[0, 1, 4, 2, 3].find(i => A[i] === m)] += v; } else if (d === 9) s.fl[j].hel = v; else if (d === 10) B[1] += v * sen[1]; else if (d === 11) { const n = Math.min(s.fav[q], v * sen[1]); s.fav[q] -= n; k = 'm_orskuld'; x = { q, n }; }
    else if (d === 12 || d === 13) { s.quenda = j; s.mk = []; s.fase = 'caras'; return di(s, k, x); } else if (d === 14) { s.quenda = j; s.extra = 1; s.dados = Array.from({ length: v }, (_, i) => ({ v: 0, g: 0, tipo: 'z' + (20 + 10 * j + i) })); s.voan = libres(s); s.fase = 'tirar'; return di(s, k, x); }
    else if (d === 15) s.fl[j].mimir = v; else if (d === 16) { s.fav[j] += v * sen[4]; k = 'm_orodin'; x = { j, n: v * sen[4] }; } else if (d === 17) s.fl[j].vari = v; else if (d === 18) s.fl[j].rouba = v;
    di(s, k, x); agarda(s, 1800, 'paso');
  },
  // canto vale (en vidas) cada favor, para a máquina
  vale(s, j, d, l) {
    const q = 1 - j, v = DEUSES[d].v[l], A = this.caras(s, j), B = this.caras(s, q), g = this.golpe(s, j), r = this.golpe(s, q), mato = n => n + g.h + g.f >= s.puntos[q] ? n + 50 : n, F = .33, sen = this.caras(s, j, 1), vivo = 15 - s.puntos[j];
    switch (d) {
      case 0: return mato(v); case 1: return Math.min(v, vivo + r.h + r.f) * .9; case 3: return mato(Math.min(v, B[2], A[0] - g.h)); case 4: return mato(Math.min(A[1] - g.f, Math.max(0, v - g.f))); case 5: return Math.min(r.para * v, vivo + r.h + r.f) * .9;
      case 6: return Math.min(r.h, sen[2] * v) + Math.min(r.f, sen[3] * v); case 7: return mato(Math.max(0, Math.ceil(A[0] * v) - Math.max(A[0], B[2]))); case 8: { const m = Math.max(...A), i = [0, 1, 4, 2, 3].find(k => A[k] === m); return i < 2 ? mato(Math.max(0, m + v - Math.max(m, B[i + 2]))) : i === 4 ? v * F : 0; }
      case 9: return Math.min(g.h * v, vivo + r.h + r.f) * .9; case 10: return mato(Math.max(0, A[1] + sen[1] * v - Math.max(A[1], B[3]))); case 11: return Math.min(s.fav[q], v * sen[1]) * F; case 12: return v * .55; case 13: return v * 1.15; case 14: return v * .95;
      case 15: return (r.h + r.f) * v * F; case 16: return v * sen[4] * F; case 18: return s.fav[q] >= 6 ? 1 + v : 0; default: return 0;
    }
  },
  bot(s, j) {
    if (s.fase === 'elixir') { const b = [0, 1, 3, 4, 5, 6, 7, 8, 10, 13, 14, 16], r = [0]; while (r.length < 3) { const d = b[rnd(b.length)]; if (!r.includes(d)) r.push(d); } return ['lista', r]; }
    if (s.fase === 'tirar') return ['tirar']; j = s.quenda; const q = 1 - j;
    if (s.fase === 'gardar') {
      if (s.vin) return ['gardar']; const B = this.caras(s, q), c = this.caras(s, j), l = []; // quédase co que mellor responde ao que o outro xa gardou
      s.dados.map((d, i) => [d, i]).filter(([d]) => d.g !== 1).sort((a, b) => a[0].v - b[0].v).forEach(([d, i]) => { const f = caraO(d.v), v = (f < 2 ? c[f] >= B[f + 2] ? 1 : .55 : f < 4 ? B[f - 2] > c[f] ? 1.05 : .25 : s.fav[q] > c[4] ? .7 : .35) + (OURO[i].includes(d.v) ? .45 : 0); if (v >= (s.pas === 1 ? .98 : .72)) { l.push(i); c[f]++; } });
      return ['escoller', l];
    }
    if (s.fase === 'favor') {
      let m = null, mv = .6; s.deus[j].forEach(d => DEUSES[d].c.forEach((c, l) => { if (!this.podo(s, j, d, l)) return; const v = this.vale(s, j, d, l) - c * (s.fav[j] > 12 ? .2 : .36); if (v > mv) { mv = v; m = [d, l]; } })); return m ? ['favor', m] : ['sen'];
    }
    if (s.fase === 'caras') {
      if (s.mk.length >= s.max) return ['feito']; const A = this.caras(s, j), B = this.caras(s, q), l = this.marcables(s).filter(m => !s.mk.some(k => k[0] === m[0] && k[1] === m[1])).map(m => { const d = s.man[m[0]][m[1]], f = caraO(d.v), eu = m[0] === j, [X, Y] = eu ? [A, B] : [B, A], v = (f < 2 ? X[f] > Y[f + 2] ? 1 : .2 : f < 4 ? Y[f - 2] >= X[f] ? 1 : .1 : .4) + (OURO[d.k].includes(d.v) ? .35 : 0); return [eu ? .6 - v : v - .6, m]; }).sort((a, b) => b[0] - a[0]);
      return l.length && (l[0][0] > 0 || s.que === 13) ? ['marcar', l[0][1]] : ['feito'];
    }
    return ['canto', 0];
  }
};

export const XOGOS = [dezmil, iate, poker, dudo, mia, mino, buttonmen, knuckle, orlog, choque, cumes, churrasco, percebes, marciano, calab, furanchos, rfi, filas, qwinto, lock, expres, einst, craps, caixa, barco, medianoite, tresfora, x421, porco, dropdead, bunco, cento, decatlon, escaravello, lcr, cthulhu, perinola, chin, chohan, bau, bobing];
// modalidades dun mesmo xogo: comparten botón na portada e escóllense ao preparar a partida
dezmil.vars = wimpout.vars = ['dezmil', 'wimpout'];
iate.vars = xenerala.vars = ['iate', 'xenerala'];
craps.vars = murcia.vars = guirg.vars = ['craps', 'murcia', 'guirg'];
export const TODOS = [...XOGOS, wimpout, xenerala, murcia, guirg];
TODOS.forEach(x => { if (!x.activos) x.activos = s => [s.quenda]; });
export const xogo = id => TODOS.find(x => x.id === id);
export const activos = (g, s) => s.fin || s.fase === 'agarda' ? [] : g.activos(s);
// o que pode ver cada asento (para os móbiles)
export function limpa(g, s, j) {
  const o = JSON.parse(JSON.stringify(s));
  if (o.maos && g.id === 'dudo' && !o.rev) o.maos = o.maos.map((m, q) => q === j ? m : null);
  if (g.id === 'mino' && !o.fin) { o.maos = o.maos.map((m, q) => q === j ? m : null); if (o.fase === 'apostas') o.ap = o.ap.map((p, q) => q === j ? p : null); }
  if (g.id === 'orlog' && o.fase === 'favor') o.esc = o.esc.map((e, q) => q === j ? e : null);
  if (o.tapa && !(g.id === 'mia' && o.fase === 'anuncio' && j === o.quenda)) o.dados.forEach(d => d.v = 0);
  return o;
}
