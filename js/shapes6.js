// shapes6.js — пак 6: 12 каркасных фигур. Только геометрия.
const TAU = Math.PI * 2;

function mk() {
  const verts = [], edges = [];
  return {
    v(p) { verts.push(p); return verts.length - 1; },
    e(a, b) { edges.push([a, b]); },
    poly(pts, closed) {
      const idx = pts.map(p => this.v(p));
      for (let i = 0; i + 1 < idx.length; i++) this.e(idx[i], idx[i + 1]);
      if (closed && idx.length > 2) this.e(idx[idx.length - 1], idx[0]);
      return idx;
    },
    out() { return { verts, edges }; },
  };
}

function lathe(g, profile, n, step) {
  const rows = profile.map(([r, y]) => {
    const row = [];
    for (let j = 0; j < n; j++) {
      const a = j / n * TAU;
      row.push(g.v([r * Math.cos(a), y, r * Math.sin(a)]));
    }
    return row;
  });
  rows.forEach(row => row.forEach((a, j) => g.e(a, row[(j + 1) % n])));
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j < n; j += step) g.e(rows[i][j], rows[i + 1][j]);
  return rows;
}

function box(g, cx, cy, cz, hx, hy, hz) {
  const c = [];
  for (let k = 0; k < 8; k++) {
    c.push(g.v([cx + (k & 4 ? hx : -hx), cy + (k & 2 ? hy : -hy), cz + (k & 1 ? hz : -hz)]));
  }
  for (let k = 0; k < 8; k++) for (const b of [1, 2, 4]) if (!(k & b)) g.e(c[k], c[k | b]);
  return c;
}

function lighthouse() {
  const g = mk();
  lathe(g, [[0.5, -1], [0.36, -0.2], [0.3, 0.55]], 12, 3);
  lathe(g, [[0.4, 0.55], [0.4, 0.62]], 12, 3);
  lathe(g, [[0.24, 0.62], [0.24, 0.86]], 10, 5);
  lathe(g, [[0.3, 0.86], [0.04, 1.12]], 10, 5);
  g.poly([[0.24, 0.74, 0], [1.5, 0.9, 0]], false);
  g.poly([[-0.24, 0.74, 0], [-1.5, 0.9, 0]], false);
  g.poly([[0, 0.74, 0.24], [0, 0.9, 1.5]], false);
  g.poly([[0, 0.74, -0.24], [0, 0.9, -1.5]], false);
  return g.out();
}

function windmill() {
  const g = mk();
  lathe(g, [[0.5, -1], [0.14, 0.4]], 8, 2);
  lathe(g, [[0.2, 0.4], [0.2, 0.5]], 8, 2);
  lathe(g, [[0.22, 0.5], [0, 0.72]], 8, 2);
  const hub = [0, 0.42, 0.24];
  box(g, hub[0], hub[1], hub[2], 0.07, 0.07, 0.05);
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4, dx = Math.cos(a), dy = Math.sin(a);
    const P = (s, w) => [hub[0] + dx * s - dy * w, hub[1] + dy * s + dx * w, hub[2]];
    g.poly([P(0.1, -0.05), P(0.95, -0.16), P(0.95, 0.16), P(0.1, 0.05)], true);
    g.poly([P(0.1, 0), P(0.95, 0)], false);
  }
  return g.out();
}

function jellyfish() {
  const g = mk();
  const bell = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6 * Math.PI / 2;
    bell.push([Math.max(0.05, 0.85 * Math.cos(t)), 0.3 + 0.7 * Math.sin(t)]);
  }
  lathe(g, bell, 14, 2);
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * TAU, pts = [];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8, r = 0.8 - 0.04 * t, w = 0.06 * Math.sin(t * 9 + k);
      pts.push([(r + w) * Math.cos(a), 0.3 - 1.7 * t, (r + w) * Math.sin(a)]);
    }
    g.poly(pts, false);
  }
  return g.out();
}

function fern() {
  const g = mk();
  for (let f = 0; f < 3; f++) {
    const rot = f * TAU / 3 + 0.35 * f, c = Math.cos(rot), s = Math.sin(rot);
    const T = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
    const stem = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      stem.push([0.15 * Math.sin(t * Math.PI), -0.95 + 1.9 * t, 0]);
    }
    const si = g.poly(stem.map(T), false);
    for (let i = 2; i <= 22; i += 2) {
      const Q = stem[i], L = 0.5 * Math.sin(Math.PI * i / 24) + 0.08;
      for (const side of [-1, 1]) {
        const tip = [Q[0] + side * L * 0.9, Q[1] + L * 0.6, 0.05 * side];
        g.e(si[i], g.v(T(tip)));
      }
    }
  }
  return g.out();
}

