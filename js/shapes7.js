// js/shapes7.js — пакет 7: предметы и тела вращения (13 фигур).
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK7 = {
  cylinder: () => {
    const g = G();
    const rs = g.lathe([[1, -1], [1, -0.5], [1, 0], [1, 0.5], [1, 1]], 24);
    for (const ring of [rs[0], rs[4]]) {
      for (let i = 0; i < 12; i += 2) g.e(ring[i], ring[i + 12]);
    }
    return g.out();
  },

  cone: () => {
    const g = G();
    const rs = [g.circle(1, -1, 28), g.circle(0.66, -0.33, 28), g.circle(0.33, 0.33, 28)];
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 28; i += 2) g.e(rs[k][i], rs[k + 1][i]);
    }
    const apex = g.v(0, 1, 0);
    for (let i = 0; i < 28; i += 2) g.e(rs[2][i], apex);
    return g.out();
  },

  capsule: () => {
    const g = G();
    const prof = [];
    for (let i = 1; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
      prof.push([0.4 * Math.cos(a), -0.6 + 0.4 * Math.sin(a)]);
    }
    for (let i = 0; i <= 5; i++) {
      const a = (i / 6) * (Math.PI / 2);
      prof.push([0.4 * Math.cos(a), 0.6 + 0.4 * Math.sin(a)]);
    }
    g.lathe(prof, 20);
    return g.out();
  },

  anchor: () => {
    const g = G();
    g.line([[0, 0.9], [0, -0.8]]);
    g.arc(0, 1.1, 0, 0.2, 0, TAU, 14, true);
    g.line([[-0.6, 0.5], [0.6, 0.5]]);
    for (const s of [-1, 1]) {
      g.line([[0, -0.8], [s * 0.5, -0.95], [s * 0.85, -0.6], [s * 0.9, -0.2]]);
    }
    return g.out();
  },

  cactus: () => {
    const g = G();
    const tube = (cx, y0, y1, r) => {
      const a = g.circle(r, y0, 10, cx, 0);
      const b = g.circle(r, y1, 10, cx, 0);
      for (let i = 0; i < 10; i += 2) g.e(a[i], b[i]);
    };
    tube(0, -1, 1, 0.22);
    g.line([[0.2, 0], [0.5, 0]]);
    tube(0.5, 0, 0.6, 0.13);
    g.line([[-0.2, 0.3], [-0.5, 0.3]]);
    tube(-0.5, 0.3, 0.9, 0.13);
    return g.out();
  },

  pine: () => {
    const g = G();
    const tier = (yb, rb, h) => {
      const ring = g.circle(rb, yb, 16);
      const apex = g.v(0, yb + h, 0);
      for (let i = 0; i < 16; i += 4) g.e(ring[i], apex);
    };
    tier(-0.6, 0.75, 0.7);
    tier(-0.1, 0.55, 0.6);
    tier(0.35, 0.36, 0.5);
    g.line([[0, -1], [0, -0.6]]);
    return g.out();
  },

  dome: () => {
    const g = G();
    const rings = [];
    for (let k = 0; k < 6; k++) {
      const phi = (k * Math.PI) / 12;
      rings.push(g.circle(Math.cos(phi), Math.sin(phi), 24));
    }
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let i = 0; i < 24; i += 3) g.e(rings[k][i], rings[k + 1][i]);
    }
    const top = g.v(0, 1, 0);
    for (let i = 0; i < 24; i += 3) g.e(rings[5][i], top);
    return g.out();
  },

  hypotrochoid: () => {
    const g = G();
    g.curve(
      t => [
        (3 * Math.cos(t) + 2 * Math.cos(1.5 * t)) / 5,
        0.4 * Math.sin(3 * t),
        (3 * Math.sin(t) - 2 * Math.sin(1.5 * t)) / 5,
      ],
      0, 4 * Math.PI, 300, true,
    );
    return g.out();
  },

  armillary: () => {
    const g = G();
    g.arc(0, 0, 0, 1, 0, TAU, 48, true);
    g.circle(1, 0, 48);
    g.curve(a => [0, Math.cos(a), Math.sin(a)], 0, TAU, 48, true);
    g.curve(a => [Math.sin(a) * 0.7071, Math.cos(a), Math.sin(a) * 0.7071], 0, TAU, 48, true);
    return g.out();
  },

  paper_plane: () => {
    const g = G();
    const N = g.v(0, 0.1, 1);
    const L = g.v(-0.9, 0, -0.9);
    const R = g.v(0.9, 0, -0.9);
    const C = g.v(0, 0.05, -0.3);
    const B = g.v(0, 0.25, -0.9);
    for (const [a, b] of [[N, L], [N, R], [N, C], [L, C], [R, C], [L, B], [R, B], [C, B], [N, B]]) {
      g.e(a, b);
    }
    return g.out();
  },

  bottle: () => {
    const g = G();
    g.lathe([[0.3, -1], [0.55, -0.7], [0.55, 0.1], [0.25, 0.45], [0.25, 1]], 20);
    return g.out();
  },

  lantern: () => {
    const g = G();
    g.lathe([[0.3, -0.9], [0.6, -0.4], [0.8, 0], [0.6, 0.4], [0.3, 0.9]], 20);
    g.line([[0, 0.9], [0, 1.1]]);
    g.line([[0, -0.9], [0, -1.05]]);
    return g.out();
  },

  cup: () => {
    const g = G();
    g.lathe([[0.4, -0.6], [0.5, -0.2], [0.6, 0.4]], 24);
    g.arc(0.5, 0.1, 0, 0.3, -Math.PI / 2, Math.PI / 2, 12);
    return g.out();
  },
};
