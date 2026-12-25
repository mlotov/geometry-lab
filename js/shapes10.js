// js/shapes10.js — пакет 10: полиэдры и геометрические абстракции (12 фигур).
import { G, linkMin } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK10 = {
  truncated_octa: () => {
    const pts = [];
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    for (const p of perms) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          const vals = [0, s1, 2 * s2];
          pts.push([vals[p[0]], vals[p[1]], vals[p[2]]]);
        }
      }
    }
    return linkMin(pts);
  },

  truncated_cube: () => {
    const a = Math.SQRT2 - 1;
    const pts = [];
    for (let k = 0; k < 3; k++) {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          for (const sz of [-1, 1]) {
            pts.push([sx, sy, sz].map((s, i) => (i === k ? s * a : s)));
          }
        }
      }
    }
    return linkMin(pts);
  },

  square_antiprism: () => {
    const g = G();
    const top = [];
    const bot = [];
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      top.push(g.v(Math.cos(a), 0.5, Math.sin(a)));
    }
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + Math.PI / 4;
      bot.push(g.v(Math.cos(a), -0.5, Math.sin(a)));
    }
    g.poly(top, true);
    g.poly(bot, true);
    for (let i = 0; i < 4; i++) {
      g.e(top[i], bot[i]);
      g.e(top[(i + 1) % 4], bot[i]);
    }
    return g.out();
  },

  octagram: () => {
    const g = G();
    const L = [[], []];
    for (let l = 0; l < 2; l++) {
      const y = l ? 0.2 : -0.2;
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4);
        L[l].push(g.v(Math.cos(a), y, Math.sin(a)));
      }
      for (let i = 0; i < 8; i++) g.e(L[l][i], L[l][(i + 3) % 8]);
    }
    for (let i = 0; i < 8; i++) g.e(L[0][i], L[1][i]);
    return g.out();
  },

  hexagram: () => {
    const g = G();
    const ids = [];
    for (let k = 0; k < 6; k++) {
      const a = (TAU * k) / 6;
      ids.push(g.v(Math.cos(a), Math.sin(a), 0));
    }
    for (let k = 0; k < 6; k++) g.e(ids[k], ids[(k + 2) % 6]);
    return g.out();
  },

  dodecagram: () => {
    const g = G();
    const ids = [];
    for (let k = 0; k < 12; k++) {
      const a = (TAU * k) / 12;
      ids.push(g.v(Math.cos(a), Math.sin(a), 0));
    }
    for (let k = 0; k < 12; k++) g.e(ids[k], ids[(k + 5) % 12]);
    return g.out();
  },

  bipyramid: () => {
    const g = G();
    const ring = g.circle(1, 0, 6);
    const up = g.v(0, 1.2, 0);
    const dn = g.v(0, -1.2, 0);
    for (const id of ring) {
      g.e(id, up);
      g.e(id, dn);
    }
    return g.out();
  },

  tetra_spikes: () => {
    const g = G();
    const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    const id = V.map(p => g.v(p[0], p[1], p[2]));
    const ap = V.map(p => g.v(-0.8 * p[0], -0.8 * p[1], -0.8 * p[2]));
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) g.e(id[i], id[j]);
    }
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (i !== j) g.e(ap[i], id[j]);
      }
    }
    return g.out();
  },

  cube_spikes: () => {
    const g = G();
    const C = [];
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) C.push(g.v(x, y, z));
      }
    }
    for (let i = 0; i < 8; i++) {
      for (const b of [1, 2, 4]) {
        if ((i ^ b) > i) g.e(C[i], C[i ^ b]);
      }
    }
    for (let k = 0; k < 3; k++) {
      for (const s of [-1, 1]) {
        const apex = g.v(...[0, 1, 2].map(j => (j === k ? 1.7 * s : 0)));
        for (let i = 0; i < 8; i++) {
          const bits = [(i >> 2) & 1, (i >> 1) & 1, i & 1];
          const side = bits[k] ? 1 : -1;
          if (side === s) g.e(apex, C[i]);
        }
      }
    }
    return g.out();
  },

  triangular_prism: () => {
    const g = G();
    const top = g.circle(0.8, 0.7, 3);
    const bot = g.circle(0.8, -0.7, 3);
    for (let i = 0; i < 3; i++) g.e(top[i], bot[i]);
    return g.out();
  },

  zigzag_column: () => {
    const g = G();
    const rows = [];
    for (let k = 0; k < 6; k++) {
      const y = -1 + k * 0.4;
      const row = [];
      for (let i = 0; i < 8; i++) {
        const a = (TAU * i) / 8 + (k % 2 ? Math.PI / 8 : 0);
        const r = (i + k) % 2 ? 0.5 : 1;
        row.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
      }
      rows.push(row);
    }
    for (let k = 0; k < rows.length; k++) {
      for (let i = 0; i < 8; i++) {
        g.e(rows[k][i], rows[k][(i + 1) % 8]);
        if (k + 1 < rows.length) g.e(rows[k][i], rows[k + 1][i]);
      }
    }
    return g.out();
  },

  pent_pyramid: () => {
    const g = G();
    const base = g.circle(1, -0.6, 5);
    const apex = g.v(0, 1, 0);
    for (const id of base) g.e(id, apex);
    return g.out();
  },
};
