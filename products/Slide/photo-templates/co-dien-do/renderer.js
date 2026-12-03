/*
 * Mẫu slide ảnh "Cổ điển đỏ" — tông đỏ son truyền thống: nền hoa văn trám, khung vàng hoạ tiết mây cuộn có ánh kim chạy
 * dọc, dải mây vàng trôi sát đáy, hai đèn lồng đung đưa, cánh hoa và kim tuyến. Huy hiệu chữ 囍 vàng hiện ở cảnh mở đầu
 * và lời cảm ơn. Ảnh bồi trên nền giấy ngà có chỉ vàng, khung tròn cho ảnh cô dâu chú rể.
 * Hoạ tiết (chữ 囍, góc khung, mây, đèn lồng) cùng cách vẽ với mẫu "Chữ Hỷ" của màn hình thông tin (templates/chu-hy).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = Math.PI * 2;
  var PETALS = 16;
  var SPARKLES = 56;

  function goldGradient(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#fff3c6');
    g.addColorStop(0.32, '#f2c768');
    g.addColorStop(0.68, '#b97b27');
    g.addColorStop(1, '#f5d98c');
    return g;
  }

  /**
   * Chữ 囍 kiểu cắt giấy: hai chữ 喜 đứng cạnh nhau, nối liền nét ngang trên cùng và nét ngang giữa.
   * Lưới 23.4 × 23.6 đơn vị; khung vuông góc trên trái tại (x, y), cao `size`. Tô bằng fill('nonzero').
   */
  function hyPath(c, x, y, size) {
    var k = size / 23.6;
    function rect(ax, ay, bx, by) {
      c.moveTo(x + ax * k, y + ay * k);
      c.lineTo(x + bx * k, y + ay * k);
      c.lineTo(x + bx * k, y + by * k);
      c.lineTo(x + ax * k, y + by * k);
      c.closePath();
    }
    function hole(ax, ay, bx, by) {
      c.moveTo(x + ax * k, y + ay * k);
      c.lineTo(x + ax * k, y + by * k);
      c.lineTo(x + bx * k, y + by * k);
      c.lineTo(x + bx * k, y + ay * k);
      c.closePath();
    }
    function poly(pts) {
      c.moveTo(x + pts[0] * k, y + pts[1] * k);
      for (var i = 2; i < pts.length; i += 2) c.lineTo(x + pts[i] * k, y + pts[i + 1] * k);
      c.closePath();
    }
    rect(0.5, 0, 22.9, 1.6);
    rect(0, 14.4, 23.4, 16);
    [0, 12.4].forEach(function (o) {
      rect(o + 4.7, 0, o + 6.3, 5.2);
      rect(o + 2, 3.6, o + 9, 5.2);
      rect(o + 2, 6.4, o + 9, 10.8);
      hole(o + 3.4, 7.8, o + 7.6, 9.4);
      poly([o + 3.1, 11.8, o + 4.6, 11.8, o + 5.3, 13.9, o + 3.8, 13.9]);
      poly([o + 6.4, 11.8, o + 7.9, 11.8, o + 7.2, 13.9, o + 5.7, 13.9]);
      rect(o + 2, 17.4, o + 9, 23.6);
      hole(o + 3.6, 19, o + 7.4, 22);
    });
  }

  function spiral(c, cx, cy, r, turns, start, dir) {
    var steps = 48;
    c.beginPath();
    for (var i = 0; i <= steps; i++) {
      var a = start + dir * (i / steps) * turns * TAU;
      var rr = r * (1 - 0.78 * i / steps);
      var px = cx + Math.cos(a) * rr;
      var py = cy + Math.sin(a) * rr;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.stroke();
  }

  // Góc khung: khối vuông, hai vòng mây cuộn và nét cuộn dọc theo hai cạnh (vẽ ở góc trên trái, lật cho góc khác)
  function corner(c, u) {
    c.fillRect(-0.55 * u, -0.55 * u, 1.1 * u, 1.1 * u);
    c.lineWidth = 0.16 * u;
    spiral(c, 3.0 * u, 3.0 * u, 1.7 * u, 1.35, Math.PI, 1);
    c.lineWidth = 0.12 * u;
    spiral(c, 5.6 * u, 1.7 * u, 0.9 * u, 1.2, Math.PI * 0.5, -1);
    spiral(c, 1.7 * u, 5.6 * u, 0.9 * u, 1.2, 0, 1);
    c.beginPath();
    c.moveTo(1.5 * u, 1.5 * u);
    c.lineTo(9 * u, 1.5 * u);
    c.moveTo(1.5 * u, 1.5 * u);
    c.lineTo(1.5 * u, 9 * u);
    c.stroke();
  }

  function buildFrame(R, bright) {
    var w = R.W;
    var h = R.H;
    var u = R.u;
    var m = R.margin;
    var c = K.makeCanvas(w, h);
    var x = c.getContext('2d');
    var paint = bright ? 'rgba(255, 250, 225, 1)' : goldGradient(x, 0, 0, w * 0.3, h);
    x.strokeStyle = paint;
    x.fillStyle = paint;
    x.lineWidth = 0.24 * u;
    x.strokeRect(m, m, w - 2 * m, h - 2 * m);
    var m2 = m + 0.85 * u;
    x.lineWidth = 0.07 * u;
    x.strokeRect(m2, m2, w - 2 * m2, h - 2 * m2);
    [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(function (q) {
      x.save();
      x.translate(q[0], q[1]);
      x.scale(q[2], q[3]);
      corner(x, u);
      x.restore();
    });
    [[w / 2, m], [w / 2, h - m], [m, h / 2], [w - m, h / 2]].forEach(function (q) {
      K.markShape(x, 'diamond', q[0], q[1], 0.65 * u, paint);
    });
    return c;
  }

  // Mây vàng cuộn: dãy bướu nửa tròn liền nhau, có vòng xoắn bên trong
  function cloudMotif(c, x, P, H) {
    var bumps = [0.2, 0.3, 0.24, 0.18];
    var base = H * 0.72;
    c.beginPath();
    c.moveTo(x, H);
    c.lineTo(x, base);
    var cx = x;
    bumps.forEach(function (k) {
      var r = k * H;
      cx += r;
      c.arc(cx, base, r, Math.PI, TAU);
      cx += r;
    });
    c.lineTo(x + P, base);
    c.lineTo(x + P, H);
    c.closePath();
  }

  function buildCloudBand(R) {
    var u = R.u;
    var H = Math.round(u * (R.portrait ? 4.6 : 4));
    var P = Math.round(H * 2.2);
    var copies = Math.ceil(R.W / P) + 2;
    var c = K.makeCanvas(P * copies, H);
    var x = c.getContext('2d');
    for (var i = 0; i < copies; i++) {
      cloudMotif(x, i * P, P, H);
      x.fillStyle = 'rgba(125, 12, 20, 0.62)';
      x.fill();
      x.strokeStyle = goldGradient(x, 0, 0, 0, H);
      x.lineWidth = 0.14 * u;
      x.stroke();
      x.lineWidth = 0.11 * u;
      spiral(x, i * P + 0.8 * H, 0.72 * H, 0.2 * H, 1.3, Math.PI, 1);
      spiral(x, i * P + 1.37 * H, 0.74 * H, 0.13 * H, 1.2, 0, -1);
    }
    return { canvas: c, period: P };
  }

  function buildBackground(R) {
    var w = R.W;
    var h = R.H;
    var u = R.u;
    var c = K.makeCanvas(w, h);
    var x = c.getContext('2d');
    var g = x.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.78);
    g.addColorStop(0, '#b3151c');
    g.addColorStop(0.45, '#920f16');
    g.addColorStop(0.8, '#62070c');
    g.addColorStop(1, '#360205');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // Hoa văn trám mờ: hình thoi viền + chấm giữa
    var step = 5.4 * u;
    x.strokeStyle = 'rgba(255, 205, 120, 0.075)';
    x.fillStyle = 'rgba(255, 205, 120, 0.09)';
    x.lineWidth = 0.08 * u;
    for (var row = 0, y = 0; y < h + step; row++, y += step * 0.5) {
      for (var px = row % 2 ? step / 2 : 0; px < w + step; px += step) {
        x.beginPath();
        x.moveTo(px, y - step * 0.22);
        x.lineTo(px + step * 0.22, y);
        x.lineTo(px, y + step * 0.22);
        x.lineTo(px - step * 0.22, y);
        x.closePath();
        x.stroke();
        x.fillRect(px - 0.08 * u, y - 0.08 * u, 0.16 * u, 0.16 * u);
      }
    }
    // Tối dần ra mép
    var v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(20, 0, 0, 0)');
    v.addColorStop(1, 'rgba(20, 0, 0, 0.55)');
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
    return c;
  }

  function buildMedallion(r) {
    var size = Math.ceil(r * 2.3);
    var c = K.makeCanvas(size, size);
    var x = c.getContext('2d');
    var m = size / 2;
    var disc = x.createRadialGradient(m, m - r * 0.35, r * 0.1, m, m, r);
    disc.addColorStop(0, '#e43d2e');
    disc.addColorStop(0.65, '#a8121a');
    disc.addColorStop(1, '#6a060b');
    x.beginPath();
    x.arc(m, m, r, 0, TAU);
    x.fillStyle = disc;
    x.fill();
    x.strokeStyle = goldGradient(x, 0, m - r, 0, m + r);
    x.lineWidth = r * 0.1;
    x.beginPath();
    x.arc(m, m, r * 0.95, 0, TAU);
    x.stroke();
    x.lineWidth = r * 0.028;
    x.beginPath();
    x.arc(m, m, r * 0.8, 0, TAU);
    x.stroke();
    var gs = r * 1.14;
    x.save();
    x.shadowColor = 'rgba(50, 0, 0, 0.65)';
    x.shadowBlur = r * 0.08;
    x.shadowOffsetY = r * 0.035;
    x.beginPath();
    hyPath(x, m - gs * 23.4 / 23.6 / 2, m - gs / 2, gs);
    x.fillStyle = goldGradient(x, 0, m - gs / 2, 0, m + gs / 2);
    x.fill('nonzero');
    x.restore();
    return c;
  }

  function buildPetal(size, variant) {
    var c = K.makeCanvas(size, size);
    var x = c.getContext('2d');
    var m = size / 2;
    var colors = [['#fff0cf', '#e9b04f'], ['#ffb9a8', '#d63d2e'], ['#ffe2ea', '#f08aa0']][variant];
    x.translate(m, m);
    var g = x.createLinearGradient(0, -m, 0, m);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    x.beginPath();
    x.moveTo(0, m * 0.92);
    x.bezierCurveTo(m * 0.95, m * 0.3, m * 0.72, -m * 0.82, m * 0.14, -m * 0.8);
    x.lineTo(0, -m * 0.56);
    x.lineTo(-m * 0.14, -m * 0.8);
    x.bezierCurveTo(-m * 0.72, -m * 0.82, -m * 0.95, m * 0.3, 0, m * 0.92);
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    x.lineWidth = size * 0.03;
    x.beginPath();
    x.moveTo(0, m * 0.8);
    x.lineTo(0, -m * 0.35);
    x.stroke();
    return c;
  }

  function lantern(ctx, R, L, t) {
    var sc = L.sc;
    var rx = 3.3 * sc;
    var ry = 4.0 * sc;
    var angle = 0.075 * Math.sin(t * 0.85 + L.ph) + 0.02 * Math.sin(t * 2.1 + L.ph * 1.7);
    var flick = 0.82 + 0.1 * Math.sin(t * 7.3 + L.ph) + 0.08 * Math.sin(t * 12.7 + L.ph * 2);
    ctx.save();
    ctx.translate(L.x, R.margin);
    ctx.rotate(angle);
    ctx.strokeStyle = 'rgba(236, 192, 104, 0.9)';
    ctx.lineWidth = Math.max(1, 0.13 * sc);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, L.rope);
    ctx.stroke();
    ctx.translate(0, L.rope + ry + 0.75 * sc);

    var gs = rx * 5.2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 * flick;
    ctx.drawImage(R.lanternGlow, -gs / 2, -gs / 2, gs, gs);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    var body = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, rx * 0.1, 0, 0, rx * 1.2);
    body.addColorStop(0, '#ff9a55');
    body.addColorStop(0.45, '#e2321f');
    body.addColorStop(1, '#830b0f');
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.globalAlpha = 0.25 + 0.2 * flick;
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.55, ry * 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(255, 212, 125, 0.55)';
    ctx.lineWidth = 0.09 * sc;
    for (var j = 1; j <= 3; j++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx * j) / 3.4, ry, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = goldGradient(ctx, 0, -ry - sc, 0, ry + sc);
    ctx.fillRect(-1.6 * sc, -ry - 0.8 * sc, 3.2 * sc, 1.15 * sc);
    ctx.fillRect(-1.6 * sc, ry - 0.35 * sc, 3.2 * sc, 1.15 * sc);

    var hs = 2.5 * sc;
    ctx.beginPath();
    hyPath(ctx, -hs * 0.4958, -hs / 2, hs);
    ctx.fillStyle = 'rgba(255, 226, 150, 0.95)';
    ctx.fill('nonzero');

    // Tua rua trễ nhịp so với thân đèn
    ctx.translate(0, ry + 0.8 * sc);
    var lag = -angle * 2.2;
    ctx.fillStyle = '#f0c460';
    ctx.beginPath();
    ctx.arc(0, 0.3 * sc, 0.5 * sc, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = goldGradient(ctx, 0, 0, 0, 5.5 * sc);
    ctx.lineWidth = 0.11 * sc;
    for (j = -4; j <= 4; j++) {
      ctx.beginPath();
      ctx.moveTo(j * 0.16 * sc, 0.6 * sc);
      ctx.quadraticCurveTo(j * 0.24 * sc + lag * 2 * sc, 3 * sc, j * 0.3 * sc + lag * 4.5 * sc, 5.6 * sc);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ánh kim chạy dọc khung: vẽ lại lớp khung sáng, chỉ trong vòng tròn nhỏ quanh điểm chạy
  function shimmer(ctx, R, t) {
    var m = R.margin;
    var w = R.W - 2 * m;
    var h = R.H - 2 * m;
    var per = 2 * (w + h);
    for (var n = 0; n < 2; n++) {
      var d = ((t * R.u * 9 + n * per / 2) % per + per) % per;
      var x;
      var y;
      if (d < w) { x = m + d; y = m; }
      else if (d < w + h) { x = m + w; y = m + d - w; }
      else if (d < 2 * w + h) { x = m + w - (d - w - h); y = m + h; }
      else { x = m; y = m + h - (d - 2 * w - h); }
      var radii = [9, 5.5, 2.8];
      var alphas = [0.28, 0.35, 0.45];
      for (var i = 0; i < 3; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radii[i] * R.u, 0, TAU);
        ctx.clip();
        ctx.globalAlpha = alphas[i];
        ctx.drawImage(R.frameBright, 0, 0);
        ctx.restore();
      }
    }
  }

  /** Huy hiệu chữ 囍: quầng sáng thở, vòng chấm vàng quay chậm, hiện dần theo alpha */
  function medallion(ctx, R, x, y, alpha, lt) {
    if (alpha <= 0.004) return;
    var gsz = R.medGlow.width;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * (0.32 + 0.08 * Math.sin(lt * 1.3));
    ctx.drawImage(R.medGlow, x - gsz / 2, y - gsz / 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f2c86a';
    for (var i = 0; i < 40; i++) {
      var a = (i / 40) * TAU + lt * 0.12;
      var dr = R.medR * (i % 4 === 0 ? 0.05 : 0.03);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * R.medR * 1.17, y + Math.sin(a) * R.medR * 1.17, dr, 0, TAU);
      ctx.fill();
    }
    var size = R.medallion.width * (0.85 + 0.15 * K.easeOut(alpha));
    ctx.drawImage(R.medallion, x - size / 2, y - size / 2, size, size);
  }

  K.define('co-dien-do', {
    ink: '#fff1d6',
    inkSoft: '#f1d2a4',
    accent: '#f2c768',
    accentDeep: '#f7d98b',
    line: '242, 199, 104',
    metal: [[0, '#fff3c6'], [0.32, '#f2c768'], [0.68, '#c48a2e'], [1, '#f5d98c']],
    shine: '255, 246, 214',
    textGlow: 'rgba(40, 0, 0, .55)',
    paper: '#fbf3e3',
    paperStroke: 'rgba(110, 60, 10, .35)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.strokeStyle = 'rgba(191, 140, 52, .9)';
      ctx.lineWidth = Math.max(1, R.u * 0.06);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
    },
    blank: '#6d0d13',
    blankLine: '242, 199, 104',
    blankText: '247, 217, 139',
    blankLabel: '241, 210, 164',
    shadow: 'rgba(25, 0, 0, .75)',
    shadowAlpha: 0.75,
    portraitShadowAlpha: 0.7,
    mark: 'diamond',
    portrait: 'circle',
    vignette: '92, 6, 12',
    wash: '118, 12, 20',

    setup: function (R) {
      R.petalSprites = [0, 1, 2].map(function (v) { return buildPetal(64, v); });
      R.spark = K.radialSprite(20, [[0, 'rgba(255, 250, 220, 1)'], [0.2, 'rgba(255, 220, 130, .8)'], [0.6, 'rgba(255, 180, 80, .15)'], [1, 'rgba(255, 160, 60, 0)']]);
      R.lanternGlow = K.radialSprite(80, [[0, 'rgba(255, 200, 110, .9)'], [0.3, 'rgba(255, 120, 50, .35)'], [1, 'rgba(255, 80, 30, 0)']]);
    },

    layout: function (R) {
      var u = R.u;
      var P = R.portrait;
      R.margin = u * (P ? 2.2 : 1.9);
      R.bg = buildBackground(R);
      R.clouds = buildCloudBand(R);
      R.frameImg = buildFrame(R, false);
      R.frameBright = buildFrame(R, true);
      R.medR = u * (P ? 4 : 3.3);
      R.medallion = buildMedallion(R.medR);
      R.medGlow = K.radialSprite(Math.ceil(R.medR * 5.2), [[0, 'rgba(255, 215, 120, .9)'], [0.35, 'rgba(255, 160, 60, .35)'], [1, 'rgba(255, 120, 40, 0)']]);
      var sc = u * (P ? 1.15 : 1);
      var inset = P ? 0.14 : 0.1;
      R.lanterns = [
        { x: R.W * inset, sc: sc, rope: 3.5 * sc, ph: 0 },
        { x: R.W * (1 - inset), sc: sc, rope: 5.5 * sc, ph: 2.1 }
      ];
    },

    background: function (ctx, R, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var i;
      ctx.save();
      ctx.drawImage(R.bg, 0, 0);

      // Mây vàng trôi chậm sát đáy khung
      var m2 = R.margin + 0.85 * u;
      ctx.save();
      ctx.beginPath();
      ctx.rect(m2, m2, W - 2 * m2, H - 2 * m2);
      ctx.clip();
      ctx.drawImage(R.clouds.canvas, -((t * u * 0.8) % R.clouds.period), H - m2 - R.clouds.canvas.height * 0.92);
      ctx.restore();

      for (i = 0; i < R.lanterns.length; i++) lantern(ctx, R, R.lanterns[i], t);

      // Cánh hoa rơi
      var pad = u * 4;
      var span = H + pad * 2;
      for (i = 0; i < PETALS; i++) {
        var size = u * (1 + 0.9 * K.hash(i * 2.7 + 0.3));
        var y = ((t * H * (0.04 + 0.045 * K.hash(i * 3.9 + 0.1)) + K.hash(i * 5.1 + 0.7) * span) % span) - pad;
        var x = K.hash(i * 7.3 + 0.2) * W + u * (1.5 + 3 * K.hash(i * 8.9)) * Math.sin(t * (0.35 + 0.6 * K.hash(i * 1.3)) + i);
        var rot = t * (0.4 + 1.2 * K.hash(i * 6.1)) + i;
        var flip = Math.cos(t * (0.7 + 1.6 * K.hash(i * 4.2)) + i * 9);
        var cs = Math.cos(rot) * size;
        var sn = Math.sin(rot) * size;
        ctx.setTransform(cs * flip, sn * flip, -sn, cs, x, y);
        ctx.globalAlpha = 0.85;
        ctx.drawImage(R.petalSprites[i % 3], -0.5, -0.5, 1, 1);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // Kim tuyến lấp lánh — dày hơn quanh khung
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < SPARKLES; i++) {
        var sx;
        var sy;
        if (K.hash(i * 1.9 + 0.4) < 0.55) {
          var sideK = Math.floor(K.hash(i * 2.9 + 0.1) * 4);
          var along = K.hash(i * 3.7 + 0.5);
          var m = R.margin;
          sx = sideK < 2 ? along * W : (sideK === 2 ? m : W - m);
          sy = sideK < 2 ? (sideK === 0 ? m : H - m) : along * H;
          sx += (K.hash(i * 4.3) - 0.5) * 3 * u;
          sy += (K.hash(i * 5.9) - 0.5) * 3 * u;
        } else {
          sx = K.hash(i * 6.7 + 0.3) * W;
          sy = K.hash(i * 7.1 + 0.9) * H;
        }
        var al = Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + 2.5 * K.hash(i * 8.3)) + K.hash(i * 9.1) * TAU), 3);
        if (al < 0.05) continue;
        var ss = u * (0.5 + 1.1 * K.hash(i * 1.1 + 0.6)) * 3;
        ctx.globalAlpha = al;
        ctx.drawImage(R.spark, sx - ss / 2, sy - ss / 2, ss, ss);
      }
      ctx.restore();
    },

    frame: function (ctx, R, t) {
      ctx.save();
      ctx.drawImage(R.frameImg, 0, 0);
      shimmer(ctx, R, t);
      ctx.restore();
    },

    decorate: {
      opening: function (ctx, R, s, lt, dur) {
        var e = K.enter(lt, 0.05, 1.3) * K.leave(lt, dur, 1.1);
        medallion(ctx, R, R.W / 2, R.H * (R.portrait ? 0.2 : 0.118), e, lt);
      },
      thanks: function (ctx, R, s, lt, dur) {
        var e = K.enter(lt, 0.1, 1.3) * K.leave(lt, dur, 1.3);
        medallion(ctx, R, R.W / 2, R.H * (R.portrait ? 0.215 : 0.14), e, lt);
      }
    }
  });
})(window);
