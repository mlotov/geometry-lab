// js/shapes32.js — пакет 32: наука и медицина. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

function ringXZ(g, n, rx, rz, y, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
  }
  g.poly(ids, true);
  return ids;
}

function ringXY(g, n, r, cx = 0, cy = 0, z = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
  }
  g.poly(ids, true);
  return ids;
}

function ringYZ(g, n, r, x = 0, cy = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(x, cy + Math.cos(a) * r, cz + Math.sin(a) * r));
  }
  g.poly(ids, true);
  return ids;
}

function tube(g, A, B) {
  const n = Math.min(A.length, B.length);
  for (let i = 0; i < n; i++) {
    g.e(A[i], B[i]);
    g.e(A[i], B[(i + 1) % n]);
  }
}

function box(g, x0, x1, y0, y1, z0, z1) {
  const c = [
    g.v(x0, y0, z0), g.v(x1, y0, z0), g.v(x1, y0, z1), g.v(x0, y0, z1),
    g.v(x0, y1, z0), g.v(x1, y1, z0), g.v(x1, y1, z1), g.v(x0, y1, z1),
  ];
  g.poly([c[0], c[1], c[2], c[3]], true);
  g.poly([c[4], c[5], c[6], c[7]], true);
  for (let i = 0; i < 4; i++) g.e(c[i], c[i + 4]);
}

function path(g, pts, closed = false) {
  const ids = pts.map((p) => g.v(p[0], p[1], p[2]));
  g.poly(ids, closed);
  return ids;
}

// Выдавливание плоского контура P (пары [x, y]) по оси Z от za до zb
function prism(g, P, za, zb) {
  const A = P.map((p) => g.v(p[0], p[1], za));
  const B = P.map((p) => g.v(p[0], p[1], zb));
  g.poly(A, true);
  g.poly(B, true);
  for (let i = 0; i < P.length; i++) g.e(A[i], B[i]);
  return [A, B];
}

