// js/shapes22.js — пакет 22: предметы. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// коробка по границам осей
const box = (g, x0, x1, y0, y1, z0, z1) => {
  const c = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) c.push(g.v(x, y, z));
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
  }
  return c;
};

// окружность в плоскости XZ на высоте y
const ringXZ = (g, n, r, cx, y, cz) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a)));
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

// плоский контур pts [x,y], выдавленный по z от z0 до z1
const prism = (g, pts, z0, z1) => {
  const b = pts.map(([x, y]) => g.v(x, y, z0));
  const t = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(b, true);
  g.poly(t, true);
  b.forEach((v, i) => g.e(v, t[i]));
};

// цилиндр по оси Y
const cyl = (g, n, r, y0, y1, cx = 0, cz = 0) => {
  const b = ringXZ(g, n, r, cx, y0, cz);
  const t = ringXZ(g, n, r, cx, y1, cz);
  for (let i = 0; i < n; i += 3) g.e(b[i], t[i]);
  return { b, t };
};

export const WIREFRAME_PACK22 = {
  syringe: () => {
    const g = G();
    cyl(g, 12, 0.16, -0.5, 0.7);
    cyl(g, 12, 0.07, 0.7, 1.05);
    ringXZ(g, 12, 0.22, 0, 1.05, 0);
    ringXZ(g, 12, 0.32, 0, -0.5, 0);
    cyl(g, 8, 0.02, -1.1, -0.5);
    return g.out();
  },

  magnet: () => {
    const g = G();
    prism(g, [[-1, 1], [-0.5, 1], [-0.5, -0.3], [0.5, -0.3], [0.5, 1], [1, 1], [1, -0.7], [-1, -0.7]], -0.4, 0.4);
    return g.out();
  },

  battery: () => {
    const g = G();
    box(g, -0.5, 0.5, -0.9, 0.9, -0.3, 0.3);
    box(g, -0.2, 0.2, 0.9, 1.05, -0.12, 0.12);
    g.e(g.v(-0.2, 0.3, 0.31), g.v(0.2, 0.3, 0.31));
    g.e(g.v(0, 0.1, 0.31), g.v(0, 0.5, 0.31));
    g.e(g.v(-0.2, -0.5, 0.31), g.v(0.2, -0.5, 0.31));
    return g.out();
  },

  padlock: () => {
    const g = G();
    box(g, -0.6, 0.6, -0.9, 0.1, -0.25, 0.25);
    const sh = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      sh.push([0.4 * Math.cos(a), 0.1 + 0.4 * Math.sin(a)]);
    }
    for (let i = 12; i >= 0; i--) {
      const a = (i / 12) * Math.PI;
      sh.push([0.25 * Math.cos(a), 0.1 + 0.25 * Math.sin(a)]);
    }
    prism(g, sh, -0.12, 0.12);
    ringXY(g, 8, 0.08, 0, -0.35, 0.26);
    return g.out();
  },

  headphones: () => {
    const g = G();
    for (const z of [-0.1, 0.1]) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = (Math.PI * i) / 24;
        pts.push(g.v(0.9 * Math.cos(a), 0.9 * Math.sin(a), z));
      }
      g.poly(pts);
    }
    for (const s of [-1, 1]) {
      const x = s * 0.9;
      box(g, x - 0.22, x + 0.22, -0.55, 0.15, -0.3, 0.3);
    }
    return g.out();
  },

  tuning_fork: () => {
    const g = G();
    box(g, -0.13, 0.13, -1, 0.1, -0.1, 0.1);
    box(g, -0.42, 0.42, 0.1, 0.25, -0.1, 0.1);
    box(g, -0.42, -0.14, 0.25, 1, -0.1, 0.1);
    box(g, 0.14, 0.42, 0.25, 1, -0.1, 0.1);
    return g.out();
  },

  metronome: () => {
    const g = G();
    prism(g, [[-0.6, -1], [0.6, -1], [0.3, 1], [-0.3, 1]], -0.4, 0.4);
    g.e(g.v(0, -0.85, 0.45), g.v(0.35, 0.55, 0.45));
    box(g, 0.25, 0.45, 0.4, 0.62, 0.38, 0.52);
    return g.out();
  },

  joystick: () => {
    const g = G();
    cyl(g, 16, 0.9, -1, -0.8);
    g.e(g.v(0, -0.8, 0), g.v(0.25, 0.55, 0.1));
    ringXZ(g, 16, 0.3, 0.25, 0.7, 0.1);
    ringXY(g, 16, 0.3, 0.25, 0.7, 0.1);
    return g.out();
  },

  radio_set: () => {
    const g = G();
    box(g, -1, 1, -0.6, 0.6, -0.4, 0.4);
    g.e(g.v(0.7, 0.6, 0), g.v(1, 1.5, 0));
    ringXY(g, 20, 0.35, -0.3, 0, 0.41);
    ringXY(g, 12, 0.1, 0.5, 0.3, 0.41);
    ringXY(g, 12, 0.1, 0.5, -0.2, 0.41);
    return g.out();
  },

  phone_slab: () => {
    const g = G();
    box(g, -0.5, 0.5, -1, 1, -0.06, 0.06);
    g.poly([[-0.38, -0.85], [0.38, -0.85], [0.38, 0.82], [-0.38, 0.82]]
      .map(([x, y]) => g.v(x, y, 0.07)), true);
    ringXY(g, 10, 0.05, 0, -0.93, 0.07);
    return g.out();
  },

  pen_nib: () => {
    const g = G();
    const c = cyl(g, 12, 0.12, -0.3, 1);
    const tip = g.v(0, -1, 0);
    for (let i = 0; i < 12; i += 3) g.e(tip, c.b[i]);
    ringXZ(g, 12, 0.13, 0, 0.4, 0);
    return g.out();
  },

  paperclip: () => {
    const g = G();
    const path = [[0.4, 1], [-0.4, 1], [-0.4, -0.7], [0.4, -0.7], [0.4, 0.6], [-0.2, 0.6], [-0.2, -0.3], [0.2, -0.3]];
    const A = path.map(([x, y]) => g.v(x, y, -0.08));
    const B = path.map(([x, y]) => g.v(x, y, 0.08));
    g.poly(A);
    g.poly(B);
    A.forEach((v, i) => g.e(v, B[i]));
    return g.out();
  },
};
