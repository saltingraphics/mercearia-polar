// Escultor: mistura volumes (SDF com união suave) e gera uma malha orgânica única por "surface nets".
import { LITE } from './device.js';
import * as THREE from 'three';
const C = new THREE.Color(), E = new THREE.Euler(), Q = new THREE.Quaternion();
function prep(p) {
  C.set(p.c ?? 0xffffff); const o = { ...p, k: p.k ?? .08, cr: C.r, cg: C.g, cb: C.b };
  if (p.t !== 'c') { o.r = Array.isArray(p.r) ? p.r : [p.r, p.r, p.r]; o.rd = p.rd ?? .02; if (p.q) { Q.setFromEuler(E.set(...p.q)).invert(); const m = new THREE.Matrix4().makeRotationFromQuaternion(Q).elements; o.m = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; } }
  else { o.rb = p.rb ?? p.ra; o.d = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]]; o.l2 = o.d[0] ** 2 + o.d[1] ** 2 + o.d[2] ** 2 || 1e-6; }
  return o;
}
function dist(o, x, y, z) {
  if (o.t === 'c') { const ax = x - o.a[0], ay = y - o.a[1], az = z - o.a[2]; let h = (ax * o.d[0] + ay * o.d[1] + az * o.d[2]) / o.l2; h = h < 0 ? 0 : h > 1 ? 1 : h; const a = ax - o.d[0] * h, b = ay - o.d[1] * h, c = az - o.d[2] * h; return Math.sqrt(a * a + b * b + c * c) - (o.ra + (o.rb - o.ra) * h); }
  let px = x - o.p[0], py = y - o.p[1], pz = z - o.p[2]; if (o.m) { const m = o.m, a = m[0] * px + m[1] * py + m[2] * pz, b = m[3] * px + m[4] * py + m[5] * pz, c = m[6] * px + m[7] * py + m[8] * pz; px = a; py = b; pz = c; }
  const r = o.r;
  if (o.t === 'b') { const a = Math.abs(px) - r[0] + o.rd, b = Math.abs(py) - r[1] + o.rd, c = Math.abs(pz) - r[2] + o.rd; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - o.rd; }
  const ux = px / r[0], uy = py / r[1], uz = pz / r[2], k0 = Math.sqrt(ux * ux + uy * uy + uz * uz); if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]);
  const vx = ux / r[0], vy = uy / r[1], vz = uz / r[2]; return k0 * (k0 - 1) / Math.sqrt(vx * vx + vy * vy + vz * vz);
}
const col = [0, 0, 0];
function field(P, x, y, z, wantCol) {
  let d = 1e9;
  for (let i = 0; i < P.length; i++) {
    const o = P[i], e = dist(o, x, y, z), k = o.k;
    if (o.sub) { const h = Math.max(0, Math.min(1, .5 - .5 * (d + e) / k)); d = d * (1 - h) - e * h + k * h * (1 - h); if (wantCol && h > .5 && o.c !== undefined) { col[0] = o.cr; col[1] = o.cg; col[2] = o.cb; } continue; }
    if (i === 0) { d = e; if (wantCol) { col[0] = o.cr; col[1] = o.cg; col[2] = o.cb; } continue; }
    const h = Math.max(0, Math.min(1, .5 + .5 * (d - e) / k)); d = d * (1 - h) + e * h - k * h * (1 - h);
    if (wantCol && h > 0) { const s = o.hard ? (h > .5 ? 1 : 0) : h; col[0] += (o.cr - col[0]) * s; col[1] += (o.cg - col[1]) * s; col[2] += (o.cb - col[2]) * s; }
  }
  return d;
}
export function sculpt(prims, cell = .035, paint) { if (LITE) cell *= 1.3;
  const P = prims.map(prep), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], mk = P.reduce((q, o, i) => i && !o.sub ? Math.max(q, o.k) : q, 0); // folga para a união suave não ser cortada
  for (const o of P) if (!o.sub) for (let a = 0; a < 3; a++) {
    if (o.t === 'c') { lo[a] = Math.min(lo[a], o.a[a] - o.ra, o.b[a] - o.rb); hi[a] = Math.max(hi[a], o.a[a] + o.ra, o.b[a] + o.rb); }
    else { const r = o.m ? Math.max(...o.r) * (o.t === 'b' ? 1.5 : 1) : o.r[a]; lo[a] = Math.min(lo[a], o.p[a] - r); hi[a] = Math.max(hi[a], o.p[a] + r); }
  }
  for (let a = 0; a < 3; a++) { const m = cell * 2 + mk * .26; lo[a] -= m; hi[a] += m; }
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { let i = 0; while (i < nx) { const d = field(P, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); V[at(i, j, k)] = d; const skip = Math.floor(Math.abs(d) * .45 / cell); i++; for (let s = 1; s < skip && i < nx; s++, i++) V[at(i, j, k)] = d; } }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], cs = [], idx = [], ED = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = V[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of ED) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let x = lo[0] + (i + sx / n) * cell, y = lo[1] + (j + sy / n) * cell, z = lo[2] + (k + sz / n) * cell; const e = cell * .4;
    let gx, gy, gz; for (let it = 0; it < 2; it++) { gx = field(P, x + e, y, z) - field(P, x - e, y, z); gy = field(P, x, y + e, z) - field(P, x, y - e, z); gz = field(P, x, y, z + e) - field(P, x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!it) { const d = Math.max(-cell * .5, Math.min(cell * .5, field(P, x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; } }
    field(P, x, y, z, true); let c = [col[0], col[1], col[2]]; if (paint) c = paint(x, y, z, c, gx, gy, gz) || c;
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz); cs.push(c[0], c[1], c[2]);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[at(i, j, k)] < 0;
    if (s !== V[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
    if (s !== V[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
    if (s !== V[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}
export const rgb = h => { C.set(h); return [C.r, C.g, C.b]; };
export const mixc = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const sstep = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
