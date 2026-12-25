// js/shapes50.js — пакет 50: предметы и фэнтези.
import { G, box, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK50 = {
  // 1. Саксофон
  saxophone: () => {
    const g = G();
    const spine = [
      [0.14, 0.92], [0.28, 0.78], [0.36, 0.52], [0.34, 0.18], [0.22, -0.16],
      [0.06, -0.48], [-0.08, -0.74], [-0.06, -0.9], [0.1, -0.94], [0.32, -0.82],
      [0.5, -0.58], [0.58, -0.28],
    ];
    const radii = [0.035, 0.045, 0.06, 0.075, 0.085, 0.1, 0.12, 0.15, 0.2, 0.27, 0.34, 0.38];
    let prev = null;
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i];
      const cur = ringXY(g, 10, radii[i], x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // раструб
    const bell = ringXY(g, 14, 0.4, 0.6, -0.36, 0);
    tube(g, prev, bell);
    // мундштук
    const m0 = ringXY(g, 8, 0.02, 0.06, 1.04, 0);
    tube(g, ringXY(g, 8, 0.035, 0.14, 0.92, 0), m0);
    // клапаны
    for (const [x, y] of [[0.28, 0.2], [0.2, 0.02], [0.12, -0.16], [0.04, -0.34], [-0.02, -0.52]]) {
      ringXY(g, 8, 0.055, x + 0.12, y, 0);
      g.e(g.v(x + 0.02, y, 0), g.v(x + 0.1, y, 0));
    }
    return g.out();
  },

  // 2. Калейдоскоп
  kaleidoscope: () => {
    const g = G();
    let prev = ringYZ(g, 14, 0.2, -0.7, 0, 0);
    for (const x of [-0.45, -0.1, 0.3, 0.62]) {
      const cur = ringYZ(g, 14, 0.2, x, 0, 0);
      tube(g, prev, cur);
      prev = cur;
    }
    ringYZ(g, 12, 0.3, 0.66, 0, 0);
    ringYZ(g, 12, 0.24, 0.72, 0, 0);
    ringYZ(g, 12, 0.13, -0.82, 0, 0);
    ringYZ(g, 12, 0.16, -0.74, 0, 0);
    // зеркала внутри
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      g.e(g.v(-0.68, 0.1 * Math.cos(a), 0.1 * Math.sin(a)), g.v(0.6, 0.1 * Math.cos(a), 0.1 * Math.sin(a)));
    }
    for (const x of [-0.4, -0.15, 0.1, 0.35]) {
      ringYZ(g, 8, 0.075, x, 0, 0);
      ringYZ(g, 6, 0.05, x + 0.08, 0.04, 0.04);
    }
    // подставка
    for (const sx of [-1, 1]) {
      g.e(g.v(sx * 0.45, -0.2, 0), g.v(sx * 0.6, -0.72, 0.24));
      g.e(g.v(sx * 0.45, -0.2, 0), g.v(sx * 0.6, -0.72, -0.24));
      g.e(g.v(sx * 0.6, -0.72, 0.24), g.v(sx * 0.6, -0.72, -0.24));
    }
    return g.out();
  },

  // 3. Музыкальная шкатулка
  music_box: () => {
    const g = G();
    box(g, -0.78, 0.78, -0.52, -0.12, -0.46, 0.46);
    // открытая крышка
    const lid = [[-0.78, -0.12, -0.46], [0.78, -0.12, -0.46], [0.78, 0.55, 0.1], [-0.78, 0.55, 0.1]];
    g.poly(lid.map((p) => g.v(...p)), true);
    // барабан с штифтами
    let prev = ringYZ(g, 12, 0.13, -0.45, -0.3, 0.02);
    for (const x of [-0.1, 0.25, 0.45]) {
      const cur = ringYZ(g, 12, 0.13, x, -0.3, 0.02);
      tube(g, prev, cur);
      prev = cur;
    }
    for (let i = 0; i < 8; i++) {
      const x = -0.4 + i * 0.11;
      const a = i * 1.7;
      g.e(g.v(x, -0.3 + 0.13 * Math.cos(a), 0.02 + 0.13 * Math.sin(a)),
        g.v(x, -0.3 + 0.21 * Math.cos(a), 0.02 + 0.21 * Math.sin(a)));
    }
    // гребёнка
    box(g, -0.45, 0.45, -0.36, -0.32, 0.2, 0.38);
    for (let i = 0; i < 10; i++) {
      const x = -0.4 + i * 0.09;
      g.e(g.v(x, -0.32, 0.2), g.v(x, -0.32, 0.42));
    }
    // ручка завода
    g.e(g.v(0.78, -0.3, 0.0), g.v(1.0, -0.3, 0.0));
    ringXY(g, 10, 0.09, 1.06, -0.3, 0);
    for (const [x, z] of [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]]) g.e(g.v(x, -0.52, z), g.v(x, -0.58, z));
    return g.out();
  },

  // 4. Лавовая лампа
  lava_lamp: () => {
    const g = G();
    const base = [[0.34, -0.9], [0.38, -0.82], [0.3, -0.55], [0.22, -0.3], [0.22, -0.22]];
    let prev = null;
    for (const [r, y] of base) {
      const cur = ringXZ(g, 16, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    let p = ringXZ(g, 16, 0.24, -0.24);
    for (const [r, y] of [[0.32, -0.05], [0.37, 0.2], [0.34, 0.4], [0.24, 0.55], [0.16, 0.62]]) {
      const cur = ringXZ(g, 16, r, y);
      tube(g, p, cur);
      p = cur;
    }
    let cap = p;
    for (const [r, y] of [[0.19, 0.66], [0.15, 0.76], [0.06, 0.82]]) {
      const cur = ringXZ(g, 10, r, y);
      tube(g, cap, cur);
      cap = cur;
    }
    // капли воска внутри
    for (const [cx, cy, cz, r] of [[0, -0.08, 0, 0.13], [0.06, 0.18, -0.04, 0.1], [-0.05, 0.36, 0.05, 0.07], [0.02, 0.5, 0.0, 0.05]]) {
      ringXZ(g, 10, r, cy, r, cx, cz);
      ringXZ(g, 10, r * 0.75, cy + r * 0.8, r * 0.75, cx, cz);
      ringXZ(g, 10, r * 0.35, cy + r * 1.2, r * 0.35, cx, cz);
    }
    return g.out();
  },

  // 5. Журавлик оригами
  origami_crane: () => {
    const g = G();
    const front = [0.5, 0.16, 0], back = [-0.5, 0.26, 0], top = [0, 0.52, 0], belly = [0, -0.26, 0];
    const f = g.v(...front), b = g.v(...back), tp = g.v(...top), bl = g.v(...belly);
    // тело-ромб
    g.e(f, tp); g.e(tp, b); g.e(b, bl); g.e(bl, f); g.e(tp, bl);
    // крылья
    for (const sz of [-1, 1]) {
      const w = g.v(0, 0.68, sz * 0.82);
      g.e(tp, w); g.e(bl, w); g.e(f, w); g.e(b, w);
    }
    // шея и клюв
    const n1 = g.v(0.56, 0.32, 0), n2 = g.v(0.8, 0.62, 0), hd = g.v(0.94, 0.5, 0), bk = g.v(1.08, 0.46, 0);
    g.e(f, n1); g.e(n1, n2); g.e(n2, hd); g.e(hd, bk); g.e(tp, n2);
    // хвост
    const tl1 = g.v(-0.82, 0.5, 0), tl2 = g.v(-0.98, 0.58, 0);
    g.e(b, tl1); g.e(tl1, tl2); g.e(tp, tl1);
    return g.out();
  },

  // 6. Дирижабль
  zeppelin: () => {
    const g = G();
    const prof = [
      [-0.95, 0.03], [-0.85, 0.14], [-0.65, 0.26], [-0.35, 0.35], [0.0, 0.38],
      [0.35, 0.35], [0.65, 0.26], [0.85, 0.14], [1.0, 0.04],
    ];
    let prev = null;
    for (const [x, r] of prof) {
      const cur = ringYZ(g, 16, r, x, 0.08, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // рёбра корпуса
    for (const k of [0, 4, 8, 12]) {
      const ids = [];
      for (let i = 0; i < prof.length; i++) {
        const [x, r] = prof[i];
        const a = (k / 16) * TAU;
        ids.push(g.v(x, 0.08 + r * Math.cos(a), r * Math.sin(a)));
      }
      g.poly(ids, false);
    }
    // оперение
    for (const sz of [-1, 1]) {
      g.poly([g.v(-0.88, 0.1, sz * 0.05), g.v(-1.05, 0.12, sz * 0.52), g.v(-0.96, 0.12, sz * 0.5), g.v(-0.8, 0.1, sz * 0.2)], true);
    }
    g.poly([g.v(-0.88, 0.1, 0), g.v(-1.02, 0.6, 0), g.v(-0.96, 0.6, 0), g.v(-0.78, 0.24, 0)], true);
    g.poly([g.v(-0.88, 0.06, 0), g.v(-1.02, -0.42, 0), g.v(-0.96, -0.42, 0), g.v(-0.78, -0.1, 0)], true);
    // гондола
    box(g, -0.3, 0.25, -0.42, -0.26, -0.1, 0.1);
    for (const x of [-0.18, 0.12]) g.e(g.v(x, -0.26, 0), g.v(x, -0.14, 0));
    // винты
    for (const x of [-0.95, -0.72]) {
      ringYZ(g, 10, 0.16, x, 0.08, 0.07);
      g.e(g.v(x, 0.08 + 0.16, 0.07), g.v(x, 0.08 - 0.16, 0.07));
      g.e(g.v(x, 0.08, 0.07 + 0.16), g.v(x, 0.08, 0.07 - 0.16));
    }
    return g.out();
  },
};
