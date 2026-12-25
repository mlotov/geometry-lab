// js/shapes5.js
// Пакет 5: 10 каркасных фигур. Формат: { verts: [[x,y,z], ...], edges: [a,b, a,b, ...] }

const TAU = Math.PI * 2;

const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

function path(pts, closed = false) {
  const edges = [];
  for (let i = 0; i + 1 < pts.length; i++) edges.push(i, i + 1);
  if (closed && pts.length > 2) edges.push(pts.length - 1, 0);
  return { verts: pts, edges };
}

function merge(parts) {
  const verts = [], edges = [];
  for (const p of parts) {
    const off = verts.length;
    for (const v of p.verts) verts.push(v);
    for (const e of p.edges) edges.push(e + off);
  }
  return { verts, edges };
}

// Окружность в плоскости XZ на высоте y
function ringY(r, y, n) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const t = TAU * k / n;
    pts.push([r * Math.cos(t), y, r * Math.sin(t)]);
  }
  return pts;
}

// Параллелепипед с центром (cx, cy, cz) и полуосями hx, hy, hz
function box(cx, cy, cz, hx, hy, hz) {
  const verts = [];
  for (let i = 0; i < 8; i++) {
    verts.push([
      cx + (i & 1 ? hx : -hx),
      cy + (i & 2 ? hy : -hy),
      cz + (i & 4 ? hz : -hz),
    ]);
  }
  const edges = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = i ^ j;
      if (d === 1 || d === 2 || d === 4) edges.push(i, j);
    }
  return { verts, edges };
}

// Тело вращения по профилю [[r, y], ...]
function lathe(profile, n) {
  const verts = [], edges = [], m = profile.length;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    for (const [r, y] of profile) verts.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j;
      if (j + 1 < m) edges.push(a, a + 1);
      edges.push(a, ((i + 1) % n) * m + j);
    }
  return { verts, edges };
}

function translate(model, dx, dy, dz) {
  return {
    verts: model.verts.map(([x, y, z]) => [x + dx, y + dy, z + dz]),
    edges: model.edges,
  };
}

function rotY(verts, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return verts.map(([x, y, z]) => [x * c + z * s, y, -x * s + z * c]);
}

function rotZ(verts, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return verts.map(([x, y, z]) => [x * c - y * s, x * s + y * c, z]);
}

// Соединяет все пары точек, которые находятся на минимальном расстоянии.
// Подходит для выпуклых многогранников, где рёбра — кратчайшие пары.
function linkMin(V) {
  let mn = Infinity;
  for (let i = 0; i < V.length; i++)
    for (let j = i + 1; j < V.length; j++) mn = Math.min(mn, d2(V[i], V[j]));
  const edges = [];
  for (let i = 0; i < V.length; i++)
    for (let j = i + 1; j < V.length; j++)
      if (Math.abs(d2(V[i], V[j]) - mn) < 1e-6) edges.push(i, j);
  return { verts: V, edges };
}

// Каждая точка соединяется с K ближайшими соседями
function kNearest(V, K) {
  const seen = new Set(), edges = [];
  for (let i = 0; i < V.length; i++) {
    const ds = [];
    for (let j = 0; j < V.length; j++) if (j !== i) ds.push([d2(V[i], V[j]), j]);
    ds.sort((p, q) => p[0] - q[0]);
    for (let t = 0; t < K; t++) {
      const j = ds[t][1];
      const key = Math.min(i, j) * 10000 + Math.max(i, j);
      if (!seen.has(key)) { seen.add(key); edges.push(i, j); }
    }
  }
  return { verts: V, edges };
}

// ---------- Фигуры ----------

// Глобус: 18 меридианов и 7 параллелей
function globe() {
  const parts = [];
  for (let m = 0; m < 18; m++) {
    const a = TAU * m / 18, pts = [];
    for (let k = 0; k <= 48; k++) {
      const th = Math.PI * k / 48;
      pts.push([Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)]);
    }
    parts.push(path(pts));
  }
  for (let p = 1; p < 8; p++) {
    const th = Math.PI * p / 8;
    parts.push(path(ringY(Math.sin(th), Math.cos(th), 72), true));
  }
  return merge(parts);
}

// Икосидодекаэдр: 30 вершин в серединах рёбер икосаэдра
function icosidodecahedron() {
  const p = (1 + Math.sqrt(5)) / 2;
  const ico = [];
  for (const s of [1, -1]) for (const t of [1, -1]) {
    ico.push([0, s, t * p], [s, t * p, 0], [t * p, 0, s]);
  }
  const seen = new Set(), V = [];
  for (let i = 0; i < ico.length; i++)
    for (let j = i + 1; j < ico.length; j++) {
      if (Math.abs(d2(ico[i], ico[j]) - 4) > 1e-6) continue;
      const m = [0, 1, 2].map(k => (ico[i][k] + ico[j][k]) / 2);
      const key = m.map(x => x.toFixed(4)).join(',');
      if (!seen.has(key)) { seen.add(key); V.push(m); }
    }
  return linkMin(V);
}

// Усечённый тетраэдр: 12 вершин, 18 рёбер
function truncated_tetra() {
  const V = [];
  for (let pos = 0; pos < 3; pos++)
    for (let s = 0; s < 8; s++) {
      const sg = [0, 1, 2].map(k => ((s >> k) & 1 ? -1 : 1));
      if (sg[0] * sg[1] * sg[2] < 0) continue;
      V.push([0, 1, 2].map(k => (k === pos ? 3 : 1) * sg[k]));
    }
  return linkMin(V);
}

