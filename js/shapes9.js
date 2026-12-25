// js/shapes9.js — пакет 9: природа и предметы (12 фигур).
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK9 = {
  leaf: () => {
    const g = G();
    const w = u => 0.45 * Math.pow(Math.sin(Math.PI * u), 0.8);
    g.curve(u => [w(u), 2 * u - 1, 0], 0, 1, 30);
    g.curve(u => [-w(u), 2 * u - 1, 0], 0, 1, 30);
    g.line([[0, -1], [0, 1]]);
    for (let k = 1; k <= 5; k++) {
      const u = k / 6;
      const y = 2 * u - 1;
      const ww = 0.7 * w(u);
      g.line([[0, y], [ww, y + 0.25]]);
      g.line([[0, y], [-ww, y + 0.25]]);
    }
    return g.out();
  },

  tulip: () => {
    const g = G();
    const rs = g.lathe([[0.06, -0.9], [0.25, -0.5], [0.45, 0], [0.5, 0.35], [0.42, 0.6]], 12);
    for (let i = 0; i < 12; i += 4) {
      const a = (TAU * i) / 12;
      const tip = g.v(0.28 * Math.cos(a), 0.95, 0.28 * Math.sin(a));
      g.e(rs[4][i], tip);
    }
    g.line([[0, -0.9], [0, -1.3]]);
    return g.out();
  },

  snowflake: () => {
    const g = G();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const c = Math.cos(a);
      const s = Math.sin(a);
      g.line([[0, 0], [c, s]]);
      for (const d of [-1, 1]) {
        const mx = 0.5 * c;
        const my = 0.5 * s;
        const b = a + (d * Math.PI) / 3;
        g.line([[mx, my], [mx + 0.3 * Math.cos(b), my + 0.3 * Math.sin(b)]]);
      }
      const tx = 0.8 * c;
      const ty = 0.8 * s;
      for (const d of [-1, 1]) {
        const b = a + (d * Math.PI) / 4;
        g.line([[tx, ty], [tx + 0.2 * Math.cos(b), ty + 0.2 * Math.sin(b)]]);
      }
    }
    return g.out();
  },

  hex_crystal: () => {
    const g = G();
    const bot = g.circle(0.5, -0.8, 6);
    const top = g.circle(0.5, 0.8, 6);
    for (let i = 0; i < 6; i++) g.e(bot[i], top[i]);
    const apex = g.v(0, 1.3, 0);
    for (let i = 0; i < 6; i++) g.e(top[i], apex);
    return g.out();
  },

  candle: () => {
    const g = G();
    g.lathe([[0.3, -1], [0.3, 0.2]], 16);
    g.lathe([[0.06, 0.2], [0.14, 0.45], [0.08, 0.7], [0.01, 0.9]], 10);
    g.line([[0, 0.2], [0, 0.26]]);
    return g.out();
  },

  house: () => {
    const g = G();
    const b = [g.v(-0.6, -0.6, -0.6), g.v(0.6, -0.6, -0.6), g.v(0.6, -0.6, 0.6), g.v(-0.6, -0.6, 0.6)];
    const t = [g.v(-0.6, 0.4, -0.6), g.v(0.6, 0.4, -0.6), g.v(0.6, 0.4, 0.6), g.v(-0.6, 0.4, 0.6)];
    g.poly(b, true);
    g.poly(t, true);
    for (let i = 0; i < 4; i++) g.e(b[i], t[i]);
    const A = g.v(-0.75, 0.95, 0);
    const B = g.v(0.75, 0.95, 0);
    g.e(A, B);
    g.e(A, t[0]);
    g.e(A, t[3]);
    g.e(B, t[1]);
    g.e(B, t[2]);
    const door = [
      g.v(-0.15, -0.6, 0.6), g.v(0.15, -0.6, 0.6),
      g.v(0.15, -0.1, 0.6), g.v(-0.15, -0.1, 0.6),
    ];
    g.poly(door, true);
    return g.out();
  },

  wagon_wheel: () => {
    const g = G();
    g.arc(0, 0, 0, 1, 0, TAU, 36, true);
    g.arc(0, 0, 0, 0.9, 0, TAU, 36, true);
    g.arc(0, 0, 0, 0.15, 0, TAU, 12, true);
    for (let k = 0; k < 12; k++) {
      const a = (TAU * k) / 12;
      g.line([
        [0.15 * Math.cos(a), 0.15 * Math.sin(a)],
        [0.9 * Math.cos(a), 0.9 * Math.sin(a)],
      ]);
    }
    return g.out();
  },

  sun: () => {
    const g = G();
    const prof = [];
    for (let i = 1; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 8;
      prof.push([0.7 * Math.cos(a), 0.7 * Math.sin(a)]);
    }
    g.lathe(prof, 20);
    const N = 18;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < N; k++) {
      const y = 1 - (2 * (k + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const th = golden * k;
      const dx = r * Math.cos(th);
      const dz = r * Math.sin(th);
      g.poly([
        g.v(0.8 * dx, 0.8 * y, 0.8 * dz),
        g.v(1.3 * dx, 1.3 * y, 1.3 * dz),
      ]);
    }
    return g.out();
  },

  kite: () => {
    const g = G();
    const T = g.v(0, 1, 0);
    const Bm = g.v(0, -0.8, 0);
    const L = g.v(-0.5, 0.2, 0);
    const R = g.v(0.5, 0.2, 0);
    g.e(T, L);
    g.e(L, Bm);
    g.e(Bm, R);
    g.e(R, T);
    g.e(T, Bm);
    g.e(L, R);
    g.poly([
      Bm, g.v(0.15, -1.0, 0), g.v(-0.1, -1.2, 0), g.v(0.05, -1.4, 0),
    ]);
    return g.out();
  },

  pentagonal_prism: () => {
    const g = G();
    const top = g.circle(0.7, 0.8, 5);
    const bot = g.circle(0.7, -0.8, 5);
    for (let i = 0; i < 5; i++) g.e(top[i], bot[i]);
    return g.out();
  },

  honeycomb: () => {
    const g = G();
    const s = 0.2;
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        if (Math.abs(q + r) > 2) continue;
        const cx = Math.sqrt(3) * s * (q + r / 2);
        const cy = 1.5 * s * r;
        const ids = [];
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          ids.push(g.v(cx + s * Math.cos(a), cy + s * Math.sin(a), 0));
        }
        g.poly(ids, true);
      }
    }
    return g.out();
  },

  ziggurat: () => {
    const g = G();
    const tiers = [[0.9, -1.0, -0.35], [0.65, -0.35, 0.3], [0.4, 0.3, 1.0]];
    for (const [h, y0, y1] of tiers) {
      const sq = y => [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]].map(p => g.v(...p));
      const b = sq(y0);
      const t = sq(y1);
      g.poly(b, true);
      g.poly(t, true);
      for (let i = 0; i < 4; i++) g.e(b[i], t[i]);
    }
    return g.out();
  },
};
