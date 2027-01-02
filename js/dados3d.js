// Escena 3D: mesa, dados, cubilete e as seis estéticas. ESTILO de cada pel en PELES.
import { OURO } from './xogos.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import * as C from '../lib/cannon-es.js';
import { SIMB, PK, CTH, FIG } from './simbolos.js';
import { poli, lados, cume, recta, corpo } from './poli.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LADO = 1.12, MEDIO = LADO / 2, ARENA = { x: 3.2, z0: -3.1, z1: 2.15 }, BANDEXA = 3.45, CADRO = { x: 3.75, z0: -4.8, z1: 4.25 };

/* ---------- pintura das mesas (canvas 2048 = 24 unidades) ---------- */
const U = 2048 / 24, sem = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function lenzo(f, w = 2048, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
const MESAS = {
  noir(g, w) { // luz de persiana sobre o asfalto
    g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2); g.rotate(-.42);
    g.fillStyle = '#8c8c8c'; for (let i = -7; i < 8; i++) { g.beginPath(); const y = i * U * 1.25, a = 4.7 * U; g.moveTo(-a + i * 9, y); g.lineTo(a + i * 9, y - 10); g.lineTo(a + i * 9, y + U * .62); g.lineTo(-a + i * 9, y + U * .72); g.fill(); }
    g.fillStyle = '#000'; g.fillRect(-16, -w, 32, 2 * w); g.restore();
  },
  vineta(g, w) { // lúa grande e sombras cheas
    g.fillStyle = '#17323d'; g.fillRect(0, 0, w, w); const r = sem(7), c = w / 2;
    g.fillStyle = '#c23b2a'; g.beginPath(); g.arc(c, c - U * .7, U * 3.9, 0, 7); g.fill();
    g.fillStyle = '#a02c22'; [[-1.7, -1.6, .55], [1.5, -.2, .8], [-.6, 1.2, .42], [2, -2.4, .34], [-2.5, .5, .3]].forEach(([x, y, q]) => { g.beginPath(); g.ellipse(c + x * U, c + (y - .7) * U, q * U, q * U * .86, .3, 0, 7); g.fill(); });
    g.fillStyle = '#0a0f14'; for (let i = 0; i < 15; i++) { const x = c + (i - 7.2) * U * 1.12, h = (1.5 + r() * 2) * U, y = c + 5.1 * U; g.beginPath(); g.moveTo(x - U * .62, y + 3 * U); g.lineTo(x - U * .56, y - h * .5); g.lineTo(x - U * .1 + r() * 20, y - h * .62); g.lineTo(x + U * .56, y - h * .45); g.lineTo(x + U * .62, y + 3 * U); g.fill(); }
    g.fillStyle = '#e9b23c'; for (let i = 0; i < 26; i++) g.fillRect(c + (r() - .5) * 15 * U, c + (5 + r() * 2) * U, 9, 15);
  },
  taberna(g, w) {
    const r = sem(11), n = 9, a = w / n;
    for (let i = 0; i < n; i++) {
      const t = r(); g.fillStyle = `rgb(${96 + t * 34},${56 + t * 22},${30 + t * 12})`; g.fillRect(i * a, 0, a, w);
      for (let k = 0; k < 90; k++) { const x = i * a + r() * a, f = r(); g.strokeStyle = f < .6 ? `rgba(38,18,8,${.08 + r() * .2})` : `rgba(214,150,90,${r() * .12})`; g.lineWidth = .8 + r() * 2.6; g.beginPath(); g.moveTo(x, 0); let xx = x; for (let y = 0; y <= w; y += 128) { xx += (r() - .5) * 9; g.lineTo(Math.min((i + 1) * a - 3, Math.max(i * a + 3, xx)), y); } g.stroke(); }
      for (let k = 0; k < 2; k++) { const x = i * a + a * (.25 + r() * .5), y = r() * w; for (let q = 7; q > 0; q--) { g.strokeStyle = `rgba(35,15,6,${.5 - q * .05})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, q * 4.4, q * 9, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(28,12,5,.8)'; g.beginPath(); g.ellipse(x, y, 5, 10, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(15,7,3,.85)'; g.fillRect(i * a - 3, 0, 6, w); g.fillStyle = 'rgba(230,170,110,.13)'; g.fillRect(i * a + 4, 0, 3, w);
    }
    g.lineWidth = 11; [[-2.6, 2.3], [3, -2.2]].forEach(([x, y]) => { g.strokeStyle = 'rgba(30,12,5,.35)'; g.beginPath(); g.arc(w / 2 + x * U, w / 2 + y * U, U * .85, .4, 5.9); g.stroke(); });
  },
  casino(g, w) {
    g.fillStyle = '#0d5a3a'; g.fillRect(0, 0, w, w); const r = sem(3); for (let i = 0; i < 90000; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,20,8,.13)'; g.fillRect(r() * w, r() * w, 2, 2 + r() * 3); }
    const c = w / 2; g.strokeStyle = '#d8b45c'; const q = (x, y, a, b, rr, l) => { g.lineWidth = l; g.beginPath(); g.roundRect(c + x * U, c + y * U, a * U, b * U, rr * U); g.stroke(); };
    q(-3.55, -3.45, 7.1, 5.95, .5, 9); q(-3.38, -3.28, 6.76, 5.61, .38, 3); q(-3.55, 2.75, 7.1, 1.4, .4, 5);
    g.fillStyle = 'rgba(216,180,92,.3)'; g.save(); g.translate(c, c - .5 * U); for (const a of [0, 1, 2, 3]) { g.save(); g.rotate(a * Math.PI / 2); g.translate(-50 * 1.05, -U * 2.0); g.scale(1.05, 1.05); g.fill(new Path2D(a % 2 ? SIMB.rombo : SIMB.espada)); g.restore(); } g.restore();
  },
  deco(g, w) {
    g.fillStyle = '#0c2f33'; g.fillRect(0, 0, w, w); const c = w / 2, y0 = c + 2.62 * U, G = '#d9b25f';
    for (let i = 0; i < 24; i++) { const a = Math.PI + i * Math.PI / 23, b = Math.PI / 23 * .5; g.fillStyle = i % 2 ? '#134248' : '#0f383d'; g.beginPath(); g.moveTo(c, y0); g.arc(c, y0, 11 * U, a - b, a + b); g.fill(); g.strokeStyle = G; g.lineWidth = i % 2 ? 2 : 5; g.beginPath(); g.moveTo(c + Math.cos(a) * 1.7 * U, y0 + Math.sin(a) * 1.7 * U); g.lineTo(c + Math.cos(a) * (i % 2 ? 4.4 : 5.6) * U, y0 + Math.sin(a) * (i % 2 ? 4.4 : 5.6) * U); g.stroke(); }
    [[1.7, 9], [1.45, 4], [1.0, 4]].forEach(([r, l]) => { g.lineWidth = l; g.beginPath(); g.arc(c, y0, r * U, Math.PI, 0); g.stroke(); });
    for (let i = 0; i < 24; i++) { const a = Math.PI + i * Math.PI / 23, R = (i % 2 ? 4.4 : 5.6) * U; g.fillStyle = G; g.beginPath(); g.arc(c + Math.cos(a) * R, y0 + Math.sin(a) * R, i % 2 ? 6 : 11, 0, 7); g.fill(); }
    g.fillStyle = '#081f22'; g.fillRect(0, y0, w, w); g.fillStyle = G; g.fillRect(0, y0, w, 8); g.fillRect(0, y0 + 18, w, 3); g.fillRect(0, y0 + 1.62 * U, w, 4);
  },
  pixel(g, w) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); } // a pintura en remuíño faina REMUIÑO, no sombreador
};

// Píxel: pintura que xira devagar en tres tintas planas; recibe a sombra dos dados coma calquera mesa
const REMUIÑO = `
  vec2 p=vec2(vMapUv.x-.5,.5-vMapUv.y)*24.-vec2(0.,-.6);float r=length(p),a=atan(p.y,p.x)+2.6*exp(-r*.24)+tR*.05;p=r*vec2(cos(a),sin(a))*.62;
  for(int i=0;i<4;i++){float k=float(i);p+=.62*sin(p.yx*(1.05+k*.22)+vec2(tR*.16+k*1.7,k*2.3-tR*.13));}
  float v=sin(p.x*.95+p.y*.5),b=sin(p.y*1.1-p.x*.35+1.);vec3 q=v>.42?vec3(.52,.052,.05):b>.3?vec3(.026,.15,.27):vec3(.017,.058,.1);diffuseColor.rgb*=q;`;

const GORDO = x => x.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=0.;'), gordo = m => { m.onBeforeCompile = h => { h.fragmentShader = GORDO(h.fragmentShader); }; m.customProgramCacheKey = () => 'gordo'; return m; };

/* ---------- ESTILO: unha ficha por estética ---------- */
export const PELES = {
  noir: { modo: 1, fondo: '#000', dado: '#f4f4f4', punto: '#050505', as: '#e01020', aceso: '#ff1626', fio: '#ffffff', gFio: .035, cub: '#c9c9c9', cinta: '#e01020', luz: [-4.5, 8, -5], sol: 3.1, amb: .16, toon: 1 },
  vineta: { modo: 3, fondo: '#17323d', dado: '#f0dfb8', punto: '#11161c', as: '#c23b2a', aceso: '#ffc23a', fio: '#080b10', gFio: .065, cub: '#7a3f86', cinta: '#e9b23c', luz: [-6, 8, 2], sol: 2.6, amb: .75, toon: 3 },
  taberna: { modo: 2, fondo: '#1a0d06', dado: '#e9d8b4', punto: '#2a160b', as: '#7c1d12', aceso: '#ffb648', cub: '#6b3a1c', cinta: '#c99a4b', luz: [-4, 7, 1], corLuz: '#ffc98a', sol: 3.4, amb: .5, env: .5, rug: .48, rugMesa: .72 },
  casino: { modo: 2, fondo: '#06301f', dado: '#c4101f', punto: '#ffffff', as: '#ffffff', aceso: '#ffe27a', cub: '#1d1a1c', cinta: '#d8b45c', luz: [-4, 9, 2], sol: 3, amb: .7, env: 1.1, rug: .07, clear: 1, rugMesa: .97, brillo: '#5a0008' },
  deco: { modo: 2, fondo: '#081f22', dado: '#0c0d10', punto: '#ffd77a', as: '#ffd77a', aceso: '#fff0b8', cub: '#0f1012', cinta: '#d9b25f', luz: [-5, 9, 1], sol: 3.2, amb: .9, env: 1.5, rug: .16, clear: 1, rugMesa: .35, metalPunto: 1, fio: '#d9b25f', gFio: .022 },
  pixel: { modo: 4, fondo: '#22323f', dado: '#fbf3dd', punto: '#27303d', as: '#ee3f38', aceso: '#ffc533', fio: '#10171f', gFio: .075, cub: '#2f8be0', cinta: '#ffb02e', luz: [-6, 9, 3], sol: 2.4, amb: 1.2, toon: 2 }
};

/* ---------- caras ---------- */
const PTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const COR = ['#d42f38', '#e0a912', '#2f9150', '#2a74bd', '#e8701e', '#7d4bb0'], CI = [0, 1, 2, 3, 0, 2], MAR = ['#2f8f5b', '#e0a52a', '#c9362c'];
function forma(g, X, Y, r, i) { g.beginPath(); if (i === 1) { g.moveTo(X, Y - r * 1.25); g.lineTo(X + r * 1.25, Y + r); g.lineTo(X - r * 1.25, Y + r); g.closePath(); } else if (i === 2) g.rect(X - r, Y - r, r * 2, r * 2); else if (i === 3) { g.moveTo(X, Y - r * 1.4); g.lineTo(X + r * 1.4, Y); g.lineTo(X, Y + r * 1.4); g.lineTo(X - r * 1.4, Y); g.closePath(); } else g.arc(X, Y, r, 0, 7); g.fill(); }
// cara dun dado que non é cubo: polígono con número (ou símbolo) no centro; nos de 4, un número en cada vértice
function pintaPoli(g, w, c, tipo, et, P0, id) {
  const n = lados(tipo), b = /b$/.test(tipo), P = b ? { dado: id === 'casino' ? '#f5ecd6' : id === 'deco' ? '#d9b25f' : id === 'vineta' ? '#11161c' : id === 'taberna' ? '#4a2514' : P0.punto, punto: id === 'casino' ? '#a50e1a' : id === 'deco' ? '#0c0d10' : id === 'taberna' ? '#f0dcb4' : P0.dado } : tipo === 'cth' ? { dado: id === 'noir' ? '#000000' : '#12352b', punto: id === 'noir' ? '#ffffff' : '#c6f05a' } : P0;
  g.fillStyle = P.dado; g.fillRect(0, 0, w, w); const pt = c.uv.map(([x, y]) => [x * w, (1 - y) * w]); g.beginPath(); pt.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.strokeStyle = P.punto; g.globalAlpha = id === 'noir' || id === 'pixel' || id === 'vineta' ? 1 : .4; g.lineWidth = w * .035; g.stroke(); g.globalAlpha = 1; g.fillStyle = g.strokeStyle = P.punto;
  const fam = id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"', num = (q, x, y, t) => { if (id === 'pixel') t *= 1.3; g.font = `900 ${w * t}px ${fam}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(q), h = m.actualBoundingBoxAscent; g.fillText(q, x, y + h / 2); if (n > 8 && (q === 6 || q === 9)) g.fillRect(x - w * t * .24, y + h / 2 + w * .025, w * t * .48, w * .028); };
  if (tipo === 'cth') { const k = simbCth(et); g.save(); g.translate(w * .235, w * .235); g.scale(w * .0053, w * .0053); pintaCth(g, k, P); g.restore(); return; }
  if (n === 4) { c.ix.forEach((q, i) => { const [x, y] = pt[i], a = Math.atan2(y - w / 2, x - w / 2); g.save(); g.translate(w / 2 + (x - w / 2) * .5, w / 2 + (y - w / 2) * .5); g.rotate(a + Math.PI / 2); num(et[q], 0, 0, .3); g.restore(); }); return; }
  num(et, w / 2, w / 2, { 6: .56, 8: .4, 10: .4, 12: .56, 20: .34 }[n]);
}
export const simbCth = v => v <= 5 ? 1 : v <= 9 ? 2 : v - 7; // 5 signos · 4 tentáculos · símbolo arcano · Cthulhu · ollo
function pintaCth(g, k, P) { const S = CTH[k]; g.lineCap = g.lineJoin = 'round'; if (S.f) { g.fillStyle = P.punto; g.fill(new Path2D(S.f)); } if (S.s) { g.strokeStyle = P.punto; g.lineWidth = S.l; g.stroke(new Path2D(S.s)); } if (S.o) { g.fillStyle = P.dado; g.fill(new Path2D(S.o)); } }
// dados con figuras e cores: z0-z6 Mino Dice · z10 equipo e z11 alxube de Dungeon Roll · y0-y3 dados de cor do 1 ao 4
export const CORZ = ['#8c1a26', '#23764a', '#2368ad', '#d42f38', '#d99e08', '#7d4bb0', '#7f858f'];
const NUMZ = { 3: [5, 5, 6, 6, 7, 7], 4: [3, 3, 4, 4, 5, 5], 5: [1, 1, 2, 2, 3, 3], 6: [0, 0, 0, 1, 1, 7] };
function pintaZ(g, w, v, k, id, relevo, mask) {
  const fondo = relevo ? '#fff' : mask ? '#000' : k === 10 || k > 19 && k < 30 ? id === 'noir' ? '#ffffff' : '#f4ead0' : k === 11 || k > 29 ? id === 'noir' || k < 12 ? '#15161a' : '#2b3038' : CORZ[k], tinta = relevo ? '#000' : mask ? '#000' : k === 10 || k > 19 && k < 30 ? '#15161a' : '#ffffff';
  g.fillStyle = fondo; g.fillRect(0, 0, w, w); g.fillStyle = tinta; const fig = (q, x, y, e) => { const S = FIG[q]; g.save(); g.translate(w * x, w * y); g.scale(w * e / 100, w * e / 100); g.fillStyle = k === 11 && v === 6 && !relevo && !mask ? '#ff4b3e' : tinta; g.fill(new Path2D(S.d)); g.fillStyle = relevo ? '#666' : fondo; g.fill(new Path2D(S.o)); if (S.x) { g.fillStyle = tinta; g.fill(new Path2D(S.x)); } g.restore(); };
  if (k > 19) { if (OURO[k % 10].includes(v)) { const c = relevo ? '#999' : mask ? '#000' : '#d99e08', m = w * .075, L = w - 2 * m; g.fillStyle = c; for (let i = 0; i < 5; i++) { const p = m + i * L * .214, n = L * .144; g.fillRect(p, m, n, w * .07); g.fillRect(p, w - m - w * .07, n, w * .07); g.fillRect(m, p, w * .07, n); g.fillRect(w - m - w * .07, p, w * .07, n); } g.fillStyle = tinta; } return fig('or' + (v === 6 ? 1 : v), .2, .2, .6); }
  if (k > 9) return fig((k === 10 ? 'p' : 'm') + v, .15, .15, .7); if (k < 3) return v < 5 ? fig(['mino', 'grifo', 'serea'][k], .13, .13, .74) : fig('bandeira', .2, .18, .62);
  const n = NUMZ[k][v - 1]; if (!n) fig('bandeira', .24, .12, .52); else { g.font = `900 ${w * .74}px ${id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"'}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(n); g.fillText(n, w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, w * .4 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
  forma(g, w / 2, w * .83, w * .055, [0, 1, 3, 2][k - 3]);
}
function pintaCara(g, w, v, tipo, P0, id, relevo) {
  if (tipo[0] === 'y') return pintaCara(g, w, (v - 1) % 4 + 1, 'cor' + tipo[1], P0, id, relevo); if (tipo[0] === 'z') return pintaZ(g, w, v, +tipo.slice(1), id, relevo, P0.mask);
  if (tipo === 'alien' && !P0.mask && !relevo) P0 = { ...P0, dado: '#14171c', punto: '#ffffff', as: '#ff4b3e', raio: id === 'noir' ? '#ffffff' : '#a5e85c' };
  if (tipo === 'sol' || tipo === 'wsol') { if (!P0.mask && !relevo) P0 = { ...P0, dado: id === 'casino' ? '#f5ecd6' : id === 'deco' ? '#d9b25f' : id === 'vineta' ? '#11161c' : P0.punto, punto: id === 'casino' ? '#a50e1a' : id === 'deco' ? '#0c0d10' : P0.dado, as: id === 'casino' ? '#a50e1a' : id === 'deco' ? '#0c0d10' : P0.dado }; if (v === 3) { // sol comodín
    g.fillStyle = relevo ? '#fff' : P0.dado; g.fillRect(0, 0, w, w); g.fillStyle = relevo ? '#000' : id === 'casino' ? '#c4101f' : id === 'deco' ? '#0c0d10' : '#ffb52e'; g.beginPath();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, R = w * (i % 2 ? .25 : i % 4 ? .34 : .43); g.lineTo(w / 2 + Math.sin(a) * R, w / 2 - Math.cos(a) * R); } g.fill(); g.fillStyle = relevo ? '#666' : P0.dado; g.beginPath(); g.arc(w / 2, w / 2, w * .175, 0, 7); g.arc(w / 2, w / 2, w * .13, 0, 7, true); g.fill(); return; } tipo = tipo === 'sol' ? 'num' : 'wimp'; }
  const ci = /^(cor|mar)/.test(tipo) ? +tipo[3] : -1, P = ci < 0 || P0.mask ? P0 : { ...P0, dado: tipo[0] === 'c' ? COR[ci] : MAR[ci], punto: '#ffffff', as: '#ffffff' };
  if (ci >= 0) {
    g.fillStyle = relevo ? '#fff' : P.dado; g.fillRect(0, 0, w, w); g.fillStyle = relevo ? '#000' : P.punto;
    if (tipo[0] === 'c') { for (const [x, y] of PTS[v]) forma(g, w / 2 + x * w * .235, w / 2 + y * w * .235, w * (v === 1 ? .125 : .088), CI[ci]); return; }
    if (!relevo) { g.strokeStyle = P.punto; g.lineWidth = w * .022; for (let k = 0; k <= ci; k++) { const m = w * (.075 + k * .05); if (ci) g.strokeRect(m, m, w - 2 * m, w - 2 * m); } }
    const S = SIMB.mar[v <= [3, 2, 1][ci] ? 0 : v <= [5, 4, 3][ci] ? 1 : 2]; g.save(); g.translate(w * .22, w * .22); g.scale(w * .0056, w * .0056); g.fill(new Path2D(S.d)); if (!relevo) { g.fillStyle = P.dado; g.fill(new Path2D(S.o)); } g.restore(); return;
  }
  const fondo = relevo ? '#fff' : tipo === 'poker' && ['casino', 'deco'].includes(id) ? '#f5ecd6' : P.dado, tinta = relevo ? '#000' : P.punto; g.fillStyle = fondo; g.fillRect(0, 0, w, w);
  if (!relevo && id === 'taberna') { const r = sem(v * 97); for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(120,78,34,${r() * .13})`; g.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 20, y + 20 + r() * 40); g.stroke(); } const q = g.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w * .72); q.addColorStop(0, 'rgba(110,62,20,0)'); q.addColorStop(1, 'rgba(110,62,20,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }
  if (tipo === 'peri') { // perinola: pon 1, pon 2, toma 1, toma 2, toma todo, todos poñen
    g.fillStyle = tinta; const tx = (q, y, t) => { g.font = `900 ${w * t}px ${id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"'}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(q); g.fillText(q, w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, w * y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
    if (v < 5) { if (!relevo && v > 2) g.fillStyle = P.as; tx(['', '−1', '−2', '+1', '+2'][v], .5, .6); return; }
    if (v === 5) { if (!relevo) g.fillStyle = P.as; [[.5, .3], [.5, .44], [.5, .58], [.5, .72]].forEach(([x, y]) => { g.beginPath(); g.ellipse(w * x, w * y, w * .27, w * .085, 0, 0, 7); g.fill(); if (!relevo) { g.strokeStyle = P.dado; g.lineWidth = w * .025; g.stroke(); } }); return; }
    [.24, .5, .76].forEach(x => { g.beginPath(); g.arc(w * x, w * .25, w * .075, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * (x - .11), w * .48); g.quadraticCurveTo(w * x, w * .22, w * (x + .11), w * .48); g.fill(); }); tx('−1', .7, .36); return;
  }
  if (tipo === 'lcr') { // L, C, R e tres caras cun punto
    g.fillStyle = tinta; if (v > 3) { g.beginPath(); g.arc(w / 2, w / 2, w * .13, 0, 7); g.fill(); return; }
    if (!relevo) g.fillStyle = P.as; g.font = `900 ${w * .78}px ${id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"'}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const q = 'LCR'[v - 1], m = g.measureText(q); g.fillText(q, w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, w / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return;
  }
  if (tipo === 'alien') { // dado negro coas figuras claras
    const S = SIMB.mart[v === 3 ? 2 : v]; g.save(); g.translate(w * .13, w * .13); g.scale(w * .0074, w * .0074); g.fillStyle = relevo ? '#000' : v === 1 ? P.as : v < 4 ? P.raio : tinta; g.fill(new Path2D(S.d)); g.fillStyle = relevo ? '#666' : P.dado; g.fill(new Path2D(S.o)); g.restore(); return;
  }
  if (tipo === 'wimp') { // dado de Wimpout: 10 e 5 en número; lúas, triángulos, raios e estrelas en grupos de 2, 3, 4 e 6
    g.fillStyle = tinta;
    if (v === 1 || v === 5) {
      if (!relevo) g.fillStyle = P.as; const q = v === 1 ? '10' : '5'; g.font = `900 ${w * (v === 1 ? .66 : .8)}px ${id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"'}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(q); g.fillText(q, w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, w / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return;
    }
    const L = { 2: [[-.21, -.2], [.21, .2]], 3: [[0, -.22], [-.23, .19], [.23, .19]], 4: [[-.21, -.21], [.21, -.21], [-.21, .21], [.21, .21]], 6: [[-.21, -.28], [.21, -.28], [-.21, 0], [.21, 0], [-.21, .28], [.21, .28]] }[v], R = w * { 2: .2, 3: .17, 4: .19, 6: .135 }[v];
    for (const [x, y] of L) {
      g.save(); g.translate(w / 2 + x * w, w / 2 + y * w); g.scale(R, R); g.beginPath();
      if (v === 2) { g.arc(0, 0, 1, .9, 5.38); g.arc(.42, 0, .8, 4.95, 1.33, true); }
      else if (v === 3) { g.moveTo(0, -1); g.lineTo(1.08, .85); g.lineTo(-1.08, .85); }
      else if (v === 4) { g.moveTo(.3, -1.05); g.lineTo(-.68, .16); g.lineTo(-.06, .16); g.lineTo(-.32, 1.05); g.lineTo(.68, -.24); g.lineTo(.06, -.24); }
      else for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, k = i % 2 ? .46 : 1.08; g.lineTo(Math.sin(a) * k, -Math.cos(a) * k); }
      g.closePath(); g.fill(); g.restore();
    }
    return;
  }
  if (tipo === 'x' && v === 1) { g.strokeStyle = relevo ? '#000' : P.as; g.lineWidth = w * .15; g.lineCap = id === 'pixel' ? 'butt' : 'round'; g.beginPath(); g.moveTo(w * .28, w * .28); g.lineTo(w * .72, w * .72); g.moveTo(w * .72, w * .28); g.lineTo(w * .28, w * .72); g.stroke(); return; }
  if (tipo === 'chur' && v === 6) { g.save(); g.translate(w * .15, w * .15); g.scale(w * .007, w * .007); g.fillStyle = relevo ? '#000' : P.as; g.fill(new Path2D(SIMB.chourizo.d)); g.fillStyle = relevo ? '#555' : P.dado; g.fill(new Path2D(SIMB.chourizo.o)); g.restore(); return; }
  if (tipo === 'num' || tipo === 'x' || tipo === 'chur') {
    const d = w * .235, r = w * (v === 1 ? .135 : .095);
    for (const [x, y] of PTS[v]) {
      const X = w / 2 + x * d, Y = w / 2 + y * d; g.fillStyle = relevo ? '#000' : v === 1 ? P.as : P.punto; g.beginPath();
      if (id === 'pixel') g.rect(X - r * 1.05, Y - r * 1.05, r * 2.1, r * 2.1); else if (id === 'deco') { g.moveTo(X, Y - r * 1.35); g.lineTo(X + r * 1.35, Y); g.lineTo(X, Y + r * 1.35); g.lineTo(X - r * 1.35, Y); g.closePath(); } else g.arc(X, Y, r, 0, 7);
      g.fill();
      if (!relevo && id === 'taberna') { g.strokeStyle = 'rgba(42,22,11,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, r * 1.45, 0, 7); g.stroke(); }
    }
    return;
  }
  g.save();
  if (tipo === 'poker') { // dado de póker español: A K Q J, oito puntos vermellos e sete negros
    const cor = ['', '#14110f', '#d01822', '#1f4fa8', '#1d7a3e', '#d01822', '#14110f'][v], mono = id === 'noir'; g.fillStyle = relevo ? '#000' : mono && v !== 2 ? '#000' : cor;
    if (v < 3) {
      const c = v === 1 ? [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]] : [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], r = w * .092;
      for (const [x, y] of c) { const X = w / 2 + x * w * .27, Y = w / 2 + y * w * .27; if (id === 'pixel') g.fillRect(X - r, Y - r, r * 2, r * 2); else { g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); } }
    } else { g.font = `900 ${w * .78}px ${id === 'pixel' ? '"Jersey 10"' : id === 'noir' ? '"Big Shoulders Display"' : '"Abril Fatface"'}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(PK[v]); g.fillText(PK[v], w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, w / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
  } else {
    const S = SIMB.bau[v], plano = ['taberna', 'vineta'].includes(id); g.translate(w * .14, w * .14); g.scale(w * .0072, w * .0072); g.fillStyle = relevo ? '#000' : plano ? S.c : P.punto;
    const p = new Path2D(S.d); g.fill(p); if (!relevo && id === 'vineta') { g.strokeStyle = P.punto; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(p); }
    g.fillStyle = relevo ? '#555' : id === 'vineta' ? P.punto : P.dado; g.fill(new Path2D(S.o));
  }
  g.restore();
}

/* 24 orientacións posibles dun dado (orde das caras: +x −x +y −y +z −z) */
const XIROS = (() => { const L = [[2, 5, 1, 6, 3, 4]], v = new Set([L[0] + '']); const A = p => [p[5], p[4], p[2], p[3], p[0], p[1]], B = p => [p[0], p[1], p[5], p[4], p[2], p[3]]; for (let i = 0; i < L.length; i++) for (const f of [A, B]) { const q = f(L[i]); if (!v.has(q + '')) { v.add(q + ''); L.push(q); } } return L; })();
const EIXOS = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)];
const ARRIBA = [V(0, 1, 0), V(0, 1, 0), V(0, 0, -1), V(0, 0, 1), V(0, 1, 0), V(0, 1, 0)]; // «arriba» do debuxo en cada cara
const caraArriba = q => { let m = -2, k = 0; EIXOS.forEach((e, i) => { const y = e.clone().applyQuaternion(q).y; if (y > m) { m = y; k = i; } }); return { k, m }; };
function endereita(q) { // deixa a mesma cara arriba pero recta cara á cámara
  const { k } = caraArriba(q), a = EIXOS[k].clone().applyQuaternion(q), r = new THREE.Quaternion().setFromUnitVectors(a, V(0, 1, 0)).multiply(q);
  const u = ARRIBA[k].clone().applyQuaternion(r); return new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(u.x, -u.z) ).multiply(r);
}

/* ---------- física: simúlase enteira antes de amosala ---------- */
const erguido = (p, f) => { const q = new THREE.Quaternion(f[3], f[4], f[5], f[6]); return p ? cume(p, q).m : caraArriba(q).m; };
export function simula(n, forza, xa = [], tipos = []) {
  const PS = tipos.map(poli), alt = i => xa.length ? MEDIO : PS[i] ? PS[i].r : MEDIO;
  for (let intento = 0; ; intento++) {
    const w = new C.World({ gravity: new C.Vec3(0, -34, 0) }); w.allowSleep = false; w.solver.iterations = 12;
    const mD = new C.Material(), mM = new C.Material(); w.addContactMaterial(new C.ContactMaterial(mD, mM, { friction: .22, restitution: .38 })); const mP = new C.Material(); w.addContactMaterial(new C.ContactMaterial(mD, mD, { friction: 0, restitution: .45 })); w.addContactMaterial(new C.ContactMaterial(mD, mP, { friction: 0, restitution: .5 }));
    const plano = (x, y, z, ax, an, m = mP) => { const b = new C.Body({ mass: 0, material: m, shape: new C.Plane() }); b.position.set(x, y, z); b.quaternion.setFromAxisAngle(new C.Vec3(...ax), an); w.addBody(b); };
    plano(0, 0, 0, [1, 0, 0], -Math.PI / 2, mM); plano(-ARENA.x - .45, 0, 0, [0, 1, 0], Math.PI / 2); plano(ARENA.x + .45, 0, 0, [0, 1, 0], -Math.PI / 2); plano(0, 0, ARENA.z0 - .4, [0, 1, 0], 0); plano(0, 0, ARENA.z1 + .62, [0, 1, 0], Math.PI);
    const bs = [], golpes = []; let t = 0; const R = Math.random, f = .75 + forza * .5;
    for (let i = 0; i < n; i++) {
      const b = new C.Body({ mass: 1, material: mD, linearDamping: PS[i] ? .2 : .12, angularDamping: PS[i] ? .32 : .16 }); PS[i] ? corpo(b, PS[i]) : b.addShape(new C.Box(new C.Vec3(MEDIO, MEDIO, MEDIO)));
      b.position.set((i % 3 - Math.min(n - 1, 2) / 2) * 1.25 + (R() - .5) * .1, 2.7 + Math.floor(i / 3) * 1.35, 1.2 + R() * .4); b.quaternion.setFromEuler(R() * 6, R() * 6, R() * 6);
      b.velocity.set((R() - .5) * 7 * f, -2 + R() * 2, (-9 - R() * 6) * f); b.angularVelocity.set(-(8 + R() * 14) * f, (R() - .5) * 12, (R() - .5) * 18 * f);
      b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 1.4) golpes.push([t, Math.min(1, v / 14), e.body.mass > 0]); }); w.addBody(b); bs.push(b);
    }
    xa.slice().reverse().forEach(d => { const b = new C.Body({ mass: 1, material: mD, shape: new C.Box(new C.Vec3(MEDIO, MEDIO, MEDIO)), linearDamping: .12, angularDamping: .16 }); b.position.set(d.rp.x, MEDIO + .002, d.rp.z); b.quaternion.set(d.rq.x, d.rq.y, d.rq.z, d.rq.w); b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 1.4 && e.body.mass > 0) golpes.push([t, Math.min(1, v / 14), true]); }); w.addBody(b); bs.unshift(b); });
    const fr = []; let quedo = 0, ok = false, s = 0;
    for (; s < 420; s++) {
      w.step(1 / 100); t = (s + 1) / 100; fr.push(bs.map(b => [b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w]));
      if (bs.every(b => b.velocity.lengthSquared() < .012 && b.angularVelocity.lengthSquared() < .02)) { if (++quedo > 8) {
          const altos = bs.filter((b, i) => b.position.y > alt(i) + .06); if (!altos.length || s > 330) { ok = true; break; }
          altos.forEach(b => { const c = bs.reduce((m, o) => o !== b && Math.hypot(o.position.x - b.position.x, o.position.z - b.position.z) < Math.hypot(m.position.x - b.position.x, m.position.z - b.position.z) ? o : m, bs.find(o => o !== b) || b); let dx = b.position.x - c.position.x, dz = b.position.z - c.position.z + .3; const l = Math.hypot(dx, dz) || 1; b.velocity.set(dx / l * 3.2, 2.2, dz / l * 3.2); b.angularVelocity.set(dz * 5, 0, -dx * 5); }); quedo = 0; // un dado montado noutro: esvara e cae
        } } else quedo = 0;
    }
    const pl = fr[fr.length - 1], plano2 = pl.every((p, i) => p[1] < alt(i) + .06 && erguido(xa.length ? null : PS[i], p) > .996 && p[2] < ARENA.z1 + .1 && Math.abs(p[0]) < ARENA.x);
    if (ok && plano2 || intento > 11) return { fr, golpes, dur: t };
  }
}