// Ромбокубооктаэдр: 24 вершины, 48 рёбер
function rhombicuboctahedron() {
  const a = 1 + Math.SQRT2, V = [];
  for (let pos = 0; pos < 3; pos++)
    for (let s = 0; s < 8; s++) {
      V.push([0, 1, 2].map(k => (k === pos ? a : 1) * ((s >> k) & 1 ? -1 : 1)));
    }
  return linkMin(V);
}

// Точки Фибоначчи на сфере, соединённые с тремя ближайшими соседями
function fibonacci_sphere() {
  const N = 110, g = Math.PI * (3 - Math.sqrt(5)), V = [];
  for (let k = 0; k < N; k++) {
    const y = 1 - 2 * (k + 0.5) / N;
    const r = Math.sqrt(1 - y * y), a = g * k;
    V.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  return kNearest(V, 3);
}

// Лента в форме лемнискаты Бернулли с закруткой по высоте
function lemniscate_ribbon() {
  const A = [], B = [], parts = [];
  const N = 220;
  for (let k = 0; k < N; k++) {
    const t = TAU * k / N, den = 1 + Math.sin(t) ** 2;
    const x = 1.25 * Math.cos(t) / den;
    const y = 1.25 * Math.sin(t) * Math.cos(t) / den;
    const z = 0.35 * Math.cos(2 * t);
    A.push([x, y, z + 0.1]);
    B.push([x, y, z - 0.1]);
  }
  parts.push(path(A, true), path(B, true));
  for (let k = 0; k < N; k += 12) parts.push(path([A[k], B[k]]));
  return merge(parts);
}

// Замок: стены с зубцами, четыре башни с крышами, донжон и флаг
function castle() {
  const W = 0.9, wy = -0.6, H = 0.4, parts = [];
  parts.push(
    box(0, wy, W, W, H, 0.04),
    box(0, wy, -W, W, H, 0.04),
    box(W, wy, 0, 0.04, H, W),
    box(-W, wy, 0, 0.04, H, W),
  );
  for (let k = 0; k < 10; k += 2) {
    const t = -W + 2 * W * (k + 0.5) / 10;
    for (const s of [1, -1]) {
      parts.push(box(t, -0.12, s * W, 0.05, 0.08, 0.05));
      parts.push(box(s * W, -0.12, t, 0.05, 0.08, 0.05));
    }
  }
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const tx = sx * W, tz = sz * W;
      parts.push(box(tx, -0.1, tz, 0.12, 0.9, 0.12));
      parts.push(translate(lathe([[0.2, 0.8], [0.0, 1.25]], 8), tx, 0, tz));
    }
  parts.push(box(0, -0.5, 0, 0.3, 0.5, 0.3));
  parts.push(translate(lathe([[0.36, 0], [0.0, 0.55]], 12), 0, 0, 0));
  parts.push(path([[0, 0.55, 0], [0, 1.1, 0]]));
  parts.push(path([[0, 1.1, 0], [0.35, 1.0, 0], [0, 0.9, 0]], true));
  parts.push(path(ringY(1.25, -1, 48), true));
  return merge(parts);
}

// Бочка: профиль с выпуклостью, меридианы-клёпки и три обруча
function barrel() {
  const prof = [];
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    prof.push([0.5 + 0.3 * Math.sin(Math.PI * t), -1 + 2 * t]);
  }
  const parts = [lathe(prof, 20)];
  for (const t of [0.14, 0.5, 0.86]) {
    parts.push(path(ringY(0.5 + 0.3 * Math.sin(Math.PI * t) + 0.03, -1 + 2 * t, 48), true));
  }
  return merge(parts);
}

// Кристаллическая друза: центральная призма и шесть наклонных вокруг
function prism(L, r, tilt, yaw) {
  const V = [];
  for (const y of [0, L])
    for (let k = 0; k < 6; k++) {
      const a = Math.PI * k / 3;
      V.push([r * Math.cos(a), y, r * Math.sin(a)]);
    }
  const E = [];
  for (let k = 0; k < 6; k++) E.push(k, (k + 1) % 6, 6 + k, 6 + (k + 1) % 6, k, 6 + k);
  return { verts: rotY(rotZ(V, tilt), yaw), edges: E };
}

function crystal_cluster() {
  const parts = [translate(prism(1.5, 0.2, 0, 0), 0, -0.9, 0)];
  const dirs = [[0.6, 0.0], [0.7, 1.05], [0.55, 2.1], [0.7, 3.15], [0.6, 4.2], [0.7, 5.25]];
  for (const [tilt, yaw] of dirs) parts.push(translate(prism(0.9, 0.16, tilt, yaw), 0, -0.9, 0));
  return merge(parts);
}

// Песочные часы: стеклянная колба по профилю, три стойки и песок внизу
function hourglass() {
  const P = [[0.8, 1.0]];
  for (let i = 0; i <= 30; i++) {
    const y = 1 - 2 * i / 30;
    P.push([0.12 + 0.55 * Math.pow(Math.abs(y), 1.5), y]);
  }
  P.push([0.8, -1.0]);
  const parts = [lathe(P, 28)];
  for (let p = 0; p < 3; p++) {
    const a = TAU * p / 3;
    parts.push(path([[0.8 * Math.cos(a), 1, 0.8 * Math.sin(a)], [0.8 * Math.cos(a), -1, 0.8 * Math.sin(a)]]));
  }
  parts.push(lathe([[0, -0.5], [0.25, -0.62], [0.5, -0.9], [0.52, -0.96], [0, -0.96]], 16));
  return merge(parts);
}

export const WIREFRAME_PACK5 = {
  globe, icosidodecahedron, truncated_tetra, rhombicuboctahedron,
  fibonacci_sphere, lemniscate_ribbon, castle, barrel, crystal_cluster, hourglass
};
