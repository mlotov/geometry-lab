// js/shapes3.js
// Пакет 3: 10 каркасных фигур. Формат: { verts: [[x,y,z], ...], edges: [a,b, a,b, ...] }

const TAU = Math.PI * 2;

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
function ring(r, n, y = 0) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const t = TAU * k / n;
    pts.push([r * Math.cos(t), y, r * Math.sin(t)]);
  }
  return pts;
}

// Сетка nu x nv, fn(s, t) с s, t в [0, 1]
function grid(nu, nv, fn, wu = false, wv = false) {
  const verts = [];
  const su = wu ? nu : nu - 1, sv = wv ? nv : nv - 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) verts.push(fn(i / su, j / sv));
  const id = (i, j) => i * nv + j;
  const edges = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (wu || i + 1 < nu) edges.push(id(i, j), id((i + 1) % nu, j));
    if (wv || j + 1 < nv) edges.push(id(i, j), id(i, (j + 1) % nv));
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
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = i * m + j;
    if (j + 1 < m) edges.push(a, a + 1);
    edges.push(a, ((i + 1) % n) * m + j);
  }
  return { verts, edges };
}

function d2xy(n, d) {
  let x = 0, y = 0, t = d;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & Math.floor(t / 2);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) { x = s - 1 - x; y = s - 1 - y; }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t = Math.floor(t / 4);
  }
  return [x, y];
}

// ---------- Фигуры ----------

// Звёздчатый тетраэдр: два тетраэдра, вписанных в куб
function stella_octangula() {
  const A = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const B = A.map(([x, y, z]) => [-x, -y, -z]);
  const edges = [];
  for (const base of [0, 4])
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) edges.push(base + i, base + j);
  return { verts: [...A, ...B], edges };
}

// Ромбический додекаэдр: 8 вершин куба + 6 вершин на осях, 24 ребра
function rhombic_dodecahedron() {
  const verts = [];
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) verts.push([x, y, z]);
  const apex = [[2, 0, 0], [-2, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 2], [0, 0, -2]];
  for (const p of apex) verts.push(p);
  const edges = [], want = Math.sqrt(3);
  for (let a = 0; a < 6; a++) for (let c = 0; c < 8; c++) {
    const p = apex[a], q = verts[c];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    if (Math.abs(d - want) < 1e-6) edges.push(8 + a, c);
  }
  return { verts, edges };
}

// Винтовая лестница: 24 ступени, по 30° каждая, два оборота
function spiral_stairs() {
  const parts = [], pole = [];
  const steps = 24;
  for (let k = 0; k < steps; k++) {
    const a0 = TAU * k / 12, a1 = TAU * (k + 1) / 12, y = k * 0.08 - 1;
    const P = (r, a) => [r * Math.cos(a), y, r * Math.sin(a)];
    parts.push(path([P(0.35, a0), P(1, a0), P(1, a1), P(0.35, a1)], true));
    pole.push(P(0.35, a0));
  }
  parts.push(path(pole));
  return merge(parts);
}

// Мельница: 6 изогнутых лопастей и обод
function pinwheel() {
  const parts = [];
  for (let b = 0; b < 6; b++) {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const s = k / 30;
      const a = TAU * b / 6 + 2.4 * s * s;
      pts.push([s * Math.cos(a), 0.08 * Math.sin(TAU * b / 6 + 3 * s), s * Math.sin(a)]);
    }
    parts.push(path(pts));
  }
  parts.push(path(ring(1, 72), true));
  return merge(parts);
}

// Снежинка Коха: 4 итерации, 768 вершин
function koch() {
  let pts = [];
  for (let k = 0; k < 3; k++) {
    const a = TAU * k / 3 - Math.PI / 2;
    pts.push([Math.cos(a), Math.sin(a), 0]);
  }
  const ang = -Math.PI / 3;
  for (let it = 0; it < 4; it++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = (q[0] - p[0]) / 3, dy = (q[1] - p[1]) / 3;
      const b = [p[0] + dx, p[1] + dy, 0];
      const c = [p[0] + 2 * dx, p[1] + 2 * dy, 0];
      const e = [
        b[0] + dx * Math.cos(ang) - dy * Math.sin(ang),
        b[1] + dx * Math.sin(ang) + dy * Math.cos(ang),
        0
      ];
      next.push([p[0], p[1], 0], b, e, c);
    }
    pts = next;
  }
  return path(pts, true);
}

// Кривая Гильберта 16×16 с волной по высоте
function hilbert() {
  const n = 16, pts = [];
  for (let d = 0; d < n * n; d++) {
    const [hx, hy] = d2xy(n, d);
    pts.push([hx / (n - 1) * 2 - 1, 0.2 * Math.sin(d * 0.15), hy / (n - 1) * 2 - 1]);
  }
  return path(pts);
}

// Пятиугольная антипризма
function antiprism() {
  const n = 5, verts = [], edges = [];
  for (let k = 0; k < n; k++) {
    const a = TAU * k / n;
    verts.push([Math.cos(a), 0.5, Math.sin(a)]);
  }
  for (let k = 0; k < n; k++) {
    const a = TAU * (k + 0.5) / n;
    verts.push([Math.cos(a), -0.5, Math.sin(a)]);
  }
  for (let k = 0; k < n; k++) {
    edges.push(k, (k + 1) % n);
    edges.push(n + k, n + (k + 1) % n);
    edges.push(k, n + k);
    edges.push(k, n + ((k - 1 + n) % n));
  }
  return { verts, edges };
}

// Гироскоп: три взаимно перпендикулярных кольца, внутреннее кольцо и ось
function gyroscope() {
  const N = 72, r1 = [], r2 = [], r3 = [];
  for (let k = 0; k < N; k++) {
    const t = TAU * k / N, c = Math.cos(t), s = Math.sin(t);
    r1.push([c, s, 0]);
    r2.push([0, c, s]);
    r3.push([s, 0, c]);
  }
  const inner = ring(0.55, 48).map(([x, y, z]) => [x, z, y]);
  return merge([
    path(r1, true),
    path(r2, true),
    path(r3, true),
    path(inner, true),
    path([[0, -1.15, 0], [0, 1.15, 0]])
  ]);
}

// Пагода: четыре яруса с крышами и шпиль
function pagoda() {
  const prof = [[0.08, -1]];
  let y = -1;
  for (let t = 0; t < 4; t++) {
    const rb = 0.95 - 0.2 * t;
    prof.push([rb, y], [rb, y + 0.22]);
    prof.push([rb * 1.25, y + 0.3]);
    prof.push([rb * 0.7, y + 0.42]);
    y += 0.5;
  }
  prof.push([0.05, y + 0.1], [0, y + 0.25]);
  return lathe(prof, 24);
}

// Гауссов холм с рябью
function gaussian_hill() {
  return grid(40, 40, (s, t) => {
    const x = 2 * s - 1, z = 2 * t - 1;
    const r2 = x * x + z * z;
    const y = 0.9 * Math.exp(-3 * r2) + 0.12 * Math.sin(5 * x) * Math.sin(5 * z);
    return [x, y, z];
  });
}

export const WIREFRAME_PACK3 = {
  stella_octangula, rhombic_dodecahedron, spiral_stairs, pinwheel, koch,
  hilbert, antiprism, gyroscope, pagoda, gaussian_hill
};
