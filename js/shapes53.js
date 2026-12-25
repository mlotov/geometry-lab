// js/shapes53.js — пакет 53: поверхности.
import { grid } from './shape-kit.js';

const TAU = Math.PI * 2;

// Труба вокруг пространственной кривой fn(t), t в [0, 1].
function tubeAround(fn, radius, nu, nv, closed = false) {
  const eps = 1e-3;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  return grid(nu, nv, (s, t) => {
    const u = s * (closed ? 1 : 1);
    const p = fn(u);
    const a = fn(Math.min(1, u + eps)), b = fn(Math.max(0, u - eps));
    const T = norm(sub(a, b));
    let N = cross(T, [0, 0, 1]);
    if (Math.hypot(...N) < 0.05) N = cross(T, [1, 0, 0]);
    N = norm(N);
    const B = norm(cross(T, N));
    const v = t * TAU;
    const cu = radius * Math.cos(v), su = radius * Math.sin(v);
    return [p[0] + N[0] * cu + B[0] * su, p[1] + N[1] * cu + B[1] * su, p[2] + N[2] * cu + B[2] * su];
  }, closed, true);
}

export const WIREFRAME_PACK53 = {
  // 1. Тор с эллиптическим сечением
  elliptic_torus: () => grid(40, 16, (s, t) => {
    const u = s * TAU, v = t * TAU, R = 1;
    return [(R + 0.42 * Math.cos(v)) * Math.cos(u), 0.2 * Math.sin(v), (R + 0.42 * Math.cos(v)) * Math.sin(u)];
  }, true, true),

  // 2. Поверхность-арахис
  peanut_surface: () => grid(20, 26, (s, t) => {
    const u = s * TAU;
    const y = -1 + 2 * t;
    const r = Math.sin(Math.PI * t) * (0.78 - 0.36 * Math.exp(-(((t - 0.5) / 0.12) ** 2)));
    return [r * Math.cos(u), y, r * Math.sin(u)];
  }, true, false),

  // 3. Скатанная спиральная труба
  rolled_spiral_tube: () => tubeAround((t) => {
    const a = t * 5.2 * Math.PI;
    const R = 0.1 + 0.135 * a;
    return [R * Math.cos(a), 0.12 * Math.sin(a * 0.5), R * Math.sin(a)];
  }, 0.1, 80, 7, false),

  // 4. Арочная оболочка
  arch_surface: () => grid(24, 14, (s, t) => {
    const x = -1 + 2 * s, z = -0.7 + 1.4 * t;
    return [x, 0.9 * (1 - x * x) - 0.35 + 0.18 * Math.sin(Math.PI * t), z];
  }),

  // 5. Каннелированная колонна
  fluted_column: () => grid(48, 14, (s, t) => {
    const u = s * TAU, y = -1 + 2 * t;
    const r = (0.58 + 0.065 * Math.cos(8 * u)) * (1 - 0.09 * y * y);
    return [r * Math.cos(u), y, r * Math.sin(u)];
  }, true, false),

  // 6. Провисающая ткань
  catenary_patch: () => grid(24, 24, (s, t) => {
    const x = -1.05 + 2.1 * s, z = -1.05 + 2.1 * t;
    return [x, 0.55 * (Math.cosh(0.9 * x) * Math.cosh(0.9 * z) - 1.5), z];
  }),

  // 7. Винтовая рампа на конусе
  spiral_ramp: () => grid(70, 6, (s, t) => {
    const u = t * 4 * Math.PI;
    const a = u / (4 * Math.PI);
    const r = 0.22 + 0.52 * a + (s - 0.5) * 0.3;
    return [r * Math.cos(u), -0.75 + 1.5 * a, r * Math.sin(u)];
  }, false, false),

  // 8. Ракушка-веер
  scallop_shell: () => grid(18, 40, (s, t) => {
    const R = 0.15 + 1.0 * s;
    const th = (t - 0.5) * 2.1;
    const rib = 0.07 * Math.sin(t * 14 * Math.PI) * s;
    return [R * Math.sin(th), -0.7 + 0.7 * s + rib, R * Math.cos(th) * 0.45 + 0.25 * s * s];
  }),

  // 9. Трубка вокруг кривой Лиссажу
  lissajous_tube: () => tubeAround((t) => {
    const a = t * TAU;
    return [Math.sin(3 * a) * 0.55, Math.sin(4 * a + 0.4) * 0.45, Math.sin(5 * a + 1) * 0.4];
  }, 0.075, 96, 7, true),

  // 10. Скрученная квадратная труба
  twisted_square_tube: () => grid(24, 44, (s, t) => {
    const u = s * TAU, y = -1 + 2 * t;
    const a = 1.3 * y;
    const p = (w) => Math.sign(w) * Math.pow(Math.abs(w), 0.55);
    const sx = p(Math.cos(u)) * 0.55, sz = p(Math.sin(u)) * 0.55;
    return [sx * Math.cos(a) - sz * Math.sin(a), y, sx * Math.sin(a) + sz * Math.cos(a)];
  }, true, false),
};
