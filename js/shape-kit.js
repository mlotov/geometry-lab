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
