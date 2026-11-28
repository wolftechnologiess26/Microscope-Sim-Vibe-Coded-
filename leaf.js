/* Leaf cross-section. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const { TAU, hash, roundRect, pathEllipse, pathCircle } = Art;
  const LEAF = Art.LEAF;

  function wallWidth(view, px = 1.1) {
    return Math.max(1.4, px / view.scale);
  }

  function drawChloroplast(ctx, x, y, rx, ry, rotation, view, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = `rgba(87, 128, 49, ${0.88 * alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(176, 203, 99, ${0.52 * alpha})`;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.18, -ry * 0.22, rx * 0.56, ry * 0.45, 0, 0, TAU);
    ctx.fill();

    if (view.scale > 1.7) {
      ctx.fillStyle = 'rgba(50, 91, 35, 0.34)';
      for (let i = 0; i < 4; i++) {
        const gx = -rx * 0.45 + (i % 2) * rx * 0.55;
        const gy = -ry * 0.25 + Math.floor(i / 2) * ry * 0.5;
        pathCircle(ctx, gx, gy, Math.max(0.3, rx * 0.12));
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawLeafBase(ctx, view) {
    const top = LEAF.top;
    const bottom = LEAF.bottom;

    ctx.beginPath();
    for (let x = view.left - 40; x <= view.right + 40; x += 70) {
      const y = top + Math.sin(x * 0.011 + 0.8) * 7 + Math.sin(x * 0.031) * 2.5;
      if (x === view.left - 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = view.right + 40; x >= view.left - 40; x -= 70) {
      const y = bottom + Math.sin(x * 0.009 + 2.4) * 8 + Math.sin(x * 0.025) * 2;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#d8e0c3';
    ctx.fill();

    ctx.strokeStyle = 'rgba(129, 145, 92, 0.36)';
    ctx.lineWidth = Math.max(1.2, 0.9 / view.scale);
    ctx.stroke();
  }

  function drawUpperEpidermis(ctx, view) {
    const y = LEAF.top + 2;
    const h = LEAF.upperBottom - y - 2;
    const cellW = 96;
    const x0 = Math.floor(view.left / cellW) * cellW - cellW;

    for (let x = x0; x < view.right + cellW; x += cellW) {
      const j = hash(x, 1, 2);
      const w = cellW - 3;
      const hh = h * (0.88 + j * 0.1);
      roundRect(ctx, x + 2, y + (h - hh) * 0.55, w, hh, 10);
      ctx.fillStyle = `hsla(${72 + j * 8}, 35%, ${87 + j * 3}%, 0.95)`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(126, 143, 88, 0.62)';
      ctx.lineWidth = wallWidth(view, 1.0);
      ctx.stroke();

      if (view.scale > 0.9) {
        pathEllipse(ctx, x + 2 + w * 0.55, y + h * 0.56, 9, 5.5, -0.1);
        ctx.fillStyle = 'rgba(150, 135, 158, 0.34)';
        ctx.fill();
      }
    }

    ctx.beginPath();
    for (let x = view.left - 20; x <= view.right + 20; x += 40) {
      const yy = LEAF.top + Math.sin(x * 0.011 + 0.8) * 7 + Math.sin(x * 0.031) * 2.5;
      if (x === view.left - 20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = 'rgba(92, 112, 60, 0.86)';
    ctx.lineWidth = Math.max(2.4, 2.0 / view.scale);
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(239, 245, 210, 0.42)';
    ctx.lineWidth = Math.max(0.6, 0.5 / view.scale);
    ctx.stroke();
  }

  function drawPalisade(ctx, view) {
    const top = LEAF.upperBottom - 3;
    const bottom = LEAF.palisadeBottom;
    const cellW = 80;
    const gap = 6;
    const x0 = Math.floor(view.left / cellW) * cellW - cellW;
    const h = bottom - top;
    const count = view.scale < 0.22 ? 3 : view.scale < 0.7 ? 6 : view.scale < 1.8 ? 11 : 15;

    for (let x = x0; x < view.right + cellW; x += cellW) {
      const j = hash(x, 2, 3);
      const j2 = hash(x, 3, 4);
      const w = cellW - gap - j * 5;
      const cx = x + 3 + (cellW - w) * 0.5;
      const cy = top + 3;
      const ch = h - 6;
      roundRect(ctx, cx, cy, w, ch, 15 + j2 * 8);
      ctx.fillStyle = `hsla(${70 + j * 9}, 35%, ${85 + j * 4}%, 0.96)`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(118, 139, 79, 0.7)';
      ctx.lineWidth = wallWidth(view, 1.15);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 240, 0.11)';
      pathEllipse(ctx, cx + w * 0.5, cy + ch * 0.55, w * 0.24, ch * 0.3, 0);
      ctx.fill();

      for (let i = 0; i < count; i++) {
        const px = cx + 9 + hash(x, i, 5) * (w - 18);
        const py = cy + 15 + hash(x, i, 6) * (ch - 30);
        const rx = 5.5 + hash(x, i, 7) * 2.8;
        const ry = rx * (0.38 + hash(x, i, 8) * 0.12);
        drawChloroplast(ctx, px, py, rx, ry, hash(x, i, 9) * TAU, view, 0.9);
      }

      if (view.scale > 1.2) {
        ctx.fillStyle = 'rgba(154, 129, 160, 0.42)';
        pathEllipse(ctx, cx + w * 0.52, cy + ch * 0.78, 9, 6, -0.2);
        ctx.fill();
        ctx.fillStyle = 'rgba(99, 71, 105, 0.38)';
        pathCircle(ctx, cx + w * 0.52, cy + ch * 0.78, 2.2);
        ctx.fill();
      }
    }
  }

  function drawSpongy(ctx, view) {
    const top = LEAF.palisadeBottom - 2;
    const bottom = LEAF.spongyBottom;
    const stepX = 106;
    const stepY = 91;
    const x0 = Math.floor(view.left / stepX) * stepX - stepX;
    const y0 = Math.floor(view.top / stepY) * stepY - stepY;
    const count = view.scale < 0.22 ? 2 : view.scale < 0.7 ? 4 : view.scale < 1.8 ? 7 : 9;

    for (let gy = y0; gy < view.bottom + stepY; gy += stepY) {
      if (gy < top - stepY || gy > bottom + stepY) continue;
      for (let gx = x0; gx < view.right + stepX; gx += stepX) {
        const h = hash(gx, gy, 11);
        if (h < 0.15) continue;
        const w = 66 + hash(gx, gy, 12) * 50;
        const hh = 48 + hash(gx, gy, 13) * 43;
        const x = gx + stepX * 0.5 + (hash(gx, gy, 14) - 0.5) * 34;
        const y = gy + stepY * 0.5 + (hash(gx, gy, 15) - 0.5) * 28;
        if (y + hh * 0.6 < top || y - hh * 0.6 > bottom) continue;
        if (x + w * 0.7 < view.left || x - w * 0.7 > view.right) continue;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((hash(gx, gy, 16) - 0.5) * 0.65);
        roundRect(ctx, -w / 2, -hh / 2, w, hh, 18 + h * 8);
        ctx.fillStyle = `hsla(${68 + h * 10}, 32%, ${84 + h * 5}%, 0.94)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(122, 142, 84, 0.58)';
        ctx.lineWidth = wallWidth(view, 0.95);
        ctx.stroke();

        for (let i = 0; i < count; i++) {
          const px = -w * 0.32 + hash(gx, i, 17) * w * 0.64;
          const py = -hh * 0.3 + hash(gx, i, 18) * hh * 0.6;
          drawChloroplast(ctx, px, py, 5.2 + hash(gx, i, 19) * 2.3, 2.3, hash(gx, i, 20) * TAU, view, 0.84);
        }
        ctx.restore();
      }
    }
  }

  function drawLowerEpidermis(ctx, view) {
    const y = LEAF.spongyBottom - 2;
    const h = LEAF.bottom - y - 3;
    const cellW = 91;
    const x0 = Math.floor(view.left / cellW) * cellW - cellW;

    for (let x = x0; x < view.right + cellW; x += cellW) {
      const j = hash(x, 4, 21);
      const w = cellW - 4;
      const hh = h * (0.84 + j * 0.12);
      roundRect(ctx, x + 2, y + (h - hh) * 0.55, w, hh, 9);
      ctx.fillStyle = `hsla(${72 + j * 7}, 31%, ${85 + j * 4}%, 0.95)`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(121, 140, 86, 0.6)';
      ctx.lineWidth = wallWidth(view, 0.95);
      ctx.stroke();
    }

    const stomataStart = Math.floor(view.left / 380) * 380 + 190;
    for (let x = stomataStart; x < view.right + 200; x += 380) {
      drawStoma(ctx, x, y + h * 0.5, view);
    }

    ctx.beginPath();
    for (let x = view.left - 20; x <= view.right + 20; x += 40) {
      const yy = LEAF.bottom + Math.sin(x * 0.009 + 2.4) * 8 + Math.sin(x * 0.025) * 2;
      if (x === view.left - 20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = 'rgba(111, 128, 80, 0.72)';
    ctx.lineWidth = Math.max(2.1, 1.7 / view.scale);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawStoma(ctx, x, y, view) {
    ctx.save();
    ctx.translate(x, y);

    pathEllipse(ctx, -17, 0, 16, 32, -0.12);
    ctx.fillStyle = 'rgba(221, 233, 196, 0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(112, 135, 77, 0.72)';
    ctx.lineWidth = wallWidth(view, 0.9);
    ctx.stroke();

    pathEllipse(ctx, 17, 0, 16, 32, 0.12);
    ctx.fillStyle = 'rgba(215, 229, 188, 0.95)';
    ctx.fill();
    ctx.stroke();

    pathEllipse(ctx, 0, 0, 6.5, 22, 0);
    ctx.fillStyle = 'rgba(67, 81, 53, 0.66)';
    ctx.fill();

    if (view.scale > 0.8) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        drawChloroplast(ctx, -17 + Math.cos(a) * 7, Math.sin(a) * 16, 3.6, 1.9, a, view, 0.7);
        drawChloroplast(ctx, 17 + Math.cos(a) * 7, Math.sin(a) * 16, 3.6, 1.9, -a, view, 0.7);
      }
    }

    ctx.restore();
  }

  function drawVein(ctx, view) {
    const { x, y, r } = LEAF.vein;

    if (x + r < view.left || x - r > view.right || y + r < view.top || y - r > view.bottom) return;

    ctx.save();
    pathCircle(ctx, x, y, r);
    ctx.fillStyle = 'rgba(226, 233, 204, 0.96)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 155, 101, 0.65)';
    ctx.lineWidth = Math.max(2.4, 2 / view.scale);
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const bx = x + Math.cos(a) * (r - 12);
      const by = y + Math.sin(a) * (r - 12);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI / 2);
      roundRect(ctx, -15, -11, 30, 22, 7);
      ctx.fillStyle = 'rgba(218, 228, 190, 0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(129, 146, 92, 0.55)';
      ctx.lineWidth = Math.max(0.7, 0.7 / view.scale);
      ctx.stroke();
      ctx.restore();
    }

    pathCircle(ctx, x, y, r * 0.72);
    ctx.fillStyle = 'rgba(212, 223, 183, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 156, 100, 0.36)';
    ctx.lineWidth = Math.max(1, 0.8 / view.scale);
    ctx.stroke();

    const xylem = [
      [-0.26, -0.2, 0.14], [0.02, -0.27, 0.16], [0.28, -0.15, 0.12],
      [-0.32, 0.08, 0.11], [-0.04, 0.02, 0.15], [0.23, 0.1, 0.13],
      [-0.13, 0.24, 0.09], [0.1, 0.29, 0.1]
    ];
    for (const [dx, dy, rr] of xylem) {
      const cx = x + dx * r;
      const cy = y + dy * r;
      pathCircle(ctx, cx, cy, rr * r);
      ctx.fillStyle = 'rgba(198, 142, 113, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(151, 91, 70, 0.72)';
      ctx.lineWidth = Math.max(0.8, 0.8 / view.scale);
      ctx.stroke();
      pathCircle(ctx, cx, cy, rr * r * 0.52);
      ctx.fillStyle = 'rgba(172, 101, 79, 0.58)';
      ctx.fill();
    }

    const phloem = [
      [-0.26, 0.48, 0.07], [-0.06, 0.52, 0.08], [0.16, 0.48, 0.07],
      [0.32, 0.35, 0.06], [-0.38, 0.32, 0.06], [0.03, 0.36, 0.065]
    ];
    for (const [dx, dy, rr] of phloem) {
      pathCircle(ctx, x + dx * r, y + dy * r, rr * r);
      ctx.fillStyle = 'rgba(160, 187, 110, 0.8)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(115, 143, 76, 0.6)';
      ctx.lineWidth = Math.max(0.6, 0.6 / view.scale);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawLeaf(ctx, view) {
    ctx.fillStyle = '#f1f1e5';
    ctx.fillRect(view.left, view.top, view.width, view.height);

    const wash = ctx.createRadialGradient(
      (view.left + view.right) / 2,
      (view.top + view.bottom) / 2,
      20,
      (view.left + view.right) / 2,
      (view.top + view.bottom) / 2,
      view.width * 0.7
    );
    wash.addColorStop(0, 'rgba(231, 234, 210, 0.24)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(view.left, view.top, view.width, view.height);

    drawLeafBase(ctx, view);
    drawSpongy(ctx, view);
    drawPalisade(ctx, view);
    drawUpperEpidermis(ctx, view);
    drawLowerEpidermis(ctx, view);
    drawVein(ctx, view);
  }

  Art.drawLeaf = drawLeaf;
})();
