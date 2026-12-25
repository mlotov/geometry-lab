import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// окружность в плоскости XZ на высоте y, замкнутая
const ringAt = (g, n, r, cx, y, cz) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a)));
  }
  g.poly(ids, true);
  return ids;
};

// окружность в плоскости XY, замкнутая
const ringXY = (g, n, r, cx, cy, z) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  g.poly(ids, true);
  return ids;
};

// окружность в плоскости YZ при x, замкнутая
const ringYZ = (g, n, r, x) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(x, r * Math.cos(a), r * Math.sin(a)));
  }
  g.poly(ids, true);
  return ids;
};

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

// сетка nu x nv точек fn(u, v), cu/cv — замкнутость
const grid = (g, nu, nv, fn, cu = false, cv = false) => {
  const P = [];
  for (let i = 0; i < nu; i++) {
    const row = [], u = cu ? i / nu : i / (nu - 1);
    for (let j = 0; j < nv; j++) {
      const v = cv ? j / nv : j / (nv - 1);
      const [x, y, z] = fn(u, v);
      row.push(g.v(x, y, z));
    }
    P.push(row);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (j + 1 < nv || cv) g.e(P[i][j], P[i][(j + 1) % nv]);
    if (i + 1 < nu || cu) g.e(P[i][j], P[(i + 1) % nu][j]);
  }
  return P;
};

// тело вращения: prof(v) -> [r, y], v от 0 до 1
const lathe = (g, prof, n = 16, m = 10) =>
  grid(g, n, m, (u, v) => {
    const [r, y] = prof(v);
    return [r * Math.cos(u * TAU), y, r * Math.sin(u * TAU)];
  }, true, false);

// плоский контур pts, выдавленный по z от z0 до z1
const ez = (g, pts, z0, z1) => {
  const a = pts.map(([x, y]) => g.v(x, y, z0));
  const b = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(a, true); g.poly(b, true);
  a.forEach((v, i) => g.e(v, b[i]));
};

