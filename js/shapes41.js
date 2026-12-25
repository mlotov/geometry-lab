// js/shapes41.js — пакет 41: природа и существа.
import { G, grid, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

function sphereRings(g, cx, cy, cz, r, n = 10) {
  const m = Math.max(5, Math.round(n / 2));
  const rings = [];
  for (let k = 1; k < m; k++) {
    const y = cy - r * Math.cos((k / m) * Math.PI);
    const rr = r * Math.sin((k / m) * Math.PI);
    rings.push(ringXZ(g, n, rr, y, rr, cx, cz));
  }
  return rings;
}

function spineTube(g, pts, radii, n = 8) {
  let prev = null;
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z = 0] = pts[i];
    const r = radii[i];
    const cur = ringXY(g, n, r, x, y, z);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

export const WIREFRAME_PACK41 = {
  // 1. Стрекоза
  dragonfly: () => {
    const g = G();
    const xs = [-0.95, -0.8, -0.62, -0.42, -0.2, 0.02, 0.22, 0.38, 0.5, 0.58, 0.66, 0.76];
    const rs = [0.02, 0.04, 0.055, 0.06, 0.06, 0.065, 0.08, 0.13, 0.14, 0.12, 0.09, 0.1];
    let prev = null;
    for (let i = 0; i < xs.length; i++) {
      const cur = ringYZ(g, 10, rs[i], xs[i], 0, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    for (const [cz, len] of [[1, 1], [-1, -1]]) {
      for (const [x0, dy] of [[0.3, 0.16], [0.08, 0.1]]) {
        g.poly([
          g.v(x0, 0.05, cz * 0.06),
          g.v(x0 - 0.04, 0.05 + dy, cz * 0.55),
          g.v(x0 - 0.2, 0.06 + dy, cz * 0.95 * len),
          g.v(x0 - 0.3, 0.02, cz * 0.8 * len),
          g.v(x0 - 0.16, 0.0, cz * 0.4),
        ], true);
      }
    }
    for (const sx of [-1, 1]) for (const dx of [-0.08, 0.0, 0.08]) {
      g.e(g.v(0.42 + dx, -0.1, sx * 0.1), g.v(0.3 + dx, -0.32, sx * 0.24));
    }
    return g.out();
  },

  // 2. Скорпион
  scorpion: () => {
    const g = G();
    const body = [[-0.4, 0.02, 0.06], [-0.25, 0, 0.16], [-0.05, 0, 0.2], [0.15, 0, 0.17], [0.3, 0.02, 0.12], [0.42, 0.04, 0.08]];
    let prev = null;
    for (const [x, y, r] of body) {
      const cur = ringYZ(g, 10, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // хвост дугой вверх
    const tail = [[-0.42, 0.02, 0], [-0.62, 0.12, 0], [-0.72, 0.32, 0], [-0.62, 0.52, 0], [-0.4, 0.6, 0], [-0.22, 0.5, 0], [-0.15, 0.4, 0]];
    spineTube(g, tail, [0.075, 0.07, 0.065, 0.06, 0.055, 0.05, 0.025], 8);
    // клешни
    for (const sz of [-1, 1]) {
      g.e(g.v(0.4, 0.02, sz * 0.08), g.v(0.62, 0.04, sz * 0.26));
      g.e(g.v(0.62, 0.04, sz * 0.26), g.v(0.86, 0.02, sz * 0.16));
      g.arc(0.9, 0.02, sz * 0.16, 0.09, sz > 0 ? 0.4 : -0.4 + Math.PI, sz > 0 ? 1.6 : Math.PI - 0.5, 6, false);
      // ноги
      for (const dx of [-0.18, -0.02, 0.14]) {
        g.e(g.v(0.05 + dx, -0.02, sz * 0.15), g.v(0.08 + dx, -0.18, sz * 0.36));
        g.e(g.v(0.08 + dx, -0.18, sz * 0.36), g.v(0.02 + dx, -0.3, sz * 0.42));
      }
    }
    return g.out();
  },

  // 3. Морской конёк
  seahorse: () => {
    const g = G();
    const spine = [
      [0.02, 0.95], [0.12, 0.82], [0.06, 0.68], [-0.07, 0.55], [-0.12, 0.38],
      [-0.06, 0.22], [0.04, 0.08], [0.02, -0.08], [-0.08, -0.22], [-0.2, -0.36],
      [-0.25, -0.52], [-0.18, -0.68], [-0.06, -0.78], [0.07, -0.76], [0.13, -0.66],
    ];
    const radii = [0.13, 0.15, 0.11, 0.09, 0.11, 0.18, 0.2, 0.17, 0.14, 0.11, 0.09, 0.07, 0.055, 0.04, 0.02];
    let prev = null;
    for (let i = 0; i < spine.length; i++) {
      const [x, y] = spine[i];
      const r = radii[i];
      const cur = ringXY(g, 10, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // рыло
    const s1 = ringXY(g, 8, 0.06, 0.14, 0.94, 0);
    const s2 = ringXY(g, 8, 0.03, 0.32, 0.9, 0);
    tube(g, s1, s2);
    // корона
    for (const [x, y] of [[0.06, 1.08], [-0.02, 1.03], [0.13, 1.02]]) g.e(g.v(0.04, 0.98, 0), g.v(x, y, 0));
    // плавник на спине
    g.poly([g.v(-0.12, 0.42, 0.02), g.v(-0.34, 0.46, 0.02), g.v(-0.3, 0.3, 0.02), g.v(-0.16, 0.28, 0.02)], true);
    return g.out();
  },

  // 4. Летучая мышь
  bat: () => {
    const g = G();
    sphereRings(g, 0, 0.1, 0, 0.2, 10);
    sphereRings(g, 0, 0.36, 0.02, 0.14, 8);
    for (const sx of [-1, 1]) {
      // уши
      g.poly([g.v(sx * 0.06, 0.46, 0), g.v(sx * 0.14, 0.74, 0), g.v(sx * 0.16, 0.46, 0)], true);
      // крыло: кости
      const sh = g.v(sx * 0.16, 0.2, 0.08);
      const el = g.v(sx * 0.52, 0.44, 0.3);
      const wr = g.v(sx * 0.92, 0.36, 0.16);
      g.e(sh, el); g.e(el, wr);
      const tips = [
        [sx * 1.55, 0.15, 0.42], [sx * 1.38, -0.12, 0.36], [sx * 1.04, -0.28, 0.26], [sx * 0.68, -0.34, 0.16],
      ];
      let prev = wr;
      for (const [x, y, z] of tips) {
        const tip = g.v(x, y, z);
        g.e(wr, tip);
        g.e(prev, tip);
        prev = tip;
      }
      const body = g.v(sx * 0.14, -0.14, 0.05);
      const tail = g.v(sx * 0.68, -0.34, 0.16);
      g.e(body, tail);
      g.e(body, g.v(sx * 0.55, 0.05, 0.2));
      g.e(g.v(sx * 0.55, 0.05, 0.2), g.v(sx * 0.92, 0.36, 0.16));
      g.e(g.v(sx * 0.55, 0.05, 0.2), g.v(sx * 1.04, -0.28, 0.26));
    }
    return g.out();
  },

  // 5. Божья коровка
  ladybug: () => {
    const g = G();
    const prof = [[0.0, -0.18], [0.35, -0.16], [0.6, -0.02], [0.68, 0.16], [0.58, 0.34], [0.34, 0.46], [0.03, 0.5]];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 16, r, y, r * 1.15);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // линия надкрылий и пятна
    g.curve((t) => [0, -0.16 + Math.cos(t) * 0.64 * 0.86 + 0.66 * 0.14, Math.sin(t) * 0.66], 0, Math.PI, 10, false);
    for (const [x, z] of [[0.25, 0.35], [-0.25, 0.35], [0.42, 0.02], [-0.42, 0.02], [0.2, -0.25], [-0.2, -0.25], [0, 0.5]]) {
      ringXZ(g, 8, 0.07, 0.34, 0.07, x, z * 1.1);
    }
    // голова и усики
    ringXZ(g, 10, 0.2, 0.06, 0.2, 0, 0.72);
    ringXZ(g, 10, 0.16, 0.12, 0.16, 0, 0.7);
    for (const sx of [-1, 1]) {
      g.e(g.v(sx * 0.1, 0.1, 0.86), g.v(sx * 0.22, 0.22, 1.02));
      g.e(g.v(sx * 0.22, 0.22, 1.02), g.v(sx * 0.3, 0.24, 1.08));
      for (const dz of [0.3, 0.05, -0.2]) {
        g.e(g.v(sx * 0.5, -0.12, dz), g.v(sx * 0.75, -0.2, dz * 1.1));
      }
    }
    return g.out();
  },

  // 6. Клубника
  strawberry: () => {
    const g = G();
    const body = grid(16, 12, (s, t) => {
      const u = s * TAU;
      const y = -0.78 + 1.3 * t;
      const r = 0.56 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + 0.84 * t))), 0.62) * (1 - 0.25 * t);
      return [r * Math.cos(u), y, r * Math.sin(u)];
    }, true, false);
    const verts = body.verts.slice(), edges = body.edges.slice();
    // семечки: короткие штрихи по поверхности
    for (let k = 0; k < 22; k++) {
      const u = k * 2.399, t = 0.15 + 0.7 * ((k * 0.37) % 1);
      const y = -0.78 + 1.3 * t;
      const r = 0.56 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + 0.84 * t))), 0.62) * (1 - 0.25 * t);
      const base = verts.length;
      verts.push([r * Math.cos(u), y, r * Math.sin(u)]);
      verts.push([r * 1.04 * Math.cos(u + 0.08), y + 0.03, r * 1.04 * Math.sin(u + 0.08)]);
      edges.push([base, base + 1]);
    }
    // листья-чашечка
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const base = verts.length;
      verts.push([0.08 * Math.cos(a), 0.54, 0.08 * Math.sin(a)]);
      verts.push([0.34 * Math.cos(a), 0.58, 0.34 * Math.sin(a)]);
      verts.push([0.52 * Math.cos(a + 0.12), 0.5, 0.52 * Math.sin(a + 0.12)]);
      edges.push([base, base + 1], [base + 1, base + 2]);
    }
    // хвостик
    const stem = verts.length;
    verts.push([0, 0.54, 0], [0, 0.68, 0], [0.08, 0.8, 0]);
    edges.push([stem, stem + 1], [stem + 1, stem + 2]);
    return { verts, edges };
  },
};
