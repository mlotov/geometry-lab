// js/shapes19.js — пакет 19: орбы и «голосовые кольца». Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// Сфера-каркас (орб): широты, меридианы через один, полюса.
const orb = (g, cx, cy, cz, r, lat = 5, lon = 10) => {
  const rows = [];
  for (let i = 1; i < lat; i++) {
    const th = (i / lat) * Math.PI;
    const ids = [];
    for (let j = 0; j < lon; j++) {
      const a = (j / lon) * TAU;
      ids.push(g.v(
        cx + r * Math.sin(th) * Math.cos(a),
        cy + r * Math.cos(th),
        cz + r * Math.sin(th) * Math.sin(a)
      ));
    }
    g.poly(ids, true);
    rows.push(ids);
  }
  const top = g.v(cx, cy + r, cz);
  const bot = g.v(cx, cy - r, cz);
  for (let k = 0; k + 1 < rows.length; k++) {
    for (let j = 0; j < lon; j += 2) g.e(rows[k][j], rows[k + 1][j]);
  }
  for (let j = 0; j < lon; j += 2) {
    g.e(top, rows[0][j]);
    g.e(bot, rows[rows.length - 1][j]);
  }
  return rows;
};

// Окружность радиуса r, повёрнутая вокруг X на ax и вокруг Z на az.
const tiltRing = (g, n, r, cx, cy, cz, ax = 0, az = 0) => {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const x = r * Math.cos(a);
    const z = r * Math.sin(a);
    const y1 = -z * Math.sin(ax);
    const z1 = z * Math.cos(ax);
    const x2 = x * Math.cos(az) - y1 * Math.sin(az);
    const y2 = x * Math.sin(az) + y1 * Math.cos(az);
    ids.push(g.v(cx + x2, cy + y2, cz + z1));
  }
  g.poly(ids, true);
  return ids;
};

