import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// Сетка nu×nv точек fn(u,v). cu/cv — замкнутость по u/v.
const grid = (g, nu, nv, fn, cu = false, cv = false) => {
  const P = [];
  for (let i = 0; i < nu; i++) {
    const row = [], u = cu ? i / nu : i / (nu - 1);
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

// Пакет 14 — поверхности
export const WIREFRAME_PACK14 = {
  egg_crate: () => {
    const g = G();
    grid(g, 16, 16, (u, v) => {
      const x = (2 * u - 1) * Math.PI, z = (2 * v - 1) * Math.PI;
      return [(2 * u - 1) * 1.2, 0.5 * Math.cos(x) * Math.cos(z), (2 * v - 1) * 1.2];
    });
    return g.out();
  },

  cross_cap: () => {
    const g = G();
    grid(g, 24, 16, (u, v) => {
      const a = u * TAU, b = v * Math.PI;
      return [
        0.9 * Math.cos(a) * Math.sin(2 * b),
        0.9 * (Math.cos(b) ** 2 - Math.sin(a) ** 2),
        0.9 * Math.sin(a) * Math.sin(2 * b),
      ];
    }, true, false);
    return g.out();
  },

  double_cone: () => {
    const g = G();
    grid(g, 20, 10, (u, v) => {
      const a = u * TAU, y = 2 * v - 1, r = Math.abs(y);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },

  radial_wave: () => {
    const g = G();
    grid(g, 36, 10, (u, v) => {
      const a = u * TAU, r = v;
      const y = 0.4 * Math.sin(9 * r) * (1 - 0.5 * r);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },

  bumpy_sphere: () => {
    const g = G();
    grid(g, 24, 16, (u, v) => {
      const phi = u * TAU, th = v * Math.PI;
      const R = 1 + 0.15 * Math.sin(5 * phi) * Math.sin(4 * th);
      return [R * Math.sin(th) * Math.cos(phi), R * Math.cos(th), R * Math.sin(th) * Math.sin(phi)];
    }, true, false);
    return g.out();
  },

  superellipsoid: () => {
    const g = G();
    const pw = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
    grid(g, 24, 14, (u, v) => {
      const eta = (v - 0.5) * Math.PI, om = u * TAU - Math.PI;
      const ce = pw(Math.cos(eta), 0.4), se = pw(Math.sin(eta), 0.4);
      const co = pw(Math.cos(om), 0.4), so = pw(Math.sin(om), 0.4);
      return [ce * co, se, ce * so * 0.8];
    }, true, false);
    return g.out();
  },

  horn: () => {
    const g = G();
    grid(g, 24, 18, (u, v) => {
      const a = u * TAU, y = 2 * v - 1, r = 0.12 * Math.exp(2.2 * v);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },

  pillow: () => {
    const g = G();
    grid(g, 12, 12, (u, v) => {
      const x = 2 * u - 1, z = 2 * v - 1;
      return [x, 0.5 * (1 - x * x) * (1 - z * z), z];
    });
    return g.out();
  },

  bent_sheet: () => {
    const g = G();
    grid(g, 18, 8, (u, v) => {
      const a = (2 * u - 1) * 1.4;
      return [Math.sin(a), 2 * v - 1, Math.cos(a) - 1];
    });
    return g.out();
  },

  conoid: () => {
    const g = G();
    grid(g, 12, 48, (u, v) => {
      const s = 2 * u - 1, a = v * TAU;
      return [s * Math.cos(a), 0.6 * Math.sin(2 * a), s * Math.sin(a)];
    }, false, true);
    return g.out();
  },

  bowl: () => {
    const g = G();
    grid(g, 24, 8, (u, v) => {
      const a = u * TAU;
      const r = 0.25 + 0.75 * Math.sin((v * Math.PI) / 2);
      const y = -0.6 + 0.6 * (1 - Math.cos((v * Math.PI) / 2));
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },

  wave_cylinder: () => {
    const g = G();
    grid(g, 32, 16, (u, v) => {
      const a = u * TAU, y = 2 * v - 1;
      const r = 0.8 + 0.2 * Math.sin(2.5 * Math.PI * y);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }, true, false);
    return g.out();
  },
};
