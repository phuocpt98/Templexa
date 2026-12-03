/*
 * Mẫu "Chữ Hỷ truyền thống" — nền đỏ son hoa văn trám, khung viền vàng có ánh kim chạy dọc, huy hiệu chữ 囍 vàng
 * phía trên, hai đèn lồng đung đưa, cánh hoa rơi và kim tuyến lấp lánh. Mỗi lần đổi cảnh chữ Hỷ loé sáng,
 * một vòng kim tuyến toả ra.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.1;
  var TAU = Math.PI * 2;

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

  function diamond(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r, y);
    c.lineTo(x, y + r);
    c.lineTo(x - r, y);
    c.closePath();
    c.fill();
  }

  function buildFrame(s, bright) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var m = s.margin;
    var c = E.makeCanvas(w, h);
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
      diamond(x, q[0], q[1], 0.65 * u);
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

  function buildCloudBand(s) {
    var u = s.u;
    var H = Math.round(u * (s.portrait ? 4.6 : 4));
    var P = Math.round(H * 2.2);
    var copies = Math.ceil(s.w / P) + 2;
    var c = E.makeCanvas(P * copies, H);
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

  function buildBackground(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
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

  function buildMedallion(R) {
    var size = Math.ceil(R * 2.3);
    var c = E.makeCanvas(size, size);
    var x = c.getContext('2d');
    var m = size / 2;
    var disc = x.createRadialGradient(m, m - R * 0.35, R * 0.1, m, m, R);
    disc.addColorStop(0, '#e43d2e');
    disc.addColorStop(0.65, '#a8121a');
    disc.addColorStop(1, '#6a060b');
    x.beginPath();
    x.arc(m, m, R, 0, TAU);
    x.fillStyle = disc;
    x.fill();
    x.strokeStyle = goldGradient(x, 0, m - R, 0, m + R);
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.arc(m, m, R * 0.95, 0, TAU);
    x.stroke();
    x.lineWidth = R * 0.028;
    x.beginPath();
    x.arc(m, m, R * 0.8, 0, TAU);
    x.stroke();
    var gs = R * 1.14;
    x.save();
    x.shadowColor = 'rgba(50, 0, 0, 0.65)';
    x.shadowBlur = R * 0.08;
    x.shadowOffsetY = R * 0.035;
    x.beginPath();
    hyPath(x, m - gs * 23.4 / 23.6 / 2, m - gs / 2, gs);
    x.fillStyle = goldGradient(x, 0, m - gs / 2, 0, m + gs / 2);
    x.fill('nonzero');
    x.restore();
    return c;
  }

  function buildPetal(size, variant) {
    var c = E.makeCanvas(size, size);
    var x = c.getContext('2d');
    var m = size / 2;
    var colors = [['#ffe0e7', '#ff8fa9'], ['#fff0d6', '#ffb785'], ['#ffd0da', '#e9566f']][variant];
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

  function lantern(ctx, s, L, t) {
    var sc = L.sc;
    var rx = 3.3 * sc;
    var ry = 4.0 * sc;
    var angle = 0.075 * Math.sin(t * 0.85 + L.ph) + 0.02 * Math.sin(t * 2.1 + L.ph * 1.7);
    var flick = 0.82 + 0.1 * Math.sin(t * 7.3 + L.ph) + 0.08 * Math.sin(t * 12.7 + L.ph * 2);
    ctx.save();
    // Treo từ đường khung vàng (không cắt qua dải viền phía trên — nơi đặt logo)
    ctx.translate(L.x, s.margin);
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
    ctx.drawImage(s.lanternGlow, -gs / 2, -gs / 2, gs, gs);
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
  function shimmer(ctx, s, t) {
    var m = s.margin;
    var w = s.w - 2 * m;
    var h = s.h - 2 * m;
    var per = 2 * (w + h);
    for (var n = 0; n < 2; n++) {
      var d = ((t * s.u * 9 + n * per / 2) % per + per) % per;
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
        ctx.arc(x, y, radii[i] * s.u, 0, TAU);
        ctx.clip();
        ctx.globalAlpha = alphas[i];
        ctx.drawImage(s.frameBright, 0, 0);
        ctx.restore();
      }
    }
  }

  E.define('chu-hy', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var area = (w * h) / (1920 * 1080);
      s.margin = u * (s.portrait ? 2.2 : 1.9);
      s.bg = buildBackground(s);
      s.clouds = buildCloudBand(s);
      s.frame = buildFrame(s, false);
      s.frameBright = buildFrame(s, true);

      s.R = u * (s.portrait ? 5.8 : 4.6);
      s.mx = w / 2;
      s.my = s.margin + 1.4 * u + s.R * 1.25;
      s.medallion = buildMedallion(s.R);
      s.medGlow = E.glow(s.R * 2.6, [[0, 'rgba(255, 215, 120, 0.9)'], [0.35, 'rgba(255, 160, 60, 0.35)'], [1, 'rgba(255, 120, 40, 0)']]);
      s.lanternGlow = E.glow(40, [[0, 'rgba(255, 200, 110, 0.9)'], [0.3, 'rgba(255, 120, 50, 0.35)'], [1, 'rgba(255, 80, 30, 0)']]);
      s.spark = E.glow(10, [[0, 'rgba(255, 250, 220, 1)'], [0.2, 'rgba(255, 220, 130, 0.8)'], [0.6, 'rgba(255, 180, 80, 0.15)'], [1, 'rgba(255, 160, 60, 0)']]);

      var sc = u * (s.portrait ? 1.15 : 1.0);
      var inset = s.portrait ? 0.14 : 0.1;
      s.lanterns = [
        { x: w * inset, sc: sc, rope: 3.5 * sc, ph: 0 },
        { x: w * (1 - inset), sc: sc, rope: 5.5 * sc, ph: 2.1 }
      ];

      s.petalSprites = [0, 1, 2].map(function (v) { return buildPetal(64, v); });
      s.petals = [];
      var nPetals = Math.round((s.portrait ? 30 : 38) * Math.sqrt(area));
      for (var i = 0; i < nPetals; i++) {
        s.petals.push({
          x: rand() * w,
          v: h * (0.045 + rand() * 0.05),
          ph: rand(),
          size: u * (1.1 + rand() * 0.9),
          amp: u * (1.5 + rand() * 3),
          sf: 0.35 + rand() * 0.6,
          spin: 0.4 + rand() * 1.2,
          flip: 0.7 + rand() * 1.6,
          sprite: Math.floor(rand() * 3)
        });
      }

      s.sparkles = [];
      var nSpark = Math.round(70 * Math.sqrt(area));
      for (i = 0; i < nSpark; i++) {
        var edge = rand() < 0.55;
        var px;
        var py;
        if (edge) {
          var side = Math.floor(rand() * 4);
          var along = rand();
          px = side < 2 ? along * w : (side === 2 ? s.margin : w - s.margin);
          py = side < 2 ? (side === 0 ? s.margin : h - s.margin) : along * h;
          px += (rand() - 0.5) * 3 * u;
          py += (rand() - 0.5) * 3 * u;
        } else {
          px = rand() * w;
          py = rand() * h;
        }
        s.sparkles.push({ x: px, y: py, r: u * (0.5 + rand() * 1.1), sp: 0.8 + rand() * 2.5, ph: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      ctx.drawImage(s.bg, 0, 0);

      // Mây vàng trôi chậm sát đáy khung (vẽ trước khung để hoạ tiết góc nằm trên)
      var m2 = s.margin + 0.85 * u;
      ctx.save();
      ctx.beginPath();
      ctx.rect(m2, m2, w - 2 * m2, h - 2 * m2);
      ctx.clip();
      ctx.drawImage(s.clouds.canvas, -((t * u * 0.8) % s.clouds.period), h - m2 - s.clouds.canvas.height * 0.92);
      ctx.restore();

      ctx.drawImage(s.frame, 0, 0);
      shimmer(ctx, s, t);

      // Chữ Hỷ: quầng sáng thở + loé khi chuyển cảnh
      var flash = 0;
      var i;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / DROP;
        if (q >= 0 && q < 1) flash = Math.max(flash, Math.sin(Math.PI * Math.min(1, q * 1.5)));
      }
      var gsz = s.medGlow.width * (1 + 0.25 * flash);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, 0.3 + 0.08 * Math.sin(t * 1.3) + 0.6 * flash);
      ctx.drawImage(s.medGlow, s.mx - gsz / 2, s.my - gsz / 2, gsz, gsz);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      ctx.fillStyle = '#f2c86a';
      for (i = 0; i < 40; i++) {
        var a = (i / 40) * TAU + t * 0.12;
        var dr = s.R * (i % 4 === 0 ? 0.05 : 0.03);
        ctx.beginPath();
        ctx.arc(s.mx + Math.cos(a) * s.R * 1.17, s.my + Math.sin(a) * s.R * 1.17, dr, 0, TAU);
        ctx.fill();
      }
      ctx.drawImage(s.medallion, s.mx - s.medallion.width / 2, s.my - s.medallion.height / 2);

      // Vòng kim tuyến toả ra khi chuyển cảnh
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < ev.drops.length; i++) {
        var p = (t - ev.drops[i]) / DROP;
        if (p < 0 || p >= 1) continue;
        var e = 1 - Math.pow(1 - p, 3);
        var rad = s.R * 1.2 + u * 22 * e;
        var fade = Math.pow(1 - p, 1.3);
        ctx.strokeStyle = 'rgba(255, 215, 130, ' + (0.45 * fade).toFixed(3) + ')';
        ctx.lineWidth = u * 0.25 * (1 - p);
        ctx.beginPath();
        ctx.arc(s.mx, s.my, rad, 0, TAU);
        ctx.stroke();
        for (var j = 0; j < 32; j++) {
          var aj = (j / 32) * TAU + E.hash2(j, 3) * 0.3;
          var rj = rad * (0.9 + 0.2 * E.hash2(j, 4));
          var sz = u * (1.4 + 1.6 * E.hash2(j, 5)) * fade;
          ctx.globalAlpha = fade;
          ctx.drawImage(s.spark, s.mx + Math.cos(aj) * rj - sz / 2, s.my + Math.sin(aj) * rj - sz / 2, sz, sz);
        }
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = 'source-over';

      for (i = 0; i < s.lanterns.length; i++) lantern(ctx, s, s.lanterns[i], t);

      // Cánh hoa rơi
      var pad = u * 4;
      var span = h + pad * 2;
      var count = Math.round(s.petals.length * ev.detail);
      for (i = 0; i < count; i++) {
        var pt = s.petals[i];
        var y = ((t * pt.v + pt.ph * span) % span) - pad;
        var x = pt.x + pt.amp * Math.sin(t * pt.sf + pt.ph * TAU);
        var rot = t * pt.spin + pt.ph * TAU;
        var flip = Math.cos(t * pt.flip + pt.ph * 9);
        var cs = Math.cos(rot) * pt.size;
        var sn = Math.sin(rot) * pt.size;
        ctx.setTransform(cs * flip, sn * flip, -sn, cs, x, y);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(s.petalSprites[pt.sprite], -0.5, -0.5, 1, 1);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;

      // Kim tuyến lấp lánh
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.sparkles.length; i++) {
        var sp = s.sparkles[i];
        var al = Math.pow(0.5 + 0.5 * Math.sin(t * sp.sp + sp.ph), 3);
        if (al < 0.05) continue;
        var ss = sp.r * 3;
        ctx.globalAlpha = al;
        ctx.drawImage(s.spark, sp.x - ss / 2, sp.y - ss / 2, ss, ss);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  });

  // Dùng lại ở video.js (nếu cần) và để thử nghiệm
  window.SlideTemplates['chu-hy'].hyPath = hyPath;
})();
