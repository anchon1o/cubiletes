import { SIMB } from './simbolos.js';
const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// dado plano: corpo na cor do texto e puntos en negativo
const D = (x, y, s, v, r = 0, a = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect class="c ${a}" x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * .19}"/>${P[v].map(([p, q]) => `<circle class="b" cx="${p * s * .25}" cy="${q * s * .25}" r="${s * (v === 1 ? .15 : .1)}"/>`).join('')}</g>`;
const S = x => `<svg viewBox="0 0 64 64" aria-hidden="true">${x}</svg>`, F = (d, a = '', t = '') => `<path class="c ${a}" d="${d}" ${t}/>`;
const G = (o, a = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="c ${a}" d="${o.d}"/><path class="b" d="${o.o}"/></svg>`;
export const MAR = i => G(SIMB.mar[i]), CHOUR = () => G(SIMB.chourizo);
export const dadiño = (v, tipo) => tipo === 'chur' && v === 6 ? CHOUR() : tipo === 'bau' ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="c" d="${SIMB.bau[v].d}"/><path class="b" d="${SIMB.bau[v].o}"/></svg>` : S(D(32, 32, 56, v));
export const ICONA = {
  wimpout: S('<path class="a" d="' + Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, R = i % 2 ? 19 : 29; return (i ? 'L' : 'M') + (32 + Math.sin(a) * R).toFixed(1) + ' ' + (32 - Math.cos(a) * R).toFixed(1); }).join('') + 'z"/>' + D(32, 32, 25, 5, 10)),
  dezmil: S(D(24, 27, 33, 5, -12) + D(43, 42, 27, 1, 14, 'a')),
  xenerala: S(F('M32 3l8.2 18.3 19.8 2.2-14.8 13.4 4.2 19.6L32 46.4 14.6 56.5l4.2-19.6L4 23.5l19.8-2.2z') + [[32, 23], [25, 29], [39, 29], [28, 37], [36, 37]].map(([x, y]) => `<circle class="b" cx="${x}" cy="${y}" r="2.7"/>`).join('')),
  iate: S(F('M9 5h38a3 3 0 0 1 3 3v49a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z') + [15, 25, 35, 45].map((y, i) => `<path class="b" d="M13 ${y}h13v4H13zM31 ${y}h${[12, 8, 6, 4][i]}v4H31z"/>`).join('') + '<rect class="b" x="33" y="34" width="31" height="30" rx="6"/>' + D(48, 48, 25, 5, 0, 'a')),
  choque: S(D(22, 38, 27, 4, -16) + D(44, 24, 24, 5, 21, 'a') + '<path class="c" d="M29 4l3 11-9-6zM17 8l8 11-13-4zM60 42l-11-1 8 8zM55 56l-8-11-1 13z"/>'),
  cumes: S([3, 5, 7, 5, 3].map((n, i) => [...Array(n)].map((_, q) => `<rect class="c ${[[2], [], [4, 5], [], [0]][i].includes(q) ? 'a' : ''}" x="${5 + i * 11.2}" y="${53 - q * 7.6}" width="9.400" height="6" rx="1.500"/>`).join('')).join('')),
  churrasco: S('<rect class="c" x="12" y="4" width="40" height="56" rx="7"/><path class="b" d="M18 32h28v2.500H18z"/><g transform="translate(16 26) scale(.33)"><path class="a" d="' + SIMB.chourizo.d + '"/></g>' + '<path class="b" d="M24 12h9v13h-9v-3h5.500v-2H24v-8zm3.500 3v2h2v-2zM36 12h4v13h-4z"/>'),
  percebes: S('<g transform="translate(2 3) scale(.6)"><path class="c" d="' + SIMB.mar[0].d + '"/><path class="b" d="' + SIMB.mar[0].o + '"/></g><g transform="translate(35 35) scale(.29)"><path class="c a" d="' + SIMB.mar[2].d + '"/><path class="b" d="' + SIMB.mar[2].o + '"/></g>'),
  furanchos: S(F('M8 60V24h48v36z') + F('M4 26C8 10 20 4 32 4s24 6 28 22z', 'a') + '<path class="b" d="M27 60V46h10v14zM14 32h8v7h-8zM28 32h8v7h-8zM42 32h8v7h-8zM14 46h7v7h-7zM43 46h7v7h-7z"/><path class="c" d="M32 8l2.200 4.600 5 .600-3.700 3.500 1 5L32 19.200l-4.500 2.500 1-5-3.700-3.500 5-.600z"/>'),
  filas: S([0, 1, 2, 3].map(f => [0, 1, 2, 3, 4].map(i => `<rect class="c ${i < [3, 1, 4, 2][f] ? 'a' : ''}" x="${4 + i * 11.6}" y="${7 + f * 13}" width="9.600" height="10" rx="2"/>`).join('')).join('')),
  murcia: S(F('M32 3C18 3 12 13 12 25v20h40V25C52 13 46 3 32 3z') + '<path class="b" d="M20 27c0-9 4-15 12-15s12 6 12 15v11H20z"/>' + D(32, 27, 17, 1, 0, 'a') + D(16, 52, 17, 1, -6) + D(48, 52, 17, 1, 6)),
  guirg: S(F('M7 50L4 18l13 12L32 9l15 21 13-12-3 32z') + F('M7 53h50v7H7z', 'a') + [[32, 38], [19, 42], [45, 42]].map(([x, y]) => `<circle class="b" cx="${x}" cy="${y}" r="3.400"/>`).join('')),
  poker: S(F(SIMB.espada, '', 'transform="translate(2 1) scale(.6)"') + `<g transform="translate(48 47)"><rect class="b" x="-13" y="-13" width="26" height="26" rx="6"/></g>` + D(48, 47, 21, 1, 0, 'a')),
  dudo: S(D(47, 51, 17, 3, 9, 'a') + F('M18 9c0-3 28-3 28 0l5 33c1 2 2 3 2 5 0 3-3 3-5 3H16c-2 0-5 0-5-3 0-2 1-3 2-5z') + '<path class="b" d="M17.500 18h29l.7 4.500h-30.400z"/>'),
  mia: S(D(22, 30, 31, 2, -9) + D(46, 37, 28, 1, 10, 'a')),
  caixa: S([0, 1, 2, 3].map(i => i === 2 ? `<rect class="c a" x="${5 + i * 14}" y="38" width="12" height="9" rx="2"/>` : `<rect class="c" x="${5 + i * 14}" y="12" width="12" height="35" rx="3"/><circle class="b" cx="${11 + i * 14}" cy="21" r="3"/>`).join('') + '<rect class="c" x="2" y="49" width="60" height="7" rx="2"/>'),
  barco: S(F('M4 41h56c-2 9-8 15-15 15H20C12 56 6 50 4 41z') + F('M30 6v31H9C18 29 27 19 30 6z') + F('M35 12c9 7 15 15 18 25H35z', 'a')),
  medianoite: S(F('M41 6C25 7 13 18 13 33s12 26 27 26c6 0 11-2 15-5-17 1-29-10-29-24 0-10 6-19 15-24z') + F('M50 14l2.600 6.400L59 23l-6.400 2.600L50 32l-2.600-6.400L41 23l6.400-2.600z', 'a')),
  tresfora: S(D(32, 32, 42, 3) + '<path d="M9 55L55 9" class="r"/>'),
  x421: S(D(32, 18, 23, 4, 0) + D(18, 45, 23, 2, 0) + D(46, 45, 23, 1, 0, 'a')),
  porco: S(F('M10 9c7-1 12 2 15 6 5-1 9-1 14 0 3-4 8-7 15-6 0 7-2 12-5 15 3 4 5 9 5 14 0 12-10 20-22 20S10 50 10 38c0-5 2-10 5-14-3-3-5-8-5-15z') + '<ellipse class="c a" cx="32" cy="41" rx="12" ry="8.500"/><circle class="b" cx="27.500" cy="41" r="2.600"/><circle class="b" cx="36.500" cy="41" r="2.600"/><circle class="b" cx="21" cy="29" r="2.800"/><circle class="b" cx="43" cy="29" r="2.800"/>'),
  chin: S(D(21, 22, 16, 4, -14) + D(43, 20, 16, 6, 12) + D(32, 13, 13, 5, 4, 'a') + F('M4 31h56c0 12-7 20-16 23v4H20v-4C11 51 4 43 4 31z') + '<path class="b" d="M11 37h42l-1.300 3.500H12.300z"/>'),
  chohan: S(F('M32 56L5 23C12 13 21 8 32 8z') + F('M32 56l27-33C52 13 43 8 32 8z', 'a') + '<path d="M32 54L14 18M32 54l-7-42M32 54l7-42M32 54l18-36" class="l"/><circle class="c" cx="32" cy="55" r="4"/>'),
  bau: S(F(SIMB.bau[5].d, '', 'transform="translate(1 1) scale(.62)"') + `<path class="b" d="${SIMB.bau[5].o}" transform="translate(1 1) scale(.62)"/>`),
  bobing: S(F([...Array(12)].map((_, i) => { const a = i * Math.PI / 6, b = a + Math.PI / 6, r = 25, p = q => `${(32 + Math.cos(q) * r).toFixed(1)} ${(32 + Math.sin(q) * r).toFixed(1)}`; return (i ? '' : 'M' + p(a)) + `A6.800 6.800 0 0 1 ${p(b)}`; }).join('') + 'z') + '<circle cx="32" cy="32" r="18.500" class="l" fill="none"/>' + [[25, 25], [39, 25], [25, 39], [39, 39]].map(([x, y]) => `<circle class="b" cx="${x}" cy="${y}" r="4.600"/><circle class="c a" cx="${x}" cy="${y}" r="3.200"/>`).join(''))
};
const U = d => `<svg viewBox="0 0 24 24" class="u" aria-hidden="true"><path d="${d}"/></svg>`;
export const UI = { atras: U('M15 4l-8 8 8 8'), axuda: U('M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18.300v.2'), son: U('M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11'), mudo: U('M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5'), x: U('M6 6l12 12M18 6L6 18'), pel: U('M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9'), persoa: U('M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6'), bot: U('M6 9h12v9H6zM12 9V5M12 4.900v.1M9.500 13v.8M14.500 13v.8M3.500 12v3M20.500 12v3'), mobil: U('M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2') };
export const BANDEIRAS = {
  gl: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M0 0h4.500L30 17v3h-4.500L0 3z" fill="#0b6fb8"/></svg>',
  es: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>',
  ca: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fcdd09"/><g fill="#da121a"><rect y="2.200" width="30" height="2.200"/><rect y="6.700" width="30" height="2.200"/><rect y="11.100" width="30" height="2.200"/><rect y="15.600" width="30" height="2.200"/></g></svg>',
  eu: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#d52b1e"/><path d="M0 0L30 20M30 0L0 20" stroke="#009b48" stroke-width="3"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="3"/></svg>'
};
