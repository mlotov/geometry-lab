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

// окружность в плоскости xy, замкнутая
const ringXY = (g, n, r, cx, cy, z) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  g.poly(ids, true);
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

// Пакет 16 — архитектура и инструменты
export const WIREFRAME_PACK16 = {
  suspension_bridge: () => {
    const g = G();
    const cable = x => 0.8 - 1.2 * (1 - (x * x) / 0.36);
    for (const z of [-0.25, 0.25]) {
      const deck = [];
      for (let k = 0; k <= 20; k++) deck.push(g.v(-1 + k / 10, -0.5, z));
      g.poly(deck);
      const cab = [];
      for (let k = 0; k <= 24; k++) {
        const x = -0.6 + (1.2 * k) / 24;
        cab.push(g.v(x, cable(x), z));
      }
      g.poly(cab);
      g.e(cab[0], g.v(-1, -0.5, z));
      g.e(cab[24], g.v(1, -0.5, z));
      for (let k = 2; k < 24; k += 2) g.e(cab[k], g.v(-0.6 + (1.2 * k) / 24, -0.5, z));
    }
    for (const tx of [-0.6, 0.6]) {
      g.e(g.v(tx, -0.9, -0.25), g.v(tx, 0.8, -0.25));
      g.e(g.v(tx, -0.9, 0.25), g.v(tx, 0.8, 0.25));
      g.e(g.v(tx, 0.8, -0.25), g.v(tx, 0.8, 0.25));
    }
    return g.out();
  },

  car: () => {
    const g = G();
    box(g, -1, 1, -0.5, 0.2, -0.45, 0.45);
    box(g, -0.5, 0.4, 0.2, 0.6, -0.4, 0.4);
    for (const wx of [-0.6, 0.6]) for (const wz of [-0.48, 0.48]) ringXY(g, 12, 0.25, wx, -0.5, wz);
    return g.out();
  },

  watchtower: () => {
    const g = G();
    box(g, -0.6, 0.6, -1, 0.6, -0.6, 0.6);
    const C = [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]];
    const rim = C.map(([x, z]) => {
      box(g, x - 0.12, x + 0.12, 0.6, 0.85, z - 0.12, z + 0.12);
      return g.v(x, 0.85, z);
    });
    g.poly(rim, true);
    const ap = g.v(0, 1.3, 0);
    rim.forEach(v => g.e(v, ap));
    return g.out();
  },

  skyscraper: () => {
    const g = G();
    box(g, -0.5, 0.5, -1, 0, -0.5, 0.5);
    box(g, -0.35, 0.35, 0, 0.6, -0.35, 0.35);
    box(g, -0.2, 0.2, 0.6, 0.9, -0.2, 0.2);
    g.e(g.v(0, 0.9, 0), g.v(0, 1.25, 0));
    return g.out();
  },

  torii: () => {
    const g = G();
    for (const x of [-0.7, 0.7]) box(g, x - 0.06, x + 0.06, -1, 0.6, -0.06, 0.06);
    box(g, -1.1, 1.1, 0.6, 0.75, -0.15, 0.15);
    box(g, -0.7, 0.7, 0.2, 0.3, -0.06, 0.06);
    return g.out();
  },

  amphitheater: () => {
    const g = G();
    const R = [];
    for (let k = 0; k < 5; k++) R.push(ring(g, 24, 0.5 + 0.2 * k, -0.8 + 0.25 * k));
    R.forEach(r => g.poly(r, true));
    for (let k = 0; k < 4; k++) for (let i = 0; i < 24; i += 3) g.e(R[k][i], R[k + 1][i]);
    return g.out();
  },

  well: () => {
    const g = G();
    const bot = ring(g, 16, 0.7, -1), top = ring(g, 16, 0.7, 0);
    g.poly(bot, true); g.poly(top, true);
    for (let i = 0; i < 16; i += 2) g.e(bot[i], top[i]);
    const p1 = g.v(-0.6, 0, 0), p2 = g.v(-0.6, 0.9, 0), p3 = g.v(0.6, 0.9, 0), p4 = g.v(0.6, 0, 0);
    g.e(p1, p2); g.e(p4, p3);
    g.poly([p2, g.v(0, 1.3, 0), p3]);
    return g.out();
  },

  satellite: () => {
    const g = G();
    box(g, -0.3, 0.3, -0.3, 0.3, -0.3, 0.3);
    box(g, 0.4, 1.2, -0.05, 0.05, -0.35, 0.35);
    box(g, -1.2, -0.4, -0.05, 0.05, -0.35, 0.35);
    const dish = ring(g, 12, 0.3, 0.6);
    g.poly(dish, true);
    const ap = g.v(0, 0.35, 0);
    dish.forEach(v => g.e(v, ap));
    return g.out();
  },

  hammer: () => {
    const g = G();
    box(g, -0.6, 0.6, 0.35, 0.7, -0.25, 0.25);
    box(g, -0.07, 0.07, -1, 0.4, -0.07, 0.07);
    return g.out();
  },

  wrench: () => {
    const g = G();
    box(g, -0.12, 0.12, -0.8, 0.8, -0.06, 0.06);
    ringXY(g, 6, 0.45, 0, 0.8, 0);
    ringXY(g, 6, 0.2, 0, 0.8, 0);
    ringXY(g, 6, 0.45, 0, -0.8, 0);
    ringXY(g, 6, 0.2, 0, -0.8, 0);
    return g.out();
  },

  carousel: () => {
    const g = G();
    const N = 16;
    const base = ring(g, N, 1, -0.8), mid = ring(g, N, 0.7, 0), top = ring(g, N, 1.1, 0.8);
    [base, mid, top].forEach(R => g.poly(R, true));
    for (let i = 0; i < N; i += 2) g.e(base[i], top[i]);
    const roof = g.v(0, 1.4, 0);
    top.forEach(v => g.e(v, roof));
    g.e(g.v(0, -0.8, 0), roof);
    return g.out();
  },

  roller_coaster: () => {
    const g = G();
    const pt = (u, s) => [-1 + 2 * u, -0.6 + 0.6 * Math.sin(4 * Math.PI * u) + 0.25 * u, 0.3 * Math.sin(2 * Math.PI * u) + s];
    const A = [], B = [];
    for (let k = 0; k <= 80; k++) {
      const u = k / 80;
      A.push(g.v(...pt(u, -0.12)));
      B.push(g.v(...pt(u, 0.12)));
    }
    g.poly(A); g.poly(B);
    for (let k = 0; k <= 80; k += 8) g.e(A[k], B[k]);
    for (let k = 0; k <= 80; k += 16) {
      const [x, , z] = pt(k / 80, -0.12);
      g.e(A[k], g.v(x, -1, z));
    }
    return g.out();
  },

  lamp_post: () => {
    const g = G();
    const base = ring(g, 10, 0.2, -1);
    g.poly(base, true);
    const top = g.v(0, 0.7, 0);
    g.e(g.v(0, -1, 0), top);
    const lamp = ring(g, 8, 0.25, 0.7);
    g.poly(lamp, true);
    const ap = g.v(0, 0.95, 0);
    lamp.forEach(v => g.e(v, ap));
    return g.out();
  },
};
