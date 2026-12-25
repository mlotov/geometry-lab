// js/shapes45.js — пакет 45: поверхности.
import { grid } from './shape-kit.js';

const TAU = Math.PI * 2;

function merge(...parts) {
  const verts = [], edges = [];
  for (const p of parts) {
    const base = verts.length;
    for (const v of p.verts) verts.push(v);
    for (const [a, b] of p.edges) edges.push([base + a, base + b]);
  }
  return { verts, edges };
}

export const WIREFRAME_PACK45 = {
  // 1. Розетка-тор
  rosette_torus: () => grid(40, 14, (s, t) => {
    const u = s * TAU, v = t * TAU;
    const R = 1 + 0.1 * Math.cos(5 * u);
    const rt = 0.3 + 0.09 * Math.sin(5 * u);
    return [(R + rt * Math.cos(v)) * Math.cos(u), rt * Math.sin(v), (R + rt * Math.cos(v)) * Math.sin(u)];
  }, true, true),

  // 2. Капля
  teardrop: () => grid(18, 22, (s, t) => {
    const u = s * TAU;
    const y = -1 + 2 * t;
    const r = 0.85 * Math.sin(Math.PI * t) * (1 - 0.38 * t);
    return [r * Math.cos(u), y, r * Math.sin(u)];
  }, true, false),

  // 3. Лента с тройным скручиванием
  triple_twist_band: () => grid(48, 5, (s, t) => {
    const u = s * TAU, tw = 3 * u + Math.PI / 2;
    const w = (t - 0.5) * 0.8;
    const cv = Math.cos(tw) * w, sv = Math.sin(tw) * w;
    return [Math.cos(u) + sv * Math.cos(u), cv, Math.sin(u) + sv * Math.sin(u)];
  }, true, false),

  // 4. Мяч для гольфа
  golf_ball: () => grid(36, 18, (s, t) => {
    const u = s * TAU, v = t * Math.PI;
    const dent = Math.sqrt(Math.max(0, Math.sin(8 * u) * Math.sin(8 * v))) * 0.085;
    const r = 1 - dent;
    return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u)];
  }, true, false),

  // 5. Мыльная пена
  soap_foam: () => {
    const sphere = (cx, cy, cz, r) => grid(12, 8, (s, t) => {
      const u = s * TAU, v = t * Math.PI;
      return [cx + r * Math.sin(v) * Math.cos(u), cy + r * Math.cos(v), cz + r * Math.sin(v) * Math.sin(u)];
    }, true, false);
    const parts = [sphere(0, 0, 0, 0.46)];
    for (const [dx, dy, dz] of [[0.52, 0, 0], [-0.52, 0, 0], [0, 0.5, 0], [0, -0.5, 0], [0, 0, 0.52], [0, 0, -0.52]])
      parts.push(sphere(dx, dy, dz, 0.3));
    return merge(...parts);
  },

  // 6. Астроидальный эллипсоид
  astroidal_ellipsoid: () => grid(28, 16, (s, t) => {
    const u = s * TAU, v = (t - 0.5) * Math.PI;
    const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
    const k = 1.35;
    return [k * cu * cu * cu * cv * cv * cv, k * su * su * su * cv * cv * cv, k * sv * sv * sv];
  }, true, false),

  // 7. Плетёный тор (три винтовых гребня)
  braid_torus: () => grid(48, 14, (s, t) => {
    const u = s * TAU, v = t * TAU;
    const R = 1 + 0.12 * Math.cos(3 * u + 2 * v);
    const rr = 0.26;
    return [(R + rr * Math.cos(v)) * Math.cos(u), rr * Math.sin(v), (R + rr * Math.cos(v)) * Math.sin(u)];
  }, true, true),
};
