// js/shapes46.js — пакет 46: инструменты.
import { G, box, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK46 = {
  // 1. Штангенциркуль
  caliper: () => {
    const g = G();
    box(g, -0.95, 1.0, 0.0, 0.09, -0.06, 0.06);
    // неподвижная губка
    box(g, -0.95, -0.84, -0.52, 0.0, -0.06, 0.06);
    box(g, -0.95, -0.86, -0.7, -0.52, -0.05, 0.05);
    // подвижная губка с рамкой
    box(g, -0.2, -0.09, -0.36, 0.0, -0.07, 0.07);
    box(g, -0.24, 0.0, -0.06, 0.15, -0.08, 0.08);
    box(g, -0.2, -0.09, -0.5, -0.36, -0.06, 0.06);
    // глубиномер
    g.e(g.v(-0.95, 0.045, 0), g.v(1.28, 0.045, 0));
    // насечки шкалы
    for (let i = 0; i < 10; i++) {
      const x = -0.78 + i * 0.16;
      g.e(g.v(x, 0.03, 0.06), g.v(x, 0.09, 0.06));
    }
    ringXZ(g, 8, 0.06, 0.13, 0.06, -0.12, 0);
    return g.out();
  },

  // 2. Перископ
  periscope: () => {
    const g = G();
    let prev = ringXZ(g, 12, 0.15, -0.75);
    for (const y of [-0.4, 0.0, 0.3]) {
      const cur = ringXZ(g, 12, 0.15, y);
      tube(g, prev, cur);
      prev = cur;
    }
    box(g, -0.18, 0.18, 0.3, 0.52, -0.18, 0.42);
    box(g, -0.16, 0.16, -0.88, -0.75, -0.16, -0.02);
    // линзы
    ringXY(g, 12, 0.13, 0, 0.41, 0.42);
    ringXY(g, 12, 0.09, 0, -0.66, -0.02);
    // ручки
    for (const y of [-0.15, 0.12]) {
      g.arc(0.26, y, 0, 0.11, -Math.PI / 2, Math.PI / 2, 8, false);
      g.e(g.v(0.15, y, 0), g.v(0.26, y - 0.11, 0));
      g.e(g.v(0.15, y, 0), g.v(0.26, y + 0.11, 0));
    }
    return g.out();
  },

  // 3. Логарифмическая линейка
  slide_rule: () => {
    const g = G();
    box(g, -1.0, 1.0, -0.05, 0.05, -0.14, 0.14);
    box(g, -1.0, 1.0, 0.05, 0.12, -0.12, 0.05);
    box(g, -1.0, 1.0, -0.12, -0.05, -0.05, 0.12);
    // движок и курсор
    box(g, -0.95, 0.95, -0.035, 0.035, 0.145, 0.17);
    for (const x of [0.3, 0.42]) {
      box(g, x, x + 0.025, -0.16, 0.15, 0.15, 0.2);
    }
    box(g, 0.3, 0.445, 0.15, 0.17, 0.15, 0.2);
    box(g, 0.3, 0.445, -0.17, -0.15, 0.15, 0.2);
    // шкалы
    for (let i = 0; i < 16; i++) {
      const x = -0.9 + i * 0.12;
      g.e(g.v(x, 0.05, 0.12), g.v(x, 0.12, 0.12));
      g.e(g.v(x, -0.12, 0.12), g.v(x, -0.05, 0.12));
    }
    return g.out();
  },

  // 4. Паяльник
  soldering_iron: () => {
    const g = G();
    let prev = ringYZ(g, 12, 0.03, -0.95, 0, 0);
    for (const [r, x] of [[0.13, -0.9], [0.15, -0.65], [0.14, -0.4], [0.11, -0.22]]) {
      const cur = ringYZ(g, 12, r, x, 0, 0);
      tube(g, prev, cur);
      prev = cur;
    }
    const ferrule = ringYZ(g, 10, 0.1, -0.18, 0, 0);
    const shaft = ringYZ(g, 8, 0.045, -0.1, 0, 0);
    tube(g, ferrule, shaft);
    let p = shaft;
    for (const [r, x] of [[0.04, 0.35], [0.02, 0.68]]) {
      const cur = ringYZ(g, 8, r, x, 0, 0);
      tube(g, p, cur);
      p = cur;
    }
    g.e(g.v(0.68, 0.02, 0), g.v(0.85, 0, 0));
    g.e(g.v(0.68, -0.02, 0), g.v(0.85, 0, 0));
    // шнур
    g.curve((t) => [-0.98 - 0.25 * Math.sin(t * 2), 0.1 - 0.4 * t, 0.12 * Math.sin(t * 4)], 0, 1, 20, false);
    // подставка-спираль
    for (const [cx, cz] of [[0.25, 0.1], [0.42, -0.12]]) {
      ringXY(g, 12, 0.16, cx, -0.2, cz);
      ringXY(g, 12, 0.1, cx, -0.16, cz);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        g.e(g.v(cx + 0.16 * Math.cos(a), -0.2, cz + 0.16 * Math.sin(a)),
          g.v(cx + 0.1 * Math.cos(a), -0.16, cz + 0.1 * Math.sin(a)));
      }
    }
    return g.out();
  },

  // 5. Струбцина
  clamp: () => {
    const g = G();
    const arc = (r, a0, a1, n) => {
      const ids = [];
      for (let i = 0; i < n; i++) {
        const a = a0 + (a1 - a0) * (i / (n - 1));
        ids.push(g.v(r * Math.cos(a), r * Math.sin(a), 0));
      }
      g.poly(ids, false);
      return ids;
    };
    const outer = arc(0.72, 1.0, 5.28, 20);
    const inner = arc(0.54, 1.0, 5.28, 20);
    for (let i = 0; i < outer.length; i++) g.e(outer[i], inner[i]);
    g.e(outer[0], inner[0]);
    g.e(outer[outer.length - 1], inner[inner.length - 1]);
    // винт
    const topX = outer[0];
    void topX;
    const sx = 0.72 * Math.cos(1.0), sy = 0.72 * Math.sin(1.0);
    g.e(g.v(sx, sy + 0.04, 0), g.v(sx, sy + 0.45, 0));
    g.e(g.v(sx - 0.02, sy + 0.45, 0), g.v(sx + 0.02, sy + 0.45, 0));
    ringXY(g, 10, 0.1, sx, sy + 0.5, 0);
    box(g, sx - 0.12, sx + 0.12, sy - 0.02, sy + 0.1, -0.06, 0.06);
    // упор снизу
    box(g, sx - 0.1, sx + 0.1, -sy - 0.12, -sy, -0.06, 0.06);
    return g.out();
  },

  // 6. Стамеска
  chisel: () => {
    const g = G();
    let prev = ringYZ(g, 12, 0.04, -0.95, 0, 0);
    for (const [r, x] of [[0.14, -0.9], [0.16, -0.72], [0.15, -0.45], [0.12, -0.2], [0.11, -0.1]]) {
      const cur = ringYZ(g, 12, r, x, 0, 0);
      tube(g, prev, cur);
      prev = cur;
    }
    // полотно: трапеция к лезвию
    const b0 = [g.v(-0.08, 0.13, -0.03), g.v(-0.08, 0.13, 0.03), g.v(-0.08, -0.13, 0.03), g.v(-0.08, -0.13, -0.03)];
    const b1 = [g.v(0.72, 0.15, -0.012), g.v(0.72, 0.15, 0.012), g.v(0.72, -0.15, 0.012), g.v(0.72, -0.15, -0.012)];
    g.poly(b0, true);
    g.poly(b1, true);
    for (let i = 0; i < 4; i++) g.e(b0[i], b1[i]);
    // фаска
    g.e(g.v(0.72, 0.15, 0.012), g.v(0.82, 0.15, 0));
    g.e(g.v(0.72, -0.15, 0.012), g.v(0.82, -0.15, 0));
    g.e(g.v(0.82, 0.15, 0), g.v(0.82, -0.15, 0));
    return g.out();
  },
};
