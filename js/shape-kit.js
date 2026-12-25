// js/shape-kit.js — помощники для описания фигур.
// Это не пакет фигур: загрузчик его не читает (в EXTRA_FILES его нет).

// Построитель: вершины, рёбра, окружности, дуги, кривые, тела вращения, ломаные.
export function G() {
  const verts = [];
  const edges = [];
  const v = (x, y, z) => { verts.push([x, y, z]); return verts.length - 1; };
  const e = (a, b) => { edges.push([a, b]); };
  const poly = (ids, closed = false) => {
    for (let i = 0; i + 1 < ids.length; i++) e(ids[i], ids[i + 1]);
    if (closed && ids.length > 2) e(ids[ids.length - 1], ids[0]);
    return ids;
  };
  // окружность в горизонтальной плоскости (xz) на высоте y
  const circle = (r, y, n, cx = 0, cz = 0) => {
    const ids = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ids.push(v(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r));
    }
    return poly(ids, true);
  };
  // дуга в плоскости xy на глубине z
  const arc = (cx, cy, z, r, a0, a1, n, closed = false) => {
    const ids = [];
    const den = closed ? n : n - 1;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i / den);
      ids.push(v(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
    }
    return poly(ids, closed);
  };
  // кривая fn(t) для t от t0 до t1; closed — замкнуть (t1 = период)
  const curve = (fn, t0, t1, n, closed = false) => {
    const ids = [];
    const den = closed ? n : n - 1;
    for (let i = 0; i < n; i++) ids.push(v(...fn(t0 + (t1 - t0) * (i / den))));
    return poly(ids, closed);
  };
  // тело вращения: prof = [[радиус, высота], ...] снизу вверх
  const lathe = (prof, n) => {
    const rings = prof.map(([r, y]) => circle(r, y, n));
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let i = 0; i < n; i++) e(rings[k][i], rings[k + 1][i]);
    }
    return rings;
  };
  // ломаная в плоскости xy на глубине z
  const line = (pts, z = 0) => poly(pts.map(([x, y]) => v(x, y, z)));
  return { v, e, poly, circle, arc, curve, lathe, line, out: () => ({ verts, edges }) };
}

// Сетка: fn(s, t), s и t в [0, 1]. wu / wv — замыкание по осям.
export function grid(nu, nv, fn, wu = false, wv = false) {
  const su = wu ? nu : nu - 1, sv = wv ? nv : nv - 1;
  const verts = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) verts.push(fn(i / su, j / sv));
  const id = (i, j) => i * nv + j;
  const edges = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (i + 1 < nu || wu) edges.push([id(i, j), id((i + 1) % nu, j)]);
    if (j + 1 < nv || wv) edges.push([id(i, j), id(i, (j + 1) % nv)]);
  }
  return { verts, edges };
}

// Рёбра между парами вершин на расстоянии не больше maxD.
export function nearEdges(V, maxD) {
  const edges = [], lim = maxD * maxD + 1e-6;
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const dx = V[i][0] - V[j][0], dy = V[i][1] - V[j][1], dz = V[i][2] - V[j][2];
    if (dx * dx + dy * dy + dz * dz <= lim) edges.push([i, j]);
  }
  return { verts: V, edges };
}

// Параллелепипед в конструкторе g.
export function box(g, x0, x1, y0, y1, z0, z1) {
  const c = [
    g.v(x0, y0, z0), g.v(x1, y0, z0), g.v(x1, y0, z1), g.v(x0, y0, z1),
    g.v(x0, y1, z0), g.v(x1, y1, z0), g.v(x1, y1, z1), g.v(x0, y1, z1),
  ];
  g.poly([c[0], c[1], c[2], c[3]], true);
  g.poly([c[4], c[5], c[6], c[7]], true);
  for (let i = 0; i < 4; i++) g.e(c[i], c[i + 4]);
}

// Соединить два кольца одинаковой длины (труба).
export function tube(g, A, B) {
  const n = Math.min(A.length, B.length);
  for (let i = 0; i < n; i++) g.e(A[i], B[i]);
}

// Кольцо в горизонтальной плоскости (xz) на высоте y.
export function ringXZ(g, n, rx, y, rz = rx, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ids.push(g.v(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
  }
  g.poly(ids, true);
  return ids;
}

// Кольцо в плоскости xy на глубине z.
export function ringXY(g, n, r, cx = 0, cy = 0, z = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ids.push(g.v(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
  }
  g.poly(ids, true);
  return ids;
}

// Кольцо в плоскости yz при x.
export function ringYZ(g, n, r, x = 0, cy = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ids.push(g.v(x, cy + Math.cos(a) * r, cz + Math.sin(a) * r));
  }
  g.poly(ids, true);
  return ids;
}

// Рёбра только между ближайшими соседями (минимальная длина ребра).
export function linkMin(pts) {
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  let min = Infinity;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) min = Math.min(min, d2(pts[i], pts[j]));
  }
  const edges = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (Math.abs(d2(pts[i], pts[j]) - min) < 1e-6) edges.push([i, j]);
    }
  }
  return { verts: pts, edges };
}
