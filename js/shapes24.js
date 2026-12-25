// js/shapes24.js — пакет 24: предметы, архитектура, животные. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// окружность в плоскости XZ на высоте y, rz — радиус по z (эллипс)
const ringXZ = (g, n, r, cx, y, cz, rz = r) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + rz * Math.sin(a)));
  }
  g.poly(ids, true);
  return ids;
};

// окружность в плоскости XY на глубине z
const ringXY = (g, n, r, cx, cy, z) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  g.poly(ids, true);
  return ids;
};

// коробка по границам осей; индекс = xi*4 + yi*2 + zi
const box = (g, x0, x1, y0, y1, z0, z1) => {
  const c = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) c.push(g.v(x, y, z));
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
  }
  return c;
};

// плоский контур pts [x,y], выдавленный по z от z0 до z1
const prism = (g, pts, z0, z1) => {
  const b = pts.map(([x, y]) => g.v(x, y, z0));
  const t = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(b, true);
  g.poly(t, true);
  b.forEach((v, i) => g.e(v, t[i]));
};

// тело вращения по профилю [[r, y], ...]
const lathe = (g, prof, n) => {
  const rings = prof.map(([r, y]) => ringXZ(g, n, r, 0, y, 0));
  for (let k = 0; k + 1 < rings.length; k++) {
    for (let i = 0; i < n; i += 2) g.e(rings[k][i], rings[k + 1][i]);
  }
  return rings;
};

export const WIREFRAME_PACK24 = {
  pyramid_stack: () => {
    const g = G();
    box(g, -1, 1, -1, -0.4, -1, 1);
    box(g, -0.7, 0.7, -0.4, 0.2, -0.7, 0.7);
    const top = box(g, -0.4, 0.4, 0.2, 0.7, -0.4, 0.4);
    const apex = g.v(0, 1.2, 0);
    [top[2], top[3], top[6], top[7]].forEach((i) => g.e(apex, i));
    return g.out();
  },

  arrow_up: () => {
    const g = G();
    prism(g, [[-0.3, -1], [0.3, -1], [0.3, 0.1], [0.8, 0.1], [0, 1], [-0.8, 0.1], [-0.3, 0.1]], -0.15, 0.15);
    return g.out();
  },

  stone_arch: () => {
    const g = G();
    const pts = [[-1, -1]];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI - (Math.PI * i) / 20;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    pts.push([1, -1], [0.6, -1]);
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20;
      pts.push([0.6 * Math.cos(a), 0.6 * Math.sin(a)]);
    }
    pts.push([-0.6, -1]);
    prism(g, pts, -0.3, 0.3);
    return g.out();
  },

  bean: () => {
    const g = G();
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * TAU;
      pts.push([0.95 * Math.cos(t), 0.55 * Math.sin(t) - 0.22 * Math.sin(2 * t)]);
    }
    prism(g, pts, -0.25, 0.25);
    return g.out();
  },

  pillar_row: () => {
    const g = G();
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.45;
      const b = ringXZ(g, 10, 0.14, x, -0.8, 0);
      const t = ringXZ(g, 10, 0.14, x, 0.8, 0);
      for (let i = 0; i < 10; i += 3) g.e(b[i], t[i]);
    }
    box(g, -1.1, 1.1, -0.95, -0.8, -0.25, 0.25);
    box(g, -1.1, 1.1, 0.8, 0.95, -0.25, 0.25);
    return g.out();
  },

  ring_gem: () => {
    const g = G();
    const rim = ringXZ(g, 36, 1, 0, -0.9, 0);
    const gi = ringXZ(g, 6, 0.3, 0, -0.1, 0);
    const top = g.v(0, 0.5, 0);
    const bot = g.v(0, -0.4, 0);
    for (let k = 0; k < 6; k++) {
      g.e(top, gi[k]);
      g.e(bot, gi[k]);
      g.e(gi[k], rim[k * 6]);
    }
    return g.out();
  },

  clock_tower: () => {
    const g = G();
    box(g, -0.5, 0.5, -1, 0.4, -0.5, 0.5);
    const b2 = box(g, -0.3, 0.3, 0.4, 0.9, -0.3, 0.3);
    const apex = g.v(0, 1.4, 0);
    [b2[2], b2[3], b2[6], b2[7]].forEach((i) => g.e(apex, i));
    ringXY(g, 16, 0.2, 0, 0.65, 0.31);
    g.e(g.v(0, 0.65, 0.31), g.v(0, 0.82, 0.31));
    g.e(g.v(0, 0.65, 0.31), g.v(0.12, 0.65, 0.31));
    return g.out();
  },

  knight: () => {
    const g = G();
    prism(g, [
      [-0.5, -1], [0.5, -1], [0.5, -0.4], [0.25, 0], [0.5, 0.5],
      [0.3, 1.0], [-0.2, 1.05], [-0.6, 0.5], [-0.35, 0], [-0.5, -0.4],
    ], -0.22, 0.22);
    return g.out();
  },

  owl: () => {
    const g = G();
    lathe(g, [[0.35, -0.9], [0.6, -0.35], [0.65, 0.3], [0.5, 0.8], [0.25, 1.0]], 14);
    ringXY(g, 12, 0.18, -0.22, 0.55, 0.6);
    ringXY(g, 12, 0.18, 0.22, 0.55, 0.6);
    g.poly([g.v(-0.45, 0.9, 0), g.v(-0.3, 1.3, 0), g.v(-0.12, 0.95, 0)]);
    g.poly([g.v(0.45, 0.9, 0), g.v(0.3, 1.3, 0), g.v(0.12, 0.95, 0)]);
    return g.out();
  },

  crab: () => {
    const g = G();
    const body = ringXZ(g, 24, 0.85, 0, 0, 0, 0.55);
    const dome = ringXZ(g, 24, 0.5, 0, 0.15, 0, 0.35);
    for (let i = 0; i < 24; i += 4) g.e(body[i], dome[i]);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const z = (k - 1) * 0.25;
        g.e(g.v(s * 0.85, -0.05, z), g.v(s * 1.3, -0.35, z * 1.4));
      }
      g.e(g.v(s * 0.85, 0.05, 0.5), g.v(s * 1.2, 0.1, 0.8));
      g.poly([g.v(s * 1.2, 0.1, 0.8), g.v(s * 1.45, 0.25, 0.85), g.v(s * 1.2, 0.2, 0.6)]);
      g.e(g.v(s * 0.25, 0.2, 0.3), g.v(s * 0.25, 0.55, 0.3));
      ringXZ(g, 8, 0.07, s * 0.25, 0.58, 0.3);
    }
    return g.out();
  },

  balloon: () => {
    const g = G();
    lathe(g, [[0.02, 1.2], [0.5, 0.95], [0.8, 0.4], [0.8, -0.2], [0.5, -0.7]], 16);
    const basket = box(g, -0.25, 0.25, -1.15, -0.9, -0.25, 0.25);
    const corners = [basket[2], basket[3], basket[6], basket[7]];
    corners.forEach((c, k) => {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      g.e(g.v(0.5 * Math.cos(a), -0.7, 0.5 * Math.sin(a)), c);
    });
    return g.out();
  },

  horseshoe: () => {
    const g = G();
    const A0 = -Math.PI / 2 + 0.4;
    const span = TAU - 0.8;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = A0 + (i / 24) * span;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    for (let i = 24; i >= 0; i--) {
      const a = A0 + (i / 24) * span;
      pts.push([0.6 * Math.cos(a), 0.6 * Math.sin(a)]);
    }
    prism(g, pts, -0.15, 0.15);
    return g.out();
  },
};
