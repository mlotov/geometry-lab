// js/shapes21.js — пакет 21: математические поверхности. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// сетка fn(u,v), u и v в [0,1]; cu/cv — замкнуть по соответствующей оси
const surf = (g, nu, nv, fn, cu = false, cv = false) => {
  const P = [];
  for (let i = 0; i < nu; i++) {
    const u = cu ? i / nu : i / (nu - 1);
    const row = [];
    for (let j = 0; j < nv; j++) {
      const v = cv ? j / nv : j / (nv - 1);
      const [x, y, z] = fn(u, v);
      row.push(g.v(x, y, z));
    }
    P.push(row);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (j + 1 < nv || cv) g.e(P[i][j], P[i][(j + 1) % nv]);
    if (i + 1 < nu || cu) g.e(P[i][j], P[(i + 1) % nu][j]);
  }
  return P;
};

// график y = f(x,z) над квадратом [-s,s]²
const graph = (g, n, s, f) => surf(g, n, n, (u, v) => {
  const x = s * (2 * u - 1), z = s * (2 * v - 1);
  return [x, f(x, z), z];
});

export const WIREFRAME_PACK21 = {
  hypar: () => {
    const g = G();
    graph(g, 14, 1, (x, z) => 0.7 * (x * x - z * z));
    return g.out();
  },

  pseudosphere: () => {
    const g = G();
    surf(g, 10, 24, (u, v) => {
      const t = 0.1 + 2.3 * u;
      const s = 1 / Math.cosh(t);
      const a = v * TAU;
      return [s * Math.cos(a), t - Math.tanh(t), s * Math.sin(a)];
    }, false, true);
    return g.out();
  },

  scherk: () => {
    const g = G();
    graph(g, 16, 1.2, (x, z) =>
      Math.max(-1.5, Math.min(1.5, Math.log(Math.cos(z) / Math.cos(x)))));
    return g.out();
  },

  sinc_wave: () => {
    const g = G();
    graph(g, 24, 2.2, (x, z) => {
      const r = Math.hypot(x, z);
      return 1.2 * Math.cos(4 * r) * Math.exp(-0.35 * r * r);
    });
    return g.out();
  },

  sine_bowl: () => {
    const g = G();
    graph(g, 16, 1, (x, z) => 0.4 * (Math.sin(3 * x) + Math.cos(3 * z)));
    return g.out();
  },

  sph_mode: () => {
    const g = G();
    surf(g, 14, 28, (u, v) => {
      const ph = u * Math.PI, th = v * TAU;
      const r = 1 + 0.35 * Math.sin(3 * th) * Math.cos(2 * ph);
      return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)];
    }, false, true);
    return g.out();
  },

  ripple_torus: () => {
    const g = G();
    surf(g, 40, 12, (u, v) => {
      const a = u * TAU, t = v * TAU;
      const r = 0.3 + 0.07 * Math.sin(6 * a);
      const rad = 1 + r * Math.cos(t);
      return [rad * Math.cos(a), r * Math.sin(t), rad * Math.sin(a)];
    }, true, true);
    return g.out();
  },

  polar_cos: () => {
    const g = G();
    graph(g, 22, 1.3, (x, z) => 0.5 * Math.cos(3 * Math.atan2(z, x)) * Math.hypot(x, z));
    return g.out();
  },

  fold_sheet: () => {
    const g = G();
    graph(g, 12, 1, (x, z) => 0.8 * Math.abs(x) + 0.2 * Math.sin(4 * z));
    return g.out();
  },

  twisted_plane: () => {
    const g = G();
    graph(g, 14, 1, (x, z) => 1.2 * x * z);
    return g.out();
  },

  tri_saddle: () => {
    const g = G();
    graph(g, 16, 1, (x, z) => 0.4 * (x * x * x - 3 * x * z * z));
    return g.out();
  },

  cone_sheet: () => {
    const g = G();
    surf(g, 28, 10, (u, v) => {
      const a = u * TAU, r = v;
      const y = 1.2 * (1 - r) + 0.15 * Math.sin(5 * a) * r;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },
};
