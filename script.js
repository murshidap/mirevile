/* ==========================================================================
   MIREVALE — script.js
   ---------------------------------------------------------------------------
   0.  CONFIG — every season's palette, copy, particles and sound, in one place
   1.  Utilities + environment
   2.  Procedural scene details (foliage, blossoms, grass, flowers, leaf pile)
   3.  Copy blocks (render + letter split)
   4.  Palette → CSS custom properties, element states
   6.  Intro: loader → line art → watercolour wash → title
   7.  Master scroll timeline (pinned stage, scrubbed season morphs)
   8.  Text transitions (letter reveal in / slide out)
   9.  Parallax (scroll + mouse)
   10. Particle system + ambient FX on one canvas
   11. Ambient sound (Web Audio, fully synthesised)
   12. UI: nav, progress line, cursor, warm glow
   13. Main loop + visibility handling
   14. Boot
   ========================================================================== */

/* ==========================================================================
   0. CONFIG
   ========================================================================== */
const CONFIG = {
  seasons: [
    {
      key: 'spring',
      name: 'Spring',
      heading: 'Awakening',
      copy: 'The snow lets go. The stream remembers how to sing, and every branch says yes at once.',
      palette: {
        skyTop: '#8FCBE8', skyMid: '#BFE3F2', skyBottom: '#FFF1DE', sun: '#FFF4D6', sunGlow: '#FFE9B8', cloud: '#FFFFFF',
        mtnFar: '#A9C4D8', mtnFarLight: '#CFE0EA', mtnNear: '#8FB5A8', mtnNearLight: '#B5D2B8', haze: '#F3EEE6',
        hill1: '#9BD17A', hill2: '#7DBE63', meadowFar: '#A9D884', meadowNear: '#6FAF55',
        trunk: '#6B4A3A', foliage1: '#5E9A4A', foliage2: '#7DBE63', foliage3: '#9BD17A',
        wall: '#F4E6D0', wallShade: '#D9C4A6', roof: '#C9705A', roofDark: '#8E4A3C', window: '#6E8FA8', door: '#7A5240',
        bridge: '#C9BFAE', bridgeDark: '#9C907E', streamFar: '#9FD6EE', streamNear: '#5DB4DE', streamHi: '#FFFFFF',
        fg1: '#2E5A3A', fg2: '#3E7046', grass: '#4E8A4E',
        text: '#2E4A3A', scrim: 'rgba(255,246,233,0.62)', accent: '#E98AA0'
      },
      particles: { type: 'petal', count: 70, speed: 1.1, size: [9, 15], wind: 0.75, sway: 0.9,
        colors: ['#F6C1CC', '#F9D3DB', '#EFA7B8', '#FFF0F3', '#E98AA0'] },
      sound: { gain: 0.9 }          // birdsong + soft breeze
    },
    {
      key: 'monsoon',
      name: 'Monsoon',
      heading: 'Rainsong',
      copy: 'The sky comes down to visit. Roofs drum, leaves drink, and the valley turns a hundred shades of green.',
      palette: {
        skyTop: '#2F3A47', skyMid: '#4A5A6A', skyBottom: '#8A9AA6', sun: '#D8DCDC', sunGlow: '#9FAAB2', cloud: '#6A7988',
        mtnFar: '#4E6170', mtnFarLight: '#627585', mtnNear: '#2F4F45', mtnNearLight: '#3D5F52', haze: '#C9D6DE',
        hill1: '#2F6B4F', hill2: '#245640', meadowFar: '#36704F', meadowNear: '#1F4A36',
        trunk: '#2E2620', foliage1: '#173D2C', foliage2: '#235A3F', foliage3: '#2F6B4F',
        wall: '#B8B0A0', wallShade: '#8D8778', roof: '#5A4038', roofDark: '#3A2A24', window: '#E3B85A', door: '#4A3428',
        bridge: '#7D8584', bridgeDark: '#59615F', streamFar: '#6F8390', streamNear: '#46596A', streamHi: '#C9D6DE',
        fg1: '#0F2A1E', fg2: '#163626', grass: '#1E4A33',
        text: '#F2F5F3', scrim: 'rgba(28,40,46,0.55)', accent: '#E3B85A'
      },
      particles: { type: 'rain', count: 240, speed: 15, size: [16, 34], wind: 0.22, sway: 0,
        colors: ['#C9D6DE', '#A9BBC8', '#E4ECF0'] },
      sound: { gain: 0.8 }          // rain + low rumble, thunder on lightning
    },
    {
      key: 'autumn',
      name: 'Autumn',
      heading: 'Ember',
      copy: 'Everything burns softly before it rests. The valley spends its colour all at once, like it has nothing left to save.',
      palette: {
        skyTop: '#5B3F6E', skyMid: '#E0875A', skyBottom: '#F2B45C', sun: '#FFE3A3', sunGlow: '#F2B45C', cloud: '#F4A77A',
        mtnFar: '#8A5A7A', mtnFarLight: '#C97F78', mtnNear: '#6E3F55', mtnNearLight: '#A85A4E', haze: '#F2B45C',
        hill1: '#C9803A', hill2: '#A85E2E', meadowFar: '#C98A3E', meadowNear: '#8E4A26',
        trunk: '#3E2418', foliage1: '#A23E2A', foliage2: '#D9692B', foliage3: '#F2B45C',
        wall: '#EBCB9F', wallShade: '#B98A63', roof: '#7A3426', roofDark: '#4E2018', window: '#F2B45C', door: '#5A3020',
        bridge: '#C49A7A', bridgeDark: '#8C6248', streamFar: '#F2B45C', streamNear: '#B86A3A', streamHi: '#FFE3A3',
        fg1: '#3A1C24', fg2: '#5B2A2A', grass: '#7A3A22',
        text: '#FFF1E0', scrim: 'rgba(60,28,48,0.5)', accent: '#F2B45C'
      },
      particles: { type: 'leaf', count: 55, speed: 1.5, size: [13, 21], wind: 0.35, sway: 1.8,
        colors: ['#D9692B', '#A23E2A', '#F2B45C', '#C4502A', '#E8883A'] },
      sound: { gain: 0.85 }         // gusting wind + fire crackle
    },
    {
      key: 'winter',
      name: 'Winter',
      heading: 'Stillness',
      copy: 'The valley holds its breath. Under the snow, everything is quietly getting ready to begin again.',
      palette: {
        skyTop: '#0B1324', skyMid: '#1E2A44', skyBottom: '#3A4E72', sun: '#FFC46B', sunGlow: '#A9C6DE', cloud: '#34476A',
        mtnFar: '#50668C', mtnFarLight: '#A9C6DE', mtnNear: '#2E3F60', mtnNearLight: '#7F9CC0', haze: '#A9C6DE',
        hill1: '#C8D8EA', hill2: '#A9C2DC', meadowFar: '#DCE7F3', meadowNear: '#B4C8DF',
        trunk: '#2A2430', foliage1: '#A23E2A', foliage2: '#D9692B', foliage3: '#F2B45C',
        wall: '#9FA9BC', wallShade: '#6E7890', roof: '#3A3F56', roofDark: '#262A3C', window: '#FFC46B', door: '#3A3448',
        bridge: '#8E9AB2', bridgeDark: '#5E6A84', streamFar: '#D6E6F4', streamNear: '#A9C6DE', streamHi: '#FFFFFF',
        fg1: '#141E34', fg2: '#1E2A44', grass: '#2E3D5C',
        text: '#F4F7FB', scrim: 'rgba(14,22,40,0.55)', accent: '#FFC46B'
      },
      particles: { type: 'snow', count: 170, speed: 1.0, size: [2.2, 7], wind: 0.15, sway: 0.5,
        colors: ['#F4F7FB', '#FFFFFF', '#DCE7F5'] },
      sound: { gain: 0.9 }          // quiet low wind + faint whistle
    }
  ],

  /* Seasonal SVG elements ([data-el="name"]): one state per season.
     A number is shorthand for { opacity: n }. Tweened by the scroll timeline. */
  scene: {
    states: {
      'sun':            [{ opacity: 1, y: 0, scale: 1 }, { opacity: 0.25, y: 60, scale: 1 }, { opacity: 1, y: 190, scale: 1.3 }, { opacity: 0, y: 480, scale: 1 }],
      'moon':           [{ opacity: 0, y: 240 }, { opacity: 0, y: 240 }, { opacity: 0, y: 200 }, { opacity: 1, y: 0 }],
      'rays':           [0.55, 0, 0.8, 0],
      'clouds-soft':    [1, 0, 0.6, 0],
      'clouds-storm':   [{ opacity: 0, y: -90 }, { opacity: 1, y: 0 }, { opacity: 0, y: -90 }, { opacity: 0, y: -90 }],
      'aurora':         [0, 0, 0, 0.95],
      'caps':           [0.5, 0, 0, 1],
      'caps-near':      [0, 0, 0, 1],
      'shadows':        [0.16, 0.05, 0.38, 0.2],
      'shadow-tree':    [{ scaleX: 1 }, { scaleX: 1 }, { scaleX: 2.3 }, { scaleX: 1.2 }],
      'shadow-cottage': [{ scaleX: 1 }, { scaleX: 1 }, { scaleX: 2 }, { scaleX: 1.15 }],
      'foliage':        [{ opacity: 0, y: 0, scale: 0.92 }, { opacity: 1, y: 0, scale: 1 }, { opacity: 1, y: 0, scale: 1 }, { opacity: 0, y: 110, scale: 1 }],
      'blossoms':       [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.05 }, { opacity: 0, scale: 1.05 }, { opacity: 0, scale: 1.05 }],
      'branch-snow':    [0, 0, 0, 1],
      'window-glow':    [0, 0.9, 0.55, 1],
      'roof-snow':      [0, 0, 0, 1],
      'bridge-snow':    [0, 0, 0, 1],
      'shimmer':        [1, 0.55, 0.85, 0],
      'ice':            [0, 0, 0, 1],
      'fg-flowers':     [1, 0, 0, 0],
      'fg-snow':        [0, 0, 0, 1],
      'leaf-pile':      [{ opacity: 0, y: 24 }, { opacity: 0, y: 24 }, { opacity: 1, y: 0 }, { opacity: 0, y: 12 }],
      'fox-spring':     [1, 0, 0, 0],
      'fox-monsoon':    [0, 1, 0, 0],
      'fox-autumn':     [0, 0, 1, 0],
      'fox-winter':     [0, 0, 0, 1]
    },
    origins: {
      'shadow-tree': '88% 50%', 'shadow-cottage': '88% 50%',
      'foliage': '50% 100%', 'blossoms': '50% 60%', 'sun': '50% 50%'
    }
  },

  /* Scroll choreography, in timeline units (the whole pin = `units`). */
  timeline: {
    pinLength: 5.5,                         // pinned scroll length, in viewport heights
    units: 10,
    centers: [1.4, 4.0, 6.6, 9.2],          // where each season sits at rest
    transitions: [[2.0, 3.4], [4.6, 6.0], [7.2, 8.6]],
    thresholds: [0.5, 2.7, 5.3, 7.9]        // intro→spring, spring→monsoon, …
  },

  motion: {
    parallaxRange: 70,          // px of scroll drift on the nearest layer
    mouseMax: 15,               // px of mouse drift on the nearest layer
    repelRadius: 120,
    mobileParticleScale: 0.45,
    mobileParallaxScale: 0.4,
    lightningEvery: [6000, 10000], // ms
    birdsEvery: 12000              // ms
  },

  intro: {
    drawDuration: 2.5,
    washDuration: 2.4
  }
};

