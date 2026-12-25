// js/shapes58.js — пакет 58: космос и фэнтези.
import { G, box, tube, grid, ringXZ, ringXY, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

// Шарик из горизонтальных колец.
function ball(g, cx, cy, cz, r, n = 10) {
  let prev = null;
  for (let k = -2; k <= 2; k++) {
    const f = k / 2.4;
    const rr = r * Math.sqrt(Math.max(0.04, 1 - f * f));
    const cur = ringXZ(g, n, rr, cy + f * r, rr, cx, cz);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

export const WIREFRAME_PACK58 = {
  // 1. Магнитар: звезда с петлями магнитного поля
  magnetar: () => {
    const g = G();
    ball(g, 0, 0, 0, 0.32, 14);
    for (const phi of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      for (const L of [0.78, 1.18]) {
        g.curve((t) => {
          const th = 0.04 + t * (Math.PI - 0.08);
          const r = L * Math.sin(th) ** 2;
          const hor = r * Math.sin(th), vert = r * Math.cos(th);
          return [hor * Math.cos(phi), vert, hor * Math.sin(phi)];
        }, 0, 1, 44, false);
      }
    }
    // пучки излучения вдоль оси
    for (const sy of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU;
        g.e(g.v(Math.cos(a) * 0.1, sy * 0.36, Math.sin(a) * 0.1), g.v(Math.cos(a) * 0.22, sy * 1.05, Math.sin(a) * 0.22));
      }
    }
    return g.out();
  },

  // 2. Квазар с джетами
  quasar_jet: () => {
    const g = G();
    ball(g, 0, 0, 0, 0.2, 12);
    // аккреционный диск
    ringXZ(g, 28, 0.5, 0, 0.5);
    ringXZ(g, 28, 0.74, 0, 0.74);
    ringXZ(g, 28, 1.0, 0, 1.0);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      g.e(g.v(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), g.v(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0));
    }
    // джеты и спираль вокруг них
    for (const sx of [-1, 1]) {
      let prev = null;
      for (const [x, r] of [[0.22, 0.05], [0.5, 0.1], [0.78, 0.15], [1.05, 0.2]]) {
        const cur = ringYZ(g, 12, r, sx * x, 0, 0);
        if (prev) tube(g, prev, cur);
        prev = cur;
      }
      g.curve((t) => {
        const x = sx * (0.2 + 0.95 * t);
        const r = 0.07 + 0.18 * t;
        const a = 9 * Math.PI * t;
        return [x, r * Math.cos(a), r * Math.sin(a)];
      }, 0, 1, 60, false);
    }
    return g.out();
  },

  // 3. Космический лифт
  space_elevator: () => {
    const g = G();
    // планета
    g.arc(0, -1.6, 0, 1.3, 0.35, Math.PI - 0.35, 26, false);
    g.arc(0, -1.6, 0.22, 1.3, 0.35, Math.PI - 0.35, 26, false);
    g.arc(0, -1.6, -0.22, 1.3, 0.35, Math.PI - 0.35, 26, false);
    for (const a of [0.6, 1.15, 1.57, 2.0, 2.55]) {
      const x = Math.cos(a) * 1.3, y = -1.6 + Math.sin(a) * 1.3;
      g.e(g.v(x, y, -0.22), g.v(x, y, 0.22));
    }
    // трос
    for (const sx of [-0.025, 0.025]) g.e(g.v(sx, -0.3, 0), g.v(sx, 1.12, 0));
    // подъёмники
    for (const y of [-0.1, 0.22, 0.72]) box(g, -0.09, 0.09, y, y + 0.1, -0.09, 0.09);
    // станция
    ringXZ(g, 18, 0.34, 0.45, 0.34);
    ringXZ(g, 18, 0.34, 0.55, 0.34);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.e(g.v(Math.cos(a) * 0.06, 0.45, Math.sin(a) * 0.06), g.v(Math.cos(a) * 0.34, 0.45, Math.sin(a) * 0.34));
      g.e(g.v(Math.cos(a) * 0.34, 0.45, Math.sin(a) * 0.34), g.v(Math.cos(a) * 0.34, 0.55, Math.sin(a) * 0.34));
    }
    // противовес
    box(g, -0.16, 0.16, 1.0, 1.14, -0.16, 0.16);
    return g.out();
  },

  // 4. Кольцо Дайсона
  dyson_ring: () => {
    const g = G();
    ball(g, 0, 0, 0, 0.26, 12);
    // лента кольца
    const rOut = [1.02, 1.02], rIn = [0.88, 0.88];
    const topO = ringXZ(g, 30, 1.02, 0.07, 1.02), botO = ringXZ(g, 30, 1.02, -0.07, 1.02);
    const topI = ringXZ(g, 30, 0.88, 0.07, 0.88), botI = ringXZ(g, 30, 0.88, -0.07, 0.88);
    tube(g, topO, botO);
    tube(g, topI, botI);
    tube(g, topO, topI);
    tube(g, botO, botI);
    void rOut; void rIn;
    // секции и спицы к станции
    const hub = ringXZ(g, 16, 0.3, 0, 0.3);
    for (let k = 0; k < 30; k += 3) {
      g.e(topI[k], botI[k]);
    }
    for (let k = 0; k < 30; k += 5) {
      const a = (k / 30) * TAU;
      g.e(g.v(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88), hub[Math.floor((k / 30) * 16) % 16]);
      g.e(g.v(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88), g.v(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3));
    }
    return g.out();
  },

  // 5. Корабль поколений
  generation_ship: () => {
    const g = G();
    let prev = null;
    for (const [x, r] of [[-1.0, 0.03], [-0.86, 0.14], [-0.62, 0.22], [-0.3, 0.24], [0.05, 0.22], [0.4, 0.16], [0.7, 0.08], [0.92, 0.02]]) {
      const cur = ringYZ(g, 14, r, x, 0, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // кольцо обитания вокруг средней части
    const h0 = ringYZ(g, 26, 0.64, 0.0, 0, 0), h1 = ringYZ(g, 26, 0.64, 0.16, 0, 0);
    tube(g, h0, h1);
    for (let k = 0; k < 26; k += 2) g.e(h0[k], h1[k]);
    for (let k = 0; k < 26; k += 6) {
      const a = (k / 26) * TAU;
      g.e(g.v(0.02, Math.cos(a) * 0.64, Math.sin(a) * 0.64), g.v(0.02, Math.cos(a) * 0.24, Math.sin(a) * 0.24));
    }
    // двигатели
    for (const dy of [-0.14, 0.14]) {
      const e0 = ringYZ(g, 12, 0.13, -0.9, dy, 0), e1 = ringYZ(g, 12, 0.16, -1.08, dy, 0);
      tube(g, e0, e1);
    }
    // баки и солнечные панели
    for (const sz of [-1, 1]) {
      const t0 = ringYZ(g, 10, 0.1, -0.5, 0, sz * 0.3), t1 = ringYZ(g, 10, 0.1, -0.3, 0, sz * 0.3);
      tube(g, t0, t1);
      g.poly([g.v(0.28, 0.08, sz * 0.0), g.v(0.62, 0.5, sz * 0.1), g.v(0.46, 0.72, sz * 0.52), g.v(0.2, 0.3, sz * 0.5)], true);
      g.e(g.v(0.28, 0.08, 0), g.v(0.2, 0.3, sz * 0.5));
      g.e(g.v(0.34, 0.26, sz * 0.3), g.v(0.62, 0.5, sz * 0.1));
    }
    return g.out();
  },

  // 6. Гравитационная яма
  gravity_well: () => {
    const g = G();
    const well = grid(26, 14, (s, t) => {
      const a = s * TAU;
      const r = 0.08 + 0.98 * t;
      const y = -0.85 + 0.95 * Math.pow(r / 1.06, 0.72);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    void well;
    // линии сетки по радиусу
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const r = 0.08 + 0.98 * (j / 8);
        const y = -0.85 + 0.95 * Math.pow(r / 1.06, 0.72);
        pts.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
      }
      g.poly(pts, false);
    }
    // тело в центре и орбиты
    ball(g, 0, -0.7, 0, 0.14, 10);
    ringXZ(g, 22, 0.52, -0.3, 0.52);
    ringXZ(g, 24, 0.8, -0.07, 0.8);
    ball(g, 0.52, -0.26, 0, 0.045, 6);
    return g.out();
  },

  // 7. Яйцо дракона
  dragon_egg: () => {
    const egg = grid(20, 18, (u, t) => {
      const a = u * TAU;
      const tt = 0.035 + 0.93 * t;
      const y = -0.85 + 1.7 * tt;
      const base = 0.54 * Math.pow(Math.sin(Math.PI * tt), 0.72) * (1 - 0.22 * Math.cos(Math.PI * tt));
      const bump = 1 + 0.085 * Math.cos(6 * a + tt * 13);
      const r = base * bump;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    // пояса чешуи
    const g2 = G();
    // вторая сетка: кольца по диагонали для чешуек
    for (let k = 0; k < 7; k++) {
      const t = 0.14 + k * 0.12;
      const y = -0.85 + 1.7 * t;
      const base = 0.54 * Math.pow(Math.sin(Math.PI * t), 0.72) * (1 - 0.22 * Math.cos(Math.PI * t));
      ringXZ(g2, 20, base * 1.03, y, base * 1.03);
    }
    // шипы на макушке
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      g2.e(g2.v(Math.cos(a) * 0.1, 0.72, Math.sin(a) * 0.1), g2.v(Math.cos(a) * 0.2, 0.86, Math.sin(a) * 0.2));
    }
    const extra = g2.out();
    const verts = egg.verts.concat(extra.verts.map((p) => [p[0], p[1], p[2]]));
    const off = egg.verts.length;
    const edges = egg.edges.concat(extra.edges.map(([a, b]) => [a + off, b + off]));
    return { verts, edges };
  },

  // 8. Волшебная лампа
  magic_lamp: () => {
    const g = G();
    const prof = [[0.05, -0.55, 0.14], [0.26, -0.52], [0.38, -0.4], [0.42, -0.25], [0.36, -0.1], [0.24, 0.0], [0.14, 0.06], [0.1, 0.1], [0.15, 0.13], [0.16, 0.16], [0.08, 0.2]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 18, r, y, r);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // крышечка и финиал
    ringXZ(g, 10, 0.04, 0.24, 0.04);
    ball(g, 0, 0.27, 0, 0.045, 8);
    // носик
    let sp = null;
    for (const [x, y, r] of [[0.3, -0.16, 0.13], [0.55, -0.05, 0.1], [0.8, 0.08, 0.075], [0.98, 0.16, 0.05]]) {
      const cur = ringYZ(g, 10, r, x, y, 0);
      if (sp) tube(g, sp, cur);
      sp = cur;
    }
    ringXY(g, 10, 0.07, 1.0, 0.18, 0);
    // ручка слева
    for (const f of [0, 1]) {
      g.curve((t) => [-0.38 - 0.32 * Math.sin(Math.PI * t), -0.22 + 0.34 * t + 0.12 * Math.sin(Math.PI * t), f === 0 ? 0.05 : -0.05], 0, 1, 14, false);
    }
    // подставка
    ringXZ(g, 18, 0.3, -0.58, 0.3);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.4;
      g.e(g.v(Math.cos(a) * 0.28, -0.58, Math.sin(a) * 0.28), g.v(Math.cos(a) * 0.34, -0.66, Math.sin(a) * 0.34));
    }
    return g.out();
  },

  // 9. Кристальное сердце
  crystal_heart: () => {
    const g = G();
    const N = 26;
    const ring = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      const x = Math.sin(t) ** 3;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15 - 0.05;
      ring.push(g.v(x, y, 0));
    }
    g.poly(ring, true);
    // передняя и задняя вершины
    const front = g.v(0, -0.12, 0.62);
    const back = g.v(0, -0.12, -0.62);
    for (let i = 0; i < N; i++) {
      g.e(ring[i], front);
      g.e(ring[i], back);
    }
    // центральное ребро
    const top = g.v(0, 0.34, 0);
    g.e(top, front);
    g.e(top, back);
    return g.out();
  },

  // 10. Феникс
  phoenix: () => {
    const g = G();
    // тело и шея
    let prev = null;
    for (const [x, y, r] of [[-0.55, -0.02, 0.04], [-0.35, 0.0, 0.15], [-0.05, 0.02, 0.2], [0.22, 0.06, 0.16], [0.42, 0.14, 0.1], [0.55, 0.28, 0.08], [0.64, 0.4, 0.07]]) {
      const cur = ringYZ(g, 10, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    ball(g, 0.68, 0.44, 0, 0.08, 8);
    g.poly([g.v(0.74, 0.46, 0), g.v(0.92, 0.42, 0), g.v(0.75, 0.38, 0)], true);
    // хохолок
    for (const a of [-0.25, 0, 0.25]) {
      g.curve((t) => [0.66 + 0.05 * t, 0.52 + 0.22 * t * t, a * t * 1.2], 0, 1, 8, false);
    }
    // крылья
    for (const sz of [-1, 1]) {
      const lead = [[0.12, 0.14, sz * 0.12], [0.02, 0.42, sz * 0.5], [-0.12, 0.66, sz * 0.95], [-0.3, 0.76, sz * 1.12]];
      const trail = [[-0.34, 0.1, sz * 0.2], [-0.52, 0.32, sz * 0.55], [-0.62, 0.5, sz * 0.85], [-0.48, 0.68, sz * 1.06]];
      const L = lead.map((p) => g.v(...p));
      const T = trail.map((p) => g.v(...p));
      g.poly(L, false);
      g.poly(T, false);
      for (let i = 0; i < L.length; i++) g.e(L[i], T[i]);
      // перья
      for (let k = 1; k <= 4; k++) {
        const f = k / 5;
        g.e(g.v(-0.12 + 0.3 * f, 0.6 - 0.22 * f, sz * (0.5 + 0.1 * f)), g.v(-0.4, 0.74 - 0.06 * k * 0.1, sz * (0.72 + 0.08 * f)));
      }
    }
    // длинные хвостовые перья
    for (const [dy, dz, col] of [[-0.18, 0, 'mid'], [0.02, 0.14, 'up'], [-0.04, -0.14, 'dn']]) {
      void col;
      g.curve((t) => [-0.55 - 0.62 * t, 0.02 + dy * t - 0.28 * t * t + 0.1 * Math.sin(3 * t), dz * t], 0, 1, 22, false);
      g.curve((t) => [-0.55 - 0.62 * t, -0.02 + dy * t - 0.28 * t * t + 0.1 * Math.sin(3 * t), dz * t + (dz >= 0 ? 1 : -1) * 0.08 * t], 0, 1, 22, false);
    }
    // лапы
    for (const sz of [-1, 1]) {
      g.e(g.v(0.02, -0.16, sz * 0.08), g.v(0.06, -0.42, sz * 0.1));
      g.e(g.v(0.06, -0.42, sz * 0.1), g.v(0.18, -0.5, sz * 0.12));
      g.e(g.v(0.06, -0.42, sz * 0.1), g.v(0.02, -0.52, sz * 0.14));
      g.e(g.v(0.06, -0.42, sz * 0.1), g.v(0.12, -0.54, sz * 0.04));
    }
    return g.out();
  },
};
