// Особые фигуры (частицы). Порт из cube.ps1: та же математика, те же символы.
// blackhole и galaxy - со своим состоянием (как в ps1). Остальные - общая система (SHARED).
const TAU = Math.PI * 2;
const PAL = '.:-=+*#@';
const TILT_C = Math.cos(0.38), TILT_S = Math.sin(0.38);
const frac = v => v - Math.floor(v);
// детерминированный псевдослучайный 0..1 по целому n (для повторяемых событий)
const hash1 = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
export const PARTICLE_NAMES = [
  'blackhole', 'galaxy',
  'supernova', 'fountain', 'aurora', 'nebula', 'comet',
  'tornado', 'wormhole', 'pulsar', 'snowfall', 'plasma',
  'ember', 'rain', 'meteor_shower', 'fireflies', 'bubbles',
  'starfield', 'smoke', 'confetti', 'quasar', 'eclipse',
  'waterfall', 'swarm', 'ocean_wave', 'storm', 'dust_ring',
  'double_helix', 'portal', 'shockwave', 'firework', 'magnetic',
  'blizzard', 'sandstorm', 'cherry_blossom', 'solar_flare', 'binary_star',
  'asteroid_belt', 'campfire', 'whirlpool', 'shooting_star', 'bokeh',
  'warp_speed', 'torus_flow', 'heart_beat', 'lightning_arc', 'orbit_trails',
  'ripple_pool', 'smoke_rings', 'sparkler', 'lissajous_dust', 'medusa_bloom',
];
export function createParticles(name, rnd = Math.random) {
  const st = { name, rnd, NP: 0, bhAngle: 0, animT: 0, spinY: 0 };
  if (name === 'blackhole') initBlackhole(st);
  else if (name === 'galaxy') initGalaxy(st);
  else initShared(st);
  return st;
}
export function renderParticles(st, env) {
  // как в ps1: bhAngle обновляется для всех особых фигур
  st.bhAngle += 0.35 * env.speed * env.dt * env.dir;
  if (st.name === 'blackhole') renderBlackhole(st, env);
  else if (st.name === 'galaxy') renderGalaxy(st, env);
  else renderShared(st, env);
}
// Запись символа с z-буфером (как в ps1: z >= zbuf)
function plot(env, sx, sy, z, ch) {
  if (sx < 0 || sx >= env.w || sy < 0 || sy >= env.h) return;
  const idx = sy * env.w + sx;
  if (z >= env.zbuf[idx]) {
    env.zbuf[idx] = z;
    env.grid[idx] = ch;
  }
}
// ---------- чёрная дыра ----------
function initBlackhole(st) {
  const r = st.rnd, NP = 700;
  Object.assign(st, { NP, pR: [], pTh: [], pSp: [], pY: [] });
  for (let k = 0; k < NP; k++) {
    st.pR.push(0.20 + r() * 0.80);
    st.pTh.push(r() * TAU);
    st.pSp.push(0.85 + r() * 0.35);
    st.pY.push((r() - 0.5) * 0.07);
  }
}
function renderBlackhole(st, env) {
  const { cx, cy, scale, dt, speed, dir, w, h, grid } = env;
  const { pR, pTh, pSp, pY, NP } = st;
  const cosTilt = 0.52;
  for (let k = 0; k < NP; k++) {
    let r = pR[k], th = pTh[k];
    const omega = (1.8 * speed) / (0.18 + r * r) * dir;
    th += omega * dt;
    r -= (0.12 * speed * dt) * pSp[k];
    if (r < 0.16) {
      r = 0.92 + st.rnd() * 0.08;
      th = st.rnd() * TAU;
      pSp[k] = 0.85 + st.rnd() * 0.35;
    }
    pR[k] = r; pTh[k] = th;
    const sp = th + 1.7 * (r + 0.08);
    const px = r * Math.cos(sp);
    const py = r * Math.sin(sp) * cosTilt;
    const pz = r * Math.sin(sp) * 0.15 + pY[k];
    const sx = Math.round(cx + px * scale * 1.15);
    const sy = Math.round(cy + py * scale * 1.15);
    let ch;
    if (r < 0.22) ch = ' ';
    else if (r < 0.36) ch = k % 2 === 0 ? '0' : '1';
    else if (r < 0.55) ch = (sx + sy + k) % 3 === 0 ? '1' : '0';
    else if (r < 0.8) ch = k % 3 === 0 ? '1' : 'o';
    else ch = k % 5 < 2 ? '.' : 'o';
    plot(env, sx, sy, pz + r, ch);
  }
  // горизонт событий: кольцо без z-буфера (как в ps1)
  const hr = 0.17 * scale * 1.15;
  for (let a = 0; a < 80; a++) {
    const ang = a * TAU / 80 + st.bhAngle * 2;
    const hx = Math.round(cx + hr * Math.cos(ang));
    const hy = Math.round(cy + hr * Math.sin(ang) * cosTilt);
    if (hx >= 0 && hx < w && hy >= 0 && hy < h)
      grid[hy * w + hx] = a % 3 === 0 ? '1' : '0';
  }
}
// ---------- галактика ----------
function initGalaxy(st) {
  const r = st.rnd, NP = 900, bulgeN = Math.floor(NP * 0.18);
  Object.assign(st, { NP, pR: [], pTh: [], pSp: [], pY: [] });
  for (let k = 0; k < NP; k++) {
    if (k < bulgeN) {
      st.pR.push(0.03 + r() * 0.17);
      st.pTh.push(r() * TAU);
      st.pSp.push(1.5 + r() * 0.5);
      st.pY.push((r() - 0.5) * 0.32);
    } else {
      const arm = (k - bulgeN) % 5;
      const rad = 0.14 + Math.pow(r(), 0.72) * 0.86;
      st.pR.push(rad);
      st.pTh.push(arm * (TAU / 5) + rad * 6.2 + (r() - 0.5) * 0.38);
      st.pSp.push(0.55 + r() * 0.35);
      st.pY.push((r() - 0.5) * 0.14 * (1 - 0.7 * rad));
    }
  }
}
function renderGalaxy(st, env) {
  const { cx, cy, scale, dt, speed, dir } = env;
  const cosTilt = 0.52, sinTilt = 0.85;
  for (let k = 0; k < st.NP; k++) {
    const r = st.pR[k];
    const omega = 0.75 * speed / (0.22 + r) * dir;
    const th = st.pTh[k] + omega * dt;
    st.pTh[k] = th;
    const gx = r * Math.cos(th);
    const gz = r * Math.sin(th);
    const gy = st.pY[k] + 0.03 * Math.sin(th * 4 + r * 8);
    const ry = gy * cosTilt - gz * sinTilt;
    const rz = gy * sinTilt + gz * cosTilt;
    const sx = Math.round(cx + gx * scale);
    const sy = Math.round(cy + ry * scale);
    let ch;
    if (r < 0.16) ch = k % 2 === 0 ? '1' : '0';
    else if (r < 0.5) ch = k % 3 === 0 ? '0' : 'o';
    else if (r < 0.75) ch = k % 3 === 0 ? '1' : 'o';
    else ch = k % 4 === 0 ? '1' : '.';
    plot(env, sx, sy, rz, ch);
  }
}
// ---------- общая система для остальных особых фигур ----------
function initShared(st) {
  const r = st.rnd, NP = 900;
  st.NP = NP;
  st.P = [];
  st.buf = new Float64Array(4);
  for (let k = 0; k < NP; k++) {
    const z = 2 * r() - 1, ph = TAU * r(), s = Math.sqrt(1 - z * z);
    st.P.push({
      ux: s * Math.cos(ph), uy: z, uz: s * Math.sin(ph),
      ra: r(), rb: r(), rc: r(),
    });
  }
}
// Каждая функция пишет в o: [gx, gy, gz, яркость]
const SHARED = {
  supernova(p, t, o) {
    const ph = frac(t / 3 + p.ra);
    const rad = 0.04 + Math.pow(ph, 0.6);
    o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
    o[3] = ph < 0.06 ? 1 : (1 - ph) * (0.5 + 0.5 * p.rb);
  },
  fountain(p, t, o) {
    const life = 2.2;
    let tau = t * 0.9 + p.ra * life;
    tau -= Math.floor(tau / life) * life;
    if (p.rb < 0.22) {
      const ang = p.rc * TAU;
      o[0] = Math.cos(ang) * 0.75; o[1] = -0.9; o[2] = Math.sin(ang) * 0.75;
      o[3] = 0.35 + 0.3 * Math.sin(t * 4 + p.ra * 20);
    } else {
      const vy = 2 + 0.6 * p.rc;
      const sprd = 0.3 * tau * (0.5 + 0.5 * p.rb);
      o[0] = p.ux * sprd;
      o[2] = p.uz * sprd;
      o[1] = -0.9 + vy * tau * (1 - tau / life);
      o[3] = 0.4 + 0.6 * (1 - tau / life);
    }
  },
  aurora(p, t, o) {
    const ang = p.ra * TAU;
    const gy = (2 * p.rb - 1) * 0.95;
    const rad = 0.85 + 0.15 * Math.sin(3 * ang + t * 0.9);
    o[0] = Math.cos(ang) * rad; o[1] = gy; o[2] = Math.sin(ang) * rad;
    const wv = Math.sin(2.5 * ang + t * 1.3 + 4 * gy);
    o[3] = 0.2 + 0.8 * (wv * 0.5 + 0.5);
  },
  nebula(p, t, o) {
    const rad = Math.min(1.1, 0.35 * Math.sqrt(-2 * Math.log(p.ra + 0.0001)));
    const jit = 0.05 + 0.04 * p.rc;
    o[0] = p.ux * rad + jit * Math.sin(t * 1.1 + p.rb * 20);
    o[1] = p.uy * rad * 0.6 + jit * Math.cos(t * 0.9 + p.rc * 15);
    o[2] = p.uz * rad + jit * Math.sin(t * 1.3 + p.ra * 12);
    o[3] = 0.15 + 0.85 * Math.max(0, 1 - rad);
  },
  comet(p, t, o) {
    const tk = t * 0.9 - p.ra * 1.4;
    o[0] = 0.95 * Math.cos(tk) + p.ux * 0.1 * p.ra;
    o[1] = 0.4 * Math.sin(2 * tk) + p.uy * 0.1 * p.ra;
    o[2] = 0.6 * Math.sin(tk) + p.uz * 0.1 * p.ra;
    o[3] = 0.1 + 0.9 * Math.pow(1 - p.ra, 2);
  },
  tornado(p, t, o) {
    const hh = frac(t * 0.35 + p.ra);
    const rad = 0.06 + 0.95 * Math.pow(hh, 1.4);
    const ang = p.rc * TAU + t * (2 / (0.4 + hh));
    o[0] = Math.cos(ang) * rad;
    o[1] = -0.95 + 1.9 * hh;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.3 + 0.7 * hh;
  },
  wormhole(p, t, o) {
    const ss = frac(p.ra + t * 0.08);
    const zz = 2 * ss - 1;
    const rad = 0.22 + 0.75 * zz * zz;
    const ang = p.rb * TAU + t * (0.8 / (0.3 + rad));
    o[0] = Math.cos(ang) * rad;
    o[1] = zz;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.35 + 0.65 * zz * zz;
  },
  pulsar(p, t, o) {
    if (p.rc < 0.14) {
      o[0] = p.ux * 0.14; o[1] = p.uy * 0.14; o[2] = p.uz * 0.14;
      o[3] = 0.9 + 0.1 * Math.sin(t * 9 + p.ra * 30);
    } else {
      const al = t * 1.6;
      const sg = p.ra < 0.5 ? 1 : -1;
      const dist = 1.4 * p.rb;
      const lat1 = p.uy * 0.08 * dist;
      const lat2 = p.ux * 0.08 * dist;
      o[0] = sg * Math.sin(al) * dist + Math.cos(al) * lat1;
      o[1] = sg * Math.cos(al) * dist - Math.sin(al) * lat1;
      o[2] = lat2;
      o[3] = (1 - 0.5 * p.rb) * (0.7 + 0.3 * Math.sin(t * 20 + p.ra * 30));
    }
  },
  snowfall(p, t, o) {
    const fl = frac(p.ra + t * (0.05 + 0.07 * p.rb));
    o[1] = 1 - 2 * fl;
    const ang = p.rc * TAU + 0.25 * Math.sin(t * 0.7 + p.ra * 9);
    const rad = 0.97 * Math.sqrt(p.rb);
    o[0] = Math.cos(ang) * rad;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.45 + 0.55 * p.rb;
  },
  plasma(p, t, o) {
    const wv = 0.07 * Math.sin(3 * t + 6 * p.ux + 4 * p.uz) + 0.05 * Math.sin(5 * t + 8 * p.uy);
    const rad = 0.85 + 0.12 * p.rb + wv;
    o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
    o[3] = 0.45 + 0.3 * Math.sin(4 * t + 10 * p.ra) + 0.25 * p.rb;
  },
  ember(p, t, o) {
    const fl = frac(p.ra + t * (0.1 + 0.12 * p.rb));
    o[0] = (2 * p.rb - 1) * 0.5 + 0.1 * Math.sin(t * 2 + p.rc * TAU) * fl;
    o[1] = -0.95 + 1.9 * fl;
    o[2] = (2 * p.rc - 1) * 0.5 + 0.1 * Math.cos(t * 1.7 + p.ra * TAU) * fl;
    o[3] = (1 - fl) * (0.6 + 0.4 * Math.sin(t * 12 + p.ra * 40));
  },
  rain(p, t, o) {
    const fl = frac(p.ra + t * (0.6 + 0.4 * p.rb));
    o[0] = (2 * p.rb - 1) * 0.95 + 0.2 * (1 - 2 * fl);
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.95;
    o[3] = 0.25 + 0.75 * fl;
  },
  meteor_shower(p, t, o) {
    const g = Math.floor(p.rc * 6);
    const gx = frac(g * 0.618) * 2 - 1;
    const gz = frac(g * 0.382) * 2 - 1;
    const ph = frac(t * 0.35 + g / 6);
    const f = frac(ph - p.rb * 0.25);
    o[0] = 1.1 - 2.2 * f + 0.03 * p.ux;
    o[1] = 1.0 - 2.0 * f + 0.2 * gx;
    o[2] = gz * 0.9 + 0.03 * p.uz;
    o[3] = (1 - p.rb) * Math.sin(Math.PI * f);
  },
  fireflies(p, t, o) {
    const rad = 0.35 + 0.6 * p.ra;
    o[0] = p.ux * rad + 0.12 * Math.sin(t * 0.6 + p.rb * TAU);
    o[1] = p.uy * rad + 0.12 * Math.cos(t * 0.5 + p.rc * TAU);
    o[2] = p.uz * rad + 0.12 * Math.sin(t * 0.7 + p.ra * TAU);
    const pulse = Math.max(0, Math.sin(t * 1.5 + p.rc * TAU));
    o[3] = 0.05 + 0.95 * pulse * pulse * pulse * pulse;
  },
  bubbles(p, t, o) {
    const fl = frac(p.ra + t * (0.07 + 0.07 * p.rb));
    const rad = 0.2 + 0.7 * p.rc;
    const ang = p.rb * TAU + 0.6 * Math.sin(t * 0.8 + p.ra * TAU);
    o[0] = Math.cos(ang) * rad;
    o[1] = -0.95 + 1.9 * fl;
    o[2] = Math.sin(ang) * rad;
    o[3] = fl > 0.92 ? 0 : (0.35 + 0.65 * p.rb) * (0.7 + 0.3 * Math.sin(t * 3 + p.ra * TAU));
  },
  starfield(p, t, o) {
    const fl = frac(p.ra + t * (0.03 + 0.05 * p.rb));
    o[0] = (2 * fl - 1);
    o[1] = (2 * p.rb - 1) * 0.9;
    o[2] = (2 * p.rc - 1) * 0.9;
    o[3] = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + 2 * p.rc) + p.ra * TAU));
  },
  smoke(p, t, o) {
    const fl = frac(p.ra + t * (0.08 + 0.05 * p.rb));
    const ang = p.rb * TAU + 1.6 * fl + 0.25 * Math.sin(t * 0.7 + p.rc * TAU);
    const rad = (0.08 + 0.7 * fl) * (0.6 + 0.8 * p.rc);
    o[0] = Math.cos(ang) * rad;
    o[1] = -0.9 + 1.8 * fl;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.1 + 0.5 * Math.sin(Math.PI * fl);
  },
  confetti(p, t, o) {
    const fl = frac(p.ra + t * (0.05 + 0.06 * p.rb));
    o[0] = (2 * p.rb - 1) * 0.9 + 0.2 * Math.sin(t * 1.5 + p.rc * TAU);
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.9 + 0.15 * Math.cos(t * 1.1 + p.ra * TAU);
    o[3] = 0.25 + 0.75 * Math.abs(Math.cos(t * 4 + p.ra * 30));
  },
  quasar(p, t, o) {
    if (p.rc < 0.3) {
      // аккреционный диск, вращается
      const base = p.ra * TAU;
      const ang = base + t * 0.8;
      const r = 0.3 + 0.55 * p.rb;
      o[0] = Math.cos(ang) * r;
      o[1] = p.uy * 0.02;
      o[2] = Math.sin(ang) * r;
      o[3] = 0.5 + 0.5 * Math.sin(3 * base - t * 2);
    } else {
      // джеты вдоль оси Y
      const sg = p.ra < 0.5 ? 1 : -1;
      const s = frac(p.rb + t * 0.3);
      o[0] = p.ux * 0.03 * (0.5 + s);
      o[1] = sg * (0.05 + 0.95 * s);
      o[2] = p.uz * 0.03 * (0.5 + s);
      o[3] = (1 - s) * (0.7 + 0.3 * p.rc);
    }
  },
  eclipse(p, t, o) {
    const ang = p.ra * TAU;
    if (p.rc < 0.7) {
      // корона: лучи, мерцают
      const r = 0.55 + 0.4 * p.rb;
      o[0] = Math.cos(ang) * r;
      o[1] = Math.sin(ang) * r;
      o[2] = p.uz * 0.06;
      o[3] = 0.1 + 0.6 * Math.pow(Math.max(0, Math.sin(7 * ang + t * 1.5)), 2);
    } else {
      // кольцо у края диска луны, блик бегает по кругу
      o[0] = Math.cos(ang) * 0.42;
      o[1] = Math.sin(ang) * 0.42;
      o[2] = p.uz * 0.04;
      o[3] = Math.pow(Math.max(0, Math.cos(ang - t * 0.6)), 8);
    }
  },
  waterfall(p, t, o) {
    const fl = frac(p.ra + t * (0.25 + 0.2 * p.rc));
    o[0] = (2 * p.rb - 1) * 0.6 + 0.04 * Math.sin(t * 3 + p.ra * TAU);
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.25;
    o[3] = 0.35 + 0.65 * (1 - fl);
  },
  swarm(p, t, o) {
    const cxm = 0.5 * Math.sin(t * 0.7), czm = 0.5 * Math.cos(t * 0.5);
    const jit = 0.18 + 0.12 * p.ra;
    o[0] = cxm + jit * p.ux + 0.1 * Math.sin(t * 2 + p.rb * TAU);
    o[1] = 0.3 * Math.sin(t * 0.9) + jit * p.uy;
    o[2] = czm + jit * p.uz + 0.1 * Math.cos(t * 2 + p.rc * TAU);
    o[3] = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 + p.ra * TAU));
  },
  ocean_wave(p, t, o) {
    const x = 2 * p.rb - 1, z = 2 * p.rc - 1;
    const y = 0.22 * Math.sin(3 * x - 2 * t) + 0.14 * Math.sin(4 * z + 1.3 * t)
      + 0.08 * Math.sin(5 * (x + z) - 3 * t);
    o[0] = x * 0.95; o[1] = y - 0.45; o[2] = z * 0.95;
    o[3] = 0.3 + 0.7 * Math.max(0, Math.min(1, y * 2 + 0.5));
  },
  storm(p, t, o) {
    const fl = frac(p.ra + t * (0.9 + 0.5 * p.rb));
    const flash = Math.pow(Math.max(0, Math.sin(t * 0.9)), 30);
    o[0] = (2 * p.rb - 1) * 0.95 + 0.35 * (1 - 2 * fl);
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.95;
    o[3] = 0.2 + 0.5 * fl + 0.8 * flash;
  },
  dust_ring(p, t, o) {
    if (p.rc < 0.12) {
      // планета в центре
      o[0] = p.ux * 0.3; o[1] = p.uy * 0.3; o[2] = p.uz * 0.3;
      o[3] = 0.5 + 0.5 * p.rb;
    } else {
      const rad = 0.55 + 0.4 * p.ra;
      const ang = p.rb * TAU + t * (0.9 / Math.sqrt(rad));
      o[0] = Math.cos(ang) * rad;
      o[1] = (p.rc - 0.5) * 0.06;
      o[2] = Math.sin(ang) * rad;
      o[3] = 0.4 + 0.6 * Math.abs(Math.sin(ang * 3 + p.ra * 6));
    }
  },
  double_helix(p, t, o) {
    const y = (2 * p.ra - 1) * 0.95;
    const ang0 = 2.6 * Math.PI * y + t;
    if (p.rc < 0.7) {
      // две нити
      const a = ang0 + (p.rb < 0.5 ? 0 : Math.PI);
      o[0] = Math.cos(a) * 0.45; o[1] = y; o[2] = Math.sin(a) * 0.45;
      o[3] = 0.55 + 0.45 * Math.sin(a);
    } else {
      // перемычка между нитями
      const pos = 2 * p.rb - 1;
      o[0] = Math.cos(ang0) * 0.45 * pos; o[1] = y; o[2] = Math.sin(ang0) * 0.45 * pos;
      o[3] = 0.2;
    }
  },
  portal(p, t, o) {
    const ang = p.ra * TAU;
    if (p.rc < 0.4) {
      // рама портала
      o[0] = Math.cos(ang) * 0.9; o[1] = Math.sin(ang) * 0.9; o[2] = 0;
      o[3] = 0.6 + 0.4 * Math.sin(3 * ang - t * 3);
    } else {
      // внутри: закрученная воронка
      const rad = 0.85 * Math.sqrt(p.rb);
      const a = ang + t * 1.2 * (1.2 - rad) + 2.5 * rad;
      o[0] = Math.cos(a) * rad; o[1] = Math.sin(a) * rad;
      o[2] = 0.1 * Math.sin(t + p.rb * TAU);
      o[3] = 0.15 + 0.6 * (1 - rad);
    }
  },
  shockwave(p, t, o) {
    const ph = frac(t * 0.4 + Math.floor(p.ra * 3) / 3);
    const rad = 0.05 + 0.95 * ph;
    o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
    o[3] = 0.1 + 0.9 * Math.pow(1 - ph, 2) * (0.6 + 0.4 * p.rb);
  },
  firework(p, t, o) {
    const g = Math.floor(p.rc * 4);
    const ph = frac(t * 0.35 + g * 0.25);
    const bx = (frac(g * 0.618) * 2 - 1) * 0.6;
    const by = 0.1 + 0.5 * frac(g * 0.382);
    const r = ph * (0.3 + 0.6 * p.rb);
    o[0] = bx + p.ux * r;
    o[1] = by + p.uy * r - 0.6 * ph * ph;
    o[2] = p.uz * r;
    o[3] = (1 - ph) * (0.5 + 0.5 * p.ra);
  },
  magnetic(p, t, o) {
    const L = 0.35 + 0.55 * p.ra;
    const s = frac(p.rb + t * 0.12);
    const lam = (2 * s - 1) * 1.25;
    const R = L * Math.cos(lam) * Math.cos(lam);
    const phi = p.rc * TAU;
    const xm = R * Math.cos(lam);
    o[0] = xm * Math.cos(phi);
    o[1] = R * Math.sin(lam);
    o[2] = xm * Math.sin(phi);
    o[3] = 0.2 + 0.8 * Math.abs(Math.sin(lam));
  },
  blizzard(p, t, o) {
    const fl = frac(p.ra + t * (0.18 + 0.16 * p.rb));
    const gust = Math.sin(t * 1.4 + p.rc * 6);
    o[0] = (2 * p.rb - 1) * 0.95 + 0.4 * (1 - 2 * fl) + 0.08 * gust;
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.95 + 0.1 * Math.sin(t * 1.1 + p.ra * 12);
    o[3] = 0.5 + 0.5 * p.rb;
  },
  sandstorm(p, t, o) {
    const fl = frac(p.ra + t * (0.45 + 0.35 * p.rb));
    o[0] = -1.1 + 2.2 * fl;
    o[1] = -0.85 + 0.65 * p.rb + 0.06 * Math.sin(t * 4 + p.ra * 30 + fl * 12);
    o[2] = (2 * p.rc - 1) * 0.9 + 0.08 * Math.sin(t * 3 + p.rb * 20);
    o[3] = 0.15 + 0.35 * p.rc + 0.25 * (1 - fl);
  },
  cherry_blossom(p, t, o) {
    const fl = frac(p.ra + t * (0.06 + 0.05 * p.rb));
    o[0] = (2 * p.rb - 1) * 0.95 + 0.25 * Math.sin(t * 1.2 + p.ra * TAU + fl * 6);
    o[1] = 1 - 2 * fl;
    o[2] = (2 * p.rc - 1) * 0.95 + 0.2 * Math.cos(t + p.rc * TAU);
    o[3] = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + p.ra * 40));
  },
  solar_flare(p, t, o) {
    if (p.rc < 0.7) {
      const rad = 0.55 + 0.03 * Math.sin(4 * t + 6 * p.ux + 4 * p.uz);
      o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
      o[3] = 0.65 + 0.35 * p.rb;
    } else {
      const s = frac(p.ra + t * 0.2);
      const r = 0.55 + 0.5 * s;
      o[0] = p.ux * r; o[1] = p.uy * r; o[2] = p.uz * r;
      o[3] = (1 - s) * (0.7 + 0.3 * p.rc);
    }
  },
  binary_star(p, t, o) {
    const isA = p.rc < 0.5;
    const a = t * 0.9 + (isA ? 0 : Math.PI);
    const cx = Math.cos(a) * 0.55;
    const cz = Math.sin(a) * 0.55;
    const cy = 0.18 * Math.sin(2 * a + t * 0.5);
    const r = 0.05 + 0.15 * p.ra;
    o[0] = cx + p.ux * r;
    o[1] = cy + p.uy * r;
    o[2] = cz + p.uz * r;
    o[3] = (1 - p.ra * 0.7) * (isA ? 0.85 + 0.15 * Math.sin(t * 3) : 0.7 + 0.3 * Math.sin(t * 2 + 2));
  },
  asteroid_belt(p, t, o) {
    const rad = 0.6 + 0.38 * p.ra;
    const a = p.rb * TAU + t * (0.7 / (0.4 + rad));
    o[0] = Math.cos(a) * rad;
    o[1] = (p.rc - 0.5) * 0.14 + 0.02 * Math.sin(t * 2 + p.ra * 20);
    o[2] = Math.sin(a) * rad;
    const clump = 0.5 + 0.5 * Math.sin(6 * p.rb * TAU + t * 0.4);
    o[3] = 0.25 + 0.75 * clump * (0.5 + 0.5 * p.rc);
  },
  campfire(p, t, o) {
    if (p.rc < 0.22) {
      o[0] = (2 * p.rb - 1) * 0.7;
      o[1] = -0.85 + 0.06 * p.ra;
      o[2] = (2 * p.ra - 1) * 0.12;
      o[3] = 0.25 + 0.25 * p.rb;
    } else {
      const fl = frac(p.ra + t * (0.55 + 0.45 * p.rb));
      const w = 0.42 * (1 - fl) + 0.04;
      o[0] = p.ux * w + 0.1 * Math.sin(t * 5 + p.ra * 25) * fl;
      o[1] = -0.85 + 1.15 * fl;
      o[2] = p.uz * w + 0.1 * Math.cos(t * 4.2 + p.rb * 25) * fl;
      o[3] = (1 - fl) * (0.75 + 0.25 * Math.sin(t * 11 + p.ra * 40));
    }
  },
  whirlpool(p, t, o) {
    const hh = frac(p.ra + t * 0.22);
    const rad = 0.08 + 0.88 * (1 - hh);
    const ang = p.rb * TAU - t * (1.5 + 2 * hh) + 4 * (1 - hh);
    o[0] = Math.cos(ang) * rad;
    o[1] = 0.95 - 1.9 * hh;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.35 + 0.5 * hh;
  },
  shooting_star(p, t, o) {
    const g = Math.floor(p.rc * 5);
    const ph = frac(t * 0.25 + g / 5);
    const f = frac(ph - p.rb * 0.3);
    o[0] = 1.1 - 2.2 * f + (p.ra - 0.5) * 0.05;
    o[1] = 1.0 - 2.0 * f + (p.rb - 0.5) * 0.1;
    o[2] = frac(g * 0.618) * 1.6 - 0.8 + (p.ra - 0.5) * 0.05;
    o[3] = Math.pow(1 - p.rb, 2) * (0.3 + 0.7 * Math.sin(Math.PI * f));
  },
  bokeh(p, t, o) {
    o[0] = (2 * p.ra - 1) * 0.9 + 0.15 * Math.sin(t * 0.5 + p.rb * TAU);
    o[1] = (2 * p.rb - 1) * 0.9 + 0.15 * Math.cos(t * 0.4 + p.rc * TAU);
    o[2] = (2 * p.rc - 1) * 0.9;
    o[3] = 0.2 + 0.8 * Math.pow(Math.max(0, Math.sin(t * 0.9 + p.ra * TAU)), 2);
  },
  // ---------- новые особые ----------
  warp_speed(p, t, o) {
    const fl = frac(p.ra + t * (0.15 + 0.25 * p.rb));
    const a = p.rc * TAU;
    const rad = 0.04 + 0.95 * fl * fl;
    o[0] = Math.cos(a) * rad;
    o[1] = Math.sin(a) * rad;
    o[2] = 2 * fl - 1;
    o[3] = 0.1 + 0.9 * fl;
  },
  torus_flow(p, t, o) {
    const R = 0.62, r = 0.3;
    const v = p.ra * TAU + t * (0.9 + 0.4 * p.rb);
    const u = p.rc * TAU + t * 0.25;
    const rr = R + r * Math.cos(v);
    o[0] = rr * Math.cos(u);
    o[1] = r * Math.sin(v);
    o[2] = rr * Math.sin(u);
    o[3] = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(v));
  },
  heart_beat(p, t, o) {
    const tt = p.ra * TAU;
    const hx = 16 * Math.pow(Math.sin(tt), 3) / 18;
    const hy = (13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt) + 2.5) / 18;
    const beat = 1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 5)), 6);
    const outline = p.rc < 0.55;
    const f = outline ? 1 : Math.sqrt(p.rb) * 0.9;
    o[0] = hx * f * beat;
    o[1] = hy * f * beat;
    o[2] = p.uz * 0.06;
    o[3] = outline ? 0.75 + 0.25 * Math.sin(t * 5 + p.rb * TAU) : 0.12 + 0.18 * p.rb;
  },
  lightning_arc(p, t, o) {
    const g = Math.floor(p.rc * 5);
    const x = t * 2.2 + g * 0.61;
    const ev = Math.floor(x);
    const ph = x - ev;
    const bx = (hash1(ev * 3.1 + g * 7.7) * 2 - 1) * 0.8;
    const bz = (hash1(ev * 5.3 + g * 1.9) * 2 - 1) * 0.8;
    const j = Math.floor(p.ra * 16);
    const jx = (hash1(ev * 13.7 + j * 2.3 + g * 5.1) * 2 - 1) * 0.12;
    const jz = (hash1(ev * 9.1 + j * 4.7 + g * 3.3) * 2 - 1) * 0.12;
    o[0] = bx + jx;
    o[1] = 0.95 - 1.9 * p.ra;
    o[2] = bz + jz;
    const flash = ph < 0.3 ? 1 - ph / 0.3 : 0;
    o[3] = 0.05 + flash * (0.6 + 0.4 * p.rb);
  },
  orbit_trails(p, t, o) {
    if (p.rb < 0.08) {
      // ядро в центре
      o[0] = p.ux * 0.12; o[1] = p.uy * 0.12; o[2] = p.uz * 0.12;
      o[3] = 0.9;
      return;
    }
    const g = Math.floor(p.rc * 4);
    const R = 0.3 + 0.2 * g;
    const inc = 0.2 + 0.25 * g;
    const head = t * (0.9 / Math.sqrt(R)) + g * 1.7;
    const a = head - p.ra * 1.2;
    o[0] = Math.cos(a) * R;
    o[1] = Math.sin(a) * R * Math.sin(inc);
    o[2] = Math.sin(a) * R * Math.cos(inc);
    o[3] = 0.1 + 0.9 * Math.pow(1 - p.ra, 2);
  },
  ripple_pool(p, t, o) {
    const g = Math.floor(p.rc * 5);
    if (g === 0) {
      // поверхность воды: редкие точки
      o[0] = (2 * p.ra - 1) * 0.9; o[1] = -0.5; o[2] = (2 * p.rb - 1) * 0.9;
      o[3] = 0.08;
      return;
    }
    const cxm = (hash1(g * 3.1) * 2 - 1) * 0.45;
    const czm = (hash1(g * 7.3) * 2 - 1) * 0.45;
    const ph = frac(t * 0.3 + g * 0.23);
    const R = 0.05 + 0.75 * ph;
    const a = p.ra * TAU;
    o[0] = cxm + Math.cos(a) * R;
    o[1] = -0.5 + 0.03 * Math.sin(R * 18 - t * 6) * (1 - ph);
    o[2] = czm + Math.sin(a) * R;
    o[3] = Math.pow(1 - ph, 1.5) * (0.5 + 0.5 * p.rb);
  },
  smoke_rings(p, t, o) {
    const g = Math.floor(p.rc * 5);
    const ph = frac(t * 0.15 + g * 0.2);
    const a = p.ra * TAU;
    const R = (0.25 + 0.3 * ph) + (p.rb - 0.5) * 0.03;
    o[0] = Math.cos(a) * R;
    o[1] = -0.9 + 1.8 * ph + 0.03 * Math.sin(a * 3 + t);
    o[2] = Math.sin(a) * R;
    o[3] = Math.sin(Math.PI * ph) * (0.5 + 0.5 * p.rb);
  },
  sparkler(p, t, o) {
    const fl = frac(p.ra + t * (0.6 + 0.4 * p.rb));
    const te = t - fl * 0.9; // момент рождения искры
    const a = te * 1.3;
    const sx = Math.cos(a) * 0.55, sz = Math.sin(a) * 0.55;
    const sy = 0.15 * Math.sin(te * 2.1);
    o[0] = sx + p.ux * 0.22 * fl;
    o[1] = sy + p.uy * 0.22 * fl - 0.25 * fl * fl;
    o[2] = sz + p.uz * 0.22 * fl;
    o[3] = (1 - fl) * (0.6 + 0.4 * p.rc);
  },
  lissajous_dust(p, t, o) {
    const th = p.ra * TAU + t * 0.25;
    o[0] = 0.9 * Math.sin(3 * th + t * 0.3) + 0.04 * p.ux;
    o[1] = 0.9 * Math.sin(2 * th) + 0.04 * p.uy;
    o[2] = 0.9 * Math.cos(5 * th) + 0.04 * p.uz;
    o[3] = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2 + p.rb * TAU)), 2);
  },
  medusa_bloom(p, t, o) {
    const pulse = 1 + 0.1 * Math.sin(t * 3);
    if (p.rc >= 0.5) {
      // купол: phi от вершины (0) до края (π/2)
      const phi = p.rb * Math.PI * 0.5;
      const rad = 0.55 * Math.sin(phi) * pulse;
      const a = p.ra * TAU;
      o[0] = Math.cos(a) * rad;
      o[1] = 0.3 + 0.45 * Math.cos(phi) * pulse;
      o[2] = Math.sin(a) * rad;
      o[3] = (0.35 + 0.65 * Math.sin(phi)) * (0.8 + 0.2 * Math.sin(t * 3));
    } else {
      // щупальца: свисают от края купола, волнуются
      const s = Math.floor(p.ra * 8);
      const a0 = (s / 8) * TAU;
      const len = p.rb;
      const rad = 0.5 * (1 - 0.3 * len);
      const wv = 0.08 * len * Math.sin(len * 9 - t * 3 + s);
      o[0] = Math.cos(a0) * rad + wv;
      o[1] = 0.3 - 1.2 * len;
      o[2] = Math.sin(a0) * rad + wv * 0.5;
      o[3] = (1 - len) * 0.7 + 0.15;
    }
  },
};
function renderShared(st, env) {
  const { cx, cy, scale, dt, speed, dir } = env;
  st.animT += dt * speed * dir;
  st.spinY += 0.5 * speed * dt * dir;
  const spC = Math.cos(st.spinY), spS = Math.sin(st.spinY);
  const fn = SHARED[st.name], o = st.buf, t = st.animT;
  for (let k = 0; k < st.NP; k++) {
    fn(st.P[k], t, o);
    // наклон (ось X), затем вращение вокруг Y
    const y1 = o[1] * TILT_C - o[2] * TILT_S;
    const z1 = o[1] * TILT_S + o[2] * TILT_C;
    const x2 = o[0] * spC + z1 * spS;
    const z2 = -o[0] * spS + z1 * spC;
    const sx = Math.round(cx + x2 * scale * 1.8);
    const sy = Math.round(cy + y1 * scale * 0.9);
    const lv = Math.max(0, Math.min(1, o[3]));
    plot(env, sx, sy, z2, PAL[Math.round(lv * (PAL.length - 1))]);
  }
}
