// Порт каркасных фигур из cube.ps1 (порядок совпадает с заголовком ps1).
// Каждая функция возвращает { verts: [[x,y,z],...], edges: [[a,b],...] }.
// Центровка и масштаб выполняются в main.js, как в ps1.

const TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;
const IPHI = 1 / PHI;

// Рёбра сетки gu x gv. Вершина (i,j) имеет индекс i*gv + j. wu/wv - замыкание по осям.
function gridEdges(gu, gv, wu, wv) {
  const E = [];
  for (let i = 0; i < gu; i++)
    for (let j = 0; j < gv; j++) {
      const a = i * gv + j;
      if (j + 1 < gv) E.push([a, a + 1]);
      else if (wv) E.push([a, i * gv]);
      if (i + 1 < gu) E.push([a, a + gv]);
      else if (wu) E.push([a, j]);
    }
  return E;
}

// Вершины сетки: fn(i, j) при i < nu, j < nv (порядок i*nv + j)
function gridVerts(nu, nv, fn) {
  const V = [];
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) V.push(fn(i, j));
  return V;
}

// Все пары вершин с квадратом расстояния <= maxD2 (как Get-NearEdges)
function nearEdges(P, maxD2) {
  const E = [];
  for (let i = 0; i < P.length; i++)
    for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j];
      const d2 = (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
      if (d2 <= maxD2 + 1e-6) E.push([i, j]);
    }
  return E;
}

// Замкнутая кривая из n точек
const cycle = n => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
const loop = (n, fn) => ({
  verts: Array.from({ length: n }, (_, i) => fn(TAU * i / n)),
  edges: cycle(n),
});

// Двойная спираль (helix / dna)
function doubleHelix(NN, turns, radius, hScale, rung) {
  const V = [], E = [];
  for (let pass = 0; pass <= 1; pass++) {
    const off = pass * Math.PI;
    for (let i = 0; i <= NN; i++) {
      const t0 = i / NN, ang = t0 * turns * TAU + off;
      V.push([radius * Math.cos(ang), (t0 - 0.5) * hScale, radius * Math.sin(ang)]);
    }
  }
  for (let i = 0; i < NN; i++) {
    E.push([i, i + 1]);
    E.push([NN + 1 + i, NN + 2 + i]);
  }
  for (let i = 0; i <= NN; i += rung) E.push([i, NN + 1 + i]);
  return { verts: V, edges: E };
}

// Дерево (Add-Branch из ps1)
function buildTree() {
  const V = [[0, -1, 0]], E = [];
  function branch(parent, bx, by, bz, elev, az, len, depth) {
    const dx = Math.sin(elev) * Math.cos(az);
    const dy = Math.cos(elev);
    const dz = Math.sin(elev) * Math.sin(az);
    const ex = bx + dx * len, ey = by + dy * len, ez = bz + dz * len;
    const idx = V.length;
    V.push([ex, ey, ez]);
    E.push([parent, idx]);
    if (depth <= 0) return;
    let elevNew = elev + 0.32;
    if (elevNew > 1.30) elevNew = 1.30;
    for (let b = -1; b <= 1; b += 2)
      branch(idx, ex, ey, ez, elevNew, az + b * 0.62 + depth * 0.27, len * 0.74, depth - 1);
  }
  branch(0, 0, -1, 0, 0, 0, 0.55, 5);
  return { verts: V, edges: E };
}

// Аттрактор: Эйлер, открытая полилиния. guard - сброс при разлёте (aizawa)
function attractor(NN, dt, deriv, start, warm, guard = false) {
  let [x, y, z] = start;
  const step = () => {
    const [dx, dy, dz] = deriv(x, y, z);
    x += dx * dt; y += dy * dt; z += dz * dt;
    if (guard && (Math.abs(x) > 50 || Math.abs(y) > 50 || Math.abs(z) > 50)) {
      x = 0.1; y = 0; z = 0;
    }
  };
  for (let w = 0; w < warm; w++) step();
  const V = [], E = [];
  for (let i = 0; i < NN; i++) {
    step();
    V.push([x, y, z]);
    if (i > 0) E.push([i - 1, i]);
  }
  return { verts: V, edges: E };
}

