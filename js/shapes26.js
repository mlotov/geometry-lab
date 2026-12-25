// js/shapes26.js — пакет 26: кухня и быт. Только геометрия.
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
function arcXY(cx, cy, z, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]);
  }
  return pts;
}

export const WIREFRAME_PACK26 = {
  frying_pan: () => {
    const g = G();
    revolve(g, [[0.6, -0.05], [0.9, 0.05], [0.95, 0.2]], 24);   // чаша
    ringXZ(g, 24, 0.8, 0.8, 0.12);                              // внутренний край
    box(g, 0.95, 2.1, 0.12, 0.28, -0.07, 0.07);                 // ручка
    return g.out();
  },

  rolling_pin: () => {
    const g = G();
    tube(g, ringYZ(g, 16, 0.3, -1.1), ringYZ(g, 16, 0.3, 1.1)); // валик
    g.e(g.v(-1.1, 0, 0), g.v(-1.5, 0, 0));                      // ручки
    g.e(g.v(1.1, 0, 0), g.v(1.5, 0, 0));
    ringYZ(g, 10, 0.12, -1.5);
    ringYZ(g, 10, 0.12, 1.5);
    return g.out();
  },

  whisk: () => {
    const g = G();
    revolve(g, [[0.02, -0.9], [0.3, -0.5], [0.5, -0.1], [0.45, 0.3], [0.2, 0.7], [0.02, 0.85]], 12);
    box(g, -0.06, 0.06, -1.5, -0.9, -0.06, 0.06);               // ручка
    return g.out();
  },

  teapot: () => {
    const g = G();
    revolve(g, [[0.5, -0.7], [0.75, -0.35], [0.8, 0.1], [0.6, 0.5], [0.3, 0.65]], 18); // корпус
    revolve(g, [[0.3, 0.65], [0.12, 0.78], [0.08, 0.86]], 12);                          // крышка
    ringXZ(g, 8, 0.05, 0.05, 0.95);                                                     // шишка
    const h1 = path(g, arcXY(-0.8, 0.05, 0.12, 0.45, Math.PI / 2, Math.PI * 1.5, 10));  // ручка
    const h2 = path(g, arcXY(-0.8, 0.05, -0.12, 0.45, Math.PI / 2, Math.PI * 1.5, 10));
    tube(g, h1, h2);
    path(g, [[0.7, -0.2, 0], [1.2, 0.5, 0], [1.3, 0.6, 0]]);                           // носик
    return g.out();
  },

  plate_stack: () => {
    const g = G();
    for (const y of [-0.8, -0.5, -0.2]) {
      revolve(g, [[0.45, y], [0.9, y + 0.02], [0.95, y + 0.12]], 24);
    }
    return g.out();
  },

  decanter: () => {
    const g = G();
    revolve(g, [[0.7, -1.0], [0.75, -0.5], [0.6, 0.0], [0.3, 0.5], [0.22, 0.6], [0.22, 0.7]], 16);
    revolve(g, [[0.14, 0.72], [0.14, 0.92], [0.18, 0.95]], 12);                        // пробка
    ringXZ(g, 12, 0.1, 0.1, 1.02);
    return g.out();
  },

  bread: () => {
    const g = G();
    const prof = [[-0.4, 0.6], [-0.1, 0.95], [0.2, 1.0], [0.45, 0.8], [0.6, 0.4]];
    const rings = prof.map(([y, s]) => ringXZ(g, 18, 0.95 * s, 0.5 * s, y));
    for (let k = 0; k + 1 < rings.length; k++) tube(g, rings[k], rings[k + 1]);
    for (const x of [-0.4, 0, 0.4]) g.e(g.v(x, 0.6, -0.2), g.v(x + 0.2, 0.6, 0.2)); // надрезы
    return g.out();
  },

  tongs: () => {
    const g = G();
    ringXY(g, 10, 0.08, 0, 0.6, 0);                                                    // шарнир
    path(g, [[-0.35, 1.0, 0.04], [0, 0.6, 0.04], [-0.1, -1.0, 0.04]]);
    path(g, [[0.35, 1.0, -0.04], [0, 0.6, -0.04], [0.1, -1.0, -0.04]]);
    return g.out();
  },

  colander: () => {
    const g = G();
    revolve(g, [[0.2, -0.6], [0.6, -0.3], [0.95, 0.2], [1.0, 0.5]], 20);              // чаша
    ringXZ(g, 20, 0.3, 0.3, 0.1);
    path(g, [[1.0, 0.45, 0], [1.5, 0.5, 0], [1.6, 0.6, 0]]);                          // ручки
    path(g, [[-1.0, 0.45, 0], [-1.5, 0.5, 0], [-1.6, 0.6, 0]]);
    return g.out();
  },

  saucepan: () => {
    const g = G();
    revolve(g, [[0.6, -0.85], [0.85, -0.8], [0.9, -0.5], [0.9, 0.6]], 20);            // корпус
    box(g, 0.9, 1.9, 0.15, 0.3, -0.07, 0.07);                                          // ручка
    return g.out();
  },

  grater: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.8, 0.8, -0.5, 0.5);
    for (const x of [-0.5, 0, 0.5]) {
      for (const y of [-0.4, 0.2]) ringXY(g, 6, 0.12, x, y, 0.5);                      // отверстия
    }
    return g.out();
  },

  jar: () => {
    const g = G();
    revolve(g, [[0.55, -1.0], [0.6, -0.6], [0.6, 0.4], [0.5, 0.7], [0.5, 0.8]], 18);  // стекло
    revolve(g, [[0.52, 0.8], [0.52, 0.95]], 18);                                       // крышка
    ringXZ(g, 18, 0.52, 0.52, 0.95);
    ringXZ(g, 18, 0.61, 0.61, -0.4);                                                   // этикетка
    ringXZ(g, 18, 0.61, 0.61, -0.1);
    return g.out();
  },
};
