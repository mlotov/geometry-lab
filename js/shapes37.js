// js/shapes37.js — пакет 37: поверхности.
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

export const WIREFRAME_PACK37 = {
  // 1. Седло обезьяны: z = x^3 - 3xy^2
  monkey_saddle: () => grid(20, 20, (s, t) => {
    const x = -1 + 2 * s, y = -1 + 2 * t;
    return [x, y, 0.55 * (x * x * x - 3 * x * y * y)];
  }),

  // 2. Трубка вокруг трилистника
  trefoil_tube: () => {
    const C = (t) => {
      const k = 0.45;
      return [
        k * (Math.sin(t) + 2 * Math.sin(2 * t)),
        k * (Math.cos(t) - 2 * Math.cos(2 * t)),
        -k * Math.sin(3 * t),
      ];
    };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };
    const frame = (t) => {
      const p = C(t);
      const T = norm(sub(C(t + 0.01), C(t - 0.01)));
      let N = cross(T, [0, 0, 1]);
      if (Math.hypot(...N) < 0.05) N = cross(T, [1, 0, 0]);
      N = norm(N);
      const B = norm(cross(T, N));
      return { p, N, B };
    };
    return grid(64, 8, (s, t) => {
      const { p, N, B } = frame(s * TAU);
      const u = t * TAU, r = 0.16;
      const cu = Math.cos(u) * r, su = Math.sin(u) * r;
      return [p[0] + N[0] * cu + B[0] * su, p[1] + N[1] * cu + B[1] * su, p[2] + N[2] * cu + B[2] * su];
    }, true, true);
  },

  // 3. Поверхность Романа (проекция сферы через (uv, uw, vw))
  roman_surface: () => grid(36, 20, (s, t) => {
    const th = s * Math.PI, ph = t * TAU;
    const u = Math.sin(th) * Math.cos(ph);
    const v = Math.sin(th) * Math.sin(ph);
    const w = Math.cos(th);
    const k = 1.6;
    return [u * v * k, u * w * k, v * w * k];
  }, false, true),

  // 4. Скрученный тор
  twisted_torus: () => grid(40, 14, (s, t) => {
    const u = s * TAU, v = t * TAU, R = 1, rt = 0.32, tw = 3 * u;
    const rad = [Math.cos(u), 0, Math.sin(u)];
    const c = Math.cos(tw), sn = Math.sin(tw);
    const ax = [c * rad[0], sn, c * rad[2]];
    const ay = [-sn * rad[0], c, -sn * rad[2]];
    const cv = Math.cos(v) * rt, sv = Math.sin(v) * rt;
    return [R * rad[0] + ax[0] * cv + ay[0] * sv, ax[1] * cv + ay[1] * sv, R * rad[2] + ax[2] * cv + ay[2] * sv];
  }, true, true),

  // 5. Ограниченное седло
  bounded_saddle: () => grid(24, 24, (s, t) => {
    const x = -1.4 + 2.8 * s, y = -1.4 + 2.8 * t;
    return [x, 1.3 * (x * x - y * y) / (1 + x * x + y * y), y];
  }),

  // 6. Тор с закруглённым квадратным сечением
  rounded_square_torus: () => grid(36, 16, (s, t) => {
    const u = s * TAU, v = t * TAU, R = 1, rt = 0.34;
    const p = (w) => Math.sign(w) * Math.pow(Math.abs(w), 0.5);
    const cv = p(Math.cos(v)) * rt, sv = p(Math.sin(v)) * rt;
    return [(R + cv) * Math.cos(u), sv, (R + cv) * Math.sin(u)];
  }, true, true),

  // 7. Двуполостный гиперболоид
  hyperboloid_two_sheet: () => {
    const sheet = (sign) => grid(20, 10, (s, t) => {
      const u = s * TAU, r = 0.04 + t * 1.25;
      return [r * Math.cos(u), sign * 0.9 * Math.sqrt(1 + r * r), r * Math.sin(u)];
    }, true, false);
    return merge(sheet(1), sheet(-1));
  },
};
