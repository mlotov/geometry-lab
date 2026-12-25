// js/main.js — вход: загрузка фигур, цикл кадров, ввод, панель, строка статуса.
import { WIREFRAME } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';
import {
  MODES, DRAWERS, DEFAULT_MODE, installStyles, createCanvas, clearCanvas,
  shadeParticles, applyTrail, toHTML, drawHD, drawHDParticles, setHDBlur,
} from './render.js';
import { installUI, createPanel, fillModes } from './ui.js';
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const EXTRA_FILES = [
  './shapes2.js',
  './shapes3.js',
  './shapes4.js',
  './shapes5.js',
  './shapes6.js',
  './shapes7.js',
  './shapes8.js',
  './shapes9.js',
  './shapes10.js',
  './shapes11.js',
  './shapes12.js',
  './shapes13.js',
  './shapes14.js',
  './shapes15.js',
  './shapes16.js',
  './shapes17.js',
  './shapes18.js',
  './shapes19.js',
  './shapes20.js',
  './shapes21.js',
  './shapes22.js',
  './shapes23.js',
  './shapes24.js',
  './shapes25.js',
  './shapes26.js',
  './shapes27.js',
  './shapes28.js',
  './shapes29.js',
  './shapes30.js',
  './shapes31.js',
  './shapes32.js',
  './shapes33.js',
  './shapes34.js',
  './shapes35.js',
  './shapes36.js',
  './shapes37.js',
  './shapes38.js',
  './shapes39.js',
  './shapes40.js',
  './shapes41.js',
  './shapes42.js',
  './shapes43.js',
  './shapes44.js',
  './shapes45.js',
  './shapes46.js',
  './shapes47.js',
  './shapes48.js',
  './shapes49.js',
  './shapes50.js',
  './shapes51.js',
  './shapes52.js',
  './shapes53.js',
  './shapes54.js',
  './shapes55.js',
  './shapes56.js',
  './shapes57.js',
  './shapes58.js',
  './shapes59.js',
  './shapes60.js',
  './shapes-extra.js',
];
// ---------- порядок в списке фигур ----------
// 'categories' — группы по темам, внутри по алфавиту; 'alpha' — один алфавитный список
const SHAPE_VIEW = 'categories';
const PARTICLE_LABEL = 'Особые';
const OTHER_LABEL = 'Прочее';
// Имя фигуры попадает в первую группу, где оно указано. Неизвестные имена — в «Прочее».
const SHAPE_CATS = [
  ['Геометрия', `
    cube tetrahedron octahedron icosahedron dodecahedron pyramid star diamond
    tesseract menger cuboctahedron hexprism sierpinski sierpinski_tetra cantor_cube
    stella_octangula rhombic_dodecahedron antiprism stellated_octa geosphere soccer gem
    truncated_tetra icosidodecahedron rhombicuboctahedron truncated_octa truncated_cube
    square_antiprism octagram hexagram dodecagram pentagram bipyramid tetra_spikes
    cube_spikes triangular_prism pentagonal_prism pent_pyramid zigzag_column
    octagonal_prism hex_antiprism hex_pyramid hex_bipyramid trapezohedron star_prism
    box wedge frustum cross_prism hollow_prism twisted_prism hex_crystal cube_in_cube
    rounded_cube cylinder cone capsule dome barrel cross3d lattice hex_grid
    pyramid_grid spiral_pyramid pyramid_stack neural_net complete_graph petersen
    heptagonal_prism octagonal_bipyramid triakis_tetrahedron triakis_octahedron oblique_prism
    twisted_antiprism octa_in_cube heptagonal_antiprism square_cupola pentagonal_cupola
    rhombic_triacontahedron square_gyrobicupola penteract twisted_cube binary_tree
    decagonal_prism octagonal_antiprism triangular_cupola hexagonal_cupola helical_prism
    hollow_dodecahedron octahedron_geodesic prism_ring pentagonal_gyrobicupola dodeca_in_icosa
  `],
  ['Кривые и узлы', `
    helix dna torusknot trefoil figure8 heart rose spiro vortex phi spiralcone
    lissajous lissajous_knot lorenz rossler aizawa thomas halvorsen
    log_spiral archimedes_spiral cycloid_curve epicycloid hypotrochoid cinquefoil
    deltoid nephroid cardioid bicorn viviani astroid crescent loxodrome conic_helix
    toroidal_helix bezier_loop zigzag_helix double_spiral paraboloid_spiral
    helix_bundle cube_spiral koch hilbert dragon_curve mandala flowerlife
    lemniscate_ribbon sine_ribbon hopf
    clelia_curve conical_spiral superellipse torus_knot_52 hypotrochoid_3d butterfly_curve
    epitrochoid spherical_lissajous magnetic_field_line gosper_curve sierpinski_arrowhead levy_c_curve
    clothoid catenary rhodonea tractrix_curve fermat_spiral torus_knot_35 involute cassini_oval
    wobble_helix bifolium
  `],
  ['Поверхности', `
    torus sphere klein mobius hyperboloid catenoid helicoid enneper saddle supershape
    spikeball wavetorus star_torus spindle egg pear ellipsoid twisted wave_grid
    egg_crate cross_cap double_cone radial_wave bumpy_sphere superellipsoid horn
    pillow bent_sheet conoid bowl wave_cylinder paraboloid hypar pseudosphere scherk
    sinc_wave sine_bowl sph_mode ripple_torus polar_cos fold_sheet twisted_plane
    tri_saddle cone_sheet gaussian_hill dini tractroid whitney chladni harmonic ripple
    globe fibonacci_sphere nested_spheres
    monkey_saddle trefoil_tube roman_surface twisted_torus bounded_saddle rounded_square_torus
    hyperboloid_two_sheet rosette_torus teardrop triple_twist_band golf_ball soap_foam
    astroidal_ellipsoid braid_torus elliptic_torus peanut_surface rolled_spiral_tube arch_surface
    fluted_column catenary_patch spiral_ramp scallop_shell lissajous_tube twisted_square_tube
  `],
  ['Природа', `
    tree seashell flower lotus nautilus urchin mushroom toadstool butterfly fern
    jellyfish sunflower leaf tulip snowflake acorn onion bamboo coral bush fish turtle
    snail volcano mountain sprout pumpkin cactus pine starfish cloud wheat bird owl
    crab bean beehive honeycomb monkey lightning
    dragonfly scorpion seahorse bat ladybug strawberry pineapple peacock dolphin penguin
    frog palm_tree octopus stingray shark beetle spider ant bee flamingo koala panda elephant
    deer squirrel
  `],
  ['Здания и сооружения', `
    house castle city lighthouse windmill pagoda arch_bridge clock_tower skyscraper
    watchtower torii amphitheater well suspension_bridge carousel ferris_wheel
    roller_coaster lamp_post stone_arch pillar_row catenary_arch stairs spiral_stairs
    ziggurat tent
    aqueduct obelisk stepwell rotunda minaret greenhouse water_tower barn chapel silo
    plaza_fountain gazebo stadium train_station hangar observatory cloister radio_tower dam pier
    fort big_top
  `],
  ['Транспорт и механика', `
    car rocket boat anchor gyroscope gear cycloid_wheel wagon_wheel spring chain
    wrench hammer anvil
    bulldozer crane forklift tractor wind_turbine crankshaft bicycle submarine sailboat
    ship_wheel lifebuoy propeller pirate_ship combine_harvester cement_mixer fire_truck tram
    steam_train motorcycle helicopter glider tank tugboat theodolite printing_press turning_lathe
    water_wheel pulley_block winch forge bellows grindstone astrolabe
  `],
  ['Предметы', `
    vase cup bottle lantern chair table bookshelf umbrella key bucket spoon fork
    ladder goblet handbell bell pawn wineglass crown hourglass candle armillary kite
    dumbbell tripod bowtie compass ring ice_cream cupcake balloon horseshoe dice
    paper_plane pinwheel clock_face syringe magnet battery padlock headphones
    tuning_fork metronome joystick radio_set phone_slab pen_nib paperclip arrow_up
    knight desk_lamp pocket_watch camera scissors open_book kettle top_hat guitar
    gift_box mug pencil light_bulb trophy frying_pan rolling_pin whisk teapot
    plate_stack decanter bread tongs colander saucepan grater jar screwdriver pliers
    drill handsaw spirit_level measuring_tape paint_roller flashlight microphone
    laptop speaker calculator rubber_duck teddy_bear yo_yo spinning_top playing_card
    puzzle_cube skateboard tennis_ball bowling_pin chess_rook magnifier piggy_bank
    typewriter sewing_machine binoculars barometer orrery bagpipes samovar caliper periscope
    slide_rule soldering_iron clamp chisel saxophone kaleidoscope music_box lava_lamp
    origami_crane zeppelin abacus protractor drafting_triangle sundial fedora sneaker high_heel
    eyeglasses necktie scarf mitten backpack handbag belt_buckle wristwatch earring stethoscope
    microscope erlenmeyer test_tubes petri_dish thermometer pill_capsule first_aid_cross telescope
    sextant trident diving_helmet lawn_mower wheelbarrow shovel rake watering_can hammock birdcage
    fishing_rod boomerang sombrero
  `],
  ['Спорт и игры', `
    baseball_bat shuttlecock dartboard kettlebell surfboard ski_poles barbell table_tennis
    whistle roller_skate boxing_glove
  `],
  ['Музыка', `
    violin grand_piano trumpet drum_kit harmonica flute harp vinyl_record cassette accordion
    treble_clef gramophone
  `],
  ['Орбы и интерфейс', `
    orb_stack orb_cluster halo_ring voice_ring voice_wave shock_rings pulse_orb
    signal_arcs orb_echo nova_orb bead_ring orb_grid voice_stack hud_dial radar_sweep
    eq_bars waveform_tube drop_ripples electron_orbits orb_cube beacon orb_lattice
    orb_spiral comet_orbs beaded_helix ribbon_loop orbit_rings atom
    orb_tunnel spectrum_ring data_pillar focus_reticle wave_sphere radial_menu loading_ring hex_hud
    progress_arc azimuth_ring iris_ring beacon_stack molecule_orb scan_lines pulse_helix matrix_ring
  `],
  ['Космос и фэнтези', `
    moon sun satellite ufo saturn asteroid constellation rune_circle portal_arch
    sword shield potion wand feather chalice amulet crystal_shard crystal_cluster
    ring_gem accretion_disc wormhole_throat star_gate comet_tail crystal_cave wizard_hat
    space_station rover lunar_lander satellite_dish launch_tower solar_panel astronaut_helmet
    flag_pole planet_rings dyson_sphere nebula_cloud magnetar quasar_jet space_elevator dyson_ring
    generation_ship gravity_well dragon_egg magic_lamp crystal_heart phoenix
  `],
].map(([label, s]) => [label, s.trim().split(/\s+/)]);
const DEFAULTS = { zoom: 0.65, speed: 1.0, fps: 30, depthCull: true };
const SETTINGS = { ...DEFAULTS, shape: 'spikeball', debug: true };
const HD_K = 1.4; // в Макс. графике фигура крупнее, чем в символьных режимах
const ROT_PRESETS = {
  auto:   { label: 'Авто: X + Y',          x: 1.25, y: 1.75, z: 0 },
  y:      { label: 'Только Y',             x: 0,    y: 1.75, z: 0 },
  x:      { label: 'Только X (кувырок)',   x: 1.25, y: 0,    z: 0 },
  z:      { label: 'Только Z (плоскость)', x: 0,    y: 0,    z: 1.5 },
  all:    { label: 'Все три оси',          x: 0.9,  y: 1.3,  z: 0.7 },
  manual: { label: 'Вручную (мышь)',       x: 0,    y: 0,    z: 0 },
};
// Раскладка ЙЦУКЕН → латиница (на случай, если e.code недоступен)
const RU = {
  й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p',
  х: '[', ъ: ']', ф: 'a', ы: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k',
  д: 'l', ж: ';', э: "'", я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm',
  б: ',', ю: '.',
};
const CODE_KEYS = {
  Space: ' ', Equal: '=', Minus: '-', NumpadAdd: '+', NumpadSubtract: '-',
  BracketLeft: '[', BracketRight: ']', Escape: 'Escape',
  ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight',
};
const BLUR_TAGS = ['SELECT', 'INPUT', 'BUTTON'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => ((a % TAU) + TAU) % TAU;
// ---------- состояние ----------
const WIRE = new Map();
const LOAD_ERRORS = [];
let WIRE_NAMES = [];
let ALL = [];
const screenEl = document.getElementById('screen');
const probeEl = document.getElementById('probe');
const shapeSelect = document.getElementById('shapeSelect');
const statusEl = document.getElementById('status');
const hdEl = document.getElementById('hd');
const hdCtx = hdEl ? hdEl.getContext('2d') : null;
const rot = { ax: 0, ay: 0, az: 0 };
const vel = { x: 1.25, y: 1.75, z: 0 };
let preset = 'auto';
const flick = { x: 0, y: 0, lastMove: 0 };
let drag = null;
let modeIdx = 0;
let prevMode = 0;
let hdIdx = -1;
let hdOn = false;
let hdBroken = false;
let hdBlur = true;
let hdSlow = 0;
let hdW = 1;
let hdH = 1;
let dpr = 1;
let light = false;
let trailOn = false;
let panelOpen = true;
let paused = false;
let dir = 1;
let time = 0;
let fontPx = 14;
let last = 0;
let cv = null;
let W = 80;
let H = 24;
let cellW = 8;
let cellH = 16;
let model = null;
let pstate = null;
let isParticle = false;
let curName = '';
let lastError = '';
let renderErr = '';
let ui = null;
// ---------- загрузка фигур ----------
function addShapes(group, file) {
  for (const [name, fn] of Object.entries(group)) {
    if (typeof fn !== 'function') continue;
    if (WIRE.has(name) || PARTICLE_NAMES.includes(name)) {
      LOAD_ERRORS.push(`дубликат ${name} (${file})`);
      continue;
    }
    WIRE.set(name, fn);
  }
}
async function loadExtras() {
  for (const f of EXTRA_FILES) {
    try {
      const mod = await import(f);
      for (const val of Object.values(mod)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) addShapes(val, f);
      }
    } catch (err) {
      LOAD_ERRORS.push(`${f}: ${err && err.message ? err.message : err}`);
      console.error(err);
    }
  }
}
// Группы для селектора: [{label, names}]. label = null — без группы.
function buildGroups() {
  const byName = (a, b) => a.localeCompare(b);
  const particles = [...PARTICLE_NAMES].sort(byName);
  if (SHAPE_VIEW === 'alpha') {
    return [{ label: null, names: [...WIRE_NAMES, ...particles].sort(byName) }];
  }
  const catOf = new Map();
  for (const [label, names] of SHAPE_CATS) {
    for (const n of names) if (!catOf.has(n)) catOf.set(n, label);
  }
  const buckets = new Map(SHAPE_CATS.map(([label]) => [label, []]));
  buckets.set(OTHER_LABEL, []);
  for (const n of WIRE_NAMES) {
    buckets.get(catOf.get(n) || OTHER_LABEL).push(n);
  }
  const groups = [];
  for (const [label, names] of buckets) {
    if (!names.length) continue;
    groups.push({ label, names: names.sort(byName) });
  }
  groups.push({ label: PARTICLE_LABEL, names: particles });
  return groups;
}
function buildSelect(groups) {
  shapeSelect.innerHTML = '';
  for (const g of groups) {
    const host = g.label ? document.createElement('optgroup') : shapeSelect;
    if (g.label) host.label = `${g.label} (${g.names.length})`;
    for (const n of g.names) {
      const o = document.createElement('option');
      o.value = n;
      o.textContent = n;
      host.appendChild(o);
    }
    if (g.label) shapeSelect.appendChild(host);
  }
}
function prepareModel(raw) {
  const src = raw && raw.verts ? raw.verts : [];
  if (!src.length) throw new Error('нет вершин');
  const V = src.map((p) => [Number(p[0]), Number(p[1]), Number(p[2])]);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of V) {
    for (let k = 0; k < 3; k++) {
      if (p[k] < min[k]) min[k] = p[k];
      if (p[k] > max[k]) max[k] = p[k];
    }
  }
  const c = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  let R = 0;
  for (const p of V) {
    p[0] -= c[0];
    p[1] -= c[1];
    p[2] -= c[2];
    R = Math.max(R, Math.hypot(p[0], p[1], p[2]));
  }
  if (R > 0) {
    for (const p of V) {
      p[0] /= R;
      p[1] /= R;
      p[2] /= R;
    }
  }
  const rawE = raw.edges || [];
  const E = [];
  const add = (a, b) => {
    if (a >= 0 && b >= 0 && a < V.length && b < V.length) E.push([a, b]);
  };
  if (rawE.length && Array.isArray(rawE[0])) {
    for (const e of rawE) add(e[0], e[1]);
  } else {
    for (let i = 0; i + 1 < rawE.length; i += 2) add(rawE[i], rawE[i + 1]);
  }
  return { V, E };
}
function loadShape(name) {
  const target = ALL.includes(name) ? name : ALL[0];
  curName = target;
  isParticle = PARTICLE_NAMES.includes(target);
  lastError = '';
  model = null;
  pstate = null;
  try {
    if (isParticle) {
      pstate = createParticles(target, Math.random);
    } else {
      model = prepareModel(WIRE.get(target)());
    }
  } catch (err) {
    lastError = `ERROR: ${target}: ${err && err.message ? err.message : err}`;
    console.error(err);
    isParticle = false;
    pstate = null;
    model = null;
  }
  if (cv) cv.trail.fill(0);
  if (ui) fillModes(ui.modeSel, MODES, isParticle);
  if (SETTINGS.debug) {
    console.debug(`DEBUG: shape=${target}, nVerts=${model ? model.V.length : 0}, nEdges=${model ? model.E.length : 0}`);
  }
  try {
    history.replaceState(null, '', '#shape=' + encodeURIComponent(target));
  } catch (_) { /* file:// и т.п. — не критично */ }
  shapeSelect.value = target;
}
// ---------- размеры ----------
function layout() {
  probeEl.style.fontSize = fontPx + 'px';
  screenEl.style.fontSize = fontPx + 'px';
  probeEl.textContent = Array(10).fill('M'.repeat(100)).join('\n');
  const r = probeEl.getBoundingClientRect();
  cellW = r.width / 100 || cellW;
  cellH = r.height / 10 || cellH;
  W = Math.max(20, Math.floor(window.innerWidth / cellW) - 1);
  H = Math.max(10, Math.floor(window.innerHeight / cellH) - 2);
  cv = createCanvas(W, H);
  if (hdEl) {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    hdW = Math.max(1, Math.round(window.innerWidth * dpr));
    hdH = Math.max(1, Math.round(window.innerHeight * dpr));
    if (hdEl.width !== hdW) hdEl.width = hdW;
    if (hdEl.height !== hdH) hdEl.height = hdH;
  }
}
// ---------- отрисовка ----------
function render(dt) {
  clearCanvas(cv);
  const hd = !hdBroken && !!hdCtx && MODES[modeIdx].id === 'hd';
  if (hd !== hdOn) {
    hdOn = hd;
    hdEl.style.display = hd ? 'block' : 'none';
    if (hd) screenEl.textContent = '';
    hdSlow = 0;
  }
  const cx = W / 2;
  const cy = H / 2;
  const scale = Math.min(W / 4.9, H / 2.45) * SETTINGS.zoom;
  const spd = paused ? 0 : SETTINGS.speed;
  try {
    if (isParticle && pstate) {
      renderParticles(pstate, {
        cx, cy, scale, dt, speed: spd, dir, w: W, h: H,
        grid: cv.ch, zbuf: cv.z,
      });
      shadeParticles(cv);
      if (trailOn) applyTrail(cv);
      if (hdOn) drawHDParticles(hdCtx, hdW, hdH, cv, cellW * dpr, cellH * dpr, light);
    } else if (model) {
      if (hdOn) {
        drawHD(hdCtx, hdW, hdH, model, {
          ax: rot.ax, ay: rot.ay, az: rot.az,
          cx: hdW / 2, cy: hdH * 0.48,
          scale: Math.min(hdW, hdH) / 4.9 * SETTINGS.zoom * HD_K,
          depthCull: SETTINGS.depthCull,
          time,
        }, light);
      } else {
        const drawer = DRAWERS[MODES[modeIdx].id];
        drawer(cv, model, {
          ax: rot.ax, ay: rot.ay, az: rot.az,
          cx, cy, scale,
          depthCull: SETTINGS.depthCull,
          time,
        });
      }
    }
    renderErr = '';
  } catch (err) {
    renderErr = err && err.message ? err.message : String(err);
    console.error(err);
    if (hdOn) {
      // Макс. графика не пошла на этом браузере — возвращаемся к символам.
      hdBroken = true;
      hdOn = false;
      hdEl.style.display = 'none';
      modeIdx = prevMode;
    }
  }
  if (!hdOn) screenEl.innerHTML = toHTML(cv);
}
// ---------- статус и панель ----------
function buildStatus() {
  const modeLabel = isParticle
    ? 'частицы' + (trailOn ? ' + след' : '') + (hdOn ? ' + HD' : '')
    : MODES[modeIdx].label;
  const info = isParticle
    ? 'особая фигура'
    : (model ? `${model.V.length} вершин, ${model.E.length} рёбер` : 'нет модели');
  const parts = [
    curName,
    info,
    `режим: ${modeLabel}`,
    `${SETTINGS.fps} кадр/с`,
    `скорость ${SETTINGS.speed.toFixed(2)}`,
    `масштаб ${SETTINGS.zoom.toFixed(2)}`,
    `шрифт ${fontPx}px`,
    light ? 'светлый фон' : 'тёмный фон',
    paused ? 'пауза' : (dir > 0 ? 'ход вперёд' : 'ход назад'),
  ];
  const pre = [];
  if (LOAD_ERRORS.length) pre.push('ОШИБКА ЗАГРУЗКИ: ' + LOAD_ERRORS.join('; '));
  if (lastError) pre.push(lastError);
  if (renderErr) pre.push('отрисовка: ' + renderErr);
  return (pre.length ? pre.join(' · ') + ' · ' : '') + parts.join(' · ');
}
function setVal(el, v) {
  if (document.activeElement !== el && el.value !== v) el.value = v;
}
function syncUI() {
  if (!ui) return;
  const hintText = isParticle
    ? (hdOn
      ? 'Особая фигура в режиме Макс. графика. M — сменить режим'
      : 'Особая фигура: вращение не применяется, след — кнопка T')
    : MODES[modeIdx].hint;
  ui.sync({ shape: curName, isParticle, modeIdx, light, trailOn, panelOpen, hint: hintText });
  setVal(ui.modeSel, isParticle ? 'particles' : 'm' + modeIdx);
  setVal(shapeSelect, curName);
  setVal(ui.rotSel, preset);
  const sx = vel.x.toFixed(2);
  const sy = vel.y.toFixed(2);
  const sz = vel.z.toFixed(2);
  setVal(ui.sx.input, sx); ui.sx.out.textContent = sx;
  setVal(ui.sy.input, sy); ui.sy.out.textContent = sy;
  setVal(ui.sz.input, sz); ui.sz.out.textContent = sz;
  for (const k of ['ax', 'ay', 'az']) {
    const d = Math.round(wrap(rot[k]) / DEG) % 360;
    setVal(ui[k].input, String(d));
    ui[k].out.textContent = d + '°';
  }
  const zs = SETTINGS.zoom.toFixed(2);
  setVal(ui.zoom.input, zs); ui.zoom.out.textContent = zs;
  const ss = SETTINGS.speed.toFixed(2);
  setVal(ui.speed.input, ss); ui.speed.out.textContent = ss;
  setVal(ui.font.input, String(fontPx)); ui.font.out.textContent = fontPx + 'px';
}
// ---------- действия ----------
function applyPreset(id) {
  const p = ROT_PRESETS[id];
  if (!p) return;
  preset = id;
  vel.x = p.x;
  vel.y = p.y;
  vel.z = p.z;
}
function setZoom(v) {
  SETTINGS.zoom = clamp(v, 0.15, 1.8);
}
function setFont(v) {
  fontPx = clamp(Math.round(v), 8, 22);
  layout();
}
function setLight(v) {
  light = v;
  document.documentElement.classList.toggle('light', light);
}
function resetAngles() {
  rot.ax = 0;
  rot.ay = 0;
  rot.az = 0;
  flick.x = 0;
  flick.y = 0;
}
function resetView() {
  SETTINGS.zoom = DEFAULTS.zoom;
  SETTINGS.speed = DEFAULTS.speed;
  SETTINGS.fps = DEFAULTS.fps;
  SETTINGS.depthCull = DEFAULTS.depthCull;
  dir = 1;
}
function nudgeVel(axis, d) {
  vel[axis] = clamp(vel[axis] + d, -4, 4);
  preset = 'custom';
}
function cycleShape(step) {
  const idx = ALL.indexOf(curName);
  const next = ALL[(idx + step + ALL.length) % ALL.length];
  loadShape(next);
}
// ---------- клавиатура ----------
function keyOf(e) {
  const c = e.code || '';
  if (/^Key[A-Z]$/.test(c)) return c.slice(3).toLowerCase();
  if (/^(Digit|Numpad)[0-9]$/.test(c)) return c.slice(-1);
  if (Object.prototype.hasOwnProperty.call(CODE_KEYS, c)) return CODE_KEYS[c];
  const k = e.key || '';
  const low = k.length === 1 ? k.toLowerCase() : k;
  return RU[low] || low;
}
function handleKey(k) {
  switch (k) {
    case 'ArrowUp': case '+': case '=':
      SETTINGS.fps = Math.min(120, SETTINGS.fps + 5);
      return true;
    case 'ArrowDown': case '-': case '_':
      SETTINGS.fps = Math.max(1, SETTINGS.fps - 5);
      return true;
    case 'ArrowRight':
      SETTINGS.speed = Math.min(5, SETTINGS.speed * 1.15);
      return true;
    case 'ArrowLeft':
      SETTINGS.speed = Math.max(0.1, SETTINGS.speed / 1.15);
      return true;
    case 'z': setZoom(SETTINGS.zoom * 0.9); return true;
    case 'x': setZoom(SETTINGS.zoom * 1.1); return true;
    case 'd': SETTINGS.depthCull = !SETTINGS.depthCull; return true;
    case 'r': dir = -dir; return true;
    case ' ': paused = !paused; return true;
    case 'n': cycleShape(1); return true;
    case 'p': cycleShape(-1); return true;
    case 'm': modeIdx = (modeIdx + 1) % MODES.length; return true;
    case 'b': setLight(!light); return true;
    case 't': trailOn = !trailOn; return true;
    case 'h': panelOpen = !panelOpen; return true;
    case '/': if (ui) ui.openPicker(); return true;
    case '[': setFont(fontPx - 1); return true;
    case ']': setFont(fontPx + 1); return true;
    case 'Escape': resetView(); return true;
    case 'q': nudgeVel('z', -0.25); return true;
    case 'e': nudgeVel('z', 0.25); return true;
    case 'w': nudgeVel('x', 0.25); return true;
    case 's': nudgeVel('x', -0.25); return true;
    case 'g': nudgeVel('y', 0.25); return true;
    case 'f': nudgeVel('y', -0.25); return true;
    case 'c': resetAngles(); return true;
    case 'v':
      if (hdIdx >= 0 && hdCtx && !hdBroken) {
        if (modeIdx === hdIdx) modeIdx = prevMode;
        else { prevMode = modeIdx; modeIdx = hdIdx; }
      }
      return true;
    default: break;
  }
  if (/^[1-9]$/.test(k)) {
    const i = Number(k) - 1;
    if (i < MODES.length) modeIdx = i;
    return true;
  }
  if (k === '0') {
    if (9 < MODES.length) modeIdx = 9;
    return true;
  }
  return false;
}
function bindKeys() {
  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (ui && ui.isPickerOpen && ui.isPickerOpen()) return;
    if (t && t.id === 'spSearch') return;
    const k = keyOf(e);
    if (k === 'Tab') return;
    if (t && BLUR_TAGS.includes(t.tagName)) t.blur();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (handleKey(k)) e.preventDefault();
  });
}
// ---------- мышь ----------
function bindMouse() {
  screenEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY };
    flick.x = 0;
    flick.y = 0;
    flick.lastMove = performance.now();
    try { screenEl.setPointerCapture(e.pointerId); } catch (_) { /* не критично */ }
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now();
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    const ry = dx * 0.008;
    const rx = dy * 0.008;
    rot.ay += ry;
    rot.ax += rx;
    const dtm = Math.max(0.008, (now - flick.lastMove) / 1000);
    flick.y = clamp(flick.y * 0.5 + (ry / dtm) * 0.5, -10, 10);
    flick.x = clamp(flick.x * 0.5 + (rx / dtm) * 0.5, -10, 10);
    flick.lastMove = now;
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    if (performance.now() - flick.lastMove > 120) {
      flick.x = 0;
      flick.y = 0;
    }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  screenEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    setZoom(SETTINGS.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  }, { passive: false });
}
// ---------- панель ----------
function bindPanel() {
  const blurOnChange = (el) => el.addEventListener('change', () => el.blur());
  ui.btnToggle.addEventListener('click', () => { panelOpen = !panelOpen; });
  shapeSelect.addEventListener('change', (e) => {
    loadShape(e.target.value);
    e.target.blur();
  });
  ui.modeSel.addEventListener('change', (e) => {
    const v = e.target.value;
    if (/^m\d+$/.test(v)) modeIdx = Math.min(MODES.length - 1, Number(v.slice(1)));
    e.target.blur();
  });
  blurOnChange(ui.modeSel);
  ui.rotSel.addEventListener('change', (e) => {
    const v = e.target.value;
    if (ROT_PRESETS[v]) applyPreset(v);
    else preset = 'custom';
    e.target.blur();
  });
  for (const k of ['sx', 'sy', 'sz']) {
    const axis = k[1];
    ui[k].input.addEventListener('input', () => {
      vel[axis] = parseFloat(ui[k].input.value);
      preset = 'custom';
    });
    blurOnChange(ui[k].input);
  }
  for (const k of ['ax', 'ay', 'az']) {
    ui[k].input.addEventListener('input', () => {
      rot[k] = parseFloat(ui[k].input.value) * DEG;
    });
    blurOnChange(ui[k].input);
  }
  ui.btnResetRot.addEventListener('click', resetAngles);
  ui.zoom.input.addEventListener('input', () => setZoom(parseFloat(ui.zoom.input.value)));
  blurOnChange(ui.zoom.input);
  ui.speed.input.addEventListener('input', () => {
    SETTINGS.speed = parseFloat(ui.speed.input.value);
  });
  blurOnChange(ui.speed.input);
  ui.font.input.addEventListener('input', () => setFont(parseFloat(ui.font.input.value)));
  blurOnChange(ui.font.input);
  ui.bgBtns.forEach((b) => b.addEventListener('click', () => setLight(b.dataset.val === '1')));
  ui.btnTrail.addEventListener('click', () => {
    if (isParticle) trailOn = !trailOn;
  });
}
// ---------- кадр ----------
function frame(now) {
  requestAnimationFrame(frame);
  if (!cv) return;
  if (now - last < 1000 / SETTINGS.fps) return;
  const elapsed = last ? now - last : 1000 / SETTINGS.fps;
  last = now;
  const dt = Math.min(0.1, elapsed / 1000);
  if (!paused) {
    rot.ax += vel.x * SETTINGS.speed * dt * dir;
    rot.ay += vel.y * SETTINGS.speed * dt * dir;
    rot.az += vel.z * SETTINGS.speed * dt * dir;
    time += dt * SETTINGS.speed;
  }
  if (!drag && (flick.x || flick.y)) {
    rot.ax += flick.x * dt;
    rot.ay += flick.y * dt;
    const k = Math.pow(0.08, dt);
    flick.x *= k;
    flick.y *= k;
    if (Math.abs(flick.x) < 1e-4) flick.x = 0;
    if (Math.abs(flick.y) < 1e-4) flick.y = 0;
  }
  rot.ax = wrap(rot.ax);
  rot.ay = wrap(rot.ay);
  rot.az = wrap(rot.az);
  render(dt);
  // Если кадры в Макс. графике идут медленно, упрощаем свечение.
  if (hdOn && hdBlur && SETTINGS.fps >= 20 && elapsed < 500) {
    hdSlow = elapsed > 90 ? hdSlow + 1 : 0;
    if (hdSlow >= 8) {
      hdBlur = false;
      setHDBlur(false);
    }
  }
  statusEl.textContent = buildStatus();
  syncUI();
}
// ---------- запуск ----------
async function boot() {
  installStyles();
  installUI();
  statusEl.textContent = 'Загрузка фигур...';
  addShapes(WIREFRAME, 'shapes.js');
  await loadExtras();
  WIRE_NAMES = [...WIRE.keys()];
  const groups = buildGroups();
  ALL = groups.flatMap((g) => g.names);
  const idx = MODES.findIndex((m) => m.id === DEFAULT_MODE);
  modeIdx = idx >= 0 ? idx : 0;
  prevMode = modeIdx;
  hdIdx = MODES.findIndex((m) => m.id === 'hd');
  buildSelect(groups);
  if (window.innerWidth <= 760) panelOpen = false;
  ui = createPanel(shapeSelect, MODES, ROT_PRESETS);
  bindPanel();
  bindKeys();
  bindMouse();
  layout();
  setLight(false);
  const m = /shape=([^&]+)/.exec(location.hash);
  loadShape(m ? decodeURIComponent(m[1]) : SETTINGS.shape);
  window.addEventListener('resize', () => layout());
  syncUI();
  last = 0;
  requestAnimationFrame(frame);
}
boot().catch((err) => {
  console.error(err);
  statusEl.textContent = 'BOOT ERROR: ' + (err && err.message ? err.message : err);
});
