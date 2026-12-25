// Особые фигуры (частицы). Порт из cube.ps1: та же математика, те же символы.
// blackhole и galaxy - со своим состоянием (как в ps1). Остальные - общая система (SHARED).
import { EXTRA_SHARED } from './particles-extra.js';
const TAU = Math.PI * 2;
const PAL = '.:-=+*#@';
const TILT_C = Math.cos(0.38), TILT_S = Math.sin(0.38);
const frac = v => v - Math.floor(v);
// детерминированный псевдослучайный 0..1 по целому n (для повторяемых событий)
const hash1 = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
export const PARTICLE_NAMES = [
  'blackhole', 'blackhole_deep', 'galaxy',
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
  'supernova_ring', 'plasma_sheet', 'vortex_funnel', 'jelly_swarm', 'bubble_column',
  'comet_swarm', 'rainbow_arc', 'geyser', 'aurora_curtain', 'pulsar_beams',
  'eclipse_corona', 'meteor_tail', 'galaxy_collision', 'spark_shower', 'foam_wave',
  'fire_tornado', 'ice_crystal', 'neon_wave', 'dna_spiral', 'star_pulse',
  'moon_orbit', 'saturn_rings', 'rocket_exhaust', 'comet_cloud', 'plasma_vortex',
  'sand_fall', 'autumn_leaves', 'snowfall_ring', 'fireflies_field', 'heartbeat_wave',
  'pulse_grid', 'atom_cloud', 'electron_beam', 'photon_stream', 'black_hole_jet',
  'wormhole_tunnel', 'nebula_bubbles', 'rain_spiral', 'storm_cloud', 'candle_flame',
  'liquid_sphere', 'jellyfish_pulse', 'flower_petals', 'butterfly_flock', 'spiral_staircase',
  'tunnel_rings', 'cube_wave', 'torus_knot_dust', 'heart_particles', 'snow_globe',
  'wind_swirl', 'rainbow_spiral', 'hologram_grid', 'circuit_trace', 'data_stream',
  'scan_beam', 'gravity_lens', 'solar_wind', 'moons_field', 'phoenix_feathers',
  'dragon_breath', 'magic_portal', 'ghost_trail', 'fire_bird', 'stardust_trail',
  // 100 новых особых фигур: космос, техника, природа, магия
  'pulsar_wind', 'magnetar_field', 'neutron_star', 'red_giant', 'white_dwarf',
  'protostar', 'stellar_nursery', 'dark_nebula', 'crab_nebula', 'ring_nebula',
  'helix_nebula', 'planetary_nebula', 'solar_prominence', 'sunspot_cycle', 'aurora_oval',
  'zodiacal_dust', 'kuiper_belt', 'oort_cloud', 'comet_ion_tail', 'asteroid_impact',
  'impact_sparks', 'gas_giant', 'ice_giant', 'lava_planet', 'ocean_planet',
  'tidal_locked', 'rogue_planet', 'exoplanet_transit', 'binary_pulsar', 'triple_star',
  'globular_cluster', 'open_cluster', 'dark_matter_halo', 'cosmic_web', 'cosmic_string',
  'bar_galaxy', 'spiral_arms', 'ring_galaxy', 'quasar_plume', 'blazar_beam',
  'gamma_burst', 'gravity_wave',
  'warp_bubble', 'hyperdrive_ring', 'energy_shield', 'force_field', 'plasma_cannon',
  'laser_array', 'ion_drive', 'tesla_coil', 'quantum_foam', 'particle_accelerator',
  'hologram_planet', 'drone_swarm', 'nanobot_cloud', 'fusion_core', 'antimatter_ring',
  'singularity_pulse', 'tachyon_stream', 'subspace_rift', 'photon_torus', 'data_constellation',
  'neural_spark', 'circuit_heart', 'reactor_core', 'gyroscope_rig', 'drone_lattice',
  'ion_thruster',
  'monsoon', 'dust_devil', 'hailstorm', 'fog_bank', 'rainbow_mist',
  'lightning_web', 'volcano_plume', 'lava_fountain', 'geyser_field', 'coral_bloom',
  'plankton_glow', 'dandelion_seed', 'pollen_wind', 'maple_seeds', 'koi_vortex',
  'moth_swarm', 'firefly_lantern', 'butterfly_wing', 'squid_glide', 'seahorse_drift',
  'kelp_forest', 'leaf_storm',
  'magic_carpet', 'rune_explosion', 'potion_smoke', 'spell_circle', 'phoenix_egg',
  'dragon_scales', 'crystal_growth', 'alchemy_circle', 'star_chart', 'rune_shield',
];
export function createParticles(name, rnd = Math.random) {
  const st = { name, rnd, NP: 0, bhAngle: 0, animT: 0, spinY: 0 };
  if (name === 'blackhole') initBlackhole(st);
  else if (name === 'blackhole_deep') initBlackholeDeep(st);
  else if (name === 'galaxy') initGalaxy(st);
  else initShared(st);
  return st;
}
export function renderParticles(st, env) {
  // как в ps1: bhAngle обновляется для всех особых фигур
  st.bhAngle += 0.35 * env.speed * env.dt * env.dir;
  if (st.name === 'blackhole') renderBlackhole(st, env);
  else if (st.name === 'blackhole_deep') renderBlackholeDeep(st, env);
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
// ---------- детальная чёрная дыра: вид по диагонали ----------
// Аккреционный диск в 3D, тень, линзированная дуга над тенью, фотонное кольцо, джеты и звёзды фона.
const BH_PITCH = 0.62;               // наклон камеры к плоскости диска
const BH_ROLL = 0.3;                 // поворот кадра: взгляд «по диагонали»
const BH_CP = Math.cos(BH_PITCH), BH_SP = Math.sin(BH_PITCH);
const BH_RC = Math.cos(BH_ROLL), BH_RS = Math.sin(BH_ROLL);
function initBlackholeDeep(st) {
  const r = st.rnd;
  const disk = [], jet = [], beam = [], ring = [], stars = [];
  const ND = 980, NJ = 120, NB = 140, NR = 90, NST = 150;
  for (let k = 0; k < ND; k++) {
    const rad = 0.2 + Math.pow(r(), 1.4) * 0.85;
    const arm = k % 6;
    disk.push({
      rad,
      th: arm * (TAU / 6) + rad * 7.8 + (r() - 0.5) * (0.3 + 0.75 * rad),
      sp: 0.9 + r() * 0.2,
      y: (r() - 0.5) * (0.01 + 0.055 * rad),
      br: r(),
    });
  }
  for (let k = 0; k < NJ; k++) {
    jet.push({
      y: 0.24 + Math.pow(r(), 1.5) * 0.7,
      dir: k % 2 === 0 ? 1 : -1,
      a: r() * TAU,
      w: Math.sqrt(r()),
      ln: 0.35 + r() * 0.65,
    });
  }
  for (let k = 0; k < NB; k++) {
    const top = k % 2 === 0;
    const u = r();
    const layer = Math.pow(r(), 0.7);
    beam.push({
      a: top ? 0.06 + 0.88 * u : Math.PI + 0.16 + 0.68 * u,
      rad: top ? 0.225 + layer * 0.095 : 0.215 + layer * 0.045,
      br: (top ? 1 : 0.7) * (1 - layer * 0.55) * (0.55 + 0.45 * r()),
      sp: 0.6 + r() * 0.8,
    });
  }
  for (let k = 0; k < NR; k++) {
    ring.push({ a: (k / NR) * TAU, rad: 0.208 + r() * 0.012 });
  }
  for (let k = 0; k < NST; k++) {
    const sx = (r() - 0.5) * 2.8;
    const sy = (r() - 0.5) * 2.6;
    if (Math.hypot(sx, sy) < 0.26) continue; // не светим сквозь тень
    stars.push({ sx, sy, br: r(), tw: r() * TAU });
  }
  Object.assign(st, { disk, jet, beam, ring, stars, NP: ND + NJ + NB + NR + stars.length });
}
function renderBlackholeDeep(st, env) {
  const { cx, cy, scale, dt, speed, dir } = env;
  const { disk, jet, beam, ring, stars } = st;
  const X = 1.8 * scale, Y = 0.9 * scale;
  const dtS = dt * speed * dir;
  st.animT += dtS;
  // звёзды фона
  for (let k = 0; k < stars.length; k++) {
    const s = stars[k];
    const tw = 0.6 + 0.4 * Math.sin(st.animT * 1.4 + s.tw);
    const sx = Math.round(cx + s.sx * X);
    const sy = Math.round(cy + s.sy * Y);
    const ch = s.br > 0.82 ? '+' : (s.br > 0.5 ? ':' : '.');
    plot(env, sx, sy, -9 + tw * 0.01, ch);
  }
  // аккреционный диск
  const rSh = 0.19;
  const spin = Math.floor(st.bhAngle * 6);
  for (let k = 0; k < disk.length; k++) {
    const d = disk[k];
    const om = 2.6 / (0.16 + d.rad * Math.sqrt(d.rad));
    d.th += om * dtS;
    d.rad -= 0.016 * dtS * d.sp;
    if (d.rad < rSh + 0.006) {
      d.rad = 0.93 + st.rnd() * 0.1;
      d.th = st.rnd() * TAU;
      d.sp = 0.9 + st.rnd() * 0.2;
      d.br = st.rnd();
      d.y = (st.rnd() - 0.5) * (0.01 + 0.055 * d.rad);
    }
    const x = Math.cos(d.th) * d.rad;
    const z = Math.sin(d.th) * d.rad;
    // наклон камеры (X), затем поворот кадра (roll)
    const yv = d.y * BH_CP - z * BH_SP;
    const zv = d.y * BH_SP + z * BH_CP;
    const ux = x * BH_RC - yv * BH_RS;
    const uy = x * BH_RS + yv * BH_RC;
    if (zv < 0 && ux * ux + uy * uy < 0.04) continue; // тень закрывает дальнюю сторону диска
    const sx = Math.round(cx + ux * X);
    const sy = Math.round(cy + uy * Y);
    const dop = 0.5 + 0.5 * Math.cos(d.th);          // приближающаяся сторона ярче
    const inner = Math.max(0, 1.15 - d.rad);
    let b = (0.22 + 1.25 * inner) * (0.35 + 0.65 * dop) * (0.75 + 0.25 * d.br);
    b += 0.08 * Math.sin(d.th * 7 - st.animT * 3);
    let ch;
    if (d.rad < 0.245) {
      const hot = (k + spin) % 3;
      ch = hot === 0 ? '@' : (hot === 1 ? '#' : '0');
    } else {
      ch = PAL[Math.max(0, Math.min(PAL.length - 1, Math.round(b * (PAL.length - 1))))];
    }
    plot(env, sx, sy, zv, ch);
  }
  // джеты вдоль полюсов
  for (let k = 0; k < jet.length; k++) {
    const j = jet[k];
    j.y += 0.22 * dtS * j.ln;
    if (j.y > 0.95) { j.y = 0.24; j.a = st.rnd() * TAU; }
    const y = j.dir * j.y;
    const spread = 0.012 + 0.085 * Math.pow(j.y - 0.2, 1.25);
    const a = j.a + j.y * 3.5 - st.animT * 1.6 * j.dir;
    const rad = spread * j.w;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    const yv = y * BH_CP - z * BH_SP;
    const zv = y * BH_SP + z * BH_CP;
    const ux = x * BH_RC - yv * BH_RS;
    const uy = x * BH_RS + yv * BH_RC;
    if (zv < 0 && ux * ux + uy * uy < 0.036 && j.y < 0.6) continue; // тень закрывает дальний джет
    const sx = Math.round(cx + ux * X);
    const sy = Math.round(cy + uy * Y);
    const b = Math.max(0.05, 0.9 - (j.y - 0.24) * 0.75) * j.ln;
    plot(env, sx, sy, zv, b > 0.45 ? '|' : (b > 0.22 ? ':' : '.'));
  }
  // линзированная дуга диска: свет далёкой стороны огибает тень
  for (let k = 0; k < beam.length; k++) {
    const b = beam[k];
    const a = b.a + Math.sin(st.animT * 0.4 + k) * 0.04 + st.bhAngle * 0.15;
    const sx = Math.round(cx + Math.cos(a) * b.rad * X);
    const sy = Math.round(cy + Math.sin(a) * b.rad * Y);
    const lv = Math.max(0, Math.min(1, b.br * (0.8 + 0.2 * Math.sin(a * 9 + st.animT * 2))));
    plot(env, sx, sy, 0.4, PAL[1 + Math.round(lv * (PAL.length - 2))]);
  }
  // фотонное кольцо у края тени
  for (let k = 0; k < ring.length; k++) {
    const q = ring[k];
    const a = q.a + st.bhAngle * 0.6;
    const sx = Math.round(cx + Math.cos(a) * q.rad * X);
    const sy = Math.round(cy + Math.sin(a) * q.rad * Y);
    const hot = (k + Math.floor(st.bhAngle * 8)) % 5 === 0;
    plot(env, sx, sy, 0.55, hot ? '@' : (k % 2 ? '0' : '1'));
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
  // ---------- ещё особые ----------
  supernova_ring(p, t, o) {
    const ph = frac(t / 3 + p.ra);
    const rad = 0.05 + 1.05 * ph;
    const a = p.rc * TAU;
    o[0] = Math.cos(a) * rad;
    o[1] = (p.rb - 0.5) * 0.12 * (1 - ph);
    o[2] = Math.sin(a) * rad;
    o[3] = (1 - ph) * (0.6 + 0.4 * p.rb);
  },
  plasma_sheet(p, t, o) {
    const x = (2 * p.ra - 1) * 0.95, z = (2 * p.rb - 1) * 0.95;
    const y = 0.18 * Math.sin(4 * x + t * 1.5) + 0.14 * Math.cos(3 * z - t * 1.2)
      + 0.1 * Math.sin(5 * (x + z) + t * 2);
    o[0] = x; o[1] = y; o[2] = z;
    o[3] = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(6 * x + 4 * z + t * 3));
  },
  vortex_funnel(p, t, o) {
    const hh = p.ra;
    const rad = 0.1 + 0.9 * Math.pow(hh, 1.6);
    const a = p.rb * TAU + t * (1.2 + 1.8 * (1 - hh)) + p.rc * 0.5;
    o[0] = Math.cos(a) * rad;
    o[1] = -0.9 + 1.8 * hh;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.2 + 0.8 * hh;
  },
  jelly_swarm(p, t, o) {
    const g = Math.floor(p.rc * 8);
    const cx = (hash1(g * 3.7) * 2 - 1) * 0.7;
    const cy = hash1(g * 5.1) * 1.2 - 0.6;
    const cz = (hash1(g * 8.3) * 2 - 1) * 0.7;
    const pulse = 0.12 + 0.09 * Math.sin(t * 2.2 + g * 1.3);
    o[0] = cx + Math.sin(t * 0.6 + g) * 0.25 + p.ux * pulse;
    o[1] = cy + Math.sin(t * 0.9 + g * 2) * 0.2 + p.uy * pulse;
    o[2] = cz + Math.cos(t * 0.5 + g) * 0.25 + p.uz * pulse;
    o[3] = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 + g * 1.3));
  },
  bubble_column(p, t, o) {
    const fl = frac(p.ra + t * (0.12 + 0.1 * p.rb));
    const rad = 0.35 * Math.sqrt(p.rb);
    const a = p.rc * TAU + t * 0.6 * (1 - fl);
    o[0] = Math.cos(a) * rad;
    o[1] = -0.95 + 1.9 * fl;
    o[2] = Math.sin(a) * rad;
    o[3] = (0.3 + 0.7 * p.rb) * (0.6 + 0.4 * Math.sin(t * 4 + p.ra * TAU));
  },
  comet_swarm(p, t, o) {
    const g = Math.floor(p.rc * 6);
    const tilt = hash1(g * 2.7) * 0.9;
    const tk = t * 0.8 + g * 1.3 - p.ra * 1.6;
    const R = 0.45 + 0.1 * g;
    const x = R * Math.cos(tk), z = R * Math.sin(tk);
    const y = 0.15 * Math.sin(2 * tk + g);
    o[0] = x + 0.06 * p.ux * p.ra;
    o[1] = y * Math.cos(tilt) - z * Math.sin(tilt) * 0.4 + 0.05 * p.uy;
    o[2] = z * Math.cos(tilt) + 0.06 * p.uz * p.ra;
    o[3] = 0.1 + 0.9 * Math.pow(1 - p.ra, 2);
  },
  rainbow_arc(p, t, o) {
    const band = p.rc;
    const a = Math.PI * (0.1 + 1.8 * p.ra);
    const rad = 0.55 + 0.35 * band;
    o[0] = Math.cos(a) * rad;
    o[1] = Math.sin(a) * rad * 0.85 - 0.45;
    o[2] = (p.rb - 0.5) * 0.18 + 0.05 * Math.sin(t * 2 + band * 8);
    o[3] = 0.55 + 0.45 * Math.sin(t * 1.5 + band * 12);
  },
  geyser(p, t, o) {
    const life = 2;
    let tau = t * 0.8 + p.ra * life;
    tau -= Math.floor(tau / life) * life;
    const a = p.rc * TAU;
    const sp = 0.25 + 0.35 * p.rb;
    o[0] = Math.cos(a) * sp * tau;
    o[2] = Math.sin(a) * sp * tau;
    o[1] = -0.8 + 2.6 * tau - 0.7 * tau * tau;
    o[3] = (1 - tau / life) * (0.5 + 0.5 * p.rb);
  },
  aurora_curtain(p, t, o) {
    const x = (2 * p.ra - 1) * 0.95;
    const hh = p.rb;
    const y = -0.6 + 1.4 * hh;
    const z = 0.5 * Math.sin(2.5 * x + t * 1.1) + 0.15 * Math.sin(t * 0.7 + p.rc * 6)
      + 0.06 * (p.rc - 0.5);
    o[0] = x;
    o[1] = y + 0.06 * Math.sin(t * 2 + x * 4);
    o[2] = z;
    o[3] = 0.15 + 0.85 * hh * (0.6 + 0.4 * Math.sin(x * 6 + t * 2.3));
  },
  pulsar_beams(p, t, o) {
    if (p.rc < 0.1) {
      o[0] = p.ux * 0.1; o[1] = p.uy * 0.1; o[2] = p.uz * 0.1;
      o[3] = 0.95;
      return;
    }
    const al = t * 1.4;
    const sg = p.ra < 0.5 ? 1 : -1;
    const d = 0.2 + 1.1 * p.rb;
    o[0] = Math.sin(al) * d + 0.07 * (p.rc - 0.5);
    o[1] = sg * Math.cos(al) * d;
    o[2] = Math.cos(al) * d * 0.4;
    o[3] = (1 - 0.6 * p.rb) * (0.6 + 0.4 * Math.sin(t * 12));
  },
  eclipse_corona(p, t, o) {
    const a = p.ra * TAU;
    const sp = Math.pow(Math.abs(Math.cos(4 * a + t * 0.8)), 3);
    const rad = 0.32 + 0.68 * sp * p.rb;
    o[0] = Math.cos(a) * rad;
    o[1] = Math.sin(a) * rad;
    o[2] = p.uz * 0.12;
    o[3] = 0.2 + 0.8 * sp;
  },
  meteor_tail(p, t, o) {
    const g = Math.floor(p.rc * 5);
    const ph = frac(t * 0.3 + g * 0.2);
    const f = frac(ph - p.ra * 0.4);
    o[0] = -1 + 2 * f + 0.4 * (1 - f);
    o[1] = 0.9 - 1.2 * f + 0.3 * (1 - f);
    o[2] = (hash1(g * 4.3) * 2 - 1) * 0.7 + 0.04 * (p.rb - 0.5);
    o[3] = Math.pow(1 - p.ra, 1.5) * Math.sin(Math.PI * f);
  },
  galaxy_collision(p, t, o) {
    const side = p.rc < 0.5 ? 0 : 1;
    const rr = 0.08 + 0.55 * Math.pow(p.ra, 0.8);
    const arm = Math.floor(p.rb * 2);
    const base = side ? 0.55 : -0.55;
    const a = arm * Math.PI + rr * 7 + t * (side ? -0.9 : 0.9) + p.rc * 0.6;
    const ox = base + t * 0.04;
    o[0] = ox + Math.cos(a) * rr * 0.75;
    o[1] = (p.rb - 0.5) * 0.12 + 0.06 * Math.sin(a * 2 + t);
    o[2] = Math.sin(a) * rr * 0.75;
    o[3] = 0.2 + 0.8 * (1 - rr);
  },
  spark_shower(p, t, o) {
    const fl = frac(p.ra + t * (0.5 + 0.5 * p.rb));
    const a = p.rc * TAU;
    const sp = 0.15 + 0.3 * p.rb;
    o[0] = Math.cos(a) * sp * fl * 2 + 0.2 * Math.sin(t * 3 + p.ra * 20) * fl;
    o[1] = 0.9 - 1.8 * fl;
    o[2] = Math.sin(a) * sp * fl * 2;
    o[3] = (1 - fl) * (0.6 + 0.4 * Math.sin(t * 18 + p.ra * 30));
  },
  foam_wave(p, t, o) {
    const x = (2 * p.ra - 1) * 0.95, z = (2 * p.rb - 1) * 0.95;
    const crest = Math.max(0, Math.sin(3 * x + t));
    const y = 0.2 * Math.sin(3 * x + t) - 0.25 + 0.12 * Math.sin(4 * z - t * 0.8);
    o[0] = x;
    o[1] = y + 0.08 * crest * (p.rc - 0.5);
    o[2] = z;
    o[3] = 0.15 + 0.85 * crest * crest * (0.5 + 0.5 * p.rc);
  },
  fire_tornado(p, t, o) {
    const hh = frac(p.ra + t * 0.3);
    const rad = 0.08 + 0.8 * Math.pow(hh, 1.3);
    const a = p.rb * TAU + t * (3 / (0.5 + hh));
    o[0] = Math.cos(a) * rad * (0.8 + 0.2 * Math.sin(t * 9 + p.ra * 20));
    o[1] = -0.9 + 1.8 * hh;
    o[2] = Math.sin(a) * rad * (0.8 + 0.2 * Math.cos(t * 7 + p.rb * 20));
    o[3] = (0.3 + 0.7 * hh) * (0.6 + 0.4 * Math.sin(t * 14 + p.ra * 30));
  },
  ice_crystal(p, t, o) {
    const arm = Math.floor(p.rc * 6);
    const a = arm * TAU / 6;
    const len = p.ra;
    const side = Math.floor(p.rb * 3) - 1;
    const br = side * 0.25 * len;
    o[0] = Math.cos(a) * len - Math.sin(a) * br;
    o[1] = Math.sin(a) * len + Math.cos(a) * br;
    o[2] = (p.rb - 0.5) * 0.12;
    o[3] = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.5 + len * 8 + arm));
  },
  neon_wave(p, t, o) {
    const x = 2 * p.ra - 1;
    const y = 0.5 * Math.sin(x * 4 + t * 2);
    const z = 0.5 * Math.cos(x * 3 - t * 1.5);
    const k = 0.5 + 0.5 * Math.cos(x * 6 - t * 3);
    o[0] = x;
    o[1] = y + 0.35 * Math.sin(t + x * 2) * (p.rb - 0.5);
    o[2] = z + 0.35 * Math.cos(t + x * 2) * (p.rb - 0.5);
    o[3] = 0.2 + 0.8 * k;
  },
  dna_spiral(p, t, o) {
    const y = (2 * p.ra - 1) * 0.95;
    const a = y * 7 + t * 1.2;
    const r = 0.35;
    if (p.rc < 0.72) {
      const s = p.rb < 0.5 ? 0 : Math.PI;
      o[0] = Math.cos(a + s) * r; o[1] = y; o[2] = Math.sin(a + s) * r;
      o[3] = 0.5 + 0.5 * Math.sin(a + s);
    } else {
      const f = 2 * p.rb - 1;
      o[0] = Math.cos(a) * r * f; o[1] = y; o[2] = Math.sin(a) * r * f;
      o[3] = 0.25;
    }
  },
  star_pulse(p, t, o) {
    const w = 0.5 + 0.5 * Math.sin(3 * t + p.uy * 3 + p.ux * 2);
    const rad = 0.6 + 0.35 * w + 0.05 * Math.sin(t * 5 + p.ra * TAU);
    o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
    o[3] = 0.25 + 0.75 * w;
  },
  moon_orbit(p, t, o) {
    const g = Math.floor(p.rc * 4);
    const a = t * 0.7 + g * Math.PI / 2;
    const R = 0.55 + 0.15 * g;
    if (p.rb < 0.25) {
      const mr = 0.09;
      o[0] = Math.cos(a) * R + p.ux * mr;
      o[1] = p.uy * mr + 0.1 * Math.sin(t + g);
      o[2] = Math.sin(a) * R + p.uz * mr;
      o[3] = 0.85;
    } else {
      const la = p.ra * TAU;
      o[0] = Math.cos(a) * R + Math.cos(la) * 0.04;
      o[1] = 0.06 * Math.sin(la * 2 + t);
      o[2] = Math.sin(a) * R + Math.sin(la) * 0.04;
      o[3] = 0.25 + 0.3 * p.rb;
    }
  },
  saturn_rings(p, t, o) {
    if (p.rc < 0.25) {
      const rad = 0.28;
      o[0] = p.ux * rad; o[1] = p.uy * rad; o[2] = p.uz * rad;
      o[3] = 0.45 + 0.55 * p.rb;
    } else {
      const ring = Math.floor(p.rb * 4);
      const R = 0.45 + 0.12 * ring;
      const a = p.ra * TAU + t * (0.9 / Math.sqrt(R));
      const x = Math.cos(a) * R, z = Math.sin(a) * R;
      o[0] = x;
      o[1] = z * 0.35 + 0.04 * (p.rc - 0.5);
      o[2] = z * 0.94;
      o[3] = 0.35 + 0.6 * p.rc;
    }
  },
  rocket_exhaust(p, t, o) {
    const fl = frac(p.ra + t * (0.6 + 0.5 * p.rb));
    const spr = 0.05 + 0.5 * fl;
    const a = p.rc * TAU;
    o[0] = -0.2 - fl * 0.1 + Math.cos(a) * spr * 0.6;
    o[1] = 0.9 - 1.8 * fl;
    o[2] = Math.sin(a) * spr * 0.6;
    o[3] = (1 - fl) * (0.5 + 0.5 * p.rb);
  },
  comet_cloud(p, t, o) {
    const tk = t * 0.5;
    const hx = 0.7 * Math.cos(tk), hz = 0.5 * Math.sin(tk), hy = 0.25 * Math.sin(tk * 2);
    const f = p.ra;
    o[0] = hx + 0.5 * f * Math.cos(tk) + 0.12 * p.ux * (0.3 + f);
    o[1] = hy + 0.3 * f * Math.sin(tk * 2) + 0.12 * p.uy * (0.3 + f);
    o[2] = hz + 0.5 * f * Math.sin(tk) + 0.12 * p.uz * (0.3 + f);
    o[3] = 0.15 + 0.85 * Math.pow(1 - f, 2);
  },
  plasma_vortex(p, t, o) {
    const R = 0.6;
    const u = p.ra * TAU + t * 0.9;
    const v = p.rb * TAU - t * 1.7;
    const rr = R + 0.22 * Math.cos(v * 3 + u);
    o[0] = rr * Math.cos(u);
    o[1] = 0.22 * Math.sin(v) + 0.08 * Math.sin(2 * u + t);
    o[2] = rr * Math.sin(u);
    o[3] = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(v + u * 2));
  },
  sand_fall(p, t, o) {
    const fl = frac(p.ra + t * (0.4 + 0.3 * p.rb));
    const x = (p.rb - 0.5) * 0.35 + 0.1 * Math.sin(t * 1.5 + fl * 6);
    const z = (p.rc - 0.5) * 0.12;
    o[0] = x;
    o[1] = 1 - 2 * fl;
    o[2] = z + 0.1 * Math.cos(t * 1.2 + fl * 5);
    o[3] = 0.35 + 0.65 * (1 - fl);
  },
  autumn_leaves(p, t, o) {
    const fl = frac(p.ra + t * (0.06 + 0.05 * p.rb));
    const ang = p.rb * TAU + t * (1.1 + 0.6 * p.rc);
    const rad = 0.25 + 0.65 * p.rc;
    o[0] = Math.cos(ang) * rad + 0.14 * Math.sin(t * 1.8 + p.ra * TAU);
    o[1] = 1 - 2 * fl;
    o[2] = Math.sin(ang) * rad + 0.14 * Math.cos(t * 1.5 + p.ra * TAU);
    o[3] = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + p.ra * 30));
  },
  snowfall_ring(p, t, o) {
    const fl = frac(p.ra + t * (0.07 + 0.06 * p.rb));
    const a = p.rc * TAU + 0.3 * Math.sin(t + p.ra * 8);
    const rad = 0.45 + 0.5 * p.rb;
    o[0] = Math.cos(a) * rad;
    o[1] = 1 - 2 * fl;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.45 + 0.55 * p.rb;
  },
  fireflies_field(p, t, o) {
    const x = (2 * p.rb - 1) * 0.9, z = (2 * p.rc - 1) * 0.9;
    const pulse = Math.max(0, Math.sin(t * 2 + p.ra * TAU));
    o[0] = x + 0.12 * Math.sin(t * 0.7 + p.ra * TAU);
    o[1] = -0.55 + 0.35 * Math.abs(Math.sin(t * 0.4 + p.ra * TAU))
      + 0.08 * Math.sin(t * 1.3 + p.rb * 20);
    o[2] = z + 0.12 * Math.cos(t * 0.6 + p.rc * TAU);
    o[3] = 0.05 + 0.95 * pulse * pulse * pulse;
  },
  heartbeat_wave(p, t, o) {
    const x = (2 * p.ra - 1) * 0.95;
    const q = frac((t * 1.5 - Math.abs(x) * 3) / TAU);
    let y = 0;
    if (q < 0.08) y = 0.55 * Math.sin(q / 0.08 * Math.PI);
    else if (q < 0.16) y = -0.35 * Math.sin((q - 0.08) / 0.08 * Math.PI);
    else if (q < 0.24) y = 0.2 * Math.sin((q - 0.16) / 0.08 * Math.PI);
    o[0] = x;
    o[1] = y * 0.8 + 0.12 * (p.rb - 0.5);
    o[2] = (p.rc - 0.5) * 0.15;
    o[3] = 0.3 + 0.7 * Math.min(1, Math.abs(y) * 2);
  },
  pulse_grid(p, t, o) {
    const gx = Math.round((2 * p.ra - 1) * 4);
    const gz = Math.round((2 * p.rb - 1) * 4);
    const x = gx / 4, z = gz / 4;
    const w = 0.5 + 0.5 * Math.sin(t * 2 - Math.hypot(x, z) * 5);
    o[0] = x + (p.rc - 0.5) * 0.02;
    o[1] = -0.45 + 0.35 * w;
    o[2] = z + (p.ra - 0.5) * 0.02;
    o[3] = 0.15 + 0.85 * w;
  },
  atom_cloud(p, t, o) {
    if (p.rc < 0.08) {
      o[0] = p.ux * 0.1; o[1] = p.uy * 0.1; o[2] = p.uz * 0.1;
      o[3] = 0.95;
      return;
    }
    const shell = Math.floor(p.rb * 3);
    const R = 0.35 + 0.22 * shell;
    const a = p.ra * TAU + t * (1.4 / (shell + 1));
    const tilt = (shell - 1) * 0.6;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    o[0] = x;
    o[1] = Math.sin(a) * R * Math.sin(tilt) + p.uy * 0.06;
    o[2] = z * Math.cos(tilt) + p.uz * 0.06;
    o[3] = 0.35 + 0.65 * Math.abs(Math.sin(a * 2 + t));
  },
  electron_beam(p, t, o) {
    const s = 2 * p.ra - 1;
    const a = p.rb * TAU + t * 6 * (0.5 + p.rc);
    const rad = 0.05 + 0.12 * p.rc;
    o[0] = s * 0.95;
    o[1] = Math.cos(a) * rad;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(a * 2));
  },
  photon_stream(p, t, o) {
    const ph = frac(t * 0.6 + p.ra);
    const rad = 0.05 + 0.95 * ph;
    const a = p.rb * TAU;
    const z0 = (p.rc - 0.5) * 0.6;
    const l = Math.sqrt(1 - z0 * z0);
    o[0] = Math.cos(a) * l * rad;
    o[1] = Math.sin(a) * l * rad;
    o[2] = z0 * rad;
    o[3] = (1 - ph) * (0.5 + 0.5 * p.rb);
  },
  black_hole_jet(p, t, o) {
    if (p.rc < 0.45) {
      const R = 0.25 + 0.5 * p.rb;
      const a = p.ra * TAU + t * (1.6 / R);
      o[0] = Math.cos(a) * R;
      o[1] = (p.rc - 0.22) * 0.08;
      o[2] = Math.sin(a) * R;
      o[3] = 0.4 + 0.6 * (1 - p.rb);
    } else {
      const sg = p.ra < 0.5 ? 1 : -1;
      const s = frac(p.rb + t * 0.4);
      const a = s * 14;
      const rad = 0.03 + 0.08 * s;
      o[0] = Math.cos(a) * rad;
      o[1] = sg * (0.05 + 0.9 * s);
      o[2] = Math.sin(a) * rad;
      o[3] = (1 - s) * (0.6 + 0.4 * Math.abs(Math.sin(a)));
    }
  },
  wormhole_tunnel(p, t, o) {
    const s = frac(p.ra + t * 0.25);
    const z = 2 * s - 1;
    const R = 0.25 + 0.35 * s;
    const a = p.rb * TAU + t * (0.9 + 1.2 * s);
    o[0] = Math.cos(a) * R;
    o[1] = Math.sin(a) * R;
    o[2] = z;
    o[3] = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * s), 0.7);
  },
  nebula_bubbles(p, t, o) {
    const g = Math.floor(p.rc * 7);
    const cx = (hash1(g * 2.3) * 2 - 1) * 0.6;
    const cy = (hash1(g * 4.1) * 2 - 1) * 0.6;
    const cz = (hash1(g * 6.7) * 2 - 1) * 0.6;
    const rad = 0.14 + 0.2 * p.rb;
    const a = p.ra * TAU + t * 0.5 * (0.5 + g % 2);
    const phi = (p.rb - 0.5) * Math.PI;
    o[0] = cx + Math.cos(a) * Math.cos(phi) * rad;
    o[1] = cy + Math.sin(phi) * rad + 0.1 * Math.sin(t + g);
    o[2] = cz + Math.sin(a) * Math.cos(phi) * rad;
    o[3] = 0.25 + 0.25 * Math.sin(t * 1.2 + g * 0.9);
  },
  rain_spiral(p, t, o) {
    const fl = frac(p.ra + t * (0.5 + 0.4 * p.rb));
    const a = p.rc * TAU + fl * 5 + t * 0.3;
    const rad = 0.3 + 0.6 * Math.sqrt(p.rb);
    o[0] = Math.cos(a) * rad;
    o[1] = 1 - 2 * fl;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.3 + 0.7 * fl;
  },
  storm_cloud(p, t, o) {
    const R = Math.sqrt(p.ra) * 0.95;
    const a = p.rb * TAU + t * (0.7 / (0.3 + R));
    const base = 0.35 + 0.12 * Math.sin(5 * a + t * 2) + 0.08 * p.rc;
    o[0] = Math.cos(a) * R;
    o[1] = base;
    o[2] = Math.sin(a) * R;
    const flash = Math.pow(Math.max(0, Math.sin(t * 1.1 + p.rc * 3)), 20);
    o[3] = 0.25 + 0.35 * p.rc + 0.6 * flash;
  },
  candle_flame(p, t, o) {
    const hh = p.ra;
    const w = 0.28 * Math.sqrt(1 - hh) + 0.03;
    const a = p.rb * TAU;
    const sway = 0.12 * hh * Math.sin(t * 3 + p.rc * TAU);
    o[0] = Math.cos(a) * w + sway;
    o[1] = -0.6 + 1.3 * hh;
    o[2] = Math.sin(a) * w * 0.7 + 0.05 * Math.sin(t * 2.3 + p.rb * 8);
    o[3] = (1 - hh * 0.7) * (0.65 + 0.35 * Math.sin(t * 9 + p.rc * 20));
  },
  liquid_sphere(p, t, o) {
    const rad = 0.75 + 0.1 * Math.sin(3 * p.ux + t * 2) + 0.07 * Math.sin(4 * p.uy - t * 1.6 + p.ux * 3);
    o[0] = p.ux * rad;
    o[1] = p.uy * rad * (1 + 0.15 * Math.sin(t * 1.2 + p.ux * 2));
    o[2] = p.uz * rad;
    o[3] = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(5 * p.ux + 4 * p.uz + t * 3));
  },
  jellyfish_pulse(p, t, o) {
    const y = 0.45 * Math.sin(t * 1.2);
    if (p.rc > 0.45) {
      const phi = p.rb * Math.PI * 0.5;
      const k = 1 + 0.14 * Math.sin(t * 3);
      const rad = 0.5 * Math.sin(phi) * k;
      const a = p.ra * TAU;
      o[0] = Math.cos(a) * rad;
      o[1] = 0.25 + y + 0.4 * Math.cos(phi) * k;
      o[2] = Math.sin(a) * rad;
      o[3] = 0.3 + 0.7 * Math.sin(phi);
    } else {
      const s = Math.floor(p.ra * 10);
      const a0 = (s / 10) * TAU;
      const len = p.rb;
      o[0] = Math.cos(a0) * 0.42 * (1 - 0.25 * len) + 0.1 * len * Math.sin(len * 8 - t * 4 + s);
      o[1] = 0.25 + y - 0.95 * len;
      o[2] = Math.sin(a0) * 0.42 * (1 - 0.25 * len) + 0.1 * len * Math.cos(len * 7 - t * 3 + s);
      o[3] = 0.65 * (1 - len) + 0.15;
    }
  },
  flower_petals(p, t, o) {
    const fl = frac(p.ra + t * (0.07 + 0.06 * p.rb));
    const a = p.rb * TAU + t * 0.8;
    const rad = 0.15 + 0.8 * fl;
    o[0] = Math.cos(a) * rad + 0.15 * Math.sin(t * 2 + p.ra * TAU);
    o[1] = 0.8 - 1.6 * fl;
    o[2] = Math.sin(a) * rad + 0.15 * Math.cos(t * 1.7 + p.rb * TAU);
    o[3] = 0.3 + 0.7 * Math.abs(Math.sin(t * 3 + p.ra * 25));
  },
  butterfly_flock(p, t, o) {
    const g = Math.floor(p.rc * 6);
    const cx = (hash1(g * 3.1) * 2 - 1) * 0.65;
    const cy = 0.2 * Math.sin(t * 0.8 + g * 1.7);
    const cz = (hash1(g * 6.3) * 2 - 1) * 0.65;
    const s = p.rb < 0.5 ? -1 : 1;
    const u = (p.ra - 0.5) * 0.34;
    const flap = Math.sin(t * 8 + g) * u * 1.3;
    o[0] = cx + u * 0.6;
    o[1] = cy + Math.abs(u) * 0.4 + flap;
    o[2] = cz + s * (0.04 + Math.abs(u));
    o[3] = 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + g));
  },
  spiral_staircase(p, t, o) {
    const h = 2 * p.ra - 1;
    const a = h * Math.PI * 1.5 + t * 0.3;
    const R = 0.55;
    const spread = p.rb - 0.5;
    o[0] = Math.cos(a) * (R + spread * 0.16);
    o[1] = h * 0.9;
    o[2] = Math.sin(a) * (R + spread * 0.16);
    o[3] = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(a * 2));
  },
  tunnel_rings(p, t, o) {
    const g = Math.floor(p.rc * 6);
    const z0 = frac(g / 6 + t * 0.15) * 2 - 1;
    const R = 0.75 - 0.45 * Math.abs(z0);
    const a = p.ra * TAU + (p.rb < 0.5 ? 0 : 0.2 * Math.sin(t));
    const rad = R + p.rb * 0.06;
    o[0] = Math.cos(a) * rad;
    o[1] = Math.sin(a) * rad;
    o[2] = z0;
    o[3] = 0.25 + 0.75 * Math.sin(Math.PI * (z0 + 1) / 2);
  },
  cube_wave(p, t, o) {
    const u = 2 * p.ra - 1, v = 2 * p.rb - 1;
    const face = Math.floor(p.rc * 6);
    const q = 0.75 + 0.12 * Math.sin(u * 3 + t * 2) + 0.1 * Math.cos(v * 3 - t * 1.7);
    let x = u * q, y = v * q, z = (face < 3 ? 1 : -1) * q;
    if (face % 3 === 1) { const tmp = x; x = z; z = tmp; }
    else if (face % 3 === 2) { const tmp = y; y = z; z = tmp; }
    o[0] = x; o[1] = y; o[2] = z;
    o[3] = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(u * 4 + v * 3 + t * 3));
  },
  torus_knot_dust(p, t, o) {
    const u = p.ra * TAU + t * 0.5;
    const R = 0.55, r = 0.2;
    const rr = R + r * Math.cos(3 * u);
    o[0] = rr * Math.cos(2 * u);
    o[1] = r * Math.sin(3 * u) + 0.04 * (p.rb - 0.5);
    o[2] = rr * Math.sin(2 * u);
    o[3] = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(u * 2 + p.rb * TAU), 2);
  },
  heart_particles(p, t, o) {
    const g = Math.floor(p.rc * 3);
    const a = t * 0.6 + g * TAU / 3;
    const R = 0.55;
    const tt = p.ra * TAU;
    const hx = 16 * Math.pow(Math.sin(tt), 3) / 45;
    const hy = (13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt) + 2.5) / 45;
    const f = p.rb < 0.5 ? 1 : 0.6;
    o[0] = Math.cos(a) * R + hx * f;
    o[1] = hy * f + 0.15 * Math.sin(t + g * 2);
    o[2] = Math.sin(a) * R + 0.04 * (p.rb - 0.5);
    o[3] = 0.5 + 0.5 * Math.sin(t * 2 + g);
  },
  snow_globe(p, t, o) {
    const rad = 0.85 * Math.sqrt(p.ra);
    const a = p.rb * TAU + t * (0.35 + 0.25 * p.rc);
    o[0] = Math.cos(a) * rad;
    o[1] = p.uz * rad * 0.9 - 0.15;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.3 + 0.6 * p.rc;
  },
  wind_swirl(p, t, o) {
    const fl = frac(p.ra + t * (0.25 + 0.2 * p.rb));
    const x = -1 + 2 * fl;
    const y = (p.rb - 0.5) * 0.9 + 0.22 * Math.sin(x * 3 + t * 1.2 + p.rc * 2);
    const z = (p.rc - 0.5) * 0.7 + 0.18 * Math.cos(x * 2.5 - t + p.rb * 3);
    o[0] = x; o[1] = y; o[2] = z;
    o[3] = 0.2 + 0.8 * Math.sin(Math.PI * fl);
  },
  rainbow_spiral(p, t, o) {
    const fl = p.ra;
    const a = fl * TAU * 3 + t * 0.6;
    const rad = 0.1 + 0.85 * fl;
    o[0] = Math.cos(a) * rad;
    o[1] = Math.sin(a) * rad;
    o[2] = 0.15 * Math.sin(fl * TAU * 3 + t * 2) + 0.08 * (p.rb - 0.5);
    o[3] = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(fl * TAU * 4 + t * 2 + p.rb * TAU));
  },
  hologram_grid(p, t, o) {
    const g = Math.floor(p.rc * 12);
    const u = 2 * p.ra - 1;
    const a = Math.floor(g / 4), b = g % 4;
    const s1 = (b & 1) ? 1 : -1, s2 = (b & 2) ? 1 : -1;
    const sw = t * 0.4, c = Math.cos(sw), sn = Math.sin(sw);
    let x, y, z;
    if (a === 0) { x = u; y = s1; z = s2; }
    else if (a === 1) { x = s1; y = u; z = s2; }
    else { x = s1; y = s2; z = u; }
    const R = 0.7 + 0.06 * Math.sin(t * 3 + u * 4);
    const X = x * R, Z = z * R;
    o[0] = X * c + Z * sn;
    o[1] = y * R;
    o[2] = -X * sn + Z * c;
    o[3] = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(u * 6 + t * 4));
  },
  circuit_trace(p, t, o) {
    const g = Math.floor(p.rc * 5);
    const lane = (g - 2) * 0.32;
    const u = 2 * p.ra - 1;
    const ph = frac(p.rb + t * (0.2 + 0.1 * g));
    let x, z;
    if (g % 2 === 0) {
      x = -0.9 + 1.8 * ph; z = lane + 0.12 * Math.sin(ph * 6 + g);
    } else {
      x = lane + 0.12 * Math.cos(ph * 6 + g); z = -0.9 + 1.8 * ph;
    }
    o[0] = x;
    o[1] = -0.5 + 0.08 * Math.sin(ph * 8 + g) + 0.05 * u;
    o[2] = z;
    o[3] = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(ph * TAU * 3 + g), 4);
  },
  data_stream(p, t, o) {
    const g = Math.floor(p.rc * 9);
    const cx = (g / 8 - 0.5) * 1.7;
    const fl = frac(p.ra + t * (0.3 + 0.2 * p.rb));
    o[0] = cx + 0.05 * Math.sin(t * 2 + g);
    o[1] = 1 - 2 * fl;
    o[2] = (p.rb - 0.5) * 0.9;
    o[3] = (1 - fl) * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + p.ra * 40)));
  },
  scan_beam(p, t, o) {
    const R = Math.sqrt(p.ra) * 0.95;
    const a = p.rb * TAU;
    const sa = t * 1.3;
    const da = Math.abs(((a - sa + Math.PI) % TAU) - Math.PI);
    const beam = Math.pow(Math.max(0, 1 - da / 0.9), 4) * (0.5 + 0.5 * p.rc);
    o[0] = Math.cos(a) * R;
    o[1] = -0.55 + 0.06 * Math.sin(t * 2 + R * 6);
    o[2] = Math.sin(a) * R;
    o[3] = 0.06 + 0.94 * beam;
  },
  gravity_lens(p, t, o) {
    const R = 0.25 + 0.75 * Math.sqrt(p.ra);
    const a = p.rb * TAU + t * (0.5 / (0.2 + R));
    const bend = 0.15 * Math.sin(2 * a + t) * p.ra;
    o[0] = Math.cos(a) * (R + bend);
    o[1] = Math.sin(a) * (R * 0.9 + bend);
    o[2] = 0.05 * Math.sin(t + a * 3);
    o[3] = 0.25 + 0.75 * Math.pow(1 - R, 1.5) * Math.abs(Math.cos(a));
  },
  solar_wind(p, t, o) {
    if (p.rc < 0.15) {
      o[0] = p.ux * 0.22; o[1] = p.uy * 0.22; o[2] = p.uz * 0.22;
      o[3] = 0.85 + 0.15 * Math.sin(t * 4 + p.ra * 20);
      return;
    }
    const fl = frac(p.ra + t * (0.15 + 0.15 * p.rb));
    const d = 0.25 + 0.95 * fl;
    const a = p.rb * TAU;
    const z0 = (p.rc - 0.5) * 1.6;
    const l = Math.sqrt(Math.max(0, 1 - z0 * z0));
    o[0] = Math.cos(a) * l * d;
    o[1] = Math.sin(a) * l * d;
    o[2] = z0 * d;
    o[3] = (1 - fl) * (0.4 + 0.6 * p.rb);
  },
  moons_field(p, t, o) {
    const g = Math.floor(p.rc * 8);
    const R = 0.35 + 0.08 * g;
    const inc = 0.3 + 0.12 * g;
    const tk = t * (0.8 / Math.sqrt(R)) + g * 1.3;
    const a = tk - p.ra * 0.5;
    const z = Math.sin(a) * R;
    o[0] = Math.cos(a) * R;
    o[1] = z * Math.sin(inc);
    o[2] = z * Math.cos(inc);
    o[3] = 0.15 + 0.85 * Math.pow(1 - p.ra, 2) * (0.5 + 0.5 * Math.sin(t + g));
  },
  phoenix_feathers(p, t, o) {
    const fl = frac(p.ra + t * (0.12 + 0.1 * p.rb));
    const a = fl * TAU * 2 + p.rc * TAU + t * 0.5;
    const rad = 0.15 + 0.55 * Math.sin(Math.PI * fl);
    o[0] = Math.cos(a) * rad;
    o[1] = -0.9 + 1.8 * fl;
    o[2] = Math.sin(a) * rad;
    o[3] = (0.3 + 0.7 * Math.sin(Math.PI * fl)) * (0.65 + 0.35 * Math.sin(t * 5 + p.rb * TAU));
  },
  dragon_breath(p, t, o) {
    const fl = frac(p.ra + t * (0.8 + 0.5 * p.rb));
    const a = p.rc * TAU;
    const spread = 0.06 + 0.5 * fl;
    o[0] = -0.95 + 1.7 * fl;
    o[1] = Math.cos(a) * spread + 0.06 * Math.sin(t * 7 + p.rb * 20) * fl;
    o[2] = Math.sin(a) * spread * 0.9;
    o[3] = (1 - fl) * (0.6 + 0.4 * Math.sin(t * 15 + p.ra * 30));
  },
  magic_portal(p, t, o) {
    const a = p.ra * TAU;
    if (p.rc < 0.35) {
      const rad = 0.85 + 0.06 * Math.sin(5 * a + t * 3);
      o[0] = Math.cos(a) * rad;
      o[1] = Math.sin(a) * rad * 1.1;
      o[2] = 0.05 * Math.sin(t * 2 + a * 3);
      o[3] = 0.5 + 0.5 * Math.sin(3 * a - t * 2);
    } else {
      const r = 0.75 * Math.sqrt(p.rb);
      const ang = a + t * 1.5 * (1.2 - r);
      o[0] = Math.cos(ang) * r;
      o[1] = Math.sin(ang) * r * 1.1;
      o[2] = 0.12 * Math.sin(t + ang * 2);
      o[3] = 0.15 + 0.55 * (1 - r);
    }
  },
  ghost_trail(p, t, o) {
    const fl = frac(p.ra + t * (0.14 + 0.1 * p.rb));
    const a = fl * 5 + p.rc * TAU + t * 0.3;
    const rad = 0.25 + 0.5 * p.rb;
    o[0] = Math.cos(a) * rad + 0.2 * Math.sin(fl * 8 + p.rb * 6);
    o[1] = -0.85 + 1.7 * fl;
    o[2] = Math.sin(a) * rad * 0.6;
    o[3] = 0.12 + 0.45 * Math.sin(Math.PI * fl) * (0.5 + 0.5 * p.rc);
  },
  fire_bird(p, t, o) {
    const side = p.rc < 0.5 ? -1 : 1;
    const sp = p.ra;
    const x = (p.rb - 0.5) * 0.9;
    const flap = Math.sin(t * 5 - x * 3) * 0.45 * sp;
    o[0] = x;
    o[1] = flap + 0.12 * Math.sin(x * 5 + t * 2);
    o[2] = side * sp * 0.75 * (0.6 + 0.4 * Math.cos(t * 5 - x * 3));
    o[3] = (1 - 0.6 * sp) * (0.65 + 0.35 * Math.sin(t * 8 + x * 6));
  },
  stardust_trail(p, t, o) {
    const fl = frac(p.ra + t * 0.12);
    const a = fl * TAU;
    o[0] = Math.cos(a) * 0.85;
    o[1] = 0.25 * Math.sin(a * 2 + t * 0.5) + (p.rb - 0.5) * 0.35 * (1 + 0.3 * fl);
    o[2] = Math.sin(a) * 0.3 + 0.1 * Math.sin(t + a * 2);
    o[3] = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(a * 3 + t), 2) * (0.5 + 0.5 * p.rb);
  },
};
Object.assign(SHARED, EXTRA_SHARED);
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
