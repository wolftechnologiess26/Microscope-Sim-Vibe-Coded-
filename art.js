/* Aperture — procedural microscopy artwork.
   Everything you see through the eyepiece is drawn from scratch. */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const WORLD = 8000;

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const lerp = (a, b, t) => a + (b - a) * t;

  function hash(x, y, seed = 0) {
    const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return value - Math.floor(value);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function pathCircle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
  }

  function pathEllipse(ctx, x, y, rx, ry, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  }

  /* ——— Pond water world ——————————————————————————————— */

  const POND = {
    organisms: [
      { type: 'paramecium', x: 4022, y: 4008, angle: -0.28, size: 1.2, phase: 0.2, drift: 26, speed: 0.085 },
      { type: 'paramecium', x: 3812, y: 3872, angle: 0.65, size: 0.9, phase: 2.1, drift: 17, speed: 0.07 },
      { type: 'paramecium', x: 4168, y: 4132, angle: 2.25, size: 0.82, phase: 3.7, drift: 15, speed: 0.06 },
      { type: 'euglena', x: 4146, y: 3890, angle: 2.42, size: 1.16, phase: 1.2, drift: 22, speed: 0.12 },
      { type: 'euglena', x: 3916, y: 4148, angle: -1.06, size: 0.98, phase: 4.4, drift: 16, speed: 0.1 },
      { type: 'euglena', x: 4300, y: 4206, angle: 0.18, size: 1.22, phase: 2.9, drift: 22, speed: 0.08 },
      { type: 'euglena', x: 3738, y: 4074, angle: 1.7, size: 0.84, phase: 5.2, drift: 14, speed: 0.11 },
      { type: 'euglena', x: 4020, y: 4172, angle: 1.05, size: 0.78, phase: 0.8, drift: 12, speed: 0.09 },
      { type: 'amoeba', x: 4264, y: 4304, angle: 0, size: 1.1, phase: 1.1, drift: 14, speed: 0.035 },
      { type: 'diatom', x: 3940, y: 3988, angle: 0.35, size: 1.15 },
      { type: 'diatom', x: 4188, y: 4070, angle: -0.7, size: 0.9 },
      { type: 'diatom', x: 3692, y: 4192, angle: 1.2, size: 1.2 },
      { type: 'diatom', x: 4318, y: 3980, angle: 2.1, size: 1.0 },
      { type: 'diatom', x: 3860, y: 4310, angle: -0.2, size: 0.95 },
      { type: 'diatom', x: 3988, y: 4248, angle: 0.8, size: 0.8 },
      { type: 'diatom', x: 4232, y: 3864, angle: -1.2, size: 0.85 }
    ],
    strands: [
      { x: 3760, y: 3964, angle: 0.1, length: 700, width: 17, phase: 0.2 },
      { x: 4208, y: 4098, angle: -0.38, length: 570, width: 13, phase: 1.8 },
      { x: 3880, y: 4212, angle: 0.68, length: 610, width: 14, phase: 3.1 },
      { x: 4142, y: 3806, angle: 1.16, length: 470, width: 10, phase: 4.0 },
      { x: 3660, y: 4300, angle: 0.38, length: 430, width: 11, phase: 5.1 },
      { x: 3986, y: 3862, angle: -0.16, length: 720, width: 19, phase: 2.4 },
      { x: 4096, y: 4184, angle: 0.48, length: 520, width: 15, phase: 0.9 },
      { x: 3818, y: 4088, angle: -0.62, length: 460, width: 12, phase: 3.8 }
    ],
    flocs: []
  };

  (function buildFlocs() {
    for (let gy = 100; gy < WORLD; gy += 180) {
      for (let gx = 100; gx < WORLD; gx += 180) {
        if (hash(gx, gy, 31) > 0.36) continue;
        POND.flocs.push({
          x: gx + (hash(gx, gy, 32) - 0.5) * 165,
          y: gy + (hash(gx, gy, 33) - 0.5) * 165,
          r: 9 + hash(gx, gy, 34) * 36,
          stretch: 0.55 + hash(gx, gy, 35) * 1.2,
          rotation: hash(gx, gy, 36) * TAU,
          tone: Math.floor(hash(gx, gy, 37) * 3)
        });
      }
    }
  })();

  const POND_TONES = [
    { fill: 'rgba(105, 106, 63, 0.23)', line: 'rgba(82, 84, 48, 0.15)' },
    { fill: 'rgba(78, 102, 57, 0.22)', line: 'rgba(64, 86, 46, 0.14)' },
    { fill: 'rgba(128, 104, 66, 0.21)', line: 'rgba(101, 79, 48, 0.13)' }
  ];

  /* ——— Blood world ————————————————————————————————————— */

  const BLOOD_WBCS = [
    { x: 4042, y: 3972, r: 1.0, type: 0 },
    { x: 3846, y: 4096, r: 0.95, type: 1 },
    { x: 4182, y: 4124, r: 1.08, type: 0 },
    { x: 3924, y: 3834, r: 1.0, type: 1 },
    { x: 4052, y: 4162, r: 0.9, type: 1 }
  ];

  /* ——— Leaf world ————————————————————————————————————— */

  const LEAF = {
    top: 3295,
    upperBottom: 3412,
    palisadeBottom: 3770,
    spongyBottom: 4508,
    bottom: 4622,
    vein: { x: 4372, y: 3968, r: 188 }
  };

  const VISUALS = {
    onion: {
      bg: '#f0e7f5',
      mapBg: 'radial-gradient(circle at 58% 42%, rgba(196, 143, 215, .42), transparent 33%), radial-gradient(circle at 33% 70%, rgba(130, 76, 148, .28), transparent 36%), #1a131d',
      draw: function (ctx, view, time) {
        window.MicroscopeArt.drawOnion(ctx, view, time);
      }
    },
    blood: {
      bg: '#f5e6e0',
      mapBg: 'radial-gradient(circle at 55% 45%, rgba(217, 126, 127, .48), transparent 42%), radial-gradient(circle at 72% 68%, rgba(151, 65, 94, .25), transparent 30%), #1d1113',
      draw: function (ctx, view, time) {
        window.MicroscopeArt.drawBlood(ctx, view, time);
      }
    },
    pond: {
      bg: '#e1e8d1',
      mapBg: 'radial-gradient(circle at 52% 46%, rgba(148, 177, 108, .42), transparent 42%), radial-gradient(circle at 34% 72%, rgba(105, 134, 77, .3), transparent 34%), #10170e',
      draw: function (ctx, view, time) {
        window.MicroscopeArt.drawPond(ctx, view, time);
      }
    },
    leaf: {
      bg: '#f1f1e5',
      mapBg: 'linear-gradient(180deg, #1a1b12 0 39%, rgba(139, 162, 91, .48) 39% 64%, rgba(96, 123, 67, .35) 64% 75%, #16170f 75% 100%)',
      draw: function (ctx, view, time) {
        window.MicroscopeArt.drawLeaf(ctx, view, time);
      }
    }
  };

  window.MicroscopeArt = {
    TAU,
    WORLD,
    clamp,
    lerp,
    hash,
    mulberry32,
    roundRect,
    pathCircle,
    pathEllipse,
    POND,
    POND_TONES,
    BLOOD_WBCS,
    LEAF,
    VISUALS
  };
})();
