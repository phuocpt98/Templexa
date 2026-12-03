/*
 * Mẫu "Hoa hồng màu nước" (hoa-hong-nuoc) — user yêu cầu 2026-09-24 theo ảnh mẫu thiệp dạm ngõ:
 * nền giấy mỹ thuật trắng ngà, các cụm hoa hồng - mẫu đơn vẽ màu nước ở bốn góc, cành hoa đào nhỏ góc trên trái,
 * giữa màn là chữ 囍 hồng phấn lồng đôi nhẫn cưới — chữ của các cảnh nằm hai bên / phía dưới chữ 囍 (template.css).
 *
 * Chuyển động chạy liên tục (user muốn "nhiều hiệu ứng"):
 *   1. cánh hoa rơi chậm, vừa rơi vừa xoay và dạt ngang
 *   2. vệt màu nước loang ra rồi tan dần ở những chỗ ngẫu nhiên
 *   3. các cụm hoa "thở" (phình nhẹ) và lá đung đưa như có gió
 *   4. chữ 囍 sáng dần - tối dần, đôi nhẫn có vệt loé chạy quanh
 *   5. bụi sáng lấp lánh
 *   6. một dải nắng quét chéo qua trang giấy khoảng 11 giây một lần
 * Mỗi lần ĐỔI CẢNH (drop): chữ 囍 loé sáng, một vòng màu nước lan ra từ giữa, cánh hoa ùa lên và các cụm hoa nở bung.
 *
 * Vị trí chữ 囍 (s.hx, s.hy, s.hs) PHẢI khớp với template.css — chữ của các cảnh chừa đúng khoảng giữa cho nó.
 */
