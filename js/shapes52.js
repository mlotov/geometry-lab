// js/shapes52.js — пакет 52: кривые.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK52 = {
  // 1. Клотоида (спираль Эйлера)
  clothoid: () => {
    const g = G();
    const N = 420, dt = 0.02;
    let x = 0, y = 0;
    const pts = [[0, 0, 0]];
    for (let i = 1; i <= N; i++) {
      const t = (i - N / 2) * dt;
      x += Math.cos(t * t) * dt * 1.6;
      y += Math.sin(t * t) * dt * 1.6;
      pts.push([x, y, 0]);
    }
    const c = pts[pts.length >> 1];
    const off = [c[0], c[1], 0];
    g.poly(pts.map((p) => g.v(p[0] - off[0], p[1] - off[1], 0.3 * Math.sin(p[0] - off[0]))), false);
    return g.out();
  },

  // 2. Цепная линия
  catenary: () => {
    const g = G();
    g.curve((t) => [t, 0.45 * Math.cosh(t * 1.7) - 1.0, 0.3 * Math.sin(t * 2.2)], -1.15, 1.15, 80, false);
    return g.out();
  },

  // 3. Родонея: три лепестка в объёме
  rhodonea: () => {
    const g = G();
    g.curve((t) => {
      const r = Math.cos(3 * t);
      return [r * Math.cos(t) * 1.3, r * Math.sin(t) * 1.3, 0.5 * Math.sin(4 * t)];
    }, 0, TAU, 240, true);
    return g.out();
  },

  // 4. Трактриса
  tractrix_curve: () => {
    const g = G();
    g.curve((t) => {
      const x = (t - Math.tanh(t)) * 0.85;
      const y = 1 / Math.cosh(t);
      return [x, y - 0.55, 0.28 * Math.sin(t * 2)];
    }, -3.2, 3.2, 140, false);
    return g.out();
  },

  // 5. Спираль Ферма
  fermat_spiral: () => {
    const g = G();
    g.curve((t) => {
      const r = 0.16 * Math.sqrt(t) * 2.0;
      const z = -0.75 + 0.12 * t;
      return [r * Math.cos(t), z, r * Math.sin(t)];
    }, 0, 7 * Math.PI, 320, false);
    return g.out();
  },

  // 6. Тор-узел (3, 5)
  torus_knot_35: () => {
    const g = G();
    g.curve((t) => {
      const r = 1 + 0.36 * Math.cos(5 * t);
      return [r * Math.cos(3 * t), 0.36 * Math.sin(5 * t), r * Math.sin(3 * t)];
    }, 0, TAU, 300, true);
    return g.out();
  },

  // 7. Эвольвента окружности
  involute: () => {
    const g = G();
    g.curve((t) => {
      const r = 0.16;
      return [
        r * (Math.cos(t) + t * Math.sin(t)) * 1.4,
        r * (Math.sin(t) - t * Math.cos(t)) * 1.4,
        0.5 * Math.sin(t) * 1.2,
      ];
    }, 0, 4.6 * Math.PI, 280, false);
    return g.out();
  },

  // 8. Овал Кассини
  cassini_oval: () => {
    const g = G();
    g.curve((t) => {
      const r = Math.sqrt(Math.cos(2 * t) + Math.sqrt(Math.cos(2 * t) ** 2 + 1.8561)) * 1.25;
      return [r * Math.cos(t), r * Math.sin(t), 0.35 * Math.sin(3 * t)];
    }, 0, TAU, 260, true);
    return g.out();
  },

  // 9. Спираль с переменной амплитудой
  wobble_helix: () => {
    const g = G();
    g.curve((t) => {
      const r = 0.55 + 0.25 * Math.sin(3 * t);
      return [r * Math.cos(t), (t / TAU - 1.5) * 1.1, r * Math.sin(t)];
    }, 0, 3 * TAU, 260, false);
    return g.out();
  },

  // 10. Бифолиум
  bifolium: () => {
    const g = G();
    g.curve((t) => {
      const r = Math.sin(t) * Math.cos(t) ** 2 * 3.4;
      return [r * Math.cos(t), r * Math.sin(t), 0.28 * Math.sin(3 * t)];
    }, 0, TAU, 220, true);
    return g.out();
  },
};
