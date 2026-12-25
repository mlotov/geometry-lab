import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

const ring = (g, n, r, y, ph = 0) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = ph + (i / n) * TAU;
    ids.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
  }
  return ids;
};

const ext = (g, pts, h) => {
  const t = pts.map(([x, z]) => g.v(x, h, z));
  const b = pts.map(([x, z]) => g.v(x, -h, z));
  g.poly(t, true);
  g.poly(b, true);
  t.forEach((v, i) => g.e(v, b[i]));
  return { t, b };
};

// Пакет 11 — многогранники и призмы
export const WIREFRAME_PACK11 = {
  octagonal_prism: () => {
    const g = G();
    const t = ring(g, 8, 1, 0.8), b = ring(g, 8, 1, -0.8);
    g.poly(t, true); g.poly(b, true);
    t.forEach((v, i) => g.e(v, b[i]));
    return g.out();
  },

  hex_antiprism: () => {
    const g = G();
    const t = ring(g, 6, 1, 0.7), b = ring(g, 6, 1, -0.7, Math.PI / 6);
    g.poly(t, true); g.poly(b, true);
    for (let i = 0; i < 6; i++) { g.e(t[i], b[i]); g.e(b[i], t[(i + 1) % 6]); }
    return g.out();
  },

  hex_pyramid: () => {
    const g = G();
    const b = ring(g, 6, 1, -0.8);
    const a = g.v(0, 1, 0);
    g.poly(b, true);
    b.forEach(v => g.e(v, a));
    return g.out();
  },

  hex_bipyramid: () => {
    const g = G();
    const b = ring(g, 6, 1, 0);
    const t = g.v(0, 1.1, 0), s = g.v(0, -1.1, 0);
    g.poly(b, true);
    b.forEach(v => { g.e(v, t); g.e(v, s); });
    return g.out();
  },

  trapezohedron: () => {
    const g = G();
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      p.push(g.v(Math.cos(a), i % 2 ? -0.35 : 0.35, Math.sin(a)));
    }
    const T = g.v(0, 1.2, 0), B = g.v(0, -1.2, 0);
    p.forEach((v, i) => { g.e(v, p[(i + 1) % 10]); g.e(v, i % 2 ? B : T); });
    return g.out();
  },

  star_prism: () => {
    const g = G();
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 ? 0.45 : 1;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    ext(g, pts, 0.6);
    return g.out();
  },

  box: () => {
    const g = G();
    const c = [];
    for (const x of [-1.2, 1.2]) for (const y of [-0.7, 0.7]) for (const z of [-0.9, 0.9]) c.push(g.v(x, y, z));
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
      const d = i ^ j;
      if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
    }
    return g.out();
  },

  wedge: () => {
    const g = G();
    ext(g, [[-1, -1], [1, -1], [1, 1], [-1, 0]], 0.5);
    return g.out();
  },

  frustum: () => {
    const g = G();
    const b = [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].map(([x, z]) => g.v(x, -0.9, z));
    const t = [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]].map(([x, z]) => g.v(x, 0.9, z));
    g.poly(b, true); g.poly(t, true);
    b.forEach((v, i) => g.e(v, t[i]));
    return g.out();
  },

  cross_prism: () => {
    const g = G();
    const pts = [
      [-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35],
      [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35],
    ];
    ext(g, pts, 0.5);
    return g.out();
  },

  hollow_prism: () => {
    const g = G();
    const o = [], i2 = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      o.push([Math.cos(a), Math.sin(a)]);
      i2.push([0.6 * Math.cos(a), 0.6 * Math.sin(a)]);
    }
    const A = ext(g, o, 0.8), B = ext(g, i2, 0.8);
    A.t.forEach((v, k) => { g.e(v, B.t[k]); g.e(A.b[k], B.b[k]); });
    return g.out();
  },

  twisted_prism: () => {
    const g = G();
    const L = [], N = 10;
    for (let k = 0; k <= N; k++) {
      const y = -1 + (2 * k) / N, ph = ((Math.PI / 2) * k) / N;
      const ids = [];
      for (let j = 0; j < 4; j++) {
        const a = ph + Math.PI / 4 + (j * Math.PI) / 2;
        ids.push(g.v(0.8 * Math.cos(a), y, 0.8 * Math.sin(a)));
      }
      L.push(ids);
    }
    L.forEach(R => g.poly(R, true));
    for (let k = 0; k < N; k++) for (let j = 0; j < 4; j++) g.e(L[k][j], L[k + 1][j]);
    return g.out();
  },
};