// Пакет 18 — разное
export const WIREFRAME_PACK18 = {
  starfish: () => {
    const g = G();
    const R = t => 0.35 + 0.65 * Math.abs(Math.cos(2.5 * t)) ** 0.7;
    const Y = t => 0.12 * Math.cos(5 * t);
    g.curve(t => [R(t) * Math.cos(t), Y(t), R(t) * Math.sin(t)], 0, TAU, 200, true);
    g.curve(t => [0.3 * Math.cos(t), 0.12, 0.3 * Math.sin(t)], 0, TAU, 40, true);
    const c = g.v(0, 0.12, 0);
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * TAU;
      g.e(c, g.v(R(t) * Math.cos(t), Y(t), R(t) * Math.sin(t)));
    }
    return g.out();
  },

  bowtie: () => {
    const g = G();
    const apex = g.v(0, 0, 0);
    for (const s of [-1, 1]) {
      const base = ringYZ(g, 12, 0.6, s * 1.1);
      base.forEach(v => g.e(v, apex));
    }
    return g.out();
  },

  dice: () => {
    const g = G();
    box(g, -0.6, 0.6, -0.6, 0.6, -0.6, 0.6);
    const h = 0.07, Y = 0.61;
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [0, 0], [-0.3, 0.3], [0.3, 0.3]]) {
      g.poly([g.v(x - h, Y, z - h), g.v(x + h, Y, z - h), g.v(x + h, Y, z + h), g.v(x - h, Y, z + h)], true);
    }
    return g.out();
  },

  ring: () => {
    const g = G();
    const o = ringAt(g, 36, 1.0, 0, 0, 0);
    const i2 = ringAt(g, 36, 0.6, 0, 0, 0);
    for (let k = 0; k < 36; k += 3) g.e(o[k], i2[k]);
    return g.out();
  },

  cloud: () => {
    const g = G();
    const lumps = [[0, 0, 0, 0.55], [-0.55, -0.15, 0.1, 0.45], [0.55, -0.1, -0.05, 0.5], [0.15, 0.35, 0, 0.45]];
    for (const [cx, cy, cz, r] of lumps) {
      ringXY(g, 14, r, cx, cy, cz);
      for (const k of [-0.5, 0, 0.5]) {
        const rr = r * Math.sqrt(1 - k * k);
        ringAt(g, 12, rr, cx, cy + k * r, cz);
      }
    }
    return g.out();
  },

  lightning: () => {
    const g = G();
    const xs = [0, 0.35, -0.2, 0.4, -0.15, 0.3, -0.35, 0.1, -0.05];
    const n = xs.length;
    const ids = xs.map((x, i) => g.v(x, 1 - (2 * i) / (n - 1), 0.1 * Math.sin(i * 2.1)));
    g.poly(ids);
    const b1 = g.v(0.9, -0.1, 0.25), b2 = g.v(0.6, -0.5, 0.2);
    g.poly([ids[3], b1, b2]);
    return g.out();
  },

  compass: () => {
    const g = G();
    ringAt(g, 32, 1, 0, 0, 0);
    ringAt(g, 32, 0.8, 0, 0, 0);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.e(g.v(0.8 * Math.cos(a), 0, 0.8 * Math.sin(a)), g.v(0.95 * Math.cos(a), 0, 0.95 * Math.sin(a)));
    }
    const n = g.v(0, 0.1, -0.7), t = g.v(0, 0.1, 0.7), l = g.v(-0.14, 0.1, 0), r = g.v(0.14, 0.1, 0);
    g.poly([n, l, t, r], true);
    g.e(l, r);
    return g.out();
  },

  cupcake: () => {
    const g = G();
    lathe(g, v => [0.4 + 0.3 * v, -0.8 + 0.7 * v], 14, 6);
    lathe(g, v => [0.7 * Math.sqrt(Math.max(0, 1 - v * v)), -0.1 + 0.8 * v], 14, 8);
    lathe(g, v => [0.15 * Math.sin(Math.PI * v), 0.7 + 0.15 * (2 * v - 1)], 8, 5);
    return g.out();
  },

  bird: () => {
    const g = G();
    const wing = [[0.1, 0], [0.6, 0.35], [1.3, 0.45], [0.9, 0.05], [0.4, -0.15], [0.1, -0.1]];
    ez(g, wing, -0.05, 0.05);
    ez(g, wing.map(([x, y]) => [-x, y]), -0.05, 0.05);
    ringXY(g, 12, 0.25, 0, 0, 0);
    ringXY(g, 10, 0.16, 0.3, 0.3, 0);
    g.poly([g.v(0.42, 0.3, 0), g.v(0.6, 0.22, 0), g.v(0.42, 0.14, 0)]);
    g.poly([g.v(-0.15, -0.05, 0), g.v(-0.7, -0.25, 0), g.v(-0.6, 0.05, 0)]);
    return g.out();
  },

  moon: () => {
    const g = G();
    const d = 0.45, R = 1, r = 0.9;
    const x0 = (R * R - r * r + d * d) / (2 * d);
    const y0 = Math.sqrt(R * R - x0 * x0);
    const a0 = Math.atan2(y0, x0);      // точка пересечения на внешней окружности
    const b0 = Math.atan2(y0, x0 - d);  // та же точка на внутренней окружности
    const outer = [], inner = [];
    for (let k = 0; k <= 60; k++) {
      const a = a0 + (k / 60) * (TAU - 2 * a0);
      outer.push(g.v(R * Math.cos(a), R * Math.sin(a), 0));
    }
    for (let k = 0; k <= 60; k++) {
      const b = (TAU - b0) - (k / 60) * (TAU - 2 * b0);
      inner.push(g.v(d + r * Math.cos(b), r * Math.sin(b), 0));
    }
    g.poly([...outer, ...inner], true);
    return g.out();
  },

  wheat: () => {
    const g = G();
    g.e(g.v(-1, -1, 0), g.v(1, -1, 0));
    for (let k = 0; k < 7; k++) {
      const x = (k - 3) * 0.28;
      const st = [];
      for (let j = 0; j <= 20; j++) {
        const u = j / 20;
        st.push(g.v(x + 0.12 * Math.sin(3 * u), -1 + 1.7 * u, 0.05 * Math.cos(3 * u)));
      }
      g.poly(st);
      for (let m = 0; m < 3; m++) ringXY(g, 6, 0.09, x, 0.45 + 0.18 * m, 0);
    }
    return g.out();
  },

  tent: () => {
    const g = G();
    const A = g.v(-1, -1, -0.8), B = g.v(1, -1, -0.8), C = g.v(1, -1, 0.8), D = g.v(-1, -1, 0.8);
    const R1 = g.v(0, 0.6, -0.8), R2 = g.v(0, 0.6, 0.8);
    g.poly([A, B, C, D], true);
    g.e(A, R1); g.e(B, R1); g.e(D, R2); g.e(C, R2); g.e(R1, R2);
    g.poly([g.v(-0.25, -1, 0.8), g.v(0.25, -1, 0.8), g.v(0, -0.4, 0.8)], true);
    const mid = g.v(0, 0.6, 0), top = g.v(0, 1.0, 0);
    g.e(mid, top);
    return g.out();
  },
};
