// 100 дополнительных особых фигур (частицы). Формат генераторов — как SHARED в particles.js:
// функция (p, t, o) пишет [gx, gy, gz, яркость] в o; p.ux,uy,uz — точка на сфере, p.ra,rb,rc — 0..1.
const TAU = Math.PI * 2;
const frac = (v) => v - Math.floor(v);
export const EXTRA_SHARED = {
  // ---------- космос ----------
  pulsar_wind(p, t, o) {
    const ph = frac(t * 0.28 + p.ra);
    const ang = p.rb * TAU + t * 5 * (1 - ph);
    const rad = 0.06 + 0.9 * ph;
    o[0] = Math.cos(ang) * rad;
    o[1] = 0.22 * Math.sin(p.rc * TAU) * rad;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.15 + 0.85 * (1 - ph);
  },
  magnetar_field(p, t, o) {
    const th = Math.PI * p.ra;
    const ph = p.rb * TAU + t * 0.7;
    const r = 0.25 + 0.75 * p.rc;
    const rr = Math.pow(Math.sin(th), 2) * r;
    o[0] = rr * Math.cos(ph) * 0.9;
    o[1] = Math.cos(th) * 0.7 * r;
    o[2] = rr * Math.sin(ph) * 0.9;
    o[3] = 0.2 + 0.75 * Math.pow(Math.abs(Math.sin(th)), 2);
  },
  neutron_star(p, t, o) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    const r = 0.26 + 0.08 * pulse;
    o[0] = p.ux * r * (1 + 0.15 * p.rb);
    o[1] = p.uy * r;
    o[2] = p.uz * r;
    o[3] = 0.55 + 0.45 * pulse * (0.5 + 0.5 * p.rc);
  },
  red_giant(p, t, o) {
    const boil = 0.92 + 0.08 * Math.sin(p.ra * 30 + t * 1.6 + p.rb * 12);
    o[0] = p.ux * boil;
    o[1] = p.uy * boil;
    o[2] = p.uz * boil;
    const spot = Math.max(0, Math.sin(p.rc * 28 + t * 0.5));
    o[3] = 0.2 + 0.6 * spot + 0.2 * Math.cos(p.ra * 20 - t);
  },
  white_dwarf(p, t, o) {
    const r = 0.1 + Math.pow(p.ra, 3) * 0.55;
    o[0] = p.ux * r;
    o[1] = p.uy * r;
    o[2] = p.uz * r;
    o[3] = Math.max(0.1, 1.05 - r * 1.5) * (0.75 + 0.25 * Math.sin(t * 5 + p.rb * 9));
  },
  protostar(p, t, o) {
    const ph = frac(t * 0.18 + p.ra);
    const spin = p.rb * TAU + t * (3 - 2 * ph);
    const rad = 0.1 + 0.8 * Math.pow(ph, 0.8);
    const ay = (p.rc - 0.5) * 0.5 * (1 - ph * 0.6);
    o[0] = Math.cos(spin) * rad;
    o[1] = ay;
    o[2] = Math.sin(spin) * rad;
    o[3] = 0.25 + 0.75 * Math.pow(1 - ph, 2);
  },
  stellar_nursery(p, t, o) {
    if (p.rb < 0.72) {
      const n = Math.floor(p.ra * 4) - 1.5;
      const hgt = p.rc;
      o[0] = n * 0.42 + 0.12 * Math.sin(hgt * 6 + t * 0.5 + p.rb * 20);
      o[1] = -0.5 + hgt;
      o[2] = 0.12 * Math.cos(hgt * 5 + p.rb * 24);
      o[3] = 0.16 + 0.5 * Math.sin(Math.PI * hgt) * p.rb;
    } else {
      o[0] = (p.rb - 0.5) * 1.7;
      o[1] = (p.rc - 0.5) * 1.1;
      o[2] = 0.2 * Math.sin(t * 2 + p.ra * 20);
      o[3] = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + p.ra * 17));
    }
  },
  dark_nebula(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const r = 0.75 + 0.15 * Math.sin(th * 5 + ph * 3 + t * 0.3);
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r * 0.8;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.08 + 0.75 * Math.pow(Math.abs(Math.sin(th)), 6);
  },
  crab_nebula(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const fil = 1 + 0.14 * Math.sin(ph * 9 + t * 0.8) * Math.sin(th * 7);
    o[0] = p.ux * fil * 0.9;
    o[1] = p.uy * fil * 0.9;
    o[2] = p.uz * fil * 0.9;
    o[3] = 0.25 + 0.7 * Math.pow(Math.abs(Math.cos(th * 3 + p.rc * 4)), 2);
  },
  ring_nebula(p, t, o) {
    const a = p.ra * TAU + t * 0.15;
    const r = 0.62 + 0.12 * (p.rb - 0.5) + 0.04 * Math.sin(a * 5 + t);
    if (p.rc > 0.9) {
      o[0] = (p.rb - 0.5) * 0.06;
      o[1] = (p.ra - 0.5) * 0.06;
      o[2] = 0.04 * Math.sin(t);
      o[3] = 1;
    } else {
      o[0] = Math.cos(a) * r;
      o[1] = 0.05 * Math.sin(a * 3 + t * 0.7) + (p.rc - 0.5) * 0.08;
      o[2] = Math.sin(a) * r;
      o[3] = 0.35 + 0.5 * Math.pow(Math.abs(Math.sin(a * 2 + t * 0.4)), 2);
    }
  },
  helix_nebula(p, t, o) {
    const side = p.ra < 0.5 ? 1 : -1;
    const th = p.rb * Math.PI;
    const ph = p.rc * TAU;
    o[0] = side * (0.18 + 0.55 * Math.sin(th)) + Math.sin(th) * Math.cos(ph) * 0.3;
    o[1] = Math.cos(th) * 0.35;
    o[2] = Math.sin(th) * Math.sin(ph) * 0.45;
    o[3] = 0.2 + 0.7 * Math.pow(Math.sin(th), 2) * (0.6 + 0.4 * Math.sin(t * 0.8 + ph));
  },
  planetary_nebula(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    if (p.rc > 0.25) {
      const r = 0.78 + 0.06 * Math.sin(t * 0.6 + th * 4);
      o[0] = Math.sin(th) * Math.cos(ph) * r;
      o[1] = Math.cos(th) * r;
      o[2] = Math.sin(th) * Math.sin(ph) * r;
      o[3] = 0.2 + 0.5 * Math.pow(Math.sin(th * 2 + t * 0.5), 2);
    } else {
      const a = ph + t * 0.4;
      o[0] = Math.cos(a) * 0.55;
      o[1] = (p.ra - 0.5) * 0.06;
      o[2] = Math.sin(a) * 0.55;
      o[3] = 0.75 + 0.25 * Math.sin(a * 3);
    }
  },
  solar_prominence(p, t, o) {
    const arc = Math.floor(p.ra * 3) / 3;
    const u = frac(p.ra * 3 + t * 0.12);
    const ph = arc * TAU * 0.33 + 0.3;
    const lift = Math.sin(Math.PI * u);
    o[0] = Math.cos(ph) * (0.95 + 0.35 * lift);
    o[1] = -0.95 + 1.9 * p.rb * 0.2 + lift * 0.55;
    o[2] = Math.sin(ph) * (0.95 + 0.35 * lift);
    o[3] = 0.25 + 0.75 * lift * (0.6 + 0.4 * Math.sin(t * 3 + u * 10));
  },
  sunspot_cycle(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.35;
    o[0] = Math.sin(th) * Math.cos(ph);
    o[1] = Math.cos(th);
    o[2] = Math.sin(th) * Math.sin(ph);
    const spot = Math.sin(p.rc * 26 + t * 0.7 + th * 8);
    o[3] = 0.45 + 0.25 * spot;
  },
  aurora_oval(p, t, o) {
    const a = p.ra * TAU + t * 0.25;
    const band = p.rb;
    const rad = 0.75 + 0.12 * Math.sin(a * 4 + t * 0.9);
    o[0] = Math.cos(a) * rad;
    o[1] = 0.55 + 0.3 * band + 0.06 * Math.sin(a * 6 + t * 1.4);
    o[2] = Math.sin(a) * rad;
    o[3] = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(a * 3 + band * 12 + t * 2), 2);
  },
  zodiacal_dust(p, t, o) {
    const a = p.ra * TAU + t * (0.6 / (0.3 + p.rb));
    const rad = 0.25 + 0.85 * Math.sqrt(p.rb);
    o[0] = Math.cos(a) * rad;
    o[1] = (p.rc - 0.5) * 0.1 * (1.2 - rad * 0.6);
    o[2] = Math.sin(a) * rad;
    o[3] = 0.12 + 0.45 * (1 - rad * 0.6) + 0.2 * Math.abs(Math.sin(a * 5 + t));
  },
  kuiper_belt(p, t, o) {
    const a = p.ra * TAU + t * (0.25 / (0.4 + p.rb));
    const rad = 0.72 + 0.28 * p.rb;
    o[0] = Math.cos(a) * rad;
    o[1] = (p.rc - 0.5) * 0.22;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.2 + 0.5 * p.rc + 0.2 * Math.sin(a * 3 + t);
  },
  oort_cloud(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.05;
    const r = 0.35 + 0.65 * Math.pow(p.rc, 0.6);
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.1 + 0.3 * (1 - r) + 0.15 * Math.sin(t * 2 + p.ra * 30);
  },
  comet_ion_tail(p, t, o) {
    const tk = t * 0.7;
    const hx = 0.7 * Math.cos(tk), hy = 0.25 * Math.sin(tk), hz = 0.5 * Math.sin(tk);
    const tr = p.ra;
    o[0] = hx - tr * 0.75 + (p.rb - 0.5) * 0.04 * tr;
    o[1] = hy + (p.rc - 0.5) * 0.36 * tr + 0.1 * tr * Math.sin(t * 3 + p.rb * 9);
    o[2] = hz + (p.rb - 0.5) * 0.34 * tr;
    o[3] = 0.08 + 0.92 * Math.pow(1 - tr, 2.2);
  },
  asteroid_impact(p, t, o) {
    const ph = frac(t * 0.3 + p.ra);
    const ang = p.rb * TAU;
    const rad = 0.05 + 0.95 * ph;
    o[0] = Math.cos(ang) * rad;
    o[1] = -0.4 + 1.3 * ph * p.rc + 0.1 * Math.sin(ang * 4);
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.9 * (1 - ph) + 0.1;
  },
  impact_sparks(p, t, o) {
    const ph = frac(p.ra + t * 0.55);
    const sp = 0.15 + 0.95 * ph;
    o[0] = p.ux * sp;
    o[1] = Math.abs(p.uy) * sp * 0.9 - 0.55 * ph * ph + 0.25;
    o[2] = p.uz * sp;
    o[3] = Math.pow(1 - ph, 1.5);
  },
  gas_giant(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.3;
    o[0] = Math.sin(th) * Math.cos(ph);
    o[1] = Math.cos(th);
    o[2] = Math.sin(th) * Math.sin(ph);
    const band = Math.sin(th * 14 + p.rc * 3);
    const storm = Math.exp(-Math.pow((th - 1.9) * 4, 2)) * Math.exp(-Math.pow((p.ra - 0.6) * 9, 2));
    o[3] = 0.35 + 0.3 * band + 0.4 * storm;
  },
  ice_giant(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.2;
    o[0] = Math.sin(th) * Math.cos(ph) * (1 + 0.04 * Math.sin(th * 3));
    o[1] = Math.cos(th);
    o[2] = Math.sin(th) * Math.sin(ph);
    o[3] = 0.2 + 0.35 * Math.pow(Math.abs(Math.sin(th)), 2) + 0.15 * Math.sin(ph * 2 + t);
  },
  lava_planet(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.12;
    o[0] = Math.sin(th) * Math.cos(ph);
    o[1] = Math.cos(th);
    o[2] = Math.sin(th) * Math.sin(ph);
    const crack = Math.pow(Math.abs(Math.sin(th * 9 + Math.sin(ph * 4 + t * 0.7) * 2)), 0.4);
    o[3] = 0.15 + 0.85 * (1 - crack) * (0.6 + 0.4 * p.rc);
  },
  ocean_planet(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.1;
    o[0] = Math.sin(th) * Math.cos(ph);
    o[1] = Math.cos(th);
    o[2] = Math.sin(th) * Math.sin(ph);
    const swirl = Math.sin(ph * 3 + t * 0.8) * Math.cos(th * 5 + t * 0.4);
    o[3] = p.rc > 0.62 ? 0.28 + 0.15 * swirl : 0.55 + 0.35 * swirl;
  },
  tidal_locked(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
    o[0] = x; o[1] = y; o[2] = z;
    const lit = 0.5 + 0.5 * x * Math.cos(t * 0.5) + 0.3 * z * Math.sin(t * 0.5);
    o[3] = 0.08 + 0.92 * lit * lit;
  },
  rogue_planet(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.4;
    const r = 0.42;
    o[0] = 0.45 * Math.sin(t * 0.5) + Math.sin(th) * Math.cos(ph) * r;
    o[1] = 0.25 * Math.cos(t * 0.35) + Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.15 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(th) * Math.cos(ph), 2);
  },
  exoplanet_transit(p, t, o) {
    if (p.ra < 0.86) {
      const th = p.rb * Math.PI, ph = p.rc * TAU, r = 0.72;
      o[0] = Math.sin(th) * Math.cos(ph) * r;
      o[1] = Math.cos(th) * r;
      o[2] = Math.sin(th) * Math.sin(ph) * r;
      o[3] = 0.35 + 0.4 * Math.pow(0.5 + 0.5 * Math.sin(th), 2);
    } else {
      const tr = frac(t * 0.16);
      o[0] = -0.95 + 1.9 * tr;
      o[1] = -0.45 * (1 - Math.abs(tr - 0.5) * 0.2) + 0.3 * Math.cos(Math.PI * tr * 2);
      o[2] = 0.5;
      o[3] = 0.95;
    }
  },
  binary_pulsar(p, t, o) {
    const side = p.ra < 0.5 ? -1 : 1;
    const ang = t * 1.4;
    const bx = side * 0.38 * Math.cos(ang) - side * 0.1;
    const bz = side * 0.38 * Math.sin(ang);
    if (p.rb < 0.55) {
      const th = p.rc * Math.PI, ph = p.ra * 20 + t * 9 * side;
      const r = 0.1 + 0.05 * Math.abs(Math.sin(t * 4 + side));
      o[0] = bx + Math.sin(th) * Math.cos(ph) * r;
      o[1] = Math.cos(th) * r;
      o[2] = bz + Math.sin(th) * Math.sin(ph) * r;
      o[3] = 0.85 + 0.15 * Math.sin(t * 8 + side);
    } else {
      const k = frac(p.rc + t * 0.5);
      o[0] = bx + side * (0.1 + 0.6 * k) * Math.cos(ang * 2 + k * 3);
      o[1] = 0.15 * Math.sin(k * 5 + side);
      o[2] = bz + (0.1 + 0.6 * k) * Math.sin(ang * 2 + k * 3);
      o[3] = 0.6 * (1 - k);
    }
  },
  triple_star(p, t, o) {
    const i = Math.floor(p.ra * 3) % 3;
    const ang = t * (1.2 + i * 0.35) + i * 2.094;
    const sep = 0.45 + i * 0.08;
    const bx = Math.cos(ang) * sep, bz = Math.sin(ang) * sep;
    const ph = p.rb * TAU + t * 6;
    const rr = 0.08 + 0.05 * p.rc;
    o[0] = bx + Math.cos(ph) * rr;
    o[1] = Math.sin(ph) * rr;
    o[2] = bz + Math.sin(ph * 0.7) * rr;
    o[3] = 0.65 + 0.35 * Math.cos(ph);
  },
  globular_cluster(p, t, o) {
    const r = Math.pow(p.ra, 1.8);
    const th = p.rb * Math.PI, ph = p.rc * TAU + t * (0.5 / (0.2 + r));
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.15 + 0.85 * Math.pow(1 - r, 1.5) * (0.7 + 0.3 * Math.sin(t * 4 + p.ra * 40));
  },
  open_cluster(p, t, o) {
    const r = 0.15 + 0.85 * p.ra;
    const th = p.rb * Math.PI, ph = p.rc * TAU + t * 0.2;
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r * 0.6;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.25 + 0.75 * Math.pow(Math.abs(Math.sin(t * 2 + p.ra * 30)), 8);
  },
  dark_matter_halo(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.06;
    const r = 0.25 + 0.75 * Math.pow(p.rc, 0.5);
    const lump = 1 + 0.12 * Math.sin(ph * 5 + th * 4);
    o[0] = Math.sin(th) * Math.cos(ph) * r * lump;
    o[1] = Math.cos(th) * r * lump;
    o[2] = Math.sin(th) * Math.sin(ph) * r * lump;
    o[3] = 0.08 + 0.35 * (1 - r) + 0.15 * Math.sin(t * 1.2 + p.ra * 25);
  },
  cosmic_web(p, t, o) {
    const nodes = [[-0.8, -0.4, 0.2], [0.7, 0.5, -0.3], [0.1, -0.7, 0.6], [-0.4, 0.8, -0.5], [0.9, -0.3, 0.5]];
    const a = nodes[Math.floor(p.ra * 5) % 5];
    const b = nodes[Math.floor(p.rb * 5) % 5];
    const u = p.rc;
    const wob = 0.07 * Math.sin(u * 9 + t * 0.6);
    o[0] = a[0] + (b[0] - a[0]) * u + wob;
    o[1] = a[1] + (b[1] - a[1]) * u - wob;
    o[2] = a[2] + (b[2] - a[2]) * u;
    o[3] = 0.2 + 0.7 * Math.pow(Math.sin(Math.PI * u), 2) + 0.15 * Math.sin(t * 2 + u * 10);
  },
  cosmic_string(p, t, o) {
    const u = p.ra;
    const tw = t * 0.8 + u * 7;
    const amp = 0.16 * Math.sin(Math.PI * u);
    o[0] = -0.95 + 1.9 * u;
    o[1] = Math.cos(tw) * amp;
    o[2] = Math.sin(tw) * amp;
    o[3] = 0.25 + 0.75 * Math.abs(Math.sin(tw * 2)) * (0.5 + 0.5 * p.rb);
  },
  bar_galaxy(p, t, o) {
    if (p.ra < 0.35) {
      const u = (p.rb - 0.5) * 0.75;
      o[0] = u;
      o[1] = (p.rc - 0.5) * 0.16 * (1 - Math.abs(u) * 1.4);
      o[2] = 0.12 * Math.sin(u * 4 + t * 0.3);
      o[3] = 0.75 - 0.3 * Math.abs(u);
    } else {
      const arm = p.rb < 0.5 ? 0 : Math.PI;
      const r = 0.16 + Math.pow(p.rc, 0.8) * 0.8;
      const a = arm + r * 4.6 + t * (0.9 / (0.25 + r)) + (p.ra - 0.35) * 0.5;
      o[0] = Math.cos(a) * r;
      o[1] = (p.rb - 0.5) * 0.14 * (1 - r * 0.7);
      o[2] = Math.sin(a) * r * 0.8;
      o[3] = 0.25 + 0.6 * (1 - r);
    }
  },
  spiral_arms(p, t, o) {
    const arm = p.ra < 0.5 ? 0 : Math.PI;
    const r = 0.1 + Math.pow(p.rb, 0.8) * 0.9;
    const a = arm + r * 5.5 + t * (0.8 / (0.3 + r)) + (p.rc - 0.5) * 0.35;
    o[0] = Math.cos(a) * r;
    o[1] = (p.rc - 0.5) * 0.1 * (1 - r * 0.6);
    o[2] = Math.sin(a) * r;
    o[3] = 0.2 + 0.75 * Math.pow(1 - r, 1.4);
  },
  ring_galaxy(p, t, o) {
    if (p.ra < 0.18) {
      const th = p.rb * Math.PI, ph = p.rc * TAU + t;
      o[0] = Math.sin(th) * Math.cos(ph) * 0.14;
      o[1] = Math.cos(th) * 0.14;
      o[2] = Math.sin(th) * Math.sin(ph) * 0.14;
      o[3] = 0.9;
    } else {
      const a = p.rb * TAU + t * (0.8 / (0.5 + p.rc * 0.4));
      const r = 0.62 + 0.2 * (p.rc - 0.5) + 0.04 * Math.sin(a * 4 + t);
      o[0] = Math.cos(a) * r;
      o[1] = (p.ra - 0.4) * 0.18;
      o[2] = Math.sin(a) * r;
      o[3] = 0.3 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(a * 3 + t * 2), 2);
    }
  },
  quasar_plume(p, t, o) {
    if (p.ra < 0.5) {
      const th = p.rb * Math.PI, ph = p.rc * TAU + t * 3;
      o[0] = Math.sin(th) * Math.cos(ph) * 0.16;
      o[1] = Math.cos(th) * 0.16;
      o[2] = Math.sin(th) * Math.sin(ph) * 0.16;
      o[3] = 0.95;
    } else {
      const side = p.rb < 0.5 ? 1 : -1;
      const k = frac(p.rc + t * 0.22);
      const a = p.ra * 30 + k * 9;
      const sp = 0.02 + 0.1 * Math.pow(k, 1.3);
      o[0] = Math.cos(a) * sp;
      o[1] = side * (0.16 + 0.85 * k);
      o[2] = Math.sin(a) * sp;
      o[3] = 0.85 * (1 - k) + 0.15;
    }
  },
  blazar_beam(p, t, o) {
    const k = frac(p.ra + t * 0.35);
    const a = p.rb * TAU + k * 6;
    const sp = 0.03 + 0.3 * k;
    o[0] = Math.cos(a) * sp;
    o[1] = 0.05 + 0.5 * k * Math.sin(Math.PI * 0.35);
    o[2] = Math.sin(a) * sp;
    o[3] = 1.05 - k * 0.9;
  },
  gamma_burst(p, t, o) {
    const ph = frac(t * 0.22 + p.ra);
    const side = p.rb < 0.5 ? 1 : -1;
    const a = p.rc * TAU;
    const r = 0.02 + 0.08 * ph;
    o[0] = Math.cos(a) * r;
    o[1] = side * (0.05 + 0.95 * ph);
    o[2] = Math.sin(a) * r;
    o[3] = Math.pow(1 - ph, 2) * (0.8 + 0.2 * Math.sin(t * 9 + p.ra * 10));
  },
  gravity_wave(p, t, o) {
    const ph = frac(t * 0.25 + p.ra);
    const ang = p.rb * TAU;
    const rr = 0.08 + 0.9 * ph;
    const spiral = Math.sin(ang * 2 + rr * 9 - t * 4);
    o[0] = Math.cos(ang) * rr;
    o[1] = (p.rc - 0.5) * 0.14 * (1 - ph * 0.5);
    o[2] = Math.sin(ang) * rr;
    o[3] = 0.1 + 0.75 * Math.pow(0.5 + 0.5 * spiral, 2) * (1 - ph * 0.6);
  },
  // ---------- техника и фантастика ----------
  warp_bubble(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const pinch = 0.55 + 0.45 * Math.pow(Math.sin(th), 2);
    o[0] = Math.cos(th) * 0.95;
    o[1] = Math.sin(th) * Math.cos(ph) * 0.6 * pinch;
    o[2] = Math.sin(th) * Math.sin(ph) * 0.6 * pinch;
    o[3] = 0.2 + 0.75 * Math.pow(Math.abs(Math.sin(th)), 3) * (0.6 + 0.4 * Math.sin(ph * 4 + t * 2));
  },
  hyperdrive_ring(p, t, o) {
    const a = p.ra * TAU;
    const r = 0.55 + 0.25 * p.rb;
    const z = (p.rc - 0.5) * 0.24;
    const sp = a + t * (1.6 / r);
    o[0] = Math.cos(sp) * r;
    o[1] = Math.sin(sp) * r * 0.5;
    o[2] = z + 0.2 * Math.sin(sp * 3 + t);
    o[3] = 0.3 + 0.65 * Math.pow(Math.abs(Math.sin(sp * 2 + t * 3)), 2);
  },
  energy_shield(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const r = 0.85 + 0.05 * Math.sin(th * 8 + t * 4) + 0.03 * Math.sin(ph * 6 - t * 3);
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    const hit = Math.pow(Math.max(0, Math.sin(ph * 2 + t * 1.2)), 8);
    o[3] = 0.15 + 0.45 * Math.abs(Math.sin(th + t)) + 0.5 * hit;
  },
  force_field(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const r = 0.32 + 0.7 * Math.pow(Math.sin(th), 1.2) * (0.85 + 0.15 * Math.sin(ph * 8 + t * 2));
    o[0] = Math.sin(th) * Math.cos(ph) * r * 0.9;
    o[1] = Math.cos(th) * r * 1.1;
    o[2] = Math.sin(th) * Math.sin(ph) * r * 0.9;
    o[3] = 0.15 + 0.6 * Math.pow(Math.sin(th), 3) * (0.6 + 0.4 * Math.sin(ph * 3 + t * 1.5));
  },
  plasma_cannon(p, t, o) {
    const ph = frac(p.ra + t * 0.5);
    const a = p.rb * TAU;
    const rad = 0.35 * Math.pow(ph, 1.4) * (0.4 + 0.6 * p.rc);
    o[0] = -0.9 + 1.5 * ph;
    o[1] = Math.cos(a) * rad * 0.9;
    o[2] = Math.sin(a) * rad;
    o[3] = 0.2 + 0.8 * (1 - ph) * (0.6 + 0.4 * Math.sin(t * 5 + ph * 20));
  },
  laser_array(p, t, o) {
    const beam = Math.floor(p.ra * 4) % 4;
    const a = beam * (Math.PI / 4) + 0.3;
    const k = p.rb;
    const sway = 0.25 * Math.sin(t * 1.2 + beam);
    o[0] = -0.7 + 1.4 * k;
    o[1] = -0.7 + 1.4 * k * sway;
    o[2] = Math.cos(a) * 0.5 + (p.rc - 0.5) * 0.03;
    o[3] = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * k), 0.5);
  },
  ion_drive(p, t, o) {
    const ph = frac(p.ra + t * 0.6);
    const a = p.rb * TAU + ph * 3;
    const sp = 0.05 + 0.5 * ph;
    o[0] = -0.75 + 1.5 * ph;
    o[1] = Math.cos(a) * sp * 0.4;
    o[2] = Math.sin(a) * sp;
    o[3] = 0.15 + 0.75 * (1 - ph) * (0.6 + 0.4 * p.rc);
  },
  tesla_coil(p, t, o) {
    const k = p.ra;
    const a = p.rb * TAU + t * 2.5;
    const wrap = Math.pow(k, 1.3) * 2.1;
    const r = 0.05 + 0.38 * Math.pow(k, 0.8);
    o[0] = Math.cos(a * 2 + wrap * 9) * r;
    o[1] = -0.9 + wrap;
    o[2] = Math.sin(a * 2 + wrap * 9) * r;
    const arc = Math.pow(Math.abs(Math.sin(k * 14 + t * 3)), 10);
    o[3] = 0.2 + 0.5 * arc * (0.6 + 0.4 * p.rc);
  },
  quantum_foam(p, t, o) {
    const wob = 0.14 * Math.sin(t * 3 + p.ra * 25);
    o[0] = p.ux * 0.85 + wob;
    o[1] = p.uy * 0.85 - wob;
    o[2] = p.uz * 0.55 + 0.1 * Math.sin(t * 4 + p.rc * 9);
    o[3] = 0.2 + 0.55 * Math.abs(Math.sin(p.ra * 12 + t * 2)) + 0.2 * Math.abs(Math.sin(t + p.rb * 9));
  },
  particle_accelerator(p, t, o) {
    const r = 0.72;
    const layer = p.rb;
    const ang = p.ra * TAU + t * (1.8 + layer * 2.4);
    const y = (layer - 0.5) * 0.12 + 0.03 * Math.sin(ang * 3 + t);
    const w = 0.03;
    o[0] = Math.cos(ang) * r + Math.cos(ang + 1.57) * (p.rc - 0.5) * w;
    o[1] = y;
    o[2] = Math.sin(ang) * r + Math.sin(ang + 1.57) * (p.rc - 0.5) * w;
    o[3] = 0.35 + 0.6 * Math.pow(Math.abs(Math.sin(ang * 2)), 6);
  },
  hologram_planet(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const scan = Math.sin(th * 22 - t * 3);
    const r = 0.8 + 0.02 * scan;
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.15 + 0.75 * Math.pow(0.5 + 0.5 * scan, 3) * (p.rc > 0.5 ? 1 : 0.7);
  },
  drone_swarm(p, t, o) {
    const id = Math.floor(p.ra * 7);
    const cx = Math.sin(id * 2.1 + t * 0.5) * 0.55;
    const cy = Math.cos(id * 1.7 + t * 0.4) * 0.4;
    const cz = Math.sin(id * 3.3 + t * 0.3) * 0.45;
    const a = p.rb * TAU + t * 3;
    const r = 0.06 + 0.05 * p.rc;
    o[0] = cx + Math.cos(a) * r;
    o[1] = cy + Math.sin(a) * r * 0.6;
    o[2] = cz + Math.sin(a * 2) * r;
    o[3] = 0.45 + 0.5 * Math.abs(Math.sin(a * 2));
  },
  nanobot_cloud(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU;
    const r = 0.5 + 0.25 * Math.sin(th * 4 + t * 1.5) + 0.12 * Math.sin(ph * 5 + t * 2);
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.2 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 5 + p.ra * 40), 4);
  },
  fusion_core(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * (2 + p.rc * 3);
    const r = 0.12 + 0.42 * Math.pow(Math.abs(Math.sin(th)), 1.4) * (0.7 + 0.3 * Math.sin(ph * 3 + t * 4));
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 6 + p.ra * 30), 2);
  },
  antimatter_ring(p, t, o) {
    const a = p.ra * TAU;
    const r = 0.62 + 0.08 * Math.sin(p.rb * 18 + t * 3);
    const y = (p.rc < 0.5 ? 1 : -1) * (0.12 + 0.1 * Math.sin(a * 3 + t * 2));
    o[0] = Math.cos(a + t * 0.9) * r;
    o[1] = y;
    o[2] = Math.sin(a + t * 0.9) * r;
    o[3] = 0.25 + 0.7 * Math.pow(Math.abs(Math.sin(a * 4 - t * 3)), 3);
  },
  singularity_pulse(p, t, o) {
    const ph = frac(t * 0.5 + p.ra);
    const th = p.rb * Math.PI, an = p.rc * TAU;
    const r = 0.04 + 0.95 * ph;
    o[0] = Math.sin(th) * Math.cos(an) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(an) * r;
    o[3] = (1 - ph) * (ph < 0.08 ? 1 : 0.8);
  },
  tachyon_stream(p, t, o) {
    const ph = frac(p.ra + t * 0.9);
    const lane = Math.floor(p.rb * 5);
    const an = p.rc * TAU;
    const rad = 0.2 + 0.25 * Math.sin(ph * Math.PI);
    o[0] = -1 + 2 * ph;
    o[1] = Math.cos(an + lane) * rad * 0.5;
    o[2] = Math.sin(an + lane) * rad * 0.5 + (lane - 2) * 0.12;
    o[3] = 0.2 + 0.8 * (1 - Math.abs(ph - 0.5) * 1.6);
  },
  subspace_rift(p, t, o) {
    const u = p.ra;
    const r = 0.06 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 2);
    const ang = p.rb * TAU + t * 1.5 + u * 5;
    o[0] = (u - 0.5) * 1.9;
    o[1] = Math.cos(ang) * r;
    o[2] = Math.sin(ang) * r;
    o[3] = 0.2 + 0.75 * Math.abs(Math.sin(ang * 2 + t * 2)) * (0.5 + 0.5 * p.rc);
  },
  photon_torus(p, t, o) {
    const a = p.ra * TAU + t * 1.2;
    const b = p.rb * TAU + t * 2.4;
    const rr = 0.18;
    o[0] = Math.cos(a) * (0.62 + Math.cos(b) * rr);
    o[1] = Math.sin(b) * rr;
    o[2] = Math.sin(a) * (0.62 + Math.cos(b) * rr);
    o[3] = 0.25 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(b + a * 2 + t * 3), 2);
  },
  data_constellation(p, t, o) {
    const node = [[-0.8, 0.5, 0.1], [-0.4, -0.6, -0.2], [0.1, 0.3, 0.4], [0.5, -0.4, 0.2], [0.9, 0.6, -0.1], [-0.2, 0.8, -0.4], [0.6, 0.1, -0.5], [-0.6, -0.1, 0.5], [0.2, -0.8, 0.3]];
    const id = Math.floor(p.ra * 8) % 8;
    const a = node[id], b = node[(id + 1) % 9];
    const u = p.rb;
    const wob = 0.05 * Math.sin(Math.PI * u) * Math.sin(t + id);
    o[0] = a[0] + (b[0] - a[0]) * u + wob;
    o[1] = a[1] + (b[1] - a[1]) * u - wob;
    o[2] = a[2] + (b[2] - a[2]) * u;
    const nodeGlow = Math.pow(Math.max(0, Math.sin(t * 3 + id * 1.7)), 3);
    o[3] = 0.25 + 0.4 * Math.pow(Math.sin(Math.PI * u), 2) + 0.35 * nodeGlow * (1 - Math.abs(u - 0.5) * 2);
  },
  neural_spark(p, t, o) {
    const x = (p.rb - 0.5) * 1.7;
    const y = -0.7 + 1.4 * p.ra;
    const pulse = frac(t * 0.7 - p.rb * 1.2);
    o[0] = x;
    o[1] = y + 0.22 * Math.sin(x * 5 + t * 2.5 + p.ra * 6);
    o[2] = (p.rc - 0.5) * 0.5 + 0.2 * Math.sin(x * 3 + t);
    o[3] = 0.15 + 0.85 * Math.pow(1 - Math.abs(2 * pulse - 1), 4);
  },
  circuit_heart(p, t, o) {
    const u = p.ra * TAU;
    const beat = 0.85 + 0.15 * Math.pow(Math.abs(Math.sin(t * 3.2)), 0.5);
    const hx = 16 * Math.pow(Math.sin(u), 3);
    const hy = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
    const inner = p.rc > 0.6;
    const edge = inner ? 0.4 + 0.45 * p.rb : Math.pow(p.rb, 0.25);
    o[0] = Math.round(hx * edge / 2.4) * 2.4 * 0.052 * beat;
    o[1] = (hy / 16) * 0.75 * beat * edge;
    o[2] = (p.rc - 0.5) * 0.12;
    o[3] = inner
      ? 0.2 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(u * 6 + t * 6), 4)
      : 0.35 + 0.6 * Math.pow(1 - edge, 1.2) * (0.6 + 0.4 * Math.sin(u * 8 + t * 4));
  },
  reactor_core(p, t, o) {
    const a = p.ra * TAU + t * 3;
    const ring = Math.floor(p.rb * 3);
    const rad = 0.2 + ring * 0.24 + 0.03 * Math.sin(a * 5 + t * 2);
    o[0] = Math.cos(a) * rad;
    o[1] = (p.rc - 0.5) * 0.16 + 0.05 * Math.sin(a * 2);
    o[2] = Math.sin(a) * rad;
    o[3] = 0.3 + 0.65 * Math.pow(Math.abs(Math.sin(a * 3 + ring)), 2);
  },
  gyroscope_rig(p, t, o) {
    const ringId = Math.floor(p.ra * 3) % 3;
    const a = p.rb * TAU + t * (1.2 + ringId * 0.6) * (ringId % 2 ? -1 : 1);
    const r = 0.55 + ringId * 0.18;
    const cr = Math.cos(a) * r, sr = Math.sin(a) * r;
    const th = ringId * 1.05;
    o[0] = cr;
    o[1] = sr * Math.sin(th) + (p.rc - 0.5) * 0.08;
    o[2] = sr * Math.cos(th);
    o[3] = 0.3 + 0.6 * Math.pow(Math.abs(Math.sin(a * 2)), 3);
  },
  drone_lattice(p, t, o) {
    const gx = Math.round(p.ux * 2) / 2, gy = Math.round(p.uy * 2) / 2, gz = Math.round(p.uz * 2) / 2;
    const pulse = Math.sin(t * 2.5 + gx * 3 + gy * 2 + gz);
    o[0] = gx * 0.85 + 0.05 * Math.sin(t * 2 + gy * 4);
    o[1] = gy * 0.85 + 0.05 * Math.cos(t * 2.2 + gz * 4);
    o[2] = gz * 0.85 + 0.05 * Math.sin(t * 1.8 + gx * 4);
    o[3] = 0.2 + 0.65 * Math.pow(0.5 + 0.5 * pulse, 2);
  },
  ion_thruster(p, t, o) {
    const ph = frac(p.ra + t * 0.8);
    const a = p.rb * TAU;
    const cone = 0.04 + 0.42 * ph;
    o[0] = Math.cos(a) * cone - 0.35 + 0.7 * (1 - ph) * 0.2;
    o[1] = (p.rc - 0.5) * 0.1;
    o[2] = Math.sin(a) * cone;
    o[3] = 0.15 + 0.8 * (1 - ph) * (0.5 + 0.5 * Math.sin(t * 8 + ph * 12));
  },
  // ---------- природа ----------
  monsoon(p, t, o) {
    const ph = frac(p.ra + t * 0.7);
    const x = (p.rb - 0.5) * 1.8;
    o[0] = x + 0.35 * Math.sin(t * 0.8 + p.rb * 4);
    o[1] = 0.95 - 1.9 * ph;
    o[2] = (p.rc - 0.5) * 0.8 + 0.3 * Math.cos(t * 0.6 + x * 2);
    o[3] = 0.15 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.5 + p.ra * 20));
  },
  dust_devil(p, t, o) {
    const hh = frac(t * 0.3 + p.ra);
    const rad = 0.05 + 0.5 * Math.pow(hh, 1.1);
    const ang = p.rb * TAU + t * (3 / (0.3 + hh)) + hh * 12;
    o[0] = Math.cos(ang) * rad;
    o[1] = -0.9 + 1.8 * hh;
    o[2] = Math.sin(ang) * rad;
    o[3] = 0.15 + 0.6 * hh * (0.6 + 0.4 * Math.sin(ang * 2 + t * 3));
  },
  hailstorm(p, t, o) {
    const ph = frac(p.ra + t / 1.1);
    const bounce = Math.abs(Math.sin(ph * Math.PI * 1.5));
    o[0] = (p.rb - 0.5) * 1.8 + 0.1 * ph;
    o[1] = 0.9 - 1.7 * ph + 0.18 * bounce;
    o[2] = (p.rc - 0.5) * 0.9;
    o[3] = 0.35 + 0.5 * (1 - ph);
  },
  fog_bank(p, t, o) {
    const x = (p.ra - 0.5) * 1.9 + 0.15 * Math.sin(t * 0.3 + p.rc * 5);
    o[0] = x;
    o[1] = (p.rb - 0.5) * 0.5 - 0.15 + 0.08 * Math.sin(t * 0.5 + x * 3);
    o[2] = (p.rc - 0.5) * 0.9;
    o[3] = 0.1 + 0.3 * Math.pow(Math.abs(Math.sin(x * 3 + t * 0.4)), 2);
  },
  rainbow_mist(p, t, o) {
    const a = p.ra * Math.PI;
    const band = p.rb;
    const r = 0.75 + 0.15 * Math.sin(a * 3 + t);
    o[0] = Math.cos(a) * r;
    o[1] = -0.5 + 1.1 * band + 0.1 * Math.sin(t + a * 2);
    o[2] = Math.sin(a) * r * 0.4;
    o[3] = 0.25 + 0.65 * Math.pow(Math.sin(Math.PI * band), 1.5) * (0.5 + 0.5 * Math.sin(a * 5 + t * 2));
  },
  lightning_web(p, t, o) {
    const bolt = Math.floor(p.ra * 4) % 4;
    const ph = frac(t * 0.9 + p.rc);
    const seed = bolt * 7.3 + Math.floor(ph * 7) * 3.1;
    o[0] = -0.8 + 1.6 * ph + Math.sin(seed * 5.1) * 0.09;
    o[1] = Math.sin(bolt * 1.7 + ph * 4) * 0.5 + Math.cos(seed * 3.7) * 0.08;
    o[2] = Math.sin(bolt + ph * 6) * 0.3;
    o[3] = ph < 0.12 || ph > 0.88 ? 0.4 : 0.35 + 0.65 * Math.abs(Math.sin(seed * 9));
  },
  volcano_plume(p, t, o) {
    const ph = frac(t * 0.25 + p.ra);
    const a = p.rb * TAU;
    const spread = 0.08 + 0.55 * ph;
    o[0] = Math.cos(a) * spread * (0.5 + 0.5 * ph);
    o[1] = -0.55 + 1.5 * Math.pow(ph, 0.7);
    o[2] = Math.sin(a) * spread;
    o[3] = 0.2 + 0.8 * Math.pow(1 - ph, 1.6) * (0.6 + 0.4 * Math.sin(t * 3 + p.rc * 15));
  },
  lava_fountain(p, t, o) {
    const tau = frac((t * 0.8 + p.ra) / 1.6) * 1.6;
    const vy = 1.6 + p.rb * 0.6;
    const a = p.rc * TAU;
    o[0] = Math.cos(a) * (0.06 + 0.4 * tau);
    o[1] = -0.75 + vy * tau - 0.9 * tau * tau;
    o[2] = Math.sin(a) * (0.06 + 0.4 * tau);
    o[3] = 0.35 + 0.65 * (1 - tau / 1.6);
  },
  geyser_field(p, t, o) {
    const vent = Math.floor(p.ra * 3) % 3;
    const vx = (vent - 1) * 0.55, vz = vent % 2 ? 0.25 : -0.25;
    const cyc = frac(t * 0.22 + vent * 0.33);
    const burst = cyc < 0.45 ? cyc / 0.45 : 1 - (cyc - 0.45) / 0.55;
    const a = p.rb * TAU;
    const r = 0.03 + 0.16 * burst * p.rc;
    const h = 1.1 * burst * Math.pow(p.rc, 0.8);
    o[0] = vx + Math.cos(a) * r;
    o[1] = -0.75 + h;
    o[2] = vz + Math.sin(a) * r;
    o[3] = 0.15 + 0.8 * (1 - h / 1.1) * burst;
  },
  coral_bloom(p, t, o) {
    const branch = Math.floor(p.ra * 5) % 5;
    const k = p.rb;
    const sway = 0.18 * Math.sin(t * 0.9 + branch + k * 4);
    const ang = branch * 1.256 + 0.3;
    o[0] = Math.cos(ang) * k * 0.6 + sway * k;
    o[1] = -0.85 + 1.2 * k + 0.1 * Math.sin(k * 9 + t);
    o[2] = Math.sin(ang) * k * 0.6 + 0.15 * Math.sin(k * 7 + branch);
    o[3] = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(k * 12 + t * 2 + p.rc * 8));
  },
  plankton_glow(p, t, o) {
    const a = p.ra * TAU + t * 0.5;
    const r = 0.2 + 0.8 * p.rb;
    const glow = Math.pow(Math.max(0, Math.sin(t * 2 + p.rb * 24 + p.ra * 9)), 6);
    o[0] = Math.cos(a) * r;
    o[1] = -0.25 + 0.5 * Math.sin(a * 2 + t * 1.5) + (p.rc - 0.5) * 0.3;
    o[2] = Math.sin(a) * r * 0.8;
    o[3] = 0.08 + 0.85 * glow;
  },
  dandelion_seed(p, t, o) {
    const a = p.ra * TAU;
    const r = p.rb;
    const wind = 0.25 * Math.sin(t * 0.8 + p.rc * 3);
    o[0] = Math.cos(a) * r * 0.8 + wind;
    o[1] = -0.4 + 0.9 * p.rc + 0.15 * Math.sin(t + a * 3);
    o[2] = Math.sin(a) * r * 0.5;
    o[3] = 0.2 + 0.6 * (1 - r) + 0.2 * Math.sin(t * 3 + p.rc * 20);
  },
  pollen_wind(p, t, o) {
    const ph = frac(p.ra + t * 0.16);
    const x = -1 + 2 * ph;
    o[0] = x;
    o[1] = (p.rb - 0.5) * 1.4 + 0.2 * Math.sin(x * 3 + t + p.rc * 5);
    o[2] = (p.rc - 0.5) * 0.9 + 0.15 * Math.cos(x * 2 - t);
    o[3] = 0.15 + 0.65 * Math.pow(Math.sin(Math.PI * ph), 1.5) * (0.6 + 0.4 * Math.sin(t * 4 + p.rb * 20));
  },
  maple_seeds(p, t, o) {
    const ph = frac(p.ra + t * 0.18);
    const spin = t * 5 + p.rb * TAU;
    o[0] = -0.9 + 1.8 * ph + 0.2 * Math.cos(spin) * ph;
    o[1] = 0.8 - 1.6 * ph + 0.08 * Math.sin(spin * 2);
    o[2] = (p.rc - 0.5) * 0.8 + 0.2 * Math.sin(spin) * ph;
    o[3] = 0.25 + 0.6 * Math.abs(Math.sin(spin)) * (0.5 + 0.5 * p.rb);
  },
  koi_vortex(p, t, o) {
    const fish = Math.floor(p.ra * 5) % 5;
    const k = p.rb;
    const ang = t * (0.9 + fish * 0.12) + fish * 1.256;
    const r = 0.3 + 0.5 * Math.sin(k * Math.PI) + fish * 0.04;
    const wob = 0.2 * Math.sin(k * 9 + t * 4 + fish);
    o[0] = Math.cos(ang) * r + Math.cos(ang + 1.57) * wob * 0.2;
    o[1] = (p.rc - 0.5) * 0.3 + 0.08 * Math.sin(k * 8 + t * 2);
    o[2] = Math.sin(ang) * r + Math.sin(ang + 1.57) * wob * 0.2;
    o[3] = 0.3 + 0.6 * Math.pow(Math.sin(k * Math.PI), 0.6) * (0.6 + 0.4 * Math.sin(k * 14 + t * 3));
  },
  moth_swarm(p, t, o) {
    const id = Math.floor(p.ra * 6) % 6;
    const cx = Math.sin(id * 2.3) * 0.6, cy = Math.cos(id * 1.9) * 0.45, cz = Math.sin(id * 3.1) * 0.5;
    const flap = Math.sin(t * 12 + id);
    const a = p.rb * TAU;
    const r = 0.05 + 0.08 * p.rc;
    o[0] = cx + Math.cos(a) * r * (0.6 + 0.4 * flap) + 0.2 * Math.sin(t * 0.8 + id);
    o[1] = cy + Math.sin(a) * r * 0.5 + 0.12 * Math.cos(t * 1.3 + id * 2);
    o[2] = cz + Math.sin(a) * r * (0.6 + 0.4 * Math.abs(flap));
    o[3] = 0.25 + 0.55 * (0.5 + 0.5 * flap);
  },
  firefly_lantern(p, t, o) {
    const a = p.ra * TAU;
    const r = 0.85 + 0.08 * Math.sin(a * 3);
    o[0] = Math.cos(a) * r * 0.9 + 0.06 * Math.sin(t * 2 + p.rc * 9);
    o[1] = -0.25 + 1.1 * p.rb + 0.12 * Math.sin(t * 1.7 + p.rc * 8);
    o[2] = Math.sin(a) * r * 0.9;
    o[3] = 0.12 + 0.85 * Math.pow(Math.max(0, Math.sin(t * 2.2 + p.ra * 30 + p.rb * 10)), 4);
  },
  butterfly_wing(p, t, o) {
    const side = p.ra < 0.5 ? -1 : 1;
    const u = p.rb;
    const flap = Math.cos(t * 3.5);
    const span = Math.sin(u * Math.PI);
    o[0] = side * 0.95 * span * (0.35 + 0.65 * Math.abs(flap)) * 0.7;
    o[1] = 0.125 * Math.sin(u * Math.PI * 2) * side + 0.15 * Math.sin(t * 3.5) * span;
    o[2] = side * 0.52 * span * span;
    o[3] = 0.25 + 0.65 * Math.pow(span, 0.4) * (0.6 + 0.4 * flap);
  },
  squid_glide(p, t, o) {
    const k = p.ra;
    const a = p.rb * TAU + k * 3 + t * 2;
    const mantle = 0.12 + 0.35 * Math.sin(k * Math.PI * 0.85);
    o[0] = Math.cos(a) * mantle * 0.6 + 0.25 * Math.sin(t * 0.7);
    o[1] = 0.3 - 0.9 * k + 0.12 * Math.sin(t * 1.2);
    o[2] = Math.sin(a) * mantle * 0.6;
    o[3] = 0.2 + 0.7 * (1 - k) * (0.6 + 0.4 * Math.sin(a * 2 + t * 3));
  },
  seahorse_drift(p, t, o) {
    const k = p.ra;
    const a = p.rb * TAU;
    const r = 0.06 + 0.12 * Math.abs(Math.sin(k * 6));
    o[0] = -0.35 + 0.22 * Math.sin(k * 7 + t * 1.4) + Math.cos(a) * r;
    o[1] = 0.7 - 1.4 * k;
    o[2] = Math.sin(a) * r;
    o[3] = 0.25 + 0.65 * Math.abs(Math.sin(k * 8 + t)) * (0.6 + 0.4 * p.rc);
  },
  kelp_forest(p, t, o) {
    const stalk = Math.floor(p.ra * 4) - 1.5;
    const k = p.rb;
    const sway = 0.22 * Math.sin(t * 1.1 + stalk + k * 3) * k;
    o[0] = stalk * 0.42 + sway + 0.04 * Math.sin(k * 14 + t * 2);
    o[1] = -0.9 + 1.75 * k;
    o[2] = 0.12 * Math.cos(k * 6 + stalk) + 0.08 * Math.sin(t + p.rc * 5);
    o[3] = 0.2 + 0.55 * k + 0.15 * Math.sin(k * 10 + t * 2);
  },
  leaf_storm(p, t, o) {
    const ang = p.ra * TAU + t * (0.8 / (0.4 + p.rb));
    const r = 0.25 + 0.75 * p.rb;
    const spin = t * 4 + p.rc * TAU;
    o[0] = Math.cos(ang) * r;
    o[1] = 0.25 * Math.sin(ang * 2 + t) + 0.12 * Math.sin(spin);
    o[2] = Math.sin(ang) * r;
    o[3] = 0.2 + 0.55 * Math.abs(Math.sin(spin)) * (0.6 + 0.4 * p.rc);
  },
  // ---------- магия и предметы ----------
  magic_carpet(p, t, o) {
    const x = (p.ra - 0.5) * 1.5;
    const z = (p.rb - 0.5) * 1.0;
    o[0] = x;
    o[1] = 0.16 * Math.sin(x * 5 + t * 2) + 0.08 * Math.sin(z * 7 - t * 1.5) - 0.1;
    o[2] = z;
    o[3] = 0.2 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(x * 8 + z * 6 + t * 3), 2);
  },
  rune_explosion(p, t, o) {
    const ph = frac(t * 0.35 + p.ra);
    const ang = p.rb * TAU;
    const r = 0.05 + 0.9 * ph;
    const spike = 0.6 + 0.4 * Math.sin(ang * 8);
    o[0] = Math.cos(ang) * r * spike;
    o[1] = Math.sin(ang) * r * spike;
    o[2] = (p.rc - 0.5) * 0.3 * (1 - ph);
    o[3] = (1 - ph) * (0.55 + 0.45 * Math.abs(Math.sin(ang * 8)));
  },
  potion_smoke(p, t, o) {
    const ph = frac(p.ra + t * 0.28);
    const a = p.rb * TAU + ph * 4 + t;
    const r = 0.05 + 0.32 * ph;
    o[0] = Math.cos(a) * r + 0.12 * Math.sin(ph * 9 + t);
    o[1] = -0.6 + 1.25 * ph;
    o[2] = Math.sin(a) * r + 0.12 * Math.cos(ph * 8 + t);
    o[3] = 0.12 + 0.45 * Math.sin(Math.PI * ph) * (0.6 + 0.4 * p.rc);
  },
  spell_circle(p, t, o) {
    if (p.ra < 0.55) {
      const a = p.rb * TAU;
      const r = 0.55 + Math.floor(p.rc * 3) / 3 * 0.3 + 0.03 * Math.sin(a * 6 + t * 2);
      o[0] = Math.cos(a) * r;
      o[1] = 0.02 * Math.sin(a * 3 + t);
      o[2] = Math.sin(a) * r;
      o[3] = 0.3 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(a * 5 + t * 2), 2);
    } else {
      const s = Math.floor(p.rc * 6) / 6;
      const u = frac(s + p.rb);
      const r = 0.15 + 0.6 * u;
      const ang = s * TAU + u * 1.5 + t * 0.4;
      o[0] = Math.cos(ang) * r;
      o[1] = 0.02;
      o[2] = Math.sin(ang) * r;
      o[3] = 0.85 - 0.5 * u;
    }
  },
  phoenix_egg(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + Math.sin(t * 0.6 + p.rc * 6) * 0.2;
    const egg = 1 + 0.22 * (p.ra - 0.5);
    const r = (0.45 + 0.12 * Math.sin(t * 1.5 + p.rc * 12)) * egg;
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r * 1.25;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = 0.2 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(ph * 3 + t * 4), 2);
  },
  dragon_scales(p, t, o) {
    const u = p.ra * 2.2;
    const v = p.rb * TAU;
    const r = 0.28 + 0.55 * Math.pow(u / 2.2, 0.9);
    const scale = 0.06 * Math.abs(Math.sin(u * 12 + v * 4 + t * 2));
    const a = v + t * 0.8 + u * 3;
    o[0] = (r + scale) * Math.cos(a);
    o[1] = -0.7 + 1.4 * (u / 2.2) + 0.1 * Math.sin(v * 2 + t);
    o[2] = (r + scale) * Math.sin(a);
    o[3] = 0.2 + 0.65 * Math.pow(Math.abs(Math.sin(u * 12 + v * 4 + t * 2)), 0.6);
  },
  crystal_growth(p, t, o) {
    const dirId = Math.floor(p.ra * 6) % 6;
    const fx = [1, -1, 0, 0, 0.7, -0.7][dirId];
    const fz = [0, 0, 1, -1, 0.7, -0.7][dirId];
    const fy = [0.35, 0.35, 0.35, 0.35, -0.35, -0.35][dirId];
    const k = Math.pow(p.rb, 0.8) * (0.8 + 0.2 * Math.sin(t * 1.2 + dirId));
    const w = 0.09 * (1 - k * 0.5) * p.rc;
    o[0] = fx * k + w;
    o[1] = fy * k - 0.2 + w * 0.6;
    o[2] = fz * k - w;
    o[3] = 0.25 + 0.7 * (1 - k * 0.6) * (0.6 + 0.4 * Math.sin(k * 9 + t * 3));
  },
  alchemy_circle(p, t, o) {
    const layer = p.ra;
    const a = p.rb * TAU + t * 0.6;
    if (layer < 0.3) {
      o[0] = Math.cos(a) * 0.7; o[1] = 0; o[2] = Math.sin(a) * 0.7;
      o[3] = 0.75;
    } else if (layer < 0.6) {
      const h = Math.floor(p.rc * 2) % 2;
      const r = 0.38;
      const ang = a + (h ? Math.PI / 2 : 0);
      o[0] = Math.cos(ang) * r * (h ? 1 : 0.9); o[1] = Math.cos(ang) * r; o[2] = Math.sin(ang) * r * (h ? 1 : 0.9);
      o[3] = 0.65;
    } else {
      const ang = a * 3;
      const k = frac(p.rc * 4 + t * 0.15);
      const r = 0.25 + 0.45 * k;
      o[0] = Math.cos(ang) * r; o[1] = 0.05 * Math.sin(ang * 3 + t); o[2] = Math.sin(ang) * r;
      o[3] = 0.35 + 0.5 * Math.sin(Math.PI * k);
    }
  },
  star_chart(p, t, o) {
    const th = p.ra * Math.PI;
    const ph = p.rb * TAU + t * 0.25;
    const grid = Math.abs(Math.sin(th * 12)) < 0.16 || Math.abs(Math.sin(ph * 12)) < 0.16;
    const r = grid ? 0.85 : 0.85 + 0.06 * Math.sin(t * 1.3 + p.rc * 12);
    o[0] = Math.sin(th) * Math.cos(ph) * r;
    o[1] = Math.cos(th) * r;
    o[2] = Math.sin(th) * Math.sin(ph) * r;
    o[3] = grid ? 0.2 + 0.25 * Math.sin(ph * 6 + t) : 0.55 + 0.45 * Math.sin(t * 3 + p.rc * 30);
  },
  rune_shield(p, t, o) {
    const a = p.ra * TAU;
    const k = p.rb;
    const hex = Math.cos(a * 6);
    const r = 0.82 + 0.07 * hex + 0.03 * Math.sin(t * 2 + p.rc * 10);
    const y = (p.rc - 0.5) * 0.9;
    const shrink = 1 - 0.15 * y * y;
    o[0] = Math.cos(a + t * 0.3) * r * shrink;
    o[1] = y;
    o[2] = Math.sin(a + t * 0.3) * r * shrink;
    o[3] = 0.2 + 0.75 * Math.pow(Math.abs(Math.cos(a * 6 + t * 1.5)), 3) * (0.6 + 0.4 * k);
  },
};
