/* Tiny specimen previews for the slide tray. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const { TAU, hash, roundRect, pathEllipse, pathCircle } = Art;

  function finish(ctx, size) {
    const shade = ctx.createRadialGradient(size * 0.5, size * 0.46, size * 0.2, size * 0.5, size * 0.5, size * 0.72);
    shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(0.72, 'rgba(0, 0, 0, 0.08)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, size, size);

    const shine = ctx.createLinearGradient(0, 0, size, size);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    shine.addColorStop(0.32, 'rgba(255, 255, 255, 0.02)');
    shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, size, size);
  }

  function thumbOnion(ctx, size) {
    ctx.fillStyle = '#efe4f4';
    ctx.fillRect(0, 0, size, size);
    const cw = 38;
    const ch = 24;

    for (let row = -1; row < 6; row++) {
      for (let col = -1; col < 5; col++) {
        const h = hash(col, row, 1);
        const x = col * cw + (row % 2 ? cw * 0.5 : 0) + 2;
        const y = row * ch + 2;
        roundRect(ctx, x, y, cw - 4, ch - 4, 4);
        ctx.fillStyle = `hsla(${292 + h * 9}, 33%, ${94 + h * 2}%, 0.96)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(118, 71, 134, 0.72)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = '#9d3b7b';
        pathEllipse(ctx, x + cw * (0.35 + h * 0.3), y + ch * 0.5, 4.5, 3.2, -0.2);
        ctx.fill();
        ctx.fillStyle = 'rgba(72, 24, 64, 0.7)';
        pathCircle(ctx, x + cw * (0.35 + h * 0.3) + 1.2, y + ch * 0.48, 0.9);
        ctx.fill();
      }
    }
  }

  function thumbBlood(ctx, size) {
    ctx.fillStyle = '#f5e5df';
    ctx.fillRect(0, 0, size, size);
    const step = 13.5;
    const colors = [
      ['#e6a09c', '#ce6f78'],
      ['#e9aaa2', '#d47b80'],
      ['#e2a29d', '#c96872']
    ];

    for (let y = 0; y < size + step; y += step) {
      for (let x = 0; x < size + step; x += step) {
        const h = hash(x, y, 4);
        if (h < 0.05) continue;
        const px = x + (hash(x, y, 5) - 0.5) * 5;
        const py = y + (hash(x, y, 6) - 0.5) * 5;
        const c = colors[Math.floor(hash(x, y, 7) * colors.length)];
        const r = 4.2 + hash(x, y, 8) * 1.3;
        ctx.fillStyle = c[1];
        pathCircle(ctx, px + 0.5, py + 0.6, r);
        ctx.fill();
        ctx.fillStyle = c[0];
        pathCircle(ctx, px, py, r * 0.86);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 235, 225, 0.5)';
        pathCircle(ctx, px - 0.4, py - 0.4, r * 0.28);
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(197, 174, 202, 0.92)';
    pathEllipse(ctx, 81, 45, 7.5, 6.5, 0.3);
    ctx.fill();
    ctx.fillStyle = '#783b73';
    pathEllipse(ctx, 80, 45, 4.2, 3.4, -0.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 245, 250, 0.3)';
    pathCircle(ctx, 78.5, 43.5, 1.1);
    ctx.fill();
  }

  function thumbPond(ctx, size) {
    ctx.fillStyle = '#e4ead7';
    ctx.fillRect(0, 0, size, size);
    const wash = ctx.createRadialGradient(48, 44, 4, 60, 60, 78);
    wash.addColorStop(0, 'rgba(201, 217, 161, 0.38)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(97, 111, 66, 0.2)';
    for (let i = 0; i < 45; i++) {
      const x = hash(i, 1, 10) * size;
      const y = hash(i, 2, 11) * size;
      const r = 0.5 + hash(i, 3, 12) * 1.8;
      pathCircle(ctx, x, y, r);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(93, 121, 61, 0.18)';
    pathEllipse(ctx, 25, 88, 28, 14, 0.4);
    ctx.fill();
    pathEllipse(ctx, 98, 22, 22, 12, -0.3);
    ctx.fill();

    ctx.strokeStyle = 'rgba(112, 145, 72, 0.8)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 30);
    ctx.bezierCurveTo(25, 18, 48, 42, 76, 28);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(181, 202, 118, 0.7)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(128, 155, 83, 0.64)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(44, 112);
    ctx.bezierCurveTo(62, 94, 87, 108, 118, 84);
    ctx.stroke();

    ctx.save();
    ctx.translate(62, 62);
    ctx.rotate(-0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 8, 0, 0, TAU);
    ctx.fillStyle = 'rgba(193, 210, 159, 0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(101, 122, 76, 0.8)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(112, 132, 82, 0.55)';
    pathEllipse(ctx, 1, 1, 4.5, 2.8, -0.2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(93, 115, 68, 0.55)';
    ctx.lineWidth = 0.55;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 17.5, Math.sin(a) * 7.8);
      ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 9);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(91, 34);
    ctx.rotate(0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3, 0, 0, TAU);
    ctx.fillStyle = 'rgba(140, 180, 87, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 118, 55, 0.6)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(99, 122, 70, 0.55)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(15, -4, 21, 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(204, 81, 44, 0.9)';
    pathCircle(ctx, 5.5, -1, 1.2);
    ctx.fill();
    ctx.restore();
  }

  function thumbLeaf(ctx, size) {
    ctx.fillStyle = '#f1f1e4';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#d8e0c3';
    ctx.beginPath();
    ctx.moveTo(0, 33);
    ctx.bezierCurveTo(30, 30, 55, 36, 84, 31);
    ctx.bezierCurveTo(102, 29, 112, 33, 120, 32);
    ctx.lineTo(120, 93);
    ctx.bezierCurveTo(88, 95, 60, 90, 35, 94);
    ctx.bezierCurveTo(20, 96, 8, 92, 0, 94);
    ctx.closePath();
    ctx.fill();

    const cellW = 17;
    for (let x = 0; x < size + cellW; x += cellW) {
      roundRect(ctx, x + 1, 33, cellW - 2, 10, 3);
      ctx.fillStyle = 'rgba(236, 241, 218, 0.96)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(129, 146, 92, 0.65)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    for (let x = 0; x < size + 14; x += 14) {
      roundRect(ctx, x + 1, 44, 12, 23, 4);
      ctx.fillStyle = `hsla(${74 + hash(x, 1, 2) * 8}, 35%, 86%, 0.96)`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(124, 144, 86, 0.6)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(86, 128, 49, 0.88)';
        pathEllipse(ctx, x + 3 + hash(x, i, 3) * 7, 48 + hash(x, i, 4) * 15, 1.8, 0.9, hash(x, i, 5) * TAU);
        ctx.fill();
      }
    }

    for (let y = 68; y < 91; y += 11) {
      for (let x = -4; x < size + 10; x += 14) {
        if (hash(x, y, 6) < 0.2) continue;
        const w = 8 + hash(x, y, 7) * 5;
        const h = 6 + hash(x, y, 8) * 4;
        ctx.save();
        ctx.translate(x + (hash(x, y, 9) - 0.5) * 6, y + (hash(x, y, 10) - 0.5) * 5);
        ctx.rotate((hash(x, y, 11) - 0.5) * 0.8);
        pathEllipse(ctx, 0, 0, w, h, 0);
        ctx.fillStyle = `hsla(${70 + hash(x, y, 12) * 10}, 31%, 85%, 0.94)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(126, 145, 88, 0.52)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.fillStyle = 'rgba(87, 128, 49, 0.8)';
        pathCircle(ctx, 1.5, 0.5, 1.1);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let x = 0; x < size + cellW; x += cellW) {
      roundRect(ctx, x + 1, 92, cellW - 2, 9, 3);
      ctx.fillStyle = 'rgba(233, 239, 211, 0.95)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(129, 146, 92, 0.58)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(202, 217, 173, 0.95)';
    pathCircle(ctx, 99, 65, 13);
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 156, 100, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(196, 139, 111, 0.85)';
    pathCircle(ctx, 96, 62, 3.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(158, 187, 105, 0.9)';
    pathCircle(ctx, 101, 69, 2.6);
    ctx.fill();
  }

  function drawThumbnail(canvas, id) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    if (id === 'onion') thumbOnion(ctx, size);
    else if (id === 'blood') thumbBlood(ctx, size);
    else if (id === 'pond') thumbPond(ctx, size);
    else thumbLeaf(ctx, size);
    finish(ctx, size);
  }

  Art.drawThumbnail = drawThumbnail;
})();
