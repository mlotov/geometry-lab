// js/shapes8.js — пакет 8: кривые и поверхности (13 фигур).
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK8 = {
  viviani: () => {
    const g = G();
    g.curve(
      t => [1 + Math.cos(t), Math.sin(t), 2 * Math.sin(t / 2)],
      0, 2 * TAU, 240, true,
    );
    return g.out();
  },

  rounded_cube: () => {
    const g = G();
    const M = 12, N = 16, p = 0.25;
    const S = (x, q) => Math.sign(x) * Math.pow(Math.abs(x), q);
    const id = [];
    for (let i = 0; i < M; i++) {
      const u = -Math.PI / 2 + (Math.PI * (i + 0.5)) / M;
      const row = [];
      for (let j = 0; j < N; j++) {
        const w = (TAU * j) / N;
        row.push(g.v(
          S(Math.cos(u), p) * S(Math.cos(w), p),
          S(Math.sin(u), p),
          S(Math.cos(u), p) * S(Math.sin(w), p),
        ));
      }
      id.push(row);
    }
    for (let i = 0; i < M; i++) {
      for (let j = 0; j < N; j++) {
        g.e(id[i][j], id[i][(j + 1) % N]);
        if (i + 1 < M) g.e(id[i][j], id[i + 1][j]);
      }
    }
    return g.out();
  },

  pear: () => {
    const g = G();
    g.lathe([
      [0.2, -1], [0.45, -0.7], [0.7, -0.3], [0.6, 0.15],
      [0.4, 0.5], [0.22, 0.8], [0.08, 1.0],
    ], 24);
    return g.out();
  },

  dumbbell: () => {
    const g = G();
    const ball = (cy) => {
      const prof = [];
      for (let i = 1; i <= 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 6;
        prof.push([0.4 * Math.cos(a), cy + 0.4 * Math.sin(a)]);
      }
      g.lathe(prof, 16);
    };
    ball(-0.9);
    ball(0.9);
    g.line([[0, -0.5], [0, 0.5]]);
    return g.out();
  },

  wave_grid: () => {
    const g = G();
    const N = 14;
    const id = [];
    for (let i = 0; i <= N; i++) {
      const row = [];
      for (let j = 0; j <= N; j++) {
        const x = -1 + (2 * i) / N;
        const z = -1 + (2 * j) / N;
        row.push(g.v(x, 0.25 * Math.sin(3 * x) * Math.cos(3 * z), z));
      }
      id.push(row);
    }
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= N; j++) {
        if (i < N) g.e(id[i][j], id[i + 1][j]);
        if (j < N) g.e(id[i][j], id[i][j + 1]);
      }
    }
    return g.out();
  },

  cardioid: () => {
    const g = G();
    g.curve(
      t => [
        (1 + Math.cos(t)) * Math.cos(t),
        0.3 * Math.sin(2 * t),
        (1 + Math.cos(t)) * Math.sin(t),
      ],
      0, TAU, 200, true,
    );
    return g.out();
  },

  bicorn: () => {
    const g = G();
    g.curve(
      t => [
        1.2 * Math.sin(t),
        0.3 * Math.cos(2 * t),
        (Math.cos(t) ** 2) / (2 + Math.sin(t)) - 0.3,
      ],
      -Math.PI, Math.PI, 240, true,
    );
    return g.out();
  },

  ellipsoid: () => {
    const g = G();
    const M = 12, N = 20;
    const rows = [];
    for (let i = 1; i < M; i++) {
      const phi = -Math.PI / 2 + (Math.PI * i) / M;
      const row = [];
      for (let j = 0; j < N; j++) {
        const th = (TAU * j) / N;
        row.push(g.v(
          Math.cos(phi) * Math.cos(th),
          0.6 * Math.sin(phi),
          0.8 * Math.cos(phi) * Math.sin(th),
        ));
      }
      rows.push(row);
    }
    for (let r = 0; r < rows.length; r++) {
      for (let j = 0; j < N; j++) {
        g.e(rows[r][j], rows[r][(j + 1) % N]);
        if (r + 1 < rows.length) g.e(rows[r][j], rows[r + 1][j]);
      }
    }
    return g.out();
  },

  sine_ribbon: () => {
    const g = G();
    const N = 90;
    const top = [];
    const bot = [];
    for (let i = 0; i <= N; i++) {
      const t = -Math.PI + (TAU * i) / N;
      const y = 0.35 * Math.sin(3 * t);
      top.push(g.v(t, y, 0.15));
      bot.push(g.v(t, y, -0.15));
      if (i % 6 === 0) g.e(top[i], bot[i]);
    }
    g.poly(top);
    g.poly(bot);
    return g.out();
  },

  star_torus: () => {
    const g = G();
    const U = 36, V = 16, R = 1, A = 0.35;
    const id = [];
    for (let i = 0; i < U; i++) {
      const u = (TAU * i) / U;
      const row = [];
      for (let j = 0; j < V; j++) {
        const v = (TAU * j) / V;
        const rho = A * (1 + 0.4 * Math.cos(5 * v));
        const rr = R + rho * Math.cos(v);
        row.push(g.v(rr * Math.cos(u), rho * Math.sin(v), rr * Math.sin(u)));
      }
      id.push(row);
    }
    for (let i = 0; i < U; i++) {
      for (let j = 0; j < V; j++) {
        g.e(id[i][j], id[i][(j + 1) % V]);
        g.e(id[i][j], id[(i + 1) % U][j]);
      }
    }
    return g.out();
  },

  spindle: () => {
    const g = G();
    const prof = [];
    for (let i = 1; i < 10; i++) {
      const y = -1 + (2 * i) / 10;
      prof.push([0.6 * Math.pow(1 - y * y, 0.8), y]);
    }
    g.lathe(prof, 20);
    return g.out();
  },

  egg: () => {
    const g = G();
    const prof = [];
    for (let i = 1; i < 12; i++) {
      const y = -1 + (2 * i) / 12;
      prof.push([0.55 * Math.sqrt(1 - y * y) * (1 - 0.2 * y), y]);
    }
    g.lathe(prof, 20);
    return g.out();
  },

  tripod: () => {
    const g = G();
    const c = g.v(0, 0.2, 0);
    const feet = [];
    for (let k = 0; k < 3; k++) {
      const a = (TAU * k) / 3;
      const f = g.v(0.9 * Math.cos(a), -1, 0.9 * Math.sin(a));
      feet.push(f);
      g.e(c, f);
    }
    g.poly(feet, true);
    const top = g.v(0, 1, 0);
    g.e(c, top);
    return g.out();
  },
};
