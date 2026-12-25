import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// Цепочка точек вдоль кривой fn(u). closed: u в [0,1), иначе u в [0,1].
const sample = (g, n, fn, closed = false) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const u = closed ? i / n : i / (n - 1);
    const [x, y, z] = fn(u);
    ids.push(g.v(x, y, z));
  }
  g.poly(ids, closed);
  return ids;
};

// Пакет 13 — кривые
export const WIREFRAME_PACK13 = {
  conic_helix: () => {
    const g = G();
    sample(g, 200, u => {
      const t = u * 4 * Math.PI, r = 1 - 0.6 * u;
      return [r * Math.cos(t), 2 * u - 1, r * Math.sin(t)];
    });
    return g.out();
  },

  toroidal_helix: () => {
    const g = G();
    sample(g, 300, u => {
      const th = 2 * TAU * u, ph = 7 * TAU * u;
      const q = 1 + 0.35 * Math.cos(ph);
      return [q * Math.cos(th), 0.35 * Math.sin(ph), q * Math.sin(th)];
    }, true);
    return g.out();
  },

  epicycloid: () => {
    const g = G();
    sample(g, 240, u => {
      const t = u * TAU;
      return [(4 * Math.cos(t) - Math.cos(4 * t)) / 5, 0.35 * Math.sin(3 * t), (4 * Math.sin(t) - Math.sin(4 * t)) / 5];
    }, true);
    return g.out();
  },

  lissajous_knot: () => {
    const g = G();
    sample(g, 360, u => {
      const t = u * TAU;
      return [Math.sin(3 * t + 0.3), Math.sin(4 * t), Math.cos(5 * t)];
    }, true);
    return g.out();
  },

  log_spiral: () => {
    const g = G();
    sample(g, 300, u => {
      const t = u * 4 * Math.PI, r = 0.1 * Math.exp(0.25 * t);
      return [r * Math.cos(t), 0.6 * u - 0.3, r * Math.sin(t)];
    });
    return g.out();
  },

  archimedes_spiral: () => {
    const g = G();
    sample(g, 300, u => {
      const t = u * 5 * Math.PI, r = 0.1 + 0.12 * t;
      return [r * Math.cos(t), 0.8 * u - 0.4, r * Math.sin(t)];
    });
    return g.out();
  },

  cycloid_curve: () => {
    const g = G();
    sample(g, 300, u => {
      const t = u * 4 * Math.PI;
      return [0.25 * (t - Math.sin(t)), 0.25 * (1 - Math.cos(t)), 0.3 * Math.sin(t / 2)];
    });
    return g.out();
  },

  bezier_loop: () => {
    const g = G();
    const P = [[0, -1, 0], [2, 2, 1], [-2, 2, -1], [0, -1, 0]];
    sample(g, 240, u => {
      const s = 1 - u;
      const w = [s * s * s, 3 * s * s * u, 3 * s * u * u, u * u * u];
      return [0, 1, 2].map(k => w[0] * P[0][k] + w[1] * P[1][k] + w[2] * P[2][k] + w[3] * P[3][k]);
    }, true);
    return g.out();
  },

  catenary_arch: () => {
    const g = G();
    const cat = (u, z) => {
      const x = 2 * u - 1;
      return [x, 0.4 * (1 - Math.cosh(1.5 * x)), z];
    };
    const A = sample(g, 60, u => cat(u, -0.4));
    const B = sample(g, 60, u => cat(u, 0.4));
    for (let i = 0; i < 60; i += 6) g.e(A[i], B[i]);
    return g.out();
  },

  zigzag_helix: () => {
    const g = G();
    const ids = [];
    for (let k = 0; k <= 60; k++) {
      const t = (k * TAU) / 10, r = k % 2 ? 1 : 0.6, y = -1 + (2 * k) / 60;
      ids.push(g.v(r * Math.cos(t), y, r * Math.sin(t)));
    }
    g.poly(ids);
    return g.out();
  },

  double_spiral: () => {
    const g = G();
    const pt = (u, p) => {
      const t = 6 * Math.PI * u + p;
      return [Math.cos(t), 2 * u - 1, Math.sin(t)];
    };
    const A = sample(g, 200, u => pt(u, 0));
    const B = sample(g, 200, u => pt(u, Math.PI));
    for (let i = 0; i < 200; i += 20) g.e(A[i], B[i]);
    return g.out();
  },

  paraboloid_spiral: () => {
    const g = G();
    sample(g, 300, u => {
      const r = 1.2 * u, t = 10 * Math.PI * u;
      return [r * Math.cos(t), 1.5 * r * r - 0.5, r * Math.sin(t)];
    });
    return g.out();
  },
};
