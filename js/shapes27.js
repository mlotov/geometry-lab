// js/shapes27.js — пакет 27: инструменты и техника. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

function ringXZ(g, n, rx, rz, y, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ids.push(g.v(cx + rx * Math.cos(a), y, cz + rz * Math.sin(a)));
  }
  for (let i = 0; i < n; i++) g.e(ids[i], ids[(i + 1) % n]);
  return ids;
}
function ringXY(g, n, r, cx, cy, z) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  for (let i = 0; i < n; i++) g.e(ids[i], ids[(i + 1) % n]);
  return ids;
}
function ringYZ(g, n, r, x, cy = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ids.push(g.v(x, cy + r * Math.cos(a), cz + r * Math.sin(a)));
  }
  for (let i = 0; i < n; i++) g.e(ids[i], ids[(i + 1) % n]);
  return ids;
}
function tube(g, A, B) {
  for (let i = 0; i < A.length; i++) g.e(A[i], B[i]);
}
function revolve(g, prof, n, cx = 0, cz = 0) {
  const rings = prof.map(([r, y]) => ringXZ(g, n, r, r, y, cx, cz));
  for (let k = 0; k + 1 < rings.length; k++) tube(g, rings[k], rings[k + 1]);
  return rings;
}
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
function path(g, pts) {
  const ids = pts.map(([x, y, z]) => g.v(x, y, z));
  for (let i = 0; i + 1 < ids.length; i++) g.e(ids[i], ids[i + 1]);
  return ids;
}

export const WIREFRAME_PACK27 = {
  screwdriver: () => {
    const g = G();
    revolve(g, [[0.12, -0.1], [0.3, 0.6], [0.32, 0.9], [0.3, 1.1], [0.12, 1.2]], 12); // ручка
    box(g, -0.05, 0.05, -1.2, -0.1, -0.05, 0.05);                                      // стержень
    g.e(g.v(0, -1.2, 0), g.v(0, -1.35, 0));                                            // жало
    return g.out();
  },

  pliers: () => {
    const g = G();
    ringXY(g, 10, 0.08, 0, 0.2, 0.05);                                                 // шарнир
    path(g, [[0, 0.2, 0.05], [-0.5, 0.95, 0.05]]);                                     // ручка 1
    path(g, [[0, 0.2, 0.05], [0.2, -0.8, 0.05]]);                                      // губки 1
    path(g, [[0, 0.2, -0.05], [0.5, 0.95, -0.05]]);                                    // ручка 2
    path(g, [[0, 0.2, -0.05], [-0.2, -0.8, -0.05]]);                                   // губки 2
    box(g, 0.05, 0.35, -0.95, -0.8, 0.0, 0.1);
    box(g, -0.35, -0.05, -0.95, -0.8, -0.1, 0.0);
    return g.out();
  },

  drill: () => {
    const g = G();
    box(g, -0.55, 0.45, 0.0, 0.45, -0.25, 0.25);                                       // корпус
    box(g, 0.45, 0.65, 0.1, 0.35, -0.12, 0.12);                                        // патрон
    g.e(g.v(0.65, 0.225, 0), g.v(1.5, 0.225, 0));                                      // сверло
    box(g, -0.4, -0.1, -0.9, 0.0, -0.2, 0.2);                                          // рукоятка
    box(g, -0.5, -0.05, -1.15, -0.9, -0.18, 0.18);                                     // аккумулятор
    return g.out();
  },

  handsaw: () => {
    const g = G();
    box(g, -1.3, 0.6, -0.6, 0.2, -0.03, 0.03);                                         // полотно
    const teeth = [];
    for (let i = 0; i <= 12; i++) teeth.push([-1.3 + i * 0.15, -0.6 - (i % 2) * 0.1, 0.03]);
    path(g, teeth);                                                                    // зубья
    box(g, 0.6, 1.0, 0.0, 0.6, -0.1, 0.1);                                             // ручка
    return g.out();
  },

  spirit_level: () => {
    const g = G();
    box(g, -1.2, 1.2, -0.2, 0.2, -0.12, 0.12);                                         // корпус
    box(g, -0.4, 0.4, -0.06, 0.06, 0.12, 0.14);                                        // ампула
    ringXY(g, 8, 0.03, 0, 0, 0.14);                                                    // пузырёк
    return g.out();
  },

  measuring_tape: () => {
    const g = G();
    tube(g, ringXY(g, 24, 0.6, 0, 0, 0.25), ringXY(g, 24, 0.6, 0, 0, -0.25));          // корпус
    ringXY(g, 12, 0.2, 0, 0, 0.27);                                                    // катушка
    ringXY(g, 12, 0.2, 0, 0, -0.27);
    box(g, 0.6, 1.9, 0.04, 0.16, 0.22, 0.28);                                          // лента
    box(g, 1.9, 2.0, -0.1, 0.2, 0.22, 0.28);                                           // крючок
    return g.out();
  },

  paint_roller: () => {
    const g = G();
    tube(g, ringYZ(g, 16, 0.35, -0.9), ringYZ(g, 16, 0.35, 0.9));                      // валик
    g.e(g.v(0, 0, 0), g.v(0, 0.6, 0));                                                 // держатель
    g.e(g.v(0, 0.6, 0), g.v(0.6, 1.7, 0));                                             // ручка
    return g.out();
  },

  flashlight: () => {
    const g = G();
    revolve(g, [[0.2, -0.4], [0.25, -0.3], [0.3, -0.1], [0.3, 0.8], [0.4, 0.9], [0.4, 1.1], [0.35, 1.12]], 16);
    box(g, 0.28, 0.36, -0.1, 0.1, -0.05, 0.05);                                        // кнопка
    return g.out();
  },

  microphone: () => {
    const g = G();
    revolve(g, [[0.02, 1.0], [0.3, 0.9], [0.4, 0.6], [0.3, 0.3], [0.02, 0.2]], 16);    // головка
    revolve(g, [[0.12, 0.2], [0.12, -0.9], [0.4, -1.0]], 12);                          // ручка
    return g.out();
  },

  laptop: () => {
    const g = G();
    box(g, -1.0, 1.0, -0.55, -0.5, -0.7, 0.7);                                         // база
    const s = path(g, [[-0.9, -0.5, 0.7], [0.9, -0.5, 0.7], [0.9, 0.85, -0.3], [-0.9, 0.85, -0.3]]);
    g.e(s[3], s[0]);                                                                   // экран
    const d = path(g, [[-0.8, -0.45, 0.65], [0.8, -0.45, 0.65], [0.8, 0.75, -0.25], [-0.8, 0.75, -0.25]]);
    g.e(d[3], d[0]);
    for (const z of [-0.4, -0.1, 0.2, 0.5]) g.e(g.v(-0.9, -0.5, z), g.v(0.9, -0.5, z)); // клавиатура
    return g.out();
  },

  speaker: () => {
    const g = G();
    box(g, -0.7, 0.7, -1.0, 1.0, -0.4, 0.4);                                           // корпус
    ringXY(g, 24, 0.45, 0, -0.4, 0.42);                                                // низкие
    ringXY(g, 12, 0.15, 0, 0.5, 0.42);                                                 // высокие
    return g.out();
  },

  calculator: () => {
    const g = G();
    box(g, -0.6, 0.6, -1.0, 1.0, -0.1, 0.1);                                           // корпус
    box(g, -0.45, 0.45, 0.4, 0.85, 0.1, 0.12);                                         // экран
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        ringXY(g, 4, 0.07, -0.45 + i * 0.3, -0.8 + j * 0.22, 0.1);                     // кнопки
      }
    }
    return g.out();
  },
};