/* ---------- escena ---------- */
export class Mesa3D {
  constructor(canvas, sons) {
    this.sons = sons || {}; this.canvas = canvas; this.dados = []; this.cubs = []; this.tipo = 'num'; this.enerxia = 0; this.tR = { value: 8 }; this.quieto = matchMedia('(prefers-reduced-motion: reduce)'); this.anim = null; this.cubEst = 'fora'; this.fc = {};
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.e = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .1, 120);
    this.sol = new THREE.DirectionalLight('#fff', 3); this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); Object.assign(this.sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); this.sol.shadow.bias = -.0006; this.sol.shadow.normalBias = .02;
    this.amb = new THREE.HemisphereLight('#fff', '#777', 1); this.e.add(this.sol, this.sol.target, this.amb);
    this.chan = new THREE.Mesh(new THREE.PlaneGeometry(90, 90)); this.chan.rotation.x = -Math.PI / 2; this.chan.receiveShadow = true; const uv = this.chan.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - .5) * 90 / 24 + .5, (uv.getY(i) - .5) * 90 / 24 + .5); this.e.add(this.chan);
    this.geo = new RoundedBoxGeometry(LADO, LADO, LADO, 5, .16); this.geoFio = new RoundedBoxGeometry(LADO, LADO, LADO, 3, .16);
    this.cub = this.novoCubilete(); this.cub.visible = false; this.e.add(this.cub);
    this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 4 }); this.rt2 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); // rt2: mesa e cubilete, co píxel o dobre de gordo ca os dados
    this.pos = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, t2: { value: null }, m: { value: 0 }, px: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
      varying vec2 u;uniform sampler2D t,t2;uniform float m;uniform vec2 px;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);} vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
      void main(){vec2 q=u; if(m>3.5)q=(floor(u*px)+.5)/px; vec4 f=texture2D(t,q);vec3 c=f.rgb; if(m>3.5&&f.a<.5){vec4 g=texture2D(t2,(floor(u*px*.5)+.5)/(px*.5));if(g.a<.5)c=g.rgb;}float l=dot(c,vec3(.3,.59,.11));vec2 d=u-.5;
        if(m<1.5){float a=max(fwidth(l),.004);float g=smoothstep(.05-a,.05+a,l)*.16+smoothstep(.34-a,.34+a,l)*.84;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float r=smoothstep(1.7,2.6,c.r/max(max(c.g,c.b),.004))*smoothstep(.02,.05,c.r);float k=smoothstep(.62,.72,(mx-mn)/max(mx,.004))*smoothstep(.02,.05,mx);vec3 q2=srgb(c/max(mx,.004)*.78);c=mix(vec3(g*.985,g*.97,g*.93),mix(q2,vec3(.88,.03,.08),r),max(k,r));}
        else if(m<2.5){c=srgb(aces(c*.92));c*=1.-dot(d,d)*.75;}
        else if(m<3.5){c=srgb(min(c,1.));}
        else{c=srgb(min(c,1.));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);}
        gl_FragColor=vec4(c,1.);}` });
    this.eP = new THREE.Scene(); const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pos); tri.frustumCulled = false; this.eP.add(tri); this.cP = new THREE.Camera();
    this.reloxo = performance.now(); this.t = 0; this.pel('noir'); this.axusta(); new ResizeObserver(() => this.axusta()).observe(canvas);
    const bucle = () => { requestAnimationFrame(bucle); if (document.hidden || this.parado) return; const n = performance.now(), dt = Math.min(.05, (n - this.reloxo) / 1000); if (this.repouso > 40 && n - this.reloxo < 60) return; this.reloxo = n; this.paso(dt); this.pinta(); }; bucle();
  }
  axusta() {
    const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300, px4 = this.P.modo === 4, pr = devicePixelRatio || 1, d = px4 ? pr / Math.max(2, Math.round(Math.min(w, h) * pr / 190)) : Math.min(2, pr), W = px4 ? 2 * Math.round(w * d / 2) : Math.round(w * d), H = px4 ? 2 * Math.round(h * d / 2) : Math.round(h * d);
    if (this.rt.samples !== (px4 ? 0 : 4)) { this.rt.dispose(); this.rt.samples = px4 ? 0 : 4; } // en Píxel non se suaviza nada
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.rt.setSize(W, H); this.rt2.setSize(px4 ? W / 2 : 8, px4 ? H / 2 : 8); this.rt.texture.minFilter = this.rt.texture.magFilter = px4 ? THREE.NearestFilter : THREE.LinearFilter; this.pos.uniforms.px.value.set(W, H);
    this.vista = null; this.enfoca(true); this.repouso = 0;
  }
  // cadro K que ten que caber enteiro na parte libre da zona (this.marxe = alto que tapa o cartel)
  encaixa(K, w, hh) {
    const c = this.cam; c.clearViewOffset(); c.aspect = w / hh; c.updateProjectionMatrix(); const dir = V(0, Math.sin(1.08), Math.cos(1.08)), xm = K.xm || 0, al = V(xm, 0, (K.z0 + K.z1) / 2); let a = 3, b = 70;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; c.position.copy(al).addScaledVector(dir, m); c.lookAt(al); c.updateMatrixWorld(); let dentro = true; for (const x of [xm - K.x, xm + K.x]) for (const z of [K.z0, K.z1]) { const p = V(x, z === K.z0 ? K.y || 1.1 : .3, z).project(c); if (Math.abs(p.x) > .985 || Math.abs(p.y) > .985) dentro = false; } dentro ? b = m : a = m; }
    return [al.x, al.z, b, this.marxe || 0];
  }
  enfoca(xa) { // ao parar, a cámara achégase aos dados; mentres se tira, vese toda a mesa
    const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300, hh = Math.max(60, h - (this.marxe || 0)), B = this.cadro || CADRO; let K = B;
    if (this.achega && !this.anim && !this.cub.visible && !this.cubs.length) {
      const L = this.dados.filter(d => d.escO && d.op); if (L.length) {
        let x0 = 9, x1 = -9, z0 = 9, z1 = -9; L.forEach(d => { x0 = Math.min(x0, d.op.x); x1 = Math.max(x1, d.op.x); z0 = Math.min(z0, d.op.z); z1 = Math.max(z1, d.op.z); });
        const mz = (z0 + z1) / 2, fz = Math.max(1.5, (z1 - z0) / 2 + .8); K = { xm: (x0 + x1) / 2, x: Math.max(1.9, (x1 - x0) / 2 + .85), z0: mz - fz, z1: mz + fz };
      }
    }
    if (this.achega && this.cubs.length && !this.cub.visible) { const X = this.cubs.map(c => c.P.x), Z = this.cubs.map(c => c.P.z), a = Math.min(...X), b = Math.max(...X), es = this.cubs[0].es; K = { xm: (a + b) / 2, x: (b - a) / 2 + 1.5, z0: Math.min(...Z) - 1.4 * es - .2, z1: Math.max(...Z) + 1.9, y: 2.6 * es }; }
    const k = [w, h, hh, K.xm || 0, K.x, K.z0, K.z1, K.y || 0].map(v => v.toFixed(2)).join(); if (k !== this.kCam || !this.meta) { this.kCam = k; this.meta = this.encaixa(K, w, hh); if (!xa && this.vista) this.meta[2] = Math.min(this.meta[2], 70); } if (xa || !this.vista) this.vista = this.meta.slice();
    this.ollo(w, h);
  }
  ollo(w, h) { const c = this.cam, [x, z, b, m] = this.vista, al = V(x, 0, z), hh = Math.max(60, h - m); c.position.copy(al).addScaledVector(V(0, Math.sin(1.08), Math.cos(1.08)), b); c.lookAt(al); c.setViewOffset(w, hh, 0, hh - h, w, h); c.updateMatrixWorld(); }
  material(cor, o = {}) {
    const P = this.P; if (P.toon) { if (!this.rampla || this.rampla.n !== P.toon) { const d = P.toon === 1 ? [40, 255] : P.toon === 2 ? [70, 170, 255] : [95, 175, 255]; const t = new THREE.DataTexture(new Uint8Array(d.flatMap(x => [x, x, x, 255])), d.length, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; this.rampla = t; t.n = P.toon; } return new THREE.MeshToonMaterial({ color: cor, map: o.map || null, gradientMap: this.rampla, side: o.side || THREE.FrontSide }); }
    return new THREE.MeshPhysicalMaterial({ color: cor, map: o.map || null, bumpMap: o.bump || null, bumpScale: 2.2, roughness: o.rug ?? P.rug, metalness: o.metal || 0, metalnessMap: o.mm || null, clearcoat: o.clear ?? P.clear ?? 0, clearcoatRoughness: .08, emissive: o.brillo || '#000', side: o.side || THREE.FrontSide });
  }
  pel(id) {
    const P = this.P = PELES[id]; this.id = id; this.e.background = new THREE.Color(P.fondo); this.sol.position.set(...P.luz); this.sol.color.set(P.corLuz || '#fff'); this.sol.intensity = P.sol; this.amb.intensity = P.amb; this.pos.uniforms.m.value = P.modo; this.rampla = null; this.fc = {};
    if (!P.toon && !this.env) { const g = new THREE.PMREMGenerator(this.r), s = new THREE.Scene(); s.background = new THREE.Color('#1c1a1a'); const cx = (x, y, z, a, b, c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * .93, i * .8) })); m.position.set(x, y, z); s.add(m); }; cx(-4, 7, -3, 4, .3, 3, 9); cx(5, 5, 2, .3, 3, 4, 4); cx(0, 6, 6, 5, .3, 1, 3); cx(0, -6, 0, 20, .3, 20, .12); this.env = g.fromScene(s, .03).texture; }
    this.e.environment = P.toon ? null : this.env; 
    const t = new THREE.CanvasTexture(lenzo(MESAS[id])); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = id === 'taberna' ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping;
    this.chan.material = P.modo === 1 ? new THREE.MeshLambertMaterial({ map: t }) : P.toon ? new THREE.MeshLambertMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: P.rugMesa, metalness: 0 });
    if (P.modo === 4) this.chan.material.onBeforeCompile = h => { h.uniforms.tR = this.tR; h.fragmentShader = 'uniform float tR;\n' + GORDO(h.fragmentShader.replace('#include <map_fragment>', REMUIÑO)); };
    this.e.traverse(o => { if (o.material && 'envMapIntensity' in o.material) o.material.envMapIntensity = P.env; }); this.chan.material.envMapIntensity = (P.env || 1) * .4;
    this.fioM = { n: P.fio && new THREE.MeshBasicMaterial({ color: P.fio, side: THREE.BackSide }), a: new THREE.MeshBasicMaterial({ color: P.aceso, side: THREE.BackSide }) };
    this.pintaCubilete(this.cub); this.cubs.forEach(c => { this.pintaCubilete(c.cub); c.ds.forEach(d => this.viste(d)); }); this.dados.forEach(d => this.viste(d)); this.axusta();
  }
  caras(tipo) { // seis materiais, un por valor
    return this.fc[tipo] = this.fc[tipo] || [0, 1, 2, 3, 4, 5, 6].map(v => {
      if (!v) return null; const P = this.P, tx = (rel) => { const t = new THREE.CanvasTexture(lenzo((g, w) => pintaCara(g, w, v, tipo, P, this.id, rel), 256)); t.anisotropy = 4; if (!rel) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const m = this.material('#fff', { map: tx(false), bump: P.toon ? null : tx(true), brillo: /^(cor|mar|pok|sol|w|al|lcr|z|y)/.test(tipo) ? undefined : P.brillo }); if (/^z[23]/.test(tipo) && m.roughness !== undefined) { m.roughness = .8; if (m.clearcoat) m.clearcoat = .1; m.mate = 1; } if (P.metalPunto && !/^(poker|sol|w|al|lcr|z|y)/.test(tipo)) { const c = lenzo((g, w) => { pintaCara(g, w, v, tipo, { mask: 1, dado: '#000', punto: /^(cor|mar)/.test(tipo) ? '#000' : '#fff', as: '#fff' }, this.id === 'deco' ? 'deco' : '', false); }, 256); m.metalnessMap = new THREE.CanvasTexture(c); m.metalness = .55; m.envMapIntensity = P.env; } if (P.env) m.envMapIntensity = P.env; return m;
    });
  }
  carasPoli(d) { // un material por cara; gárdanse por etiqueta
    const p = d.pl, C = this.fc; return p.caras.map((c, i) => { const e = p.n === 4 ? d.et : d.et[i], k = d.tipo + '|' + (p.n === 4 ? i + ':' + c.ix.map(q => d.et[q]) : p.n === 10 || p.n === 6 ? e : e); if (C[k]) return C[k]; const t = new THREE.CanvasTexture(lenzo((g, w) => pintaPoli(g, w, c, d.tipo, e, this.P, this.id), 192)); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; const m = C[k] = this.material('#fff', { map: t }); if (this.P.env) m.envMapIntensity = this.P.env; if (this.P.modo === 1) { m.emissive.setScalar(.13); m.emissiveMap = t; } return m; });
  }
  novoDado(tipo) { const pl = poli(tipo); if (pl) { const g = new THREE.Group(), m = new THREE.Mesh(pl.geo), f = new THREE.Mesh(pl.geo); m.castShadow = m.receiveShadow = true; g.add(m, f); const L = Array.from({ length: pl.n }, (_, i) => i + 1), d = { g, m, f, tipo, pl, mh: pl.r, et: L, v: 1, p: V(0, pl.r, 0), q: new THREE.Quaternion(), rp: V(0, pl.r, 0), rq: new THREE.Quaternion(), esc: 1, escO: 1, on: false }; this.viste(d); return d; } const g = new THREE.Group(), m = new THREE.Mesh(this.geo); m.castShadow = m.receiveShadow = true; const f = new THREE.Mesh(this.geoFio); g.add(m, f); const d = { g, m, f, tipo, mh: MEDIO, et: XIROS[0], v: 1, p: V(0, MEDIO, 0), q: new THREE.Quaternion(), rp: V(0, MEDIO, 0), rq: new THREE.Quaternion(), esc: 1, escO: 1, on: false }; this.viste(d); return d; }
  endereita(d) { return d.pl ? recta(d.pl, d.rq) : endereita(d.rq); }
  viste(d) { if (d.pl) { d.m.material = this.carasPoli(d); return this.fio(d); } const c = this.caras(d.tipo); d.m.material = d.et.map(v => c[v]); this.fio(d); }
  fio(d) { const P = this.P, a = d.on, mt = a ? this.fioM.a : this.fioM.n; d.f.visible = !!mt; if (mt) { d.f.material = mt; d.f.scale.setScalar(1 + 2 * (a ? Math.max(.075, (P.gFio || 0) + .03) : P.gFio)); } }
  pon(d, v, q) { // reetiqueta o dado para que coa orientación q quede v arriba
    if (d.pl) { const { k } = cume(d.pl, q), L = Array.from({ length: d.pl.n }, (_, i) => i + 1).filter(x => x !== v); for (let i = L.length; i > 1;) { const j = Math.floor(Math.random() * i--); [L[i], L[j]] = [L[j], L[i]]; } L.splice(k, 0, v); d.et = L; d.v = v; return this.viste(d); }
    const { k } = caraArriba(q), op = XIROS.filter(x => x[k] === v); d.et = op[Math.floor(Math.random() * op.length)]; d.v = v; this.viste(d);
  }
  novoCubilete() {
    const g = new THREE.Group(), pf = [[0, 0], [.98, 0], [1.02, .06], [1.07, .3], [1.3, 2.35], [1.35, 2.42], [1.33, 2.5], [1.2, 2.5], [1.16, 2.4], [.95, .3], [0, .28]].map(p => new THREE.Vector2(...p));
    const c = new THREE.Mesh(new THREE.LatheGeometry(pf, 48)), b = new THREE.Mesh(new THREE.LatheGeometry([[1.105, .42], [1.13, .44], [1.17, .8], [1.15, .82]].map(p => new THREE.Vector2(...p)), 48)), b2 = new THREE.Mesh(new THREE.LatheGeometry([[1.285, 2.12], [1.31, 2.14], [1.33, 2.28], [1.3, 2.3]].map(p => new THREE.Vector2(...p)), 48)), f = new THREE.Mesh(new THREE.LatheGeometry([[0, -.05], [1.03, -.05], [1.12, .3], [1.36, 2.35], [1.41, 2.42], [1.38, 2.54]].map(p => new THREE.Vector2(...p)), 48));
    g.add(c, b, b2, f); g.children.forEach((m, i) => { if (i < 3) m.castShadow = m.receiveShadow = true; }); g.corpo = c; g.cintas = [b, b2]; g.fioo = f; return g;
  }
  pintaCubilete(g) {
    const P = this.P, D = { side: THREE.DoubleSide }; if (!P.toon && !this.coiro) { const r = sem(5), t = new THREE.CanvasTexture(lenzo((x, w) => { x.fillStyle = '#999'; x.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.2)'; x.beginPath(); x.ellipse(r() * w, r() * w, 1 + r() * 4, 1 + r() * 2.5, r() * 3, 0, 7); x.fill(); } }, 512)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.5); this.coiro = t; }
    g.corpo.material = this.material(P.cub, { ...D, rug: .55, clear: .12 }); if (!P.toon) { g.corpo.material.bumpMap = this.coiro; g.corpo.material.bumpScale = .7; }
    g.cintas.forEach(b => b.material = this.material(P.cinta, { ...D, metal: 1, rug: .28, clear: 0 })); g.fioo.visible = !!P.fio && !!P.toon; if (g.fioo.visible) g.fioo.material = this.fioM.n; if (P.modo === 4) { gordo(g.corpo.material); g.cintas.forEach(b => gordo(b.material)); g.fioo.material = gordo(new THREE.MeshBasicMaterial({ color: P.fio, side: THREE.BackSide })); }
  }
  /* --- estado dos dados --- */
  estado(ds, tipo) { // ds: [{v,g}] ; v=0 → invisible
    const tp = d => d.tipo || tipo;
    if (ds.length && ds[0].id !== undefined || this.porId && !ds.length && tipo === this.tipo) {
      const v = this.dados; this.dados = ds.map(x => { let d = v.find(d => d.id === x.id); if (!d) { d = this.novoDado(tipo); d.id = x.id; d.esc = d.escO = 0; this.e.add(d.g); } return d; }); v.forEach(d => { if (!this.dados.includes(d)) this.e.remove(d.g); }); this.tipo = tipo; this.porId = true;
    } else if (!this.porId && ds.length === this.dados.length && ds.some((x, i) => tp(x) !== this.dados[i].tipo) && ds.some((x, i) => tp(x) === this.dados[i].tipo)) { // cambia só os dados que son doutro tipo
      this.tipo = tipo; ds.forEach((x, i) => { const o = this.dados[i]; if (tp(x) === o.tipo) return; this.e.remove(o.g); const d = this.dados[i] = this.novoDado(tp(x)); d.esc = d.escO = 0; this.e.add(d.g); });
    } else if (this.porId || ds.length !== this.dados.length || ds.some((x, i) => tp(x) !== this.dados[i].tipo)) { this.porId = false; this.dados.forEach(d => this.e.remove(d.g)); this.tipo = tipo; this.dados = ds.map(x => { const d = this.novoDado(tp(x)); d.esc = d.escO = 0; this.e.add(d.g); return d; }); }
    const gard = ds.map((d, i) => d.g === 1 && d.v ? i : -1).filter(i => i >= 0); gard.sort((a, b) => (this.dados[a].orde || 1e9) - (this.dados[b].orde || 1e9));
    ds.forEach((x, i) => {
      const d = this.dados[i]; d.fx = !!x.fx; if (d.voa) return; if (!x.v) { d.escO = 0; return; } d.escO = 1; if (this.ordena && !x.fx && d.sitio && x.g !== 1) d.auto = true; // zona baixa: ao parar, os dados póñense en fila
      if (d.v !== x.v || !d.vista) { this.pon(d, x.v, d.rq); d.vista = 1; if (!d.sitio) { d.sitio = 1; d.auto = true; d.novo = 1; } }
      if (x.fx) { d.rp.set(x.fx[0], d.mh, x.fx[1]); d.rq.copy(this.endereita(d)); if (d.novo) { d.novo = 0; d.p.copy(d.rp); d.q.copy(d.rq); } } else if (d.auto && (x.g !== 1 || d.novo)) { { const n = ds.length, pf = n > 8 ? 5 : n > 6 ? 4 : n, fl = Math.floor(i / pf), nf = Math.min(pf, n - fl * pf); d.rp.set((i % pf - (nf - 1) / 2) * 1.3 * (n > 5 ? .92 : 1), d.mh, n > 8 ? -2.2 + fl * 1.4 : n > 6 ? -1.3 + fl * 1.5 : -.4); d.rq.copy(this.endereita(d)); if (d.novo) { d.novo = 0; d.p.copy(d.rp); d.q.copy(d.rq); } } }
      const on = x.g === 2; if (on !== d.on) { d.on = on; this.fio(d); }
      if (x.g === 1) { if (!d.orde) d.orde = this.cont = (this.cont || 0) + 1; const k = gard.indexOf(i); const eb = Math.min(1, 6.1 / gard.length); d.escO = eb; d.op = V((k - (gard.length - 1) / 2) * 1.21 * eb, d.mh * eb, !this.ordena ? BANDEXA : ds.length > 8 ? 2.1 : ds.length > 6 ? 1.75 : 1.1); d.oq = this.endereita(d); }
      else { d.orde = 0; d.op = d.rp.clone(); if (on) d.op.y += .32; d.oq = on ? this.endereita(d) : d.rq; }
    }); this.repouso = 0;
  }
  baleira() { this.cubEst = 'lanza'; this.cubT = 0; this.enerxia = 0; }
  marcha() { this.cubEst = 'vaise'; this.enerxia = 0; }
  recolle() { this.dados.forEach(d => { d.escO = 0; }); }
  collendo(idx) { idx.forEach(i => { const d = this.dados[i]; if (d) d.escO = 0; }); this.repouso = 0; } // os dados soltos entran no cubilete
  axitar(e) { this.enerxia = e; if (this.cubEst !== 'axita') { this.cubEst = 'axita'; this.cub.visible = true; if (this.cubY0 === undefined || !this.cubDentro) { this.cub.position.set(0, .6, 7); this.cub.rotation.set(-.2, 0, 0); } this.cubDentro = true; } this.repouso = 0; }
  repousa(si) { if (this.cubEst === 'axita' || this.cubEst === 'lanza') { if (si) return; } if (si) { this.cubEst = 'mesa'; this.cub.visible = true; this.cubDentro = true; } else if (this.cubEst === 'mesa' || this.cubEst === 'axita') { this.cubEst = 'vaise'; } this.repouso = 0; }
  lanzar(vs, idx, forza) { // → Promise ao parar
    this.enerxia = 0; this.cubEst = 'lanza'; this.cubT = 0; this.cub.visible = true; if (!this.cubDentro) { this.cub.position.set(0, 1.6, 4.4); this.cub.rotation.set(-.4, 0, 0); }
    this.dados.forEach((d, i) => { if (d.fx && !idx.includes(i)) d.escO = 0; else if (d.orde && d.op && !idx.includes(i)) d.op.z = BANDEXA; }); // os demais apártanse mentres rodan estes
    const { fr, golpes, dur } = simula(idx.length, forza, [], idx.map(i => this.dados[i].tipo)), fin = fr[fr.length - 1]; idx.forEach((i, k) => { const d = this.dados[i], f = fin[k]; d.voa = true; d.auto = false; d.vista = 1; d.sitio = 1; d.on = false; d.orde = 0; d.rp.set(f[0], d.mh, f[2]); d.rq.set(f[3], f[4], f[5], f[6]); d.escO = 0; this.pon(d, vs[k], d.rq); });
    return new Promise(res => { this.anim = { idx, fr, golpes, dur, t: -.17, g: 0, res }; });
  }
  // Arena: lanza k dados novos contra os que xa hai; devolve as caras de todos e deixa a animación lista
  arena(k, forza, id0) {
    this.enerxia = 0; this.cubEst = 'lanza'; this.cubT = 0; this.cub.visible = true; if (!this.cubDentro) { this.cub.position.set(0, 1.6, 4.4); this.cub.rotation.set(-.4, 0, 0); }
    const v = this.dados.slice(), n0 = v.length; for (let i = 0; i < k; i++) { const d = this.novoDado('x'); d.id = id0 + i; d.et = XIROS[Math.floor(Math.random() * 24)]; this.viste(d); d.esc = d.escO = 0; this.e.add(d.g); this.dados.push(d); }
    const { fr, golpes, dur } = simula(k, .35 + forza, v), fin = fr[fr.length - 1], idx = this.dados.map((_, i) => i), r = [];
    this.dados.forEach((d, i) => { const f = fin[i], q = new THREE.Quaternion(f[3], f[4], f[5], f[6]); d.voa = true; d.auto = false; d.xa = i < n0; d.vista = 1; d.sitio = 1; d.rp.set(f[0], MEDIO, f[2]); d.rq.copy(q); d.v = d.et[caraArriba(q).k]; r.push(d.v); });
    this.porId = true; const pr = new Promise(res => { this.anim = { idx, fr, golpes, dur, t: -.17, g: 0, res }; }); return { v: r, pr };
  }
  // cubiletes boca abaixo: L=[{n, vals|null, marca:[bool]}]
  tapados(L, tipo) {
    if (!L) { this.cubs.forEach(c => { this.e.remove(c.cub); c.ds.forEach(d => this.e.remove(d.g)); }); this.cubs = []; this.sig = ''; return; }
    const sig = L.map(x => x.id + ':' + x.n + ':' + (x.si === false ? 0 : 1)).join(); if (sig !== this.sig) {
      const vellos = this.cubs; this.cubs = []; const n = L.length, fi = n <= 3 ? 1 : 2, pf = Math.ceil(n / fi), um = n === 1, es = um ? 1 : n <= 3 ? .62 : .56;
      L.forEach((x, i) => { const v = vellos.find(c => c.id === x.id); const f = Math.floor(i / pf), en = f === fi - 1 ? n - pf * f : pf, X = um ? 0 : (i % pf - (en - 1) / 2) * (pf > 2 || fi === 1 && n === 3 ? 2.45 : 3), Z = um ? -.4 : fi === 1 ? -.2 : f ? 1.9 : -1.9; if (x.si === false) return; if (v && v.n === x.n) { vellos.splice(vellos.indexOf(v), 1); v.P.set(X, 0, Z); this.cubs.push(v); return; } const cub = this.novoCubilete(); this.pintaCubilete(cub); this.e.add(cub); const c = { id: x.id, cub, ds: [], n: x.n, P: V(X, 0, Z), y: 3.5 + i * .5, vy: 0, es, er: um ? 1 : 1, ab: false }; cub.position.set(X, c.y, Z); this.cubs.push(c); });
      vellos.forEach(c => { this.e.remove(c.cub); c.ds.forEach(d => this.e.remove(d.g)); }); this.sig = sig;
    }
    L.forEach(x => { const c = this.cubs.find(c => c.id === x.id); if (!c) return; if (x.vals && !c.ab) { c.ab = true; const n = x.vals.length, um = L.length === 1, ed = um ? 1 : .6, o = n <= 2 ? [[-.62, 0], [.62, 0]] : n === 3 ? [[-.62, .45], [.62, .45], [0, -.55]] : n === 4 ? [[-.64, -.74], [.64, -.74], [-.64, .72], [.64, .72]] : [[-1.22, -.74], [0, -.74], [1.22, -.74], [-.64, .72], [.64, .72]]; x.vals.forEach((v, k) => { const d = this.novoDado(tipo); d.esc = d.escO = ed; const q = endereita(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0)); d.p.set(c.P.x + (n === 1 ? 0 : o[k][0]) * ed, MEDIO * ed, c.P.z + (n === 1 ? 0 : o[k][1]) * ed * 1.02); d.q.copy(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (Math.random() - .5) * .3).multiply(q)); d.op = d.p.clone(); d.oq = d.q.clone(); this.pon(d, v, d.q); this.e.add(d.g); c.ds.push(d); }); }
      if (c.ab && x.marca) c.ds.forEach((d, k) => { if (d.on !== !!x.marca[k]) { d.on = !!x.marca[k]; this.fio(d); } }); }); this.repouso = 0;
  }
  pantalla(p) { const q = p.clone().project(this.cam); return [(q.x + 1) / 2 * this.canvas.clientWidth, (1 - q.y) / 2 * this.canvas.clientHeight]; }
  etiquetas() { return this.cubs.map(c => [c.id, ...this.pantalla(V(c.P.x, 0, c.P.z + (c.es === 1 ? 1.5 : 1.02)))]); }
  toca(x, y) { const r = this.canvas.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam); let m = -1, md = 1e9; this.dados.forEach((d, i) => { if (d.voa || !d.escO) return; const s = new THREE.Sphere(d.p, LADO * .78), h = rc.ray.intersectSphere(s, V(0, 0, 0)); if (h) { const D = rc.ray.distanceToPoint(d.p); if (D < md) { md = D; m = i; } } }); return m; }
  /* --- bucle --- */
  paso(dt) {
    this.t += dt; if (!this.quieto.matches) this.tR.value += dt; const k = 1 - Math.exp(-11 * dt), A = this.anim; let mov = 0;
    if (A) {
      A.t += dt * 1.06; mov = 1; while (A.g < A.golpes.length && A.golpes[A.g][0] <= A.t) { const [, f, dd] = A.golpes[A.g++]; this.sons.golpe && this.sons.golpe(f, dd); }
      const x = Math.max(0, Math.min(A.fr.length - 1.001, A.t * 100)), i = Math.floor(x), f = x - i, a = A.fr[i], b = A.fr[i + 1] || a, qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
      if (A.t >= 0) A.idx.forEach((q, n) => { const d = this.dados[q]; if (!d) return; d.p.set(a[n][0] + (b[n][0] - a[n][0]) * f, a[n][1] + (b[n][1] - a[n][1]) * f, a[n][2] + (b[n][2] - a[n][2]) * f); d.q.copy(qa.set(...a[n].slice(3)).slerp(qb.set(...b[n].slice(3)), f)); d.esc = d.escO = 1; });
      if (A.t >= A.dur) { this.anim = null; A.idx.forEach(q => { const d = this.dados[q]; if (d) { d.voa = d.xa = false; d.op = d.rp.clone(); d.oq = d.rq; } }); A.res(); }
    }
    const pon = d => { if (!d.voa) { if (d.op) { if (d.p.distanceToSquared(d.op) > 1e-5) mov = 1; const alto = Math.hypot(d.p.x - d.op.x, d.p.z - d.op.z); d.p.lerp(d.op, k); d.salto = Math.min(.9, alto * .28); d.q.slerp(d.oq, k); } if (Math.abs(d.esc - d.escO) > .004) mov = 1; d.esc += (d.escO - d.esc) * Math.min(1, k * 1.6); } else d.salto = 0; d.g.visible = d.esc > .03 && !(d.voa && !d.xa && this.anim && this.anim.t < 0); d.g.position.copy(d.p); d.g.position.y += d.salto || 0; d.g.quaternion.copy(d.q); d.g.scale.setScalar(Math.max(.001, d.esc)); };
    this.dados.forEach(pon); this.cubs.forEach(c => { c.ds.forEach(pon); const al = c.ab ? 6 : 0; if (c.ab) { c.y += (al - c.y) * (1 - Math.exp(-4 * dt)); if (c.y < 5.9) mov = 1; } else if (c.y > 0 || c.vy) { c.vy -= 42 * dt; c.y += c.vy * dt; mov = 1; if (c.y <= 0) { c.y = 0; if (c.vy < -3) this.sons.pousa && this.sons.pousa(); c.vy = c.vy < -3 ? -c.vy * .16 : 0; } } c.cub.position.set(c.P.x, (c.y + 2.5) * c.es + (c.ab ? c.y * .2 : 0), c.P.z - (c.ab ? c.y * .9 : 0)); c.cub.rotation.x = Math.PI + (c.ab ? c.y * .1 : 0); c.cub.scale.setScalar(c.es * (c.ab ? Math.max(.001, 1 - c.y / 5.7) : 1)); c.cub.visible = c.y < 5.6; });
    const cb = this.cub, T = this.t; if (cb.visible) {
      mov = 1; let p = V(0, 0, -.4), r = [0, 0, 0]; if (this.cubEst === 'axita') { const e = this.enerxia; p = V(Math.sin(T * 27) * .55 * e, 1.1 + Math.sin(T * 33 + 1) * .5 * e + .25 * e, 1.1 + Math.cos(T * 23) * .4 * e); r = [-.22 + Math.sin(T * 31) * .2 * e, 0, Math.sin(T * 25 + .6) * .34 * e]; }
      else if (this.cubEst === 'lanza') { this.cubT += dt; const u = this.cubT; if (u < .3) { p = V(0, 2.5, 3); r = [-1.95, 0, 0]; } else { p = V(0, 3.5, 10); r = [-1.2, 0, 0]; if (u > .75) { cb.visible = false; this.cubEst = 'fora'; this.cubDentro = false; } } }
      else if (this.cubEst === 'vaise') { p = V(0, 1, 10); if (cb.position.z > 8.5) { cb.visible = false; this.cubEst = 'fora'; this.cubDentro = false; } } else if (this.cubEst === 'mesa') mov = cb.position.distanceTo(p) > .01 ? 1 : 0;
      const kk = 1 - Math.exp(-(this.cubEst === 'axita' ? 26 : 15) * dt); cb.position.lerp(p, kk); cb.rotation.x += (r[0] - cb.rotation.x) * kk; cb.rotation.z += (r[2] - cb.rotation.z) * kk;
    }
    if (this.vista) { this.enfoca(); const f = 1 - Math.exp(-7 * dt); let q = 0; this.vista.forEach((v, i) => { const e = this.meta[i] - v; q = Math.max(q, Math.abs(e)); this.vista[i] += e * f; }); if (q > .01) mov = 1; }
    if (this.id === 'taberna') this.sol.intensity = this.P.sol * (1 + .05 * Math.sin(T * 7.3) + .035 * Math.sin(T * 13.1 + 2)); this.repouso = mov ? 0 : this.repouso + 1;
  }
  pinta() { this.r.setRenderTarget(this.rt); this.r.render(this.e, this.cam); if (this.P.modo === 4) { this.r.shadowMap.autoUpdate = false; this.r.setRenderTarget(this.rt2); this.r.render(this.e, this.cam); this.r.shadowMap.autoUpdate = true; this.pos.uniforms.t2.value = this.rt2.texture; } this.r.setRenderTarget(null); this.pos.uniforms.t.value = this.rt.texture; this.r.render(this.eP, this.cP); }
}
