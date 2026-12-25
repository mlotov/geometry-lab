// js/shapes48.js — пакет 48: природа и существа.
import { G, grid, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

function sphereRings(g, cx, cy, cz, r, n = 10) {
  const m = Math.max(5, Math.round(n / 2));
  const rings = [];
  for (let k = 1; k < m; k++) {
    const y = cy - r * Math.cos((k / m) * Math.PI);
    const rr = r * Math.sin((k / m) * Math.PI);
    rings.push(ringXZ(g, n, rr, y, rr, cx, cz));
  }
  return rings;
}

function spineTube(g, pts, radii, n = 8) {
  let prev = null;
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z = 0] = pts[i];
    const r = radii[i];
    const cur = ringXY(g, n, r, x, y, z);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

export const WIREFRAME_PACK48 = {
  // 1. Ананас
  pineapple: () => {
    const g = G();
    const R = (t) => 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + 0.84 * t))), 0.6);
    let prev = null;
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const y = -0.75 + 1.3 * t;
      const cur = ringXZ(g, 14, R(t), y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // два спиральных ряда «чешуек»
    for (const dir of [1, -1]) {
      for (let off = 0; off < 2; off++) {
        const pts = [];
        for (let k = 0; k <= 60; k++) {
          const t = k / 60;
          const y = -0.72 + 1.22 * t;
          const r = R(t) + 0.02;
          const a = dir * 4.2 * t * TAU + off * Math.PI + (dir > 0 ? 0 : 1.2);
          pts.push([r * Math.cos(a), y, r * Math.sin(a)]);
        }
        const ids = pts.map((p) => g.v(...p));
        g.poly(ids, false);
      }
    }
    // корона листьев
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      g.curve((t) => [
        (0.08 + 0.34 * t) * Math.cos(a),
        0.55 + 0.5 * t - 0.18 * t * t,
        (0.08 + 0.34 * t) * Math.sin(a),
      ], 0, 1, 8, false);
    }
    return g.out();
  },

  // 2. Павлин
  peacock: () => {
    const g = G();
    sphereRings(g, 0, -0.2, 0, 0.22, 12);
    // шея и голова
    spineTube(g, [[0.02, -0.05], [0.06, 0.12], [0.08, 0.28], [0.06, 0.42]], [0.11, 0.08, 0.07, 0.09], 10);
    sphereRings(g, 0.08, 0.48, 0, 0.1, 8);
    g.e(g.v(0.16, 0.48, 0), g.v(0.28, 0.46, 0));
    // хохолок
    for (const dx of [-0.04, 0, 0.04]) {
      g.e(g.v(0.08, 0.58, 0), g.v(0.08 + dx, 0.72, 0));
      ringXY(g, 6, 0.025, 0.08 + dx, 0.74, 0);
    }
    // веер хвоста
    for (let k = 0; k < 11; k++) {
      const a = 0.5 + (k / 10) * (Math.PI - 1.0);
      const len = 0.95 + 0.12 * Math.sin(k * 1.3);
      const bx = -0.12, by = -0.42;
      const tx = bx - Math.cos(a) * len * 0.85;
      const ty = by + Math.sin(a) * len * 0.75;
      g.curve((t) => [
        bx + (tx - bx) * t,
        by + (ty - by) * t + 0.1 * Math.sin(Math.PI * t),
        0.12 * Math.sin(Math.PI * t),
      ], 0, 1, 12, false);
      // «глазок» на пере
      const ex = bx + (tx - bx) * 0.78, ey = by + (ty - by) * 0.78 + 0.06, ez = 0.1;
      ringXZ(g, 10, 0.075, ey + 0.05, 0.075, ex, ez);
      ringXZ(g, 8, 0.035, ey + 0.05, 0.035, ex, ez);
    }
    return g.out();
  },

  // 3. Дельфин
  dolphin: () => {
    const g = G();
    const spine = [
      [0.95, 0.02], [0.78, 0.1], [0.5, 0.2], [0.15, 0.24], [-0.2, 0.2], [-0.55, 0.1], [-0.85, 0.0], [-0.98, 0.06],
    ];
    const radii = [0.03, 0.09, 0.16, 0.2, 0.18, 0.13, 0.07, 0.03];
    let prev = null;
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i];
      const r = radii[i];
      const cur = ringYZ(g, 12, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // спинной плавник
    g.poly([g.v(0.05, 0.42, 0), g.v(-0.22, 0.72, 0), g.v(-0.32, 0.3, 0)], true);
    // грудные плавники
    for (const sz of [-1, 1]) {
      g.poly([g.v(0.32, 0.02, sz * 0.1), g.v(0.16, -0.24, sz * 0.42), g.v(0.42, -0.08, sz * 0.26)], true);
    }
    // хвостовой плавник
    g.poly([g.v(-0.92, 0.06, 0), g.v(-1.14, 0.34, 0), g.v(-1.02, 0.08, 0), g.v(-1.14, -0.22, 0)], true);
    // глаз
    ringYZ(g, 8, 0.035, 0.62, 0.14, 0.1);
    return g.out();
  },

  // 4. Пингвин
  penguin: () => {
    const g = G();
    const prof = [
      [0.18, -0.88], [0.32, -0.72], [0.4, -0.4], [0.39, -0.05], [0.32, 0.28],
      [0.25, 0.42], [0.22, 0.52], [0.2, 0.62], [0.14, 0.78], [0.04, 0.86],
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 14, r, y, r * 0.92);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // клюв
    g.poly([g.v(-0.07, 0.62, 0.2), g.v(0.07, 0.62, 0.2), g.v(0, 0.55, 0.48)], true);
    g.e(g.v(-0.07, 0.62, 0.2), g.v(0.07, 0.62, 0.2));
    // ласты
    for (const sx of [-1, 1]) {
      g.poly([
        g.v(sx * 0.36, 0.25, 0.02), g.v(sx * 0.62, 0.02, 0.06),
        g.v(sx * 0.54, -0.36, 0.04), g.v(sx * 0.34, -0.2, 0.0),
      ], true);
    }
    // лапы
    for (const sx of [-1, 1]) {
      g.poly([
        g.v(sx * 0.1, -0.88, 0.1), g.v(sx * 0.34, -0.88, 0.42),
        g.v(sx * 0.08, -0.88, 0.48),
      ], true);
    }
    for (const sx of [-1, 1]) ringXY(g, 8, 0.035, sx * 0.1, 0.68, 0.18);
    return g.out();
  },

  // 5. Лягушка
  frog: () => {
    const g = G();
    const prof = [[0.22, -0.48], [0.4, -0.36], [0.46, -0.12], [0.42, 0.12], [0.28, 0.28], [0.1, 0.34]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 14, r, y, r * 1.28);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    sphereRings(g, 0, 0.14, 0.34, 0.26, 12);
    for (const sx of [-1, 1]) {
      sphereRings(g, sx * 0.18, 0.36, 0.44, 0.1, 8);
      ringXY(g, 8, 0.04, sx * 0.18, 0.36, 0.54);
    }
    // рот
    g.arc(0, 0.1, 0.6, 0.16, Math.PI * 1.1, Math.PI * 1.9, 8, false);
    // задние лапы
    for (const sx of [-1, 1]) {
      g.e(g.v(sx * 0.36, -0.24, -0.2), g.v(sx * 0.62, -0.1, -0.4));
      g.e(g.v(sx * 0.62, -0.1, -0.4), g.v(sx * 0.5, -0.46, -0.38));
      for (const dz of [-0.18, 0, 0.16]) g.e(g.v(sx * 0.5, -0.46, -0.38), g.v(sx * (0.56 + dz), -0.5, -0.38 + dz * 1.6));
    }
    // передние лапы
    for (const sx of [-1, 1]) {
      g.e(g.v(sx * 0.3, -0.2, 0.34), g.v(sx * 0.36, -0.48, 0.46));
      for (const dx of [-0.06, 0, 0.06]) g.e(g.v(sx * 0.36, -0.48, 0.46), g.v(sx * 0.36 + dx, -0.48, 0.58));
    }
    return g.out();
  },

  // 6. Пальма
  palm_tree: () => {
    const g = G();
    const spine = [[0.0, -0.95], [0.04, -0.62], [0.1, -0.28], [0.17, 0.06], [0.23, 0.36]];
    let prev = null;
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i];
      const r = 0.14 - i * 0.014;
      const cur = ringXZ(g, 10, r, y, r, x, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    const tx = 0.23, ty = 0.36;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU + 0.3;
      const len = 0.85 + 0.15 * ((k * 3) % 2);
      g.curve((t) => [
        tx + Math.cos(a) * len * t,
        ty + 0.45 * Math.sin(Math.PI * t * 0.85) - 0.55 * t * t,
        Math.sin(a) * len * t * 0.95,
      ], 0, 1, 14, false);
      g.curve((t) => [
        tx + Math.cos(a) * len * t * 0.8,
        ty + 0.36 * Math.sin(Math.PI * t * 0.85) - 0.55 * t * t,
        Math.sin(a) * len * t * 0.8,
      ], 0, 1, 14, false);
    }
    for (const [dx, dy, dz] of [[0.08, 0.28, 0.06], [0.25, 0.25, -0.06], [0.16, 0.22, 0.14]]) {
      sphereRings(g, tx + dx, ty + dy, dz, 0.07, 8);
    }
    return g.out();
  },
};
