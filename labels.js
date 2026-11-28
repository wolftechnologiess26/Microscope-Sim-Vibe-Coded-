/* Structure labels drawn over the live field. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const { clamp, TAU } = Art;

  let occupied = [];
  let avoidZones = [];

  function labelFont(ctx) {
    ctx.font = '600 9px "Segoe UI", system-ui, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.08em';
  }

  function overlaps(a, b, pad = 4) {
    return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
  }

  function findBoxY(boxX, boxW, preferredY, width, height, boxH) {
    const offsets = [0, -24, 24, -48, 48, -72, 72, -96, 96, -120, 120, -144, 144];
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) / 2 - 3;

    for (const offset of offsets) {
      const y = clamp(preferredY + offset, 12, height - boxH - 12);
      const dy = Math.abs(y + boxH / 2 - cy);
      if (dy > r) continue;
      const chord = Math.sqrt(Math.max(0, r * r - dy * dy));
      if (boxW > chord * 2 - 8) continue;
      const x = clamp(boxX, cx - chord + 4, cx + chord - boxW - 4);
      const box = { x, y, w: boxW, h: boxH };
      if (avoidZones.some((zone) => overlaps(box, zone, 3))) continue;
      if (!occupied.some((other) => overlaps(box, other))) return box;
    }
    return null;
  }

  function drawTag(ctx, text, ax, ay, tx, ty, width, height, align = 'left') {
    labelFont(ctx);
    const label = text.toUpperCase();
    const paddingX = 6;
    const boxH = 18;
    const textW = ctx.measureText(label).width;
    const boxW = textW + paddingX * 2;
    let boxX = align === 'right' ? tx - boxW : tx;

    boxX = clamp(boxX, 12, width - boxW - 12);
    const placed = findBoxY(boxX, boxW, ty, width, height, boxH);
    if (!placed) return;
    boxX = placed.x;
    const boxY = placed.y;

    occupied.push({ x: boxX, y: boxY, w: boxW, h: boxH });

    const edgeX = align === 'right' ? boxX + boxW : boxX;
    const edgeY = boxY + boxH / 2;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    const elbowX = align === 'right' ? Math.min(ax - 18, edgeX) : Math.max(ax + 18, edgeX);
    ctx.lineTo(elbowX, edgeY);
    ctx.lineTo(edgeX, edgeY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(201, 239, 145, 0.9)';
    ctx.beginPath();
    ctx.arc(ax, ay, 2.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(6, 10, 7, 0.9)';
    ctx.lineWidth = 1;
    ctx.stroke();

    Art.roundRect(ctx, boxX, boxY, textW + paddingX * 2, boxH, 4);
    ctx.fillStyle = 'rgba(7, 12, 9, 0.74)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(246, 250, 240, 0.92)';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, boxX + paddingX, boxY + boxH / 2 + 0.5);
    ctx.restore();
  }

  function drawLayerTag(ctx, text, y, width, height) {
    if (y < 12 || y > height - 12) return;
    labelFont(ctx);
    const label = text.toUpperCase();
    const paddingX = 6;
    const boxH = 18;
    const textW = ctx.measureText(label).width;
    const boxW = textW + paddingX * 2;
    const boxX = 36;
    const placed = findBoxY(boxX, boxW, y - boxH / 2, width, height, boxH);
    if (!placed) return;
    const bx = placed.x;
    const by = placed.y;
    occupied.push({ x: bx, y: by, w: boxW, h: boxH });

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(bx - 2, by + boxH / 2);
    ctx.stroke();

    Art.roundRect(ctx, bx, by, boxW, boxH, 4);
    ctx.fillStyle = 'rgba(7, 12, 9, 0.74)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(246, 250, 240, 0.92)';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + paddingX, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  function worldToScreen(wx, wy, view) {
    return {
      x: view.cx + (wx - view.stageX) * view.scale,
      y: view.cy + (wy - view.stageY) * view.scale
    };
  }

  function insideField(x, y, width, height, margin = 14) {
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) / 2 - margin;
    return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
  }

  function drawOnionLabels(ctx, view, width, height) {
    const cw = Art.ONION_CW;
    const ch = Art.ONION_CH;
    const baseCol = Math.floor(view.stageX / cw);
    const baseRow = Math.floor(view.stageY / ch);
    let best = null;
    let bestDistance = Infinity;

    for (let r = baseRow - 2; r <= baseRow + 2; r++) {
      for (let c = baseCol - 2; c <= baseCol + 2; c++) {
        const cell = Art.onionCell(r, c);
        const d = (cell.nx - view.stageX) ** 2 + (cell.ny - view.stageY) ** 2;
        if (d < bestDistance) {
          bestDistance = d;
          best = cell;
        }
      }
    }

    if (!best) return;
    const nucleus = worldToScreen(best.nx, best.ny, view);
    if (insideField(nucleus.x, nucleus.y, width, height, 30)) {
      drawTag(ctx, 'Nucleus', nucleus.x, nucleus.y, nucleus.x + 84, nucleus.y - 54, width, height);
    }

    const wall = worldToScreen(best.x + best.w, best.y + best.h * 0.5, view);
    if (insideField(wall.x, wall.y, width, height, 24)) {
      drawTag(ctx, 'Cell wall', wall.x, wall.y, wall.x + 56, wall.y + 46, width, height);
    }
  }

  function drawBloodLabels(ctx, view, width, height) {
    const red = worldToScreen(view.stageX + 18, view.stageY + 12, view);
    if (insideField(red.x, red.y, width, height, 30)) {
      drawTag(ctx, 'Red blood cells', red.x, red.y, red.x + 70, red.y + 66, width, height);
    }

    let nearest = null;
    let best = Infinity;
    for (const wbc of Art.BLOOD_WBCS) {
      const d = (wbc.x - view.stageX) ** 2 + (wbc.y - view.stageY) ** 2;
      if (d < best) {
        best = d;
        nearest = wbc;
      }
    }
    if (!nearest) return;
    const point = worldToScreen(nearest.x, nearest.y, view);
    if (insideField(point.x, point.y, width, height, 26)) {
      drawTag(ctx, 'Leukocyte', point.x, point.y, point.x + 66, point.y - 56, width, height);
    }
  }

  function drawPondLabels(ctx, view, width, height) {
    const organisms = Art.pondOrganismStates(view.time);
    const paramecium = organisms.find((o) => o.type === 'paramecium');
    const euglena = organisms.find((o) => o.type === 'euglena');

    if (paramecium) {
      const p = worldToScreen(paramecium.x, paramecium.y, view);
      if (insideField(p.x, p.y, width, height, 24)) {
        drawTag(ctx, 'Paramecium', p.x, p.y, p.x + 104, p.y - 78, width, height);
      }
    }

    if (euglena) {
      const e = worldToScreen(euglena.x, euglena.y, view);
      if (insideField(e.x, e.y, width, height, 24)) {
        drawTag(ctx, 'Euglena', e.x, e.y, e.x - 88, e.y + 104, width, height, 'right');
      }
    }
  }

  function drawLeafLabels(ctx, view, width, height) {
    const layers = [
      ['Upper epidermis', Art.LEAF.top + 55],
      ['Palisade mesophyll', Art.LEAF.upperBottom + 170],
      ['Spongy mesophyll', Art.LEAF.palisadeBottom + 350],
      ['Lower epidermis', Art.LEAF.spongyBottom + 55]
    ];
    for (const [text, wy] of layers) {
      const y = view.cy + (wy - view.stageY) * view.scale;
      if (y > 18 && y < height - 18) drawLayerTag(ctx, text, y, width, height);
    }
  }

  function draw(ctx, specimen, view, width, height) {
    occupied = [];
    avoidZones = [
      { x: width * 0.1, y: height * 0.06, w: width * 0.44, h: height * 0.12 },
      { x: width * 0.58, y: height * 0.06, w: width * 0.36, h: height * 0.12 },
      { x: width * 0.1, y: height * 0.71, w: width * 0.52, h: height * 0.11 },
      { x: width * 0.1, y: height * 0.83, w: width * 0.44, h: height * 0.15 }
    ];
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) / 2 - 1, 0, TAU);
    ctx.clip();

    if (specimen === 'onion') drawOnionLabels(ctx, view, width, height);
    else if (specimen === 'blood') drawBloodLabels(ctx, view, width, height);
    else if (specimen === 'pond') drawPondLabels(ctx, view, width, height);
    else drawLeafLabels(ctx, view, width, height);

    ctx.restore();
  }

  window.MicroscopeLabels = { draw };
})();
