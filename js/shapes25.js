// js/shapes25.js — пакет 25: предметы. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// кольцо в плоскости XZ на высоте y, центр (cx, cz)
function ringXZ(g, n, rx, rz, y, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ids.push(g.v(cx + rx * Math.cos(a), y, cz + rz * Math.sin(a)));
  }
  for (let i = 0; i < n; i++) g.e(ids[i], ids[(i + 1) % n]);
  return ids;
}
// кольцо в плоскости XY на глубине z, центр (cx, cy)
function ringXY(g, n, r, cx, cy, z) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  for (let i = 0; i < n; i++) g.e(ids[i], ids[(i + 1) % n]);
  return ids;
}
// соединить два кольца одинаковой длины по образующим
function tube(g, A, B) {
  for (let i = 0; i < A.length; i++) g.e(A[i], B[i]);
}
// тело вращения: кольца по профилю [радиус, высота]
function revolve(g, prof, n) {
  const rings = prof.map(([r, y]) => ringXZ(g, n, r, r, y));
  for (let k = 0; k + 1 < rings.length; k++) tube(g, rings[k], rings[k + 1]);
  return rings;
}
// коробка: 8 вершин, 12 рёбер
function box(g, x0, x1, y0, y1, z0, z1) {
  const P = [];
  for (let i = 0; i < 8; i++) {
    P.push(g.v(i & 4 ? x1 : x0, i & 2 ? y1 : y0, i & 1 ? z1 : z0));
  }
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      const d = a ^ b;
      if (d === 1 || d === 2 || d === 4) g.e(P[a], P[b]);
    }
  }
  return P;
}
// ломаная по точкам [x, y, z]
function path(g, pts) {
  const ids = pts.map(([x, y, z]) => g.v(x, y, z));
  for (let i = 0; i + 1 < ids.length; i++) g.e(ids[i], ids[i + 1]);
  return ids;
}
// дуга в плоскости XY, возвращает точки [x, y, z]
function arcXY(cx, cy, z, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]);
  }
  return pts;
}

