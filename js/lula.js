// Lula ladra e o peixe-espada que serve para bater nela.
import * as THREE from 'three';
import { sculpt } from './sculpt.js';
import { mesh, grp, mat, sph, cyl, tor, rbox, smooth, wet, plush } from './models.js';
const G = {}, once = (k, f) => G[k] || (G[k] = f()), S = Math.sin, K = Math.cos, PI = Math.PI;
const SK = 0x8a4fc0, SK2 = 0xe0a6e8, DK = 0x5b2f8c;

export function sword() { // segurado pelo rabo, bico para cima (+y)
  const g = grp(mesh(once('sw', () => sculpt([
    { t: 'c', a: [0, .1, 0], b: [0, .3, 0], ra: .045, rb: .09, c: 0x2c5f94 }, { t: 'e', p: [0, .56, 0], r: [.105, .36, .15], c: 0x3f86c4, k: .08 },
    { t: 'c', a: [0, .84, .01], b: [0, 1.0, .01], ra: .085, rb: .04, c: 0x3f86c4, k: .06 }, { t: 'c', a: [0, .96, .01], b: [0, 1.62, .015], ra: .036, rb: .008, c: 0xdfe9f2, k: .03 },
    { t: 'e', p: [0, .6, -.2], r: [.018, .13, .13], q: [.5, 0, 0], c: 0x234a78, k: .03 }, { t: 'e', p: [0, .05, .1], r: [.02, .06, .15], q: [.5, 0, 0], c: 0x234a78, k: .03 }, { t: 'e', p: [0, .05, -.1], r: [.02, .06, .15], q: [-.5, 0, 0], c: 0x234a78, k: .03 },
    { t: 'e', p: [.1, .66, .07], r: [.07, .1, .015], q: [0, 0, -.7], c: 0x234a78, k: .03 }, { t: 'e', p: [-.1, .66, .07], r: [.07, .1, .015], q: [0, 0, .7], c: 0x234a78, k: .03 }], .016,
    (x, y, z, c) => y > .16 && y < .95 && z > .055 ? [c[0] + (.92 - c[0]) * .75, c[1] + (.95 - c[1]) * .75, c[2] + (1 - c[2]) * .75] : c)), wet));
  for (const s of [-1, 1]) g.add(mesh(sph(.032, 14), mat(0xffffff, .2), s * .068, .83, .045), mesh(sph(.019, 12), mat(0x10141f, .1), s * .088, .835, .055));
  return g;
}

