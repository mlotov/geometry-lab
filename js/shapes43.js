// js/shapes43.js — пакет 43: многогранники и проекции.
import { G, tube, nearEdges } from './shape-kit.js';

const TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;
const IPHI = 1 / PHI;

// Антипризма с n-угольным основанием.
function antiprism(g, n, r, h, rot = 0) {
  const bot = [], top = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rot;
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

// Купол: нижнее кольцо 2n, верхнее n (вершина j над нижней 2j).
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

export const WIREFRAME_PACK43 = {
  // 1. Семигранная антипризма
  heptagonal_antiprism: () => {
    const g = G();
    antiprism(g, 7, 1, 0.75);
    return g.out();
  },

  // 2. Квадратный купол
  square_cupola: () => {
    const g = G();
    cupola(g, 4, 0.62, -0.6, 0.55);
    return g.out();
  },

  // 3. Пятигранный купол
  pentagonal_cupola: () => {
    const g = G();
    cupola(g, 5, 0.62, -0.6, 0.55);
    return g.out();
  },

  // 4. Ромбический триаконтаэдр: додекаэдр + икосаэдр
  rhombic_triacontahedron: () => {
    const V = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      [0, -IPHI, -PHI], [0, -IPHI, PHI], [0, IPHI, -PHI], [0, IPHI, PHI],
      [-IPHI, -PHI, 0], [-IPHI, PHI, 0], [IPHI, -PHI, 0], [IPHI, PHI, 0],
      [-PHI, 0, -IPHI], [-PHI, 0, IPHI], [PHI, 0, -IPHI], [PHI, 0, IPHI],
      [0, PHI, 1], [0, -PHI, 1], [0, PHI, -1], [0, -PHI, -1],
      [1, 0, PHI], [-1, 0, PHI], [1, 0, -PHI], [-1, 0, -PHI],
      [PHI, 1, 0], [-PHI, 1, 0], [PHI, -1, 0], [-PHI, -1, 0],
    ];
    return nearEdges(V, 1.18);
  },

  // 5. Квадратная гиробиокупола
  square_gyrobicupola: () => {
    const g = G();
    const n = 4, rTop = 0.62, rMid = 1.0, yTop = 0.65;
    const mid = [], top = [], bot = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = (i / (2 * n)) * TAU;
      mid.push(g.v(rMid * Math.cos(a), 0, rMid * Math.sin(a)));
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

  // 6. Пентеракт: проекция 5-мерного куба
  penteract: () => {
    const basis = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.52, 0.52, 0.34], [-0.34, 0.52, -0.58]];
    const rot = (p) => {
      const c = Math.cos(0.62), s = Math.sin(0.62);
      return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
    };
    const V = [];
    for (let i = 0; i < 32; i++) {
      const p = [0, 0, 0];
      for (let k = 0; k < 5; k++) {
        const sg = i & (1 << k) ? 1 : -1;
        for (let d = 0; d < 3; d++) p[d] += sg * basis[k][d];
      }
      V.push(rot(p.map((v) => v * 0.46)));
    }
    const edges = [];
    for (let i = 0; i < 32; i++) for (let k = 0; k < 5; k++) {
      const j = i ^ (1 << k);
      if (j > i) edges.push([i, j]);
    }
    return { verts: V, edges };
  },

  // 7. Скрученный куб
  twisted_cube: () => {
    const g = G();
    const botRaw = [[-1, -0.85, -1], [1, -0.85, -1], [1, -0.85, 1], [-1, -0.85, 1]];
    const a = 0.5, c = Math.cos(a), s = Math.sin(a);
    const topRaw = botRaw.map(([x, , z]) => [x * c - z * s, 0.85, x * s + z * c]);
    const bot = botRaw.map((p) => g.v(...p));
    const top = topRaw.map((p) => g.v(...p));
    const waist = [];
    for (let j = 0; j < 8; j++) {
      const an = (j / 8) * TAU + 0.4;
      waist.push(g.v(0.8 * Math.cos(an), 0, 0.8 * Math.sin(an)));
    }
    g.poly(bot, true);
    g.poly(top, true);
    g.poly(waist, true);
    for (let i = 0; i < 4; i++) {
      for (const w of [waist[(2 * i) % 8], waist[(2 * i + 1) % 8], waist[(2 * i + 7) % 8]]) {
        g.e(bot[i], w);
      }
      // верх повёрнут на 0.5 рад — соединяем с соседними узлами пояса
      const shift = i * 2 + 1;
      for (const w of [waist[shift % 8], waist[(shift + 1) % 8], waist[(shift + 2) % 8]]) {
        g.e(top[i], w);
      }
    }
    return g.out();
  },
};
