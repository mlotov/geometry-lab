// js/shapes40.js — пакет 40: предметы.
import { G, box, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK40 = {
  // 1. Пишущая машинка
  typewriter: () => {
    const g = G();
    box(g, -0.9, 0.9, -0.6, -0.3, -0.5, 0.5);
    box(g, -0.82, 0.82, -0.3, -0.05, -0.42, 0.42);
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 9; k++) {
        const x = -0.62 + k * 0.155 + r * 0.02;
        const y = -0.26 + r * 0.055;
        const z = 0.36 - r * 0.13;
        box(g, x - 0.045, x + 0.045, y, y + 0.025, z - 0.045, z + 0.045);
      }
    }
    box(g, -0.95, 0.95, 0.12, 0.22, -0.52, -0.38);
    const a = ringYZ(g, 10, 0.09, -0.92, 0.28, -0.45);
    const b = ringYZ(g, 10, 0.09, 0.92, 0.28, -0.45);
    for (let i = 0; i < 10; i++) g.e(a[i], b[i]);
    // лист бумаги
    g.poly([g.v(-0.4, 0.22, -0.45), g.v(0.4, 0.22, -0.45), g.v(0.34, 0.86, -0.68), g.v(-0.34, 0.86, -0.68)], true);
    // рычаг возврата
    g.e(g.v(0.86, 0.05, 0.2), g.v(1.0, 0.22, 0.35));
    ringXZ(g, 8, 0.06, 0.22, 0.06, 1.0, 0.35);
    return g.out();
  },

  // 2. Швейная машина
  sewing_machine: () => {
    const g = G();
    box(g, -0.85, 0.85, -0.85, -0.78, -0.45, 0.45);
    for (const [x, z] of [[-0.78, -0.4], [-0.78, 0.4], [0.78, -0.4], [0.78, 0.4]])
      g.e(g.v(x, -0.78, z), g.v(x, -0.98, z));
    box(g, -0.62, 0.62, -0.78, -0.66, -0.36, 0.36);
    box(g, -0.62, -0.46, -0.66, 0.22, -0.18, 0.18);
    box(g, -0.62, 0.56, 0.02, 0.22, -0.16, 0.16);
    box(g, 0.36, 0.56, -0.4, 0.22, -0.16, 0.16);
    g.e(g.v(0.46, -0.4, 0), g.v(0.46, -0.62, 0));
    g.e(g.v(0.4, -0.4, 0), g.v(0.52, -0.4, 0));
    ringYZ(g, 12, 0.2, -0.68, 0.02, 0);
    for (let i = 0; i < 12; i += 2) {
      const a = (i / 12) * TAU;
      g.e(g.v(-0.68, 0.02, 0), g.v(-0.68, 0.02 + 0.17 * Math.cos(a), 0.17 * Math.sin(a)));
    }
    g.e(g.v(-0.3, 0.22, 0.1), g.v(-0.3, 0.42, 0.1));
    ringXZ(g, 8, 0.07, 0.42, 0.05, -0.3, 0.1);
    ringXZ(g, 8, 0.05, 0.5, 0.04, -0.3, 0.1);
    return g.out();
  },

  // 3. Бинокль
  binoculars: () => {
    const g = G();
    for (const sx of [-1, 1]) {
      const cx = sx * 0.24;
      const prof = [
        [0.14, 0.42], [0.13, 0.32], [0.17, 0.0], [0.19, -0.25], [0.22, -0.42],
      ];
      let prev = null;
      for (const [r, y] of prof) {
        const cur = ringXZ(g, 12, r, y, r, cx, 0);
        if (prev) tube(g, prev, cur);
        prev = cur;
      }
      g.arc(cx, 0.42, -0.0, 0.1, 0, Math.PI, 8, false);
      ringXZ(g, 12, 0.1, -0.52, 0.1, cx, 0);
    }
    box(g, -0.12, 0.12, 0.02, 0.16, -0.06, 0.06);
    g.e(g.v(0, 0.12, 0), g.v(0, 0.2, 0));
    ringXY(g, 8, 0.05, 0, 0.22, 0);
    return g.out();
  },

  // 4. Барометр
  barometer: () => {
    const g = G();
    ringXY(g, 24, 0.58, 0, 0.05, 0);
    ringXY(g, 24, 0.58, 0, 0.05, -0.08);
    ringXY(g, 24, 0.5, 0, 0.05, 0.02);
    // насечки циферблата
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.e(g.v(0.4 * Math.cos(a), 0.05 + 0.4 * Math.sin(a), 0.02),
        g.v(0.5 * Math.cos(a), 0.05 + 0.5 * Math.sin(a), 0.02));
    }
    // стрелка
    const na = 2.2;
    g.e(g.v(0, 0.05, 0.03), g.v(0.36 * Math.cos(na), 0.05 + 0.36 * Math.sin(na), 0.03));
    g.e(g.v(0, 0.05, 0.03), g.v(-0.12 * Math.cos(na), 0.05 - 0.12 * Math.sin(na), 0.03));
    ringXY(g, 8, 0.06, 0, 0.05, 0.04);
    ringXY(g, 12, 0.14, 0, -0.22, 0.02);
    // стойка
    box(g, -0.07, 0.07, -0.35, -0.25, -0.06, 0.06);
    box(g, -0.35, 0.35, -0.42, -0.35, -0.12, 0.12);
    return g.out();
  },

  // 5. Оррери (модель Солнечной системы)
  orrery: () => {
    const g = G();
    box(g, -0.42, 0.42, -0.95, -0.85, -0.42, 0.42);
    let prev = ringXZ(g, 8, 0.12, -0.85);
    for (const [r, y] of [[0.08, -0.5], [0.06, -0.1], [0.07, 0.0]]) {
      const cur = ringXZ(g, 8, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    ringXZ(g, 12, 0.11, 0.12);
    ringXZ(g, 12, 0.1, -0.04);
    const orbits = [0.32, 0.5, 0.68, 0.86];
    orbits.forEach((R, i) => {
      ringXZ(g, 28, R, 0.02);
      const a = 0.9 + i * 1.7;
      const px = R * Math.cos(a), pz = R * Math.sin(a);
      g.e(g.v(0, 0.02, 0), g.v(px, 0.02, pz));
      const s = 0.045 + i * 0.012;
      ringXZ(g, 8, s, 0.02, s, px, pz);
      ringXZ(g, 8, s, 0.02 + s, s, px, pz);
      g.e(g.v(px, 0.02, pz), g.v(px, 0.02 + s, pz));
    });
    return g.out();
  },

  // 6. Волынка
  bagpipes: () => {
    const g = G();
    const prof = [[0.05, -0.3], [0.24, -0.25], [0.35, -0.08], [0.33, 0.12], [0.22, 0.28], [0.06, 0.34]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringYZ(g, 14, r, 0, y * 0.3, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // дроны
    for (const [x, z, top] of [[-0.12, -0.1, 0.92], [0.05, -0.14, 1.02], [0.18, 0.08, 0.86]]) {
      g.e(g.v(x * 0.5, 0.1, z * 0.5), g.v(x * 1.3, top, z * 1.3));
      ringXZ(g, 8, 0.05, top, 0.05, x * 1.3, z * 1.3);
      ringXZ(g, 8, 0.035, top + 0.08, 0.04, x * 1.3, z * 1.3);
    }
    // трубка для вдувания
    g.e(g.v(0.02, 0.15, 0.28), g.v(-0.1, 0.35, 0.62));
    ringYZ(g, 8, 0.035, -0.1, 0.35, 0.62);
    // чантер
    g.e(g.v(0.05, -0.28, 0.05), g.v(0.12, -0.92, 0.1));
    for (const y of [-0.45, -0.58, -0.7, -0.82]) ringXZ(g, 8, 0.035, y, 0.035, 0.07, 0.07);
    ringXZ(g, 8, 0.05, -0.95, 0.05, 0.12, 0.1);
    return g.out();
  },

  // 7. Самовар
  samovar: () => {
    const g = G();
    const prof = [
      [0.28, -0.9], [0.32, -0.84], [0.22, -0.78], [0.3, -0.55], [0.38, -0.25],
      [0.38, 0.05], [0.3, 0.28], [0.2, 0.36], [0.22, 0.42], [0.1, 0.48], [0.03, 0.52],
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 16, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    for (const sx of [-1, 1]) {
      g.arc(sx * 0.42, 0.08, 0, 0.16, sx > 0 ? -Math.PI / 2 : Math.PI / 2, sx > 0 ? Math.PI / 2 : 3 * Math.PI / 2, 8, false);
      g.e(g.v(sx * 0.34, 0.08, 0), g.v(sx * 0.42, 0.08, 0));
    }
    // носик
    g.e(g.v(0, -0.05, 0.36), g.v(0, -0.12, 0.62));
    g.e(g.v(0.06, -0.05, 0.36), g.v(0.06, -0.12, 0.62));
    ringYZ(g, 8, 0.035, 0, -0.12, 0.64);
    // кран
    g.e(g.v(0, -0.62, 0.32), g.v(0, -0.66, 0.5));
    box(g, -0.04, 0.04, -0.5, -0.46, 0.38, 0.44);
    return g.out();
  },
};
