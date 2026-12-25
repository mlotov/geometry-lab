// js/shapes23.js — пакет 23: фэнтези и предметы. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// окружность в плоскости XZ на высоте y
const ringXZ = (g, n, r, cx, y, cz) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a)));
  }
  g.poly(ids, true);
  return ids;
};

// окружность в плоскости XY на глубине z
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

// плоский контур pts [x,y], выдавленный по z от z0 до z1
const prism = (g, pts, z0, z1) => {
  const b = pts.map(([x, y]) => g.v(x, y, z0));
  const t = pts.map(([x, y]) => g.v(x, y, z1));
  g.poly(b, true);
  g.poly(t, true);
  b.forEach((v, i) => g.e(v, t[i]));
};

// цилиндр по оси Y
const cyl = (g, n, r, y0, y1) => {
  const b = ringXZ(g, n, r, 0, y0, 0);
  const t = ringXZ(g, n, r, 0, y1, 0);
  for (let i = 0; i < n; i += 3) g.e(b[i], t[i]);
  return { b, t };
};

// тело вращения по профилю [[r, y], ...]
const lathe = (g, prof, n) => {
  const rings = prof.map(([r, y]) => ringXZ(g, n, r, 0, y, 0));
  for (let k = 0; k + 1 < rings.length; k++) {
    for (let i = 0; i < n; i += 2) g.e(rings[k][i], rings[k + 1][i]);
  }
  return rings;
};

// маленький октаэдр-маркер (звезда)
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

// сетка fn(u,v), u и v в [0,1]; cu/cv — замкнуть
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

