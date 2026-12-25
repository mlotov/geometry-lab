// js/shapes20.js — пакет 20: интерфейсные и светящиеся формы. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// маркер-«орб»: октаэдр размера s (6 вершин, 12 рёбер)
const mark = (g, x, y, z, s) => {
  const p = [
    g.v(x + s, y, z), g.v(x - s, y, z),
    g.v(x, y + s, z), g.v(x, y - s, z),
    g.v(x, y, z + s), g.v(x, y, z - s),
  ];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
    if (Math.floor(i / 2) !== Math.floor(j / 2)) g.e(p[i], p[j]);
  }
  return p;
};

// окружность в плоскости XZ на высоте y, замкнутая
const ringXZ = (g, n, r, cx, y, cz) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a)));
  }
  g.poly(ids, true);
  return ids;
};

// окружность в плоскости XY на глубине z, замкнутая
const ringXY = (g, n, r, cx, cy, z) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  g.poly(ids, true);
  return ids;
};

// коробка по границам осей
const box = (g, x0, x1, y0, y1, z0, z1) => {
  const c = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) c.push(g.v(x, y, z));
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) g.e(c[i], c[j]);
  }
  return c;
};

// точка на окружности радиуса r, повёрнутой вокруг X на ax и вокруг Z на az
const tiltPt = (r, a, ax, az) => {
  const x = r * Math.cos(a), z = r * Math.sin(a);
  const y1 = -z * Math.sin(ax), z1 = z * Math.cos(ax);
  return [x * Math.cos(az) - y1 * Math.sin(az), x * Math.sin(az) + y1 * Math.cos(az), z1];
};

const tiltRing = (g, n, r, ax, az) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const p = tiltPt(r, (i / n) * TAU, ax, az);
    ids.push(g.v(p[0], p[1], p[2]));
  }
  g.poly(ids, true);
  return ids;
};

