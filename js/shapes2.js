// js/shapes2.js
// 12 дополнительных каркасных фигур.
// Формат: { verts: [[x,y,z], ...], edges: [a,b, a,b, ...] }

const TAU = Math.PI * 2;

// Параметрическая сетка nu x nv. fn(u,v) -> [x,y,z], u и v в [0,1)
function mkGrid(nu, nv, fn, wrapU = true, wrapV = true) {
  const verts = [];
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) verts.push(fn(i / nu, j / nv));
  const edges = [];
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * nv + j;
      if (wrapV || j + 1 < nv) edges.push(a, i * nv + (j + 1) % nv);
      if (wrapU || i + 1 < nu) edges.push(a, ((i + 1) % nu) * nv + j);
    }
  return { verts, edges };
}

// Ломаная по списку точек
function mkPath(pts, closed = false) {
  const edges = [];
  for (let i = 0; i + 1 < pts.length; i++) edges.push(i, i + 1);
  if (closed && pts.length > 2) edges.push(pts.length - 1, 0);
  return { verts: pts, edges };
}

// Тело вращения. profile = [[r, y], ...]
function mkRevolve(profile, seg) {
  const m = profile.length, verts = [], edges = [];
  for (let i = 0; i < seg; i++) {
    const a = TAU * i / seg, c = Math.cos(a), s = Math.sin(a);
    for (const [r, y] of profile) verts.push([r * c, y, r * s]);
  }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j;
      if (j + 1 < m) edges.push(a, a + 1);
      edges.push(a, ((i + 1) % seg) * m + j);
    }
  return { verts, edges };
}

// Объединение моделей
function merge(parts) {
  const verts = [], edges = [];
  for (const p of parts) {
    const off = verts.length;
    for (const v of p.verts) verts.push(v);
    for (const e of p.edges) edges.push(e + off);
  }
  return { verts, edges };
}

// Окружность в плоскости XY
function circlePts(cx, cy, cz, r, n) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const t = TAU * k / n;
    pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t), cz]);
  }
  return pts;
}

// ---------- Фигуры ----------

function mandala() {
  const parts = [];
  parts.push(mkPath(circlePts(0, 0, 0, 1.0, 120), true));
  parts.push(mkPath(circlePts(0, 0, 0, 0.55, 90), true));
  for (let c = 0; c < 8; c++) {
    const a = TAU * c / 8;
    parts.push(mkPath(circlePts(0.5 * Math.cos(a), 0.5 * Math.sin(a), 0, 0.5, 60), true));
  }
  for (let c = 0; c < 12; c++) {
    const a = TAU * c / 12;
    parts.push(mkPath([
      [0.2 * Math.cos(a), 0.2 * Math.sin(a), 0],
      [Math.cos(a), Math.sin(a), 0]
    ]));
  }
  return merge(parts);
}

function lotus() {
  const parts = [];
  const N = 8;
  for (let p = 0; p < N; p++) {
    const phi = TAU * p / N;
    const cs = Math.cos(phi), sn = Math.sin(phi);
    parts.push(mkGrid(14, 8, (u, v) => {
      const s = v * 2 - 1;
      const wl = 0.4 * Math.pow(Math.sin(Math.PI * u), 0.7) * s;
      const a = 0.2 + 1.0 * u;
      const h = 1.1 * u * u;
      return [a * cs - wl * sn, h - 0.5, a * sn + wl * cs];
    }, false, false));
  }
  parts.push(mkGrid(8, 6, (u, v) => {
    const th = TAU * u, ph = Math.PI * v;
    const r = 0.18;
    return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) + 0.1, r * Math.sin(ph) * Math.sin(th)];
  }, true, false));
  return merge(parts);
}

function nautilus() {
  return mkGrid(120, 10, (u, v) => {
    const th = u * TAU * 3.2;
    const R = 0.09 * Math.exp(0.13 * th);
    const cx = R * Math.cos(th), cz = R * Math.sin(th);
    const tr = 0.42 * R;
    const ph = v * TAU;
    const off = tr * Math.cos(ph);
    const up = tr * Math.sin(ph);
    return [cx + Math.cos(th) * off, 0.05 * th + up, cz + Math.sin(th) * off];
  }, false, true);
}

