// js/shapes33.js — пакет 33: одежда и аксессуары. Только геометрия.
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

function prism(g, P, za, zb) {
  const A = P.map((p) => g.v(p[0], p[1], za));
  const B = P.map((p) => g.v(p[0], p[1], zb));
  g.poly(A, true);
  g.poly(B, true);
  for (let i = 0; i < P.length; i++) g.e(A[i], B[i]);
  return [A, B];
}

export const WIREFRAME_PACK33 = {
  // 1. Фетровая шляпа
  fedora: () => {
    const g = G();
    ringXZ(g, 24, 0.78, 0.78, -0.4);
    ringXZ(g, 24, 0.78, 0.78, -0.36);
    const c0 = ringXZ(g, 16, 0.42, 0.42, -0.36);
    const c1 = ringXZ(g, 16, 0.4, 0.4, -0.1);
    const c2 = ringXZ(g, 16, 0.38, 0.38, 0.2);
    const c3 = ringXZ(g, 16, 0.36, 0.36, 0.45);
    tube(g, c0, c1);
    tube(g, c1, c2);
    tube(g, c2, c3);
    ringXZ(g, 16, 0.43, 0.43, -0.2);
    return g.out();
  },

  // 2. Кроссовок
  sneaker: () => {
    const g = G();
    prism(g, [
      [-0.85, -0.55], [0.8, -0.55], [0.85, -0.35], [0.5, -0.3],
      [0.1, -0.3], [-0.2, 0.05], [-0.5, 0.3], [-0.85, 0.4],
    ], -0.3, 0.3);
    for (let i = 0; i < 4; i++) {
      const t = 0.1 + i / 4;
      const x = -0.2 + t * 0.3;
      const y = 0.05 - t * 0.35;
      g.e(g.v(x, y, -0.3), g.v(x, y, 0.3));
    }
    return g.out();
  },

  // 3. Туфля на шпильке
  high_heel: () => {
    const g = G();
    prism(g, [
      [-0.3, -0.85], [-0.15, -0.85], [-0.2, -0.45], [0.8, -0.4],
      [0.8, -0.3], [0.0, -0.2], [-0.2, 0.2], [-0.35, 0.3],
      [-0.4, 0.2], [-0.3, -0.1], [-0.45, -0.4],
    ], -0.15, 0.15);
    return g.out();
  },

  // 4. Очки
  eyeglasses: () => {
    const g = G();
    ringXY(g, 16, 0.3, -0.4, 0, 0);
    ringXY(g, 16, 0.3, 0.4, 0, 0);
    g.e(g.v(-0.1, 0.1, 0), g.v(0.1, 0.1, 0));
    for (const s of [-1, 1]) {
      path(g, [[s * 0.7, 0.05, 0], [s * 0.82, 0.1, -0.35], [s * 0.8, 0.15, -0.7]]);
    }
    return g.out();
  },

  // 5. Галстук
  necktie: () => {
    const g = G();
    prism(g, [
      [-0.15, 0.6], [0.15, 0.6], [0.1, 0.1], [0.32, -0.5],
      [0, -0.95], [-0.32, -0.5], [-0.1, 0.1],
    ], -0.04, 0.04);
    box(g, -0.12, 0.12, 0.6, 0.85, -0.08, 0.08);
    return g.out();
  },

  // 6. Шарф
  scarf: () => {
    const g = G();
    ringXZ(g, 16, 0.38, 0.38, 0.55);
    const top = [];
    const bot = [];
    for (let i = 0; i <= 14; i++) {
      const x = -0.9 + (i / 14) * 1.8;
      const z = 0.2 * Math.sin(i * 0.9);
      top.push(g.v(x, -0.15, z + 0.12));
      bot.push(g.v(x, -0.45, z + 0.12));
    }
    g.poly(top, false);
    g.poly(bot, false);
    for (let i = 0; i <= 14; i += 2) g.e(top[i], bot[i]);
    return g.out();
  },

  // 7. Варежка
  mitten: () => {
    const g = G();
    prism(g, [
      [-0.45, -0.75], [0.45, -0.75], [0.5, 0.0], [0.35, 0.4],
      [0.1, 0.65], [-0.15, 0.55], [-0.45, 0.2],
    ], -0.22, 0.22);
    prism(g, [[0.45, -0.1], [0.8, 0.05], [0.72, 0.3], [0.45, 0.2]], -0.22, 0.22);
    return g.out();
  },

  // 8. Рюкзак
  backpack: () => {
    const g = G();
    box(g, -0.5, 0.5, -0.8, 0.5, -0.25, 0.25);
    box(g, -0.5, 0.5, 0.2, 0.6, -0.3, 0.3);
    box(g, -0.3, 0.3, -0.7, -0.25, 0.25, 0.4);
    path(g, [[-0.2, 0.6, 0], [-0.2, 0.85, 0], [0.2, 0.85, 0], [0.2, 0.6, 0]]);
    return g.out();
  },

  // 9. Сумочка
  handbag: () => {
    const g = G();
    prism(g, [[-0.6, -0.6], [0.6, -0.6], [0.7, 0.2], [-0.7, 0.2]], -0.25, 0.25);
    g.arc(0, 0.2, -0.25, 0.42, 0, Math.PI, 18);
    g.arc(0, 0.2, 0.25, 0.42, 0, Math.PI, 18);
    return g.out();
  },

  // 10. Пряжка ремня
  belt_buckle: () => {
    const g = G();
    prism(g, [[-0.65, -0.4], [0.65, -0.4], [0.65, 0.4], [-0.65, 0.4]], -0.06, 0.06);
    prism(g, [[-0.48, -0.24], [0.48, -0.24], [0.48, 0.24], [-0.48, 0.24]], -0.06, 0.06);
    box(g, -0.05, 0.05, -0.3, 0.3, -0.1, 0.1);
    return g.out();
  },

  // 11. Наручные часы
  wristwatch: () => {
    const g = G();
    const f = ringXY(g, 18, 0.36, 0, 0, 0.12);
    const b = ringXY(g, 18, 0.36, 0, 0, -0.12);
    tube(g, f, b);
    box(g, -0.2, 0.2, 0.3, 0.95, -0.1, 0.1);
    box(g, -0.2, 0.2, -0.95, -0.3, -0.1, 0.1);
    g.e(g.v(0, 0, 0.13), g.v(0, 0.25, 0.13));
    g.e(g.v(0, 0, 0.13), g.v(0.18, -0.08, 0.13));
    box(g, 0.36, 0.46, -0.05, 0.05, -0.03, 0.03);
    return g.out();
  },

  // 12. Серьга
  earring: () => {
    const g = G();
    const loop = ringXY(g, 12, 0.14, 0, 0.45, 0);
    const drop = ringXY(g, 16, 0.24, 0, -0.2, 0);
    g.e(loop[9], drop[4]);
    ringXY(g, 8, 0.05, 0, 0.7, 0);
    return g.out();
  },
};
