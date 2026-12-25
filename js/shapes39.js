// js/shapes39.js — пакет 39: транспорт и механика.
import { G, box, tube, ringXZ, ringXY, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK39 = {
  // 1. Бульдозер
  bulldozer: () => {
    const g = G();
    for (const z of [-0.42, 0.42]) {
      box(g, -0.85, 0.75, -0.55, -0.32, z - 0.11, z + 0.11);
      for (const x of [-0.65, -0.25, 0.15, 0.55]) ringXY(g, 10, 0.16, x, -0.44, z);
    }
    box(g, -0.6, 0.45, -0.32, 0.05, -0.32, 0.32);
    box(g, -0.25, 0.22, 0.05, 0.5, -0.28, 0.28);
    for (const z of [-0.28, 0.28]) g.e(g.v(0.45, -0.12, z), g.v(0.78, -0.32, z));
    box(g, 0.76, 0.86, -0.68, 0.0, -0.56, 0.56);
    g.e(g.v(0.86, -0.68, -0.56), g.v(0.95, -0.45, -0.56));
    g.e(g.v(0.86, -0.68, 0.56), g.v(0.95, -0.45, 0.56));
    g.e(g.v(0.1, 0.5, 0.16), g.v(0.1, 0.68, 0.16));
    box(g, 0.06, 0.14, 0.68, 0.72, 0.12, 0.2);
    return g.out();
  },

  // 2. Башенный кран
  crane: () => {
    const g = G();
    const legX = 0.44, legZ = 0.3;
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      g.e(g.v(sx * legX, -0.9, sz * legZ), g.v(sx * legX, 0.32, sz * legZ));
    const levels = [-0.75, -0.45, -0.15, 0.15];
    for (let k = 0; k < levels.length; k++) {
      const y = levels[k];
      g.poly([g.v(-legX, y, -legZ), g.v(legX, y, -legZ), g.v(legX, y, legZ), g.v(-legX, y, legZ)], true);
    }
    for (let k = 0; k + 1 < levels.length; k++) {
      const y0 = levels[k], y1 = levels[k + 1], flip = k % 2 === 0;
      g.e(g.v(-legX, y0, -legZ), g.v(legX, y1, -legZ));
      g.e(g.v(legX, y0, legZ), g.v(-legX, y1, legZ));
      g.e(g.v(-legX, y0, legZ), g.v(-legX, y1, -legZ));
      g.e(g.v(legX, y0, -legZ), g.v(legX, y1, legZ));
      void flip;
    }
    box(g, -0.55, -0.25, 0.32, 0.5, -0.25, 0.25); // противовес
    // стрела: решётка
    const jib = { x0: -0.3, x1: 1.05, y0: 0.36, y1: 0.52, z: 0.14 };
    for (const y of [jib.y0, jib.y1]) for (const z of [-jib.z, jib.z])
      g.e(g.v(jib.x0, y, z), g.v(jib.x1, y, z));
    for (let i = 0; i < 6; i++) {
      const xa = jib.x0 + i * 0.225, xb = xa + 0.225;
      g.e(g.v(xa, jib.y0, -jib.z), g.v(xb, jib.y1, -jib.z));
      g.e(g.v(xa, jib.y0, jib.z), g.v(xb, jib.y1, jib.z));
      g.e(g.v(xa, jib.y0, -jib.z), g.v(xa, jib.y1, -jib.z));
    }
    box(g, 0.1, 0.5, 0.32, 0.6, 0.16, 0.32); // кабина
    g.e(g.v(0.85, jib.y0, 0.0), g.v(0.85, -0.25, 0.0));
    ringXY(g, 8, 0.07, 0.85, -0.32, 0.0);
    return g.out();
  },

  // 3. Погрузчик
  forklift: () => {
    const g = G();
    for (const z of [-0.34, 0.34]) {
      ringXY(g, 12, 0.24, 0.28, -0.42, z);
      ringXY(g, 12, 0.17, -0.45, -0.5, z);
    }
    box(g, -0.6, 0.3, -0.25, 0.12, -0.3, 0.3);
    box(g, -0.48, -0.1, 0.12, 0.38, -0.26, 0.26); // сиденье
    box(g, -0.05, 0.29, 0.12, 0.52, -0.28, 0.28); // груз
    // мачта
    for (const z of [-0.2, 0.2]) g.e(g.v(0.62, -0.62, z), g.v(0.62, 0.62, z));
    for (const y of [-0.62, -0.2, 0.2, 0.62]) g.e(g.v(0.62, y, -0.2), g.v(0.62, y, 0.2));
    // вилы
    for (const z of [-0.12, 0.12]) {
      g.e(g.v(0.62, -0.5, z), g.v(0.92, -0.5, z));
      g.e(g.v(0.92, -0.5, z), g.v(0.92, -0.62, z));
    }
    // крыша
    const roof = [[-0.48, 0.6, -0.28], [0.28, 0.6, -0.28], [0.28, 0.6, 0.28], [-0.48, 0.6, 0.28]].map((p) => g.v(...p));
    g.poly(roof, true);
    for (const [x, z] of [[-0.48, -0.28], [-0.48, 0.28], [0.28, -0.28], [0.28, 0.28]])
      g.e(g.v(x, x < 0 ? 0.12 : 0.52, z), g.v(x, 0.6, z));
    return g.out();
  },

  // 4. Трактор
  tractor: () => {
    const g = G();
    for (const z of [-0.38, 0.38]) {
      const big = ringXY(g, 14, 0.42, -0.38, -0.42, z);
      ringXY(g, 10, 0.16, -0.38, -0.42, z);
      for (let i = 0; i < 14; i += 2) {
        const a = (i / 14) * TAU;
        g.e(g.v(-0.38 + 0.16 * Math.cos(a), -0.42 + 0.16 * Math.sin(a), z),
          g.v(-0.38 + 0.42 * Math.cos(a), -0.42 + 0.42 * Math.sin(a), z));
      }
      void big;
      ringXY(g, 12, 0.25, 0.5, -0.55, z);
    }
    box(g, -0.65, 0.55, -0.28, 0.08, -0.28, 0.28);
    box(g, 0.1, 0.62, 0.0, 0.2, -0.22, 0.22);
    g.e(g.v(0.35, 0.2, 0.16), g.v(0.35, 0.42, 0.16));
    ringXY(g, 10, 0.07, 0.35, 0.45, 0.16);
    // кабина-каркас
    for (const [x, z] of [[-0.62, -0.26], [-0.62, 0.26], [-0.1, -0.26], [-0.1, 0.26]])
      g.e(g.v(x, 0.08, z), g.v(x, 0.52, z));
    const roof = [[-0.62, 0.52, -0.28], [-0.1, 0.52, -0.28], [-0.1, 0.52, 0.28], [-0.62, 0.52, 0.28]].map((p) => g.v(...p));
    g.poly(roof, true);
    ringXY(g, 10, 0.13, -0.32, 0.32, 0.0);
    g.e(g.v(-0.5, 0.25, 0.0), g.v(-0.42, 0.3, 0.0));
    return g.out();
  },

  // 5. Ветряная турбина
  wind_turbine: () => {
    const g = G();
    let prev = ringXZ(g, 8, 0.18, -0.9);
    for (const [r, y] of [[0.15, -0.4], [0.12, 0.1], [0.1, 0.42]]) {
      const cur = ringXZ(g, 8, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    box(g, -0.1, 0.44, 0.42, 0.58, -0.12, 0.12);
    ringYZ(g, 10, 0.07, 0.46, 0.5, 0);
    for (const ang of [Math.PI / 2, Math.PI / 2 + TAU / 3, Math.PI / 2 + 2 * TAU / 3]) {
      const y = 0.5 + Math.cos(ang), z = Math.sin(ang);
      const root = [0.48, 0.5 + 0.07 * Math.cos(ang), 0.07 * Math.sin(ang)];
      const mid = [0.48, 0.5 + 0.55 * Math.cos(ang) + 0.07 * Math.sin(ang), 0.55 * Math.sin(ang) - 0.07 * Math.cos(ang)];
      const tip = [0.48, 0.5 + 1.0 * Math.cos(ang), 1.0 * Math.sin(ang)];
      g.e(g.v(...root), g.v(...mid));
      g.e(g.v(...mid), g.v(...tip));
      g.e(g.v(root[0], root[1] + 0.05 * Math.sin(ang), root[2] - 0.05 * Math.cos(ang)),
        g.v(mid[0], mid[1] + 0.08 * Math.sin(ang), mid[2] - 0.08 * Math.cos(ang)));
      g.e(g.v(mid[0], mid[1] + 0.08 * Math.sin(ang), mid[2] - 0.08 * Math.cos(ang)), g.v(...tip));
      void y; void z;
    }
    return g.out();
  },

  // 6. Коленчатый вал
  crankshaft: () => {
    const g = G();
    g.e(g.v(-0.95, 0, 0), g.v(0.95, 0, 0));
    const angles = [0, Math.PI, Math.PI, 0];
    for (let k = 0; k < 5; k++) {
      const x = -0.85 + k * 0.425;
      ringYZ(g, 10, 0.14, x, 0, 0);
    }
    for (let k = 0; k < 4; k++) {
      const x = -0.64 + k * 0.425;
      const a = angles[k];
      const py = 0.3 * Math.cos(a), pz = 0.3 * Math.sin(a);
      for (const dx of [-0.09, 0.09]) {
        const r1 = ringYZ(g, 10, 0.12, x + dx, py, pz);
        void r1;
        g.e(g.v(x + dx, 0, 0), g.v(x + dx, py, pz));
        // щека
        const w1 = g.v(x + dx, 0.12 * Math.cos(a + Math.PI / 2), 0.12 * Math.sin(a + Math.PI / 2));
        const w2 = g.v(x + dx, -0.12 * Math.cos(a + Math.PI / 2), -0.12 * Math.sin(a + Math.PI / 2));
        void w1; void w2;
      }
      const p1 = ringYZ(g, 10, 0.11, x - 0.09, py, pz);
      const p2 = ringYZ(g, 10, 0.11, x + 0.09, py, pz);
      tube(g, p1, p2);
    }
    return g.out();
  },
};
