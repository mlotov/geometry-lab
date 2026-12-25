// js/shapes59.js — пакет 59: орбы и интерфейс.
import { G, box, tube, ringXZ, ringXY, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

function ball(g, cx, cy, cz, r, n = 10) {
  let prev = null;
  for (let k = -2; k <= 2; k++) {
    const f = k / 2.4;
    const rr = r * Math.sqrt(Math.max(0.04, 1 - f * f));
    const cur = ringXZ(g, n, rr, cy + f * r, rr, cx, cz);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

export const WIREFRAME_PACK59 = {
  // 1. Кольцо загрузки: три дуги с промежутками
  loading_ring: () => {
    const g = G();
    for (let k = 0; k < 3; k++) {
      const a0 = (k / 3) * TAU + 0.25;
      g.arc(0, 0, 0, 0.92, a0, a0 + 1.45, 16, false);
      g.arc(0, 0, 0, 0.86, a0 + 0.05, a0 + 1.4, 16, false);
      const e = a0 + 1.45;
      g.e(g.v(Math.cos(e) * 0.86, Math.sin(e) * 0.86, 0), g.v(Math.cos(e) * 0.92, Math.sin(e) * 0.92, 0));
      const s = a0;
      g.e(g.v(Math.cos(s) * 0.86, Math.sin(s) * 0.86, 0), g.v(Math.cos(s) * 0.92, Math.sin(s) * 0.92, 0));
    }
    ringXY(g, 24, 0.32, 0, 0, 0.06);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      g.e(g.v(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.03), g.v(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.03));
    }
    ball(g, 0, 0, 0, 0.14, 10);
    return g.out();
  },

  // 2. Шестиугольный HUD
  hex_hud: () => {
    const g = G();
    const hex = (r, z) => {
      const ids = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + Math.PI / 6;
        ids.push(g.v(Math.cos(a) * r, Math.sin(a) * r, z));
      }
      g.poly(ids, true);
      return ids;
    };
    hex(1.0, 0);
    hex(0.82, 0);
    hex(1.04, 0);
    hex(0.78, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      for (const r of [0.28, 0.45]) {
        const p = [Math.cos(a) * r, Math.sin(a) * r, 0];
        g.e(g.v(p[0] + Math.cos(a + Math.PI / 2) * 0.05, p[1] + Math.sin(a + Math.PI / 2) * 0.05, 0), g.v(p[0] + Math.cos(a + Math.PI / 2) * -0.05, p[1] + Math.sin(a + Math.PI / 2) * -0.05, 0));
      }
    }
    // угловые скобы
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      const r = 0.78, d = 0.14;
      const p = [Math.cos(a) * r, Math.sin(a) * r, 0];
      const t = [-Math.sin(a), Math.cos(a)];
      const q = [Math.cos(a), Math.sin(a)];
      g.e(g.v(p[0] + t[0] * d, p[1] + t[1] * d, 0), g.v(p[0] - q[0] * 0.0, p[1] - q[1] * 0.0, 0));
      g.e(g.v(p[0] - t[0] * d, p[1] - t[1] * d, 0), g.v(p[0], p[1], 0));
    }
    ringXY(g, 20, 0.3, 0, 0, 0.05);
    hex(0.14, 0.05);
    ringXY(g, 12, 0.05, 0, 0, 0.08);
    return g.out();
  },

  // 3. Дуга прогресса
  progress_arc: () => {
    const g = G();
    // полная шкала
    ringXY(g, 48, 1.0, 0, 0, -0.04);
    ringXY(g, 48, 1.06, 0, 0, -0.04);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      const long = k % 3 === 0;
      g.e(g.v(Math.cos(a) * (long ? 1.08 : 1.1), Math.sin(a) * (long ? 1.08 : 1.1), -0.04), g.v(Math.cos(a) * 1.16, Math.sin(a) * 1.16, -0.04));
    }
    // дуга прогресса на 240°
    const a1 = 4.2;
    g.arc(0, 0, 0.04, 0.9, 0, a1, 36, false);
    g.arc(0, 0, 0.04, 1.02, 0, a1, 36, false);
    g.arc(0, 0, 0.04, 0.9, 0, a1, 36, false);
    for (const a of [0, a1]) {
      g.e(g.v(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.04), g.v(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.04));
    }
    // ползунок и стрелка
    const h = g.v(Math.cos(a1) * 0.86, Math.sin(a1) * 0.86, 0.1);
    const h2 = g.v(Math.cos(a1) * 1.06, Math.sin(a1) * 1.06, 0.1);
    g.e(h, h2);
    ringXY(g, 10, 0.09, Math.cos(a1) * 0.96, Math.sin(a1) * 0.96, 0.12);
    // центр
    ringXY(g, 20, 0.45, 0, 0, 0.06);
    ringXY(g, 16, 0.2, 0, 0, 0.1);
    ball(g, 0, 0, 0.1, 0.1, 8);
    return g.out();
  },

  // 4. Азимутальное кольцо
  azimuth_ring: () => {
    const g = G();
    ringXZ(g, 48, 1.0, 0, 1.0);
    ringXZ(g, 48, 0.9, 0, 0.9);
    ringXZ(g, 48, 1.08, 0.03, 1.08);
    // деления
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * TAU;
      const long = k % 4 === 0;
      g.e(g.v(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9), g.v(Math.cos(a) * (long ? 0.68 : 0.8), 0, Math.sin(a) * (long ? 0.68 : 0.8)));
    }
    // стороны света
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      g.e(g.v(dx * 0.45, 0.12, dz * 0.45), g.v(dx * 0.64, 0.2, dz * 0.64));
      g.e(g.v(dx * 0.55 - dz * 0.08, 0.12, dz * 0.55 + dx * 0.08), g.v(dx * 0.64, 0.12, dz * 0.64));
      g.e(g.v(dx * 0.55 + dz * 0.08, 0.12, dz * 0.55 - dx * 0.08), g.v(dx * 0.64, 0.12, dz * 0.64));
    }
    // стрелка на север
    g.poly([g.v(0, 0.05, 0.75), g.v(-0.12, 0.05, 0.45), g.v(0, 0.05, 0.55), g.v(0.12, 0.05, 0.45)], true);
    // центральный купол
    ball(g, 0, 0.05, 0, 0.22, 12);
    ringXZ(g, 20, 0.3, -0.08, 0.3);
    return g.out();
  },

  // 5. Диафрагма (ирис)
  iris_ring: () => {
    const g = G();
    const n = 8;
    const rOut = 1.05, rIn = 0.36;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU;
      const a1 = a0 + (0.72 / n) * TAU;
      const a2 = a1 + 0.55;
      const a3 = a0 + 0.55;
      const p = [
        g.v(Math.cos(a0) * rOut, Math.sin(a0) * rOut, 0),
        g.v(Math.cos(a1) * rOut, Math.sin(a1) * rOut, 0),
        g.v(Math.cos(a1 + 0.95) * (rIn + 0.28), Math.sin(a1 + 0.95) * (rIn + 0.28), 0.12),
        g.v(Math.cos(a2) * (rIn + 0.04), Math.sin(a2) * (rIn + 0.04), 0.06),
        g.v(Math.cos(a3) * (rIn + 0.2), Math.sin(a3) * (rIn + 0.2), 0.02),
      ];
      g.poly(p, true);
      g.e(p[2], g.v(Math.cos(a2) * rOut, Math.sin(a2) * rOut, 0));
    }
    // внешние кольца корпуса
    ringXY(g, 32, 1.1, 0, 0, -0.04);
    ringXY(g, 32, 1.22, 0, 0, -0.04);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      g.e(g.v(Math.cos(a) * 1.1, Math.sin(a) * 1.1, -0.04), g.v(Math.cos(a) * 1.22, Math.sin(a) * 1.22, -0.04));
    }
    // лепестки-зацепы
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + 0.55;
      ringXY(g, 6, 0.06, Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0);
    }
    return g.out();
  },

  // 6. Маяк: стопка колец
  beacon_stack: () => {
    const g = G();
    const levels = [[-0.7, 0.95], [-0.35, 0.72], [0.0, 0.52], [0.35, 0.36], [0.68, 0.24]];
    let prev = null, prevIn = null;
    for (const [y, r] of levels) {
      const cur = ringXZ(g, 24, r, y, r);
      const curIn = ringXZ(g, 24, r * 0.72, y, r * 0.72);
      tube(g, cur, curIn);
      if (prev) {
        tube(g, prev, cur);
        tube(g, prevIn, curIn);
      }
      prev = cur;
      prevIn = curIn;
    }
    // вертикальные стойки и ядро
    for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
      const x = Math.cos(a), z = Math.sin(a);
      g.e(g.v(x * 0.95, -0.7, z * 0.95), g.v(x * 0.24, 0.68, z * 0.24));
    }
    ringXY(g, 16, 0.16, 0, 0.9, 0);
    ringXZ(g, 16, 0.16, 0.86, 0.16);
    ball(g, 0, 0.86, 0, 0.14, 10);
    return g.out();
  },

  // 7. Молекулярный орб
  molecule_orb: () => {
    const g = G();
    ball(g, 0, 0, 0, 0.34, 14);
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.7, 0.7, 0], [-0.7, -0.7, 0]];
    for (const [x, y, z] of dirs) {
      const l = Math.hypot(x, y, z);
      const ux = x / l, uy = y / l, uz = z / l;
      const cx = ux * 0.72, cy = uy * 0.72, cz = uz * 0.72;
      ball(g, cx, cy, cz, 0.15, 8);
      // двойная связь
      const px = -uz * 0.04, pz = ux * 0.04;
      for (const s of [-1, 1]) {
        g.e(g.v(ux * 0.34 + s * px, uy * 0.34, uz * 0.34 + s * pz), g.v(cx - ux * 0.14 + s * px, cy - uy * 0.14, cz - uz * 0.14 + s * pz));
      }
    }
    return g.out();
  },

  // 8. Сканирующая сфера
  scan_lines: () => {
    const g = G();
    const rings = 14;
    for (let k = 1; k < rings; k++) {
      const f = -1 + (2 * k) / rings;
      const y = f * 0.85;
      const r = Math.sqrt(Math.max(0.01, 1 - f * f)) * 0.9;
      const gap = (k % 3) * 0.6;
      const n = 20;
      for (let i = 0; i < n; i++) {
        if ((i + k) % 4 === 0) continue;
        const a0 = (i / n) * TAU + gap, a1 = ((i + 1) / n) * TAU + gap;
        g.e(g.v(Math.cos(a0) * r, y, Math.sin(a0) * r), g.v(Math.cos(a1) * r, y, Math.sin(a1) * r));
      }
    }
    // меридиан-сканер
    for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
      const pts = [];
      for (let j = 0; j <= 16; j++) {
        const th = (j / 16) * Math.PI;
        pts.push(g.v(Math.cos(a) * Math.sin(th) * 0.9, Math.cos(th) * 0.85, Math.sin(a) * Math.sin(th) * 0.9));
      }
      g.poly(pts, false);
    }
    ball(g, 0, 0, 0, 0.2, 10);
    return g.out();
  },

  // 9. Пульсирующая спираль
  pulse_helix: () => {
    const g = G();
    // ядро
    ball(g, 0, 0, 0, 0.2, 12);
    ringXZ(g, 20, 0.32, 0, 0.32);
    ringXZ(g, 20, 0.42, 0, 0.42);
    // две спирали из колечек
    for (const ph of [0, Math.PI]) {
      let prev = null;
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const y = -0.9 + 1.8 * t;
        const r = 0.62 * (0.75 + 0.35 * Math.sin(Math.PI * t * 2));
        const a = ph + t * 4.2 * Math.PI;
        const cx = Math.cos(a) * r * 0.7, cz = Math.sin(a) * r * 0.7;
        const ring = ringXY(g, 8, 0.09, cx, y, cz);
        if (prev) g.e(prev, ring[0]);
        g.e(ring[0], ring[4]);
        prev = ring[0];
      }
    }
    return g.out();
  },

  // 10. Матричное кольцо
  matrix_ring: () => {
    const g = G();
    const n = 16;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU;
      const cx = Math.cos(a) * 0.9, cz = Math.sin(a) * 0.9;
      const h = 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(k * 1.9 + 0.6));
      const sx = Math.cos(a) * 0.1, sz = Math.sin(a) * 0.1;
      box(g, cx - sx - 0.08, cx + sx + 0.08, -h, h, cz - sz - 0.08, cz + sz + 0.08);
    }
    ringXZ(g, 32, 0.62, -0.02, 0.62);
    ringXZ(g, 32, 0.56, -0.06, 0.56);
    ringXZ(g, 32, 0.58, 0.08, 0.58);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      g.e(g.v(Math.cos(a) * 0.62, -0.02, Math.sin(a) * 0.62), g.v(Math.cos(a) * 0.9, -0.1, Math.sin(a) * 0.9));
    }
    ringXZ(g, 20, 0.26, 0.1, 0.26);
    ringXZ(g, 20, 0.2, -0.1, 0.2);
    tube(g, ringXZ(g, 20, 0.2, -0.1, 0.2), ringXZ(g, 20, 0.2, 0.1, 0.2));
    ball(g, 0, 0, 0, 0.09, 8);
    return g.out();
  },
};
