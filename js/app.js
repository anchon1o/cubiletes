import { XOGOS, xogo, activos, limpa, valeAposta, ESCALA, PREMIOS, ALTO, numFila, chourizos, nChoque, valColuna, QW, casaQ, simbC, PROBAS, MINO, caraMino, VEX, ptsEx, OURO, DEUSES } from './xogos.js';
import { Mesa3D, PELES, CORZ } from './dados3d.js';
import { t, lingua, LINGUAS, ficha } from './textos.js';
import { ICONA, UI, BANDEIRAS, dadiño, MAR, CHOUR, BICHO, CTHU, SILU, PERI, PROBA, FIGU, DCOR } from './iconas.js';
import * as son from './sons.js';
import { pixeliza } from './pixel.js';
import { canle, codigoNovo, qr, enVista } from './rede.js';

const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const garda = { le: (k, d) => { try { const v = localStorage.getItem('cub-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, pon: (k, v) => { try { localStorage.setItem('cub-' + k, JSON.stringify(v)); } catch (e) {} } };
const espera = ms => new Promise(r => setTimeout(r, ms));
const PCOR = ['#e0413f', '#2f86d6', '#e8b21e', '#3fa65a', '#a35bd0', '#ee7f2d', '#22b3b0', '#d86aa0'];
const BOTS = ['Moncha', 'Suso', 'Carme', 'Brais', 'Uxía', 'Farruco', 'Sabela', 'Antón', 'Iria', 'Roi'];

const lz = document.createElement('canvas'); lz.id = 'lenzo'; $('#heroi').prepend(lz);
const pelDe = id => PELES[id] ? id : 'noir';
lingua(LINGUAS.includes(garda.le('lingua', 'gl')) ? garda.le('lingua', 'gl') : 'gl'); son.silencio(garda.le('mudo', false));
const M = new Mesa3D(lz, son); window.__M = M;
const HEROI = { x: 3.6, z0: -4, z1: 4.3 };
const CATS = { tentar: ['dezmil', 'cumes', 'churrasco', 'percebes', 'marciano', 'calab', 'porco', 'dropdead', 'barco', 'medianoite', 'tresfora'], anotar: ['iate', 'poker', 'furanchos', 'rfi', 'filas', 'qwinto', 'lock', 'expres', 'decatlon', 'caixa', 'x421'], duelo: ['dudo', 'mia', 'mino', 'buttonmen', 'knuckle', 'orlog', 'choque', 'einst'], azar: ['craps', 'bunco', 'cento', 'escaravello', 'lcr', 'cthulhu', 'perinola', 'chin', 'chohan', 'bau', 'bobing'] };
const SEN_BANDEXA = 'mia mino buttonmen knuckle cumes percebes furanchos rfi filas qwinto lock expres einst craps caixa porco bunco cento escaravello lcr cthulhu perinola chin chohan bau bobing murcia guirg'.split(' '); // nestes non se apartan dados: a cámara pode achegarse
let cat = 'todos', rolo = 0;

/* ================= pantallas ================= */
let P = null, V = null, R = null, ocupado = false, epoca = 0, sel = {}; // P partida (anfitrión) · V vista actual · R rede
function mostra(id) { for (const x of ['inicio', 'prep', 'partida', 'folla2']) $('#' + x).hidden = x !== id; }
function ponPel(id) { document.documentElement.dataset.pel = id; $('meta[name=theme-color]').content = PELES[id].fondo; M.pel(id); garda.pon('pel', id); pintaInicio(); if (V && !$('#partida').hidden) debuxa(); etiquetas(); }
function pintaPeles() { $('#peles').innerHTML = Object.entries(PELES).map(([id, p]) => `<button data-p="${id}" aria-pressed="${id === M.id}" style="background:${id === 'pixel' ? '#2478b8' : p.fondo};color:${{ noir: '#fff', vineta: '#ffc23a', taberna: '#ffb648', casino: '#fbf4dc', deco: '#d9b25f', pixel: '#fff8e6' }[id]};border-color:${{ noir: '#fff' }[id] || 'transparent'}">${t('p_' + id)}</button>`).join(''); }
$('#peles').onclick = e => { const b = e.target.closest('button'); if (b) { son.espertar(); ponPel(b.dataset.p); tiraHeroi(); } };
function pintaInicio() {
  document.documentElement.lang = lingua(); $('#bunir').textContent = t('unirse'); $('#bson').innerHTML = son.silencio() ? UI.mudo : UI.son; $('#bson').setAttribute('aria-label', t('son'));
  const xg = id => xogo(id), nx = g => g.min === g.max ? g.min : g.min + '–' + g.max, C = Object.keys(CATS), pec = id => { const g = xg(id), f = ficha(id); return `<button data-g="${id}"><i>${ICONA[id]}</i><b>${f[0]}</b><em>${UI.persoa}${nx(g)}</em><small>${f[2]}</small></button>`; };
  $('#cats').innerHTML = `<button data-c="dado">${UI.dado}${t('cat_dado')}</button>` + ['todos', ...C].map(c => `<button data-c="${c}" aria-pressed="${c === cat}">${t('cat_' + c)}</button>`).join('');
  $('#xogos').innerHTML = C.filter(c => cat === 'todos' || cat === c).map(c => `${cat === 'todos' ? `<h2>${t('cat_' + c)}</h2>` : ''}<div class="reixa">${CATS[c].map(pec).join('')}</div>`).join(''); pintaPeles();
  $('#ban').innerHTML = `<button aria-label="${t('lingua')}">${BANDEIRAS[lingua()]}</button><div hidden>${LINGUAS.filter(l => l !== lingua()).map(l => `<button data-l="${l}" aria-label="${l}">${BANDEIRAS[l]}</button>`).join('')}</div>`; axustaLetra(); pixeliza($('#xogos'));
}
function axustaLetra() { document.querySelectorAll('#xogos b').forEach(b => { b.style.fontSize = ''; for (let f = parseFloat(getComputedStyle(b).fontSize); f > 11 && b.scrollWidth > b.clientWidth + 1; f -= .5) b.style.fontSize = f + 'px'; }); }
$('#ban').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) { lingua(b.dataset.l); garda.pon('lingua', b.dataset.l); pintaInicio(); } else { const d = $('#ban div'); d.hidden = !d.hidden; } };
const mudar = () => { son.espertar(); son.silencio(!son.silencio()); garda.pon('mudo', son.silencio()); $('#bson').innerHTML = son.silencio() ? UI.mudo : UI.son; const b = $('#pson'); if (b) b.innerHTML = $('#bson').innerHTML; };
$('#bson').onclick = mudar;
const abre = id => { son.espertar(); rolo = $('#inicio').scrollTop; const v = garda.le('var-' + id, id); prepara((xogo(id).vars || []).includes(v) ? v : id); };
$('#xogos').onclick = e => { const b = e.target.closest('button'); if (b) abre(b.dataset.g); };
$('#cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; son.espertar(); son.tic(); if (b.dataset.c === 'dado') { const L = cat === 'todos' ? XOGOS.map(g => g.id) : CATS[cat]; return abre(L[Math.floor(Math.random() * L.length)]); } cat = b.dataset.c; const x = $('#cats').scrollLeft; pintaInicio(); $('#cats').scrollLeft = x; const I = $('#inicio'), y = $('#cats').offsetTop; if (I.scrollTop > y) I.scrollTop = y; };
$('#bunir').onclick = () => unirse('');
async function tiraHeroi() { if (!V && !M.anim && !$('#inicio').hidden) { M.estado(Array(4).fill({ v: 0, g: 0 }), 'num'); const v = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6)); await M.lanzar(v, [0, 1, 2, 3], .5); if (!V) M.estado(v.map(v => ({ v, g: 0 })), 'num'); } }
$('#heroi').addEventListener('pointerdown', e => { if (!e.target.closest('button')) { son.espertar(); tiraHeroi(); } });
function aInicio() { epoca++; P = V = null; ocupado = false; if (R) { R.c && R.c.pecha(); clearInterval(R.iv); R = null; } if (location.hash) history.replaceState(null, '', location.pathname + location.search); axt = null; M.tapados(null); M.repousa(false); M.cadro = HEROI; mostra('inicio'); $('#heroi').prepend(lz); M.marxe = 0; M.achega = M.ordena = false; pintaInicio(); $('#inicio').scrollTop = rolo; M.axusta(); tiraHeroi(); }

/* ----- preparar ----- */
let prep = null;
function prepara(id, mesmos) { const g = xogo(id), v = garda.le('prep-' + id, null); prep = { g, tab: garda.le('vin-' + id, 0) ? 'part' : 'como', as: mesmos || (v && v.as) || [{ nome: garda.le('nome', '') || t('xogador_n', { n: 1 }), tipo: 'local' }, { nome: BOTS[0], tipo: 'bot' }], ops: Object.assign({}, v && v.ops) }; for (const o in g.ops) if (!g.ops[o].includes(prep.ops[o])) prep.ops[o] = g.ops[o][0]; prep.as.splice(g.max); while (prep.as.length < g.min) prep.as.push({ nome: novoNome('bot'), tipo: 'bot' }); garda.pon('vin-' + id, 1); mostra('prep'); pintaPrep(); }
function novoNome(tipo) { const u = prep.as.map(a => a.nome); if (tipo === 'bot') return BOTS.find(b => !u.includes(b)); let n = 2; while (u.includes(t('xogador_n', { n }))) n++; return t('xogador_n', { n }); }
function pintaPrep() {
  const { g, as, ops } = prep, f = ficha(g.id); if (ops.tope === 0 && as.length > 1) ops.tope = 20;
  $('#prep').innerHTML = `<div class="cab"><button class="ib" data-a="volver" aria-label="${t('volver')}">${UI.atras}</button><h2>${f[0]}</h2></div>
  <div class="cx"><i>${ICONA[g.id]}</i><div><p class="orixe">${f[1]} · ${t('n_xog', { a: g.min, b: g.max }).replace(/^(\d+)–\1 /, '$1 ')}</p><p>${f[2]}</p></div></div>
  ${g.vars ? `<div class="seg var">${g.vars.map(v => `<button data-a="var" data-v="${v}" aria-pressed="${v === g.id}">${ficha(v)[0]}</button>`).join('')}</div>` : ''}<div class="lap">${['como', 'part'].map(x => `<button data-a="tab" data-v="${x}" aria-pressed="${prep.tab === x}">${t('tab_' + x)}</button>`).join('')}</div>${prep.tab === 'como' ? regras(g) : ''}<div class="part" ${prep.tab === 'como' ? 'hidden' : ''}><h3>${t('xogadores')}</h3><div class="asn">${as.map((a, i) => `<div><button class="ib" data-a="tipo" data-i="${i}" aria-label="${t(a.tipo === 'bot' ? 'maquina' : 'persoa')}">${a.tipo === 'bot' ? UI.bot : UI.persoa}</button><input id="n${i}" data-i="${i}" maxlength="12" value="${esc(a.nome)}" aria-label="${t('nome')}">${as.length > 1 ? `<button class="ib" data-a="quita" data-i="${i}" aria-label="${t('quitar')}">${UI.x}</button>` : ''}</div>`).join('')}</div>
  <div class="fila"><button class="bt" data-a="mais" data-t="local" ${as.length >= g.max ? 'disabled' : ''}>${t('mais_persoa')}</button><button class="bt" data-a="mais" data-t="bot" ${as.length >= g.max ? 'disabled' : ''}>${t('mais_maquina')}</button></div>
  ${Object.entries(g.ops).map(([o, l]) => `<div class="seg"><span>${t('op_' + o)}</span>${l.slice().sort((a, b) => a - b).filter(v => o !== 'tope' || v || as.length === 1).map(v => `<button data-a="op" data-o="${o}" data-v="${v}" aria-pressed="${ops[o] === v}">${o === 'sol' ? t(v ? 'op_con' : 'op_sen') : o === 'deuses' ? t(v ? 'op_elix' : 'op_bas') : o === 'tope' && !v ? '∞' : ['rep', 'herois', 'reusa', 'extra'].includes(o) ? t(v ? 'op_si' : 'op_non') : o === 'dad' ? t(v ? 'op_orix' : 'op_norm') : v}</button>`).join('')}</div>`).join('')}
  </div><div class="oco"></div><div class="fila pe"><button class="bt" data-a="mesa">${UI.mobil}${t('mesa')}</button><button class="bt pri" data-a="xogar" ${as.length < g.min ? 'disabled' : ''}>${t('xogar')}</button></div>`; pixeliza($('#prep'));
}
const ordeN = () => `<div class="orde">${['A', 'K', 'Q', 'J', 8, 7].map(x => `<i class="o${x}">${+x ? '<svg viewBox="0 0 30 30" data-px="1">' + (x === 7 ? [[7, 7], [23, 7], [7, 15], [15, 15], [23, 15], [7, 23], [23, 23]] : [[7, 7], [15, 7], [23, 7], [7, 15], [23, 15], [7, 23], [15, 23], [23, 23]]).map(([a, b]) => `<rect x="${a - 2.8}" y="${b - 2.8}" width="5.6" height="5.6" rx="2.8"/>`).join('') + '</svg>' : x}</i>`).join('<b>›</b>')}</div>`;
const regras = g => `<ol class="norm">${ficha(g.id)[3].map(x => `<li>${x}</li>`).join('')}</ol>${g.id === 'poker' ? `<p class="ordt">${t('orde_t')}</p>${ordeN()}` : ''}`;
$('#prep').oninput = e => { if (e.target.dataset.i) prep.as[e.target.dataset.i].nome = e.target.value; };
$('#prep').onclick = e => {
  const b = e.target.closest('[data-a]'); if (!b || !prep) return; const a = b.dataset.a, i = +b.dataset.i; son.espertar(); son.tic();
  if (a === 'volver') return aInicio(); if (a === 'tab') { prep.tab = b.dataset.v; pintaPrep(); $('#prep').scrollTop = 0; return; }
  if (a === 'var') { garda.pon('var-' + prep.g.vars[0], b.dataset.v); return prepara(b.dataset.v, prep.as); }
  if (a === 'tipo') { const x = prep.as[i], era = x.nome; x.tipo = x.tipo === 'bot' ? 'local' : 'bot'; if (BOTS.includes(era) || x.tipo === 'bot') { x.nome = ''; x.nome = novoNome(x.tipo); } }
  if (a === 'quita') prep.as.splice(i, 1); if (a === 'mais') prep.as.push({ nome: novoNome(b.dataset.t), tipo: b.dataset.t }); if (a === 'op') prep.ops[b.dataset.o] = +b.dataset.v;
  if (a === 'xogar' || a === 'mesa') { prep.as.forEach((x, k) => x.nome = x.nome.trim() || t('xogador_n', { n: k + 1 })); garda.pon('prep-' + prep.g.id, { as: prep.as, ops: prep.ops }); const y = prep.as.find(x => x.tipo === 'local'); if (y && y.nome !== t('xogador_n', { n: 1 })) garda.pon('nome', y.nome); pideMovemento(); return a === 'xogar' ? comeza(prep.g, prep.as.map(x => ({ ...x })), prep.ops) : abreMesa(); }
  pintaPrep();
};
function normas(g, volve) { const f = ficha(g.id); $('#folla2').innerHTML = `<div class="cab"><button class="ib" data-a="volver" aria-label="${t('volver')}">${UI.atras}</button><h2>${f[0]}</h2></div><p class="orixe" style="margin-bottom:14px">${f[1]}</p>${regras(g)}`; $('#folla2').onclick = e => { if (e.target.closest('[data-a]')) { mostra(volve); M.axusta(); } }; mostra('folla2'); $('#folla2').scrollTop = 0; pixeliza($('#folla2')); }

/* ================= partida (anfitrión) ================= */
function aPartida() { mostra('partida'); $('#zona').prepend(lz); M.cadro = null; M.estado([], 'num'); M.tapados(null); M.repousa(false); M.anim = null; $('#panel').inert = false; axt = null; $('#final').hidden = true; sel = {}; M.axusta(); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {} }
function comeza(g, as, ops) { epoca++; ocupado = false; P = { g, as, ops, s: g.novo(as.length, ops), visto: -1, v: 0 }; aPartida(); refresca(); }
const humanos = () => P.as.filter(a => a.tipo === 'local').length;
function refresca() {
  const { g, s, as } = P, ac = activos(g, s), j = ac.find(q => as[q].tipo === 'local'), n = j !== undefined ? j : ac[0];
  P.v++; let c = n !== undefined ? g.ctl(s, n) : [];
  V = { g, s, nomes: as.map(a => a.nome), j: n, ctl: c, ro: j === undefined, mesa: true };
  if (j !== undefined && humanos() > 1 && c.some(x => x.t === 'privado' || x.t === 'man') && P.visto !== s.tir.n + '-' + j) V.pasar = true;
  debuxa(); transmite(); clearTimeout(P.tm); const ep = epoca;
  if (s.fin) return; if (s.fase === 'agarda') { P.tm = setTimeout(() => ep === epoca && aplica('seguir'), s.auto); return; }
  const b = ac.find(q => as[q].tipo === 'bot'); if (b !== undefined) P.tm = setTimeout(() => ep === epoca && xogaBot(b), ac.length > 1 ? 260 : s.fase === 'tirar' && !s.tir ? 900 : 760);
}
async function xogaBot(j) {
  const { g, s } = P, ep = epoca, [a, x] = g.bot(s, j);
  if (a.startsWith('tirar') && !(g.id === 'dudo')) { collendo(); let e = 0; const i = setInterval(() => { e += .04; M.axitar(.75); if (Math.random() < .6) son.axitada(.4); }, 45); await espera(520); clearInterval(i); if (ep !== epoca) return; }
  aplica(a, x, j, .3 + Math.random() * .6);
}
const quenVoa = s => { if (s.voan) return s.voan; const l = s.dados.map((d, i) => i).filter(i => !s.dados[i].g); return s.fase === 'tirar' || !l.length ? s.dados.map((_, i) => i) : l; };
function collendo() { if (V && V.g.fisica) return; if (V && V.s.dados) M.collendo(quenVoa(V.s)); M.tapados(V && V.g.id === 'dudo' ? M.ultL || null : null); }
async function aplica(a, x, j, forza) {
  if (!P || ocupado) return; const { g, s } = P, n0 = s.tir ? s.tir.n : 0, ep = epoca; clearTimeout(P.tm);
  if (j !== undefined && !activos(g, s).includes(j)) return refresca();
  if (g.fisica && a === 'tirar') {
    ocupado = true; $('#panel').inert = true; const q = M.arena(nChoque(s), forza === undefined ? .5 : forza, s.sid); g.facer(s, a, q.v, j); await q.pr; if (ep !== epoca) return; ocupado = false; $('#panel').inert = false; if (s.mal) { s.mal = 0; son.mal(); } else if (s.colle) son.ben(); return refresca();
  }
  g.facer(s, a, x, j); if (a !== 'seguir' && !a.startsWith('tirar')) son.tic();
  if (s.tir && s.tir.n !== n0) {
    if (s.tir.oculta) { M.marcha(); son.axitada(.8); }
    else { ocupado = true; const I = s.tir.idx; M.tapados(null); M.estado(s.dados.map((d, i) => I.includes(i) ? { ...d, v: 0, g: 0 } : { ...d }), g.caras || 'num'); $('#panel').inert = true; await M.lanzar(I.map(i => s.dados[i].v), I, forza === undefined ? .5 : forza); if (ep !== epoca) return; ocupado = false; $('#panel').inert = false; await espera(140); if (ep !== epoca) return; }
  }
  if (s.mal) { s.mal = 0; son.mal(); } else if (s.fin) son.vitoria(); else if (/^m_(suma|zy|zyrouba|premio|caixazero|chucolle|churouba|wgana|cumegana|furfin|bono|mua|baug|ganarolda|media24|cavence|calibre|lkcom|cacofres?|caretira|mnleva|bunco|bugana|rfgana|eigana)$/.test(s.msg.k) && s.fase === 'agarda' && a !== 'seguir') son.ben();
  refresca();
}
function manda(a, x, forza) { // acción de quen está a este lado
  if (!V || V.j === undefined) return; if (V.mando) { R.c.envia({ a: 'acc', id: R.id, acc: a, x, f: forza }); R.v = ''; V.ctl = V.ctl.filter(c => c.t !== 'tirar'); return; } aplica(a, x, V.j, forza);
}

/* ================= debuxo da partida ================= */
const nom = j => V.nomes[j] || '';
function texto(q) { const m = { k: q.k, p: q.p || {} }, p = {}; for (const k in m.p) p[k] = 'jqp'.includes(k) && typeof m.p[k] === 'number' && !(k === 'p' && m.k[0] !== 'm') ? esc(nom(m.p[k])) : m.p[k]; if (typeof p.c === 'string') p.c = t(p.c.match(/^(pk|ch_|bb_)/) ? p.c : 'c_' + p.c, { n: m.p.cn }); if (m.p.f && V.g.id === 'dudo') p.f = dadiño(m.p.f); return por(t(m.k, p)); }
const por = x => x.replace(/×/g, '<span class="por">×</span>');
let ultMsg = '', tRot = 0;
function debuxa() {
  const { g, s, ctl } = V, sm = ficha(g.id)[0];
  $('#cabx').innerHTML = `<button class="ib" data-a="saír" aria-label="${t('volver')}">${UI.atras}</button><h2${sm.replace(/<[^>]*>/g, '').length > 15 ? ' class="lon"' : ''}>${sm}<small>${s.roldas ? s.rolda + '/' + s.roldas : t('rolda_n', { n: s.rolda })}</small></h2><button class="ib" data-a="pel" aria-label="${t('pel')}">${UI.pel}</button><button class="ib" id="pson" data-a="son" aria-label="${t('son')}">${son.silencio() ? UI.mudo : UI.son}</button><button class="ib" data-a="normas" aria-label="${t('normas')}">${UI.axuda}</button>`;
  const act = s.fin ? s.gan : activos(g, s), ap = j => { if (g.id === 'chin' && s.ap) return j === s.banca ? '★' : s.ap[j] || ''; if (g.id === 'chohan') return s.ap[j] ? `${t(s.ap[j] > 0 ? 'par' : 'impar')} ${Math.abs(s.ap[j])}` : ''; if (g.id === 'bau') return s.ap[j].reduce((a, b) => a + b, 0) || ''; if (g.id === 'murcia' || g.id === 'craps') return s.ap[j].reduce((a, b) => a + b, 0) || ''; if (g.id === 'buttonmen') return s.dados.length ? s.cap[j].reduce((a, b) => a + b, 0) || '' : ''; if (g.id === 'cthulhu') return s.vit === j && !s.fin ? '◎' : ''; if (g.id === 'guirg') return j === s.tirador && s.pt ? s.pt : j === s.rival && s.pr ? s.pr : ''; return g.id === 'bobing' && s.zy && s.zy.j === j ? '★' : ''; };
  $('#marc').className = g.id === 'chohan' ? 'longo' : ''; $('#marc').innerHTML = V.nomes.map((n, j) => `<div class="${act.includes(j) || s.fase === 'agarda' && j === s.quenda ? 'on' : ''} ${s.fora && s.fora[j] && g.id !== 'x421' ? 'fora' : ''}">${['cumes', 'furanchos', 'murcia', 'craps', 'bau', 'churrasco', 'buttonmen', 'decatlon', 'cento', 'rfi', 'einst', 'orlog'].includes(g.id) ? `<i class="pto" style="background:${PCOR[j]}"></i>` : ''}<span>${esc(n)}</span>${ap(j) ? `<em>${ap(j)}</em>` : ''}<b>${s.puntos[j]}</b>${g.id === 'churrasco' ? `<i class="vm">${CHOUR()}</i>` : ''}</div>`).join('');
  const m = texto(s.msg); if (m !== ultMsg) { const r = $('#rot'); r.innerHTML = m; r.classList.remove('novo'); void r.offsetWidth; r.classList.add('novo'); ultMsg = m; clearTimeout(tRot); r.classList.remove('marcha'); tRot = setTimeout(() => { if (ancho()) return; r.classList.add('marcha'); if ($('#zona').classList.contains('baixa')) { M.marxe = 2; M.repouso = 0; } }, 2400); }
  // escena
  const tir = ctl.find(c => c.t === 'tirar');
  if (g.id === 'dudo') {
    M.estado([], 'num'); const vivos = s.puntos.map((p, j) => j).filter(j => s.puntos[j] > 0), rev = s.rev && s.maos.every((m, j) => m || !s.puntos[j]);
    const L = vivos.map(j => ({ id: 'd' + s.rolda + '-' + j, j, n: s.puntos[j], si: V.mando ? s.pend && !s.pend.includes(j) || s.fase !== 'cubilete' : !!s.maos[j], vals: rev ? s.maos[j] : null, marca: rev ? s.maos[j].map(v => v === s.ap.f || !s.pal && v === 1) : null })); M.ultL = L; M.tapados(s.fin ? null : L, 'num');
  } else if (g.id === 'mia' || g.id === 'chohan') { M.estado([], 'num'); const ve = s.fase !== 'tirar' && !s.fin && s.tir; M.tapados(ve ? [{ id: 't' + s.tir.n, n: 2, vals: s.tapa ? null : s.dados.map(d => d.v) }] : null, 'num'); }
  else { M.ultL = null; M.tapados(null); M.estado(s.dados, g.caras || 'num'); }
  if (!axt) M.repousa(!!tir && s.fase === 'tirar' && g.id !== 'dudo' && !g.fisica && !(s.tiro > 0));
  if (M.cubEst === 'mesa') M.recolle();
  etiquetas(); pintaPanel(); pintaFinal(); pixeliza($('#partida'));
}
function etiquetas() { if (!V) return; const es = V.g.id === 'dudo' ? M.etiquetas() : []; $('#ets').innerHTML = es.map(([id, x, y]) => { const j = +id.split('-')[1]; return `<span class="et" style="left:${x}px;top:${y}px">${esc(nom(j))} · ${V.s.puntos[j]}</span>`; }).join(''); }
addEventListener('resize', () => setTimeout(() => { if (V && !$('#partida').hidden) pintaTab(); etiquetas(); axustaLetra(); }, 60));
function pintaPanel() { pintaPanel0(); pintaTab(); pixeliza($('#panel')); pixeliza($('#tab')); }
function pintaPanel0() {
  const { g, s, ctl, ro } = V, pa = $('#panel'); let h = '';
  if (s.fin) { pa.innerHTML = ''; pa.hidden = true; setTimeout(() => M.axusta()); return; } pa.hidden = false;
  if (V.pasar) { pa.innerHTML = `<p class="inf">${t('pasa_mobil', { j: esc(nom(V.j)) })}</p><button class="bt pri" data-a="soneu">${t('son_eu', { j: esc(nom(V.j)) })}</button>`; return; }
  const varios = !V.mando && P && humanos() > 1, PUB = ['planilla', 'premios', 'info', 'mar', 'grupos'], publ = ctl.filter(c => PUB.includes(c.t));
  const lista = V.j === undefined ? [] : (ro ? publ : ctl).slice(); if (g.taboa) { const T = g.taboa(s, false, V.mando ? V.j : P && P.as.length === 1 ? 0 : undefined); if (['info', 'mar', 'planilla', 'orde'].includes(T.t) && !lista.some(c => c.t === T.t)) lista.unshift({ ...T, ro: true }); }
  if (ancho()) for (let i = lista.length; i--;) if (lista[i].t === 'planilla') lista.splice(i, 1);
  if (varios && !ro && V.j !== undefined && ctl.some(c => ['cantidade', 'parimpar', 'simbolos', 'postas', 'filas', 'tirar'].includes(c.t)) && activos(g, s).length > 1) h += `<p class="inf">${t(ctl.some(c => c.t === 'tirar') ? 'quenda_de' : 'aposta_de', { j: esc(nom(V.j)) })}</p>`;
  let btns = [];
  for (const c of lista) {
    if (c.t === 'info') h += `<p class="inf">${texto(c)}</p>`;
    if (c.t === 'tirar') btns.push(`<button class="bt pri tir" data-tir="${c.a}" ${c.off ? 'disabled' : ''}>${t(c.k, { n: c.n })}<small>${c.quedan ? t('quedan', { n: c.quedan }) : t('axuda_tirar')}</small></button>`);
    if (c.t === 'btn') btns.push(`<button class="bt ${c.pri || c.mal ? 'pri' : ''}" data-a="${c.a}" ${c.x ? `data-j='${JSON.stringify(c.x)}'` : ''} ${c.off ? 'disabled' : ''}>${t(c.k, c.p)}</button>`);
    if (c.t === 'planilla') { const mx = Math.max(...c.filas.map(f => f.feito === undefined && f.pon || 0)); h += `<div class="plan">${c.filas.map(f => `<button data-a="anotar" data-x="${f.c}" class="${f.feito !== undefined ? 'feito' : f.pon && f.pon === mx ? 'bo' : ''}" ${f.feito !== undefined || f.pon === null || ro ? 'tabindex="-1" style="pointer-events:none"' : ''}>${+f.c ? `<i>${dadiño(+f.c)}</i>` : `<span>${t('c_' + f.c)}</span>`}<b>${f.feito !== undefined ? f.feito : f.pon === null ? '·' : f.pon}</b></button>`).join('')}${c.bono ? `<div class="bono"><span>${t('bono')}</span><b>${c.bono[0]}/63</b></div>` : ''}</div>`; }
    if (c.t === 'grupos') h += c.m ? `<div class="grus m">${c.l.map(q => `<button data-a="grupo" data-n="${q.v}" class="${q.s ? 'sel' : q.x ? 'usado' : q.n ? '' : 'non'}" ${ro || q.x || !q.n || q.v === 1 ? 'tabindex="-1" style="pointer-events:none"' : ''}><i>${dadiño(q.v, 'mart')}</i><b>${q.u ? q.u : ''}${q.n ? por((q.u ? ' +' : '×') + q.n) : q.u ? '' : '·'}</b></button>`).join('')}</div>` : `<div class="grus">${c.l.map(q => `<button data-a="grupo" data-n="${q.v}" class="${q.u ? 'usado' : q.s ? 'sel' : q.n ? '' : 'non'}" ${ro || q.u || !q.n ? 'tabindex="-1" style="pointer-events:none"' : ''}><i>${dadiño(q.v, 'chur')}</i><b>${q.u ? '+' + q.u * Math.min(5, q.v) : q.n ? por('×' + q.n) : '·'}</b></button>`).join('')}</div>`;
    if (c.t === 'opcs' && !ro) h += `<div class="opcs" style="--n:${c.m}">${c.l.map(o => `<button data-a="${c.a}" data-j="${o.x}" class="${c.que}${c.que === 'num' && o.on ? ' sel' : ''}${c.que === 'cor' ? ' q' + o.x + (o.on ? ' sel' : ' non') : ''}" aria-label="${c.que === 'cth' ? t('ct_' + o.x) : o.x}">${c.que === 'nome' ? `${esc(nom(o.x))} <b>${s.puntos[o.x]}</b>` : c.que === 'dn' ? `<svg viewBox="0 0 100 100"><path class="c" d="${SILU(o.x)}"/></svg><b>${o.x}</b>` : c.que === 'num' ? o.l || o.x : c.que === 'eq' ? `<i>${FIGU('p' + o.x)}</i><small>${t('eq_' + o.x)}</small>` : c.que === 'cth' ? `<i>${CTHU(o.x)}</i><small>${t('ct_' + o.x)}</small>` : `<i>${dadiño(5)}</i>`}</button>`).join('')}</div>`;
    if (c.t === 'orde' && s.rolda < 2 && !s.tir) h += ordeN(); // só ata a primeira tirada; despois está na axuda
    if (c.t === 'mar') h += `<div class="mar"><span class="p"><i>${MAR(0)}</i><b>${c.p}</b></span><span class="o">${[0, 1, 2].map(i => `<i class="${i < c.o ? 'si' : ''}">${MAR(2)}</i>`).join('')}</span><span class="bo">${c.b.map((n, i) => `<em style="background:${['#2f8f5b', '#c98a12', '#c9362c'][i]}">${n}</em>`).join('')}</span></div>`;
    if (c.t === 'postas') { const k = 'm' + s.rolda + '-' + V.j; if (sel.k !== k) sel = { k, x: [0, 0, 0] }; sel.max = c.max; const tot = sel.x.reduce((a, b) => a + b, 0); btns.push(`<button class="bt" data-a="borra" ${tot ? '' : 'disabled'}>${t('borrar')}</button><button class="bt pri" data-a="apostas" ${tot ? '' : 'disabled'}>${t('listo')} ${tot}/${c.max}</button>`); }
    if (c.t === 'man' && !ro) h += `<div class="man">${c.l.map(o => `<button data-a="coller" data-j="${o.t}" class="${o.sel ? 'sel' : ''} ${o.off ? 'non' : ''}" ${c.on && !o.off ? '' : 'tabindex="-1" style="pointer-events:none"'} aria-label="${t('c_mn' + o.t)}">${dMino(o.t)}<b>${por('×' + o.n)}</b></button>`).join('')}</div>`;
    if (c.t === 'pecas' && !ro) h += `<div class="pec">${c.l.map((k, i) => `<button data-a="coller" data-j="${i}" class="${c.sel === i ? 'sel' : ''}" ${k === null ? 'disabled' : ''}>${k === null ? '' : dCor(k)}</button>`).join('')}<button data-a="coller" data-j="4" class="cm ${c.sel === 4 ? 'sel' : ''}" ${c.com ? '' : 'disabled'} aria-label="${t('comodin')}">${dCor(16)}<b>${por('×' + c.com)}</b></button></div>`;
    if (c.t === 'deuses' && !ro) h += `<div class="deu">${DEUSES.map((_, d) => `<button data-a="deus" data-j="${d}" class="${c.l.includes(d) ? 'sel' : ''}">${t('c_de' + d)}</button>`).join('')}</div>`;
    if (c.t === 'favores' && !ro) h += `<div class="fvs">${c.l.map(f => { const D = DEUSES[f.d]; return `<div><p><b>${t('c_de' + f.d)}</b>${t('od_' + f.d, { v: D.v.map(x => f.d === 7 ? '×' + x : x).join('/') })}</p>${f.c.map(([n, si], l) => `<button data-a="favor" data-j="[${f.d},${l}]" ${si ? '' : 'disabled'}><i>${FIGU('orf')}</i>${n}</button>`).join('')}</div>`; }).join('')}</div>`;
    if (c.t === 'orcaras' && !ro) h += `<div class="occ">${[0, 1].map(j => { const l = c.l.filter(m => m[0] === j); return l.length ? `<p>${l.map(m => { const d = s.man[j][m[1]]; return `<button data-a="marcar" data-j="[${m}]" class="d${j} ${OURO[d.k].includes(d.v) ? 'ou' : ''} ${c.mk.some(k => k[0] === m[0] && k[1] === m[1]) ? 'sel' : ''}">${FIGU('or' + (d.v === 6 ? 1 : d.v))}</button>`; }).join('')}</p>` : ''; }).join('')}</div>`;
    if (c.t === 'privado') h += `<div class="priv"><span>${t('teus')}</span>${c.d.map(v => `<i>${dadiño(v)}</i>`).join('')}</div>`;
    if (c.t === 'premios') h += `<div class="prem">${c.stock.map((n, i) => `<span><b>${PREMIOS[i][2]}</b>×${n}</span>`).join('')}<span><b>32</b>★</span></div>`;
    if (c.t === 'aposta') {
      const k = c.prev ? c.prev.c + '-' + c.prev.f + s.rolda : 'i' + s.rolda; if (sel.k !== k) { sel = { k, c: 1, f: 2 }; if (c.prev) { sel.f = c.prev.f; sel.c = c.prev.c + 1; if (sel.c > c.total) { sel.c = c.prev.c; sel.f = Math.min(6, c.prev.f + 1); } } } sel.pal = c.pal; sel.prev = c.prev; sel.tot = c.total;
      const ok = valeAposta(c.prev, sel.c, sel.f, c.pal, c.total); h += `<div class="apo"><button class="pm" data-a="menos" aria-label="−">−</button><span class="q">${sel.c}</span><button class="pm" data-a="maisc" aria-label="+">+</button><div class="car">${[1, 2, 3, 4, 5, 6].map(f => `<button data-a="cara" data-n="${f}" aria-label="${f}" aria-pressed="${sel.f === f}">${dadiño(f)}</button>`).join('')}</div></div>`;
      btns.push(`<button class="bt pri" data-a="apostad" ${ok ? '' : 'disabled'}>${t('apostar')} ${por(sel.c + '×' + sel.f)}</button>`);
    }
    if (c.t === 'mia') h += `<p class="inf">${t('anuncia')}</p><div class="mia">${ESCALA.map((v, i) => `<button data-a="anunciar" data-n="${i}" class="${i === c.real ? 'real' : ''} ${i === 20 ? 'm21' : ''}" ${i <= c.prev ? 'disabled' : ''}>${v}</button>`).join('')}</div>`;
    if (c.t === 'cantidade' || c.t === 'parimpar') { const l = [...new Set([1, 2, 3, 5, 10, c.max].filter(n => n <= c.max))].sort((a, b) => a - b); if (c.t === 'cantidade') btns.push(...l.map(n => `<button class="bt" data-a="apostar" data-n="${n}">${n}</button>`)); else { if (!l.includes(sel.q)) sel.q = l[Math.min(1, l.length - 1)]; h += `<div class="seg" style="margin:0;justify-content:center">${l.map(n => `<button data-a="q" data-n="${n}" aria-pressed="${sel.q === n}" style="flex:1">${n}</button>`).join('')}</div>`; btns.push(`<button class="bt pri" data-a="apostar" data-n="1p">${t('par')}</button><button class="bt pri" data-a="apostar" data-n="1i">${t('impar')}</button>`); } }
    if (c.t === 'simbolos') { const k = 'b' + s.rolda + '-' + V.j; if (sel.k !== k) sel = { k, x: Array(7).fill(0) }; sel.max = c.max; const tot = sel.x.reduce((a, b) => a + b, 0); btns.push(`<button class="bt" data-a="borra" ${tot ? '' : 'disabled'}>${t('borrar')}</button><button class="bt pri" data-a="apostas" ${tot ? '' : 'disabled'}>${t('listo')} ${tot}/${c.max}</button>`); }
  }
  if (btns.length) h += `<div class="fila">${btns.join('')}</div>`;
  if (!h && V.mando && g.id === 'mino' && (s.maos[V.j] || []).length) h = `<div class="man">${[...new Set(s.maos[V.j])].map(q => `<button tabindex="-1" style="pointer-events:none">${dMino(q)}<b>${por('×' + s.maos[V.j].filter(z => z === q).length)}</b></button>`).join('')}</div>`;
  if (!h) h = `<p class="agarda">${V.j !== undefined ? t('quenda_de', { j: esc(nom(V.mando && !V.act ? s.quenda : V.j)) }) : '&nbsp;'}</p>`;
  const a0 = pa.offsetHeight; pa.innerHTML = h; if (pa.offsetHeight !== a0) { M.axusta(); etiquetas(); }
}
/* ----- taboleiros: van na pantalla grande, enriba da mesa ----- */
const ancho = () => $('#taboa').clientWidth >= 720 && $('#taboa').clientWidth > $('#taboa').clientHeight;
const dMino = (tp, v) => { const c = v === undefined ? null : caraMino(tp, v), q = v === undefined ? tp < 3 ? ['mino', 'grifo', 'serea'][tp] : '' : c === 0 ? 'bandeira' : { M: 'mino', G: 'grifo', S: 'serea' }[c]; return `<i class="dm" style="background:${CORZ[tp]}">${q ? FIGU(q) : `<em>${v === undefined ? ['5-7', '3-5', '1-3', '⚑1 7'][tp - 3] : c}</em>`}</i>`; };
const dCor = k => `<i class="dc c${k === 16 ? 'J' : k >> 2}">${DCOR(k)}</i>`;
const fichas = l => l.filter(([q]) => q).map(([q, j]) => `<s style="background:${PCOR[j]}">${q}</s>`).join('');
function taboleiro() {
  const { g, s, ctl, ro } = V, meu = t0 => !ro && !V.pasar && ctl.find(c => c.t === t0), fixo = 'tabindex="-1" style="pointer-events:none"', T = g.taboa && g.taboa(s);
  if (g.id === 'decatlon') {
    const e = s.fin ? -1 : s.rolda - 1, on = (j, k) => k === e && (j === undefined || j === s.quenda) ? 'on' : '', E = PROBAS.map((_, k) => k), N = s.res.map((_, j) => j), pto = j => `<i class="pto" style="background:${PCOR[j]}"></i>`, val = (j, k) => s.res[j][k] === null ? on(j, k) && s.mel !== null ? s.mel : '' : s.res[j][k];
    return ancho() ? `<div class="dec v" style="--n:${s.n}"><span></span>${N.map(j => `<em>${esc(nom(j))}</em>`).join('')}${E.map(k => `<span class="${on(undefined, k)}"><i>${PROBA(k)}</i>${t('c_dc' + k)}</span>${N.map(j => `<b class="${on(j, k)}">${val(j, k)}</b>`).join('')}`).join('')}</div>` : `<div class="dec"><span></span>${E.map(k => `<i class="${on(undefined, k)}">${PROBA(k)}</i>`).join('')}${N.map(j => pto(j) + E.map(k => `<b class="${on(j, k)}">${val(j, k)}</b>`).join('')).join('')}</div>`;
  }
  if (g.id === 'bunco') return `<div class="bun"><p>${t('i_bunco', { n: s.rolda })}</p><div>${V.nomes.map((n, j) => `<span class="${j === s.quenda && !s.fin ? 'on' : ''}" style="--v:${Math.min(1, s.pr[j] / s.ata)}"><em>${esc(n)}</em><b>${s.pr[j]}</b></span>`).join('')}</div></div>`;
  if (g.id === 'cento') { const quen = k => s.puntos.map((p, j) => p === k + 1 && !(p === 0) ? `<u style="background:${PCOR[j]}"></u>` : '').join(''), prox = s.puntos[s.quenda]; return `<div class="cen">${[...Array(24).keys()].map(i => { const k = i < 12 ? i : 35 - i; return `<div class="${k === prox && !s.fin && s.fase === 'tirar' ? 'on' : ''} ${k > 11 ? 'vo' : ''} ${k === 23 ? 'oca' : ''}">${k === 23 ? '' : `<b>${k < 12 ? k + 1 : 23 - k}</b>`}<p>${k === 23 ? '' : quen(k)}</p></div>`; }).join('')}</div>`; }
  if (g.id === 'expres') { const c = V.mando || ancho() ? null : (V.ctl || []).length && V.act ? V.j : null, quen = ancho() ? s.m.map((_, j) => j) : [V.mando ? V.j : c !== null ? c : s.quenda]; return `<div class="exs n${quen.length}">${quen.map(j => `<div class="${s.pend.includes(j) && quen.length > 1 ? 'on' : ''}">${quen.length > 1 ? `<p>${esc(nom(j))}</p>` : ''}<div class="ex">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => { const k = s.m[j][n], v = ptsEx(n, k); return `<div class="${v < 0 ? 'mal' : v ? 'ben' : k ? 'cero' : ''}"><small>${n}</small><b>${k || ''}</b><i>${VEX[n]}</i></div>`; }).join('')}</div><p class="q5">${[0, 1, 2].map(i => `<span>${s.q[j][i] ? `<i>${dadiño(s.q[j][i])}</i>` : '<i class="oca"></i>'}${[...Array(8).keys()].map(z => `<u class="${z < (s.qn[j][i] || 0) ? 'si' : ''}"></u>`).join('')}</span>`).join('')}</p></div>`).join('')}</div>`; }
  if (g.id === 'rfi') { const m = meu('cartas'); return `<div class="rfi n${s.car.length}">${s.car.map((c, k) => { const f = c.d[s.quenda].slice(), pod = m && m.l.includes(k); return `<button data-a="carta" data-j="${k}" class="p${c.p} ${pod ? 'pod' : ''} ${s.gañ === k ? 'gan' : ''}" ${pod ? '' : fixo}><span>${c.c.map(v => { const i = f.indexOf(v); if (i >= 0) f.splice(i, 1); return `<i class="${i >= 0 ? 'si' : ''}">${dadiño(v)}</i>`; }).join('')}</span><b>${c.p}</b><em>${c.d.map((d, j) => d.length ? `<u style="background:${PCOR[j]}">${d.length}</u>` : '').join('')}</em></button>`; }).join('')}</div>`; }
  if (g.id === 'orlog') { // cada columna enfronta ataque con defensa
    const rev = s.fase === 'agarda' && s.segue === 'paso' || s.fin, O = [[0, 1, 2, 3, 4], [2, 3, 0, 1, 4]], f = s.foco || '', foc = (k, j) => f === 'o' ? k < 0 : f === 'a0' ? k === 0 || k === 1 : f === 'a1' ? k === 2 || k === 3 : f[0] === 'r' && f !== 'rev' ? k === 4 && +f[1] === j || k < 0 : f[0] === 'f' && +f[1] === j && k < -1; if (s.fase === 'elixir') return '';
    return `<div class="orl">${[0, 1].map(j => { const c = g.caras(s, j); return `<div style="--dc:${PCOR[j]};--v:${s.puntos[j] / 15}"><u></u><span class="fa ${foc(-1, j) ? 'on' : ''}" aria-label="${t('or_fav')}"><i>${FIGU('orf')}</i><b>${s.fav[j]}</b></span>${O[j].map((q, k) => `<span class="${c[q] ? '' : 'non'} ${foc(k, j) ? 'on' : ''}" aria-label="${t('or_' + q)}"><i>${FIGU('or' + (q + 1))}</i><b>${c[q]}</b></span>`).join('')}</div>`; }).join(rev && s.esc.some(Boolean) ? `<p>${[0, 1].map(j => s.esc[j] ? `<em style="--dc:${PCOR[j]}" class="${foc(-2, j) ? 'on' : ''}">${t('c_de' + s.esc[j].d)} ${s.esc[j].l + 1}</em>` : '<em class="non"></em>').join('')}</p>` : '')}</div>`;
  }
  if (g.id === 'einst') { const m = meu('einst'); return `<div class="eis">${s.tab.map((q, c) => { const j = q === null ? -1 : Math.floor(q / 6), mov = m && m.l.includes(c), de = m && m.d.includes(c); return `<button data-a="casa" data-j="${c}" class="${c === 0 ? 'm1' : c === 24 ? 'm0' : ''} ${s.sel === c ? 'sel' : ''} ${mov ? 'pod' : ''} ${de ? 'de' : ''} ${s.ult === c ? 'ult' : ''}" ${mov || de ? '' : fixo}>${q === null ? '' : `<b style="background:${PCOR[j]}">${q % 6 + 1}</b>`}</button>`; }).join('')}</div>`; }
  if (g.id === 'mino') return `<div class="mn n${s.n}">${V.nomes.map((n, j) => { const k = s.mesa.findIndex(q => q.j === j), q = s.mesa[k], b = s.ap[j], d = s.dif && s.dif[j]; return `<div class="${j === s.quenda && s.fase === 'xogar' || s.leva === k && k >= 0 && s.fase === 'agarda' ? 'on' : ''}"><span>${esc(n)}</span><p>${q ? dMino(q.t, q.v) : '<i class="dm oca"></i>'}<b>${s.fase === 'apostas' ? s.pend.includes(j) ? '…' : '✓' : `${s.baz[j]}<small>/${b}</small>`}</b></p>${s.dif ? `<em class="${d < 0 ? 'mal' : ''}">${d > 0 ? '+' : ''}${d}</em>` : ''}</div>`; }).join('')}</div>`;
  if (g.id === 'lock') { const m = meu('lock'), quen = ancho() ? s.m.map((_, j) => j) : [V.mando || m ? V.j : s.quenda]; return `<div class="lks n${quen.length}">${quen.map(j => `<div class="${j === s.quenda && quen.length > 1 && !s.fin ? 'on' : ''}">${quen.length > 1 ? `<p>${esc(nom(j))}</p>` : ''}<div class="lk">${s.m[j].map((k, c) => { const nv = j === s.quenda && s.novas.some(q => q[0] === c), pod = m && j === V.j && (nv || k === null || s.sel === 4 && k !== 16); return `<button data-a="por" data-j="${c}" class="${nv ? 'nv' : ''} ${j === s.quenda && s.bri.includes(c) ? s.limpar.includes(c) ? 'bri lim' : 'bri' : ''} ${pod ? 'pod' : ''}" ${pod ? '' : fixo}>${k === null ? '' : dCor(k)}</button>`; }).join('')}</div></div>`).join('')}</div>`; }
  if (g.id === 'calab') {
    const c = meu('cova'), eq = g.eq(s), al = g.al(s), T = s.tes[s.quenda], ma = c && c.marcar, mk = ma ? s.marc.x : [], sel = s.sel || {}, W = ancho(), h = s.her ? s.her[s.quenda] : -1;
    const cela = (z, k, n, pod, on, a) => { const q = ma ? mk.filter(i => (i < 7) === !z && s.dados[i].v === k).length : 0; return `<button data-a="${a}" data-j="${a === 'marcar' ? `[${z},${k}]` : k}" class="${n ? '' : 'non'} ${pod ? 'pod' : ''} ${on || q ? 'sel' : ''}" ${pod ? '' : fixo} aria-label="${t((z ? 'mo_' : 'eq_') + k)}"><i>${FIGU((z ? 'm' : 'p') + k)}</i><b>${q ? '↻' + q + '/' : ''}${z && k === 6 ? n + '/3' : n}</b>${W ? `<small>${t((z ? 'mo_' : 'eq_') + k)}</small>` : ''}</button>`; }, K = [1, 2, 3, 4, 5, 6];
    const te = K.concat(7, 8, 9, 10).filter(k => T[k]);
    return `<div class="cv"><p><b>${t('nivel', { n: s.nivel || 1 })}</b><span>${h >= 0 ? t('hn_' + h + (g.mestre(s) ? 'm' : '')) : ''}</span></p><div class="cg">${K.map(k => cela(0, k, eq[k], ma ? ma.some(i => i < 7 && s.dados[i].v === k) : c && c.eq && c.eq.includes(k) && eq[k], sel.p === k, ma ? 'marcar' : 'eq')).join('')}</div><div class="cg m">${K.map(k => cela(1, k, al[k], ma ? ma.some(i => i > 6 && s.dados[i].v === k) : c && c.al && c.al.includes(k), 0, ma ? 'marcar' : 'alvo')).join('')}</div>${te.length ? `<div class="ct">${te.map(k => `<button data-a="te" data-j="${k}" class="${sel.t === k ? 'sel' : ''} ${c && c.te ? 'pod' : ''}" ${c && c.te ? '' : fixo} aria-label="${t('c_te' + k)}"><i>${FIGU('t' + k)}</i>${T[k] > 1 ? `<b>${por('×' + T[k])}</b>` : ''}</button>`).join('')}</div>` : ''}</div>`;
  }
  if (g.id === 'cumes') return `<div class="cum">${ALTO.map((al, k) => al ? `<div class="${T.dono[k] >= 0 ? 'feito' : ''}" ${T.dono[k] >= 0 ? `style="--dc:${PCOR[T.dono[k]]}"` : ''}><b>${k}</b>${Array.from({ length: al }, (_, q) => al - q).map(n => { const js = T.pos.map((p, j) => p[k] === n ? j : -1).filter(j => j >= 0); return `<i class="${T.cor[k] === n ? 'cord' : ''}">${js.map(j => `<u style="background:${PCOR[j]}"></u>`).join('')}</i>`; }).join('')}</div>` : '').join('')}</div>`;
  if (g.id === 'churrasco') { // peza libre · de alguén (coa súa cor) · dada a volta. Abaixo, a pila de cada quen: só se rouba a de arriba
    const al = s.fase === 'escoller' && !s.fin ? (T.alvo || 0) : 0, mo = g.mortas(s), peza = (n, c = '', x = '') => `<span class="${c} ${al === n ? 'alvo' : ''}" ${x}><b>${n}</b><small>${`<i>${CHOUR()}</i>`.repeat(chourizos(n))}</small></span>`;
    return `<div class="gre">${Array.from({ length: 16 }, (_, i) => 21 + i).map(n => { const d = s.pilas.findIndex(p => p.includes(n)); return mo.includes(n) ? '<span class="volta"></span>' : d >= 0 ? `<span class="collida" style="--dc:${PCOR[d]}"><b>${n}</b></span>` : peza(n); }).join('')}</div><div class="pil">${s.pilas.map((p, j) => `<div class="${j === s.quenda ? 'on' : ''}" style="--dc:${PCOR[j]}">${p.length ? `${p.length > 1 ? `<em>${p.slice(0, -1).map(n => `<s>${n}</s>`).join('')}</em>` : ''}${peza(p[p.length - 1])}` : '<span class="oca"></span>'}</div>`).join('')}</div>`;
  }
  if (g.id === 'furanchos') { const c = !ro && s.fase === 'escoller' ? s.dados.reduce((m, d) => (m[d.v]++, m), Array(7).fill(0)) : null; return `<div class="fur">${s.casas.map((k, i) => `<button data-a="casa" data-n="${i + 1}" class="${c && c[i + 1] ? 'pod' : ''}" ${c && c[i + 1] ? '' : fixo}><i>${dadiño(i + 1)}</i><b>${k.p.map((v, q) => `<span class="bi${v > 60 ? 3 : v > 30 ? 2 : 1}" ${k.g && k.g[q] !== undefined ? `style="background:${PCOR[k.g[q]]};color:#fff"` : ''}>${v}</span>`).join('')}</b><em>${fichas(k.c.map((q, j) => [q, j]).sort((a, b) => b[0] - a[0]))}</em></button>`).join('')}</div>`; }
  if (g.id === 'filas') { const m = meu('filas'), quen = ancho() ? s.m.map((_, j) => j) : [V.mando || m ? V.j : s.quenda]; return `<div class="fils n${quen.length}">${quen.map(j => { const c = s.m[j], ops = m && j === V.j ? m.ops : []; return `<div class="fil ${ancho() && ops.length ? 'on' : ''}"><p><b>${V.nomes.length > 1 ? esc(nom(j)) : ''}</b><span>${t('fallos')} ${[0, 1, 2, 3].map(i => `<u class="${i < s.fallos[j] ? 'si' : ''}"></u>`).join('')}</span></p>${[0, 1, 2, 3].map(f => `<div class="f${f} ${s.pech[f] ? 'pech' : ''}">${Array.from({ length: 11 }, (_, i) => { const mk = c[f].includes(i), o = ops.some(q => q[0] === f && q[1] === i); return `<button data-a="marcar" data-j="[${f},${i}]" class="${mk ? 'mk' : o ? 'pod' : i < (c[f][c[f].length - 1] ?? -1) ? 'non' : ''}" ${o ? '' : fixo}>${numFila(f, i)}</button>`; }).join('')}</div>`).join('')}</div>`; }).join('')}</div>`; }
  if (g.id === 'caixa') { const c = meu('tellas'), on = c && c.on, x = c ? c.sel : s.sel || []; return `<div class="cxa"><div class="tel">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="tella" data-n="${n}" class="${!s.ab.includes(n) ? 'pech' : x.includes(n) ? 'sel' : ''}" ${on && s.ab.includes(n) ? '' : fixo}>${n}</button>`).join('')}</div></div>`; }
  if (g.id === 'buttonmen') {
    if (!s.dados.length) return ''; const toc = meu('dados') ? ctl.find(c => c.t === 'dados').toc : [];
    return `<div class="bms">${[1, 0].map(j => `<div style="--dc:${PCOR[j]}" class="${j === s.quenda && s.fase === 'escoller' ? 'on' : ''}">${[0, 1, 2, 3, 4].map(k => { const i = j * 5 + k, d = s.dados[i]; return `<button data-a="tocar" data-j="${i}" class="${d.g === 2 ? 'sel' : ''} ${!d.v && s.fase !== 'tirar' ? 'morto' : ''} ${j ? 'b' : ''}" ${toc.includes(i) ? '' : fixo}><svg viewBox="0 0 100 100"><path d="${SILU(d.l)}"/></svg><b>${d.v || (s.fase === 'tirar' ? '' : '✕')}</b><small>${d.l}</small></button>`; }).join('')}</div>`).join('')}</div>`;
  }
  if (g.id === 'knuckle') {
    const c = meu('colunas'), v = s.dados[0].v;
    return `<div class="knu">${[0, 1].map(j => `<div class="${j === s.quenda ? 'on' : ''}">${[0, 1, 2].map(k => { const col = s.m[j][k], pod = c && j === V.j && c.l.includes(k); return `<button data-a="columna" data-j="${k}" class="${pod ? 'pod' : ''}" ${pod ? '' : fixo}><em>${valColuna(col) || '·'}</em>${[0, 1, 2].map(q => { const x = col[q], n = x ? col.filter(y => y === x).length : 0; return `<i class="${n ? 'm' + n : ''} ${c && j !== V.j && x === v ? 'cae' : ''}">${x ? dadiño(x) : ''}</i>`; }).join('')}</button>`; }).join('')}</div>`).join('')}</div>`;
  }
  if (g.id === 'qwinto') {
    const m = meu('qw'), quen = ancho() ? s.m.map((_, j) => j) : [V.mando || m ? V.j : s.quenda];
    return `<div class="qws n${quen.length}">${quen.map(j => { const ops = m && j === V.j ? m.ops : []; return `<div class="${ancho() && ops.length ? 'on' : ''}"><p><b>${V.nomes.length > 1 ? esc(nom(j)) : ''}</b><span>${t('fallos')} ${[0, 1, 2, 3].map(i => `<u class="${i < s.fallos[j] ? 'si' : ''}"></u>`).join('')}</span></p><div class="qg">${[0, 1, 2].map(f => Array.from({ length: 10 }, (_, i) => { const x = s.m[j][f][i], o = ops.some(q => q[0] === f && q[1] === i), pe = QW.pent[f].includes(QW.ini[f] + i); return casaQ(f, i) ? `<button data-a="anotaq" data-j="[${f},${i}]" style="grid-area:${f + 1}/${QW.ini[f] + i + 1}" class="q${f} ${pe ? 'pe' : ''} ${x ? 'mk' : o ? 'pod' : ''}" ${o ? '' : fixo}>${x || ''}</button>` : ''; }).join('')).join('')}</div></div>`; }).join('')}</div>`;
  }
  if (g.id === 'cthulhu' || g.id === 'perinola') { const ct = g.id === 'cthulhu', v = s.tir && s.fase !== 'tirar' ? ct ? simbC(s.dados[0].v) : s.dados[0].v : 0;
    return `<div class="lcr">${V.nomes.map((n, j) => `<div class="${(ct ? j === s.lanza || j === s.vit : j === s.quenda) && !s.fin ? 'on' : ''} ${s.puntos[j] ? '' : 'sen'}" style="--dc:${PCOR[j]}"><span>${esc(n)}</span><p>${'<u></u>'.repeat(Math.min(24, s.puntos[j]))}</p></div>`).join('')}<div class="pote ${ct ? 'ct' : ''}">${ct ? `<i>${CTHU(4)}</i>` : `<span>${t('pote')}</span>`}<b>${s.pote}</b></div></div><div class="cla ${ct ? 'c5' : ''}">${(ct ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).map(k => `<span class="${v && v !== k ? 'non' : ''}"><i>${ct ? CTHU(k) : PERI(k)}</i>${t((ct ? 'ct_' : 'pe_') + k)}</span>`).join('')}</div>`; }
  if (g.id === 'lcr') return `<div class="lcr">${V.nomes.map((n, j) => `<div class="${j === s.quenda && !s.fin ? 'on' : ''} ${s.puntos[j] ? '' : 'sen'}" style="--dc:${PCOR[j]}"><span>${esc(n)}</span><p>${'<u></u>'.repeat(Math.min(12, s.puntos[j]))}</p></div>`).join('')}<div class="pote"><span>${t('pote')}</span><b>${s.pote}</b></div></div>`;
  if (g.id === 'escaravello') return `<div class="bis n${V.nomes.length}">${V.nomes.map((n, j) => `<div class="${j === s.quenda ? 'on' : ''}">${BICHO(s.bi[j])}<span>${esc(n)}</span></div>`).join('')}</div><div class="cla">${[6, 5, 4, 3, 2, 1].map(v => `<span class="${V.j !== undefined && g.vale(s.bi[s.quenda], v) ? '' : 'non'}"><i>${dadiño(v)}</i>${t('pz_' + v)}</span>`).join('')}</div>`;
  if (g.id === 'murcia' || g.id === 'bau' || g.id === 'craps') {
    const cr = g.id === 'craps', mu = cr || g.id === 'murcia', c = meu(mu ? 'postas' : 'simbolos'), L = mu ? [0, 1, 2] : [1, 2, 3, 4, 5, 6], E = cr ? [['cr_p', '7 · 11', '1:1'], ['cr_n', '2 · 3', '1:1'], ['cr_c', '2-4 · 9-12', '1:1']] : [['mu_p', '5 · 6 · 7', '1:1'], ['mu_a', '1 · 1 · 1', '61:1'], ['mu_g', '14 · 15 · 16', '1:1']];
    return `<div class="${mu ? 'pos' : 'sim'}">${L.map(f => { const p = c && sel.x ? sel.x[f] : 0; return `<button data-a="simb" data-n="${f}" class="${p ? 'ten' : ''}" ${c ? '' : fixo}>${mu ? `<span>${t(E[f][0])}</span><b>${E[f][1]}</b><small>${E[f][2]}</small>` : `<i>${dadiño(f, 'bau')}</i>`}<em>${fichas(s.ap.map((a, j) => [c && j === V.j ? p : a[f], j]))}</em></button>`; }).join('')}</div>${cr ? `<div class="pun">${[4, 5, 6, 8, 9, 10].map(n => `<span class="${s.punto === n ? 'on' : ''}">${n}</span>`).join('')}</div>` : ''}`;
  }
  if ((g.id === 'xenerala' || g.id === 'iate') && ancho()) { const m = meu('planilla'), pon = f => m && s.tiro ? m.filas.find(x => x.c === f.c).pon : null, mx = m ? Math.max(...m.filas.map(f => f.feito === undefined && f.pon || 0)) : 0; return `<table class="fol"><tr><th></th>${V.nomes.map((n, j) => `<th class="${j === s.quenda ? 'on' : ''}">${esc(n)}</th>`).join('')}</tr>${T.filas.map(f => `<tr><td>${+f.c ? `<i>${dadiño(+f.c)}</i>` : t('c_' + f.c)}</td>${s.foll.map((x, j) => { const p = j === s.quenda && x[f.c] === undefined ? pon(f) : null; return p === null ? `<td class="${j === s.quenda ? 'on' : ''}">${x[f.c] ?? ''}</td>` : `<td class="on pon ${p && p === mx ? 'bo' : ''}" role="button" tabindex="0" data-a="anotar" data-x="${f.c}">${p}</td>`; }).join('')}</tr>${f.c === '6' && T.bono ? `<tr><td>${t('bono')}</td>${s.foll.map((x, j) => `<td class="${j === s.quenda ? 'on' : ''}">${x.bono ? 35 : [1, 2, 3, 4, 5, 6].reduce((a, k) => a + (x[k] || 0), 0) + '/63'}</td>`).join('')}</tr>` : ''}`).join('')}</table>`; }
  return '';
}
function pintaTab() { const h = V ? taboleiro() : '', e = $('#tab'); e.innerHTML = h; $('#taboa').className = h ? ancho() ? 'con lado' : 'con' : ''; if (V) { M.cadro = SEN_BANDEXA.includes(V.g.id) ? { x: 3.75, z0: -4, z1: 3.1 } : V.g.id === 'dudo' ? null : { x: 3.75, z0: -4, z1: 4.25 }; const zh = $('#zona').clientHeight, gr = innerWidth >= 900 && innerHeight >= 600; $('#zona').classList.toggle('baixa', !gr && zh < 260); M.achega = true; M.ordena = !gr && zh < 260; const rt = $('#rot'), rh = Math.min(rt.offsetTop + rt.offsetHeight + 6, zh * .42); M.marxe = M.ordena ? rt.classList.contains('marcha') ? 2 : rh : Math.max(rh, gr ? 74 : 50); } M.axusta(); etiquetas(); }
function pintaFinal() {
  const f = $('#final'), { s, g } = V; f.hidden = !s.fin; $('#rot').hidden = s.fin && !/xenserv|pierde421/.test(s.msg.k); if (!s.fin) return;
  const g1 = s.gan.map(j => esc(nom(j))).join(', '); f.innerHTML = `<h2>${s.puntos.length === 1 ? t('solo_fin') : s.casa ? t(s.casa) : t(s.gan.length > 1 && g.id !== 'x421' ? 'empate' : 'gana', { j: g1 })}</h2><ol>${s.orde.map(j => `<li><span>${esc(nom(j))}</span><b>${s.puntos[j]}</b></li>`).join('')}</ol>${V.mando ? '' : `<div class="fila"><button class="bt" data-a="saír">${t('outro')}</button><button class="bt pri" data-a="revancha">${t('revancha')}</button></div>`}`; $('#panel').hidden = true;
}
$('#partida').onclick = e => {
  const b = e.target.closest('[data-a]'); if (!b || !V) return; const a = b.dataset.a, n = +b.dataset.n; son.espertar();
  if (a === 'saír') return aInicio(); if (a === 'son') return mudar(); if (a === 'normas') return normas(V.g, 'partida');
  if (a === 'pel') { const l = Object.keys(PELES); return ponPel(l[(l.indexOf(M.id) + 1) % l.length]); }
  if (a === 'revancha') { const as = P.as; as.push(as.shift()); if (R) R.as = as; return comeza(P.g, as, P.ops); }
  if (a === 'soneu') { P.visto = V.s.tir.n + '-' + V.j; return refresca(); }
  if (ocupado) return; son.tic();
  if (a === 'menos' || a === 'maisc') { sel.c = Math.max(1, Math.min(sel.tot, sel.c + (a === 'menos' ? -1 : 1))); return pintaPanel(); }
  if (a === 'cara') { if (sel.pal && sel.prev) return; sel.f = n; if (!valeAposta(sel.prev, sel.c, n, sel.pal, sel.tot)) for (let c = 1; c <= sel.tot; c++) if (valeAposta(sel.prev, c, n, sel.pal, sel.tot)) { sel.c = c; break; } return pintaPanel(); }
  if (a === 'q') { sel.q = n; return pintaPanel(); } if (a === 'borra') { sel.x.fill(0); return pintaPanel(); }
  if (a === 'simb') { if (sel.x.reduce((p, q) => p + q, 0) < sel.max) sel.x[n]++; return pintaPanel(); }
  if (a === 'apostad') return manda('apostar', [sel.c, sel.f]); if (a === 'apostas') return manda('apostar', sel.x.slice());
  if (a === 'apostar') return manda('apostar', b.dataset.n.endsWith('p') ? sel.q : b.dataset.n.endsWith('i') ? -sel.q : n);
  if (b.dataset.j) return manda(a, JSON.parse(b.dataset.j)); if (a === 'casa') return manda(a, n); if (a === 'grupo') return manda('tocar', V.s.dados.findIndex(d => d.g !== 1 && (d.v === n || V.g.id === 'marciano' && n === 2 && d.v === 3))); if (a === 'tella' || a === 'anunciar') return manda(a, n); if (a === 'anotar') return manda(a, b.dataset.x); manda(a);
};
lz.addEventListener('pointerdown', e => { son.espertar(); if (!V || ocupado || V.ro) return; const c = V.ctl.find(x => x.t === 'dados'); if (!c) return; const i = M.toca(e.clientX, e.clientY); if (i >= 0 && c.toc.includes(i)) { son.golpe(.35, true); manda('tocar', i); } });

/* ================= axitar: premer e mover, ou axitar o móbil ================= */
let axt = null, mov = 0, tMov = 0;
const tirCtl = () => V && !ocupado && !V.ro && !V.pasar && V.ctl.find(c => c.t === 'tirar' && !c.off);
function empezaAxitar(acc, modo) { if (axt || !tirCtl()) return; son.espertar(); axt = { acc, modo, e: .35, max: .3, t0: performance.now(), ult: performance.now(), p: null, n: 0 }; collendo(); const b = $(`[data-tir="${acc}"]`); if (b) { b.classList.add('vai'); b.querySelector('small').textContent = t('axuda_solta'); } cicloAxitar(); }
function cicloAxitar() {
  if (!axt) return; const a = axt, n = performance.now(); a.e += ((.32 + (a.auto ? .5 : 0)) - a.e) * .08; if (n - tMov < 120) a.e = Math.max(a.e, Math.min(1, mov)); a.max = Math.max(a.max * .997, a.e); M.axitar(a.e);
  if (Math.random() < .12 + a.e * .5) { son.axitada(a.e); if (V.mando && a.e > .5 && navigator.vibrate) navigator.vibrate(8); }
  if (V.mando && ++a.n % 14 === 0) R.c.envia({ a: 'axita', id: R.id, e: +a.e.toFixed(2) });
  if (a.modo === 'mov') { if (n - tMov < 120 && mov > .22) a.ult = n; if (n - a.ult > 330) return soltaAxitar(); } if (a.fin && n > a.fin) return soltaAxitar(); requestAnimationFrame(cicloAxitar);
}
function soltaAxitar() { const a = axt; if (!a) return; const d = performance.now() - a.t0; if (d < 420 && !a.fin && a.modo !== 'mov') { a.auto = 1; a.fin = a.t0 + 520; return; } if (a.fin && performance.now() < a.fin) return; axt = null; if (V && V.mando) { V.ctl.some(c => c.k === 'axita_tapa') ? M.marcha() : M.baleira(); son.axitada(1); } if (tirCtl()) manda(a.acc, undefined, Math.min(1, a.max)); }
$('#panel').addEventListener('pointerdown', e => { const b = e.target.closest('[data-tir]'); if (!b || b.disabled) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} empezaAxitar(b.dataset.tir, 'dedo'); if (axt) axt.p = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => { if (!axt || !axt.p) return; const d = Math.hypot(e.clientX - axt.p[0], e.clientY - axt.p[1]); axt.p = [e.clientX, e.clientY]; axt.e = Math.min(1, axt.e + d / 170); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => { if (axt && axt.modo === 'dedo') soltaAxitar(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && V && !e.target.matches('input') && (!e.target.closest('button') || e.target.dataset.tir)) { const c = tirCtl(); if (c && !$('#partida').hidden) { e.preventDefault(); empezaAxitar(c.a, 'tecla'); } } });
addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && axt && axt.modo === 'tecla') soltaAxitar(); });
$('#panel').addEventListener('contextmenu', e => e.preventDefault());
let escoita = false;
function pideMovemento() { const D = window.DeviceMotionEvent; if (!D || escoita) return; const pon = () => { escoita = true; addEventListener('devicemotion', e => { const a = e.acceleration && e.acceleration.x !== null ? e.acceleration : null, g = e.accelerationIncludingGravity; const m = a ? Math.hypot(a.x, a.y, a.z) : g && g.x !== null ? Math.abs(Math.hypot(g.x, g.y, g.z) - 9.8) : 0, v = Math.max(0, (m - 3.5) / 17); if (performance.now() - tMov > 110 || v > mov) { mov = v; tMov = performance.now(); } if (v > .5 && !axt && !$('#partida').hidden) { const c = tirCtl(); if (c && (V.mando || matchMedia('(pointer:coarse)').matches)) empezaAxitar(c.a, 'mov'); } }); }; if (D.requestPermission) D.requestPermission().then(r => r === 'granted' && pon()).catch(() => {}); else pon(); }

/* ================= mesa + móbiles ================= */
function transmite(aQuen) {
  if (!R || !R.anf || !P) return; const { g, s, as } = P; const ac = activos(g, s);
  as.forEach((a, j) => { if (a.tipo !== 'remoto' || aQuen !== undefined && a.id !== aQuen) return; R.c.envia({ para: a.id, v: epoca + '-' + P.v, j, g: g.id, pel: M.id, nomes: as.map(x => x.nome), s: limpa(g, s, j), ctl: ac.includes(j) ? g.ctl(s, j) : [], act: ac.includes(j) }); });
}
async function abreMesa() {
  const g = prep.g; pintaSala(); mostra('folla2'); if (enVista()) { $('#avs').textContent = t('sen_rede'); $('#avs').hidden = false; return; }
  const cod = codigoNovo(), bots = prep.as.filter(a => a.tipo === 'bot'), loc = prep.as.filter(a => a.tipo === 'local').slice(1); R = { anf: true, cod, as: [...loc, ...bots].map(a => ({ ...a })) }; const r = R; pintaSala(t('conectando'));
  try { r.c = await canle(cod, m => { if (R !== r) return;
    if (m.a === 'entra') { let a = r.as.find(x => x.id === m.id); if (!a) { if (P || r.as.length >= g.max) return r.c.envia({ para: m.id, non: 'mesa_chea' }); a = { id: m.id, nome: String(m.nome || '').slice(0, 12) || t('xogador_n', { n: r.as.length + 1 }), tipo: 'remoto' }; r.as.push(a); son.ben(); pintaSala(); } P ? transmite(m.id) : r.c.envia({ para: m.id, sala: 1, pel: M.id }); }
    if (!P) return; const j = P.as.findIndex(x => x.id === m.id); if (j < 0) return;
    if (m.a === 'acc') { if (activos(P.g, P.s).includes(j)) aplica(String(m.acc), m.x, j, m.f); else transmite(m.id); }
    if (m.a === 'axita' && !ocupado && activos(P.g, P.s).includes(j) && P.g.id !== 'dudo') { M.collendo(quenVoa(P.s)); M.axitar(Math.min(1, +m.e || 0)); son.axitada(.5); clearTimeout(r.tA); r.tA = setTimeout(() => { if (M.cubEst === 'axita' && !axt) { M.marcha(); if (P) refresca(); } }, 1600); }
    if (m.a === 'pide' && m.v !== epoca + '-' + P.v && !ocupado) transmite(m.id);
  }); if (R === r) pintaSala(); } catch (e) { if (R === r) pintaSala(t('erro_rede')); }
}
async function pintaSala(aviso) {
  const g = prep.g, url = location.origin + location.pathname, r = R && R.anf ? R : null, n = r ? r.as.length : 0;
  $('#folla2').innerHTML = `<div class="cab"><button class="ib" data-a="volver" aria-label="${t('volver')}">${UI.atras}</button><h2>${t('sala_t')}</h2></div><p class="aviso" id="avs" ${aviso ? '' : 'hidden'}>${aviso || ''}</p>${r && r.c ? `<p>${t('sala_p', { u: '<b>' + esc(location.host) + '</b>' })}</p><div id="qr"></div><div id="sala"><p class="grande">${r.cod}</p></div><div class="asn">${r.as.map((a, i) => `<div><span class="ib">${a.tipo === 'bot' ? UI.bot : a.tipo === 'remoto' ? UI.mobil : UI.persoa}</span><b style="flex:1">${esc(a.nome)}</b><button class="ib" data-a="fora" data-i="${i}" aria-label="${t('quitar')}">${UI.x}</button></div>`).join('')}</div>` : ''}<div class="oco"></div>${r && r.c ? `<div class="fila"><button class="bt pri" data-a="ir" ${n < g.min ? 'disabled' : ''}>${n < g.min ? t('sala_faltan', { n: g.min }) : t('empezar')}</button></div>` : ''}`;
  $('#folla2').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'volver') { if (R) { R.c && R.c.pecha(); R = null; } return mostra('prep'); } if (b.dataset.a === 'fora') { R.as.splice(+b.dataset.i, 1); return pintaSala(); } if (b.dataset.a === 'ir') { son.espertar(); comeza(g, R.as, prep.ops); } };
  if (r && r.c) { r.svg = r.svg || await qr(url + location.search + '#m=' + r.cod); const q = $('#qr'); if (q) q.innerHTML = r.svg; }
}
function unirse(cod, aviso) {
  $('#folla2').innerHTML = `<div class="cab"><button class="ib" data-a="volver" aria-label="${t('volver')}">${UI.atras}</button><h2>${t('unirse')}</h2></div><p class="aviso" id="avs" ${aviso || enVista() ? '' : 'hidden'}>${aviso || t('sen_rede')}</p><label for="ucod">${t('codigo')}</label><input class="camp cod" id="ucod" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(cod)}"><label for="unom">${t('nome')}</label><input class="camp" id="unom" maxlength="12" value="${esc(garda.le('nome', ''))}"><button class="bt pri" data-a="entrar">${t('entrar')}</button>`;
  $('#folla2').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'volver') return aInicio(); const c = $('#ucod').value.trim().toUpperCase(), n = $('#unom').value.trim(); if (c.length < 4) return $('#ucod').focus(); if (!n) return $('#unom').focus(); garda.pon('nome', n); son.espertar(); pideMovemento(); entra(c, n); }; mostra('folla2');
}
async function entra(cod, nome) {
  const av = x => { const a = $('#avs'); if (a) { a.textContent = x; a.hidden = false; } }; if (enVista()) return av(t('sen_rede')); av(t('conectando'));
  let id; try { id = sessionStorage.getItem('cub-id') || Math.random().toString(36).slice(2, 12); sessionStorage.setItem('cub-id', id); } catch (e) { id = Math.random().toString(36).slice(2, 12); }
  if (R) { R.c && R.c.pecha(); clearInterval(R.iv); } const r = R = { id, cod, v: '' };
  try { r.c = await canle(cod, m => {
    if (R !== r || m.para !== id) return; r.dentro = true; if (m.non) { clearInterval(r.iv); return av(t(m.non)); } if (m.pel && m.pel !== M.id) ponPel(pelDe(m.pel)); if (m.sala) return av(t('agarda_mesa')); if (!m.s) return;
    r.v = m.v; const g = xogo(m.g); if (!V || !V.mando) aPartida(); const antes = V && V.act; V = { g, s: m.s, nomes: m.nomes, j: m.j, ctl: m.ctl, ro: !m.act, mando: true, act: m.act }; if (!m.act) V.ctl = []; if (axt && !tirCtl()) axt = null; debuxa(); if (m.act && !antes) { son.ben(); navigator.vibrate && navigator.vibrate(40); }
  }); } catch (e) { if (R === r) av(t('erro_rede')); return; }
  const di = () => r.c.envia({ a: 'entra', id, nome }); di(); let k = 0; r.iv = setInterval(() => { if (!r.dentro) { if (++k > 4) { clearInterval(r.iv); return av(t('mesa_non')); } di(); } else r.c.envia(V ? { a: 'pide', id, v: r.v } : { a: 'entra', id, nome }); }, 2500);
}

/* ================= arranque ================= */
window.__cub = () => ({ P, V, ocupado, axt, refresca, ponPel });
document.documentElement.dataset.pel = pelDe(garda.le('pel', 'noir')); pintaInicio();
Promise.race([Promise.all(['900 40px "Big Shoulders Display"', '40px "Abril Fatface"', '40px "Jersey 10"', '700 40px "Grenze Gotisch"', '900 40px "Londrina Solid"'].map(f => document.fonts.load(f))), espera(2500)]).catch(() => {}).then(() => { ponPel(pelDe(garda.le('pel', 'noir'))); axustaLetra(); const m = location.hash.match(/^#m=([A-Z]{4})/i); M.cadro = HEROI; M.axusta(); if (m && !enVista()) unirse(m[1].toUpperCase()); else tiraHeroi(); });
if ('serviceWorker' in navigator && location.protocol === 'https:' && !enVista()) navigator.serviceWorker.register('./sw.js').catch(() => {});
