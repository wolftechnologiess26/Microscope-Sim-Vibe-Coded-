/* Onion epidermis and human blood smear. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const { TAU, clamp, hash, roundRect, pathEllipse, pathCircle } = Art;

  /* ——— Onion epidermis ——————————————————————————————— */

  const ONION_CW = 238;
  const ONION_CH = 96;

  function onionCell(row, col) {
    const h1 = hash(col, row, 1);
    const h2 = hash(col, row, 2);
    const h3 = hash(col, row, 3);
    const h4 = hash(col, row, 4);
    const h5 = hash(col, row, 5);
    const h6 = hash(col, row, 6);
    const h7 = hash(col, row, 7);

    const w = ONION_CW * (0.9 + h3 * 0.16);
    const h = ONION_CH * (0.88 + h4 * 0.14);
    const x = col * ONION_CW + (row % 2 ? ONION_CW * 0.5 : 0) + (h1 - 0.5) * 7;
    const y = row * ONION_CH + (h2 - 0.5) * 5;
    const side = h5 > 0.5 ? 1 : -1;
    const nx = x + w * (0.5 + side * (0.17 + h6 * 0.12));
    const ny = y + h * (0.48 + (h7 - 0.5) * 0.22);

    return {
      x,
      y,
      w,
      h,
      radius: Math.min(w, h) * (0.08 + h1 * 0.05),
      nx,
      ny,
      nrx: w * (0.062 + h2 * 0.022),
      nry: h * (0.095 + h3 * 0.035),
      side,
      seed: h1
    };
  }

  function drawOnion(ctx, view) {
    const scale = view.scale;
    const lwOuter = Math.max(2.1, 1.35 / scale);
    const lwInner = Math.max(0.9, 0.48 / scale);

    ctx.fillStyle = '#efe5f4';
    ctx.fillRect(view.left, view.top, view.width, view.height);

    const rowMin = Math.floor(view.top / ONION_CH) - 1;
    const rowMax = Math.ceil(view.bottom / ONION_CH) + 1;
    const colMin = Math.floor(view.left / ONION_CW) - 2;
    const colMax = Math.ceil(view.right / ONION_CW) + 2;

    for (let row = rowMin; row <= rowMax; row++) {
      for (let col = colMin; col <= colMax; col++) {
        const cell = onionCell(row, col);
        const { x, y, w, h } = cell;

        if (x > view.right + 20 || x + w < view.left - 20 || y > view.bottom + 20 || y + h < view.top - 20) {
          continue;
        }

        const tone = hash(col, row, 8);
        roundRect(ctx, x, y, w, h, cell.radius);
        ctx.fillStyle = `hsla(${292 + tone * 10}, 31%, ${93.4 + tone * 2.6}%, 0.94)`;
        ctx.fill();

        if (scale > 0.8) {
          const g = ctx.createLinearGradient(x, y, x, y + h);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
          g.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
          g.addColorStop(1, 'rgba(152, 109, 170, 0.08)');
          ctx.fillStyle = g;
          ctx.fill();
        }

        pathEllipse(ctx, x + w * 0.5, y + h * 0.5, w * 0.37, h * 0.31, -0.04);
        ctx.fillStyle = 'rgba(230, 212, 240, 0.28)';
        ctx.fill();

        if (scale > 0.7) {
          const grainCount = scale > 1.6 ? 9 : 4;
          ctx.fillStyle = 'rgba(117, 75, 132, 0.16)';
          for (let i = 0; i < grainCount; i++) {
            const gx = x + w * (0.16 + hash(col, row, 20 + i) * 0.68);
            const gy = y + h * (0.18 + hash(col, row, 40 + i) * 0.64);
            pathCircle(ctx, gx, gy, 0.7 + hash(col, row, 60 + i) * 1.5);
            ctx.fill();
          }
        }

        if (scale > 0.22) {
          const ng = ctx.createRadialGradient(
            cell.nx - cell.nrx * 0.28,
            cell.ny - cell.nry * 0.25,
            0,
            cell.nx,
            cell.ny,
            cell.nrx * 1.2
          );
          ng.addColorStop(0, '#c5689f');
          ng.addColorStop(0.52, '#a13f7d');
          ng.addColorStop(1, '#792862');
          ctx.fillStyle = ng;
        } else {
          ctx.fillStyle = '#a13f7d';
        }

        pathEllipse(ctx, cell.nx, cell.ny, cell.nrx, cell.nry, -0.18);
        ctx.fill();
        ctx.strokeStyle = 'rgba(103, 34, 82, 0.45)';
        ctx.lineWidth = Math.max(0.35, 0.3 / scale);
        ctx.stroke();

        if (scale > 0.55) {
          ctx.fillStyle = 'rgba(91, 28, 71, 0.9)';
          pathCircle(ctx, cell.nx + cell.nrx * 0.22, cell.ny - cell.nry * 0.16, Math.max(0.6, cell.nrx * 0.2));
          ctx.fill();
        }

        if (scale > 1.4) {
          ctx.fillStyle = 'rgba(76, 22, 62, 0.45)';
          for (let i = 0; i < 7; i++) {
            const angle = hash(col, row, 80 + i) * TAU;
            const radius = hash(col, row, 90 + i) * 0.72;
            pathCircle(
              ctx,
              cell.nx + Math.cos(angle) * cell.nrx * radius,
              cell.ny + Math.sin(angle) * cell.nry * radius,
              0.45 + hash(col, row, 100 + i) * 0.65
            );
            ctx.fill();
          }
        }

        roundRect(ctx, x, y, w, h, cell.radius);
        ctx.strokeStyle = 'rgba(208, 181, 222, 0.98)';
        ctx.lineWidth = lwOuter;
        ctx.lineJoin = 'round';
        ctx.stroke();

        roundRect(ctx, x, y, w, h, cell.radius);
        ctx.strokeStyle = 'rgba(107, 63, 126, 0.72)';
        ctx.lineWidth = lwInner;
        ctx.stroke();
      }
    }

    /* A few faint strands of cytoplasm crossing the preparation. */
    if (scale > 0.6) {
      ctx.strokeStyle = 'rgba(142, 102, 158, 0.09)';
      ctx.lineWidth = Math.max(0.6, 0.5 / scale);
      for (let i = 0; i < 8; i++) {
        const sx = view.left + hash(i, 4, 11) * view.width;
        const sy = view.top + hash(i, 5, 12) * view.height;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx + 40, sy - 16, sx + 90, sy + 20, sx + 130, sy - 4);
        ctx.stroke();
      }
    }
  }

  /* ——— Blood smear ————————————————————————————————————— */

  let rbcSprites = null;
  let bloodPattern = null;

  function makeRbcSprite(variant) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const c = canvas.getContext('2d');
    const cx = 32;
    const cy = 32;
    const rx = 27;
    const ry = 21;

    const palettes = [
      ['#f0c1b7', '#e49b97', '#d4777d', '#b95460'],
      ['#edb6ae', '#df8f8e', '#cc6b76', '#ad4a59'],
      ['#f2c8bd', '#e7a29c', '#d87f83', '#bd5c64']
    ];
    const p = palettes[variant % palettes.length];

    c.save();
    c.translate(2.2, 2.8);
    c.fillStyle = 'rgba(126, 52, 57, 0.17)';
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.fill();
    c.restore();

    const grad = c.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, rx);
    grad.addColorStop(0, p[0]);
    grad.addColorStop(0.5, p[1]);
    grad.addColorStop(0.86, p[2]);
    grad.addColorStop(1, p[3]);

    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.fill();

    const dimple = c.createRadialGradient(cx - 1, cy - 1, 1, cx, cy, rx * 0.72);
    dimple.addColorStop(0, 'rgba(255, 245, 238, 0.5)');
    dimple.addColorStop(0.4, 'rgba(255, 232, 224, 0.22)');
    dimple.addColorStop(0.74, 'rgba(255, 224, 216, 0.05)');
    dimple.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = dimple;
    c.beginPath();
    c.ellipse(cx, cy, rx * 0.84, ry * 0.82, 0, 0, TAU);
    c.fill();

    c.strokeStyle = 'rgba(126, 39, 51, 0.26)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.stroke();

    c.strokeStyle = 'rgba(255, 241, 231, 0.3)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(cx - 1, cy - 1, rx * 0.86, ry * 0.83, 0, Math.PI * 0.76, Math.PI * 1.4);
    c.stroke();

    return canvas;
  }

  function getRbcSprites() {
    if (!rbcSprites) {
      rbcSprites = [makeRbcSprite(0), makeRbcSprite(1), makeRbcSprite(2)];
    }
    return rbcSprites;
  }

  function drawRbcSprite(ctx, sprite, x, y, size, rotation) {
    if (!rotation) {
      ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function getBloodPattern(ctx) {
    if (bloodPattern) return bloodPattern;

    const sprites = getRbcSprites();
    const size = 1024;
    const tile = document.createElement('canvas');
    tile.width = size;
    tile.height = size;
    const t = tile.getContext('2d');
    const step = 8.7;
    const margin = 12;

    for (let y = 4; y < size; y += step) {
      for (let x = 4; x < size; x += step) {
        const h1 = hash(x, y, 41);
        const h2 = hash(x, y, 42);
        if (h1 < 0.035) continue;
        const px = x + (h1 - 0.5) * 2.5;
        const py = y + (h2 - 0.5) * 2.5;
        const sprite = sprites[Math.floor(hash(x, y, 43) * sprites.length)];
        const cellSize = 8.5 * (0.94 + hash(x, y, 44) * 0.12);

        drawRbcSprite(t, sprite, px, py, cellSize);

        if (px < margin) drawRbcSprite(t, sprite, px + size, py, cellSize);
        if (px > size - margin) drawRbcSprite(t, sprite, px - size, py, cellSize);
        if (py < margin) drawRbcSprite(t, sprite, px, py + size, cellSize);
        if (py > size - margin) drawRbcSprite(t, sprite, px, py - size, cellSize);
        if (px < margin && py < margin) drawRbcSprite(t, sprite, px + size, py + size, cellSize);
        if (px < margin && py > size - margin) drawRbcSprite(t, sprite, px + size, py - size, cellSize);
        if (px > size - margin && py < margin) drawRbcSprite(t, sprite, px - size, py + size, cellSize);
        if (px > size - margin && py > size - margin) drawRbcSprite(t, sprite, px - size, py - size, cellSize);
      }
    }

    bloodPattern = ctx.createPattern(tile, 'repeat');
    return bloodPattern;
  }

  function drawWbc(ctx, x, y, radius, type, view) {
    const r = 8.2 * radius;
    const screenR = r * view.scale;
    const angle = hash(x, y, 73) * TAU;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * 0.08);

    pathEllipse(ctx, 0, 0, r, r * 0.86, 0);
    ctx.fillStyle = 'rgba(213, 190, 213, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 98, 143, 0.38)';
    ctx.lineWidth = Math.max(0.4, 0.5 / view.scale);
    ctx.stroke();

    if (screenR < 5) {
      ctx.fillStyle = '#7f3f78';
      pathCircle(ctx, 0, 0, Math.max(2.2, r * 0.45));
      ctx.fill();
      ctx.restore();
      return;
    }

    if (type === 1) {
      const g = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 1, 0, 0, r * 0.68);
      g.addColorStop(0, '#8c4b88');
      g.addColorStop(0.68, '#6b3069');
      g.addColorStop(1, '#4e1f51');
      ctx.fillStyle = g;
      pathEllipse(ctx, 0, 0, r * 0.58, r * 0.56, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(221, 171, 211, 0.26)';
      pathCircle(ctx, -r * 0.16, -r * 0.15, r * 0.15);
      ctx.fill();
    } else {
      const lobes = [
        [-r * 0.25, -r * 0.13, r * 0.34, r * 0.27, -0.25],
        [r * 0.19, -r * 0.2, r * 0.3, r * 0.25, 0.35],
        [r * 0.08, r * 0.19, r * 0.32, r * 0.26, -0.12],
        [-r * 0.34, r * 0.17, r * 0.23, r * 0.2, 0.2]
      ];
      for (const [lx, ly, lrx, lry, rot] of lobes) {
        const g = ctx.createRadialGradient(lx - lrx * 0.2, ly - lry * 0.2, 1, lx, ly, lrx);
        g.addColorStop(0, '#8c4b88');
        g.addColorStop(0.72, '#672d66');
        g.addColorStop(1, '#4d1e50');
        ctx.fillStyle = g;
        pathEllipse(ctx, lx, ly, lrx, lry, rot);
        ctx.fill();
      }
    }

    if (view.scale > 1.2) {
      ctx.fillStyle = 'rgba(109, 55, 107, 0.3)';
      for (let i = 0; i < 10; i++) {
        const a = hash(x, y, 110 + i) * TAU;
        const rr = r * (0.28 + hash(x, y, 120 + i) * 0.6);
        pathCircle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.25, r * 0.04));
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawPlatelet(ctx, x, y, view) {
    if (view.scale < 0.6) return;
    const a = hash(x, y, 131) * TAU;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    pathEllipse(ctx, 0, 0, 1.45, 0.82, 0);
    ctx.fillStyle = 'rgba(126, 73, 124, 0.64)';
    ctx.fill();
    ctx.restore();
  }

  function drawBlood(ctx, view) {
    const scale = view.scale;

    ctx.fillStyle = '#f5e6e0';
    ctx.fillRect(view.left, view.top, view.width, view.height);

    const wash = ctx.createRadialGradient(
      view.cx + view.width * 0.12,
      view.cy - view.height * 0.1,
      10,
      view.cx,
      view.cy,
      view.width * 0.72
    );
    wash.addColorStop(0, 'rgba(229, 160, 150, 0.08)');
    wash.addColorStop(0.58, 'rgba(216, 135, 133, 0.03)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(view.left, view.top, view.width, view.height);

    if (view.mag < 40) {
      const pattern = getBloodPattern(ctx);
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(view.left, view.top, view.width, view.height);
      }

      for (const wbc of Art.BLOOD_WBCS) {
        if (wbc.x > view.left - 20 && wbc.x < view.right + 20 && wbc.y > view.top - 20 && wbc.y < view.bottom + 20) {
          drawWbc(ctx, wbc.x, wbc.y, wbc.r, wbc.type, view);
        }
      }
      return;
    }

    const sprites = getRbcSprites();
    const step = 8.75;
    const colMin = Math.floor(view.left / step) - 1;
    const colMax = Math.ceil(view.right / step) + 1;
    const rowMin = Math.floor(view.top / step) - 1;
    const rowMax = Math.ceil(view.bottom / step) + 1;
    const detailed = scale > 1.8;

    for (let row = rowMin; row <= rowMax; row++) {
      for (let col = colMin; col <= colMax; col++) {
        const h1 = hash(col, row, 61);
        if (h1 < 0.045) continue;
        const x = col * step + (hash(col, row, 62) - 0.5) * 3.6;
        const y = row * step + (hash(col, row, 63) - 0.5) * 3.6;
        if (x < view.left - 8 || x > view.right + 8 || y < view.top - 8 || y > view.bottom + 8) continue;
        const sprite = sprites[Math.floor(hash(col, row, 64) * sprites.length)];
        const size = 8.5 * (0.93 + hash(col, row, 75) * 0.14);
        drawRbcSprite(ctx, sprite, x, y, size, detailed ? (hash(col, row, 65) - 0.5) * 0.9 : 0);
      }
    }

    const wbcStep = 285;
    const wc0 = Math.floor(view.left / wbcStep) - 1;
    const wc1 = Math.ceil(view.right / wbcStep) + 1;
    const wr0 = Math.floor(view.top / wbcStep) - 1;
    const wr1 = Math.ceil(view.bottom / wbcStep) + 1;
    for (let r = wr0; r <= wr1; r++) {
      for (let c = wc0; c <= wc1; c++) {
        if (hash(c, r, 66) > 0.15) continue;
        const x = (c + 0.2 + hash(c, r, 67) * 0.62) * wbcStep;
        const y = (r + 0.2 + hash(c, r, 68) * 0.62) * wbcStep;
        drawWbc(ctx, x, y, 0.82 + hash(c, r, 69) * 0.38, hash(c, r, 70) > 0.52 ? 0 : 1, view);
      }
    }

    for (const wbc of Art.BLOOD_WBCS) {
      if (wbc.x > view.left - 20 && wbc.x < view.right + 20 && wbc.y > view.top - 20 && wbc.y < view.bottom + 20) {
        drawWbc(ctx, wbc.x, wbc.y, wbc.r, wbc.type, view);
      }
    }

    if (scale > 0.8) {
      const pStep = 55;
      const pc0 = Math.floor(view.left / pStep) - 1;
      const pc1 = Math.ceil(view.right / pStep) + 1;
      const pr0 = Math.floor(view.top / pStep) - 1;
      const pr1 = Math.ceil(view.bottom / pStep) + 1;
      for (let r = pr0; r <= pr1; r++) {
        for (let c = pc0; c <= pc1; c++) {
          if (hash(c, r, 71) > 0.24) continue;
          drawPlatelet(ctx, (c + hash(c, r, 72)) * pStep, (r + hash(c, r, 73)) * pStep, view);
        }
      }
    }
  }

  Art.ONION_CW = ONION_CW;
  Art.ONION_CH = ONION_CH;
  Art.onionCell = onionCell;
  Art.drawOnion = drawOnion;
  Art.drawBlood = drawBlood;
})();
