// js/shapes34.js — пакет 34: космос и станции. Только геометрия.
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

export const WIREFRAME_PACK34 = {
  // 1. Телескоп на штативе
  telescope: () => {
    const g = G();
    const a = ringYZ(g, 10, 0.14, -0.7, 0, 0);
    const b = ringYZ(g, 10, 0.2, -0.05, 0, 0);
    const c = ringYZ(g, 10, 0.28, 0.6, 0, 0);
    tube(g, a, b);
    tube(g, b, c);
    ringYZ(g, 8, 0.06, -0.8, 0, 0);
    g.e(g.v(0, -0.2, 0), g.v(0, 0, 0));
    for (const [x, z] of [[0.4, 0.0], [-0.2, 0.35], [-0.2, -0.35]]) {
      g.e(g.v(0, -0.2, 0), g.v(x * 1.1, -0.9, z * 1.1));
    }
    return g.out();
  },

  // 2. Орбитальная станция
  space_station: () => {
    const g = G();
    g.e(g.v(-0.9, 0, 0), g.v(0.9, 0, 0));
    ringYZ(g, 10, 0.14, -0.1, 0, 0);
    ringYZ(g, 10, 0.14, 0.1, 0, 0);
    ringXZ(g, 14, 0.4, 0.4, 0, 0, 0);
    box(g, -0.45, -0.25, -0.1, 0.1, -0.1, 0.1);
    box(g, 0.25, 0.45, -0.1, 0.1, -0.1, 0.1);
    box(g, -0.95, -0.55, -0.02, 0.02, -0.45, 0.45);
    box(g, 0.55, 0.95, -0.02, 0.02, -0.45, 0.45);
    g.e(g.v(0, 0.1, 0), g.v(0, 0.55, 0));
    ringXY(g, 8, 0.06, 0, 0.6, 0);
    return g.out();
  },

  // 3. Луноход
  rover: () => {
    const g = G();
    box(g, -0.5, 0.5, -0.12, 0.15, -0.35, 0.35);
    box(g, -0.25, 0.2, 0.15, 0.3, -0.25, 0.25);
    for (const x of [-0.35, 0.35]) {
      for (const z of [-0.42, 0.42]) ringXY(g, 10, 0.17, x, -0.22, z);
    }
    g.e(g.v(0.3, 0.15, 0), g.v(0.3, 0.5, 0));
    ringXY(g, 8, 0.08, 0.3, 0.55, 0);
    return g.out();
  },

  // 4. Посадочный модуль
  lunar_lander: () => {
    const g = G();
    const body = ringXZ(g, 8, 0.35, 0.35, 0.35);
    const top = ringXZ(g, 8, 0.2, 0.2, 0.62);
    tube(g, body, top);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      const bx = Math.cos(a) * 0.35, bz = Math.sin(a) * 0.35;
      const fx = Math.cos(a) * 0.75, fz = Math.sin(a) * 0.75;
      g.e(g.v(bx, 0.35, bz), g.v(fx, -0.6, fz));
      ringXZ(g, 6, 0.09, 0.09, -0.62, fx, fz);
    }
    return g.out();
  },

  // 5. Спутниковая антенна
  satellite_dish: () => {
    const g = G();
    const prof = [[0.08, -0.45], [0.2, -0.35], [0.4, -0.15], [0.6, 0.1], [0.72, 0.3]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 16, r, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    const feed = g.v(0, 0.75, 0);
    ringXZ(g, 8, 0.08, 0.08, 0.75);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      g.e(feed, g.v(Math.cos(a) * 0.72, 0.3, Math.sin(a) * 0.72));
    }
    g.e(g.v(0, -0.45, 0), g.v(0, -0.9, 0));
    box(g, -0.3, 0.3, -0.95, -0.9, -0.3, 0.3);
    return g.out();
  },

  // 6. Стартовая башня
  launch_tower: () => {
    const g = G();
    const levels = [-0.9, -0.3, 0.3, 0.9];
    const C = [];
    for (const y of levels) {
      const w = 0.45 - 0.25 * ((y + 0.9) / 1.8);
      const ids = [g.v(-w, y, -w), g.v(w, y, -w), g.v(w, y, w), g.v(-w, y, w)];
      g.poly(ids, true);
      C.push(ids);
    }
    for (let k = 0; k < C.length - 1; k++) tube(g, C[k], C[k + 1]);
    ringXZ(g, 8, 0.12, 0.12, 1.05);
    g.e(g.v(0, 1.05, 0), g.v(0, 1.35, 0));
    return g.out();
  },

  // 7. Солнечная панель
  solar_panel: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.03, 0.03, -0.6, 0.6);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.2;
      g.e(g.v(x, 0.03, -0.6), g.v(x, 0.03, 0.6));
    }
    for (let j = -2; j <= 2; j++) {
      const z = j * 0.3;
      g.e(g.v(-0.8, 0.03, z), g.v(0.8, 0.03, z));
    }
    g.e(g.v(0, -0.03, 0), g.v(0, -0.7, 0));
    return g.out();
  },

  // 8. Космический шлем
  astronaut_helmet: () => {
    const g = G();
    let prev = null;
    let first = null;
    for (const y of [-0.5, -0.25, 0, 0.25, 0.5]) {
      const r = Math.sqrt(0.36 - y * y);
      const cur = ringXZ(g, 16, r, r, y);
      if (!first) first = cur;
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    ringXY(g, 14, 0.38, 0, 0.05, 0.42);
    const neck = ringXZ(g, 16, 0.3, 0.3, -0.75);
    tube(g, first, neck);
    return g.out();
  },

  // 9. Флаг на шесте
  flag_pole: () => {
    const g = G();
    g.e(g.v(0, -0.9, 0), g.v(0, 0.9, 0));
    ringXZ(g, 8, 0.05, 0.05, 0.93);
    const top = [];
    const bot = [];
    for (let i = 0; i <= 4; i++) {
      const x = 0.02 + i * 0.14;
      const w = 0.04 * Math.sin(i * 1.1);
      const z = 0.1 * Math.sin(i * 0.9);
      top.push(g.v(x, 0.8 + w, z));
      bot.push(g.v(x, 0.4 + w, z));
    }
    g.poly(top, false);
    g.poly(bot, false);
    for (let i = 0; i <= 4; i++) g.e(top[i], bot[i]);
    g.e(g.v(0, 0.8, 0), top[0]);
    return g.out();
  },

  // 10. Планета с кольцами
  planet_rings: () => {
    const g = G();
    for (const y of [-0.3, 0, 0.3]) {
      const r = Math.sqrt(0.16 - y * y);
      ringXZ(g, 18, r, r, y);
    }
    const tilt = 0.45;
    for (const R of [0.55, 0.7, 0.85]) {
      const ids = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        ids.push(g.v(
          Math.cos(a) * R,
          Math.sin(a) * R * Math.sin(tilt),
          Math.sin(a) * R * Math.cos(tilt),
        ));
      }
      g.poly(ids, true);
    }
    return g.out();
  },

  // 11. Сфера Дайсона
  dyson_sphere: () => {
    const g = G();
    const SR = 0.8;
    for (let k = 1; k < 6; k++) {
      const th = (k / 6) * Math.PI;
      const y = Math.cos(th) * SR;
      const r = Math.sin(th) * SR;
      ringXZ(g, 24, r, r, y);
    }
    for (let m = 0; m < 8; m++) {
      const phi = (m / 8) * Math.PI;
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const th = (k / 12) * Math.PI;
        pts.push(g.v(
          Math.sin(th) * SR * Math.cos(phi),
          Math.cos(th) * SR,
          Math.sin(th) * SR * Math.sin(phi),
        ));
      }
      g.poly(pts, false);
    }
    return g.out();
  },

  // 12. Туманность из дисков
  nebula_cloud: () => {
    const g = G();
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const r = 0.7 * Math.sqrt((i + 1) / 12);
      const x = Math.cos(a) * r;
      const y = Math.sin(i * 1.7) * 0.35;
      const z = Math.sin(a) * r;
      const s = 0.1 + 0.04 * (i % 3);
      ringXZ(g, 8, s, s, y, x, z);
    }
    return g.out();
  },
};
