// main.js — ввод, цикл, вращение, строка состояния. Фигуры — в shapes*.js, режимы — в render.js.
import { WIREFRAME } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';
import {
  MODES, DRAWERS, DEFAULT_MODE, installStyles, createCanvas, clearCanvas,
  shadeParticles, applyTrail, toHTML,
} from './render.js';
import { installUI, createPanel, fillModes } from './ui.js';

const EXTRA_FILES = [
  './shapes2.js', './shapes3.js', './shapes4.js', './shapes5.js', './shapes6.js', './shapes-extra.js',
];
const TAU = Math.PI * 2;
const DEFAULTS = { zoom: 0.65, speed: 1.0, fps: 30, depthCull: true };
const SETTINGS = { ...DEFAULTS, shape: 'spikeball', debug: true };
const FONT_MIN = 8, FONT_MAX = 22;

const ROT_PRESETS = {
  auto:   { label: 'Авто: X + Y',          x: 1.25, y: 1.75, z: 0 },
  y:      { label: 'Только Y',             x: 0,    y: 1.75, z: 0 },
  x:      { label: 'Только X (кувырок)',   x: 1.25, y: 0,    z: 0 },
  z:      { label: 'Только Z (плоскость)', x: 0,    y: 0,    z: 1.5 },
  all:    { label: 'Все три оси',          x: 0.9,  y: 1.3,  z: 0.7 },
  manual: { label: 'Вручную (мышь)',       x: 0,    y: 0,    z: 0 },
};

const RU_TO_LAT = { я: 'z', ч: 'x', т: 'n', з: 'p', к: 'r', в: 'd', ь: 'm', и: 'b', е: 't', р: 'h' };

const $ = id => document.getElementById(id);
const screenEl = $('screen'), probe = $('probe'), statusEl = $('status'), shapeSelect = $('shapeSelect');

const WIRE = new Map();
const WIRE_NAMES = [];
const loadErrors = [];

let ui = null, cv = null, cellW = 8, cellH = 16, fontPx = 14, last = 0;
let model = null, pstate = null, isParticle = false, curName = '';
let modeIdx = Math.max(0, MODES.findIndex(m => m.id === DEFAULT_MODE));
let light = false, trailOn = false, panelOpen = true, paused = false, dir = 1, time = 0;
let lastError = null, lastErrorText = '';
const rot = { ax: 0, ay: 0, az: 0 };
const vel = { x: 1.25, y: 1.75, z: 0 };
let preset = 'auto';
const flick = { x: 0, y: 
