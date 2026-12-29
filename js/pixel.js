// Pel Píxel: converte calquera debuxo SVG da interface nun debuxo de píxeles gordos (mesma forma, sen suavizar)
const FEITO = new Map();
function letra(v) { // tamaño e cores que ten agora na páxina
  const r = v.getBoundingClientRect(), s = e => e && getComputedStyle(e), cs = s(v); let w = v.clientWidth || r.width, h = v.clientHeight || r.height; if (w < 6 || h < 6) return null;
  const a = s(v.querySelector('.a')), k = w > 100 ? 4 : w > 50 ? 3 : 2, n = Math.max(9, Math.round(w / k)), m = Math.max(9, Math.round(h / k)), neg = cs.getPropertyValue('--neg').trim() || cs.getPropertyValue('--bg').trim(), ac = a && a.fill !== 'none' ? a.fill : cs.getPropertyValue('--ac').trim();
  const c = v.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', n * 4); c.setAttribute('height', m * 4); c.removeAttribute('class'); c.setAttribute('style', 'color:' + cs.color);
  c.querySelectorAll('circle').forEach(o => { const R = +o.getAttribute('r') * .9, e = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const a of o.attributes) if (!/^(cx|cy|r)$/.test(a.name)) e.setAttribute(a.name, a.value); e.setAttribute('x', o.getAttribute('cx') - R); e.setAttribute('y', o.getAttribute('cy') - R); e.setAttribute('width', R * 2); e.setAttribute('height', R * 2); o.replaceWith(e); }); // puntos cadrados
  const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = `.c{fill:currentColor}.a{fill:${ac}}.b{fill:${neg}}.r{stroke:${ac};stroke-width:8;stroke-linecap:round}.l{stroke:${neg};stroke-width:1.6}`; c.prepend(st);
  return { src: new XMLSerializer().serializeToString(c), n, m };
}
function reduce(im, n, m) { // cada píxel queda coa cor que máis ocupa
  const q = document.createElement('canvas'); q.width = n * 4; q.height = m * 4; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n * 4, m * 4); const d = g.getImageData(0, 0, n * 4, m * 4).data;
  const o = document.createElement('canvas'); o.width = n; o.height = m; const x = o.getContext('2d'), r = x.createImageData(n, m);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const C = {}; let mel = '', mx = 0; for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { const p = ((j * 4 + y) * n * 4 + i * 4 + z) * 4, k = d[p + 3] < 70 ? 'x' : (d[p] >> 4) + ',' + (d[p + 1] >> 4) + ',' + (d[p + 2] >> 4) + ',' + (d[p + 3] >> 5); const e = C[k] = C[k] || { n: 0, p }; if (++e.n > mx) { mx = e.n; mel = k; } }
    const p = C[mel].p, t = (j * n + i) * 4; if (mel !== 'x') for (let z = 0; z < 4; z++) r.data[t + z] = d[p + z];
  }
  x.putImageData(r, 0, 0); return o.toDataURL();
}
const pon = (v, url) => { if (!v.isConnected) return; const i = document.createElement('img'); i.className = 'px'; i.alt = ''; i.draggable = false; i.src = url; v.replaceWith(i); };
export function pixeliza(raiz) {
  if (document.documentElement.dataset.pel !== 'pixel' || !raiz) return;
  const L = [...raiz.querySelectorAll('svg:not(.u):not([data-px])')].map(v => [v, letra(v)]);
  for (const [v, d] of L) {
    if (!d) continue; v.dataset.px = 1; const f = FEITO.get(d.src); if (typeof f === 'string') { pon(v, f); continue; } if (f) { f.push(v); continue; }
    const cola = [v]; FEITO.set(d.src, cola); const im = new Image(); im.onload = () => { try { const u = reduce(im, d.n, d.m); FEITO.set(d.src, u); cola.forEach(x => pon(x, u)); } catch (e) { FEITO.delete(d.src); } }; im.onerror = () => FEITO.delete(d.src); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.src);
  }
}