(function (root) {
  'use strict';

  var E = root.SlideEffect2D;
  if (!E) return;

  var TAU = Math.PI * 2;
  var DROP = 2.6;          // giây của một lần đổi cảnh
  var SWEEP = 11;          // giây giữa hai lần nắng quét

  var PINK = [
    ['rgba(252, 214, 223, ', 'rgba(233, 138, 165, '],   // hồng phấn
    ['rgba(250, 200, 205, ', 'rgba(224, 108, 129, '],   // hồng đào
    ['rgba(255, 228, 226, ', 'rgba(240, 168, 178, ']
  ];

  /**
   * Chữ 囍 kiểu cắt giấy — cùng lưới 23.4 × 23.6 với templates/chu-hy/effect.js (hai chữ 喜 nối nét ngang).
   * Khung vuông góc trên trái tại (x, y), cao `size`. Tô bằng fill('nonzero').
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

  // ── Giấy ──────────────────────────────────────────────────────────────────
  function buildPaper(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, w * 0.35, h);
    lin.addColorStop(0, '#fffdfa');
    lin.addColorStop(0.55, '#fdf8f3');
    lin.addColorStop(1, '#f9efe9');
    g.fillStyle = lin;
    g.fillRect(0, 0, w, h);

    // vệt loang hồng rất nhạt cho ra chất màu nước — dồn về phía mép, giữa trang để trắng cho chữ nổi
    var rand = s.rand;
    for (var i = 0; i < 12; i++) {
      var edge = rand();
      var x = (edge < 0.5 ? rand() * 0.28 : 0.72 + rand() * 0.28) * w;
      var y = rand() * h;
      if (i % 3 === 2) {
        x = rand() * w;
        y = (rand() < 0.5 ? rand() * 0.22 : 0.78 + rand() * 0.22) * h;
      }
      var r = Math.min(w, h) * (0.12 + rand() * 0.22);
      var rad = g.createRadialGradient(x, y, 0, x, y, r);
      var pick = PINK[i % PINK.length];
      rad.addColorStop(0, pick[0] + (0.05 + rand() * 0.05).toFixed(3) + ')');
      rad.addColorStop(1, pick[0] + '0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, w, h);
    }

    // vân giấy mỹ thuật
    var tile = E.makeCanvas(150, 150);
    var tg = tile.getContext('2d');
    var img = tg.createImageData(150, 150);
    for (var p = 0; p < img.data.length; p += 4) {
      var v = E.hash2(p * 0.013, p * 0.007);
      img.data[p] = 210;
      img.data[p + 1] = 180;
      img.data[p + 2] = 175;
      img.data[p + 3] = Math.round(v * 16);
    }
    tg.putImageData(img, 0, 0);
    g.fillStyle = g.createPattern(tile, 'repeat');
    g.fillRect(0, 0, w, h);
    return c;
  }

  // ── Hoa ───────────────────────────────────────────────────────────────────
  /** Một cánh hoa màu nước: vệt màu mềm, mép đậm hơn như mực đọng */
  function petal(g, r, colors, alpha) {
    var grad = g.createRadialGradient(0, -r * 0.2, r * 0.05, 0, 0, r);
    grad.addColorStop(0, colors[0] + (alpha * 0.85).toFixed(3) + ')');
    grad.addColorStop(0.65, colors[0] + (alpha * 0.7).toFixed(3) + ')');
    grad.addColorStop(1, colors[1] + (alpha * 0.55).toFixed(3) + ')');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, r * 0.62);
    g.bezierCurveTo(r * 0.72, r * 0.3, r * 0.6, -r * 0.62, 0, -r * 0.72);
    g.bezierCurveTo(-r * 0.6, -r * 0.62, -r * 0.72, r * 0.3, 0, r * 0.62);
    g.closePath();
    g.fill();
  }

  /** Bông hoa nhiều lớp cánh, giữa đậm hơn (kiểu mẫu đơn vẽ màu nước) */
  function bloom(g, cx, cy, r, colors, rand) {
    g.save();
    g.translate(cx, cy);
    for (var ring = 0; ring < 4; ring++) {
      var rr = r * (1 - ring * 0.2);
      var n = 8 - ring;
      var off = rand() * TAU;
      for (var i = 0; i < n; i++) {
        g.save();
        g.rotate(off + (i / n) * TAU + ring * 0.27);
        g.translate(0, -rr * 0.44);
        petal(g, rr * 0.72, colors, 0.72 - ring * 0.06);
        g.restore();
      }
    }
    // nhuỵ + vệt mực đọng giữa bông
    var core = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
    core.addColorStop(0, colors[1] + '0.75)');
    core.addColorStop(1, colors[1] + '0)');
    g.fillStyle = core;
    g.beginPath();
    g.arc(0, 0, r * 0.3, 0, TAU);
    g.fill();
    g.restore();
  }

  /** Lá xanh xám mềm */
  function leaf(g, x, y, len, ang, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    var grad = g.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, 'rgba(150, 178, 148, ' + (alpha * 0.8).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(176, 198, 166, ' + (alpha * 0.45).toFixed(3) + ')');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.34, -len * 0.3, len * 0.26, -len * 0.82, 0, -len);
    g.bezierCurveTo(-len * 0.26, -len * 0.82, -len * 0.34, -len * 0.3, 0, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(128, 156, 128, ' + (alpha * 0.4).toFixed(3) + ')';
    g.lineWidth = Math.max(1, len * 0.02);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -len * 0.92);
    g.stroke();
    g.restore();
  }

  /** Cụm hoa ở một góc: vài bông lớn + nụ + lá, vẽ sẵn ra sprite cho nhẹ máy */
  function buildCluster(size, seed, dense) {
    var c = E.makeCanvas(size, size);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    if ('filter' in g) g.filter = 'blur(' + (size * 0.004).toFixed(2) + 'px)';
    // Mọi thứ phải nằm gọn trong sprite: ra sát mép là bị cắt thẳng một đường, nhìn ra ngay
    // lá trước (nằm dưới hoa)
    var leaves = dense ? 9 : 6;
    for (var i = 0; i < leaves; i++) {
      var a = rand() * TAU;
      var d = size * (0.16 + rand() * 0.14);
      leaf(g, size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, size * (0.1 + rand() * 0.09), a + Math.PI / 2 + (rand() - 0.5), 0.75);
    }
    var flowers = dense ? 5 : 3;
    for (var f = 0; f < flowers; f++) {
      var aa = rand() * TAU;
      var dd = size * (f === 0 ? 0.03 : 0.15 + rand() * 0.13);
      var rr = size * (f === 0 ? 0.3 : 0.14 + rand() * 0.08);
      bloom(g, size / 2 + Math.cos(aa) * dd, size / 2 + Math.sin(aa) * dd, rr, PINK[f % PINK.length], rand);
    }
    // nụ nhỏ
    for (var b = 0; b < (dense ? 6 : 4); b++) {
      var ab = rand() * TAU;
      var db = size * (0.24 + rand() * 0.14);
      g.save();
      g.translate(size / 2 + Math.cos(ab) * db, size / 2 + Math.sin(ab) * db);
      g.rotate(rand() * TAU);
      petal(g, size * (0.035 + rand() * 0.03), PINK[b % PINK.length], 0.85);
      g.restore();
    }
    return c;
  }

  /** Cành hoa đào nhỏ (góc trên trái như ảnh mẫu) */
  function buildBranch(size, seed) {
    var c = E.makeCanvas(size, size);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    if ('filter' in g) g.filter = 'blur(' + (size * 0.003).toFixed(2) + 'px)';
    for (var i = 0; i < 16; i++) {
      var t = i / 16;
      var x = size * (0.1 + t * 0.78) + (rand() - 0.5) * size * 0.16;
      var y = size * (0.16 + Math.sin(t * 3.1) * 0.22 + t * 0.3);
      var r = size * (0.028 + rand() * 0.03);
      g.save();
      g.translate(x, y);
      g.rotate(rand() * TAU);
      for (var p = 0; p < 5; p++) {
        g.save();
        g.rotate((p / 5) * TAU);
        g.translate(0, -r * 0.5);
        petal(g, r, PINK[i % PINK.length], 0.8);
        g.restore();
      }
      g.restore();
    }
    return c;
  }

  /** Chữ 囍 hồng phấn + đôi nhẫn cưới lồng nhau */
  function buildHy(size) {
    var c = E.makeCanvas(size, size);
    var g = c.getContext('2d');
    var hs = size * 0.86;
    var grad = g.createLinearGradient(0, size * 0.07, 0, size * 0.93);
    grad.addColorStop(0, 'rgba(250, 212, 222, 0.9)');
    grad.addColorStop(1, 'rgba(243, 182, 198, 0.9)');
    g.fillStyle = grad;
    g.beginPath();
    hyPath(g, (size - hs * 23.4 / 23.6) / 2, (size - hs) / 2, hs);
    g.fill('nonzero');

    // hai chiếc nhẫn lồng nhau, vàng hồng, nằm chính giữa chữ
    var rr = size * 0.15;
    var cy = size * 0.47;
    [[-rr * 0.62, cy, rr], [rr * 0.62, cy + rr * 0.1, rr * 0.92]].forEach(function (ring, i) {
      var cx = size / 2 + ring[0];
      var band = g.createLinearGradient(cx - ring[2], ring[1] - ring[2], cx + ring[2], ring[1] + ring[2]);
      band.addColorStop(0, 'rgba(255, 244, 236, 0.95)');
      band.addColorStop(0.45, 'rgba(226, 168, 150, 0.95)');
      band.addColorStop(1, 'rgba(198, 130, 112, 0.9)');
      g.strokeStyle = band;
      g.lineWidth = size * 0.022;
      g.beginPath();
      g.arc(cx, ring[1], ring[2], 0, TAU);
      g.stroke();
      if (i === 0) {
        // viên đá nhỏ trên chiếc nhẫn thứ nhất
        g.fillStyle = 'rgba(255, 252, 248, 0.95)';
        g.beginPath();
        g.moveTo(cx, ring[1] - ring[2] - size * 0.032);
        g.lineTo(cx + size * 0.026, ring[1] - ring[2] + size * 0.004);
        g.lineTo(cx, ring[1] - ring[2] + size * 0.026);
        g.lineTo(cx - size * 0.026, ring[1] - ring[2] + size * 0.004);
        g.closePath();
        g.fill();
      }
    });
    return c;
  }

  /** Dải nắng quét chéo (vẽ chế độ screen) */
  function buildSweep(s) {
    var w = Math.round(s.w * 0.46);
    var h = Math.round(Math.hypot(s.w, s.h));
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, w, 0);
    lin.addColorStop(0, 'rgba(255, 245, 235, 0)');
    lin.addColorStop(0.5, 'rgba(255, 240, 225, 0.5)');
    lin.addColorStop(1, 'rgba(255, 245, 235, 0)');
    g.fillStyle = lin;
    g.fillRect(0, 0, w, h);
    return c;
  }

  E.define('hoa-hong-nuoc', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var min = Math.min(w, h);
      s.paper = buildPaper(s);
      s.sweep = buildSweep(s);
      s.spark = E.glow(12, [[0, 'rgba(255, 255, 255, 1)'], [0.3, 'rgba(255, 214, 224, 0.7)'], [1, 'rgba(255, 190, 205, 0)']]);

      // Chữ 囍 giữa màn — template.css chừa đúng khoảng này cho chữ của các cảnh
      s.hs = min * (s.portrait ? 0.42 : 0.34);
      s.hx = w / 2;
      s.hy = h * (s.portrait ? 0.3 : 0.36);
      s.hyImg = buildHy(Math.round(s.hs));

      // Bốn cụm hoa ở góc + cành hoa đào góc trên trái (như ảnh mẫu)
      var big = min * (s.portrait ? 0.62 : 0.56);
      s.clusters = [
        { img: buildCluster(Math.round(big), 21, true), x: w * 0.04, y: h * 0.72, s: 1, ph: 0.2 },
        { img: buildCluster(Math.round(big * 0.92), 37, true), x: w * 0.72, y: h * 0.02, s: 1, ph: 1.7 },
        { img: buildCluster(Math.round(big * 0.7), 53, false), x: w * 0.74, y: h * 0.62, s: 1, ph: 3.1 },
        { img: buildCluster(Math.round(big * 0.52), 71, false), x: w * 0.02, y: h * 0.04, s: 1, ph: 4.4 }
      ];
      s.branch = { img: buildBranch(Math.round(big * 0.78), 95), x: w * 0.03, y: h * 0.01 };

      // Cánh hoa rơi
      var n = Math.round((s.portrait ? 26 : 32) * s.density);
      s.petals = [];
      for (var i = 0; i < n; i++) {
        s.petals.push({
          x: rand(),
          y: rand(),
          r: min * (0.008 + rand() * 0.014),
          vy: 0.012 + rand() * 0.022,
          sway: 0.6 + rand() * 1.5,
          phase: rand() * TAU,
          spin: (rand() - 0.5) * 1.6,
          tint: Math.floor(rand() * PINK.length),
          alpha: 0.45 + rand() * 0.4
        });
      }

      // Vệt màu nước loang
      s.blooms = [];
      for (var b = 0; b < 6; b++) {
        s.blooms.push({ x: rand(), y: rand(), r: min * (0.08 + rand() * 0.12), t0: rand() * 9, life: 7 + rand() * 5, tint: b % PINK.length });
      }

      // Bụi sáng
      var ns = Math.round(46 * s.density);
      s.sparks = [];
      for (var k = 0; k < ns; k++) {
        s.sparks.push({ x: rand(), y: rand(), r: min * (0.0025 + rand() * 0.004), sp: 0.5 + rand() * 1.6, ph: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var min = Math.min(w, h);
      var detail = ev.detail;

      // Mức "vừa đổi cảnh": 1 ngay lúc đổi rồi tắt dần
      var burst = 0;
      var last = -99;
      for (var i = 0; i < ev.drops.length; i++) {
        var age = t - ev.drops[i];
        if (age >= 0 && age < DROP) burst = Math.max(burst, 1 - age / DROP);
        if (t - ev.drops[i] >= 0) last = Math.max(last, ev.drops[i]);
      }
      var since = t - last;

      ctx.drawImage(s.paper, 0, 0);

      // ── Vệt màu nước loang ra rồi tan ───────────────────────────────────
      ctx.save();
      for (var b = 0; b < s.blooms.length; b++) {
        var bl = s.blooms[b];
        var k = ((t + bl.t0) % bl.life) / bl.life;
        var rr = bl.r * (0.4 + k * 1.5);
        var a = Math.sin(k * Math.PI) * 0.16;
        if (a <= 0.004) continue;
        var rad = ctx.createRadialGradient(bl.x * w, bl.y * h, 0, bl.x * w, bl.y * h, rr);
        rad.addColorStop(0, PINK[bl.tint][0] + (a * 0.9).toFixed(3) + ')');
        rad.addColorStop(0.7, PINK[bl.tint][0] + (a * 0.4).toFixed(3) + ')');
        rad.addColorStop(1, PINK[bl.tint][0] + '0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(bl.x * w, bl.y * h, rr, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── Vòng màu nước lan ra từ giữa mỗi lần đổi cảnh ───────────────────
      if (burst > 0.01) {
        var ring = min * (0.1 + (1 - burst) * 0.9);
        ctx.save();
        ctx.globalAlpha = burst * 0.35;
        ctx.strokeStyle = 'rgba(240, 170, 188, 0.9)';
        ctx.lineWidth = min * 0.012 * burst;
        ctx.beginPath();
        ctx.arc(s.hx, s.hy, ring, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      // ── Chữ 囍 + đôi nhẫn: sáng dần - tối dần, đổi cảnh thì loé ─────────
      var pulse = 0.82 + Math.sin(t * 0.7) * 0.1 + burst * 0.5;
      ctx.save();
      ctx.globalAlpha = Math.min(1, pulse);
      var hw = s.hs * (1 + burst * 0.04);
      ctx.drawImage(s.hyImg, s.hx - hw / 2, s.hy - hw / 2, hw, hw);
      ctx.restore();
      // vệt loé chạy quanh đôi nhẫn
      var glint = (t * 0.22) % 1;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.5 + burst * 0.4;
      var ga = glint * TAU;
      ctx.drawImage(s.spark,
        s.hx + Math.cos(ga) * s.hs * 0.16 - s.hs * 0.07,
        s.hy + Math.sin(ga) * s.hs * 0.16 - s.hs * 0.07,
        s.hs * 0.14, s.hs * 0.14);
      ctx.restore();

      // ── Các cụm hoa: thở nhẹ, đổi cảnh thì nở bung ──────────────────────
      for (var c = 0; c < s.clusters.length; c++) {
        var cl = s.clusters[c];
        var breathe = 1 + Math.sin(t * 0.5 + cl.ph) * 0.012 + burst * 0.03;
        var sway = Math.sin(t * 0.35 + cl.ph) * min * 0.004;
        var sz = cl.img.width * breathe;
        ctx.save();
        ctx.globalAlpha = 0.97;
        ctx.drawImage(cl.img, cl.x + sway - (sz - cl.img.width) / 2, cl.y - (sz - cl.img.height) / 2, sz, sz * (cl.img.height / cl.img.width));
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = 0.9;
      var bsz = s.branch.img.width * (1 + Math.sin(t * 0.42) * 0.01);
      ctx.drawImage(s.branch.img, s.branch.x, s.branch.y, bsz, bsz);
      ctx.restore();

      // ── Cánh hoa rơi (đổi cảnh thì có thêm cánh ùa lên từ đáy) ──────────
      ctx.save();
      for (var p = 0; p < s.petals.length; p++) {
        var pt = s.petals[p];
        var fall = (pt.y + t * pt.vy) % 1.15 - 0.075;
        var up = burst > 0 ? burst * burst * 0.22 : 0;
        var px = (pt.x + Math.sin(t * pt.sway * 0.5 + pt.phase) * 0.035) * w;
        var py = (fall - up) * h;
        if (py < -min * 0.05 || py > h + min * 0.05) continue;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * pt.spin + pt.phase);
        ctx.globalAlpha = pt.alpha * (0.75 + burst * 0.25) * detail;
        petal(ctx, pt.r, PINK[pt.tint], 0.9);
        ctx.restore();
      }
      ctx.restore();

      // ── Bụi sáng lấp lánh ───────────────────────────────────────────────
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (var k2 = 0; k2 < s.sparks.length; k2++) {
        var sp = s.sparks[k2];
        var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * sp.sp + sp.ph));
        ctx.globalAlpha = tw * (0.5 + burst * 0.5) * detail;
        var r2 = sp.r * (2.6 + burst);
        ctx.drawImage(s.spark, sp.x * w - r2, sp.y * h - r2, r2 * 2, r2 * 2);
      }
      ctx.restore();

      // ── Nắng quét chéo qua trang giấy ───────────────────────────────────
      var sw = (t % SWEEP) / SWEEP;
      if (sw < 0.34) {
        var k3 = sw / 0.34;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.sin(k3 * Math.PI) * 0.5;
        ctx.translate(-w * 0.3 + k3 * w * 1.6, h / 2);
        ctx.rotate(-0.42);
        ctx.drawImage(s.sweep, -s.sweep.width / 2, -s.sweep.height / 2);
        ctx.restore();
      }

      // ── Vừa đổi cảnh: cả trang giấy sáng lên một nhịp ───────────────────
      if (since >= 0 && since < 0.5) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (1 - since / 0.5) * 0.18;
        ctx.fillStyle = '#fff4ec';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  });
})(window);
