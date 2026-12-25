import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

const ringAt = (g, n, r, cx, y, cz) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a)));
  }
  return ids;
};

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

// тело вращения: prof(v) -> [r, y], v от 0 до 1
const lathe = (g, prof, n = 16, m = 10) =>
  grid(g, n, m, (u, v) => {
    const [r, y] = prof(v);
    return [r * Math.cos(u * TAU), y, r * Math.sin(u * TAU)];
  }, true, false);

const ez = (g, pts, z0, z1) => {
  const a = pts.map(([x, y]) => g.v(x, y, z0));
  const b = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(a, true); g.poly(b, true);
  a.forEach((v, i) => g.e(v, b[i]));
};

// контур листа, начало в (ox,oy,oz), направление ang в плоскости xy
const leaf = (g, ox, oy, oz, ang, L = 0.6, W = 0.25) => {
  const pts = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([t * L, W * Math.sin(Math.PI * t)]); }
  for (let k = 12; k >= 0; k--) { const t = k / 12; pts.push([t * L, -W * Math.sin(Math.PI * t)]); }
  const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx;
  const ids = pts.map(([s, t]) => g.v(ox + s * dx + t * px, oy + s * dy + t * py, oz));
  g.poly(ids, true);
};

// Пакет 15 — природа
export const WIREFRAME_PACK15 = {
  acorn: () => {
    const g = G();
    lathe(g, v => [0.6 * Math.pow(Math.sin(Math.PI * (0.05 + 0.9 * v)), 0.5), -1 + 1.3 * v], 16, 12);
    lathe(g, v => [0.24 + 0.55 * v, 0.3 - 0.25 * v], 16, 6);
    return g.out();
  },

  onion: () => {
    const g = G();
    const P = lathe(g, v => [0.9 * Math.pow(Math.sin(Math.PI * (0.02 + 0.96 * v)), 0.7), -1 + 2 * v], 16, 12);
    const s1 = g.v(0.05, 1.2, 0);
    g.e(P[0][11], s1);
    return g.out();
  },

  bamboo: () => {
    const g = G();
    const N = 8, R = [];
    for (let k = 0; k <= 5; k++) R.push(ringAt(g, N, k % 2 ? 0.18 : 0.26, 0, -1 + 0.4 * k, 0));
    R.forEach(r => g.poly(r, true));
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) g.e(R[k][i], R[k + 1][i]);
    return g.out();
  },

  coral: () => {
    const g = G();
    const OFF = [[0.6, 0.3, 0], [-0.6, 0.3, 0], [0, 0.3, 0.6], [0, 0.3, -0.6]];
    const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const br = (ia, p, d, len, depth) => {
      if (depth === 0) return;
      const q = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len];
      const ib = g.v(q[0], q[1], q[2]);
      g.e(ia, ib);
      for (const o of OFF) br(ib, q, norm([d[0] + o[0], d[1] + o[1], d[2] + o[2]]), len * 0.65, depth - 1);
    };
    const p0 = [0, -1, 0];
    br(g.v(p0[0], p0[1], p0[2]), p0, [0, 1, 0], 0.6, 4);
    return g.out();
  },

  bush: () => {
    const g = G();
    const lumps = [[0, -0.4, 0, 0.7], [0.5, -0.2, 0.3, 0.5], [-0.5, -0.2, -0.2, 0.5], [0.1, 0.3, -0.5, 0.45], [-0.3, 0.25, 0.4, 0.4]];
    for (const [cx, cy, cz, r] of lumps) for (const k of [-0.6, 0, 0.6]) {
      const rr = r * Math.sqrt(1 - k * k);
      g.poly(ringAt(g, 8, rr, cx, cy + k * r, cz), true);
    }
    return g.out();
  },

  ufo: () => {
    const g = G();
    const L = [[1, 0], [0.9, 0.08], [0.55, 0.2], [0.35, 0.38], [0.12, 0.5]]
      .map(([r, y]) => ringAt(g, 14, r, 0, y, 0));
    L.forEach(R => g.poly(R, true));
    for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < 14; i++) g.e(L[k][i], L[k + 1][i]);
    const ap = g.v(0, 0.58, 0);
    L[L.length - 1].forEach(v => g.e(v, ap));
    return g.out();
  },

  fish: () => {
    const g = G();
    ez(g, [[1, 0], [0.6, 0.3], [0, 0.4], [-0.6, 0.15], [-1, 0.5], [-0.85, 0], [-1, -0.5], [-0.6, -0.15], [0, -0.4], [0.6, -0.3]], -0.2, 0.2);
    return g.out();
  },

  turtle: () => {
    const g = G();
    lathe(g, v => [Math.cos((v * Math.PI) / 2), 0.6 * Math.sin((v * Math.PI) / 2)], 16, 8);
    g.poly(ringAt(g, 8, 0.2, 1.15, 0.05, 0), true);
    for (const [x, z] of [[0.5, 0.6], [0.5, -0.6], [-0.5, 0.6], [-0.5, -0.6]]) {
      g.e(g.v(x, 0, z), g.v(x * 1.2, -0.25, z * 1.15));
    }
    return g.out();
  },

  snail: () => {
    const g = G();
    const body = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * TAU;
      return [0.8 * Math.cos(a), -0.5 + 0.25 * Math.sin(a)];
    });
    ez(g, body, -0.3, 0.3);
    const sp = [];
    for (let k = 0; k <= 40; k++) {
      const t = (k / 40) * 3 * Math.PI, r = 0.65 * (1 - k / 40) + 0.05;
      sp.push(g.v(-0.3 + r * Math.cos(t), 0.1 + r * Math.sin(t), 0));
    }
    g.poly(sp);
    return g.out();
  },

  volcano: () => {
    const g = G();
    lathe(g, v => [1.2 - 0.8 * v, -1 + 1.4 * v], 16, 8);
    lathe(g, v => [0.4 - 0.3 * v, 0.4 - 0.25 * v], 12, 4);
    return g.out();
  },

  mountain: () => {
    const g = G();
    grid(g, 18, 18, (u, v) => {
      const x = 2 * u - 1, z = 2 * v - 1;
      const h = 0.7 * Math.exp(-3 * (x * x + z * z))
        + 0.35 * Math.exp(-8 * ((x - 0.5) ** 2 + (z + 0.4) ** 2))
        + 0.2 * Math.exp(-10 * ((x + 0.5) ** 2 + (z - 0.5) ** 2));
      return [x, h - 0.5, z];
    });
    return g.out();
  },

  sprout: () => {
    const g = G();
    const st = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      st.push(g.v(0.12 * Math.sin(3 * u), -1 + 1.3 * u, 0));
    }
    g.poly(st);
    leaf(g, 0.05, 0.1, 0, 0.5);
    leaf(g, -0.05, -0.2, 0, Math.PI - 0.5);
    return g.out();
  },

  pumpkin: () => {
    const g = G();
    const P = lathe(g, v => [0.95 * Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * v)), 0.6), -0.7 + 1.4 * v], 14, 9);
    const s1 = g.v(0.05, 0.95, 0), s2 = g.v(0.15, 1.15, 0);
    g.e(P[0][8], s1); g.e(s1, s2);
    return g.out();
  },
};
