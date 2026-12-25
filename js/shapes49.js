// js/shapes49.js — пакет 49: орбы и интерфейс.
import { G, grid, box, tube, ringXY, ringXZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK49 = {
  // 1. Туннель орбов
  orb_tunnel: () => {
    const g = G();
    const rings = [];
    for (let k = 0; k < 9; k++) {
      const z = 0.85 - k * 0.21;
      const r = 0.85 * (1 - k * 0.075);
      const rot = k * 0.22;
      const ids = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + rot;
        ids.push(g.v(r * Math.cos(a), r * Math.sin(a), z));
      }
      g.poly(ids, true);
      rings.push(ids);
    }
    for (const i of [0, 4, 8, 12]) {
      for (let k = 0; k + 1 < rings.length; k++) g.e(rings[k][i], rings[k + 1][(i + k) % 16]);
    }
    return g.out();
  },

  // 2. Спектральное кольцо
  spectrum_ring: () => {
    const g = G();
    const base = ringXZ(g, 40, 0.85, -0.55);
    ringXZ(g, 24, 0.48, -0.55);
    ringXZ(g, 24, 0.48, -0.45);
    for (let i = 0; i < 40; i++) {
      const h = 0.12 + 0.55 * Math.abs(Math.sin(i * 0.55)) + 0.08 * Math.sin(i * 1.3);
      const p = g.v(0.85 * Math.cos((i / 40) * TAU), -0.55 + h, 0.85 * Math.sin((i / 40) * TAU));
      g.e(base[i], p);
      g.e(p, g.v(0.95 * Math.cos((i / 40) * TAU), -0.55 + h + 0.05, 0.95 * Math.sin((i / 40) * TAU)));
    }
    return g.out();
  },

  // 3. Столб данных
  data_pillar: () => {
    const g = G();
    let prev = ringXZ(g, 12, 0.56, -0.9);
    const sizes = [0.56, 0.45, 0.62, 0.38, 0.58, 0.42, 0.66, 0.36, 0.5, 0.3];
    for (let k = 0; k < sizes.length; k++) {
      const y = -0.9 + (k + 1) * 0.18;
      const cur = ringXZ(g, 12, sizes[k], y);
      tube(g, prev, cur);
      prev = cur;
    }
    g.e(g.v(0, -0.9, 0), g.v(0, 0.9, 0));
    for (const i of [0, 3, 6, 9]) {
      const a = (i / 12) * TAU;
      for (const y of [-0.9, 0.9]) g.e(g.v(0, y, 0), g.v(0.5 * Math.cos(a), y, 0.5 * Math.sin(a)));
    }
    return g.out();
  },

  // 4. Прицельная сетка
  focus_reticle: () => {
    const g = G();
    ringXY(g, 40, 0.88, 0, 0, 0);
    ringXY(g, 32, 0.56, 0, 0, 0);
    ringXY(g, 16, 0.12, 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      g.e(g.v(0.5 * Math.cos(a), 0.5 * Math.sin(a), 0), g.v(1.02 * Math.cos(a), 1.02 * Math.sin(a), 0));
      const b = a + Math.PI / 4;
      g.e(g.v(0.62 * Math.cos(b), 0.62 * Math.sin(b), 0), g.v(0.8 * Math.cos(b), 0.8 * Math.sin(b), 0));
    }
    // уголки-скобки
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const x = sx * 1.15, y = sy * 1.15, l = 0.22;
      g.poly([g.v(x, y - sy * l, 0), g.v(x, y, 0), g.v(x - sx * l, y, 0)], false);
    }
    // крест в центре
    g.e(g.v(-0.24, 0, 0), g.v(-0.06, 0, 0));
    g.e(g.v(0.06, 0, 0), g.v(0.24, 0, 0));
    g.e(g.v(0, -0.24, 0), g.v(0, -0.06, 0));
    g.e(g.v(0, 0.06, 0), g.v(0, 0.24, 0));
    return g.out();
  },

  // 5. Волновой орб
  wave_sphere: () => grid(36, 18, (s, t) => {
    const u = s * TAU, v = t * Math.PI;
    const r = 1 + 0.11 * Math.sin(6 * u) * Math.sin(4 * v);
    return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u)];
  }, true, false),

  // 6. Радиальное меню
  radial_menu: () => {
    const g = G();
    ringXZ(g, 16, 0.32, 0.0);
    ringXZ(g, 16, 0.32, 0.08);
    ringXZ(g, 8, 0.1, 0.12);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const cx = 0.82 * Math.cos(a), cz = 0.82 * Math.sin(a);
      box(g, cx - 0.1, cx + 0.1, -0.02, 0.3, cz - 0.1, cz + 0.1);
      g.e(g.v(0.32 * Math.cos(a), 0.04, 0.32 * Math.sin(a)), g.v(0.62 * Math.cos(a), 0.12, 0.62 * Math.sin(a)));
    }
    // указатель
    g.poly([g.v(0.82, 0.42, 0.82), g.v(1.02, 0.56, 1.12), g.v(0.62, 0.42, 1.1)], true);
    return g.out();
  },
};