/* ==========================================================================
   1. UTILITIES + ENVIRONMENT
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const kebab = s => '--' + s.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/([0-9])([a-zA-Z])/g, '$1-$2').toLowerCase();

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixRgb(a, b, t) {
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}
function svgEl(tag, attrs = {}, parent) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}

const ENV = {
  reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  fine: window.matchMedia('(pointer: fine)').matches,
  touch: window.matchMedia('(pointer: coarse)').matches,
  mobileQuery: window.matchMedia('(max-width: 820px), (max-aspect-ratio: 4/5)'),
  get mobile() { return this.mobileQuery.matches; },
  dpr: Math.min(window.devicePixelRatio || 1, 2)
};

const state = {
  s: 0,             // continuous season value 0 (spring) … 3 (winter), from the timeline
  introFx: 0,       // ambient FX fade-in after the intro
  ready: false,     // intro finished
  activeCopy: null, // which copy block is visible (-1 = intro)
  mouse: { x: -9999, y: -9999, nx: 0, ny: 0, sx: 0, sy: 0, inside: false, moved: 0 },
  stageVisible: true,
  weights: [1, 0, 0, 0]
};

const stage = $('.stage');
const root = document.documentElement;

/* ==========================================================================
   2. PROCEDURAL SCENE DETAILS
   Generated once into named groups. Replace any group with your own artwork.
   ========================================================================== */
