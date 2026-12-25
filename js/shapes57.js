// js/shapes57.js — пакет 57: предметы и инструменты.
import { G, box, tube, ringXZ, ringXY, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK57 = {
  // 1. Газонокосилка
  lawn_mower: () => {
    const g = G();
    box(g, -0.45, 0.4, -0.32, 0.02, -0.34, 0.34);
    // двигатель
    let prev = null;
    for (const [y, r] of [[0.02, 0.2], [0.16, 0.18], [0.28, 0.12]]) {
      const cur = ringXZ(g, 12, r, y, r, -0.05, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // травосборник
    let bag = ringYZ(g, 12, 0.18, -0.55, -0.16, 0);
    bag = ringYZ(g, 12, 0.18, -0.62, -0.2, 0);
    ringYZ(g, 12, 0.18, -0.72, -0.22, 0);
    // ручка
    for (const z of [-0.24, 0.24]) {
      g.e(g.v(-0.4, 0.02, z), g.v(-0.85, 0.62, z));
      g.e(g.v(-0.85, 0.62, z), g.v(-0.6, 0.66, z));
    }
    g.e(g.v(-0.72, 0.64, -0.28), g.v(-0.72, 0.64, 0.28));
    // колёса
    for (const x of [0.36, -0.4]) for (const z of [-0.38, 0.38]) ringYZ(g, 10, 0.12, x, -0.38, z);
    return g.out();
  },

  // 2. Тачка
  wheelbarrow: () => {
    const g = G();
    // кузов-корыто
    const tray = [
      [[-0.12, 0.1, -0.28], [0.46, 0.02, -0.32], [0.46, 0.02, 0.32], [-0.12, 0.1, 0.28]],
      [[-0.12, 0.32, -0.36], [0.46, 0.3, -0.4], [0.46, 0.3, 0.4], [-0.12, 0.32, 0.36]],
    ];
    const b = tray[0].map((p) => g.v(...p));
    const t = tray[1].map((p) => g.v(...p));
    g.poly(b, true);
    g.poly(t, true);
    tube(g, b, t);
    // ручки-поручни
    for (const sz of [-1, 1]) {
      g.e(g.v(-0.12, 0.3, sz * 0.3), g.v(-0.85, 0.46, sz * 0.26));
      g.e(g.v(-0.85, 0.46, sz * 0.26), g.v(-0.85, 0.52, sz * 0.26));
      g.e(g.v(-0.3, 0.24, sz * 0.24), g.v(-0.85, 0.46, sz * 0.26));
    }
    // упорные ножки
    for (const sz of [-1, 1]) g.e(g.v(-0.12, 0.1, sz * 0.24), g.v(-0.2, -0.5, sz * 0.28));
    g.e(g.v(-0.2, -0.5, -0.28), g.v(-0.2, -0.5, 0.28));
    // колесо
    ringYZ(g, 16, 0.28, 0.56, -0.42, 0);
    ringYZ(g, 10, 0.09, 0.56, -0.42, 0);
    g.e(g.v(0.46, 0.02, 0), g.v(0.56, -0.42, 0));
    for (const sz of [-1, 1]) g.e(g.v(0.56, -0.42, sz * 0.06), g.v(0.56, -0.42, sz * 0.18));
    return g.out();
  },

  // 3. Лопата
  shovel: () => {
    const g = G();
    // черенок
    g.e(g.v(0, 0.35, 0), g.v(0, 0.9, 0));
    g.e(g.v(0.03, 0.35, 0), g.v(0.03, 0.9, 0));
    // D-образная рукоятка
    g.arc(0.015, 1.02, 0, 0.12, -0.3, Math.PI + 0.3, 12, false);
    // штык
    const blade = [
      [0.0, 0.34, -0.2], [0.0, 0.34, 0.2], [-0.02, 0.05, 0.22], [-0.04, -0.28, 0.12],
      [-0.05, -0.42, 0.0], [-0.04, -0.28, -0.12], [-0.02, 0.05, -0.22],
    ].map((p) => g.v(...p));
    g.poly(blade, true);
    // рёбра жёсткости
    g.e(g.v(0, 0.34, 0), g.v(-0.05, -0.38, 0));
    g.e(g.v(0, 0.2, 0), g.v(-0.04, 0.12, 0.21));
    g.e(g.v(0, 0.2, 0), g.v(-0.04, 0.12, -0.21));
    g.e(g.v(-0.02, 0.3, 0), g.v(-0.05, -0.35, 0));
    return g.out();
  },

  // 4. Грабли
  rake: () => {
    const g = G();
    g.e(g.v(0, 0.72, 0), g.v(0, -0.15, 0));
    g.e(g.v(0.025, 0.72, 0), g.v(0.025, -0.15, 0));
    g.poly([g.v(0, 0.72, -0.06), g.v(0, 0.84, -0.06), g.v(0, 0.84, 0.06), g.v(0, 0.72, 0.06)], true);
    // поперечина
    g.e(g.v(-0.03, -0.18, -0.55), g.v(-0.03, -0.18, 0.55));
    g.e(g.v(-0.03, -0.28, -0.55), g.v(-0.03, -0.28, 0.55));
    // зубья
    for (let i = 0; i <= 10; i++) {
      const z = -0.55 + (1.1 * i) / 10;
      g.e(g.v(-0.03, -0.28, z), g.v(-0.12, -0.46, z));
    }
    // стяжка
    g.e(g.v(-0.02, -0.1, 0), g.v(-0.02, -0.18, -0.5));
    g.e(g.v(-0.02, -0.1, 0), g.v(-0.02, -0.18, 0.5));
    return g.out();
  },

  // 5. Лейка
  watering_can: () => {
    const g = G();
    let prev = null;
    for (const [y, r] of [[-0.55, 0.34], [-0.5, 0.36], [0.0, 0.34], [0.32, 0.32], [0.36, 0.28]]) {
      const cur = ringXZ(g, 16, r, y, r, -0.1, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    ringXZ(g, 12, 0.14, 0.36, 0.14, -0.1, 0);
    // носик
    let sp = null;
    for (const [x, y, r] of [[0.2, -0.35, 0.09], [0.5, -0.18, 0.075], [0.78, 0.02, 0.06], [0.9, 0.12, 0.05]]) {
      const cur = ringYZ(g, 10, r, x, y, 0);
      if (sp) tube(g, sp, cur);
      sp = cur;
    }
    // рассеиватель
    const rose = ringYZ(g, 12, 0.16, 0.94, 0.15, 0);
    for (let i = 0; i < 12; i += 2) g.e(g.v(0.9, 0.12, 0), rose[i]);
    // ручки
    g.arc(0.22, -0.1, 0, 0.3, -1.2, 1.2, 10, false);
    g.arc(-0.42, 0.05, 0, 0.32, Math.PI - 0.9, Math.PI + 0.9, 10, false);
    g.e(g.v(-0.42, 0.37, 0), g.v(-0.12, 0.32, 0));
    g.e(g.v(-0.42, -0.27, 0), g.v(-0.12, -0.3, 0));
    return g.out();
  },

  // 6. Гамак
  hammock: () => {
    const g = G();
    // стойки
    for (const sx of [-1, 1]) {
      g.e(g.v(sx * 0.95, -0.6, -0.34), g.v(sx * 0.95, 0.62, 0));
      g.e(g.v(sx * 0.95, -0.6, 0.34), g.v(sx * 0.95, 0.62, 0));
      g.e(g.v(sx * 0.95, 0.62, -0.34), g.v(sx * 0.95, 0.62, 0.34));
      g.e(g.v(sx * 0.95, 0.5, -0.34), g.v(sx * 0.95, 0.5, 0.34));
    }
    // полотно
    const nx = 18, nz = 6;
    const pt = (i, j) => {
      const s = i / nx, t = j / nz;
      const x = -0.92 + 1.84 * s;
      const sag = 0.62 - 1.05 * Math.sin(Math.PI * s) * Math.sin(Math.PI * t);
      const z = -0.42 + 0.84 * t;
      return [x, sag * 0.72 - 0.05, z * (0.35 + 0.65 * Math.sin(Math.PI * s))];
    };
    const ids = [];
    for (let i = 0; i <= nx; i++) {
      const row = [];
      for (let j = 0; j <= nz; j++) row.push(g.v(...pt(i, j)));
      ids.push(row);
    }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i < nx) g.e(ids[i][j], ids[i + 1][j]);
      if (j < nz) g.e(ids[i][j], ids[i][j + 1]);
    }
    // стропы
    for (const sx of [-1, 1]) {
      const col = sx < 0 ? ids[0] : ids[nx];
      for (const j of [0, 3, 6]) g.e(col[j], g.v(sx * 0.95, 0.5, sx * 0.0));
    }
    return g.out();
  },

  // 7. Птичья клетка
  birdcage: () => {
    const g = G();
    const base = ringXZ(g, 20, 0.55, -0.72, 0.55);
    const mid = ringXZ(g, 20, 0.55, -0.05, 0.55);
    const shoulder = ringXZ(g, 20, 0.5, 0.15, 0.5);
    const top = ringXZ(g, 20, 0.14, 0.52, 0.14);
    const hook = ringXY(g, 12, 0.12, 0, 0.72, 0);
    // прутья
    for (let i = 0; i < 20; i++) {
      g.e(base[i], mid[i]);
      g.e(mid[i], shoulder[i]);
    }
    tube(g, shoulder, top);
    for (let i = 0; i < 20; i += 2) g.e(top[i], hook[i % 12]);
    g.e(base[0], mid[10]);
    g.e(base[10], mid[0]);
    // дверца
    g.poly([base[0], g.v(0, -0.72, 0.3), g.v(0, -0.2, 0.3), mid[0]], true);
    g.e(g.v(0, -0.72, 0.3), g.v(0, -0.2, 0.3));
    // жёрдочка и качели
    g.e(g.v(-0.45, -0.35, 0), g.v(0.45, -0.35, 0));
    g.e(g.v(-0.2, 0.0, 0.18), g.v(-0.2, -0.32, 0.18));
    g.e(g.v(0.2, 0.0, 0.18), g.v(0.2, -0.32, 0.18));
    g.e(g.v(-0.2, -0.32, 0.18), g.v(0.2, -0.32, 0.18));
    ringXZ(g, 10, 0.14, -0.56, 0.14);
    return g.out();
  },

  // 8. Удочка
  fishing_rod: () => {
    const g = G();
    // удилище дугой
    const p = g.curve((t) => [-0.9 + 1.55 * t, 0.55 * Math.sin(t * 1.3) - 0.25 * t, 0.12 * Math.sin(t * 2)], 0, 1, 24, false);
    // рукоять
    g.e(g.v(-0.95, 0, 0), g.v(-0.55, 0, 0));
    ringYZ(g, 10, 0.045, -0.9, 0, 0);
    ringYZ(g, 10, 0.045, -0.6, 0, 0);
    // катушка
    ringXY(g, 12, 0.16, -0.62, -0.2, 0.06);
    ringXY(g, 12, 0.16, -0.62, -0.2, 0.12);
    ringXY(g, 8, 0.07, -0.62, -0.2, 0.09);
    g.e(g.v(-0.62, -0.05, 0), g.v(-0.62, -0.04, 0.06));
    g.e(g.v(-0.78, -0.2, 0.16), g.v(-0.9, -0.26, 0.18));
    ringXY(g, 8, 0.06, -0.93, -0.27, 0.18);
    // леска
    const tip = g.v(0.66, 0.34, 0);
    g.curve((t) => [0.66 + 0.1 * t, 0.34 - 1.15 * t, 0.02 * Math.sin(6 * t)], 0, 1, 16, false);
    // поплавок и крючок
    ringXZ(g, 10, 0.07, -0.55, 0.07, 0.72, 0);
    ringXZ(g, 10, 0.05, -0.42, 0.05, 0.72, 0);
    g.curve((t) => [0.8 - 0.16 * Math.sin(Math.PI * t), -0.95 + 0.14 * t, 0.02], 0, 1, 8, false);
    void p; void tip;
    return g.out();
  },

  // 9. Бумеранг
  boomerang: () => {
    const g = G();
    // два расходящихся клина с сечением-ромбом
    // верхняя и нижняя плоскости крыла
    const makeWing = (ang) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const st = [[-0.12, 0.1], [0.22, 0.2], [0.6, 0.22], [1.0, 0.06]];
      const edge = (side, y) => st.map(([r, w]) => {
        const off = (side * w) / 2;
        return g.v(r * c - off * s, y, r * s + off * c);
      });
      const l0 = edge(-1, 0.03), r0 = edge(1, 0.03);
      const l1 = edge(-1, -0.03), r1 = edge(1, -0.03);
      for (let i = 0; i + 1 < st.length; i++) {
        g.e(l0[i], l0[i + 1]); g.e(r0[i], r0[i + 1]);
        g.e(l1[i], l1[i + 1]); g.e(r1[i], r1[i + 1]);
      }
      for (let i = 0; i < st.length; i++) {
        g.e(l0[i], r0[i]); g.e(l1[i], r1[i]);
        g.e(l0[i], l1[i]); g.e(r0[i], r1[i]);
      }
      // скруглённый кончик
      g.e(l0[st.length - 1], r1[st.length - 1]);
      g.e(r0[st.length - 1], l1[st.length - 1]);
    };
    makeWing(0.0);
    makeWing(Math.PI / 2 + 0.15);
    // утолщение в углу
    ringXZ(g, 10, 0.1, 0.03, 0.1, -0.06, -0.06);
    ringXZ(g, 10, 0.1, -0.03, 0.1, -0.06, -0.06);
    return g.out();
  },

  // 10. Сомбреро
  sombrero: () => {
    const g = G();
    // широкие поля с поднятым краем
    const rim = [[1.05, 0.16], [0.9, 0.05], [0.65, -0.03], [0.42, 0.0]];
    let prev = null;
    for (const [r, y] of rim) {
      const cur = ringXZ(g, 24, r, y, r);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // тулья
    let p = prev;
    for (const [r, y] of [[0.36, 0.06], [0.32, 0.28], [0.25, 0.42], [0.12, 0.48], [0.02, 0.46]]) {
      const cur = ringXZ(g, 24, r, y, r);
      tube(g, p, cur);
      p = cur;
    }
    // лента и узор на полях
    ringXZ(g, 24, 0.37, 0.16, 0.37);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      g.e(g.v(Math.cos(a) * 0.25, 0.42, Math.sin(a) * 0.25), g.v(Math.cos(a) * 0.08, 0.47, Math.sin(a) * 0.08));
    }
    return g.out();
  },
};
