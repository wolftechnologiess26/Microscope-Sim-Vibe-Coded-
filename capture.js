/* Compose a downloadable micrograph. */
(function () {
  'use strict';

  function niceNumber(raw) {
    const exp = Math.floor(Math.log10(raw));
    const fraction = raw / Math.pow(10, exp);
    const nice = fraction < 1.5 ? 1 : fraction < 3.5 ? 2 : fraction < 7.5 ? 5 : 10;
    return nice * Math.pow(10, exp);
  }

  function formatLength(value) {
    if (value >= 1000) {
      const mm = value / 1000;
      return `${Number.isInteger(mm) ? mm : mm.toFixed(1)} mm`;
    }
    return `${Math.round(value)} µm`;
  }

  function rounded(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function save(options) {
    const out = document.createElement('canvas');
    out.width = 1200;
    out.height = 1300;
    const ctx = out.getContext('2d');
    const cx = 600;
    const cy = 558;
    const r = 500;

    ctx.fillStyle = '#080c0b';
    ctx.fillRect(0, 0, out.width, out.height);

    const backdrop = ctx.createRadialGradient(cx, cy, 100, cx, cy, 720);
    backdrop.addColorStop(0, 'rgba(40, 55, 39, 0.28)');
    backdrop.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#030504';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    try {
      ctx.filter = options.filter || 'none';
    } catch (error) {
      ctx.filter = 'none';
    }
    ctx.drawImage(options.source, cx - r, cy - r, r * 2, r * 2);
    ctx.filter = 'none';

    const vignette = ctx.createRadialGradient(cx, cy, r * 0.46, cx, cy, r);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(0.7, 'rgba(2, 5, 3, 0.13)');
    vignette.addColorStop(0.9, 'rgba(1, 3, 2, 0.48)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
    ctx.fillStyle = vignette;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const sheen = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 4, cx - r * 0.3, cy - r * 0.35, r * 0.8);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    sheen.addColorStop(0.4, 'rgba(255, 255, 255, 0.01)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const target = 150;
    const pxPerUm = (r * 2) / options.fov;
    const raw = target / pxPerUm;
    const bar = niceNumber(raw);
    const barWidth = bar * pxPerUm;
    const bx = cx - r * 0.62;
    const by = cy + r * 0.62;

    ctx.fillStyle = 'rgba(7, 12, 9, 0.62)';
    rounded(ctx, bx - 12, by - 42, Math.max(barWidth + 24, 150), 62, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + barWidth, by);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by - 6);
    ctx.lineTo(bx, by + 6);
    ctx.moveTo(bx + barWidth, by - 6);
    ctx.lineTo(bx + barWidth, by + 6);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.font = '500 16px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(formatLength(bar), bx + barWidth / 2, by - 18);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.font = '500 13px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('APERTURE / OCULAR CAPTURE', cx - r + 54, cy - r + 54);

    ctx.restore();

    ctx.strokeStyle = 'rgba(201, 169, 107, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(60, 1080);
    ctx.lineTo(1140, 1080);
    ctx.stroke();

    ctx.fillStyle = '#c9a96b';
    ctx.font = '500 12px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('APERTURE · OPTICAL BIOLOGY LAB', 60, 1120);

    ctx.fillStyle = '#edf3e9';
    ctx.font = '400 42px "Palatino Linotype", Palatino, Georgia, serif';
    ctx.fillText(options.specimenName, 60, 1164);

    ctx.fillStyle = '#94a297';
    ctx.font = 'italic 18px "Palatino Linotype", Palatino, Georgia, serif';
    ctx.fillText(options.latin, 62, 1192);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#cdd7cc';
    ctx.font = '500 15px "Cascadia Mono", Consolas, monospace';
    ctx.fillText(`${options.mag}× OBJECTIVE  /  NA ${options.na}`, 1140, 1122);
    ctx.fillStyle = '#94a297';
    ctx.font = '500 12px "Cascadia Mono", Consolas, monospace';
    ctx.fillText(`FIELD ${options.fovLabel}  ·  ${options.prep.toUpperCase()}`, 1140, 1148);
    ctx.fillText(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' }).toUpperCase(), 1140, 1174);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b796f';
    ctx.font = '500 10px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('TRANSMITTED LIGHT  ·  KÖHLER ILLUMINATION  ·  BENCH 04', 60, 1248);

    const filename = `aperture-${options.id}-${options.mag}x.png`;
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, 'image/png');

    return filename;
  }

  window.MicroscopeCapture = { save };
})();