export const WIREFRAME_PACK19 = {
  orb_stack: () => {
    const g = G();
    orb(g, 0, -0.7, 0, 0.35, 4, 8);
    orb(g, 0, 0, 0, 0.3, 4, 8);
    orb(g, 0, 0.7, 0, 0.25, 4, 8);
    return g.out();
  },

  orb_cluster: () => {
    const g = G();
    orb(g, 0, 0, 0, 0.35, 4, 8);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      orb(g, 0.8 * Math.cos(a), 0, 0.8 * Math.sin(a), 0.22, 3, 6);
    }
    return g.out();
  },

  halo_ring: () => {
    const g = G();
    orb(g, 0, 0, 0, 0.45, 4, 8);
    tiltRing(g, 48, 1.0, 0, 0, 0, 0);
    tiltRing(g, 48, 1.0, 0, 0, 0, Math.PI / 3);
    tiltRing(g, 48, 1.0, 0, 0, 0, -Math.PI / 3);
    return g.out();
  },

  voice_ring: () => {
    const g = G();
    const N = 64;
    const inner = [];
    const outer = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      const amp = Math.abs(Math.sin(3 * t) * Math.cos(7 * t));
      const ri = 0.55;
      const ro = 0.7 + 0.35 * amp;
      inner.push(g.v(ri * Math.cos(t), 0, ri * Math.sin(t)));
      outer.push(g.v(ro * Math.cos(t), 0, ro * Math.sin(t)));
    }
    g.poly(inner, true);
    g.poly(outer, true);
    for (let i = 0; i < N; i += 2) g.e(inner[i], outer[i]);
    return g.out();
  },

  voice_wave: () => {
    const g = G();
    const rings = [[0.6, 0.2, 0], [0.9, 0.3, 1], [1.2, 0.15, 2]];
    for (const [r, amp, ph] of rings) {
      const ids = [];
      for (let i = 0; i < 80; i++) {
        const t = (i / 80) * TAU;
        ids.push(g.v(r * Math.cos(t), amp * Math.sin(8 * t + ph), r * Math.sin(t)));
      }
      g.poly(ids, true);
    }
    return g.out();
  },

  shock_rings: () => {
    const g = G();
    for (let k = 0; k < 6; k++) {
      const r = 0.2 + 0.2 * k;
      const y = k % 2 === 0 ? 0 : 0.05;
      tiltRing(g, 40, r, 0, y, 0, 0);
    }
    return g.out();
  },

  pulse_orb: () => {
    const g = G();
    const LAT = 12;
    const LON = 20;
    const rows = [];
    for (let i = 1; i < LAT; i++) {
      const th = (i / LAT) * Math.PI;
      const ids = [];
      for (let j = 0; j < LON; j++) {
        const ph = (j / LON) * TAU;
        const r = 1 + 0.12 * Math.sin(5 * th) * Math.cos(4 * ph);
        ids.push(g.v(
          r * Math.sin(th) * Math.cos(ph),
          r * Math.cos(th),
          r * Math.sin(th) * Math.sin(ph)
        ));
      }
      g.poly(ids, true);
      rows.push(ids);
    }
    const top = g.v(0, 1, 0);
    const bot = g.v(0, -1, 0);
    for (let k = 0; k + 1 < rows.length; k++) {
      for (let j = 0; j < LON; j += 2) g.e(rows[k][j], rows[k + 1][j]);
    }
    for (let j = 0; j < LON; j += 2) {
      g.e(top, rows[0][j]);
      g.e(bot, rows[rows.length - 1][j]);
    }
    return g.out();
  },

  signal_arcs: () => {
    const g = G();
    for (let k = 1; k <= 5; k++) {
      const R = 0.3 * k;
      const ids = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI / 2 - Math.PI / 3 + (i / 24) * (2 * Math.PI / 3);
        ids.push(g.v(R * Math.cos(a), -1 + R * Math.sin(a), 0));
      }
      g.poly(ids);
    }
    const dot = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      dot.push(g.v(0.08 * Math.cos(a), -1 + 0.08 * Math.sin(a), 0));
    }
    g.poly(dot, true);
    return g.out();
  },

  orb_echo: () => {
    const g = G();
    orb(g, -1.0, 0, 0, 0.25, 4, 8);
    orb(g, 0, 0, 0, 0.4, 4, 8);
    orb(g, 1.0, 0, 0, 0.55, 4, 8);
    return g.out();
  },

  nova_orb: () => {
    const g = G();
    orb(g, 0, 0, 0, 0.35, 4, 8);
    const N = 24;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const rr = Math.sqrt(1 - y * y);
      const a = i * golden;
      const dx = rr * Math.cos(a);
      const dz = rr * Math.sin(a);
      const L = 1.0 + 0.2 * (i % 2);
      g.e(g.v(0.35 * dx, 0.35 * y, 0.35 * dz), g.v(L * dx, L * y, L * dz));
    }
    return g.out();
  },

  bead_ring: () => {
    const g = G();
    tiltRing(g, 48, 1.0, 0, 0, 0, 0);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      orb(g, Math.cos(a), 0, Math.sin(a), 0.14, 3, 6);
    }
    return g.out();
  },

  orb_grid: () => {
    const g = G();
    for (let ix = -1; ix <= 1; ix++) {
      for (let iz = -1; iz <= 1; iz++) {
        orb(g, ix * 0.7, 0, iz * 0.7, 0.2, 3, 6);
      }
    }
    return g.out();
  },

  voice_stack: () => {
    const g = G();
    const N = 48;
    const L = 6;
    const layers = [];
    for (let k = 0; k < L; k++) {
      const y = -0.9 + (1.8 * k) / (L - 1);
      const ids = [];
      for (let i = 0; i < N; i++) {
        const t = (i / N) * TAU;
        const r = 0.6 + 0.25 * Math.abs(Math.sin(4 * t + k * 0.6));
        ids.push(g.v(r * Math.cos(t), y, r * Math.sin(t)));
      }
      g.poly(ids, true);
      layers.push(ids);
    }
    for (let k = 0; k + 1 < L; k++) {
      for (let i = 0; i < N; i += 6) g.e(layers[k][i], layers[k + 1][i]);
    }
    return g.out();
  },
};