function buildSceneDetails() {
  const rand = mulberry32(7);
  const inEllipse = (cx, cy, rx, ry) => {
    const a = rand() * TAU, r = Math.sqrt(rand());
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
  };

  // --- Summer/autumn foliage: three tones layered dark → light (light from upper right)
  const foliage = $('[data-el="foliage"]');
  [[20, 40, 64, 'var(--foliage-1)', 14, 12], [24, 32, 52, 'var(--foliage-2)', 0, 0], [18, 18, 36, 'var(--foliage-3)', 18, -20]]
    .forEach(([n, rMin, rMax, fill, ox, oy]) => {
      for (let i = 0; i < n; i++) {
        const [x, y] = inEllipse(640 + ox, 362 + oy, 160, 108);
        svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (rMin + rand() * (rMax - rMin)).toFixed(1), style: `fill:${fill}` }, foliage);
      }
    });

  // --- Spring blossoms: soft base blobs, then many small flowers
  const bl = $('[data-el="blossoms"]');
  for (let i = 0; i < 16; i++) {
    const [x, y] = inEllipse(640, 360, 150, 100);
    svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (28 + rand() * 22).toFixed(1), fill: i % 2 ? '#F2B3C1' : '#F6C1CC', opacity: '.88' }, bl);
  }
  const pinks = ['#F6C1CC', '#F9D3DB', '#EFA3B6', '#FFE4EA', '#E98AA0', '#FBD9E1'];
  for (let i = 0; i < 150; i++) {
    const [x, y] = inEllipse(640, 360, 180, 128);
    svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (4 + rand() * 11).toFixed(1), fill: pinks[(rand() * pinks.length) | 0] }, bl);
  }
  for (let i = 0; i < 40; i++) {
    const [x, y] = inEllipse(660, 340, 160, 110);
    svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (1.5 + rand() * 2.5).toFixed(1), fill: '#FFFFFF', opacity: '.9' }, bl);
  }

  // --- Winter: snow caps that sit on top of every branch.
  // Sampled from the real branch paths, thickest where a branch runs level
  // (snow can't settle on steep wood) and tapering to soft rounded ends.
  const snowG = $('[data-el="branch-snow"]');
  const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const smoothPath = pts => {           // quadratic midpoints → smooth outline
    let d = `M${pt(...pts[0])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      d += ` Q${pt(x, y)} ${pt((x + nx) / 2, (y + ny) / 2)}`;
    }
    return d + ` L${pt(...pts[pts.length - 1])}`;
  };
  $$('.tree .branches path').forEach((br, bi) => {
    const w = parseFloat(br.getAttribute('stroke-width')) || 3;
    const L = br.getTotalLength(), N = Math.max(10, Math.round(L / 5));
    const maxH = clamp(w * 0.6, 1.8, 5.2);
    const top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = br.getPointAtLength(t * L), b = br.getPointAtLength(Math.min(L, t * L + 1)), c = br.getPointAtLength(Math.max(0, t * L - 1));
      let tx = b.x - c.x, ty = b.y - c.y; const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
      let nx = -ty, ny = tx; if (ny > 0) { nx = -nx; ny = -ny; }       // normal pointing up
      const level = Math.pow(Math.abs(tx), 1.3);                        // 1 = horizontal, 0 = vertical
      const h = maxH * Math.pow(Math.sin(Math.PI * clamp(t * 1.08 - 0.04, 0, 1)), 0.75) * (0.2 + 0.8 * level) * (0.85 + 0.3 * Math.sin(i * 1.7 + bi));
      top.push([a.x + nx * (w / 2 + h), a.y + ny * (w / 2 + h)]);
      bot.push([a.x + nx * (w * 0.2), a.y + ny * (w * 0.2)]);           // tucked into the branch so it hugs the wood
    }
    const d = smoothPath(top) + ' ' + smoothPath(bot.reverse()).replace('M', 'L') + ' Z';
    svgEl('path', { d, fill: 'url(#g-snow)' }, snowG);
  });
  // a soft drift around the foot of the trunk
  svgEl('path', { d: 'M596,690 C606,679 624,677 640,678 C658,677 680,680 694,690 C672,693 620,694 596,690 Z', fill: 'url(#g-snow)' }, snowG);

  // --- Leaf pile leaves
  const pile = $('.pile-leaves');
  const leafCols = ['#D9692B', '#A23E2A', '#F2B45C', '#C4502A', '#E8883A', '#7A2E1E'];
  for (let i = 0; i < 70; i++) {
    const x = 1072 + rand() * 156;
    const k = (x - 1150) / 84;
    const top = 806 - 48 * Math.sqrt(Math.max(0, 1 - k * k));
    const y = top + rand() * (808 - top);
    svgEl('ellipse', {
      cx: x.toFixed(1), cy: y.toFixed(1), rx: (5 + rand() * 4).toFixed(1), ry: (2.4 + rand() * 1.6).toFixed(1),
      fill: leafCols[(rand() * leafCols.length) | 0], transform: `rotate(${(rand() * 180 - 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`
    }, pile);
  }

  // --- Foreground grass clumps (each clump sways on its own CSS timing)
  const grass = $('[data-el="grass"]');
  const edge = (pts, x) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if ((x >= x0 && x <= x1) || (x <= x0 && x >= x1)) return lerp(y0, y1, (x - x0) / (x1 - x0));
    }
    return 890;
  };
  const leftEdge = [[-200, 760], [40, 780], [210, 810], [360, 870], [420, 900]];
  const rightEdge = [[1800, 740], [1560, 770], [1380, 830], [1270, 900]];
  const clumps = [];
  for (let i = 0; i < 10; i++) { const x = -160 + i * 56 + rand() * 30; clumps.push([x, edge(leftEdge, x) + 14, 55 + rand() * 60]); }
  for (let i = 0; i < 10; i++) { const x = 1290 + i * 50 + rand() * 30; clumps.push([x, edge(rightEdge, x) + 14, 55 + rand() * 60]); }
  for (let i = 0; i < 9; i++) { const x = 430 + i * 95 + rand() * 40; clumps.push([x, 896, 18 + rand() * 22]); }
  clumps.forEach(([cx, cy, h], ci) => {
    const g = svgEl('g', { class: 'clump', style: `--d:${(3.6 + rand() * 2.4).toFixed(2)}s;--dl:${(-rand() * 4).toFixed(2)}s;--amp:${(1.6 + rand() * 2).toFixed(1)}deg` }, grass);
    const blades = 5 + ((rand() * 5) | 0);
    for (let b = 0; b < blades; b++) {
      const x = cx + (rand() - 0.5) * 34, bh = h * (0.55 + rand() * 0.6), lean = (rand() - 0.5) * bh * 0.7, w = 2.5 + rand() * 3;
      const d = `M${x - w},${cy} Q${x - w * 0.4 + lean * 0.4},${cy - bh * 0.6} ${x + lean},${cy - bh} Q${x + w * 0.4 + lean * 0.4},${cy - bh * 0.6} ${x + w},${cy} Z`;
      svgEl('path', { d, style: `fill:var(${(b + ci) % 3 ? '--grass' : '--fg-2'})` }, g);
    }
  });

  // --- Spring flowers in the foreground
  const flowers = $('[data-el="fg-flowers"]');
  const fcols = ['#F6C1CC', '#FFFFFF', '#FFE08A', '#EFA3B6'];
  for (let i = 0; i < 16; i++) {
    const left = i < 8;
    const x = left ? -120 + rand() * 470 : 1300 + rand() * 420;
    const base = left ? edge(leftEdge, x) + 18 : edge(rightEdge, x) + 18;
    const top = base - 26 - rand() * 40;
    const g = svgEl('g', {}, flowers);
    svgEl('path', { d: `M${x},${base} Q${x + 4},${(base + top) / 2} ${x},${top}`, fill: 'none', stroke: '#4E8A4E', 'stroke-width': 1.6 }, g);
    const col = fcols[(rand() * fcols.length) | 0], r = 3 + rand() * 2.5;
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * TAU;
      svgEl('circle', { cx: (x + Math.cos(a) * r).toFixed(1), cy: (top + Math.sin(a) * r).toFixed(1), r: (r * 0.75).toFixed(1), fill: col }, g);
    }
    svgEl('circle', { cx: x, cy: top, r: (r * 0.5).toFixed(1), fill: '#F2B45C' }, g);
  }
}

/* ==========================================================================
   3. COPY BLOCKS
   ========================================================================== */
const copyBlocks = new Map();

function splitChars(el) {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const chars = [];
  for (const ch of text) {
    const wrap = document.createElement('span');
    wrap.className = 'char-wrap';
    wrap.setAttribute('aria-hidden', 'true');
    const c = document.createElement('span');
    c.className = 'char';
    c.textContent = ch === ' ' ? ' ' : ch;
    wrap.appendChild(c);
    el.appendChild(wrap);
    chars.push(c);
  }
  return chars;
}

function buildCopy() {
  const layer = $('.copy-layer');
  CONFIG.seasons.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'season-copy';
    el.dataset.copy = i;
    el.innerHTML = `
      <h2 class="heading">${s.heading}</h2>
      <p class="body">${s.copy}</p>`;
    layer.appendChild(el);
    const chars = splitChars($('.heading', el));
    copyBlocks.set(i, {
      el, chars,
      label: null, rule: null, body: $('.body', el), link: null
    });
  });

  const intro = $('.intro-copy');
  copyBlocks.set(-1, {
    el: intro,
    chars: splitChars($('.title', intro)),
    label: null, rule: null, body: $('.scroll-hint'), link: null
  });

  // hide everything initially
  copyBlocks.forEach(b => {
    gsap.set(b.chars, { yPercent: 110 });
    gsap.set([b.label, b.rule, b.body, b.link].filter(Boolean), { opacity: 0 });
    if (b.rule) gsap.set(b.rule, { scaleX: 0 });
  });
}

/* ==========================================================================
   4. PALETTE → CSS VARS, ELEMENT STATES
   ========================================================================== */
const paletteVars = p => {
  const out = {};
  for (const k in p) out[kebab(k)] = p[k];
  return out;
};
const normState = v => (typeof v === 'number' ? { opacity: v } : v);

function applySeasonInstant(i, scope = stage, varTarget = root) {
  const vars = paletteVars(CONFIG.seasons[i].palette);
  for (const k in vars) varTarget.style.setProperty(k, vars[k]);
  const { states, origins } = CONFIG.scene;
  for (const name in states) {
    const els = $$(`[data-el="${name}"]`, scope);
    if (!els.length) continue;
    gsap.set(els, Object.assign({}, normState(states[name][i]), origins[name] ? { transformOrigin: origins[name] } : {}));
  }
}

/* ==========================================================================
   6. INTRO — loader, line art, watercolour wash, title
   ========================================================================== */
function buildLineArt() {
  const svg = $('.lineart');
  const inv = svg.getScreenCTM().inverse();
  const shapes = [];
  $$('.scene-color [data-line]').forEach(el => {
    const ctm = el.getScreenCTM();
    if (!ctm) return;
    const m = inv.multiply(ctm);
    const g = svgEl('g', { transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }, svg);
    const c = el.cloneNode(false);
    ['style', 'class', 'fill', 'stroke', 'stroke-width', 'transform', 'data-line', 'data-el', 'opacity'].forEach(a => c.removeAttribute(a));
    g.appendChild(c);
    shapes.push(c);
  });
  shapes.forEach(c => {
    const len = c.getTotalLength ? c.getTotalLength() : 1000;
    c.style.strokeDasharray = len;
    c.style.strokeDashoffset = len;
  });
  return shapes;
}

function runIntro() {
  const loaderBar = $('.loader-bar span');
  const minTime = new Promise(r => setTimeout(r, 700));
  const fonts = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 3500))]);
  gsap.to(loaderBar, { scaleX: 0.8, duration: 1.4, ease: 'power2.out' });

  const color = $('.scene-color');
  const lineart = $('.lineart');
  const intro = copyBlocks.get(-1);

  if (!ENV.reduced) color.classList.add('is-masked');
  else gsap.set(color, { opacity: 0 });

  Promise.all([minTime, fonts]).then(() => {
    ScrollTrigger.refresh();
    const shapes = ENV.reduced ? [] : buildLineArt();
    const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' } });
    tl.to(loaderBar, { scaleX: 1, duration: 0.35, ease: 'power2.out' })
      .to('.loader', { autoAlpha: 0, duration: 0.6 })
      .add(() => document.body.classList.remove('is-loading'));

    if (ENV.reduced) {
      tl.to(color, { opacity: 1, duration: 1.2 })
        .to(intro.chars, { yPercent: 0, duration: 0.01 }, '<')
        .to(intro.body, { opacity: 1, duration: 1 }, '<')
        .add(finishIntro);
      return;
    }

    document.body.classList.add('is-locked');
    const D = CONFIG.intro.drawDuration, W = CONFIG.intro.washDuration;
    tl.addLabel('draw', '-=0.2')
      .to(shapes, { strokeDashoffset: 0, duration: D * 0.72, stagger: { amount: D * 0.28 }, ease: 'power2.inOut' }, 'draw')
      .addLabel('wash', `draw+=${D - 0.3}`)
      .add(() => document.body.classList.remove('is-locked'), 'wash')
      .to(color, { '--r1': '160vmax', duration: W, ease: 'power2.inOut' }, 'wash')
      .to(color, { '--r2': '120vmax', duration: W * 0.9, ease: 'power2.inOut' }, 'wash+=0.25')
      .to(color, { '--r3': '120vmax', duration: W * 0.9, ease: 'power2.inOut' }, 'wash+=0.45')
      .to(lineart, { opacity: 0, duration: 1.4 }, `wash+=${W * 0.55}`)
      .to(intro.chars, { yPercent: 0, duration: 1.3, stagger: 0.06, ease: 'power3.out' }, `wash+=${W * 0.5}`)
      .to(intro.body, { opacity: 1, duration: 1.2 }, `wash+=${W * 0.5 + 1.1}`)
      .to(state, { introFx: 1, duration: 2.5, ease: 'sine.inOut' }, `wash+=${W * 0.6}`)
      .add(() => { color.classList.remove('is-masked'); lineart.style.display = 'none'; finishIntro(); });
  });
}

function finishIntro() {
  state.introFx = 1;
  state.ready = true;
  state.activeCopy = -1;
}

/* ==========================================================================
   7. MASTER SCROLL TIMELINE
   ========================================================================== */
let master, masterST;

/* Snap points (timeline progress 0–1): the intro, then each season at rest */
const SNAPS = [0, ...CONFIG.timeline.centers.map(c => c / CONFIG.timeline.units)];
const nearestSnap = v => SNAPS.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(SNAPS[best] - v) ? i : best), 0);
let swipeFrom = null; // snap index where the current touch began

function swipeSnap(value) {
  const from = swipeFrom ?? nearestSnap(value);
  const nudge = 0.015; // a small drag is enough to move on
  let i = from;
  if (value > SNAPS[from] + nudge) i = from + 1;
  else if (value < SNAPS[from] - nudge) i = from - 1;
  i = clamp(i, 0, SNAPS.length - 1);
  swipeFrom = null;
  return SNAPS[i];
}

function buildTimeline() {
  const T = CONFIG.timeline;
  applySeasonInstant(0);

  master = gsap.timeline({
    defaults: { ease: 'sine.inOut' },
    scrollTrigger: {
      trigger: '#valley',
      start: 'top top',
      end: () => '+=' + window.innerHeight * T.pinLength,
      pin: stage,
      scrub: ENV.reduced ? true : 1.1,
      invalidateOnRefresh: true,
      // Phones: one swipe = one season. However hard the flick, the valley
      // settles on the next (or previous) season instead of flying past it.
      snap: ENV.touch ? {
        snapTo: swipeSnap,
        inertia: false,
        duration: { min: 0.6, max: 1.3 },
        delay: 0.05,
        ease: 'power2.inOut'
      } : false
    }
  });
  masterST = master.scrollTrigger;

  // Intro → spring: the camera settles into the valley
  // (skipped on portrait screens, where the zoom would crop the fitted valley)
  if (window.innerWidth / window.innerHeight >= 0.8) {
    master.fromTo('.scene-color', { scale: 1.06 }, { scale: 1, duration: 1.4, ease: 'power1.out' }, 0);
  }

  const { states, origins } = CONFIG.scene;
  T.transitions.forEach(([a, b], i) => {
    const d = b - a, next = i + 1;
    // Colours: every palette variable tweens at once
    master.to(root, Object.assign({ duration: d }, paletteVars(CONFIG.seasons[next].palette)), a);
    // Continuous season value for particles / sound
    master.to(state, { s: next, duration: d }, a);
    // Seasonal elements
    for (const name in states) {
      const from = normState(states[name][i]), to = normState(states[name][next]);
      if (JSON.stringify(from) === JSON.stringify(to)) continue;
      const els = $$(`[data-el="${name}"]`, stage);
      if (!els.length) continue;
      const vars = Object.assign({}, to, origins[name] ? { transformOrigin: origins[name] } : {});
      if (name.startsWith('fox-')) {
        // crossfade: outgoing fox leaves early, incoming arrives late
        const incoming = to.opacity > from.opacity;
        master.to(els, Object.assign(vars, { duration: d * 0.45 }), a + (incoming ? d * 0.5 : d * 0.05));
      } else if (name === 'blossoms' || name === 'foliage') {
        // blossoms go a touch earlier, foliage arrives a touch later
        const early = (name === 'blossoms') || (name === 'foliage' && to.opacity === 0);
        master.to(els, Object.assign(vars, { duration: d * 0.8 }), a + (early ? 0 : d * 0.2));
      } else {
        master.to(els, Object.assign(vars, { duration: d }), a);
      }
    }
  });
  master.set({}, {}, T.units); // pad to full length
}

function timeToScroll(t) {
  return masterST.start + (t / CONFIG.timeline.units) * (masterST.end - masterST.start);
}
function smoothScrollTo(y) {
  const dist = Math.abs(window.scrollY - y);
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: ENV.reduced ? 0.01 : clamp(dist / 1800, 1.1, 3.2), ease: 'power2.inOut' });
}
function scrollToSeason(i) { smoothScrollTo(timeToScroll(CONFIG.timeline.centers[i])); }

/* ==========================================================================
   8. TEXT TRANSITIONS
   ========================================================================== */
function partsOf(b) { return [b.label, ...b.chars, b.rule, b.body, b.link].filter(Boolean); }

function showCopy(idx) {
  const b = copyBlocks.get(idx);
  if (!b) return;
  const parts = partsOf(b);
  gsap.killTweensOf(parts);
  gsap.set(b.el, { visibility: 'visible' });
  if (ENV.reduced) {
    gsap.set(parts, { y: 0, yPercent: 0 });
    gsap.fromTo(parts, { opacity: 0 }, { opacity: 1, duration: 0.6 });
    return;
  }
  const others = [b.label, b.rule, b.body, b.link].filter(Boolean);
  gsap.set(parts, { y: 0 });
  gsap.set(b.chars, { yPercent: 110, opacity: 1 });
  gsap.set(others, { opacity: 0, y: 22 });
  if (b.rule) gsap.set(b.rule, { y: 0, opacity: 1, scaleX: 0 });
  const isIntro = idx === -1;
  const tl = gsap.timeline();
  if (b.label) tl.to(b.label, { opacity: 0.85, y: 0, duration: 0.9, ease: 'power2.out' }, 0.5);
  tl.to(b.chars, { yPercent: 0, duration: 1.05, stagger: isIntro ? 0.05 : 0.03, ease: 'power3.out' }, isIntro ? 0 : 0.1);
  if (b.rule) tl.to(b.rule, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0.35);
  tl.to(b.body, { opacity: isIntro ? 1 : 0.92, y: 0, duration: 1, ease: 'power2.out' }, isIntro ? 0.8 : 0.45);
  if (b.link) tl.to(b.link, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.65);
}

function hideCopy(idx) {
  const b = copyBlocks.get(idx);
  if (!b) return;
  const parts = partsOf(b);
  gsap.killTweensOf(parts);
  gsap.to(parts, {
    y: -30, opacity: 0, duration: ENV.reduced ? 0.4 : 0.55, ease: 'power2.in', stagger: ENV.reduced ? 0 : 0.012,
    onComplete: () => { if (state.activeCopy !== idx) gsap.set(b.el, { visibility: 'hidden' }); }
  });
}

function updateCopy() {
  if (!state.ready) return;
  const t = master.time();
  const th = CONFIG.timeline.thresholds;
  let idx = -1;
  for (let i = 0; i < th.length; i++) if (t >= th[i]) idx = i;
  if (idx !== state.activeCopy) {
    const prev = state.activeCopy;
    state.activeCopy = idx;
    if (prev !== null) hideCopy(prev);
    showCopy(idx);
  }
}

/* ==========================================================================
   9. PARALLAX
   ========================================================================== */
const layers = $$('.scene-color > .layer').map(el => ({ el, depth: parseFloat(el.dataset.depth) || 0, x: 0, y: 0 }));

function updateParallax() {
  if (ENV.reduced) return;
  const scale = ENV.mobile ? CONFIG.motion.mobileParallaxScale : 1;
  const p = masterST ? masterST.progress : 0;
  const m = state.mouse;
  const useMouse = ENV.fine && !ENV.mobile;
  m.sx = lerp(m.sx, useMouse ? m.nx : 0, 0.06);
  m.sy = lerp(m.sy, useMouse ? m.ny : 0, 0.06);
  for (const L of layers) {
    const x = -m.sx * L.depth * CONFIG.motion.mouseMax;
    const y = -(p - 0.5) * L.depth * CONFIG.motion.parallaxRange * scale - m.sy * L.depth * CONFIG.motion.mouseMax * 0.6;
    if (Math.abs(x - L.x) > 0.02 || Math.abs(y - L.y) > 0.02) {
      L.x = x; L.y = y;
      L.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
  }
}

/* Mobile: re-frame the same composition for portrait screens */
/* Portrait screens: fit the whole valley (tree, bridge, cottage and the
   foreground) across the width, keep its base on the bottom edge, and let the
   sky grow upward to fill the rest of the screen. */
const PORTRAIT_FIT = { x0: 445, x1: 1300, bottom: 900 }; // valley region that must stay visible
const LAYER_BLEED_PORTRAIT = 0.02;                         // matches the CSS inset on portrait
function updateViewBox() {
  const w = stage.clientWidth || window.innerWidth, h = stage.clientHeight || window.innerHeight;
  const aspect = w / h;
  let vb = '0 0 1600 900';
  if (aspect < 0.8) {
    const k = 1 + LAYER_BLEED_PORTRAIT * 2;               // layer box is this much bigger than the screen
    const vbW = (PORTRAIT_FIT.x1 - PORTRAIT_FIT.x0) * k;
    const vbH = vbW / aspect;
    const x = (PORTRAIT_FIT.x0 + PORTRAIT_FIT.x1) / 2 - vbW / 2;
    const y = PORTRAIT_FIT.bottom + vbH * (LAYER_BLEED_PORTRAIT / k) - vbH;
    vb = `${x.toFixed(1)} ${y.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`;
  }
  $$('.scene-color > .layer > svg, .stage > .lineart').forEach(s => s.setAttribute('viewBox', vb));
}

/* ==========================================================================
   10. PARTICLES + AMBIENT FX (one canvas, one pool)
   ========================================================================== */
const TYPES = {
  //        w      h    point align spin  flip  soft repel layers alpha
  petal: { w: .78, h: 1, point: .45, align: 0, spin: 1, flip: .75, soft: 0, repel: 2.4, layers: 0, alpha: .95 },
  rain:  { w: .06, h: 1, point: 0, align: 1, spin: 0, flip: 0, soft: 0, repel: 0, layers: 2, alpha: .5 },
  leaf:  { w: .52, h: 1, point: 1, align: 0, spin: 1.5, flip: 1, soft: 0, repel: 1.6, layers: 0, alpha: 1 },
  snow:  { w: 1, h: 1, point: 0, align: 0, spin: 0, flip: 0, soft: 1, repel: 1.2, layers: 3, alpha: .9 }
};
const LAYER_Z = { 2: [0.35, 1], 3: [0.15, 0.5, 1] };

const FX = {
  canvas: $('.fx'), ctx: null, W: 0, H: 0, dpr: 1,
  pool: [], stars: [], butterflies: [], flocks: [], smoke: [], ripples: [], bursts: [],
  rgb: null, rects: {}, frame: 0, nextLightning: 0, nextFlock: 0, nextSmoke: 0, nextRipple: 0, nextBurst: 0,

  init() {
    this.ctx = this.canvas.getContext('2d');
    this.rgb = CONFIG.seasons.map(s => s.particles.colors.map(hexToRgb));
    const rand = Math.random;
    const max = Math.max(...CONFIG.seasons.map(s => s.particles.count));
    for (let i = 0; i < max; i++) {
      this.pool.push({ x: rand() * 2000, y: rand() * 1200, z: rand(), rs: rand(), rs2: rand(), ph: rand() * TAU,
        ci: (rand() * 12) | 0, rot: rand() * TAU, spinRate: (rand() - 0.5) * 2, flipPh: rand() * TAU, pushX: 0, pushY: 0, settled: 0 });
    }
    for (let i = 0; i < 4; i++) {
      this.butterflies.push({ cx: 0.42 + rand() * 0.45, cy: 0.58 + rand() * 0.2, ax: 0.05 + rand() * 0.08, ay: 0.03 + rand() * 0.05,
        fx: 0.00025 + rand() * 0.0003, fy: 0.0004 + rand() * 0.0004, ph: rand() * TAU, flap: 0.02 + rand() * 0.01,
        col: ['#FFF3C4', '#FFFFFF', '#CDE7FF', '#FFD1DC'][i], px: 0, py: 0 });
    }
    this.resize();
  },

  resize() {
    const r = stage.getBoundingClientRect();
    this.W = r.width; this.H = r.height;
    this.dpr = ENV.mobile || ENV.touch ? Math.min(ENV.dpr, 1.25) : ENV.dpr;
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    const n = ENV.mobile ? 60 : 130, band = ENV.mobile ? 0.34 : 0.2;
    this.stars = Array.from({ length: n }, () => ({ x: Math.random() * this.W, y: Math.random() * this.H * band,
      r: 0.5 + Math.random() * 1.2, ph: Math.random() * TAU, sp: 0.001 + Math.random() * 0.002 }));
    // keep particles where they are (scaled to the new size) so nothing pops
    const sx = this.prevW ? this.W / this.prevW : 0, sy = this.prevH ? this.H / this.prevH : 0;
    this.pool.forEach(p => {
      p.x = sx ? p.x * sx : Math.random() * this.W;
      p.y = sy ? p.y * sy : Math.random() * this.H;
    });
    this.prevW = this.W; this.prevH = this.H;
    this.cacheRects();
  },

  /* Screen positions of a few SVG landmarks (stream, chimney, leaf pile) */
  cacheRects() {
    const sr = stage.getBoundingClientRect();
    const rel = el => { const r = el.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; };
    const chimney = $('.stage [data-el="chimney-top"]');
    const pile = $('.stage [data-el="leaf-pile"]');
    const stream = $('.stage [data-el="stream-body"]');
    this.rects.chimney = chimney ? rel(chimney) : null;
    this.rects.pile = pile ? rel(pile) : null;
    this.rects.stream = stream ? rel(stream) : null;
    this.streamPath = stream;
    this.streamInv = stream ? stream.getScreenCTM().inverse() : null;
    this.stageTop = sr.top; this.stageLeft = sr.left;
  },

  pointInStream(x, y) {
    if (!this.streamPath || !this.streamInv) return false;
    const pt = new DOMPoint(x + this.stageLeft, y + this.stageTop).matrixTransform(this.streamInv);
    try { return this.streamPath.isPointInFill(pt); } catch (e) { return true; }
  },

  spawnRipple(x, y, big) {
    this.ripples.push({ x, y, r: 2, max: big ? 90 + Math.random() * 30 : 14 + Math.random() * 22, life: 0, speed: big ? 0.011 : 0.022, big });
  },

  burst(x, y) {
    const cols = this.rgb[2];
    for (let i = 0; i < 7; i++) {
      this.bursts.push({ x: x + (Math.random() - 0.5) * 60, y, vx: (Math.random() - 0.5) * 3.2, vy: -3.5 - Math.random() * 4.5,
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.3, s: 10 + Math.random() * 8, col: cols[(Math.random() * cols.length) | 0],
        life: 0, flip: Math.random() * TAU });
    }
  },

  lightning(now) {
    if (now < this.nextLightning) return;
    const [a, b] = CONFIG.motion.lightningEvery;
    this.nextLightning = now + a + Math.random() * (b - a);
    const w = state.weights[1];
    if (w < 0.55 || !state.stageVisible) return;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { opacity: 0.5 * w, duration: 0.05, ease: 'none' })
      .to(flash, { opacity: 0.06, duration: 0.11, ease: 'none' })
      .to(flash, { opacity: 0.36 * w, duration: 0.05, ease: 'none' })
      .to(flash, { opacity: 0, duration: 0.8, ease: 'power2.out' });
    Sound.thunder(0.35 + Math.random() * 0.9);
  },

  /* Draw a particle-shaped primitive (lens for petals/leaves, ellipse for rain/snow) */
  shape(ctx, hw, hh, point) {
    ctx.beginPath();
    if (point > 0.25) {
      const k = clamp((point - 0.45) / 0.55, 0, 1);
      const cy = hh * (0.95 - 0.5 * k), cx = hw * 1.33;
      ctx.moveTo(0, -hh);
      ctx.bezierCurveTo(cx, -cy, cx, cy, 0, hh);
      ctx.bezierCurveTo(-cx, cy, -cx, -cy, 0, -hh);
    } else {
      ctx.ellipse(0, 0, Math.max(hw, 0.45), Math.max(hh, 0.45), 0, 0, TAU);
    }
    ctx.fill();
  },

  update(now, dt) {
    const { ctx, W, H, dpr } = this;
    const s = clamp(state.s, 0, 3);
    const a = Math.min(Math.floor(s), 2), t = s - a;
    const A = CONFIG.seasons[a].particles, B = CONFIG.seasons[a + 1].particles;
    const TA = TYPES[A.type], TB = TYPES[B.type];
    const mix = k => lerp(TA[k], TB[k], t);
    const w = state.weights;
    const g = state.introFx;
    this.frame++;
    if (this.frame % 30 === 0) this.cacheRects();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (g <= 0.001) return;

    /* --- stars (winter) --- */
    if (w[3] > 0.01) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      for (const st of this.stars) {
        ctx.globalAlpha = w[3] * g * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * st.sp + st.ph)));
        ctx.fillRect(st.x, st.y, st.r, st.r);
      }
    }

    /* --- chimney smoke (autumn, a little in winter & monsoon) --- */
    const smokeW = Math.max(w[2], w[3] * 0.6, w[1] * 0.25);
    if (this.rects.chimney && smokeW > 0.02 && now > this.nextSmoke) {
      this.nextSmoke = now + 170;
      const c = this.rects.chimney;
      this.smoke.push({ x: c.x + c.w / 2, y: c.y, r: c.w * 0.25 + 2, vx: 0.15 + Math.random() * 0.2, vy: -0.35 - Math.random() * 0.2, life: 0 });
    }
    if (this.smoke.length) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const col = mixRgb([216, 200, 192], [200, 212, 228], clamp(s - 2, 0, 1));
      ctx.fillStyle = col;
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const p = this.smoke[i];
        p.life += 0.0045 * dt; p.x += (p.vx + Math.sin(now * 0.001 + p.life * 6) * 0.15) * dt; p.y += p.vy * dt; p.r += 0.09 * dt;
        if (p.life >= 1) { this.smoke.splice(i, 1); continue; }
        ctx.globalAlpha = Math.sin(p.life * Math.PI) * 0.26 * smokeW * g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    }

    /* --- birds in a V (autumn) --- */
    if (now > this.nextFlock) {
      this.nextFlock = now + CONFIG.motion.birdsEvery * (0.8 + Math.random() * 0.4);
      if (w[2] > 0.3) this.flocks.push({ x: -120, y: H * (0.12 + Math.random() * 0.12), v: 0.9 + Math.random() * 0.4, size: ENV.mobile ? 5 : 7 });
    }
    if (this.flocks.length) {
      ctx.strokeStyle = '#3B2233'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      for (let f = this.flocks.length - 1; f >= 0; f--) {
        const fl = this.flocks[f];
        fl.x += fl.v * dt;
        if (fl.x > W + 200) { this.flocks.splice(f, 1); continue; }
        ctx.globalAlpha = clamp(w[2] * 1.4, 0, 1) * 0.75 * g;
        for (let i = 0; i < 7; i++) {
          const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2);
          const bx = fl.x - rank * 22, by = fl.y + side * rank * 13 + Math.sin(now * 0.002 + i) * 2;
          const flap = Math.sin(now * 0.011 + i * 0.9) * 0.8, sz = fl.size;
          ctx.setTransform(dpr, 0, 0, dpr, dpr * bx, dpr * by);
          ctx.beginPath();
          ctx.moveTo(-sz, 0); ctx.quadraticCurveTo(-sz / 2, -sz * flap, 0, 0); ctx.quadraticCurveTo(sz / 2, -sz * flap, sz, 0);
          ctx.stroke();
        }
      }
    }

    /* --- butterflies (spring) --- */
    if (w[0] > 0.02) {
      for (const b of this.butterflies) {
        const x = (b.cx + b.ax * Math.sin(now * b.fx + b.ph) + b.ax * 0.4 * Math.sin(now * b.fx * 2.3 + b.ph * 2)) * W;
        const y = (b.cy + b.ay * Math.sin(now * b.fy + b.ph * 1.3)) * H + Math.sin(now * 0.008 + b.ph) * 3;
        const dir = x >= b.px ? 1 : -1; b.px = x; b.py = y;
        const flap = 0.2 + 0.8 * Math.abs(Math.sin(now * b.flap * 1.6));
        const sz = ENV.mobile ? 5 : 6.5;
        ctx.globalAlpha = w[0] * g;
        ctx.setTransform(dpr * dir, 0, 0, dpr, dpr * x, dpr * y);
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.ellipse(-sz * 0.7 * flap, -sz * 0.35, sz * flap, sz * 0.75, -0.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(sz * 0.7 * flap, -sz * 0.35, sz * flap, sz * 0.75, 0.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-sz * 0.5 * flap, sz * 0.4, sz * 0.6 * flap, sz * 0.5, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(sz * 0.5 * flap, sz * 0.4, sz * 0.6 * flap, sz * 0.5, 0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#3A2A24'; ctx.fillRect(-0.6, -sz * 0.6, 1.2, sz * 1.3);
      }
    }

    /* --- ripples (monsoon stream + click) --- */
    if (w[1] > 0.1 && this.rects.stream && now > this.nextRipple) {
      this.nextRipple = now + 90 / w[1];
      const r = this.rects.stream;
      for (let k = 0; k < 8; k++) {
        const x = r.x + Math.random() * r.w, y = r.y + r.h * (0.2 + Math.random() * 0.8);
        if (y < H && this.pointInStream(x, y)) { this.spawnRipple(x, y, false); break; }
      }
    }
    if (this.ripples.length) {
      ctx.strokeStyle = '#E4ECF0';
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life += rp.speed * dt; rp.r = 2 + rp.max * Math.sin(rp.life * Math.PI / 2);
        if (rp.life >= 1) { this.ripples.splice(i, 1); continue; }
        const fade = (1 - rp.life) * (rp.big ? 0.8 : 0.55 * w[1]) * g;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineWidth = rp.big ? 1.4 : 1;
        ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.36, 0, 0, TAU); ctx.stroke();
        if (rp.big && rp.r > 24) {
          ctx.globalAlpha = fade * 0.6;
          ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r * 0.62, rp.r * 0.62 * 0.36, 0, 0, TAU); ctx.stroke();
        }
      }
    }

    /* --- the main morphing pool --- */
    const scale = ENV.mobile ? CONFIG.motion.mobileParticleScale : 1;
    const count = lerp(A.count, B.count, t) * scale;
    const speed = lerp(A.speed, B.speed, t), wind = lerp(A.wind, B.wind, t), sway = lerp(A.sway, B.sway, t);
    const pw = mix('w'), ph = mix('h'), point = mix('point'), align = mix('align'), spin = mix('spin'),
      flip = mix('flip'), soft = mix('soft'), repel = mix('repel'), baseAlpha = mix('alpha');
    const leafness = (A.type === 'leaf' ? 1 - t : 0) + (B.type === 'leaf' ? t : 0);
    const cA = this.rgb[a], cB = this.rgb[a + 1];
    const m = state.mouse, R = CONFIG.motion.repelRadius;
    const zOf = (type, z) => {
      const L = LAYER_Z[TYPES[type].layers];
      return L ? L[Math.min(L.length - 1, Math.floor(z * L.length))] : z;
    };

    const n = Math.ceil(count);
    for (let i = 0; i < n && i < this.pool.length; i++) {
      const p = this.pool[i];
      const vis = clamp(count - i, 0, 1);
      const zq = lerp(zOf(A.type, p.z), zOf(B.type, p.z), t);
      const sz = lerp(lerp(A.size[0], A.size[1], p.rs), lerp(B.size[0], B.size[1], p.rs), t) * (0.55 + zq * 0.9);
      let fade = 1;

      if (p.settled) {
        const age = now - p.settled;
        fade = 1 - clamp((age - 1800) / 1400, 0, 1);
        if (age > 3200 || leafness < 0.5) { p.settled = 0; p.y = -30; p.x = Math.random() * W; fade = 1; }
      } else {
        const vy = speed * (0.45 + zq * 0.9);
        const vx = wind * vy + Math.sin(now * 0.0012 * (0.6 + p.rs) + p.ph) * sway * (0.5 + zq * 0.7);
        // cursor repel (strongest for petals)
        if (repel > 0.05 && m.inside) {
          const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 1) {
            const d = Math.sqrt(d2), f = (1 - d / R) * repel * 0.35;
            p.pushX += (dx / d) * f; p.pushY += (dy / d) * f;
          }
        }
        p.pushX *= 0.93; p.pushY *= 0.93;
        p.x += (vx + p.pushX) * dt; p.y += (vy + p.pushY) * dt;
        p.rot += p.spinRate * spin * 0.035 * dt;
        p.flipPh += (0.03 + Math.abs(p.spinRate) * 0.03) * dt;
        p.vx = vx; p.vy = vy;
        // leaves settle into a carpet near the bottom, then fade and recycle
        if (leafness > 0.6 && zq > 0.55 && p.y > H * (0.86 + p.rs2 * 0.11)) p.settled = now;
        if (p.y > H + 40) { p.y = -40 - Math.random() * 60; p.x = Math.random() * (W + 200) - 100; }
        if (p.x > W + 60) p.x = -60; else if (p.x < -60) p.x = W + 60;
      }

      const alpha = baseAlpha * vis * fade * g * (A.type === 'rain' || B.type === 'rain' ? lerp(1, 0.5 + zq * 0.5, align) : 1);
      if (alpha < 0.01) continue;
      // orientation: free spin ↔ aligned with velocity (rain)
      const velAng = Math.atan2(-(p.vx || 0), p.vy || 1);
      let rot = p.rot % TAU;
      let delta = ((velAng - rot + Math.PI) % TAU + TAU) % TAU - Math.PI;
      const ang = p.settled ? rot : rot + delta * align;
      const sx = lerp(1, Math.cos(p.flipPh), flip);
      const hw = sz * pw * 0.5, hh = sz * ph * 0.5;
      const c = Math.cos(ang), sn = Math.sin(ang);
      ctx.setTransform(dpr * c * sx, dpr * sn * sx, -dpr * sn, dpr * c, dpr * p.x, dpr * p.y);
      ctx.globalAlpha = alpha * (1 - 0.3 * soft);
      ctx.fillStyle = mixRgb(cA[p.ci % cA.length], cB[p.ci % cB.length], t);
      this.shape(ctx, hw, hh, point);
      if (point > 0.8 && hh > 3) {
        ctx.strokeStyle = 'rgba(70,24,12,.35)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(0, -hh * 0.9); ctx.lineTo(0, hh * 0.9); ctx.stroke();
      }
      if (soft > 0.3) { // snowflakes: soft halo (bigger and blurrier for near flakes)
        ctx.globalAlpha = alpha * 0.16 * soft;
        ctx.beginPath(); ctx.arc(0, 0, hw * (1.7 + zq * 1.3), 0, TAU); ctx.fill();
        ctx.globalAlpha = alpha * 0.3 * soft;
        ctx.beginPath(); ctx.arc(0, 0, hw * 1.3, 0, TAU); ctx.fill();
      }
    }

    /* --- leaf-pile bursts (autumn hover) --- */
    if (this.rects.pile && w[2] > 0.5 && m.inside && m.moved > 0 && now > this.nextBurst) {
      const r = this.rects.pile;
      if (m.x > r.x - 20 && m.x < r.x + r.w + 20 && m.y > r.y - 30 && m.y < r.y + r.h + 20) {
        this.nextBurst = now + 140;
        this.burst(m.x, r.y + r.h * 0.4);
      }
    }
    if (this.bursts.length) {
      const floor = this.rects.pile ? this.rects.pile.y + this.rects.pile.h * 0.7 : H;
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.vy += 0.11 * dt; b.vx *= 0.985; b.vy = Math.min(b.vy, 1.6);
        b.x += (b.vx + Math.sin(now * 0.004 + b.flip) * 0.5) * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.flip += 0.08 * dt;
        b.life += 0.004 * dt;
        if ((b.vy > 0 && b.y > floor) || b.life > 1) { this.bursts.splice(i, 1); continue; }
        const c = Math.cos(b.rot), sn = Math.sin(b.rot), sx = Math.cos(b.flip);
        ctx.setTransform(dpr * c * sx, dpr * sn * sx, -dpr * sn, dpr * c, dpr * b.x, dpr * b.y);
        ctx.globalAlpha = w[2] * g;
        ctx.fillStyle = `rgb(${b.col[0]},${b.col[1]},${b.col[2]})`;
        this.shape(ctx, b.s * 0.26, b.s * 0.5, 1);
      }
    }
    ctx.globalAlpha = 1;
    m.moved = Math.max(0, m.moved - dt);
  }
};

/* ==========================================================================
   11. AMBIENT SOUND — Web Audio, no files
   birds (spring) · rain + rumble (monsoon) · wind + crackle (autumn) · cold wind (winter)
   ========================================================================== */
const Sound = {
  ctx: null, on: false, master: null, ch: [], white: null, brown: null,
  nextChirp: 0, nextCrackle: 0,

  noise(type, seconds = 4) {
    const sr = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, sr * seconds, sr), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  },
  loop(buf) {
    const s = this.ctx.createBufferSource();
    s.buffer = buf; s.loop = true; s.start(0, Math.random() * buf.duration);
    return s;
  },
  filter(type, freq, Q = 0.7) {
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q; return f;
  },
  gain(v) { const g = this.ctx.createGain(); g.gain.value = v; return g; },
  lfo(freq, depth, param) {
    const o = this.ctx.createOscillator(), g = this.gain(depth);
    o.frequency.value = freq; o.connect(g); g.connect(param); o.start();
  },
  chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; },

  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    this.master = this.gain(0);
    this.chain(this.master, comp, this.ctx.destination);
    this.white = this.noise('white'); this.brown = this.noise('brown');
    this.ch = CONFIG.seasons.map(() => { const g = this.gain(0); g.connect(this.master); return g; });

    // Spring: soft breeze bed (+ scheduled chirps)
    this.chain(this.loop(this.white), this.filter('lowpass', 650), this.gain(0.05), this.ch[0]);
    // Monsoon: hiss of rain + low patter/rumble
    this.chain(this.loop(this.white), this.filter('highpass', 900), this.filter('lowpass', 7000), this.gain(0.26), this.ch[1]);
    this.chain(this.loop(this.brown), this.filter('lowpass', 420), this.gain(0.45), this.ch[1]);
    // Autumn: gusting wind (+ scheduled crackle)
    const bp = this.filter('bandpass', 420, 0.9), wg = this.gain(0.16);
    this.chain(this.loop(this.white), bp, wg, this.ch[2]);
    this.lfo(0.11, 260, bp.frequency); this.lfo(0.07, 0.09, wg.gain);
    // Winter: quiet low wind + faint whistle
    const lp = this.filter('lowpass', 360), ww = this.gain(0.5);
    this.chain(this.loop(this.brown), lp, ww, this.ch[3]);
    this.lfo(0.05, 160, lp.frequency); this.lfo(0.04, 0.2, ww.gain);
    const wh = this.filter('bandpass', 1500, 14), whg = this.gain(0.025);
    this.chain(this.loop(this.white), wh, whg, this.ch[3]);
    this.lfo(0.06, 300, wh.frequency); this.lfo(0.09, 0.02, whg.gain);
    return true;
  },

  chirp(t0) {
    const c = this.ctx, notes = 2 + ((Math.random() * 4) | 0), base = 2500 + Math.random() * 1900;
    const pan = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(this.ch[0]); }
    for (let k = 0; k < notes; k++) {
      const t = t0 + k * (0.09 + Math.random() * 0.07);
      const o = c.createOscillator(), g = this.gain(0);
      o.type = 'sine';
      o.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), t);
      o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.5), t + 0.045);
      o.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.09);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g); g.connect(pan || this.ch[0]);
      o.start(t); o.stop(t + 0.12);
    }
  },

  crackle(t) {
    const c = this.ctx, s = c.createBufferSource(), hp = this.filter('highpass', 1800 + Math.random() * 2000), g = this.gain(0);
    s.buffer = this.white;
    const dur = 0.004 + Math.random() * 0.025;
    g.gain.setValueAtTime(0.06 + Math.random() * 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    this.chain(s, hp, g, this.ch[2]);
    s.start(t, Math.random() * 3, dur + 0.01);
  },

  thunder(delay) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), lp = this.filter('lowpass', 150), g = this.gain(0);
    s.buffer = this.brown;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1.3, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.6);
    this.chain(s, lp, g, this.ch[1]);
    s.start(t, Math.random() * 2); s.stop(t + 3.8);
  },

  update(now) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime, w = state.weights;
    const inValley = state.stageVisible ? 1 : 0.35;
    this.ch.forEach((g, i) => g.gain.setTargetAtTime(w[i] * CONFIG.seasons[i].sound.gain * inValley, t, 0.4));
    if (w[0] > 0.08 && now > this.nextChirp) {
      this.nextChirp = now + 900 + Math.random() * 2600;
      this.chirp(t + 0.05);
    }
    if (w[2] > 0.08 && now > this.nextCrackle) {
      this.nextCrackle = now + 60 + Math.random() * 260;
      this.crackle(t + 0.02);
    }
  },

  // Sound is ON by default. Browsers only allow audio after a user gesture,
  // so the button shows "on" from the start and the audio itself begins on the
  // first tap / click / key press anywhere on the page.
  wanted: true,

  set(on) {
    this.wanted = on;
    $('.sound-btn').setAttribute('aria-pressed', String(on));
    if (!this.ctx && !this.init()) return;
    this.on = on;
    const t = this.ctx.currentTime;
    if (on) {
      this.ctx.resume();
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(0.9, t, 0.6);
    } else {
      this.master.gain.setTargetAtTime(0, t, 0.25);
      setTimeout(() => { if (!this.on) this.ctx.suspend(); }, 900);
    }
  },

  toggle() { this.set(!this.wanted); },

  autostart() {
    $('.sound-btn').setAttribute('aria-pressed', 'true');
    const events = ['pointerdown', 'touchend', 'keydown'];
    const unlock = e => {
      if (e.target.closest && e.target.closest('.sound-btn')) return; // button handles itself
      events.forEach(ev => window.removeEventListener(ev, unlock, true));
      if (this.wanted && !this.on) this.set(true);
    };
    events.forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }
};

/* ==========================================================================
   12. UI — nav, progress line, cursor, warm glow
   ========================================================================== */
const ui = {
  progress: $('.progress span'),
  cursor: $('.cursor'),
  glow: $('.warm-glow'),
  cx: -100, cy: -100
};

function updateUI() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  ui.progress.style.transform = `scaleY(${max > 0 ? (window.scrollY / max).toFixed(4) : 0})`;

  // custom cursor
  if (ENV.fine && !ENV.reduced) {
    const m = state.mouse;
    ui.cx = lerp(ui.cx, m.cx ?? -100, 0.2);
    ui.cy = lerp(ui.cy, m.cy ?? -100, 0.2);
    ui.cursor.style.transform = `translate3d(${ui.cx.toFixed(1)}px, ${ui.cy.toFixed(1)}px, 0)`;
    // warm lantern glow follows the cursor in winter
    const gw = state.weights[3] * (m.inside ? 1 : 0) * state.introFx;
    ui.glow.style.opacity = gw.toFixed(3);
    if (gw > 0.01) ui.glow.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
  }
}

function bindUI() {
  // pointer tracking (stage-relative coordinates for the canvas)
  window.addEventListener('pointermove', e => {
    const m = state.mouse;
    m.cx = e.clientX; m.cy = e.clientY;
    const r = stage.getBoundingClientRect();
    m.x = e.clientX - r.left; m.y = e.clientY - r.top;
    m.inside = m.y >= 0 && m.y <= r.height && e.pointerType === 'mouse';
    m.nx = (e.clientX / window.innerWidth) * 2 - 1;
    m.ny = (e.clientY / window.innerHeight) * 2 - 1;
    m.moved = 8;
    if (ENV.fine) ui.cursor.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { state.mouse.inside = false; ui.cursor.classList.remove('is-visible'); });

  if (ENV.fine && !ENV.reduced) {
    document.body.classList.add('has-cursor');
    document.addEventListener('pointerover', e => { if (e.target.closest('a, button')) ui.cursor.classList.add('is-hover'); });
    document.addEventListener('pointerout', e => { if (e.target.closest('a, button')) ui.cursor.classList.remove('is-hover'); });
  }

  // monsoon: click anywhere in the valley to drop a ripple
  stage.addEventListener('click', e => {
    if (e.target.closest('a, button') || state.weights[1] < 0.3 || ENV.reduced) return;
    const r = stage.getBoundingClientRect();
    FX.spawnRipple(e.clientX - r.left, e.clientY - r.top, true);
  });

  // navigation
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-scroll]');
    if (!a) return;
    e.preventDefault();
    const target = a.dataset.scroll;
    if (target === 'top') smoothScrollTo(0);
    else if (target.startsWith('season-')) scrollToSeason(+target.split('-')[1]);
    else smoothScrollTo($('#' + target).getBoundingClientRect().top + window.scrollY);
  });
  $('.sound-btn').addEventListener('click', () => Sound.toggle());
  Sound.autostart();
}

/* ==========================================================================
   13. MAIN LOOP + VISIBILITY
   ========================================================================== */
let rafId = 0, last = performance.now();

function loop(now) {
  rafId = requestAnimationFrame(loop);
  const dt = clamp((now - last) / 16.667, 0, 3);
  last = now;

  const s = clamp(state.s, 0, 3);
  for (let i = 0; i < 4; i++) state.weights[i] = clamp(1 - Math.abs(s - i), 0, 1);

  updateCopy();
  updateUI();
  if (state.stageVisible) {
    updateParallax();
    if (!ENV.reduced) { FX.update(now, dt); FX.lightning(now); }
  }
  Sound.update(now);
}

function bindVisibility() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId); rafId = 0;
      if (Sound.ctx && Sound.on) Sound.ctx.suspend();
    } else if (!rafId) {
      last = performance.now();
      rafId = requestAnimationFrame(loop);
      if (Sound.ctx && Sound.on) Sound.ctx.resume();
    }
  });
  new IntersectionObserver(([entry]) => {
    state.stageVisible = entry.isIntersecting;
    if (!entry.isIntersecting) FX.ctx && FX.ctx.clearRect(0, 0, FX.canvas.width, FX.canvas.height);
  }).observe(stage);

  let rt;
  let lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', () => {
    // Phones resize the viewport when the toolbar shows/hides. Rebuilding for
    // that would make the scene jump, so only react to real size changes.
    const w = window.innerWidth, h = window.innerHeight;
    if (ENV.touch && w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    clearTimeout(rt);
    rt = setTimeout(() => { updateViewBox(); FX.resize(); ScrollTrigger.refresh(); }, 180);
  });
}

/* ==========================================================================
   14. BOOT
   ========================================================================== */
function boot() {
  if (!window.gsap || !window.ScrollTrigger) {
    // GSAP failed to load: show a calm static spring valley
    document.body.classList.remove('is-loading');
    document.querySelector('.loader').style.display = 'none';
    return;
  }
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Phones: run scrolling on the JS thread so the pinned valley and the scrubbed
  // timeline stay in sync (no jitter), and the browser toolbar doesn't collapse
  // mid-scroll and resize the viewport.
  if (ENV.touch) {
    ScrollTrigger.normalizeScroll({
      allowNestedScroll: true,
      lockAxis: true,
      // damp flick momentum so a fast swipe glides instead of shooting off
      momentum: self => Math.min(0.5, Math.abs(self.velocityY) / 4000)
    });
    // remember which season a swipe starts from (see swipeSnap)
    window.addEventListener('touchstart', () => {
      if (masterST) swipeFrom = nearestSnap(masterST.progress);
    }, { passive: true, capture: true });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  buildSceneDetails();
  buildCopy();
  applySeasonInstant(0);
  updateViewBox();
  buildTimeline();
  if (!ENV.reduced) FX.init();
  bindUI();
  bindVisibility();
  runIntro();
  rafId = requestAnimationFrame(loop);
}

boot();
