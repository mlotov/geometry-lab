// js/shapes42.js — пакет 42: космос и фэнтези.
import { G, box, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK42 = {
  // 1. Аккреционный диск
  accretion_disc: () => {
    const g = G();
    const tilt = 0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
    const disc = (r, a) => [r * Math.cos(a), r * Math.sin(a) * st, r * Math.sin(a) * ct];
    for (const R of [0.32, 0.48, 0.64, 0.8, 0.96, 1.1]) {
      const ids = [];
      for (let i = 0; i < 32; i++) ids.push(g.v(...disc(R, (i / 32) * TAU)));
      g.poly(ids, true);
    }
    for (let arm = 0; arm < 3; arm++) {
      g.curve((t) => {
        const a = arm * (TAU / 3) + t * 2.2 * TAU;
        const R = 0.26 + 0.86 * t;
        const p = disc(R, a);
        return [p[0], p[1] + 0.03 * Math.sin(6 * t + arm), p[2]];
      }, 0, 1, 60, false);
    }
    ringXZ(g, 12, 0.08, 0.05, 0.08);
    ringXY(g, 12, 0.13, 0, 0, 0);
    ringYZ(g, 12, 0.13, 0, 0, 0);
    return g.out();
  },

  // 2. Горловина червоточины
  wormhole_throat: () => {
    const g = G();
    const R = (z) => 0.18 + 0.95 * Math.pow(Math.abs(z) / 0.9, 2.2);
    let prev = null;
    for (let k = 0; k <= 14; k++) {
      const z = -0.9 + k * (1.8 / 14);
      const cur = ringXY(g, 20, R(z), 0, 0, z);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    for (let m = 0; m < 8; m++) {
      const a = (m / 8) * TAU;
      g.curve((t) => {
        const z = -0.9 + 1.8 * t;
        const r = R(z);
        return [r * Math.cos(a), r * Math.sin(a), z];
      }, 0, 1, 16, false);
    }
    return g.out();
  },

  // 3. Звёздные врата
  star_gate: () => {
    const g = G();
    for (const z of [-0.08, 0.08]) {
      ringXY(g, 28, 0.85, 0, 0, z);
      ringXY(g, 24, 0.62, 0, 0, z);
    }
    let a1 = null, a2 = null, b1 = null, b2 = null;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      const p1 = g.v(0.85 * Math.cos(a), 0.85 * Math.sin(a), -0.08);
      const p2 = g.v(0.85 * Math.cos(a), 0.85 * Math.sin(a), 0.08);
      if (a1) { g.e(a1, p1); g.e(a2, p2); }
      a1 = p1; a2 = p2;
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const p1 = g.v(0.62 * Math.cos(a), 0.62 * Math.sin(a), -0.08);
      const p2 = g.v(0.62 * Math.cos(a), 0.62 * Math.sin(a), 0.08);
      if (b1) { g.e(b1, p1); g.e(b2, p2); }
      b1 = p1; b2 = p2;
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const w = 0.09;
      for (const z of [-0.1, 0.1]) {
        const p1 = g.v(0.76 * Math.cos(a - w), 0.76 * Math.sin(a - w), z);
        const p2 = g.v(0.76 * Math.cos(a + w), 0.76 * Math.sin(a + w), z);
        const tip = g.v(1.04 * Math.cos(a), 1.04 * Math.sin(a), z);
        g.e(p1, tip); g.e(p2, tip); g.e(p1, p2);
      }
    }
    return g.out();
  },

  // 4. Комета с хвостом
  comet_tail: () => {
    const g = G();
    ringXY(g, 10, 0.14, 0.82, 0.22, 0);
    ringYZ(g, 10, 0.14, 0.82, 0.22, 0);
    ringXZ(g, 10, 0.14, 0.22, 0.14, 0.82, 0);
    ringXY(g, 8, 0.08, 0.66, 0.16, 0.06);
    for (let k = 0; k < 7; k++) {
      const off = (k - 3) * 0.11;
      g.curve((t) => [
        0.78 - 1.75 * t,
        0.22 + 0.16 * t + off * t + 0.05 * Math.sin(5 * t + k),
        off * 0.6 * t + 0.04 * Math.sin(4 * t + k * 1.3),
      ], 0, 1, 30, false);
    }
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 0.07;
      g.curve((t) => [
        0.86 - 0.55 * t,
        0.26 + off * t + 0.03 * Math.sin(4 * t),
        off * 0.5 * t,
      ], 0, 1, 14, false);
    }
    return g.out();
  },

  // 5. Кристальная пещера
  crystal_cave: () => {
    const g = G();
    const rim = [];
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * Math.PI;
      rim.push(g.v(Math.cos(a) * 0.9, -0.35 + Math.sin(a) * 0.95, 0));
    }
    g.poly(rim, false);
    const inner = [];
    for (let k = 0; k <= 14; k++) {
      const a = 0.08 + (k / 14) * (Math.PI - 0.16);
      inner.push(g.v(Math.cos(a) * 0.66, -0.35 + Math.sin(a) * 0.66, 0.05));
    }
    g.poly(inner, false);
    for (let i = 0; i <= 14; i += 2) {
      g.e(rim[i + (i ? 0 : 0)], inner[Math.min(14, i)]);
    }
    const crystal = (a, len, r) => {
      const cx = Math.cos(a) * 1.0, cy = -0.35 + Math.sin(a) * 1.05;
      const dx = Math.cos(a), dy = Math.sin(a);
      const px = -dy, py = dx;
      const ringAt = (d, rr) => {
        const ids = [];
        for (let k = 0; k < 6; k++) {
          const b = (k / 6) * TAU;
          ids.push(g.v(cx + dx * d + px * Math.cos(b) * rr, cy + dy * d + py * Math.cos(b) * rr, Math.sin(b) * rr));
        }
        return ids;
      };
      const r1 = ringAt(0, r), r2 = ringAt(len * 0.7, r * 0.8);
      tube(g, r1, r2);
      const tip = g.v(cx + dx * len, cy + dy * len, 0);
      for (const id of r2) g.e(id, tip);
    };
    const specs = [
      [0.2, 0.44, 0.085], [0.55, 0.34, 0.075], [0.9, 0.5, 0.09], [1.25, 0.38, 0.08],
      [1.6, 0.52, 0.095], [1.95, 0.37, 0.075], [2.3, 0.46, 0.085], [2.72, 0.4, 0.08], [2.95, 0.3, 0.07],
    ];
    for (const [a, len, r] of specs) crystal(a, len, r);
    // сталактиты у входа
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.52;
      const x = Math.cos(a) * 0.68, y = -0.35 + Math.sin(a) * 0.68;
      g.e(g.v(x, y, 0.04), g.v(x, y - 0.18 - 0.05 * (i % 2), 0.04));
    }
    g.poly([g.v(-1, -0.36, -0.2), g.v(1, -0.36, -0.2), g.v(1, -0.36, 0.35), g.v(-1, -0.36, 0.35)], true);
    return g.out();
  },

  // 6. Шляпа волшебника
  wizard_hat: () => {
    const g = G();
    ringXZ(g, 28, 0.95, -0.42);
    ringXZ(g, 24, 0.52, -0.41);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      g.e(g.v(0.95 * Math.cos(a), -0.42, 0.95 * Math.sin(a)),
        g.v(0.52 * Math.cos(a), -0.41, 0.52 * Math.sin(a)));
    }
    const rings = [
      [0.5, -0.4, 0], [0.42, -0.14, 0], [0.3, 0.12, 0.02], [0.2, 0.36, 0.05], [0.12, 0.55, 0.1],
      [0.06, 0.68, 0.2], [0.025, 0.77, 0.32],
    ];
    let prev = null;
    for (const [r, y, dx] of rings) {
      const cur = ringXZ(g, 16, r, y, r, dx, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    const tip = g.v(0.44, 0.8, 0);
    for (const id of prev) g.e(id, tip);
    // лента
    ringXZ(g, 18, 0.51, -0.32);
    ringXZ(g, 18, 0.47, -0.26);
    // звёздочки на полях
    for (const [sx, sz, r] of [[0.66, 0.45, 0.09], [-0.55, 0.62, 0.07], [-0.7, -0.35, 0.08], [0.4, -0.68, 0.06]]) {
      const ids = [];
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        const rr = k % 2 === 0 ? r : r * 0.42;
        ids.push(g.v(sx * 0.9 + Math.cos(a) * rr, -0.42, sz * 0.9 + Math.sin(a) * rr));
      }
      g.poly(ids, true);
    }
    return g.out();
  },
};
