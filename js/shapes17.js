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

const cube = (g, x, y, z, s) => {
  const c = [];
  for (let b = 0; b < 8; b++) c.push(g.v(x + (b & 1 ? s : 0), y + (b & 2 ? s : 0), z + (b & 4 ? s : 0)));
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
  }
};

const tilt = (x, y, z, ax, ay) => {
  const y1 = y * Math.cos(ax) - z * Math.sin(ax);
  const z1 = y * Math.sin(ax) + z * Math.cos(ax);
  return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)];
};

// Пакет 17 — математика и графы
export const WIREFRAME_PACK17 = {
  sierpinski_tetra: () => {
    const g = G();
    const m = (p, q) => p.map((x, i) => (x + q[i]) / 2);
    const rec = (P, d) => {
      if (d === 0) {
        const id = P.map(p => g.v(p[0], p[1], p[2]));
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) g.e(id[i], id[j]);
        return;
      }
      const [A, B, C, D] = P;
      const AB = m(A, B), AC = m(A, C), AD = m(A, D), BC = m(B, C), BD = m(B, D), CD = m(C, D);
      rec([A, AB, AC, AD], d - 1);
      rec([AB, B, BC, BD], d - 1);
      rec([AC, BC, C, CD], d - 1);
      rec([AD, BD, CD, D], d - 1);
    };
    rec([[0, 1.2, 0], [-1, -0.8, 0.8], [1, -0.8, 0.8], [0, -0.8, -1]], 2);
    return g.out();
  },

  cantor_cube: () => {
    const g = G();
    const rec = (x, y, z, s, d) => {
      if (d === 0) { cube(g, x, y, z, s); return; }
      const t = s / 3;
      for (const i of [0, 2]) for (const j of [0, 2]) for (const k of [0, 2]) {
        rec(x + i * t, y + j * t, z + k * t, t, d - 1);
      }
    };
    rec(-1, -1, -1, 2, 2);
    return g.out();
  },

  neural_net: () => {
    const g = G();
    const L = [3, 4, 4, 2];
    const layers = L.map((n, l) => {
      const x = -1.2 + 0.8 * l, ids = [];
      for (let i = 0; i < n; i++) ids.push(g.v(x, (i - (n - 1) / 2) * 0.5, 0));
      return ids;
    });
    for (let l = 0; l < L.length - 1; l++) for (const a of layers[l]) for (const b of layers[l + 1]) g.e(a, b);
    return g.out();
  },

  complete_graph: () => {
    const g = G();
    const P = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      P.push(g.v(Math.cos(a), i % 2 ? 0.4 : -0.4, Math.sin(a)));
    }
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) g.e(P[i], P[j]);
    return g.out();
  },

  petersen: () => {
    const g = G();
    const O = [], I = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      O.push(g.v(Math.cos(a), 0.25, Math.sin(a)));
      I.push(g.v(0.45 * Math.cos(a), -0.25, 0.45 * Math.sin(a)));
    }
    for (let i = 0; i < 5; i++) {
      g.e(O[i], O[(i + 1) % 5]);
      g.e(O[i], I[i]);
      g.e(I[i], I[(i + 2) % 5]);
    }
    return g.out();
  },

  binary_tree: () => {
    const g = G();
    const node = (x, y, z, sp, d) => {
      const id = g.v(x, y, z);
      if (d > 0) {
        for (const s of [-1, 1]) {
          const c = node(x + s * sp, y - 0.45, z + s * 0.25, sp * 0.55, d - 1);
          g.e(id, c);
        }
      }
      return id;
    };
    node(0, 1, 0, 0.8, 4);
    return g.out();
  },

  orbit_rings: () => {
    const g = G();
    for (let k = 0; k < 3; k++) {
      const ids = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        ids.push(g.v(...tilt(Math.cos(a), 0, Math.sin(a), k * Math.PI / 3, k * Math.PI / 2.5)));
      }
      g.poly(ids, true);
    }
    cube(g, -0.12, -0.12, -0.12, 0.24);
    return g.out();
  },

  helix_bundle: () => {
    const g = G();
    for (let k = 0; k < 3; k++) {
      sample(g, 120, u => {
        const t = u * 6 * Math.PI + (k * TAU) / 3;
        return [0.5 * Math.cos(t), 2 * u - 1, 0.5 * Math.sin(t)];
      });
    }
    return g.out();
  },

  nested_spheres: () => {
    const g = G();
    for (const R of [0.35, 0.7, 1.0]) {
      grid(g, 12, 8, (u, v) => {
        const phi = u * TAU, th = v * Math.PI;
        return [R * Math.sin(th) * Math.cos(phi), R * Math.cos(th), R * Math.sin(th) * Math.sin(phi)];
      }, true, false);
    }
    return g.out();
  },

  cube_spiral: () => {
    const g = G();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 2, y = -1 + k * 0.28;
      cube(g, 0.6 * Math.cos(a) - 0.15, y, 0.6 * Math.sin(a) - 0.15, 0.3);
    }
    return g.out();
  },

  pyramid_grid: () => {
    const g = G();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const cx = (i - 1) * 0.8, cz = (j - 1) * 0.8, h = 0.4 + 0.25 * ((i + j) % 3);
      const b = [[cx - 0.3, cz - 0.3], [cx + 0.3, cz - 0.3], [cx + 0.3, cz + 0.3], [cx - 0.3, cz + 0.3]]
        .map(([x, z]) => g.v(x, -0.9, z));
      const ap = g.v(cx, -0.9 + h, cz);
      g.poly(b, true);
      b.forEach(v => g.e(v, ap));
    }
    return g.out();
  },

  spiral_pyramid: () => {
    const g = G();
    for (let k = 0; k < 9; k++) {
      const a = k * 0.6, cx = 0.6 * Math.cos(a), cz = 0.6 * Math.sin(a), y = -1 + k * 0.22, s = 0.16;
      const b = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz]) => g.v(cx + dx * s, y, cz + dz * s));
      const ap = g.v(cx, y + 0.35, cz);
      g.poly(b, true);
      b.forEach(v => g.e(v, ap));
    }
    return g.out();
  },

  hex_grid: () => {
    const g = G();
    const cs = [[0, 0]];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      cs.push([0.8 * Math.cos(a), 0.8 * Math.sin(a)]);
    }
    for (const [cx, cz] of cs) g.poly(ringAt(g, 6, 0.45, cx, 0, cz), true);
    return g.out();
  },
};