const joint = (j, tip) => once('tj' + j, () => { const r0 = .1 - j * .018, r1 = tip ? .02 : .1 - (j + 1) * .018; return sculpt([{ t: 'c', a: [0, 0, 0], b: [0, -.26, 0], ra: r0, rb: r1, c: SK }, ...[.06, .15, .23].map(y => ({ t: 'e', p: [r0 * .78 * (1 - y), -y, 0], r: [.022, .03, .03], c: SK2, k: .012 }))], .02); });
export class Lula {
  constructor() {
    this.g = grp(); this.b = grp(); this.g.add(this.b); this.t = 0; this.h = 2.1; this.up = 0; this.hit = 0;
    const head = grp(); this.head = head; this.b.add(head); head.position.y = .55;
    head.add(mesh(once('lh', () => sculpt([{ t: 'e', p: [0, .1, 0], r: [.36, .3, .34], c: SK }, { t: 'c', a: [0, .3, -.02], b: [0, .95, -.1], ra: .34, rb: .2, c: SK, k: .12 }, { t: 'c', a: [0, .95, -.1], b: [0, 1.3, -.16], ra: .2, rb: .035, c: DK, k: .1 },
      { t: 'e', p: [.27, 1, -.12], r: [.24, .2, .035], q: [0, 0, -.5], c: DK, k: .07 }, { t: 'e', p: [-.27, 1, -.12], r: [.24, .2, .035], q: [0, 0, .5], c: DK, k: .07 }], .03,
      (x, y, z, c) => { const s = S(x * 21 + 2) * S(y * 17 + z * 9) * S(z * 19 + 1); return s > .42 && y > .25 ? [c[0] * .72, c[1] * .6, c[2] * .85] : c; })), smooth));
    // máscara de ladrão, com nó atrás
    head.add(mesh(once('lm', () => sculpt([{ t: 'e', p: [0, .22, 0], r: [.392, .12, .378], c: 0x15171f }], .02)), plush), mesh(rbox(.1, .3, .03, .012), mat(0x15171f, .9), -.07, .1, -.38, .35, 0, .25), mesh(rbox(.1, .26, .03, .012), mat(0x15171f, .9), .07, .12, -.38, .35, 0, -.3));
    this.eyes = [-1, 1].map(s => grp(mesh(sph(.115, 24), mat(0xfffdf4, .15), 0, 0, 0, 0, 0, 0, [1, 1, .55]), mesh(sph(.055, 16), mat(0x10141f, .08), 0, 0, .05), mesh(sph(.018, 8), mat(0xffffff, .1, 0, 1), .02, .03, .1)));
    this.eyes.forEach((e, i) => { e.position.set(i ? .16 : -.16, .23, .34); e.rotation.y = i ? .3 : -.3; head.add(e); });
    this.brow = [-1, 1].map(s => mesh(rbox(.2, .045, .05, .015), mat(DK, .7), s * .16, .37, .37, 0, s * .3, s * .42)); head.add(...this.brow);
    this.arms = Array.from({ length: 8 }, (_, i) => { const root = grp(); root.position.set(S((i + .5) * PI / 4) * .2, .5, K((i + .5) * PI / 4) * .2); root.rotation.y = (i + .5) * PI / 4 - PI / 2; let p = root; const J = []; for (let j = 0; j < 4; j++) { const q = grp(mesh(joint(j, j === 3), smooth)); q.position.y = j ? -.25 : 0; p.add(q); J.push(q); p = q; } this.b.add(root); return J; });
    // saco do roubo
    this.bag = grp(mesh(once('sc', () => sculpt([{ t: 'e', p: [0, .24, 0], r: [.29, .27, .27], c: 0xb98a4e }, { t: 'c', a: [0, .45, 0], b: [0, .6, 0], ra: .08, rb: .14, c: 0xa87840, k: .08 }], .025)), plush), mesh(tor(.1, .025), mat(0x6b482f, .8), 0, .49, 0, PI / 2), mesh(cyl(.1, .1, .02, 24), mat(0xffc83a, .25, .9), 0, .25, .27, PI / 2)); this.bag.position.set(.1, .5, -.55); this.bag.rotation.x = -.25; this.bag.visible = false; this.b.add(this.bag);
    this.g.scale.setScalar(1.2);
  }
  setHold() { }
  update(dt, o) { // o: st, move, loot, stun
    this.t += dt; const t = this.t, up = o.st === 'up' ? Math.min(1, this.up + dt * .8) : 1; this.up = up; this.hit = Math.max(0, this.hit - dt); const ko = o.st === 'ko', w = o.move ? 1 : 0, a = t * (o.st === 'out' ? 12 : 8);
    this.b.position.y = -1.9 * (1 - up) ** 2 + Math.abs(S(a * .5)) * .07 * w; const q = this.hit > 0 ? S(this.hit * 40) * .16 * this.hit * 3 : 0, br = S(t * 3) * .03; this.head.scale.set(1 + br - q, 1 - br + q, 1 + br - q); this.head.rotation.x = .1 * w + S(t * 2.1) * .04; this.head.rotation.z = S(a * .5) * .07 * w;
    this.b.rotation.y = ko ? this.b.rotation.y + dt * 14 : 0; if (ko) { this.b.position.y = -.9 * Math.max(0, 1 - o.t / 1.2); this.head.rotation.z = S(t * 9) * .3; }
    this.eyes.forEach((e, i) => { e.scale.y = o.stun || ko ? .25 : S(t * .9) > .985 ? .1 : 1; }); this.bag.visible = !!o.loot; this.bag.rotation.z = S(a * .5) * .16 * w;
    const REST = [1.05, -.32, -.28, .75]; this.arms.forEach((J, i) => { const front = i === 7 || i === 0, gr = o.st === 'grab' && (front || i === 1 || i === 6); J.forEach((q, j) => { const wv = S(a + i * 2.1 - j * .8) * (w ? .24 : .1) + S(t * 2.3 + i + j) * .05; const base = gr ? [1.75, .15, -.35 + S(t * 9 + i) * .5, -.7][j] : ko ? [1.5, .3, .4, .5][j] : REST[j]; q.rotation.z += (base + wv - q.rotation.z) * Math.min(1, dt * 9); q.rotation.x = S(a * .7 + i * 1.3 + j) * .1 * w; }); });
  }
}
