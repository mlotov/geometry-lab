// js/shapes38.js — пакет 38: здания и сооружения.
import { G, box, tube, ringXZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK38 = {
  // 1. Акведук
  aqueduct: () => {
    const g = G();
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const x = -1 + i * (2 / n);
      box(g, x - 0.055, x + 0.055, -0.85, 0.02, -0.2, 0.2);
    }
    for (let i = 0; i < n; i++) {
      const cx = -1 + (i + 0.5) * (2 / n);
      g.arc(cx, 0.02, -0.2, 0.14, 0, Math.PI, 10, false);
      g.arc(cx, 0.02, 0.2, 0.14, 0, Math.PI, 10, false);
      g.e(g.v(cx - 0.14, 0.16, -0.2), g.v(cx - 0.14, 0.16, 0.2));
      g.e(g.v(cx + 0.14, 0.16, -0.2), g.v(cx + 0.14, 0.16, 0.2));
    }
    box(g, -1.06, 1.06, 0.16, 0.28, -0.22, 0.22);
    return g.out();
  },

  // 2. Обелиск
  obelisk: () => {
    const g = G();
    box(g, -0.5, 0.5, -0.9, -0.72, -0.5, 0.5);
    box(g, -0.38, 0.38, -0.72, -0.56, -0.38, 0.38);
    const levels = [[-0.56, 0.3], [-0.1, 0.26], [0.55, 0.17], [0.82, 0.13]];
    const rings = levels.map(([y, w]) => {
      const ids = [g.v(-w, y, -w), g.v(w, y, -w), g.v(w, y, w), g.v(-w, y, w)];
      g.poly(ids, true);
      return ids;
    });
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let i = 0; i < 4; i++) g.e(rings[k][i], rings[k + 1][i]);
    }
    const tip = g.v(0, 1.04, 0);
    for (const id of rings[rings.length - 1]) g.e(id, tip);
    return g.out();
  },

  // 3. Ступенчатый колодец
  stepwell: () => {
    const g = G();
    const rings = [];
    for (let k = 0; k < 6; k++) {
      const y = 0.8 - k * 0.32, w = 0.95 - k * 0.14;
      const ids = [g.v(-w, y, -w), g.v(w, y, -w), g.v(w, y, w), g.v(-w, y, w)];
      g.poly(ids, true);
      rings.push(ids);
    }
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let i = 0; i < 4; i++) g.e(rings[k][i], rings[k + 1][i]);
    }
    // лестница по передней грани
    for (let k = 0; k + 1 < rings.length; k++) {
      const y = 0.8 - k * 0.32, w = 0.95 - k * 0.14;
      g.e(g.v(-0.12, y, w), g.v(0.12, y, w));
      g.e(g.v(0.12, y, w), g.v(0.12, y - 0.16, w + 0.02));
    }
    return g.out();
  },

  // 4. Ротонда
  rotunda: () => {
    const g = G();
    const n = 16;
    const prof = [
      [1.0, -0.85], [1.0, -0.15], [1.04, -0.12], [1.04, 0.02], [0.94, 0.06],
      [0.88, 0.22], [0.76, 0.4], [0.58, 0.55], [0.36, 0.66], [0.14, 0.73], [0.03, 0.75],
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, n, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // колонны: спаренные рёбра на каждой второй позиции
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * TAU;
      g.e(g.v(1.0 * Math.cos(a), -0.85, 1.0 * Math.sin(a)), g.v(1.04 * Math.cos(a), 0.02, 1.04 * Math.sin(a)));
    }
    g.arc(0, -0.85, 1.02, 0.3, 0, Math.PI, 8, false);
    g.arc(0, -0.85, -1.02, 0.3, 0, Math.PI, 8, false);
    return g.out();
  },

  // 5. Минарет
  minaret: () => {
    const g = G();
    const prof = [
      [0.32, -0.9], [0.28, -0.5], [0.23, 0.05], [0.2, 0.45],
      [0.34, 0.47], [0.34, 0.54], [0.13, 0.56], [0.12, 0.95], [0.02, 1.12],
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 10, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // перила балкона
    const rail = ringXZ(g, 10, 0.34, 0.7);
    const base = ringXZ(g, 10, 0.34, 0.54);
    tube(g, base, rail);
    ringXZ(g, 10, 0.06, 1.0);
    return g.out();
  },

  // 6. Оранжерея
  greenhouse: () => {
    const g = G();
    const xs = [-0.9, -0.45, 0, 0.45, 0.9];
    const ribs = [];
    for (const x of xs) {
      const ids = [];
      for (let k = 0; k <= 12; k++) {
        const t = (k / 12) * Math.PI;
        ids.push(g.v(x, -0.4 + 1.0 * Math.sin(t), 0.78 * Math.cos(t)));
      }
      g.poly(ids, false);
      ribs.push(ids);
    }
    for (let k = 0; k + 1 < ribs.length; k++) tube(g, ribs[k], ribs[k + 1]);
    for (const x of [-0.9, 0.9]) {
      g.e(g.v(x, -0.4, -0.78), g.v(x, -0.4, 0.78));
      // передняя стенка с дверью
      g.e(g.v(x, -0.4, 0.78), g.v(x, -0.4, 0.3));
      g.arc(x, -0.4, 0.78, 0.22, 0, Math.PI, 6, false);
      g.e(g.v(x, -0.4, -0.3), g.v(x, -0.4, -0.78));
    }
    return g.out();
  },
};
