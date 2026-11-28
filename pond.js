/* Living pond water. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const { TAU, clamp, hash, pathCircle, pathEllipse } = Art;

  function pondOrganismStates(time) {
    return Art.POND.organisms.map((o) => {
      if (o.type === 'diatom') {
        return { ...o, x: o.x, y: o.y, angle: o.angle, size: o.size };
      }
      const t = time * o.speed + o.phase;
      const driftX = Math.cos(o.angle + Math.sin(t * 0.63) * 0.35) * o.drift * Math.sin(t);
      const driftY = Math.sin(o.angle + Math.sin(t * 0.41) * 0.3) * o.drift * Math.sin(t * 0.78 + 1.1);
      return {
        ...o,
        x: o.x + driftX,
        y: o.y + driftY,
        angle: o.angle + Math.sin(t * 0.48) * 0.22
      };
    });
  }

  function drawFloc(ctx, floc, view) {
    const screenRadius = floc.r * view.scale;
    if (screenRadius < 0.45) return;
    const tone = Art.POND_TONES[floc.tone];
    ctx.save();
    ctx.translate(floc.x, floc.y);
    ctx.rotate(floc.rotation);
    ctx.beginPath();
    const points = 9;
    for (let i = 0; i < points; i++) {
      const a = (i / points) * TAU;
      const rr = floc.r * (0.62 + hash(i, floc.tone, 51) * 0.48);
      const px = Math.cos(a) * rr * floc.stretch;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = tone.fill;
    ctx.fill();
    ctx.strokeStyle = tone.line;
    ctx.lineWidth = Math.max(0.35, 0.45 / view.scale);
    ctx.stroke();

    if (screenRadius > 8) {
      ctx.fillStyle = 'rgba(79, 92, 55, 0.12)';
      for (let i = 0; i < 5; i++) {
        const a = hash(i, floc.tone, 52) * TAU;
        const rr = hash(i, floc.tone, 53) * floc.r * 0.55;
        pathCircle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.4, floc.r * 0.08));
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawDetritus(ctx, view) {
    const spacing = Math.max(3.8, view.width / 66);
    const i0 = Math.floor(view.left / spacing) - 1;
    const i1 = Math.ceil(view.right / spacing) + 1;
    const j0 = Math.floor(view.top / spacing) - 1;
    const j1 = Math.ceil(view.bottom / spacing) + 1;
    const colors = [
      'rgba(91, 105, 58, 0.34)',
      'rgba(122, 99, 57, 0.3)',
      'rgba(67, 89, 50, 0.28)',
      'rgba(145, 124, 76, 0.25)'
    ];

    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const h = hash(i, j, 3);
        if (h > 0.68) continue;
        const x = (i + hash(i, j, 4)) * spacing;
        const y = (j + hash(i, j, 5)) * spacing;
        const r = 0.55 + hash(i, j, 6) * 3.1;
        if (r * view.scale < 0.32) continue;
        ctx.fillStyle = colors[Math.floor(hash(i, j, 7) * colors.length)];

        if (hash(i, j, 8) > 0.85 && view.scale > 0.65) {
          const a = hash(i, j, 9) * TAU;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.8, r * 0.64, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        } else {
          pathCircle(ctx, x, y, r);
          ctx.fill();
        }

        if (h > 0.61 && view.scale > 1.4) {
          ctx.fillStyle = 'rgba(83, 106, 57, 0.25)';
          pathCircle(ctx, x + spacing * 0.26, y + spacing * 0.17, r * 0.38);
          ctx.fill();
        }
      }
    }
  }

  function drawStrand(ctx, strand, time, view) {
    const half = strand.length / 2;
    const amp = strand.width * 1.05;
    const points = [];
    for (let s = -half; s <= half; s += 10) {
      points.push({
        x: s,
        y: Math.sin(s * 0.012 + strand.phase + time * 0.08) * amp
      });
    }

    ctx.save();
    ctx.translate(strand.x, strand.y);
    ctx.rotate(strand.angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const body = new Path2D();
    points.forEach((p, i) => {
      if (i === 0) body.moveTo(p.x, p.y);
      else body.lineTo(p.x, p.y);
    });

    ctx.strokeStyle = 'rgba(190, 207, 145, 0.13)';
    ctx.lineWidth = strand.width * 2.05;
    ctx.stroke(body);

    ctx.strokeStyle = 'rgba(91, 117, 61, 0.9)';
    ctx.lineWidth = strand.width;
    ctx.stroke(body);

    ctx.strokeStyle = 'rgba(151, 174, 97, 0.95)';
    ctx.lineWidth = strand.width * 0.74;
    ctx.stroke(body);

    ctx.strokeStyle = 'rgba(231, 239, 189, 0.38)';
    ctx.lineWidth = Math.max(0.5, strand.width * 0.13);
    ctx.stroke(body);

    for (let s = -half + 42; s < half; s += 78) {
      const y = Math.sin(s * 0.012 + strand.phase + time * 0.08) * amp;
      ctx.strokeStyle = 'rgba(80, 103, 57, 0.45)';
      ctx.lineWidth = Math.max(0.5, strand.width * 0.16);
      ctx.beginPath();
      ctx.moveTo(s, y - strand.width * 0.47);
      ctx.lineTo(s, y + strand.width * 0.47);
      ctx.stroke();
    }

    ctx.beginPath();
    for (let s = -half; s <= half; s += 8) {
      const y = Math.sin(s * 0.012 + strand.phase + time * 0.08) * amp + Math.sin(s * 0.085 + strand.phase) * strand.width * 0.24;
      if (s === -half) ctx.moveTo(s, y);
      else ctx.lineTo(s, y);
    }
    ctx.strokeStyle = 'rgba(73, 111, 53, 0.56)';
    ctx.lineWidth = Math.max(0.5, strand.width * 0.15);
    ctx.stroke();

    if (view.scale > 1.1) {
      ctx.fillStyle = 'rgba(228, 238, 177, 0.24)';
      for (let s = -half + 20; s < half; s += 34) {
        const y = Math.sin(s * 0.012 + strand.phase + time * 0.08) * amp;
        pathCircle(ctx, s, y, strand.width * 0.12);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawParamecium(ctx, org, time, view) {
    const L = 154 * org.size;
    const W = 58 * org.size;
    const phase = org.phase || 0;

    ctx.save();
    ctx.translate(org.x, org.y);
    ctx.rotate(org.angle);

    if (L * view.scale > 34) {
      const cilia = 70;
      ctx.strokeStyle = 'rgba(77, 99, 60, 0.72)';
      ctx.lineWidth = Math.max(0.36, 0.55 / view.scale);
      ctx.lineCap = 'round';
      for (let i = 0; i < cilia; i++) {
        const theta = (i / cilia) * TAU;
        const bx = Math.cos(theta) * L * 0.475;
        const by = Math.sin(theta) * W * 0.46;
        const wave = Math.sin(time * 4.2 + i * 0.63 + phase) * 2.8;
        const nx = Math.cos(theta);
        const ny = Math.sin(theta);
        const len = 5.2 + Math.sin(time * 2.1 + i * 0.31) * 1.7;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(
          bx + nx * len * 0.52 - ny * wave,
          by + ny * len * 0.52 + nx * wave,
          bx + nx * len,
          by + ny * len
        );
        ctx.stroke();
      }
    }

    ctx.beginPath();
    ctx.moveTo(L * 0.51, 0);
    ctx.bezierCurveTo(L * 0.47, -W * 0.26, L * 0.25, -W * 0.5, 0, -W * 0.5);
    ctx.bezierCurveTo(-L * 0.27, -W * 0.5, -L * 0.46, -W * 0.31, -L * 0.52, -W * 0.08);
    ctx.bezierCurveTo(-L * 0.56, 0.01, -L * 0.53, W * 0.1, -L * 0.46, W * 0.28);
    ctx.bezierCurveTo(-L * 0.3, W * 0.48, -L * 0.02, W * 0.51, L * 0.18, W * 0.46);
    ctx.bezierCurveTo(L * 0.4, W * 0.4, L * 0.5, W * 0.19, L * 0.51, 0);
    ctx.closePath();

    const bodyGradient = ctx.createLinearGradient(0, -W * 0.5, 0, W * 0.5);
    bodyGradient.addColorStop(0, 'rgba(220, 232, 187, 0.97)');
    bodyGradient.addColorStop(0.44, 'rgba(181, 202, 142, 0.95)');
    bodyGradient.addColorStop(1, 'rgba(142, 169, 108, 0.95)');
    ctx.fillStyle = bodyGradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(77, 99, 60, 0.9)';
    ctx.lineWidth = Math.max(0.8, 1.2 / view.scale);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 248, 223, 0.4)';
    ctx.lineWidth = Math.max(0.5, 0.7 / view.scale);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(L * 0.18, W * 0.03);
    ctx.bezierCurveTo(L * 0.08, W * 0.19, -L * 0.08, W * 0.27, -L * 0.2, W * 0.26);
    ctx.bezierCurveTo(-L * 0.08, W * 0.16, L * 0.03, W * 0.06, L * 0.18, W * 0.03);
    ctx.closePath();
    ctx.fillStyle = 'rgba(100, 122, 78, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(87, 108, 68, 0.36)';
    ctx.lineWidth = Math.max(0.5, 0.6 / view.scale);
    ctx.stroke();

    const nucleusX = -L * 0.03;
    const nucleusY = W * 0.02;
    const ng = ctx.createRadialGradient(nucleusX - L * 0.04, nucleusY - W * 0.04, 1, nucleusX, nucleusY, L * 0.15);
    ng.addColorStop(0, '#91a275');
    ng.addColorStop(0.62, '#73865d');
    ng.addColorStop(1, '#5e704c');
    ctx.fillStyle = ng;
    pathEllipse(ctx, nucleusX, nucleusY, L * 0.135, W * 0.19, -0.22);
    ctx.fill();
    ctx.fillStyle = 'rgba(205, 217, 176, 0.55)';
    pathEllipse(ctx, nucleusX + L * 0.03, nucleusY - W * 0.07, L * 0.07, W * 0.1, -0.3);
    ctx.fill();

    const vacuoles = [
      [-L * 0.29, -W * 0.13],
      [L * 0.25, W * 0.11]
    ];
    for (const [vx, vy] of vacuoles) {
      const vg = ctx.createRadialGradient(vx - 1, vy - 1, 0.5, vx, vy, W * 0.14);
      vg.addColorStop(0, 'rgba(248, 250, 232, 0.7)');
      vg.addColorStop(0.7, 'rgba(218, 232, 193, 0.26)');
      vg.addColorStop(1, 'rgba(125, 150, 100, 0.2)');
      ctx.fillStyle = vg;
      pathCircle(ctx, vx, vy, W * 0.14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(103, 127, 82, 0.4)';
      ctx.lineWidth = Math.max(0.4, 0.5 / view.scale);
      ctx.stroke();

      if (view.scale > 1.15) {
        ctx.strokeStyle = 'rgba(92, 118, 72, 0.3)';
        ctx.lineWidth = Math.max(0.3, 0.35 / view.scale);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          ctx.beginPath();
          ctx.moveTo(vx + Math.cos(a) * W * 0.15, vy + Math.sin(a) * W * 0.15);
          ctx.lineTo(vx + Math.cos(a) * W * 0.27, vy + Math.sin(a) * W * 0.27);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < 6; i++) {
      const fx = -L * 0.32 + hash(i, org.phase, 21) * L * 0.55;
      const fy = -W * 0.22 + hash(i, org.phase, 22) * W * 0.44;
      const fr = W * (0.055 + hash(i, org.phase, 23) * 0.07);
      const fg = ctx.createRadialGradient(fx - 1, fy - 1, 0.4, fx, fy, fr);
      fg.addColorStop(0, 'rgba(158, 163, 103, 0.52)');
      fg.addColorStop(1, 'rgba(105, 120, 75, 0.25)');
      ctx.fillStyle = fg;
      pathCircle(ctx, fx, fy, fr);
      ctx.fill();
      ctx.strokeStyle = 'rgba(95, 113, 71, 0.28)';
      ctx.lineWidth = Math.max(0.3, 0.35 / view.scale);
      ctx.stroke();
    }

    if (view.scale > 0.75) {
      ctx.fillStyle = 'rgba(96, 113, 72, 0.22)';
      for (let i = 0; i < 24; i++) {
        const a = hash(i, 1, 24) * TAU;
        const rr = Math.sqrt(hash(i, 2, 25)) * 0.7;
        pathCircle(ctx, Math.cos(a) * L * rr * 0.38, Math.sin(a) * W * rr * 0.38, Math.max(0.25, W * 0.014));
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawEuglena(ctx, org, time, view) {
    const L = 92 * org.size;
    const W = 21 * org.size;
    const phase = org.phase || 0;

    ctx.save();
    ctx.translate(org.x, org.y);
    ctx.rotate(org.angle);

    ctx.strokeStyle = 'rgba(99, 119, 69, 0.48)';
    ctx.lineWidth = Math.max(0.35, 0.55 / view.scale);
    ctx.beginPath();
    ctx.moveTo(L * 0.47, 0);
    const flagWave = Math.sin(time * 3.4 + phase) * 6;
    ctx.bezierCurveTo(L * 0.72, -7 + flagWave, L * 0.9, 12 - flagWave, L * 1.12, -2 + flagWave * 0.4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(L * 0.48, 0);
    ctx.bezierCurveTo(L * 0.3, -W * 0.48, -L * 0.26, -W * 0.5, -L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.26, W * 0.5, L * 0.3, W * 0.48, L * 0.48, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -W * 0.5, 0, W * 0.5);
    g.addColorStop(0, 'rgba(174, 203, 113, 0.94)');
    g.addColorStop(0.45, 'rgba(130, 173, 82, 0.94)');
    g.addColorStop(1, 'rgba(96, 140, 65, 0.94)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(76, 111, 55, 0.62)';
    ctx.lineWidth = Math.max(0.6, 0.8 / view.scale);
    ctx.stroke();

    if (view.scale > 0.65) {
      for (let i = 0; i < 9; i++) {
        const cx = -L * 0.27 + i * L * 0.075;
        const cy = (hash(i, phase, 31) - 0.5) * W * 0.52;
        ctx.fillStyle = 'rgba(82, 127, 55, 0.65)';
        pathEllipse(ctx, cx, cy, L * 0.042, W * 0.15, (hash(i, phase, 32) - 0.5) * 0.7);
        ctx.fill();
        ctx.fillStyle = 'rgba(190, 219, 132, 0.5)';
        pathEllipse(ctx, cx - L * 0.009, cy - W * 0.025, L * 0.014, W * 0.05, 0);
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(227, 237, 197, 0.55)';
    pathEllipse(ctx, -L * 0.02, 0, L * 0.1, W * 0.18, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(91, 125, 69, 0.5)';
    pathCircle(ctx, -L * 0.02, 0, Math.max(0.5, L * 0.018));
    ctx.fill();

    ctx.fillStyle = 'rgba(209, 82, 42, 0.9)';
    pathCircle(ctx, L * 0.33, -W * 0.2, Math.max(0.8, W * 0.09));
    ctx.fill();

    if (view.scale > 1.2) {
      ctx.strokeStyle = 'rgba(242, 246, 207, 0.2)';
      ctx.lineWidth = Math.max(0.3, 0.35 / view.scale);
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-L * 0.44, i * W * 0.09);
        ctx.quadraticCurveTo(0, i * W * 0.13 + Math.sin(time + i) * 0.8, L * 0.4, i * W * 0.09);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawAmoeba(ctx, org, time, view) {
    const R = 118 * org.size;
    const phase = org.phase || 0;

    ctx.save();
    ctx.translate(org.x, org.y);
    ctx.rotate(org.angle * 0.3);

    ctx.beginPath();
    const points = 56;
    for (let i = 0; i < points; i++) {
      const a = (i / points) * TAU;
      const wobble =
        1 +
        Math.sin(a * 3 + time * 0.16 + phase) * 0.13 +
        Math.sin(a * 5 - time * 0.12 + phase * 1.7) * 0.075 +
        Math.sin(a * 8 + time * 0.09) * 0.035;
      const rr = R * wobble;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr * 0.84;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    const g = ctx.createRadialGradient(-R * 0.25, -R * 0.25, 2, 0, 0, R);
    g.addColorStop(0, 'rgba(221, 226, 204, 0.78)');
    g.addColorStop(0.58, 'rgba(188, 202, 171, 0.72)');
    g.addColorStop(1, 'rgba(145, 166, 132, 0.72)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(104, 127, 91, 0.45)';
    ctx.lineWidth = Math.max(0.7, 0.9 / view.scale);
    ctx.stroke();

    ctx.fillStyle = 'rgba(102, 123, 92, 0.52)';
    pathEllipse(ctx, R * 0.06, -R * 0.06, R * 0.15, R * 0.11, 0.4);
    ctx.fill();
    ctx.fillStyle = 'rgba(232, 239, 215, 0.4)';
    pathCircle(ctx, R * 0.02, -R * 0.08, Math.max(0.6, R * 0.04));
    ctx.fill();

    for (let i = 0; i < 7; i++) {
      const a = hash(i, phase, 41) * TAU;
      const rr = Math.sqrt(hash(i, phase, 42)) * R * 0.62;
      const vr = R * (0.05 + hash(i, phase, 43) * 0.09);
      ctx.fillStyle = i % 2 ? 'rgba(228, 235, 210, 0.45)' : 'rgba(154, 173, 138, 0.35)';
      pathCircle(ctx, Math.cos(a) * rr, Math.sin(a) * rr * 0.82, vr);
      ctx.fill();
      ctx.strokeStyle = 'rgba(103, 124, 91, 0.24)';
      ctx.lineWidth = Math.max(0.3, 0.35 / view.scale);
      ctx.stroke();
    }

    if (view.scale > 0.8) {
      ctx.fillStyle = 'rgba(91, 112, 81, 0.18)';
      for (let i = 0; i < 34; i++) {
        const a = hash(i, phase, 51) * TAU;
        const rr = Math.sqrt(hash(i, phase, 52)) * R * 0.7;
        pathCircle(ctx, Math.cos(a) * rr, Math.sin(a) * rr * 0.84, Math.max(0.3, R * 0.012));
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawDiatom(ctx, org, view) {
    const L = 55 * org.size;
    const W = 17 * org.size;

    ctx.save();
    ctx.translate(org.x, org.y);
    ctx.rotate(org.angle);

    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.22, -W * 0.5, -L * 0.22, -W * 0.5, -L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.22, W * 0.5, L * 0.22, W * 0.5, L * 0.5, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -W * 0.5, 0, W * 0.5);
    g.addColorStop(0, 'rgba(226, 203, 139, 0.9)');
    g.addColorStop(0.55, 'rgba(190, 157, 88, 0.9)');
    g.addColorStop(1, 'rgba(157, 123, 64, 0.9)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(132, 100, 50, 0.55)';
    ctx.lineWidth = Math.max(0.45, 0.6 / view.scale);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(116, 84, 40, 0.36)';
    ctx.lineWidth = Math.max(0.3, 0.35 / view.scale);
    ctx.beginPath();
    ctx.moveTo(-L * 0.42, 0);
    ctx.lineTo(L * 0.42, 0);
    ctx.stroke();

    if (view.scale > 0.8) {
      for (let i = -3; i <= 3; i++) {
        const x = i * L * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, -W * 0.32);
        ctx.quadraticCurveTo(x + W * 0.12, 0, x, W * 0.32);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawPond(ctx, view, time) {
    const cx = (view.left + view.right) / 2;
    const cy = (view.top + view.bottom) / 2;

    ctx.fillStyle = '#e1e8d1';
    ctx.fillRect(view.left, view.top, view.width, view.height);

    const wash = ctx.createRadialGradient(cx - view.width * 0.14, cy - view.height * 0.1, 10, cx, cy, view.width * 0.7);
    wash.addColorStop(0, 'rgba(198, 213, 160, 0.42)');
    wash.addColorStop(0.52, 'rgba(184, 202, 148, 0.16)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(view.left, view.top, view.width, view.height);

    for (const floc of Art.POND.flocs) {
      if (floc.x < view.left - 80 || floc.x > view.right + 80 || floc.y < view.top - 80 || floc.y > view.bottom + 80) continue;
      drawFloc(ctx, floc, view);
    }

    drawDetritus(ctx, view);

    for (const strand of Art.POND.strands) {
      if (strand.x < view.left - 500 || strand.x > view.right + 500 || strand.y < view.top - 500 || strand.y > view.bottom + 500) continue;
      drawStrand(ctx, strand, time, view);
    }

    const organisms = pondOrganismStates(time);

    for (const org of organisms) {
      if (org.type === 'diatom') {
        if (org.x > view.left - 60 && org.x < view.right + 60 && org.y > view.top - 60 && org.y < view.bottom + 60) {
          drawDiatom(ctx, org, view);
        }
      }
    }

    for (const org of organisms) {
      if (org.type === 'euglena') {
        if (org.x > view.left - 180 && org.x < view.right + 180 && org.y > view.top - 180 && org.y < view.bottom + 180) {
          drawEuglena(ctx, org, time, view);
        }
      }
    }

    for (const org of organisms) {
      if (org.type === 'amoeba') {
        if (org.x > view.left - 240 && org.x < view.right + 240 && org.y > view.top - 240 && org.y < view.bottom + 240) {
          drawAmoeba(ctx, org, time, view);
        }
      }
    }

    for (const org of organisms) {
      if (org.type === 'paramecium') {
        if (org.x > view.left - 200 && org.x < view.right + 200 && org.y > view.top - 200 && org.y < view.bottom + 200) {
          drawParamecium(ctx, org, time, view);
        }
      }
    }
  }

  Art.pondOrganismStates = pondOrganismStates;
  Art.drawPond = drawPond;
})();
