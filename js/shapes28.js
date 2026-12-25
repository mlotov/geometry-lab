// js/shapes28.js — пакет 28: игрушки и мелочи. Только геометрия.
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

export const WIREFRAME_PACK28 = {
  rubber_duck: () => {
    const g = G();
    revolve(g, [[0.4, -0.5], [0.85, -0.1], [0.9, 0.2], [0.6, 0.4], [0.25, 0.45]], 16);   // тело
    revolve(g, [[0.2, 0.45], [0.42, 0.7], [0.42, 0.95], [0.2, 1.1]], 14, 0.35, 0);        // голова
    const b = path(g, [[0.7, 0.8, 0.12], [1.2, 0.72, 0], [0.7, 0.64, -0.12]]);            // клюв
    g.e(b[0], b[2]);
    ringXY(g, 6, 0.05, 0.5, 0.95, 0.3);                                                   // глаза
    ringXY(g, 6, 0.05, 0.5, 0.95, -0.3);
    return g.out();
  },

  teddy_bear: () => {
    const g = G();
    revolve(g, [[0.02, 1.25], [0.4, 1.15], [0.5, 0.95], [0.4, 0.75], [0.02, 0.7]], 14);  // голова
    revolve(g, [[0.02, 0.7], [0.4, 0.55], [0.55, 0.1], [0.45, -0.35], [0.02, -0.45]], 14); // тело
    ringXZ(g, 10, 0.18, 0.18, 1.4, -0.35, 0);                                             // уши
    ringXZ(g, 10, 0.18, 0.18, 1.4, 0.35, 0);
    ringXZ(g, 10, 0.2, 0.2, -0.5, -0.25, 0.2);                                            // ноги
    ringXZ(g, 10, 0.2, 0.2, -0.5, 0.25, 0.2);
    path(g, [[0.5, 0.45, 0], [0.9, 0.1, 0.2]]);                                           // лапы
    path(g, [[-0.5, 0.45, 0], [-0.9, 0.1, 0.2]]);
    ringXY(g, 8, 0.12, 0, 0.95, 0.42);                                                    // морда
    ringXY(g, 6, 0.05, -0.17, 1.15, 0.38);                                                // глаза
    ringXY(g, 6, 0.05, 0.17, 1.15, 0.38);
    return g.out();
  },

  yo_yo: () => {
    const g = G();
    tube(g, ringXY(g, 24, 0.8, 0, 0, 0.12), ringXY(g, 24, 0.8, 0, 0, -0.12));            // диск
    ringXY(g, 12, 0.25, 0, 0, 0.13);                                                     // ось
    ringXY(g, 12, 0.25, 0, 0, -0.13);
    g.e(g.v(0, 0, 0), g.v(0, -1.6, 0));                                                  // нить
    return g.out();
  },

  spinning_top: () => {
    const g = G();
    revolve(g, [[0.03, -1.1], [0.35, -0.6], [0.7, -0.1], [0.8, 0.25], [0.55, 0.3], [0.02, 0.3]], 16);
    g.e(g.v(0, 0.3, 0), g.v(0, 0.7, 0));                                                 // ось
    ringXZ(g, 10, 0.2, 0.2, 0.7);                                                        // ручка
    return g.out();
  },

  playing_card: () => {
    const g = G();
    box(g, -0.6, 0.6, -0.9, 0.9, -0.03, 0.03);                                           // карта
    const d = path(g, [[0, 0.45, 0.03], [0.25, 0, 0.03], [0, -0.45, 0.03], [-0.25, 0, 0.03]]);
    g.e(d[3], d[0]);                                                                     // бубна
    return g.out();
  },

  puzzle_cube: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.8, 0.8, -0.8, 0.8);                                             // кубик
    for (const v of [-0.267, 0.267]) {
      g.e(g.v(v, -0.8, 0.8), g.v(v, 0.8, 0.8));
      g.e(g.v(-0.8, v, 0.8), g.v(0.8, v, 0.8));
      g.e(g.v(v, 0.8, -0.8), g.v(v, 0.8, 0.8));
      g.e(g.v(-0.8, 0.8, v), g.v(0.8, 0.8, v));
      g.e(g.v(0.8, v, -0.8), g.v(0.8, v, 0.8));
      g.e(g.v(0.8, -0.8, v), g.v(0.8, 0.8, v));
    }
    return g.out();
  },

  skateboard: () => {
    const g = G();
    box(g, -1.1, 1.1, 0.0, 0.08, -0.3, 0.3);                                             // дека
    box(g, -0.85, -0.55, -0.12, 0.0, -0.2, 0.2);                                         // подвески
    box(g, 0.55, 0.85, -0.12, 0.0, -0.2, 0.2);
    ringXY(g, 12, 0.13, -0.7, -0.25, 0.2);                                               // колёса
    ringXY(g, 12, 0.13, -0.7, -0.25, -0.2);
    ringXY(g, 12, 0.13, 0.7, -0.25, 0.2);
    ringXY(g, 12, 0.13, 0.7, -0.25, -0.2);
    return g.out();
  },

  tennis_ball: () => {
    const g = G();
    const prof = [-0.7, -0.35, 0, 0.35, 0.7].map(y => [0.96 * Math.sqrt(1 - y * y), 0.96 * y]);
    revolve(g, prof, 16);                                                                // параллели
    for (const off of [0.9, -0.9]) {                                                     // швы
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const t = (i * TAU) / 24;
        pts.push([0.96 * Math.cos(t), 0.96 * Math.sin(t) * Math.cos(off), 0.96 * Math.sin(t) * Math.sin(off)]);
      }
      const ids = path(g, pts);
      g.e(ids[ids.length - 1], ids[0]);
    }
    return g.out();
  },

  bowling_pin: () => {
    const g = G();
    revolve(g, [[0.3, -1.0], [0.45, -0.6], [0.42, -0.1], [0.3, 0.3], [0.4, 0.6], [0.35, 0.75], [0.2, 0.9], [0.12, 1.0]], 14);
    return g.out();
  },

  chess_rook: () => {
    const g = G();
    revolve(g, [[0.6, -1.0], [0.55, -0.85], [0.4, -0.7], [0.4, 0.35], [0.5, 0.45], [0.5, 0.7], [0.6, 0.8], [0.6, 0.85]], 16);
    for (const [x, z] of [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) {
      box(g, x - 0.12, x + 0.12, 0.85, 1.0, z - 0.12, z + 0.12);                          // зубцы
    }
    return g.out();
  },

  magnifier: () => {
    const g = G();
    tube(g, ringXY(g, 28, 0.6, 0, 0.4, 0.04), ringXY(g, 28, 0.6, 0, 0.4, -0.04));       // линза
    path(g, [[0.42, -0.02, 0.07], [1.4, -1.0, 0.07]]);                                   // ручка
    path(g, [[0.42, -0.02, -0.07], [1.4, -1.0, -0.07]]);
    ringXY(g, 10, 0.12, 1.4, -1.05, 0);                                                  // хват
    return g.out();
  },

  piggy_bank: () => {
    const g = G();
    const rings = [-0.55, -0.3, 0, 0.3, 0.5].map(y => {
      const s = Math.sqrt(1 - (y / 0.6) ** 2);
      return ringXZ(g, 18, 0.9 * s, 0.7 * s, y);
    });
    for (let k = 0; k + 1 < rings.length; k++) tube(g, rings[k], rings[k + 1]);         // корпус
    for (const [x, z] of [[0.35, 0.25], [0.35, -0.25], [-0.35, 0.25], [-0.35, -0.25]]) {
      const c = ringXZ(g, 8, 0.13, 0.13, -0.9, x, z);                                    // ножки
      const top = g.v(x, -0.5, z);
      for (let i = 0; i < 8; i += 2) g.e(top, c[i]);
    }
    tube(g, ringYZ(g, 10, 0.2, 0.85), ringYZ(g, 10, 0.2, 1.0));                          // пятачок
    path(g, [[-0.25, 0.45, 0.3], [-0.1, 0.8, 0.3], [0.05, 0.45, 0.3]]);                  // ухо
    box(g, -0.25, 0.25, 0.5, 0.52, -0.05, 0.05);                                         // прорезь
    ringXY(g, 6, 0.05, 0.55, 0.25, 0.42);                                                // глаз
    return g.out();
  },
};
