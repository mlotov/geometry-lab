import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

const ring = (g, n, r, y) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
  }
  return ids;
};

const box = (g, x0, x1, y0, y1, z0, z1) => {
  const c = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) c.push(g.v(x, y, z));
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
  }
  return c;
};

const ez = (g, pts, z0, z1) => {
  const a = pts.map(([x, y]) => g.v(x, y, z0));
  const b = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(a, true); g.poly(b, true);
  a.forEach((v, i) => g.e(v, b[i]));
};

// Пакет 12 — предметы
export const WIREFRAME_PACK12 = {
  ladder: () => {
    const g = G();
    const rails = [];
    for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) {
      const r = [];
      for (let k = 0; k <= 6; k++) r.push(g.v(x, -1 + k / 3, z));
      g.poly(r);
      rails.push(r);
    }
    for (let k = 0; k <= 6; k++) { g.e(rails[0][k], rails[2][k]); g.e(rails[1][k], rails[3][k]); }
    return g.out();
  },

  stairs: () => {
    const g = G();
    const p = [[-1, -1], [-0.6, -1], [-0.6, -0.6], [-0.2, -0.6], [-0.2, -0.2], [0.2, -0.2],
      [0.2, 0.2], [0.6, 0.2], [0.6, 0.6], [1, 0.6], [1, -1]];
    const a = p.map(([z, y]) => g.v(-0.6, y, z));
    const b = p.map(([z, y]) => g.v(0.6, y, z));
    g.poly(a, true); g.poly(b, true);
    a.forEach((v, i) => g.e(v, b[i]));
    return g.out();
  },

  chair: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.1, 0.1, -0.8, 0.8);
    box(g, -0.8, 0.8, 0.1, 1.1, -0.8, -0.65);
    for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) {
      box(g, x - 0.06, x + 0.06, -1, -0.1, z - 0.06, z + 0.06);
    }
    return g.out();
  },

  table: () => {
    const g = G();
    box(g, -1, 1, 0.5, 0.6, -0.7, 0.7);
    for (const x of [-0.9, 0.9]) for (const z of [-0.6, 0.6]) {
      box(g, x - 0.06, x + 0.06, -1, 0.5, z - 0.06, z + 0.06);
    }
    return g.out();
  },

  bookshelf: () => {
    const g = G();
    box(g, -1, -0.9, -1, 1, -0.4, 0.4);
    box(g, 0.9, 1, -1, 1, -0.4, 0.4);
    box(g, -0.9, 0.9, -1, 1, -0.45, -0.42);
    for (const y of [-0.95, 0, 0.95]) box(g, -0.9, 0.9, y - 0.05, y + 0.05, -0.4, 0.4);
    return g.out();
  },

  umbrella: () => {
    const g = G();
    const top = g.v(0, 1, 0);
    const rim = ring(g, 10, 1, 0.4);
    g.poly(rim, true);
    rim.forEach(v => g.e(top, v));
    const bot = g.v(0, -1, 0);
    g.e(top, bot);
    g.poly([bot, g.v(0.2, -1.15, 0), g.v(0.25, -1.3, 0), g.v(0.1, -1.4, 0)]);
    return g.out();
  },

  key: () => {
    const g = G();
    const head = [], hole = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      head.push(g.v(0.45 * Math.cos(a), 0.7 + 0.45 * Math.sin(a), 0));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      hole.push(g.v(0.2 * Math.cos(a), 0.7 + 0.2 * Math.sin(a), 0));
    }
    g.poly(head, true); g.poly(hole, true);
    const s1 = g.v(0, -0.6, 0), s2 = g.v(0, -1.05, 0);
    g.e(head[9], s1); g.e(s1, s2);
    g.poly([s1, g.v(0.3, -0.6, 0), g.v(0.3, -0.8, 0)]);
    g.poly([s2, g.v(0.2, -1.05, 0), g.v(0.2, -0.9, 0)]);
    return g.out();
  },

  anvil: () => {
    const g = G();
    box(g, -1, 1, 0.2, 0.6, -0.5, 0.5);
    box(g, -0.4, 0.4, -0.2, 0.2, -0.3, 0.3);
    box(g, -0.8, 0.8, -1, -0.2, -0.5, 0.5);
    return g.out();
  },

  bucket: () => {
    const g = G();
    const N = 12;
    const R = [[0.7, -1], [0.8, 0], [0.9, 1]].map(([r, y]) => ring(g, N, r, y));
    R.forEach(r => g.poly(r, true));
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) g.e(R[k][i], R[k + 1][i]);
    const hd = [];
    for (let k = 0; k <= 8; k++) {
      const a = (Math.PI * k) / 8;
      hd.push(g.v(-0.9 * Math.cos(a), 1 + 0.5 * Math.sin(a), 0));
    }
    g.poly(hd);
    return g.out();
  },

  spoon: () => {
    const g = G();
    const N = 16, bowl = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      bowl.push(g.v(0.35 * Math.cos(a), 0.7 + 0.55 * Math.sin(a), 0));
    }
    g.poly(bowl, true);
    g.poly([bowl[12], g.v(0, -0.5, 0), g.v(0.1, -0.8, 0), g.v(0, -1, 0)]);
    return g.out();
  },

  fork: () => {
    const g = G();
    const bots = [];
    for (const x of [-0.3, -0.1, 0.1, 0.3]) {
      const t = g.v(x, 0.9, 0), b = g.v(x, 0.4, 0);
      g.e(t, b);
      bots.push(b);
    }
    const mid = g.v(0, 0.4, 0);
    g.poly([bots[0], bots[1], mid, bots[2], bots[3]]);
    g.poly([mid, g.v(0.05, -0.5, 0), g.v(0, -1, 0)]);
    return g.out();
  },

  boat: () => {
    const g = G();
    ez(g, [[-1, 0.3], [1, 0.3], [0.7, -0.5], [-0.7, -0.5]], -0.4, 0.4);
    const top = g.v(0, 1.2, 0), base = g.v(0, 0.3, 0), c = g.v(0.7, 0.3, 0);
    g.e(base, top);
    g.poly([top, c, base]);
    return g.out();
  },

  beehive: () => {
    const g = G();
    const R = [[1, -0.9], [1, 0.2], [0.85, 0.6], [0.55, 0.95], [0.2, 1.1]]
      .map(([r, y]) => ring(g, 12, r, y));
    R.forEach(r => g.poly(r, true));
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < 12; i++) g.e(R[k][i], R[k + 1][i]);
    const apex = g.v(0, 1.2, 0);
    R[R.length - 1].forEach(v => g.e(v, apex));
    return g.out();
  },
};
