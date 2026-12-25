// js/shapes47.js — пакет 47: здания и сооружения.
import { G, box, tube, ringXY, ringXZ } from './shape-kit.js';

const TAU = Math.PI * 2;

export const WIREFRAME_PACK47 = {
  // 1. Водонапорная башня
  water_tower: () => {
    const g = G();
    const feet = [[-0.78, -0.92, -0.78], [0.78, -0.92, -0.78], [0.78, -0.92, 0.78], [-0.78, -0.92, 0.78]];
    const tops = [[-0.45, -0.1, -0.45], [0.45, -0.1, -0.45], [0.45, -0.1, 0.45], [-0.45, -0.1, 0.45]];
    for (let i = 0; i < 4; i++) g.e(g.v(...feet[i]), g.v(...tops[i]));
    for (const y of [-0.62, -0.36]) {
      const k = (y + 0.92) / 0.82;
      const w = 0.78 + (0.45 - 0.78) * k;
      const ids = [g.v(-w, y, -w), g.v(w, y, -w), g.v(w, y, w), g.v(-w, y, w)];
      g.poly(ids, true);
    }
    const rings = [];
    for (const [r, y] of [[0.62, -0.1], [0.62, 0.15], [0.62, 0.42], [0.6, 0.62]]) {
      rings.push(ringXZ(g, 16, r, y));
    }
    for (let i = 0; i + 1 < rings.length; i++) tube(g, rings[i], rings[i + 1]);
    let prev = rings[rings.length - 1];
    for (const [r, y] of [[0.5, 0.72], [0.3, 0.82], [0.04, 0.88]]) {
      const cur = ringXZ(g, 16, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    // лестница и труба
    for (const z of [-0.05, 0.05]) g.e(g.v(0.68, -0.88, z), g.v(0.68, 0.58, z));
    for (let y = -0.82; y < 0.58; y += 0.12) g.e(g.v(0.68, y, -0.05), g.v(0.68, y, 0.05));
    g.e(g.v(0, -0.1, 0), g.v(0, -0.92, 0));
    return g.out();
  },

  // 2. Амбар
  barn: () => {
    const g = G();
    box(g, -0.75, 0.75, -0.82, 0.1, -0.56, 0.56);
    const prof = [[-0.86, 0.1], [-0.86, 0.34], [-0.46, 0.74], [0, 0.88], [0.46, 0.74], [0.86, 0.34], [0.86, 0.1]];
    for (const z of [-0.58, 0.58]) {
      const ids = prof.map(([x, y]) => g.v(x, y, z));
      g.poly(ids, true);
    }
    for (let i = 0; i < prof.length; i++) {
      g.e(g.v(prof[i][0], prof[i][1], -0.58), g.v(prof[i][0], prof[i][1], 0.58));
    }
    // ворота с крестовиной
    const door = [[-0.3, -0.82], [0.3, -0.82], [0.3, -0.26], [-0.3, -0.26]];
    for (const z of [-0.57, 0.57]) {
      g.poly(door.map(([x, y]) => g.v(x, y, z)), true);
      g.e(g.v(-0.3, -0.82, z), g.v(0.3, -0.26, z));
      g.e(g.v(0.3, -0.82, z), g.v(-0.3, -0.26, z));
    }
    // слуховое окно
    ringXY(g, 10, 0.1, 0, 0.46, 0.6);
    return g.out();
  },

  // 3. Часовня
  chapel: () => {
    const g = G();
    box(g, -0.75, 0.6, -0.75, -0.05, -0.42, 0.42);
    // двускатная крыша
    for (const x of [-0.75, 0.6]) {
      g.poly([g.v(x, -0.05, -0.46), g.v(x, 0.38, 0), g.v(x, -0.05, 0.46)], false);
    }
    g.e(g.v(-0.75, -0.05, -0.46), g.v(0.6, -0.05, -0.46));
    g.e(g.v(-0.75, -0.05, 0.46), g.v(0.6, -0.05, 0.46));
    g.e(g.v(-0.75, 0.38, 0), g.v(0.6, 0.38, 0));
    // колокольня
    box(g, 0.6, 0.92, -0.75, 0.34, -0.3, 0.3);
    const ws = [[0.6, 0.34, -0.3], [0.92, 0.34, -0.3], [0.92, 0.34, 0.3], [0.6, 0.34, 0.3]];
    const apex = g.v(0.76, 0.92, 0);
    for (const [x, y, z] of ws) g.e(g.v(x, y, z), apex);
    // дверь-арка
    g.arc(0.76, -0.62, 0.31, 0.14, 0, Math.PI, 8, false);
    g.e(g.v(0.62, -0.75, 0.31), g.v(0.62, -0.62, 0.31));
    g.e(g.v(0.9, -0.75, 0.31), g.v(0.9, -0.62, 0.31));
    // окно на стене
    ringXY(g, 12, 0.13, 0.0, 0.08, 0.43);
    // крест на шпиле
    g.e(g.v(0.76, 0.92, 0), g.v(0.76, 1.08, 0));
    g.e(g.v(0.7, 1.02, 0), g.v(0.82, 1.02, 0));
    return g.out();
  },

  // 4. Силос
  silo: () => {
    const g = G();
    const prof = [
      [0.46, -0.85], [0.46, -0.55], [0.46, 0.1], [0.46, 0.36],
      [0.4, 0.52], [0.28, 0.66], [0.12, 0.74], [0.03, 0.77],
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 16, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    for (const y of [-0.35, 0.22]) ringXZ(g, 16, 0.48, y);
    // лестница
    for (const z of [-0.05, 0.05]) g.e(g.v(0.5, -0.85, z), g.v(0.5, 0.55, z));
    for (let y = -0.78; y < 0.55; y += 0.13) g.e(g.v(0.5, y, -0.05), g.v(0.5, y, 0.05));
    // нижний лоток
    box(g, 0.46, 0.92, -0.7, -0.62, -0.12, 0.12);
    return g.out();
  },

  // 5. Фонтан на площади
  plaza_fountain: () => {
    const g = G();
    const basin = [
      [0.9, -0.65], [1.0, -0.55], [1.0, -0.25], [0.92, -0.18], [0.86, -0.2], [0.9, -0.5], [0.82, -0.58],
    ];
    let prev = null;
    for (const [r, y] of basin) {
      const cur = ringXZ(g, 24, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // пьедестал и чаша
    prev = ringXZ(g, 16, 0.16, -0.62);
    for (const [r, y] of [[0.12, -0.4], [0.12, -0.1], [0.4, 0.0], [0.46, 0.05], [0.4, 0.1], [0.1, 0.08], [0.08, 0.35]]) {
      const cur = ringXZ(g, 16, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    // верхняя чаша
    prev = ringXZ(g, 12, 0.08, 0.35);
    for (const [r, y] of [[0.22, 0.4], [0.26, 0.44], [0.2, 0.47], [0.05, 0.46], [0.03, 0.55]]) {
      const cur = ringXZ(g, 12, r, y);
      tube(g, prev, cur);
      prev = cur;
    }
    // струи
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      g.curve((t) => {
        const r = 0.03 + 0.82 * t;
        return [r * Math.cos(a), 0.56 + 0.28 * Math.sin(Math.PI * Math.min(1, t * 1.2)) - 0.78 * t * t, r * Math.sin(a)];
      }, 0, 1, 16, false);
    }
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + 0.6;
      g.curve((t) => {
        const r = 0.25 + 0.55 * t;
        return [r * Math.cos(a), 0.45 - 0.66 * t * t, r * Math.sin(a)];
      }, 0, 1, 10, false);
    }
    return g.out();
  },

  // 6. Беседка
  gazebo: () => {
    const g = G();
    ringXZ(g, 6, 0.92, -0.72);
    ringXZ(g, 6, 0.92, -0.62);
    ringXZ(g, 6, 0.86, -0.6);
    const angles = [];
    for (let i = 0; i < 6; i++) angles.push((i / 6) * TAU);
    for (const a of angles) {
      g.e(g.v(0.86 * Math.cos(a), -0.6, 0.86 * Math.sin(a)), g.v(0.86 * Math.cos(a), 0.18, 0.86 * Math.sin(a)));
    }
    ringXZ(g, 6, 0.86, -0.3);
    ringXZ(g, 6, 0.86, 0.18);
    for (let i = 0; i < 6; i++) {
      const a0 = angles[i], a1 = angles[(i + 1) % 6];
      const am = (a0 + a1) / 2;
      for (const f of [0.25, 0.5, 0.75]) {
        const a = a0 + (a1 - a0) * f;
        g.e(g.v(0.86 * Math.cos(a), -0.6, 0.86 * Math.sin(a)), g.v(0.86 * Math.cos(a), -0.3, 0.86 * Math.sin(a)));
      }
      g.e(g.v(0.86 * Math.cos(a0), -0.3, 0.86 * Math.sin(a0)), g.v(0.86 * Math.cos(a1), -0.3, 0.86 * Math.sin(a1)));
      // ферма крыши
      g.e(g.v(0.86 * Math.cos(a0), 0.18, 0.86 * Math.sin(a0)), g.v(1.0 * Math.cos(am), 0.2, 1.0 * Math.sin(am)));
      g.e(g.v(0.86 * Math.cos(a1), 0.18, 0.86 * Math.sin(a1)), g.v(1.0 * Math.cos(am), 0.2, 1.0 * Math.sin(am)));
    }
    // крыша
    const outer = ringXZ(g, 12, 1.0, 0.2);
    const mid = ringXZ(g, 12, 0.52, 0.52);
    const upper = ringXZ(g, 12, 0.14, 0.78);
    tube(g, outer, mid);
    tube(g, mid, upper);
    const apex = g.v(0, 0.95, 0);
    for (const id of upper) g.e(id, apex);
    return g.out();
  },
};
