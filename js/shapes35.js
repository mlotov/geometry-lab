// js/shapes35.js — пакет 35: многогранники и наклонные тела.
import { G, box, tube } from './shape-kit.js';

const TAU = Math.PI * 2;

function prism(g, n, r, h, shift = [0, 0]) {
  const bot = [], top = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    bot.push(g.v(r * Math.cos(a), -h, r * Math.sin(a)));
    top.push(g.v(shift[0] + r * Math.cos(a), h, shift[1] + r * Math.sin(a)));
  }
  g.poly(bot, true);
  g.poly(top, true);
  for (let i = 0; i < n; i++) g.e(bot[i], top[i]);
}

export const WIREFRAME_PACK35 = {
  // 1. Семигранная призма
  heptagonal_prism: () => {
    const g = G();
    prism(g, 7, 1, 0.8);
    return g.out();
  },

  // 2. Восьмигранная бипирамида
  octagonal_bipyramid: () => {
    const g = G();
    const ring = g.circle(1, 0, 8);
    const top = g.v(0, 1.2, 0), bot = g.v(0, -1.2, 0);
    for (let i = 0; i < 8; i++) { g.e(ring[i], top); g.e(ring[i], bot); }
    return g.out();
  },

  // 3. Триакис-тетраэдр: пирамида на каждой грани тетраэдра
  triakis_tetrahedron: () => {
    const g = G();
    const base = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    const faces = [[1, 2, 3], [0, 3, 2], [0, 1, 3], [0, 2, 1]];
    const ids = base.map((p) => g.v(...p));
    for (const [a, b, c] of faces) {
      g.e(ids[a], ids[b]); g.e(ids[b], ids[c]); g.e(ids[c], ids[a]);
      const ctr = [0, 1, 2].map((k) => (base[a][k] + base[b][k] + base[c][k]) / 3);
      const len = Math.hypot(...ctr);
      const apex = g.v(...ctr.map((v) => (v / len) * 2.55));
      g.e(apex, ids[a]); g.e(apex, ids[b]); g.e(apex, ids[c]);
    }
    return g.out();
  },

  // 4. Триакис-октаэдр: пирамида на каждой грани октаэдра
  triakis_octahedron: () => {
    const g = G();
    const base = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const ids = base.map((p) => g.v(...p));
    for (const [a, b] of [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]])
      g.e(ids[a], ids[b]);
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
      const a = ids[sx > 0 ? 0 : 1], b = ids[sy > 0 ? 2 : 3], c = ids[sz > 0 ? 4 : 5];
      const apex = g.v(sx * 0.78, sy * 0.78, sz * 0.78);
      g.e(apex, a); g.e(apex, b); g.e(apex, c);
    }
    return g.out();
  },

  // 5. Наклонная пятигранная призма
  oblique_prism: () => {
    const g = G();
    prism(g, 5, 1, 0.8, [0.7, 0.45]);
    return g.out();
  },

  // 6. Скрученная антипризма
  twisted_antiprism: () => {
    const g = G();
    const n = 7;
    const bot = [], top = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      bot.push(g.v(Math.cos(a), -0.8, Math.sin(a)));
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.PI / n + 0.22;
      top.push(g.v(0.86 * Math.cos(a), 0.8, 0.86 * Math.sin(a)));
    }
    g.poly(bot, true);
    g.poly(top, true);
    for (let i = 0; i < n; i++) {
      g.e(bot[i], top[i]);
      g.e(bot[i], top[(i - 1 + n) % n]);
    }
    return g.out();
  },

  // 7. Октаэдр в кубе
  octa_in_cube: () => {
    const g = G();
    const cube = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) cube.push(g.v(x, y, z));
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]])
      g.e(cube[a], cube[b]);
    const r = 0.6;
    const oct = { xp: g.v(r, 0, 0), xn: g.v(-r, 0, 0), yp: g.v(0, r, 0), yn: g.v(0, -r, 0), zp: g.v(0, 0, r), zn: g.v(0, 0, -r) };
    for (const a of [oct.xp, oct.xn]) for (const b of [oct.yp, oct.yn, oct.zp, oct.zn]) g.e(a, b);
    for (const a of [oct.yp, oct.yn]) for (const b of [oct.zp, oct.zn]) g.e(a, b);
    for (let i = 0; i < 8; i++) {
      const sx = i & 4 ? 1 : -1, sy = i & 2 ? 1 : -1, sz = i & 1 ? 1 : -1;
      g.e(cube[i], sx > 0 ? oct.xp : oct.xn);
      g.e(cube[i], sy > 0 ? oct.yp : oct.yn);
      g.e(cube[i], sz > 0 ? oct.zp : oct.zn);
    }
    return g.out();
  },
};