export const WIREFRAME_PACK23 = {
  constellation: () => {
    const g = G();
    const P = [
      [-0.9, 0.4, 0.2], [-0.5, 0.8, -0.3], [-0.1, 0.2, 0.4], [0.3, 0.9, -0.1], [0.8, 0.5, 0.3],
      [0.6, -0.3, -0.4], [0.1, -0.5, 0.2], [-0.4, -0.2, -0.5], [-0.8, -0.7, 0.1],
    ];
    const ids = P.map(([x, y, z]) => {
      mark(g, x, y, z, 0.07);
      return g.v(x, y, z);
    });
    const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [6, 5], [6, 7], [7, 0], [7, 8], [8, 6]];
    for (const [a, b] of links) g.e(ids[a], ids[b]);
    return g.out();
  },

  asteroid: () => {
    const g = G();
    surf(g, 12, 18, (u, v) => {
      const ph = u * Math.PI, th = v * TAU;
      const r = 1 + 0.18 * Math.sin(3 * th) * Math.cos(2 * ph)
        + 0.1 * Math.sin(5 * ph + th) + 0.06 * Math.cos(7 * th);
      return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)];
    }, false, true);
    return g.out();
  },

  rune_circle: () => {
    const g = G();
    ringXZ(g, 48, 1, 0, 0, 0);
    ringXZ(g, 48, 0.85, 0, 0, 0);
    const star = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU - Math.PI / 2;
      star.push(g.v(0.7 * Math.cos(a), 0, 0.7 * Math.sin(a)));
    }
    for (let k = 0; k < 6; k++) g.e(star[k], star[(k + 2) % 6]);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      const r1 = k % 2 ? 1.0 : 0.95;
      g.e(g.v(0.85 * Math.cos(a), 0, 0.85 * Math.sin(a)), g.v(r1 * Math.cos(a), 0, r1 * Math.sin(a)));
    }
    return g.out();
  },

  portal_arch: () => {
    const g = G();
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    for (let i = 20; i >= 0; i--) {
      const a = (Math.PI * i) / 20;
      pts.push([0.75 * Math.cos(a), 0.75 * Math.sin(a)]);
    }
    prism(g, pts, -0.15, 0.15);
    ringXY(g, 24, 0.55, 0, 0.2, 0);
    return g.out();
  },

  sword: () => {
    const g = G();
    prism(g, [[-0.12, -0.6], [0.12, -0.6], [0.12, 0.9], [0, 1.1], [-0.12, 0.9]], -0.04, 0.04);
    box(g, -0.4, 0.4, -0.7, -0.6, -0.1, 0.1);
    box(g, -0.07, 0.07, -0.95, -0.7, -0.07, 0.07);
    ringXZ(g, 12, 0.12, 0, -1, 0);
    return g.out();
  },

  shield: () => {
    const g = G();
    const outline = [[-0.8, 0.8], [0.8, 0.8], [0.8, 0.1], [0, -1], [-0.8, 0.1]];
    prism(g, outline, -0.12, 0.12);
    g.poly(outline.map(([x, y]) => g.v(x * 0.7, y * 0.7 - 0.05, 0.12)), true);
    ringXY(g, 16, 0.22, 0, 0.1, 0.12);
    return g.out();
  },

  potion: () => {
    const g = G();
    lathe(g, [[0.2, 0.9], [0.25, 0.75], [0.55, 0.1], [0.62, -0.4], [0.55, -0.85], [0.35, -1]], 14);
    cyl(g, 10, 0.2, 0.9, 1.2);
    box(g, -0.18, 0.18, 1.2, 1.35, -0.18, 0.18);
    ringXZ(g, 14, 0.55, 0, -0.25, 0);
    return g.out();
  },

  wand: () => {
    const g = G();
    cyl(g, 8, 0.07, -1, 0.6);
    const star = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU - Math.PI / 2;
      const r = k % 2 ? 0.1 : 0.25;
      star.push(g.v(r * Math.cos(a), 0.85 + r * Math.sin(a), 0));
    }
    g.poly(star, true);
    const sp = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * 6 * Math.PI;
      sp.push(g.v(0.12 * Math.cos(t), -0.9 + (1.4 * i) / 40, 0.12 * Math.sin(t)));
    }
    g.poly(sp);
    return g.out();
  },

  feather: () => {
    const g = G();
    const N = 18;
    const sx = [], sy = [], sp = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      sx.push(0.15 * Math.sin(2 * u));
      sy.push(-1 + 2 * u);
      sp.push(g.v(sx[i], sy[i], 0));
    }
    g.poly(sp);
    const L = [], R = [];
    for (let i = 2; i <= N; i += 2) {
      const u = i / N;
      const len = 0.5 * (1 - 0.5 * u);
      const l = g.v(sx[i] - len, sy[i] + 0.15, 0);
      const r = g.v(sx[i] + len, sy[i] + 0.15, 0);
      g.e(sp[i], l);
      g.e(sp[i], r);
      L.push(l);
      R.push(r);
    }
    g.poly(L);
    g.poly(R);
    return g.out();
  },

  chalice: () => {
    const g = G();
    lathe(g, [[0.45, 1], [0.35, 0.75], [0.18, 0.5], [0.08, 0.3], [0.08, -0.5], [0.25, -0.85], [0.45, -0.9]], 14);
    return g.out();
  },

  amulet: () => {
    const g = G();
    const outer = ringXY(g, 32, 0.6, 0, -0.1, 0);
    ringXY(g, 24, 0.45, 0, -0.1, 0);
    const st = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      st.push(g.v(0.3 * Math.cos(a), -0.1 + 0.3 * Math.sin(a), 0));
    }
    for (let k = 0; k < 5; k++) g.e(st[k], st[(k + 2) % 5]);
    const ch = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      ch.push(g.v(-0.9 + 1.8 * t, 0.9 - 0.4 * Math.sin(Math.PI * t), 0));
    }
    g.poly(ch);
    g.e(ch[12], outer[8]);
    return g.out();
  },

  crystal_shard: () => {
    const g = G();
    const bot = ringXZ(g, 6, 0.5, 0, -0.9, 0);
    const mid = ringXZ(g, 6, 0.5, 0, 0.2, 0);
    const tip = g.v(0, 1, 0);
    for (let i = 0; i < 6; i++) {
      g.e(bot[i], mid[i]);
      g.e(mid[i], tip);
    }
    return g.out();
  },
};