export const WIREFRAME_PACK32 = {
  // 1. Стетоскоп
  stethoscope: () => {
    const g = G();
    ringXZ(g, 12, 0.2, 0.2, -0.6, 0.15, 0);
    for (const s of [-1, 1]) {
      path(g, [[0.15 + s * 0.05, -0.45, 0], [s * 0.1, -0.1, 0], [s * 0.4, 0.2, 0], [s * 0.42, 0.6, 0]]);
      ringXY(g, 8, 0.07, s * 0.42, 0.7, 0);
    }
    return g.out();
  },

  // 2. Микроскоп
  microscope: () => {
    const g = G();
    box(g, -0.55, 0.55, -0.85, -0.7, -0.4, 0.4);
    path(g, [[0.35, -0.7, 0], [0.35, 0.05, 0], [-0.05, 0.55, 0]]);
    const b0 = ringXZ(g, 10, 0.12, 0.12, 0.05, -0.2, 0);
    const b1 = ringXZ(g, 10, 0.16, 0.16, 0.4, -0.2, 0);
    const b2 = ringXZ(g, 10, 0.09, 0.09, 0.6, -0.2, 0);
    tube(g, b0, b1);
    tube(g, b1, b2);
    box(g, -0.5, 0.1, -0.3, -0.25, -0.2, 0.2);
    g.e(g.v(-0.2, -0.25, 0), g.v(-0.2, 0.05, 0));
    return g.out();
  },

  // 3. Колба Эрленмейера
  erlenmeyer: () => {
    const g = G();
    const prof = [[0.55, -0.85], [0.5, -0.75], [0.22, -0.2], [0.12, 0.15], [0.12, 0.6], [0.16, 0.7]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 14, r, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    return g.out();
  },

  // 4. Пробирки в штативе
  test_tubes: () => {
    const g = G();
    box(g, -0.7, 0.7, -0.85, -0.7, -0.25, 0.25);
    for (const [x, top] of [[-0.45, 0.45], [0, 0.7], [0.45, 0.55]]) {
      const b = ringXZ(g, 10, 0.14, 0.14, -0.6, x, 0);
      const t = ringXZ(g, 10, 0.14, 0.14, top, x, 0);
      tube(g, b, t);
    }
    return g.out();
  },

  // 5. Чашка Петри
  petri_dish: () => {
    const g = G();
    const bot = ringXZ(g, 24, 0.75, 0.75, -0.15);
    const rim = ringXZ(g, 24, 0.75, 0.75, 0.05);
    tube(g, bot, rim);
    const d1 = ringXZ(g, 24, 0.6, 0.6, 0.25);
    const d2 = ringXZ(g, 24, 0.3, 0.3, 0.4);
    tube(g, rim, d1);
    tube(g, d1, d2);
    ringXZ(g, 16, 0.5, 0.5, -0.15);
    return g.out();
  },

  // 6. Термометр
  thermometer: () => {
    const g = G();
    const bulb = ringXZ(g, 8, 0.16, 0.16, -0.7);
    const low = ringXZ(g, 8, 0.06, 0.06, -0.5);
    const top = ringXZ(g, 8, 0.06, 0.06, 0.8);
    tube(g, bulb, low);
    tube(g, low, top);
    for (const y of [-0.3, 0, 0.3, 0.6]) {
      g.e(g.v(0.06, y, 0), g.v(0.2, y, 0));
    }
    return g.out();
  },

  // 7. Капсула-таблетка
  pill_capsule: () => {
    const g = G();
    const d = [Math.SQRT1_2, -Math.SQRT1_2];
    const n = [Math.SQRT1_2, Math.SQRT1_2];
    const L = 0.35, r = 0.25, K = 8;
    const P = [];
    for (let k = 0; k <= K; k++) {
      const a = -Math.PI / 2 + (k / K) * Math.PI;
      P.push([
        L * d[0] + r * (Math.cos(a) * d[0] + Math.sin(a) * n[0]),
        L * d[1] + r * (Math.cos(a) * d[1] + Math.sin(a) * n[1]),
      ]);
    }
    for (let k = 0; k <= K; k++) {
      const a = Math.PI / 2 + (k / K) * Math.PI;
      P.push([
        -L * d[0] + r * (Math.cos(a) * d[0] + Math.sin(a) * n[0]),
        -L * d[1] + r * (Math.cos(a) * d[1] + Math.sin(a) * n[1]),
      ]);
    }
    prism(g, P, -0.12, 0.12);
    return g.out();
  },

  // 8. Аптечный крест
  first_aid_cross: () => {
    const g = G();
    const w = 0.2, a = 0.7;
    const P = [
      [-w, a], [w, a], [w, w], [a, w], [a, -w], [w, -w],
      [w, -a], [-w, -a], [-w, -w], [-a, -w], [-a, w], [-w, w],
    ];
    prism(g, P, -0.12, 0.12);
    return g.out();
  },

  // 9. Счёты
  abacus: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.6, 0.6, -0.2, 0.2);
    for (const y of [-0.4, -0.15, 0.1, 0.35]) {
      g.e(g.v(-0.75, y, 0), g.v(0.75, y, 0));
      for (const x of [-0.5, -0.3, -0.1, 0.1, 0.3]) {
        ringXY(g, 6, 0.06, x, y, 0);
      }
    }
    return g.out();
  },

  // 10. Транспортир
  protractor: () => {
    const g = G();
    g.arc(0, -0.2, 0, 0.7, 0, Math.PI, 24);
    g.arc(0, -0.2, 0, 0.55, 0, Math.PI, 24);
    path(g, [[-0.7, -0.2, 0], [0.7, -0.2, 0]]);
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI;
      g.e(
        g.v(Math.cos(a) * 0.6, -0.2 + Math.sin(a) * 0.6, 0),
        g.v(Math.cos(a) * 0.7, -0.2 + Math.sin(a) * 0.7, 0),
      );
    }
    ringXY(g, 8, 0.05, 0, -0.2, 0);
    return g.out();
  },

  // 11. Чертёжный треугольник
  drafting_triangle: () => {
    const g = G();
    prism(g, [[0, 0.85], [-0.75, -0.6], [0.75, -0.6]], -0.06, 0.06);
    prism(g, [[0, 0.5], [-0.4, -0.35], [0.4, -0.35]], -0.06, 0.06);
    return g.out();
  },

  // 12. Солнечные часы
  sundial: () => {
    const g = G();
    ringXZ(g, 24, 0.7, 0.7, -0.6);
    const c = g.v(0, -0.6, 0);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.e(c, g.v(Math.cos(a) * 0.7, -0.6, Math.sin(a) * 0.7));
    }
    path(g, [[0, -0.6, -0.3], [0, -0.6, 0.45], [0, 0.35, -0.3]], true);
    return g.out();
  },
};
