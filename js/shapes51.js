// js/shapes51.js — пакет 51: многогранники и каркасные тела.
import { G, box, tube } from './shape-kit.js';

const TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;
const IPHI = 1 / PHI;

function prism(g, n, r, h) {
  const bot = [], top = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    bot.push(g.v(r * Math.cos(a), -h, r * Math.sin(a)));
    top.push(g.v(r * Math.cos(a), h, r * Math.sin(a)));
  }
  g.poly(bot, true);
  g.poly(top, true);
  tube(g, bot, top);
}

function antiprism(g, n, r, h) {
  const bot = [], top = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    bot.push(g.v(r * Math.cos(a), -h, r * Math.sin(a)));
    const b = a + Math.PI / n;
    top.push(g.v(r * Math.cos(b), h, r * Math.sin(b)));
  }
  g.poly(bot, true);
  g.poly(top, true);
  for (let i = 0; i < n; i++) {
    g.e(bot[i], top[i]);
    g.e(bot[i], top[(i - 1 + n) % n]);
  }
}

function cupola(g, n, rTop, y0, y1) {
  const bot = [], top = [];
  for (let i = 0; i < 2 * n; i++) {
    const a = (i / (2 * n)) * TAU;
    bot.push(g.v(Math.cos(a), y0, Math.sin(a)));
  }
  for (let j = 0; j < n; j++) {
    const a = (j / n) * TAU;
    top.push(g.v(rTop * Math.cos(a), y1, rTop * Math.sin(a)));
  }
  g.poly(bot, true);
  g.poly(top, true);
  for (let j = 0; j < n; j++) {
    g.e(top[j], bot[(2 * j) % (2 * n)]);
    g.e(top[j], bot[(2 * j - 1 + 2 * n) % (2 * n)]);
    g.e(top[j], bot[(2 * j + 1) % (2 * n)]);
  }
}

const DODECA = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  [0, -IPHI, -PHI], [0, -IPHI, PHI], [0, IPHI, -PHI], [0, IPHI, PHI],
  [-IPHI, -PHI, 0], [-IPHI, PHI, 0], [IPHI, -PHI, 0], [IPHI, PHI, 0],
  [-PHI, 0, -IPHI], [-PHI, 0, IPHI], [PHI, 0, -IPHI], [PHI, 0, IPHI],
];
const ICOSA = [
  [0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI],
  [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0],
  [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1],
];

function dodecaEdgeList() {
  const edges = [];
  for (let i = 0; i < DODECA.length; i++) for (let j = i + 1; j < DODECA.length; j++) {
    const dx = DODECA[i][0] - DODECA[j][0], dy = DODECA[i][1] - DODECA[j][1], dz = DODECA[i][2] - DODECA[j][2];
    if (dx * dx + dy * dy + dz * dz <= 2.0 + 1e-6) edges.push([i, j]);
  }
  return edges;
}