export const WIREFRAME = {

  // ================= базовые (42) =================

  cube() {
    return {
      verts: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
      edges: [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],
    };
  },

  tetrahedron() {
    return {
      verts: [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],
      edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],
    };
  },

  octahedron() {
    return {
      verts: [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
      edges: [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5]],
    };
  },

  icosahedron() {
    const V = [
      [0,1,PHI],[0,-1,PHI],[0,1,-PHI],[0,-1,-PHI],
      [1,PHI,0],[-1,PHI,0],[1,-PHI,0],[-1,-PHI,0],
      [PHI,0,1],[-PHI,0,1],[PHI,0,-1],[-PHI,0,-1],
    ];
    return { verts: V, edges: nearEdges(V, 4.5) };
  },

  dodecahedron() {
    const i = IPHI, p = PHI;
    const V = [
      [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],
      [0,i,p],[0,-i,p],[0,i,-p],[0,-i,-p],
      [i,p,0],[-i,p,0],[i,-p,0],[-i,-p,0],
      [p,0,i],[-p,0,i],[p,0,-i],[-p,0,-i],
    ];
    return { verts: V, edges: nearEdges(V, 2.0) };
  },

  pyramid() {
    return {
      verts: [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,1,0]],
      edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]],
    };
  },

  star() {
    return {
      verts: [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1],[-1,-1,-1],[-1,1,1],[1,-1,1],[1,1,-1]],
      edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[4,5],[4,6],[4,7],[5,6],[5,7],[6,7]],
    };
  },

  torus() {
    const nU = 20, nV = 10, RR = 1.0, rt = 0.4;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU, v = TAU * j / nV, cv = Math.cos(v);
      return [(RR + rt * cv) * Math.cos(u), rt * Math.sin(v), (RR + rt * cv) * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, true) };
  },

  sphere() {
    const nU = 20, nV = 10;
    const V = gridVerts(nU, nV + 1, (i, j) => {
      const u = TAU * i / nU, v = Math.PI * j / nV;
      return [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV + 1, true, false) };
  },

  helix() { return doubleHelix(40, 3.0, 0.55, 2.0, 3); },

  dna() { return doubleHelix(44, 3.5, 0.5, 2.2, 2); },

  spring() {
    const NN = 56, V = [], E = [];
    for (let i = 0; i <= NN; i++) {
      const t0 = i / NN, ang = t0 * 5 * TAU;
      V.push([0.45 * Math.cos(ang), (t0 - 0.5) * 2.2, 0.45 * Math.sin(ang)]);
    }
    for (let i = 0; i < NN; i++) E.push([i, i + 1]);
    return { verts: V, edges: E };
  },

  mobius() {
    const nU = 28, nV = 6;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU, v = -0.45 + 0.9 * j / (nV - 1);
      const r = 1 + v * Math.cos(u / 2);
      return [r * Math.cos(u), v * Math.sin(u / 2), r * Math.sin(u)];
    });
    const E = [];
    for (let i = 0; i < nU; i++) {
      const i2 = (i + 1) % nU;
      for (let j = 0; j < nV; j++) {
        const a = i * nV + j;
        if (j < nV - 1) E.push([a, a + 1]);
        if (i < nU - 1) E.push([a, i2 * nV + j]);
        else E.push([a, i2 * nV + (nV - 1 - j)]);
      }
    }
    return { verts: V, edges: E };
  },

  trefoil() {
    return loop(120, t => [
      Math.sin(t) + 2 * Math.sin(2 * t),
      Math.cos(t) - 2 * Math.cos(2 * t),
      -Math.sin(3 * t),
    ]);
  },

  torusknot() {
    return loop(140, t => {
      const r = 1.0 + 0.45 * Math.cos(4 * t);
      return [r * Math.cos(3 * t), 0.45 * Math.sin(4 * t), r * Math.sin(3 * t)];
    });
  },

  heart() {
    const nU = 32, nV = 8, thick = 0.17;
    const V = [];
    for (let i = 0; i < nU; i++) {
      const t0 = TAU * i / nU;
      const hx = Math.pow(Math.sin(t0), 3);
      const hy = (13 * Math.cos(t0) - 5 * Math.cos(2 * t0) - 2 * Math.cos(3 * t0) - Math.cos(4 * t0)) / 16;
      const dx = 3 * Math.pow(Math.sin(t0), 2) * Math.cos(t0);
      const dy = (-13 * Math.sin(t0) + 10 * Math.sin(2 * t0) + 6 * Math.sin(3 * t0) + 4 * Math.sin(4 * t0)) / 16;
      const lt = Math.sqrt(dx * dx + dy * dy);
      let nx, ny;
      if (lt < 1e-6) { nx = 1; ny = 0; } else { nx = -dy / lt; ny = dx / lt; }
      for (let j = 0; j < nV; j++) {
        const vv = TAU * j / nV;
        V.push([
          hx + thick * Math.cos(vv) * nx,
          hy + thick * Math.cos(vv) * ny,
          thick * Math.sin(vv),
        ]);
      }
    }
    return { verts: V, edges: gridEdges(nU, nV, true, true) };
  },

  hyperboloid() {
    const nU = 20, nV = 12;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU;
      const yy = (j / (nV - 1) - 0.5) * 2.4;
      const rad = Math.sqrt(0.28 + 0.55 * yy * yy);
      return [rad * Math.cos(u), yy, rad * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  klein() {
    const nU = 24, nV = 10, RR = 2.0;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = 4 * Math.PI * i / nU;      // [0, 4pi): поверхность замкнута
      const v = TAU * j / nV;
      const ff = RR + Math.cos(u / 2) * Math.sin(v) - Math.sin(u / 2) * Math.sin(2 * v);
      return [
        ff * Math.cos(u),
        ff * Math.sin(u),
        Math.sin(u / 2) * Math.sin(v) + Math.cos(u / 2) * Math.sin(2 * v),
      ];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, true) };
  },

  seashell() {
    const nU = 40, nV = 9;
    const V = gridVerts(nU, nV, (i, j) => {
      const qq = i / (nU - 1.0), t0 = 4.5 * Math.PI * qq;
      const gg = 0.25 + 0.75 * qq, tube = 0.42 * gg;
      const cx0 = gg * Math.cos(t0), cy0 = gg * Math.sin(t0), cz0 = (qq - 0.5) * 2.0;
      const vv = TAU * j / nV;
      return [
        cx0 + tube * Math.cos(vv) * Math.cos(t0),
        cy0 + tube * Math.cos(vv) * Math.sin(t0),
        cz0 + tube * Math.sin(vv),
      ];
    });
    return { verts: V, edges: gridEdges(nU, nV, false, true) };
  },

  twisted() {
    const nU = 4, nV = 28, size = 0.72;
    const V = gridVerts(nU, nV, (i, j) => {
      const y = (j / (nV - 1.0) - 0.5) * 2.2;
      const twist = j * 0.34;
      const sh = 1.0 - 0.25 * Math.abs(j / (nV - 1.0) - 0.5) * 2.0;
      const ang = i * Math.PI * 0.5 + twist;
      return [size * sh * Math.cos(ang), y, size * sh * Math.sin(ang)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  supershape() {
    const nU = 28, nV = 14;
    const m1 = 7.0, n1a = 0.5, n2a = 1.0, n3a = 1.0;
    const m2 = 7.0, n1b = 0.5, n2b = 1.0, n3b = 1.0;
    const V = gridVerts(nU, nV, (i, j) => {
      const th = TAU * i / nU - Math.PI;
      const a1 = Math.pow(Math.abs(Math.cos(m1 * th / 4)), n2a);
      const b1 = Math.pow(Math.abs(Math.sin(m1 * th / 4)), n3a);
      const s1 = Math.max(a1 + b1, 1e-9);
      const r1 = Math.pow(s1, -1.0 / n1a);
      const ph = Math.PI * j / (nV - 1.0) - Math.PI * 0.5;
      const a2 = Math.pow(Math.abs(Math.cos(m2 * ph / 4)), n2b);
      const b2 = Math.pow(Math.abs(Math.sin(m2 * ph / 4)), n3b);
      const s2 = Math.max(a2 + b2, 1e-9);
      const r2 = Math.pow(s2, -1.0 / n1b);
      return [
        r1 * Math.cos(th) * r2 * Math.cos(ph),
        r2 * Math.sin(ph),
        r1 * Math.sin(th) * r2 * Math.cos(ph),
      ];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  spikeball() {
    const nU = 24, nV = 12;
    const V = gridVerts(nU, nV + 1, (i, j) => {
      const u = TAU * i / nU, v = Math.PI * j / nV;
      const spike = Math.abs(Math.sin(4 * u)) * Math.abs(Math.sin(4 * v));
      const rad = 1.0 + 0.45 * spike;
      return [rad * Math.sin(v) * Math.cos(u), rad * Math.cos(v), rad * Math.sin(v) * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV + 1, true, false) };
  },

  wavetorus() {
    const nU = 32, nV = 10, RR = 1.0, tr = 0.35;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU;
      const wave = 0.22 * Math.sin(5 * u);
      const v = TAU * j / nV;
      return [(RR + tr * Math.cos(v)) * Math.cos(u), wave + tr * Math.sin(v), (RR + tr * Math.cos(v)) * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, true) };
  },

  spiralcone() {
    const nU = 8, nV = 40;
    const V = gridVerts(nU, nV, (i, j) => {
      const vv = j / (nV - 1.0);
      const y = (vv - 0.5) * 2.2;
      const radius = 1.0 - 0.85 * vv;
      const twist = vv * 6.0 * Math.PI;
      const u = TAU * i / nU + twist;
      return [radius * Math.cos(u), y, radius * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  flower() {
    const nU = 32, nV = 12, petals = 6;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU;
      const petalMod = 0.5 + 0.5 * Math.sin(petals * u);
      const vv = j / (nV - 1.0);
      const r = 0.1 + 0.9 * petalMod * Math.sin(vv * Math.PI * 0.75);
      const z = 0.45 * Math.cos(vv * Math.PI * 0.9) - 0.15;
      return [r * Math.cos(u), z, r * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  tesseract() {
    const V4 = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) for (const d of [-1, 1])
      V4.push([a, b, c, d]);
    const aXW = 0.65, aYZ = 0.45;
    const cXW = Math.cos(aXW), sXW = Math.sin(aXW);
    const cYZ = Math.cos(aYZ), sYZ = Math.sin(aYZ);
    const V = V4.map(([x, y, z, zw]) => {
      const nx = x * cXW - zw * sXW;
      const nw = x * sXW + zw * cXW;
      const ny = y * cYZ - z * sYZ;
      const nz = y * sYZ + z * cYZ;
      const k = 2.0 / (2.5 - nw);
      return [nx * k, ny * k, nz * k];
    });
    const E = [];
    for (let i = 0; i < 16; i++)
      for (let b = 0; b < 4; b++) {
        const j = i ^ (1 << b);
        if (j > i) E.push([i, j]);
      }
    return { verts: V, edges: E };
  },

  figure8() {
    return loop(160, t => [
      (2 + Math.cos(2 * t)) * Math.cos(3 * t),
      (2 + Math.cos(2 * t)) * Math.sin(3 * t),
      Math.sin(4 * t),
    ]);
  },

  rose() {
    return loop(180, t => {
      const r = Math.cos(5 * t);
      return [r * Math.cos(t) * 2, r * Math.sin(t) * 2, Math.sin(5 * t) * 0.7];
    });
  },

  spiro() {
    const R1 = 1.0, R2 = 0.35, dd = 0.7, ratio = (R1 - R2) / R2;
    return loop(240, t => [
      (R1 - R2) * Math.cos(t) + dd * Math.cos(ratio * t),
      (R1 - R2) * Math.sin(t) - dd * Math.sin(ratio * t),
      0.35 * Math.sin(3 * t),
    ]);
  },

  vortex() {
    const nU = 24, nV = 22;
    const V = gridVerts(nU, nV, (i, j) => {
      const tq = j / (nV - 1.0);
      const radius = 0.08 + tq * 0.92;
      const height = (1.0 - tq) * 2.0 - 1.0;
      const twist = tq * 7.0 * Math.PI;
      const u = TAU * i / nU + twist;
      return [radius * Math.cos(u), height, radius * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  phi() {
    const NN = 500, bgold = Math.pow(PHI, 2.0 / Math.PI), V = [], E = [];
    for (let i = 0; i < NN; i++) {
      const t = i / (NN - 1.0);
      const theta = t * 2.5 * Math.PI;
      const r = Math.pow(bgold, theta) * 0.15;
      V.push([r * Math.cos(theta), (t - 0.5) * 1.5, r * Math.sin(theta)]);
      if (i < NN - 1) E.push([i, i + 1]);
    }
    return { verts: V, edges: E };
  },

  menger() {
    const offs = [
      [-1,-1,-1],[-1,-1,0],[-1,-1,1],[-1,0,-1],[-1,0,1],[-1,1,-1],[-1,1,0],[-1,1,1],
      [0,-1,-1],[0,-1,1],[0,1,-1],[0,1,1],
      [1,-1,-1],[1,-1,0],[1,-1,1],[1,0,-1],[1,0,1],[1,1,-1],[1,1,0],[1,1,1],
    ];
    const cV = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const cE = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    const V = [], E = [];
    for (const [ox, oy, oz] of offs) {
      const base = V.length;
      for (const p of cV) V.push([p[0] * 0.5 + ox, p[1] * 0.5 + oy, p[2] * 0.5 + oz]);
      for (const [a, b] of cE) E.push([base + a, base + b]);
    }
    return { verts: V, edges: E };
  },

  catenoid() {
    const nU = 20, nV = 12, cc = 0.5;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU;
      const vv = (j / (nV - 1.0) - 0.5) * 2.0;
      const rad = cc * Math.cosh(vv / cc);
      return [rad * Math.cos(u), vv, rad * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  helicoid() {
    const nU = 12, nV = 40, RH = 1.0, ch = 0.4;
    const V = gridVerts(nU, nV, (i, j) => {
      const rr = i / (nU - 1.0) * RH;
      const vv = TAU * j / nV * 2.5;
      return [rr * Math.cos(vv), ch * vv / TAU, rr * Math.sin(vv)];
    });
    return { verts: V, edges: gridEdges(nU, nV, false, false) };
  },

  diamond() {
    const nU = 10, nRings = 5;
    const ringY = [0.4, 0.2, 0.0, -0.25, -0.45];
    const ringR = [0.18, 0.55, 0.75, 0.5, 0.15];
    const V = [], E = [];
    for (let r = 0; r < nRings; r++)
      for (let i = 0; i < nU; i++) {
        const ang = TAU * i / nU;
        V.push([ringR[r] * Math.cos(ang), ringY[r], ringR[r] * Math.sin(ang)]);
      }
    V.push([0, -0.7, 0]);
    const bottom = V.length - 1;
    for (let r = 0; r < nRings; r++)
      for (let i = 0; i < nU; i++) {
        const a = r * nU + i;
        E.push([a, r * nU + ((i + 1) % nU)]);
        if (r < nRings - 1) E.push([a, (r + 1) * nU + i]);
      }
    for (let i = 0; i < nU; i++) E.push([(nRings - 1) * nU + i, bottom]);
    return { verts: V, edges: E };
  },

  lissajous() {
    return loop(400, t => [Math.sin(3 * t), Math.sin(4 * t + 0.5), Math.sin(5 * t + 1)]);
  },

  lorenz() {
    const sigma = 10.0, rho = 28.0, beta = 8.0 / 3.0;
    return attractor(1400, 0.004,
      (x, y, z) => [sigma * (y - x), x * (rho - z) - y, x * y - beta * z],
      [0.1, 0.0, 20.0], 300);
  },

  rossler() {
    const a = 0.2, b = 0.2, c = 5.7;
    return attractor(1400, 0.012,
      (x, y, z) => [-y - z, x + a * y, b + z * (x - c)],
      [0.1, 0.0, 0.0], 300);
  },

  aizawa() {
    const a = 0.95, b = 0.7, c = 0.6, d = 3.5, ee = 0.25, ff = 0.1;
    return attractor(1400, 0.008,
      (x, y, z) => [
        (z - b) * x - d * y,
        d * x + (z - b) * y,
        c + a * z - z * z * z / 3.0 - (x * x + y * y) * (1.0 + ee * z) + ff * z * x * x * x,
      ],
      [0.1, 0.0, 0.0], 300, true);
  },

  thomas() {
    const b = 0.19;
    return attractor(1400, 0.04,
      (x, y, z) => [Math.sin(y) - b * x, Math.sin(z) - b * y, Math.sin(x) - b * z],
      [0.1, 0.0, 0.0], 300);
  },

  halvorsen() {
    const a = 1.4;
    return attractor(1400, 0.006,
      (x, y, z) => [
        -a * x - 4 * y - 4 * z - y * y,
        -a * y - 4 * z - 4 * x - z * z,
        -a * z - 4 * x - 4 * y - x * x,
      ],
      [-1.48, -1.51, 2.04], 300);
  },

  tree() { return buildTree(); },

  // ================= новые каркасные (10) =================

  cuboctahedron() {
    const V = [
      [1,1,0],[1,-1,0],[-1,1,0],[-1,-1,0],
      [1,0,1],[1,0,-1],[-1,0,1],[-1,0,-1],
      [0,1,1],[0,1,-1],[0,-1,1],[0,-1,-1],
    ];
    return { verts: V, edges: nearEdges(V, 2.0) };
  },

  hexprism() {
    const V = [], E = [];
    for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; V.push([Math.cos(an), 0.9, Math.sin(an)]); }
    for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; V.push([Math.cos(an), -0.9, Math.sin(an)]); }
    for (let k = 0; k < 6; k++) {
      const n1 = (k + 1) % 6, n2 = (k + 2) % 6;
      E.push([k, n1]);           // верхнее кольцо
      E.push([6 + k, 6 + n1]);   // нижнее кольцо
      E.push([k, 6 + k]);        // вертикали
      E.push([k, n2]);           // звезда сверху
      E.push([6 + k, 6 + n2]);   // звезда снизу
    }
    return { verts: V, edges: E };
  },

  enneper() {
    const nU = 18, nV = 18;
    const V = gridVerts(nU, nV, (i, j) => {
      const pu = -1.3 + 2.6 * i / (nU - 1.0);
      const pv = -1.3 + 2.6 * j / (nV - 1.0);
      return [
        pu - pu * pu * pu / 3.0 + pu * pv * pv,
        pv - pv * pv * pv / 3.0 + pv * pu * pu,
        pu * pu - pv * pv,
      ];
    });
    return { verts: V, edges: gridEdges(nU, nV, false, false) };
  },

  saddle() {
    const nU = 16, nV = 16;
    const V = gridVerts(nU, nV, (i, j) => {
      const sx = -1.0 + 2.0 * i / (nU - 1.0);
      const sz = -1.0 + 2.0 * j / (nV - 1.0);
      return [sx, (sx * sx - sz * sz) * 0.9, sz];
    });
    return { verts: V, edges: gridEdges(nU, nV, false, false) };
  },

  vase() {
    const nU = 24, nV = 16;
    const V = gridVerts(nU, nV, (i, j) => {
      const u = TAU * i / nU;
      const tq = j / (nV - 1.0);
      const rv = 0.3
        + 0.55 * Math.exp(-Math.pow((tq - 0.4) / 0.25, 2))
        + 0.12 * Math.exp(-Math.pow((tq - 1.0) / 0.1, 2))
        - 0.15 * Math.exp(-Math.pow((tq - 0.8) / 0.08, 2));
      return [rv * Math.cos(u), -1.0 + 2.0 * tq, rv * Math.sin(u)];
    });
    return { verts: V, edges: gridEdges(nU, nV, true, false) };
  },

  atom() {
    const V = [], E = [];
    for (let o = 0; o < 3; o++) {
      const th = o * Math.PI / 3, st = V.length;
      for (let k = 0; k < 40; k++) {
        const tq = TAU * k / 40;
        V.push([Math.cos(tq), 0.42 * Math.sin(tq) * Math.cos(th), 0.42 * Math.sin(tq) * Math.sin(th)]);
        E.push([st + k, st + (k + 1) % 40]);
      }
    }
    const nu0 = V.length;
    for (let k = 0; k < 12; k++) {
      const tq = TAU * k / 12;
      const c1 = 0.13 * Math.cos(tq), s1 = 0.13 * Math.sin(tq);
      V.push([c1, s1, 0]);
      V.push([0, c1, s1]);
      V.push([s1, 0, c1]);
    }
    for (let k = 0; k < 12; k++)
      for (let c = 0; c < 3; c++)
        E.push([nu0 + k * 3 + c, nu0 + ((k + 1) % 12) * 3 + c]);
    return { verts: V, edges: E };
  },

  saturn() {
    const NU = 16, NV = 10, V = [], E = [];
    for (let i = 0; i < NU; i++) {
      const u = TAU * i / NU;
      for (let j = 0; j <= NV; j++) {
        const v = Math.PI * j / NV;
        V.push([0.9 * Math.sin(v) * Math.cos(u), 0.9 * Math.cos(v), 0.9 * Math.sin(v) * Math.sin(u)]);
      }
    }
    for (const e of gridEdges(NU, NV + 1, true, false)) E.push(e);
    for (const rg of [1.4, 1.6, 1.85]) {
      const st = V.length;
      for (let k = 0; k < 48; k++) {
        const tq = TAU * k / 48;
        V.push([rg * Math.cos(tq), 0.3 * rg * Math.sin(tq), rg * Math.sin(tq)]);
        E.push([st + k, st + (k + 1) % 48]);
      }
    }
    return { verts: V, edges: E };
  },

  astroid() {
    return loop(160, t => {
      const c = Math.cos(t), s = Math.sin(t);
      return [c * c * c, s * s * s, 0.55 * Math.cos(3 * t)];
    });
  },

  chain() {
    const V = [], E = [], nR = 36;
    for (let k = 0; k < 5; k++) {
      const cy0 = (k - 2) * 0.75, st = V.length;
      for (let j = 0; j < nR; j++) {
        const tq = TAU * j / nR;
        const ct = 0.5 * Math.cos(tq), s = 0.5 * Math.sin(tq);
        V.push(k % 2 === 0 ? [ct, cy0 + s, 0] : [0, cy0 + s, ct]);
        E.push([st + j, st + (j + 1) % nR]);
      }
    }
    return { verts: V, edges: E };
  },

  gear() {
    const N = 48, hz = 0.18, V = [], E = [];
    const rim = z => {
      for (let k = 0; k < N; k++) {
        const tq = TAU * k / N;
        const rv = Math.sin(12 * tq) > 0 ? 1.0 : 0.8;
        V.push([rv * Math.cos(tq), rv * Math.sin(tq), z]);
      }
    };
    rim(hz);
    rim(-hz);
    for (const z of [hz, -hz])
      for (let k = 0; k < 6; k++) {
        const tq = TAU * k / 6;
        V.push([0.3 * Math.cos(tq), 0.3 * Math.sin(tq), z]);
      }
    const hf = 2 * N, hb = 2 * N + 6, sp = N / 6;
    for (let k = 0; k < N; k++) {
      E.push([k, (k + 1) % N]);
      E.push([N + k, N + (k + 1) % N]);
      E.push([k, N + k]);
    }
    for (let k = 0; k < 6; k++) {
      E.push([hf + k, hf + (k + 1) % 6]);
      E.push([hb + k, hb + (k + 1) % 6]);
      E.push([hf + k, hb + k]);
      E.push([hf + k, k * sp]);
      E.push([hb + k, N + k * sp]);
    }
    return { verts: V, edges: E };
  },
};