export const WIREFRAME_PACK25 = {
  desk_lamp: () => {
    const g = G();
    ringXZ(g, 16, 0.5, 0.5, -1);                       // основание
    const s0 = g.v(0, -1, 0), s1 = g.v(0, 0.4, 0);
    g.e(s0, s1);                                       // стойка
    g.e(s1, g.v(0.45, 0.6, 0));                        // рычаг
    const top = ringXZ(g, 12, 0.2, 0.2, 0.6, 0.45, 0);
    const bot = ringXZ(g, 12, 0.5, 0.5, 1.05, 0.45, 0);
    tube(g, top, bot);                                 // абажур
    return g.out();
  },

  pocket_watch: () => {
    const g = G();
    const f = ringXY(g, 32, 0.7, 0, 0, 0.08);
    const b = ringXY(g, 32, 0.7, 0, 0, -0.08);
    tube(g, f, b);                                     // корпус
    ringXY(g, 32, 0.6, 0, 0, 0.1);                     // циферблат
    const c = g.v(0, 0, 0.1);
    g.e(c, g.v(0, 0.5, 0.1));                          // часовая стрелка
    g.e(c, g.v(0.36, 0.2, 0.1));                       // минутная стрелка
    box(g, -0.12, 0.12, 0.7, 0.95, -0.05, 0.05);       // головка
    ringXY(g, 16, 0.22, 0, 1.1, 0);                    // кольцо для цепочки
    return g.out();
  },

  camera: () => {
    const g = G();
    box(g, -0.9, 0.9, -0.5, 0.5, -0.4, 0.4);           // корпус
    box(g, -0.4, 0.1, 0.5, 0.8, -0.3, 0.2);            // видоискатель
    box(g, 0.4, 0.7, 0.5, 0.7, -0.3, -0.1);            // вспышка
    const f = ringXY(g, 18, 0.42, 0, 0, 0.4);          // объектив
    const b = ringXY(g, 18, 0.3, 0, 0, 0.75);
    tube(g, f, b);
    ringXY(g, 12, 0.14, 0, 0, 0.8);                    // стекло
    return g.out();
  },

  scissors: () => {
    const g = G();
    const p0 = g.v(0, 0, 0.06), p1 = g.v(0, 0, -0.06);
    for (const z of [0.06, -0.06]) {
      const p = g.v(0, 0, z);
      const ta = g.v(1.0, 0.45, z), tb = g.v(1.0, -0.45, z);
      g.e(p, ta); g.e(p, tb); g.e(ta, tb);             // лезвия
    }
    g.e(p0, g.v(-0.3, 0.3, 0.06));                     // ручки к оси
    g.e(p1, g.v(-0.3, -0.3, -0.06));
    ringXY(g, 16, 0.35, -0.6, 0.6, 0);                 // верхняя ручка
    ringXY(g, 16, 0.35, -0.6, -0.6, 0);                // нижняя ручка
    return g.out();
  },

  open_book: () => {
    const g = G();
    const lerp = (t, a, b) => a.map((v, i) => v + (b[i] - v) * t);
    for (const s of [-1, 1]) {
      const ob = [s * 1.0, -0.5, -0.4], ot = [s * 1.0, 0.5, -0.4];
      const sp0 = g.v(0, -0.7, 0), sp1 = g.v(0, 0.7, 0);
      const o0 = g.v(...ob), o1 = g.v(...ot);
      g.e(sp0, sp1); g.e(sp1, o1); g.e(o1, o0); g.e(o0, sp0);   // страница
      for (const t of [0.25, 0.5, 0.75]) {
        const a = g.v(0, -0.7 + 1.4 * t, 0);
        const b = g.v(...lerp(t, ob, ot));
        g.e(a, b);                                     // строки
      }
    }
    return g.out();
  },

  kettle: () => {
    const g = G();
    revolve(g, [[0.3, -0.6], [0.7, -0.5], [0.8, 0], [0.6, 0.5], [0.3, 0.6]], 16);
    revolve(g, [[0.3, 0.6], [0.2, 0.72], [0.1, 0.8]], 12);   // крышка
    const h1 = path(g, arcXY(0, 0.1, 0.12, 0.85, Math.PI, 0, 12));   // ручка
    const h2 = path(g, arcXY(0, 0.1, -0.12, 0.85, Math.PI, 0, 12));
    tube(g, h1, h2);
    path(g, [[0.75, -0.1, 0], [1.1, 0.5, 0], [1.15, 0.6, 0]]);       // носик
    return g.out();
  },

  top_hat: () => {
    const g = G();
    const rings = revolve(g, [[0.6, -0.6], [0.6, 0.5]], 20);         // тулья
    const brim = ringXZ(g, 20, 0.95, 0.95, -0.6);                     // поля
    tube(g, brim, rings[0]);
    ringXZ(g, 20, 0.61, 0.61, -0.4);                                  // лента
    return g.out();
  },

  guitar: () => {
    const g = G();
    const f1 = ringXY(g, 24, 0.55, 0, -0.45, 0.1);
    const f2 = ringXY(g, 24, 0.42, 0, 0.15, 0.1);
    const k1 = ringXY(g, 24, 0.55, 0, -0.45, -0.1);
    const k2 = ringXY(g, 24, 0.42, 0, 0.15, -0.1);
    tube(g, f1, k1);                                   // корпус
    tube(g, f2, k2);
    ringXY(g, 14, 0.16, 0, -0.45, 0.11);               // звуковое отверстие
    box(g, -0.06, 0.06, 0.3, 1.7, -0.04, 0.04);        // гриф
    box(g, -0.1, 0.1, 1.7, 2.0, -0.04, 0.04);          // головка
    for (const x of [-0.04, -0.013, 0.013, 0.04]) {
      g.e(g.v(x, -0.7, 0.1), g.v(x, 1.95, 0.04));      // струны
    }
    return g.out();
  },

  gift_box: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.8, 0.5, -0.8, 0.8);           // коробка
    box(g, -0.9, 0.9, 0.5, 0.8, -0.9, 0.9);            // крышка
    g.e(g.v(0, 0.8, -0.9), g.v(0, 0.8, 0.9));          // лента поверх
    g.e(g.v(0, 0.5, 0.8), g.v(0, -0.8, 0.8));          // лента на фасаде
    ringXZ(g, 12, 0.3, 0.12, 1.0, -0.28, 0);           // банты
    ringXZ(g, 12, 0.3, 0.12, 1.0, 0.28, 0);
    box(g, -0.08, 0.08, 0.8, 1.05, -0.08, 0.08);       // узел
    return g.out();
  },

  mug: () => {
    const g = G();
    revolve(g, [[0.7, -0.8], [0.7, 0.8]], 20);         // стенка
    revolve(g, [[0.6, 0.7], [0.6, 0.8]], 20);          // внутренняя стенка
    ringXZ(g, 20, 0.6, 0.6, 0.5);                      // уровень напитка
    const h1 = path(g, arcXY(0.7, 0.1, 0.15, 0.4, -Math.PI / 2, Math.PI / 2, 10));
    const h2 = path(g, arcXY(0.7, 0.1, -0.15, 0.4, -Math.PI / 2, Math.PI / 2, 10));
    tube(g, h1, h2);                                   // ручка
    return g.out();
  },

  pencil: () => {
    const g = G();
    const bot = ringXZ(g, 6, 0.14, 0.14, -0.9);
    const top = ringXZ(g, 6, 0.14, 0.14, 0.6);
    tube(g, bot, top);                                 // корпус
    const tip = g.v(0, 0.95, 0);
    for (const i of top) g.e(i, tip);                  // грифель
    const eras = ringXZ(g, 6, 0.14, 0.14, -1.05);      // ластик
    tube(g, eras, bot);
    return g.out();
  },

  light_bulb: () => {
    const g = G();
    revolve(g, [[0.28, -0.9], [0.28, -0.6], [0.55, -0.35], [0.7, 0], [0.6, 0.4], [0.35, 0.68]], 18);
    ringXZ(g, 18, 0.29, 0.29, -0.75);                  // резьба цоколя
    path(g, [[-0.2, -0.25, 0], [-0.1, 0.1, 0], [0, -0.25, 0], [0.1, 0.1, 0], [0.2, -0.25, 0]]);
    g.e(g.v(-0.1, -0.6, 0), g.v(-0.2, -0.25, 0));      // держатели нити
    g.e(g.v(0.1, -0.6, 0), g.v(0.2, -0.25, 0));
    return g.out();
  },

  trophy: () => {
    const g = G();
    revolve(g, [[0.7, 0.9], [0.6, 0.4], [0.3, -0.1]], 20);            // чаша
    revolve(g, [[0.3, -0.1], [0.1, -0.2], [0.1, -0.45]], 20);         // ножка
    box(g, -0.45, 0.45, -0.8, -0.45, -0.45, 0.45);                     // основание
    path(g, arcXY(-0.7, 0.6, 0, 0.25, Math.PI / 2, Math.PI * 1.5, 10)); // левая ручка
    path(g, arcXY(0.7, 0.6, 0, 0.25, -Math.PI / 2, Math.PI / 2, 10));   // правая ручка
    return g.out();
  },
};
