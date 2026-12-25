// js/shapes55.js — пакет 55: здания и сооружения.
import { G, box, tube, ringXZ } from './shape-kit.js';

const TAU = Math.PI * 2;

function ellipseRing(g, n, rx, rz, y, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
  }
  g.poly(ids, true);
  return ids;
}

export const WIREFRAME_PACK55 = {
  // 1. Стадион
  stadium: () => {
    const g = G();
    const levels = [-0.75, -0.45, -0.15];
    const outer = [], inner = [];
    for (const y of levels) {
      outer.push(ellipseRing(g, 24, 1.1, 0.75, y));
      inner.push(ellipseRing(g, 24, 0.96, 0.63, y));
    }
    for (let i = 0; i + 1 < levels.length; i++) {
      tube(g, outer[i], outer[i + 1]);
      tube(g, inner[i], inner[i + 1]);
    }
    tube(g, outer[levels.length - 1], inner[levels.length - 1]);
    const rim = ellipseRing(g, 24, 1.02, 0.68, 0.02);
    tube(g, outer[levels.length - 1], rim);
    // поле и разметка
    const field = [[-0.72, -0.38], [0.72, -0.38], [0.72, 0.38], [-0.72, 0.38]].map(([x, z]) => g.v(x, -0.76, z));
    g.poly(field, true);
    ellipseRing(g, 18, 0.2, 0.14, -0.76);
    g.e(g.v(0, -0.76, -0.38), g.v(0, -0.76, 0.38));
    // прожекторы
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 1.18, z = sz * 0.82;
      g.e(g.v(x, -0.75, z), g.v(x, 0.75, z));
      box(g, x - 0.12, x + 0.12, 0.75, 0.9, z - 0.08, z + 0.08);
      g.e(g.v(x, 0.75, z), g.v(x - sx * 0.2, 0.85, z));
    }
    return g.out();
  },

  // 2. Железнодорожный вокзал
  train_station: () => {
    const g = G();
    box(g, -0.62, 0.48, -0.78, -0.12, -0.4, 0.4);
    // сводчатая крыша
    const xs = [-0.62, -0.3, 0.02, 0.34, 0.48];
    const ribs = [];
    for (const x of xs) {
      const ids = [];
      for (let k = 0; k <= 10; k++) {
        const t = (k / 10) * Math.PI;
        ids.push(g.v(x, -0.12 + 0.36 * Math.sin(t), 0.4 * Math.cos(t)));
      }
      g.poly(ids, false);
      ribs.push(ids);
    }
    for (let k = 0; k + 1 < ribs.length; k++) tube(g, ribs[k], ribs[k + 1]);
    // башня с часами
    box(g, 0.48, 0.82, -0.78, 0.35, -0.24, 0.24);
    const ap = g.v(0.65, 0.68, 0);
    for (const [x, z] of [[0.48, -0.24], [0.82, -0.24], [0.82, 0.24], [0.48, 0.24]]) g.e(g.v(x, 0.35, z), ap);
    g.arc(0.65, 0.1, 0.25, 0.15, 0, TAU, 16, true);
    g.e(g.v(0.65, 0.1, 0.25), g.v(0.65, 0.2, 0.25));
    g.e(g.v(0.65, 0.1, 0.25), g.v(0.74, 0.06, 0.25));
    // вход-арка
    g.arc(-0.15, -0.5, 0.41, 0.2, 0, Math.PI, 10, false);
    g.e(g.v(-0.35, -0.78, 0.41), g.v(-0.35, -0.5, 0.41));
    g.e(g.v(0.05, -0.78, 0.41), g.v(0.05, -0.5, 0.41));
    // перрон и навес
    box(g, 0.6, 1.1, -0.78, -0.72, 0.5, 0.95);
    for (const x of [0.65, 1.05]) g.e(g.v(x, -0.72, 0.72), g.v(x, -0.35, 0.72));
    box(g, 0.55, 1.15, -0.35, -0.3, 0.45, 1.0);
    // рельсы
    for (const z of [1.05, 1.2]) {
      g.e(g.v(-1.15, -0.78, z), g.v(1.15, -0.78, z));
    }
    for (let x = -1.05; x <= 1.05; x += 0.3) g.e(g.v(x, -0.78, 1.0), g.v(x, -0.78, 1.25));
    return g.out();
  },

  // 3. Ангар
  hangar: () => {
    const g = G();
    const ribs = [];
    for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) {
      const ids = [];
      for (let k = 0; k <= 12; k++) {
        const t = (k / 12) * Math.PI;
        ids.push(g.v(x, -0.6 + 0.95 * Math.sin(t), 0.85 * Math.cos(t)));
      }
      g.poly(ids, false);
      ribs.push(ids);
    }
    for (let k = 0; k + 1 < ribs.length; k++) tube(g, ribs[k], ribs[k + 1]);
    // торец с воротами
    g.poly([g.v(0.95, -0.6, -0.62), g.v(0.95, 0.18, -0.62), g.v(0.95, 0.18, 0.62), g.v(0.95, -0.6, 0.62)], true);
    g.e(g.v(0.95, 0.18, 0), g.v(0.95, -0.6, 0));
    for (let z = -0.5; z <= 0.51; z += 0.2) g.e(g.v(0.96, -0.58, z), g.v(0.96, 0.16, z));
    // рельсы и упоры
    for (const z of [-0.6, 0.6]) g.e(g.v(0.96, -0.6, z), g.v(1.15, -0.6, z));
    for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) for (const sz of [-1, 1]) {
      g.e(g.v(x, -0.6, sz * 0.85), g.v(x + 0.1, -0.6, sz * 1.02));
    }
    return g.out();
  },

  // 4. Обсерватория
  observatory: () => {
    const g = G();
    let prev = ringXZ(g, 18, 0.72, -0.8);
    for (const y of [-0.76, -0.25, 0.0]) {
      const cur = ringXZ(g, 18, 0.7, y);
      tube(g, prev, cur);
      prev = cur;
    }
    const dome = [[0.66, 0.04], [0.6, 0.24], [0.46, 0.44], [0.26, 0.6], [0.08, 0.68]];
    let p = prev;
    for (const [r, y] of dome) {
      const cur = ringXZ(g, 18, r, y);
      tube(g, p, cur);
      p = cur;
    }
    // щель купола
    for (const sz of [-1, 1]) {
      g.curve((t) => [sz * 0.1 * Math.sin(t * Math.PI / 2), 0.04 + 0.64 * t, -0.66 * Math.cos(t * 0.9) * 0.5 + 0.08], 0, 1, 8, false);
    }
    // телескоп
    let tp = null;
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const x = 0.08 + 0.62 * f, y = 0.35 + 0.6 * f;
      const r = 0.13 - 0.02 * f;
      const cur = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        cur.push(g.v(x, y + Math.cos(a) * r, Math.sin(a) * r));
      }
      g.poly(cur, true);
      if (tp) tube(g, tp, cur);
      tp = cur;
    }
    // дверь и ступени
    g.arc(0, -0.55, 0.71, 0.18, 0, Math.PI, 8, false);
    g.e(g.v(-0.18, -0.8, 0.71), g.v(-0.18, -0.55, 0.71));
    g.e(g.v(0.18, -0.8, 0.71), g.v(0.18, -0.55, 0.71));
    for (let k = 0; k < 3; k++) box(g, -0.22 - k * 0.03, 0.22 + k * 0.03, -0.86 - k * 0.04, -0.82 - k * 0.04, 0.72, 0.96 + k * 0.03);
    return g.out();
  },

  // 5. Клуатр
  cloister: () => {
    const g = G();
    const rect = (w, y) => {
      const ids = [g.v(-w, y, -w), g.v(w, y, -w), g.v(w, y, w), g.v(-w, y, w)];
      g.poly(ids, true);
      return ids;
    };
    const o0 = rect(1.0, -0.7), o1 = rect(1.0, -0.15);
    tube(g, o0, o1);
    const i0 = rect(0.58, -0.7), i1 = rect(0.58, -0.15);
    tube(g, i0, i1);
    // скаты крыши к двору
    tube(g, o1, i1);
    // колонны и арки по периметру
    const cols = 4;
    for (const sx of [-1, 1]) {
      for (let k = 0; k <= cols; k++) {
        const x = -1 + (2 * k) / cols;
        const zW = sx * 0.58;
        g.e(g.v(x, -0.7, zW), g.v(x, -0.2, zW));
        if (k < cols) {
          const x2 = -1 + (2 * (k + 1)) / cols;
          const mx = (x + x2) / 2, r = (x2 - x) / 2;
          g.arc(mx, -0.4, zW, r, 0, Math.PI, 6, false);
        }
      }
    }
    for (const sz of [-1, 1]) {
      for (let k = 0; k <= cols; k++) {
        const z = -1 + (2 * k) / cols;
        const xW = sz * 0.58;
        g.e(g.v(xW, -0.7, z), g.v(xW, -0.2, z));
      }
    }
    // дорожки двора крест-накрест
    g.e(g.v(-0.58, -0.7, 0), g.v(0.58, -0.7, 0));
    g.e(g.v(0, -0.7, -0.58), g.v(0, -0.7, 0.58));
    return g.out();
  },

  // 6. Радиобашня
  radio_tower: () => {
    const g = G();
    const levels = 7;
    const rings = [];
    for (let k = 0; k < levels; k++) {
      const t = k / (levels - 1);
      const y = -0.9 + 1.5 * t;
      const r = 0.62 - 0.52 * t;
      const ids = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + Math.PI / 6;
        ids.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
      }
      g.poly(ids, true);
      rings.push(ids);
    }
    for (let k = 0; k + 1 < rings.length; k++) {
      tube(g, rings[k], rings[k + 1]);
      g.e(rings[k][0], rings[k + 1][1]);
      g.e(rings[k][1], rings[k + 1][2]);
      g.e(rings[k][2], rings[k + 1][0]);
    }
    // шпиль
    g.e(g.v(0, 0.6, 0), g.v(0, 1.0, 0));
    g.e(g.v(-0.1, 0.82, 0), g.v(0.1, 0.82, 0));
    // площадки
    ringXZ(g, 12, 0.5, 0.05);
    ringXZ(g, 12, 0.42, 0.48);
    // антенны-тарелки
    for (const sz of [-1, 1]) {
      g.arc(0, 0.22, sz * 0.4, 0.18, sz > 0 ? 0.4 : Math.PI - 1.2, sz > 0 ? 1.2 : Math.PI - 0.4, 8, false);
      g.e(g.v(0, 0.22, sz * 0.1), g.v(0, 0.22, sz * 0.36));
    }
    return g.out();
  },

  // 7. Плотина
  dam: () => {
    const g = G();
    const tops = [], bots = [], front = [], back = [];
    const N = 18, span = 0.9;
    for (let k = 0; k <= N; k++) {
      const a = -span + (2 * span * k) / N;
      const x = Math.sin(a), z = Math.cos(a);
      tops.push(g.v(x * 1.1, 0.2, z * 1.0 - 0.7));
      bots.push(g.v(x * 1.1, -0.75, z * 1.0 - 0.7));
      front.push(g.v(x * 1.28, 0.16, z * 0.75 - 0.5));
      back.push(g.v(x * 1.2, 0.2, z * 1.12 - 0.7));
    }
    g.poly(tops, false);
    g.poly(bots, false);
    g.poly(front, false);
    g.poly(back, false);
    for (let k = 0; k <= N; k += 2) {
      g.e(tops[k], bots[k]);
      g.e(tops[k], front[k]);
      g.e(front[k], bots[k]);
      g.e(tops[k], back[k]);
    }
    g.e(front[0], bots[0]);
    g.e(front[N], bots[N]);
    g.e(back[0], bots[0]);
    g.e(back[N], bots[N]);
    // водосброс
    for (let k = 0; k < 3; k++) {
      const a = (k - 1) * 0.32;
      const x = Math.sin(a) * 1.24, z = Math.cos(a) * 0.78 - 0.5;
      g.e(g.v(x, 0.12, z), g.v(x, -0.78, z + 0.06));
      g.e(g.v(x + 0.1, 0.12, z), g.v(x + 0.1, -0.78, z + 0.06));
    }
    // вода
    g.curve((t) => [-1.1 + 2.2 * t, -0.76 + 0.04 * Math.sin(t * 14), 0.05], 0, 1, 40, false);
    return g.out();
  },

  // 8. Причал
  pier: () => {
    const g = G();
    box(g, -1.0, 1.0, -0.22, -0.14, -0.18, 0.18);
    for (let x = -0.9; x <= 0.91; x += 0.15) g.e(g.v(x, -0.14, -0.18), g.v(x, -0.14, 0.18));
    // сваи
    for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) for (const z of [-0.15, 0.15]) {
      g.e(g.v(x, -0.22, z), g.v(x, -0.85, z));
      g.e(g.v(x, -0.55, z), g.v(x + 0.22, -0.22, z));
    }
    // перила
    for (const z of [-0.16, 0.16]) {
      g.e(g.v(-0.95, -0.14, z), g.v(-0.95, 0.1, z));
      g.e(g.v(-0.45, -0.14, z), g.v(-0.45, 0.1, z));
      g.e(g.v(0.05, -0.14, z), g.v(0.05, 0.1, z));
      g.e(g.v(0.55, -0.14, z), g.v(0.55, 0.1, z));
      g.e(g.v(-1.0, 0.1, z), g.v(0.6, 0.1, z));
    }
    // фонарь в конце
    g.e(g.v(0.92, -0.14, 0), g.v(0.92, 0.55, 0));
    ringXZ(g, 8, 0.09, 0.62, 0.09, 0.92, 0);
    g.e(g.v(0.84, 0.62, 0), g.v(0.92, 0.72, 0));
    g.e(g.v(1.0, 0.62, 0), g.v(0.92, 0.72, 0));
    // вода
    g.curve((t) => [-1.1 + 2.2 * t, -0.85 + 0.05 * Math.sin(t * 16), 0.3], 0, 1, 40, false);
    return g.out();
  },

  // 9. Звездообразная крепость
  fort: () => {
    const g = G();
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + Math.PI / 10;
      const r = i % 2 === 0 ? 1.05 : 0.62;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const top = pts.map(([x, z]) => g.v(x, 0.1, z));
    const bot = pts.map(([x, z]) => g.v(x, -0.55, z));
    g.poly(top, true);
    g.poly(bot, true);
    for (let i = 0; i < 10; i++) g.e(top[i], bot[i]);
    // внутренний двор
    const court = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + Math.PI / 2;
      court.push(g.v(Math.cos(a) * 0.32, -0.55, Math.sin(a) * 0.32));
    }
    g.poly(court, true);
    for (const i of [0, 2, 4, 6, 8]) g.e(court[i / 2], bot[i]);
    // бастионы на выступах
    for (const i of [0, 2, 4, 6, 8]) {
      const [x, z] = pts[i];
      box(g, x * 0.95 - 0.1, x * 0.95 + 0.1, 0.1, 0.36, z * 0.95 - 0.1, z * 0.95 + 0.1);
    }
    // ворота
    g.arc(0, -0.2, 0.66, 0.16, 0, Math.PI, 8, false);
    g.e(g.v(-0.16, -0.55, 0.66), g.v(-0.16, -0.2, 0.66));
    g.e(g.v(0.16, -0.55, 0.66), g.v(0.16, -0.2, 0.66));
    return g.out();
  },

  // 10. Цирковой шатёр
  big_top: () => {
    const g = G();
    let prev = ringXZ(g, 20, 0.86, -0.8);
    for (const [r, y] of [[0.86, -0.55], [0.88, -0.34], [0.95, -0.3], [0.76, -0.02], [0.48, 0.26], [0.18, 0.48], [0.03, 0.58]]) {
      const cur = ringXZ(g, 20, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    // флажок на вершине
    g.e(g.v(0, 0.58, 0), g.v(0, 0.95, 0));
    g.poly([g.v(0, 0.95, 0), g.v(0.24, 0.88, 0), g.v(0, 0.8, 0)], true);
    // фестоны по краю
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      g.arc(Math.cos(a) * 0.95, -0.5, Math.sin(a) * 0.95, 0.06, 0, Math.PI, 5, false);
    }
    // вход-арка
    g.arc(0, -0.8, 0.87, 0.3, 0, Math.PI, 10, false);
    g.e(g.v(-0.3, -0.8, 0.87), g.v(-0.3, -0.5, 0.87));
    g.e(g.v(0.3, -0.8, 0.87), g.v(0.3, -0.5, 0.87));
    // оттяжки
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.5;
      g.e(g.v(Math.cos(a) * 0.5, 0.24, Math.sin(a) * 0.5), g.v(Math.cos(a) * 1.1, -0.8, Math.sin(a) * 1.1));
    }
    return g.out();
  },
};