export const WIREFRAME_PACK20 = {
  hud_dial: () => {
    const g = G();
    ringXY(g, 60, 1, 0, 0, 0);
    ringXY(g, 60, 0.8, 0, 0, 0);
    ringXY(g, 36, 0.5, 0, 0, 0);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      const r0 = k % 3 === 0 ? 0.68 : 0.9;
      g.e(g.v(r0 * Math.cos(a), r0 * Math.sin(a), 0), g.v(Math.cos(a), Math.sin(a), 0));
    }
    const na = 0.6;
    g.e(g.v(0, 0, 0), g.v(0.75 * Math.cos(na), 0.75 * Math.sin(na), 0));
    mark(g, 0, 0, 0, 0.06);
    return g.out();
  },

  radar_sweep: () => {
    const g = G();
    const y = -0.4;
    ringXZ(g, 56, 1, 0, y, 0);
    ringXZ(g, 40, 0.66, 0, y, 0);
    ringXZ(g, 28, 0.33, 0, y, 0);
    for (let k = 0; k < 2; k++) {
      const a = k * Math.PI / 4;
      g.e(g.v(Math.cos(a), y, Math.sin(a)), g.v(-Math.cos(a), y, -Math.sin(a)));
    }
    const c = g.v(0, y, 0);
    const sweep = [];
    for (let i = 0; i <= 6; i++) {
      const a = 0.2 + i * 0.09;
      sweep.push(g.v(Math.cos(a), y, Math.sin(a)));
    }
    for (const p of sweep) g.e(c, p);
    g.poly(sweep);
    mark(g, 0.5, y, 0.4, 0.06);
    mark(g, -0.35, y, -0.6, 0.06);
    g.e(c, g.v(0, 0.8, 0));
    mark(g, 0, 0.85, 0, 0.07);
    return g.out();
  },

  eq_bars: () => {
    const g = G();
    box(g, -1.15, 1.15, -1.06, -0.94, -0.2, 0.2);
    const N = 12;
    for (let i = 0; i < N; i++) {
      const x = -1 + (i * 2) / (N - 1);
      const h = 0.25 + 0.6 * Math.abs(Math.sin(i * 1.3 + 0.4));
      box(g, x - 0.06, x + 0.06, -0.94, -0.94 + h * 1.5, -0.06, 0.06);
    }
    return g.out();
  },

  waveform_tube: () => {
    const g = G();
    const N = 220;
    const strands = [];
    for (const ph of [0, Math.PI]) {
      const ids = [];
      for (let i = 0; i < N; i++) {
        const t = (i / (N - 1)) * 6 * Math.PI;
        const r = 0.7 + 0.2 * Math.sin(5 * t + ph);
        ids.push(g.v(r * Math.cos(t), -1 + (2 * i) / (N - 1), r * Math.sin(t)));
      }
      g.poly(ids);
      strands.push(ids);
    }
    for (let i = 0; i < N; i += 20) g.e(strands[0][i], strands[1][i]);
    return g.out();
  },

  drop_ripples: () => {
    const g = G();
    ringXZ(g, 48, 1, 0, -0.9, 0);
    const n = 40;
    const rings = [];
    for (let k = 0; k < 6; k++) {
      const r = 0.15 + 0.17 * k;
      const y = -0.5 + 0.35 * Math.cos(9 * r) * Math.exp(-1.5 * r);
      const ids = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        ids.push(g.v(r * Math.cos(a), y, r * Math.sin(a)));
      }
      g.poly(ids, true);
      rings.push(ids);
    }
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let i = 0; i < n; i += 5) g.e(rings[k][i], rings[k + 1][i]);
    }
    mark(g, 0, 0.7, 0, 0.08);
    g.e(g.v(0, 0.7, 0), g.v(0, -0.15, 0));
    return g.out();
  },

  electron_orbits: () => {
    const g = G();
    const tilts = [[0, 0], [Math.PI / 3, 0.6], [-Math.PI / 3, -0.9]];
    for (const [ax, az] of tilts) {
      tiltRing(g, 64, 1, ax, az);
      mark(g, ...tiltPt(1, 0.7, ax, az), 0.07);
    }
    mark(g, 0, 0, 0, 0.14);
    return g.out();
  },

  beaded_helix: () => {
    const g = G();
    const N = 28;
    const pa = [], pb = [];
    const A = [], B = [];
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * 4 * Math.PI;
      const y = -1 + (2 * i) / (N - 1);
      pa.push([0.55 * Math.cos(t), y, 0.55 * Math.sin(t)]);
      pb.push([0.55 * Math.cos(t + Math.PI), y, 0.55 * Math.sin(t + Math.PI)]);
      A.push(g.v(...pa[i]));
      B.push(g.v(...pb[i]));
    }
    g.poly(A);
    g.poly(B);
    for (let i = 0; i < N; i += 4) g.e(A[i], B[i]);
    for (let i = 0; i < N; i += 3) {
      mark(g, ...pa[i], 0.07);
      mark(g, ...pb[i], 0.07);
    }
    return g.out();
  },

  orb_cube: () => {
    const g = G();
    box(g, -0.8, 0.8, -0.8, 0.8, -0.8, 0.8);
    for (const x of [-0.8, 0.8]) for (const y of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) {
      mark(g, x, y, z, 0.14);
    }
    mark(g, 0, 0, 0, 0.12);
    return g.out();
  },

  beacon: () => {
    const g = G();
    const n = 20;
    const rings = [];
    for (let k = 0; k < 5; k++) {
      const r = 1 - 0.14 * k;
      rings.push(ringXZ(g, n, r, 0, -1 + 0.4 * k, 0));
    }
    for (let k = 0; k + 1 < 5; k++) {
      for (let i = 0; i < n; i += 5) g.e(rings[k][i], rings[k + 1][i]);
    }
    const top = g.v(0, 0.6, 0);
    g.e(top, g.v(0, 1.1, 0));
    mark(g, 0, 1.2, 0, 0.08);
    for (const s of [-1, 1]) {
      for (const r of [0.2, 0.35]) {
        const arc = [];
        for (let i = 0; i <= 10; i++) {
          const a = -0.8 + (i / 10) * 1.6;
          arc.push(g.v(s * r * Math.cos(a), 1.2 + r * Math.sin(a), 0));
        }
        g.poly(arc);
      }
    }
    return g.out();
  },

  orb_lattice: () => {
    const g = G();
    const ys = [-0.6, 0, 0.6];
    const layers = [];
    for (const y of ys) {
      const pos = [[0, y, 0]];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        pos.push([0.6 * Math.cos(a), y, 0.6 * Math.sin(a)]);
      }
      const id = pos.map((p) => g.v(p[0], p[1], p[2]));
      for (let k = 0; k < 6; k++) {
        g.e(id[0], id[1 + k]);
        g.e(id[1 + k], id[1 + ((k + 1) % 6)]);
      }
      layers.push(id);
      for (const p of pos) mark(g, p[0], p[1], p[2], 0.05);
    }
    for (let L = 0; L + 1 < layers.length; L++) {
      for (let j = 0; j < 7; j++) g.e(layers[L][j], layers[L + 1][j]);
    }
    return g.out();
  },

  ribbon_loop: () => {
    const g = G();
    const N = 120, w = 0.3;
    const P = (t, v) => {
      const q = 1 + v * Math.cos(t / 2);
      return [q * Math.cos(t), v * Math.sin(t / 2), q * Math.sin(t)];
    };
    const e1 = [];
    for (let i = 0; i < N; i++) {
      const p = P((i / N) * 2 * TAU, -w);
      e1.push(g.v(p[0], p[1], p[2]));
    }
    g.poly(e1, true);
    for (let i = 0; i < N / 2; i += 6) g.e(e1[i], e1[i + N / 2]);
    return g.out();
  },

  orb_spiral: () => {
    const g = G();
    const N = 24;
    const spine = [];
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * 3 * TAU;
      const y = -1 + (2 * i) / (N - 1);
      const p = [0.7 * Math.cos(t), y, 0.7 * Math.sin(t)];
      spine.push(g.v(p[0], p[1], p[2]));
      mark(g, p[0], p[1], p[2], 0.04 + 0.005 * i);
    }
    g.poly(spine);
    return g.out();
  },

  comet_orbs: () => {
    const g = G();
    const N = 16;
    const ids = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const a = -0.2 + u * 1.5;
      const p = [0.9 * Math.cos(a), 0.9 * Math.sin(a), 0.3 * Math.sin(3 * u)];
      ids.push(g.v(p[0], p[1], p[2]));
      mark(g, p[0], p[1], p[2], 0.03 + 0.12 * u * u);
    }
    g.poly(ids);
    return g.out();
  },
};