function urchin() {
  const body = mkGrid(28, 16, (u, v) => {
    const th = TAU * u, ph = Math.PI * v;
    const r = 0.8 + 0.04 * Math.sin(9 * th) * Math.sin(7 * ph);
    return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)];
  }, true, false);
  const N = 90, golden = Math.PI * (3 - Math.sqrt(5));
  const verts = [], edges = [];
  for (let k = 0; k < N; k++) {
    const y = 1 - 2 * (k + 0.5) / N;
    const r = Math.sqrt(1 - y * y);
    const a = golden * k;
    const dx = r * Math.cos(a), dz = r * Math.sin(a);
    verts.push([0.78 * dx, 0.78 * y, 0.78 * dz], [1.35 * dx, 1.35 * y, 1.35 * dz]);
    edges.push(2 * k, 2 * k + 1);
  }
  return merge([body, { verts, edges }]);
}

function mushroom() {
  return mkRevolve([
    [0.0, -1.0], [0.22, -1.0], [0.26, -0.6], [0.2, -0.2], [0.18, 0.0],
    [0.45, 0.05], [0.85, 0.2], [1.0, 0.35], [0.92, 0.48], [0.6, 0.58], [0.0, 0.62]
  ], 28);
}

function crown() {
  return mkGrid(96, 8, (u, v) => {
    const th = TAU * u;
    const teeth = Math.abs(Math.sin(4 * th));
    const H = 0.6 + 0.9 * teeth;
    const y = -1 + H * v * 1.125;
    const r = 0.8 + 0.05 * Math.sin(th * 8);
    return [r * Math.cos(th), y, r * Math.sin(th)];
  }, true, false);
}

function wineglass() {
  return mkRevolve([
    [0.55, -1.0], [0.55, -0.94], [0.2, -0.9], [0.08, -0.86], [0.08, -0.15],
    [0.12, -0.05], [0.3, 0.05], [0.45, 0.35], [0.52, 0.7], [0.5, 0.95],
    [0.46, 1.0], [0.42, 0.98], [0.44, 0.75], [0.38, 0.4], [0.22, 0.15], [0.0, 0.12]
  ], 32);
}

function bell() {
  return mkRevolve([
    [0.07, 1.05], [0.1, 1.0], [0.16, 0.93], [0.22, 0.9],
    [0.42, 0.78], [0.6, 0.45], [0.72, 0.05], [0.82, -0.4], [0.92, -0.78], [1.0, -0.9],
    [0.9, -0.85], [0.7, -0.6], [0.6, -0.2], [0.45, 0.3], [0.3, 0.75], [0.12, 0.85], [0.0, 0.88]
  ], 32);
}

function butterfly() {
  const pts = [], N = 700;
  for (let k = 0; k < N; k++) {
    const t = 12 * Math.PI * k / N;
    const e = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5);
    pts.push([0.35 * Math.sin(t) * e, 0.35 * Math.cos(t) * e, 0.25 * Math.sin(3 * t) * Math.cos(t / 2)]);
  }
  return mkPath(pts, true);
}

function flowerlife() {
  const r = 0.25;
  const centers = [[0, 0]];
  for (let k = 0; k < 6; k++) {
    const a = TAU * k / 6;
    centers.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  for (let k = 0; k < 6; k++) {
    const a = TAU * k / 6;
    centers.push([2 * r * Math.cos(a), 2 * r * Math.sin(a)]);
  }
  for (let k = 0; k < 6; k++) {
    const a = TAU * k / 6 + Math.PI / 6;
    centers.push([Math.sqrt(3) * r * Math.cos(a), Math.sqrt(3) * r * Math.sin(a)]);
  }
  return merge(centers.map(([x, y]) => mkPath(circlePts(x, y, 0, r, 40), true)));
}

function sierpinski() {
  const C = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const verts = [], edges = [];
  function tet(c, s, depth) {
    if (depth === 0) {
      const base = verts.length;
      for (const v of C) verts.push([c[0] + s * v[0], c[1] + s * v[1], c[2] + s * v[2]]);
      for (let a = 0; a < 4; a++)
        for (let b = a + 1; b < 4; b++) edges.push(base + a, base + b);
      return;
    }
    for (const v of C)
      tet([c[0] + s * v[0] * 0.5, c[1] + s * v[1] * 0.5, c[2] + s * v[2] * 0.5], s * 0.5, depth - 1);
  }
  tet([0, 0, 0], 1, 3);
  return { verts, edges };
}

function ripple() {
  return mkGrid(48, 48, (u, v) => {
    const x = 2 * u - 1, z = 2 * v - 1;
    const r = Math.sqrt(x * x + z * z);
    return [x, 0.25 * Math.cos(10 * r) * Math.exp(-2 * r * r), z];
  }, false, false);
}

export const WIREFRAME_EXTRA = {
  mandala, lotus, nautilus, urchin, mushroom, crown,
  wineglass, bell, butterfly, flowerlife, sierpinski, ripple
};
