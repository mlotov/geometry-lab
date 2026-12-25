// js/shapes44.js — пакет 44: кривые и фракталы.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

// L-система: посимвольный обход. A, B, F — шаг вперёд; + / - — поворот.
function lsystem(axiom, rules, angleDeg, step, iterations) {
  let s = axiom;
  for (let i = 0; i < iterations; i++) {
    let next = '';
    for (const c of s) next += rules[c] ?? c;
    s = next;
  }
  const ang = (angleDeg * Math.PI) / 180;
  const pts = [[0, 0, 0]];
  let x = 0, y = 0, a = 0;
  for (const c of s) {
    if (c === '+') a += ang;
    else if (c === '-') a -= ang;
    else if (c === 'A' || c === 'B' || c === 'F') {
      x += step * Math.cos(a);
      y += step * Math.sin(a);
      pts.push([x, y, 0]);
    }
  }
  const v = pts[pts.length - 1];
  void v;
  return pts;
}

function polyFromPts(pts) {
  const g = G();
  g.poly(pts.map((p) => g.v(...p)), false);
  return g.out();
}

export const WIREFRAME_PACK44 = {
  // 1. Эпитрохоида
  epitrochoid: () => {
    const g = G();
    const R = 1, r = 0.25, d = 0.5, k = (R + r) / r;
    g.curve((t) => [
      (R + r) * Math.cos(t) - d * Math.cos(k * t),
      (R + r) * Math.sin(t) - d * Math.sin(k * t),
      0.35 * Math.sin(2 * t),
    ], 0, TAU, 300, true);
    return g.out();
  },

  // 2. Сферическая кривая Лиссажу
  spherical_lissajous: () => {
    const g = G();
    g.curve((t) => {
      const p = [Math.sin(3 * t), Math.sin(4 * t + 0.4), Math.sin(5 * t + 1)];
      const len = Math.hypot(...p) || 1;
      return p.map((v) => (v / len) * 1.25);
    }, 0, TAU, 360, true);
    return g.out();
  },

  // 3. Силовая линия магнитного диполя
  magnetic_field_line: () => {
    const g = G();
    for (let k = 0; k < 4; k++) {
      const phi0 = k * (Math.PI / 2) + 0.2;
      g.curve((t) => {
        const th = 0.22 + t * (Math.PI - 0.44);
        const r = 1.45 * Math.sin(th) * Math.sin(th);
        const phi = phi0 + 0.55 * (th - Math.PI / 2);
        return [r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)];
      }, 0, 1, 40, false);
      g.curve((t) => {
        const th = 0.5 + t * (Math.PI - 1.0);
        const r = 0.85 * Math.sin(th) * Math.sin(th);
        const phi = phi0 + 0.3 + 0.55 * (th - Math.PI / 2);
        return [r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)];
      }, 0, 1, 28, false);
    }
    return g.out();
  },

  // 4. Кривая Госпера (снежинка-фрактал)
  gosper_curve: () => {
    const pts = lsystem('A', { A: 'A-B--B+A++AA+B-', B: '+A-BB--B-A++A+B' }, 60, 1, 3);
    return polyFromPts(pts);
  },

  // 5. Стрела Серпинского
  sierpinski_arrowhead: () => {
    const pts = lsystem('A', { A: 'B-A-B', B: 'A+B+A' }, 60, 1, 6);
    return polyFromPts(pts);
  },

  // 6. Кривая Леви C
  levy_c_curve: () => {
    const pts = lsystem('F', { F: '+F--F+' }, 45, 1, 10);
    return polyFromPts(pts);
  },
};