export const WIREFRAME_PACK51 = {
  // 1. Десятигранная призма
  decagonal_prism: () => {
    const g = G();
    prism(g, 10, 1, 0.8);
    return g.out();
  },

  // 2. Восьмигранная антипризма
  octagonal_antiprism: () => {
    const g = G();
    antiprism(g, 8, 1, 0.75);
    return g.out();
  },

  // 3. Треугольный купол
  triangular_cupola: () => {
    const g = G();
    cupola(g, 3, 0.62, -0.6, 0.55);
    return g.out();
  },

  // 4. Шестигранный купол
  hexagonal_cupola: () => {
    const g = G();
    cupola(g, 6, 0.62, -0.6, 0.55);
    return g.out();
  },

  // 5. Винтовая призма: стопка повёрнутых квадратов
  helical_prism: () => {
    const g = G();
    const levels = 10, hw = 0.72;
    let prev = null;
    for (let k = 0; k < levels; k++) {
      const y = -0.9 + (1.8 * k) / (levels - 1);
      const a = k * 0.3;
      const ids = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].map(([x, z]) =>
        g.v(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)));
      g.poly(ids, true);
      if (prev) tube(g, prev, ids);
      prev = ids;
    }
    return g.out();
  },

  // 6. Полый додекаэдр: внешний и внутренний каркас
  hollow_dodecahedron: () => {
    const g = G();
    const outer = DODECA.map((p) => g.v(...p));
    const inner = DODECA.map((p) => g.v(p[0] * 0.45, p[1] * 0.45, p[2] * 0.45));
    for (const [a, b] of dodecaEdgeList()) {
      g.e(outer[a], outer[b]);
      g.e(inner[a], inner[b]);
    }
    for (let i = 0; i < outer.length; i++) g.e(outer[i], inner[i]);
    return g.out();
  },

  // 7. Геодезический октаэдр: каждая грань разбита на 4
  octahedron_geodesic: () => {
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const V = [], vmap = new Map();
    const vid = (p) => {
      const k = p.map((x) => x.toFixed(4)).join(',');
      if (vmap.has(k)) return vmap.get(k);
      const i = V.length;
      V.push(p);
      vmap.set(k, i);
      return i;
    };
    const mid = (a, b) => {
      const p = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      const l = Math.hypot(...p);
      return p.map((x) => x / l);
    };
    const E = [], eset = new Set();
    const addE = (i, j) => {
      if (i === j) return;
      const k = i < j ? `${i}:${j}` : `${j}:${i}`;
      if (!eset.has(k)) { eset.add(k); E.push([i, j]); }
    };
    const faces = [[0, 2, 4], [1, 2, 4], [1, 3, 4], [0, 3, 4], [0, 2, 5], [1, 2, 5], [1, 3, 5], [0, 3, 5]];
    for (const [a, b, c] of faces) {
      const A = dirs[a], B = dirs[b], C = dirs[c];
      const ia = vid(A), ib = vid(B), ic = vid(C);
      const iab = vid(mid(A, B)), ibc = vid(mid(B, C)), ica = vid(mid(C, A));
      for (const [x, y, z] of [[ia, iab, ica], [ib, ibc, iab], [ic, ica, ibc], [iab, ibc, ica]]) {
        addE(x, y); addE(y, z); addE(z, x);
      }
    }
    return { verts: V, edges: E };
  },

  // 8. Кольцо из кубов
  prism_ring: () => {
    const g = G();
    const n = 8, R = 1.0, s = 0.17;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU;
      const cx = Math.cos(a) * R, cz = Math.sin(a) * R;
      box(g, cx - s, cx + s, -s, s, cz - s, cz + s);
      const a2 = ((k + 1) / n) * TAU;
      g.e(g.v(cx, 0, cz), g.v(Math.cos(a2) * R, 0, Math.sin(a2) * R));
    }
    return g.out();
  },

  // 9. Пятигранная гиробиокупола
  pentagonal_gyrobicupola: () => {
    const g = G();
    const n = 5, rTop = 0.62, yTop = 0.65;
    const mid = [], top = [], bot = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = (i / (2 * n)) * TAU;
      mid.push(g.v(Math.cos(a), 0, Math.sin(a)));
    }
    g.poly(mid, true);
    for (let j = 0; j < n; j++) {
      const at = (j / n) * TAU;
      top.push(g.v(rTop * Math.cos(at), yTop, rTop * Math.sin(at)));
      const ab = ((2 * j + 1) / (2 * n)) * TAU;
      bot.push(g.v(rTop * Math.cos(ab), -yTop, rTop * Math.sin(ab)));
    }
    g.poly(top, true);
    g.poly(bot, true);
    for (let j = 0; j < n; j++) {
      g.e(top[j], mid[(2 * j) % (2 * n)]);
      g.e(top[j], mid[(2 * j - 1 + 2 * n) % (2 * n)]);
      g.e(top[j], mid[(2 * j + 1) % (2 * n)]);
      g.e(bot[j], mid[(2 * j + 1) % (2 * n)]);
      g.e(bot[j], mid[(2 * j + 2) % (2 * n)]);
      g.e(bot[j], mid[(2 * j) % (2 * n)]);
    }
    return g.out();
  },

  // 10. Додекаэдр внутри икосаэдра
  dodeca_in_icosa: () => {
    const g = G();
    const outerPts = ICOSA;
    const outer = outerPts.map((p) => g.v(...p));
    for (let i = 0; i < outerPts.length; i++) for (let j = i + 1; j < outerPts.length; j++) {
      const dx = outerPts[i][0] - outerPts[j][0], dy = outerPts[i][1] - outerPts[j][1], dz = outerPts[i][2] - outerPts[j][2];
      if (dx * dx + dy * dy + dz * dz <= 4.5) g.e(outer[i], outer[j]);
    }
    const s = 0.38;
    const innerPts = DODECA.map((p) => [p[0] * s, p[1] * s, p[2] * s]);
    const inner = innerPts.map((p) => g.v(...p));
    for (const [a, b] of dodecaEdgeList()) g.e(inner[a], inner[b]);
    for (let i = 0; i < innerPts.length; i++) {
      let best = -1, bd = Infinity;
      for (let j = 0; j < outerPts.length; j++) {
        const d = (innerPts[i][0] - outerPts[j][0]) ** 2 + (innerPts[i][1] - outerPts[j][1]) ** 2 + (innerPts[i][2] - outerPts[j][2]) ** 2;
        if (d < bd) { bd = d; best = j; }
      }
      g.e(inner[i], outer[best]);
    }
    return g.out();
  },
};
