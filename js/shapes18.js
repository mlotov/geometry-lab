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

// окружность в плоскости xy, замкнутая
const ringXY = (g, n, r, cx, cy, z) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
  }
  g.poly(ids, true);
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

const lathe = (g, prof, n = 16, m = 10) =>
  grid(g, n, m, (u, v) => {
    const [r, y] = prof(v);
    return [r * Math.cos(u * TAU), y, r * Math.sin(u * TAU)];
  }, true, false);

const ez = (g, pts, z0, z1) => {
  const a = pts.map(([x, y]) => g.v(x, y, z0));
  const b = pts.map(([x