function paraboloid() {
  const g = mk();
  const prof = [];
  for (let i = 1; i <= 6; i++) { const r = i / 6; prof.push([r, 1.2 * r * r - 0.6]); }
  const rows = lathe(g, prof, 24, 3);
  const apex = g.v([0, -0.6, 0]);
  for (let j = 0; j < 24; j += 3) g.e(apex, rows[0][j]);
  return g.out();
}

function nephroid() {
  const g = mk();
  const N = 90, a = 0.25;
  const curve = (z, s) => {
    const out = [];
    for (let i = 0; i < N; i++) {
      const t = i / N * TAU;
      out.push([s * a * (3 * Math.cos(t) - Math.cos(3 * t)), s * a * (3 * Math.sin(t) - Math.sin(3 * t)), z]);
    }
    return out;
  };
  const A = g.poly(curve(-0.35, 1), true);
  const B = g.poly(curve(0.35, 1), true);
  g.poly(curve(0, 0.6), true);
  for (let i = 0; i < N; i += 6) g.e(A[i], B[i]);
  return g.out();
}

function crescent() {
  const g = mk();
  const arc = (cx, r, a0, a1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + r * Math.cos(a), r * Math.sin(a)]);
    }
    return o;
  };
  const outline = [...arc(0, 1, 1.117, 5.166, 40), ...arc(0.45, 0.9, 4.695, 1.588, 30)];
  const F = outline.map(([x, y]) => [x, y, 0.15]);
  const B = outline.map(([x, y]) => [x, y, -0.15]);
  const fi = g.poly(F, true), bi = g.poly(B, true);
  for (let i = 0; i < fi.length; i += 5) g.e(fi[i], bi[i]);
  return g.out();
}

function city() {
  const g = mk();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const h = 0.25 + 0.5 * (((i * 7 + j * 5 + i * j) % 5) / 4);
    box(g, -0.7 + i * 0.47, -1 + h, -0.7 + j * 0.47, 0.17, h, 0.17);
  }
  g.poly([[-0.95, -1, -0.95], [0.95, -1, -0.95], [0.95, -1, 0.95], [-0.95, -1, 0.95]], true);
  return g.out();
}

function cross3d() {
  const g = mk();
  box(g, 0, 0, 0, 1, 0.14, 0.14);
  box(g, 0, 0, 0, 0.14, 1, 0.14);
  box(g, 0, 0, 0, 0.14, 0.14, 1);
  for (const s of [-1, 1]) {
    box(g, s * 0.9, 0, 0, 0.13, 0.13, 0.13);
    box(g, 0, s * 0.9, 0, 0.13, 0.13, 0.13);
    box(g, 0, 0, s * 0.9, 0.13, 0.13, 0.13);
  }
  return g.out();
}

function sunflower() {
  const g = mk();
  const N = 180, ga = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let k = 0; k < N; k++) {
    const r = Math.sqrt((k + 0.5) / N), a = k * ga;
    pts.push([r * Math.cos(a), 0.45 * (1 - r * r) - 0.2, r * Math.sin(a)]);
  }
  const idx = g.poly(pts, false);
  for (let k = 0; k + 13 < N; k++) g.e(idx[k], idx[k + 13]);
  for (let k = 0; k + 21 < N; k++) g.e(idx[k], idx[k + 21]);
  g.e(idx[0], g.v([0, -1, 0]));
  return g.out();
}

function cinquefoil() {
  const g = mk();
  const N = 240, p = 2, q = 5, R = 0.8, r = 0.35;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const t = i / N * TAU, rr = R + r * Math.cos(q * t);
    pts.push([rr * Math.cos(p * t), rr * Math.sin(p * t), r * Math.sin(q * t)]);
  }
  g.poly(pts, true);
  return g.out();
}

function deltoid() {
  const g = mk();
  const N = 60, L = 7, rings = [];
  for (let l = 0; l < L; l++) {
    const y = -0.9 + l * 1.8 / (L - 1), rot = l * 0.12;
    const s = 0.36 * (1 - 0.25 * Math.abs(y));
    const pts = [];
    for (let i = 0; i < N; i++) {
      const t = i / N * TAU;
      const x = s * (2 * Math.cos(t) + Math.cos(2 * t));
      const z = s * (2 * Math.sin(t) - Math.sin(2 * t));
      pts.push([x * Math.cos(rot) - z * Math.sin(rot), y, x * Math.sin(rot) + z * Math.cos(rot)]);
    }
    rings.push(g.poly(pts, true));
  }
  for (let l = 0; l + 1 < L; l++) for (let i = 0; i < N; i += 6) g.e(rings[l][i], rings[l + 1][i]);
  return g.out();
}

export const WIREFRAME_PACK6 = {
  lighthouse, windmill, jellyfish, fern, paraboloid, nephroid,
  crescent, city, cross3d, sunflower, cinquefoil, deltoid,
};
