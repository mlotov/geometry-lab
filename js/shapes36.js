// js/shapes36.js — пакет 36: кривые и узлы.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK36 = {
  // 1. Кривая Клелии на сфере
  clelia_curve: () => {
    const g = G();
    g.curve((t) => {
      const c = Math.cos(2.5 * t);
      return [Math.cos(t) * c, Math.sin(t) * c, Math.sin(2.5 * t)];
    }, 0, 8 * Math.PI, 480, false);
    return g.out();
  },

  // 2. Спираль на конусе
  conical_spiral: () => {
    const g = G();
    g.curve((t) => {
      const r = 0.06 + 0.115 * t;
      const y = 1.0 - 0.23 * t;
      return [r * Math.cos(t), y, r * Math.sin(t)];
    }, 0, 6 * Math.PI, 360, false);
    return g.out();
  },

  // 3. Суперэллипс с лёгкой волной по глубине
  superellipse: () => {
    const g = G();
    const p = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / 3);
    g.curve((t) => [p(Math.cos(t)), p(Math.sin(t)), 0.28 * Math.sin(3 * t)], 0, TAU, 140, true);
    return g.out();
  },

  // 4. Тор-узел (2, 5)
  torus_knot_52: () => {
    const g = G();
    g.curve((t) => {
      const r = 1 + 0.38 * Math.cos(5 * t);
      return [r * Math.cos(2 * t), 0.38 * Math.sin(5 * t), r * Math.sin(2 * t)];
    }, 0, TAU, 240, true);
    return g.out();
  },

  // 5. Гипотрохоида, поднятая в объём
  hypotrochoid_3d: () => {
    const g = G();
    const R = 1, r = 0.25, d = 0.6, k = (R - r) / r;
    g.curve((t) => [
      (R - r) * Math.cos(t) + d * Math.cos(k * t),
      (R - r) * Math.sin(t) - d * Math.sin(k * t),
      0.5 * Math.sin(2 * t),
    ], 0, TAU, 240, true);
    return g.out();
  },

  // 6. Кривая «бабочка»
  butterfly_curve: () => {
    const g = G();
    g.curve((t) => {
      const e = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5);
      return [Math.sin(t) * e * 0.42, Math.cos(t) * e * 0.5, 0.22 * Math.sin(2 * t)];
    }, 0, 24 * Math.PI, 720, false);
    return g.out();
  },
};
