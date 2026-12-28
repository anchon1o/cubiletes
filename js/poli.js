// Dados que non son cubos: 4, 6, 8, 10, 12 e 20 caras. Xeometría, física e orientación.
import * as THREE from 'three';
import * as C from '../lib/cannon-es.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), F = (1 + Math.sqrt(5)) / 2, S1 = [-1, 1];
const VERT = {
  4: () => [V(1, 1, 1), V(-1, -1, 1), V(-1, 1, -1), V(1, -1, -1)],
  6: () => S1.flatMap(x => S1.flatMap(y => S1.map(z => V(x, y, z)))),
  8: () => S1.flatMap(s => [V(s, 0, 0), V(0, s, 0), V(0, 0, s)]),
  10: () => { const c = Math.cos(Math.PI / 5), h = (1 - c) / (1 + c); return [V(0, 1, 0), V(0, -1, 0), ...Array.from({ length: 10 }, (_, i) => V(Math.cos(i * Math.PI / 5), i % 2 ? h : -h, Math.sin(i * Math.PI / 5)))]; },
  12: () => [...S1.flatMap(x => S1.flatMap(y => S1.map(z => V(x, y, z)))), ...S1.flatMap(a => S1.flatMap(b => [V(0, a / F, b * F), V(a / F, b * F, 0), V(a * F, 0, b / F)]))],
  20: () => S1.flatMap(a => S1.flatMap(b => [V(0, a, b * F), V(a, b * F, 0), V(a * F, 0, b)]))
};
const RAIO = { 4: 1.02, 6: .9, 8: .92, 10: .9, 12: .84, 20: .9 };
function monta(n) {
  const vs = VERT[n](), R = Math.max(...vs.map(v => v.length())); vs.forEach(v => v.multiplyScalar(RAIO[n] / R));
  const caras = [], N = vs.length;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let k = j + 1; k < N; k++) {
    const nm = vs[j].clone().sub(vs[i]).cross(vs[k].clone().sub(vs[i])); if (nm.length() < 1e-6) continue; nm.normalize(); let d = nm.dot(vs[i]); if (d < 0) { nm.negate(); d = -d; }
    if (d < 1e-6 || vs.some(v => nm.dot(v) > d + 1e-4) || caras.some(c => c.n.dot(nm) > .9999)) continue;
    const ix = vs.map((v, q) => q).filter(q => Math.abs(nm.dot(vs[q]) - d) < 1e-4), c = ix.reduce((a, q) => a.add(vs[q]), V(0, 0, 0)).divideScalar(ix.length);
    const cima = n === 10 ? ix.find(q => q < 2) : ix[0], up = n === 6 ? vs[ix[0]].clone().add(vs[ix[1]]).multiplyScalar(.5).sub(c) : vs[cima].clone().sub(c); up.addScaledVector(nm, -up.dot(nm)).normalize(); if (n === 6) { const e = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].find(e => Math.abs(e.dot(nm)) < .1); up.copy(e); }
    const dr = up.clone().cross(nm); ix.sort((a, b) => { const g = q => { const p = vs[q].clone().sub(c); return Math.atan2(p.dot(up), p.dot(dr)); }; return g(a) - g(b); });
    const rad = Math.max(...ix.map(q => vs[q].distanceTo(c))), uv = ix.map(q => { const p = vs[q].clone().sub(c); return [.5 + p.dot(dr) / rad * .49, .5 + p.dot(up) / rad * .49]; }); caras.push({ n: nm, d, ix, c, up, uv });
  }
  const pos = [], nor = [], uvs = [], g = new THREE.BufferGeometry(); let ini = 0;
  caras.forEach((c, m) => { let q = 0; for (let i = 1; i < c.ix.length - 1; i++) for (const w of [0, i, i + 1]) { pos.push(...vs[c.ix[w]].toArray()); nor.push(...c.n.toArray()); uvs.push(...c.uv[w]); q++; } g.addGroup(ini, q, m); ini += q; });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return { n, vs, caras, geo: g, r: caras[0].d, R: RAIO[n] };
}
const feitos = {};
export const lados = tipo => tipo === 'cth' ? 12 : /^p\d+b?$/.test(tipo || '') ? parseInt(tipo.slice(1)) : 0;
export const poli = tipo => { const n = lados(tipo); return n ? feitos[n] = feitos[n] || monta(n) : null; };
// cara de arriba (nos de 4, o vértice de arriba) e canto de recta está
export function cume(p, q) {
  let m = -2, k = 0; if (p.n === 4) { let b = -2; p.caras.forEach(c => { b = Math.max(b, -c.n.clone().applyQuaternion(q).y); }); p.vs.forEach((v, i) => { const y = v.clone().applyQuaternion(q).y; if (y > m) { m = y; k = i; } }); return { k, m: b }; }
  p.caras.forEach((c, i) => { const y = c.n.clone().applyQuaternion(q).y; if (y > m) { m = y; k = i; } }); return { k, m };
}
export function recta(p, q) {
  const { k } = cume(p, q), ex = V(0, 1, 0);
  if (p.n === 4) { const c = p.caras.find(c => !c.ix.includes(k)), r = new THREE.Quaternion().setFromUnitVectors(c.n.clone().applyQuaternion(q), V(0, -1, 0)).multiply(q); let m = -2, w = null; p.caras.forEach(o => { if (o === c) return; const u = o.n.clone().applyQuaternion(r); if (u.z > m) { m = u.z; w = u; } }); return new THREE.Quaternion().setFromAxisAngle(ex, -Math.atan2(w.x, w.z)).multiply(r); }
  const c = p.caras[k], r = new THREE.Quaternion().setFromUnitVectors(c.n.clone().applyQuaternion(q), ex).multiply(q), u = c.up.clone().applyQuaternion(r); return new THREE.Quaternion().setFromAxisAngle(ex, Math.atan2(u.x, -u.z)).multiply(r);
}
// convexo só contra a mesa e as paredes; entre dados chocan esferas, que non se encaixan
export function corpo(b, p) {
  if (!p.cv) p.cv = [p.vs.map(v => new C.Vec3(v.x, v.y, v.z)), p.caras.map(c => c.ix.slice())];
  const s = new C.ConvexPolyhedron({ vertices: p.cv[0], faces: p.cv[1] }); s.collisionFilterGroup = 2; s.collisionFilterMask = 1; b.addShape(s);
  const e = new C.Sphere(p.R * .86); e.collisionFilterGroup = 4; e.collisionFilterMask = 4; b.addShape(e);
  const I = .4 * p.R * p.R * .75; b.inertia.set(I, I, I); b.invInertia.set(1 / I, 1 / I, 1 / I); b.updateInertiaWorld(true);
}
