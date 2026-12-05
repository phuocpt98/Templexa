/*
 * Mẫu "Trống đồng" — mặt trống đồng Đông Sơn phủ giữa màn hình: sao 14 cánh ở tâm, các vành hoa văn khắc nổi
 * (vòng tròn tiếp tuyến, răng cưa, chữ S nối, chấm tròn) trên nền đồng có gỉ xanh; vành chim hạc vỗ cánh bay vòng
 * quanh mặt trống; ngoài trống có hạc đầu đỏ bay ngang trời và bụi vàng. Vành trong / vành giữa xoay chậm ngược chiều.
 * Mỗi lần đổi cảnh là một "tiếng trống": sao tâm loé sáng, sóng vàng lan ra, mặt trống nảy nhẹ, hạc vỗ cánh mạnh hơn.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.0;
  var TAU = Math.PI * 2;
  var DARK = 'rgba(30, 17, 6, 0.72)';
  var LIGHT = 'rgba(255, 228, 168, 0.36)';
  var GOLD = 'rgba(214, 164, 92, 0.9)';

  // ── Hoa văn khắc nổi (vẽ sẵn, gốc toạ độ ở tâm trống) ─────────────────────
  /** Khắc nổi: vẽ path 3 lần — bóng tối lệch xuống phải, viền sáng lệch lên trái, rồi nét chính */
  function emboss(c, k, path, fill, lw) {
    var layers = [[DARK, k * 0.9], [LIGHT, -k * 0.7], [GOLD, 0]];
    for (var i = 0; i < 3; i++) {
      c.save();
      c.translate(layers[i][1], layers[i][1]);
      c.beginPath();
      path(c);
      if (fill) {
        c.fillStyle = layers[i][0];
        c.fill();
      } else {
        c.strokeStyle = layers[i][0];
        c.lineWidth = lw;
        c.stroke();
      }
      c.restore();
    }
  }

  function rings(c, k, radii, lw) {
    emboss(c, k, function (x) {
      radii.forEach(function (r) {
        x.moveTo(r, 0);
        x.arc(0, 0, r, 0, TAU);
      });
    }, false, lw);
  }

  function hatch(c, k, r1, r2, n, lw) {
    emboss(c, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        x.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        x.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      }
    }, false, lw);
  }

  function zigzag(c, k, r1, r2, n, lw) {
    var d = (r2 - r1) * 0.3;
    emboss(c, k, function (x) {
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i <= n * 2; i++) {
          var a = ((i + pass) / (n * 2)) * TAU;
          var r = i % 2 ? r2 - pass * d : r1 + pass * d;
          if (i) x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          else x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        }
      }
    }, false, lw);
  }

  function dots(c, k, rm, n, rad) {
    emboss(c, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        x.moveTo(Math.cos(a) * rm + rad, Math.sin(a) * rm);
        x.arc(Math.cos(a) * rm, Math.sin(a) * rm, rad, 0, TAU);
      }
    }, true);
  }

  function circleDots(c, k, r1, r2, lw) {
    var rm = (r1 + r2) / 2;
    var br = (r2 - r1) * 0.36;
    var n = Math.max(10, Math.round((TAU * rm) / ((r2 - r1) * 1.05)));
    emboss(c, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        var cx = Math.cos(a) * rm;
        var cy = Math.sin(a) * rm;
        x.moveTo(cx + br, cy);
        x.arc(cx, cy, br, 0, TAU);
      }
    }, false, lw);
    dots(c, k, rm, n, br * 0.28);
  }

  function tangentCircles(c, k, r1, r2, lw) {
    var rm = (r1 + r2) / 2;
    var br = (r2 - r1) * 0.32;
    var n = Math.max(12, Math.round((TAU * rm) / ((r2 - r1) * 1.3)));
    emboss(c, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        var a2 = ((i + 1) / n) * TAU;
        var cx = Math.cos(a) * rm;
        var cy = Math.sin(a) * rm;
        x.moveTo(cx + br, cy);
        x.arc(cx, cy, br, 0, TAU);
        x.moveTo(cx + br * 0.4, cy);
        x.arc(cx, cy, br * 0.4, 0, TAU);
        x.moveTo(Math.cos(a) * (rm + br), Math.sin(a) * (rm + br));
        x.lineTo(Math.cos(a2) * (rm - br), Math.sin(a2) * (rm - br));
      }
    }, false, lw);
  }

  function spiralAt(x, cx, cy, r, start, turns, dir) {
    var steps = Math.ceil(20 * turns);
    for (var i = 0; i <= steps; i++) {
      var q = i / steps;
      var th = start + dir * q * turns * TAU;
      var rr = r * (1 - 0.8 * q);
      if (i) x.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
      else x.moveTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr);
    }
  }

  // Chuỗi chữ S: mỗi chữ S là hai vòng xoắn (gần vành trong và gần vành ngoài, lệch nửa bước) nối bằng nét cong
  function sChain(c, k, r1, r2, lw) {
    var rm = (r1 + r2) / 2;
    var bw = r2 - r1;
    var n = Math.max(10, Math.round((TAU * rm) / (bw * 1.15)));
    var step = TAU / n;
    var rs = bw * 0.2;
    emboss(c, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = (i / n) * TAU;
        var c1 = [Math.cos(a) * (rm - bw * 0.22), Math.sin(a) * (rm - bw * 0.22)];
        var c2 = [Math.cos(a + step / 2) * (rm + bw * 0.22), Math.sin(a + step / 2) * (rm + bw * 0.22)];
        var th1 = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]) + Math.PI / 2;
        var th2 = Math.atan2(c1[1] - c2[1], c1[0] - c2[0]) + Math.PI / 2;
        spiralAt(x, c1[0], c1[1], rs, th1, 1.3, 1);
        spiralAt(x, c2[0], c2[1], rs, th2, 1.3, 1);
        var p1 = [c1[0] + Math.cos(th1) * rs, c1[1] + Math.sin(th1) * rs];
        var p2 = [c2[0] + Math.cos(th2) * rs, c2[1] + Math.sin(th2) * rs];
        x.moveTo(p1[0], p1[1]);
        x.quadraticCurveTo((c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2, p2[0], p2[1]);
      }
    }, false, lw);
  }

  function layerCanvas(size, draw) {
    var cv = E.makeCanvas(size, size);
    var c = cv.getContext('2d');
    c.translate(size / 2, size / 2);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    draw(c);
    return cv;
  }

  // Vành ngoài (đứng yên) gồm cả mặt đồng
  function buildOuter(s) {
    var R = s.R;
    var k = s.k;
    return layerCanvas(Math.ceil(R * 2 + 80 * k), function (c) {
      c.save();
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.shadowColor = 'rgba(0, 0, 0, 0.65)';
      c.shadowBlur = 34 * k;
      c.fillStyle = '#4a2f16';
      c.fill();
      c.restore();
      var g = c.createRadialGradient(-R * 0.22, -R * 0.26, R * 0.05, 0, 0, R);
      g.addColorStop(0, '#b88a4e');
      g.addColorStop(0.45, '#8d6334');
      g.addColorStop(0.8, '#63411f');
      g.addColorStop(1, '#3d2712');
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.fillStyle = g;
      c.fill();

      // gỉ xanh lốm đốm + vệt mòn sáng
      var rand = E.mulberry32(7);
      for (var i = 0; i < 280; i++) {
        var a = rand() * TAU;
        var rr = Math.sqrt(rand()) * R * 0.97;
        var br = R * (0.01 + rand() * 0.045);
        var px = Math.cos(a) * rr;
        var py = Math.sin(a) * rr;
        var pg = c.createRadialGradient(px, py, 0, px, py, br);
        var green = rand() < 0.7;
        pg.addColorStop(0, green ? 'rgba(74, 150, 128, ' + (0.05 + rand() * 0.1).toFixed(3) + ')' : 'rgba(255, 214, 150, 0.08)');
        pg.addColorStop(1, 'rgba(74, 150, 128, 0)');
        c.fillStyle = pg;
        c.fillRect(px - br, py - br, br * 2, br * 2);
      }

      c.beginPath();
      c.arc(0, 0, R * 0.82, 0, TAU);
      c.arc(0, 0, R * 0.6, 0, TAU, true);
      c.fillStyle = 'rgba(28, 16, 6, 0.26)';
      c.fill();

      rings(c, k, [R * 0.6, R * 0.82, R * 0.86, R * 0.9, R * 0.93, R * 0.985], 1.5 * k);
      tangentCircles(c, k, R * 0.82, R * 0.86, 1.1 * k);
      zigzag(c, k, R * 0.865, R * 0.895, 96, 1.1 * k);
      hatch(c, k, R * 0.935, R * 0.98, 240, 1.1 * k);
    });
  }

  // Vành giữa (xoay ngược chiều kim đồng hồ)
  function buildMid(s) {
    var R = s.R;
    var k = s.k;
    return layerCanvas(Math.ceil(R * 1.24), function (c) {
      rings(c, k, [R * 0.34, R * 0.38, R * 0.555], 1.4 * k);
      hatch(c, k, R * 0.345, R * 0.375, 120, 1.1 * k);
      sChain(c, k, R * 0.39, R * 0.545, 1.3 * k);
      dots(c, k, R * 0.578, 96, R * 0.0055);
    });
  }

  // Vành trong (xoay thuận chiều kim đồng hồ)
  function buildInner(s) {
    var R = s.R;
    var k = s.k;
    return layerCanvas(Math.ceil(R * 0.72), function (c) {
      rings(c, k, [R * 0.145, R * 0.2, R * 0.24, R * 0.335], 1.3 * k);
      circleDots(c, k, R * 0.15, R * 0.195, 1 * k);
      zigzag(c, k, R * 0.205, R * 0.235, 40, 1.1 * k);
      tangentCircles(c, k, R * 0.245, R * 0.33, 1.2 * k);
    });
  }

  // Sao 14 cánh ở tâm, xen "lông công" hình chữ V giữa các cánh
  function buildStar(s) {
    var R = s.R;
    var k = s.k;
    var n = 14;
    var r1 = R * 0.142;
    var r0 = R * 0.03;
    return layerCanvas(Math.ceil(R * 0.32), function (c) {
      c.beginPath();
      for (var i = 0; i < n * 2; i++) {
        var a = (i / (n * 2)) * TAU - Math.PI / 2;
        var r = i % 2 ? r0 * 1.7 : r1;
        if (i) c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      var g = c.createRadialGradient(0, 0, 0, 0, 0, r1);
      g.addColorStop(0, '#fff3c8');
      g.addColorStop(0.35, '#f0c070');
      g.addColorStop(1, '#a86c28');
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = DARK;
      c.lineWidth = 1.2 * k;
      c.stroke();
      emboss(c, k, function (x) {
        for (var j = 0; j < n; j++) {
          var a2 = ((j + 0.5) / n) * TAU - Math.PI / 2;
          var spread = (TAU / n) * 0.22;
          var tip = [Math.cos(a2) * r0 * 2.1, Math.sin(a2) * r0 * 2.1];
          x.moveTo(Math.cos(a2 - spread) * r1 * 0.78, Math.sin(a2 - spread) * r1 * 0.78);
          x.lineTo(tip[0], tip[1]);
          x.lineTo(Math.cos(a2 + spread) * r1 * 0.78, Math.sin(a2 + spread) * r1 * 0.78);
        }
      }, false, 1 * k);
      c.beginPath();
      c.arc(0, 0, r0, 0, TAU);
      c.fillStyle = '#fff6d8';
      c.fill();
      c.strokeStyle = DARK;
      c.stroke();
    });
  }

  function buildBackground(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
    g.addColorStop(0, '#3a2816');
    g.addColorStop(0.55, '#1e140b');
    g.addColorStop(1, '#090604');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(function (p) {
      var cg = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], Math.max(w, h) * 0.45);
      cg.addColorStop(0, 'rgba(46, 108, 96, 0.16)');
      cg.addColorStop(1, 'rgba(46, 108, 96, 0)');
      x.fillStyle = cg;
      x.fillRect(0, 0, w, h);
    });
    return c;
  }

  function buildVignette(s) {
    var c = E.makeCanvas(s.w, s.h);
    var x = c.getContext('2d');
    var g = x.createRadialGradient(s.w / 2, s.h / 2, Math.min(s.w, s.h) * 0.42, s.w / 2, s.h / 2, Math.max(s.w, s.h) * 0.8);
    g.addColorStop(0, 'rgba(8, 4, 2, 0)');
    g.addColorStop(1, 'rgba(8, 4, 2, 0.6)');
    x.fillStyle = g;
    x.fillRect(0, 0, s.w, s.h);
    return c;
  }

  // ── Chim hạc ────────────────────────────────────────────────────────────
  /** Một cánh: vai -> mép trước cong -> ngọn -> mép sau răng cưa (lông cánh) quay về thân */
  function wing(c, flap, scale, col, lw, far) {
    var open = 0.3 + 0.7 * (0.5 + 0.5 * flap);
    var sx = 0.06;
    var sy = -0.04;
    var tx = sx - 0.2 * scale - (far ? 0.06 : 0);
    var ty = sy - 0.64 * open * scale - 0.02 + (far ? 0.05 : 0);
    var bx = -0.17;
    var by = -0.02;
    var vx = bx - tx;
    var vy = by - ty;
    var vl = Math.hypot(vx, vy) || 1;
    var px = -vy / vl;
    var py = vx / vl;
    if (px > 0) {
      px = -px;
      py = -py;
    }
    var n = 7;
    var i;
    function outline() {
      c.moveTo(sx, sy);
      c.quadraticCurveTo(sx + 0.08 * scale, (sy + ty) * 0.55, tx, ty);
      for (var j = 1; j <= n; j++) {
        var q0 = (j - 0.5) / n;
        var q1 = j / n;
        c.lineTo(tx + vx * q0 + px * 0.05 * scale, ty + vy * q0 + py * 0.05 * scale);
        c.lineTo(tx + vx * q1, ty + vy * q1);
      }
      c.closePath();
    }
    c.beginPath();
    outline();
    c.fillStyle = far ? col.far : col.body;
    c.fill();
    if (col.tips) {
      c.save();
      c.beginPath();
      outline();
      c.clip();
      c.beginPath();
      c.arc(tx, ty, 0.3 * scale, 0, TAU);
      c.fillStyle = col.tips;
      c.fill();
      c.restore();
    }
    c.beginPath();
    outline();
    c.strokeStyle = col.ink;
    c.lineWidth = lw;
    c.stroke();
    c.beginPath();
    for (i = 1; i < n; i++) {
      var q = i / n;
      c.moveTo(sx * 0.6 + bx * 0.4, (sy + by) / 2);
      c.lineTo(tx + vx * q + px * 0.03, ty + vy * q + py * 0.03);
    }
    c.strokeStyle = col.vein;
    c.lineWidth = lw * 0.7;
    c.stroke();
  }

  var ENGRAVE = {
    body: 'rgba(238, 190, 110, 0.96)', far: 'rgba(150, 98, 46, 0.95)', neck: 'rgba(238, 190, 110, 0.96)',
    tail: 'rgba(238, 190, 110, 0.96)', beak: 'rgba(238, 190, 110, 0.96)', ink: 'rgba(34, 20, 8, 0.85)',
    vein: 'rgba(40, 24, 10, 0.55)', legs: 'rgba(34, 20, 8, 0.85)', tips: null, crown: null
  };
  var SKY = {
    body: '#f6efe2', far: 'rgba(214, 204, 186, 0.95)', neck: '#2a1d14', tail: '#2a1d14', beak: '#d8c08a',
    ink: 'rgba(30, 20, 12, 0.8)', vein: 'rgba(60, 44, 30, 0.3)', legs: '#3a2a1e', tips: '#2a1d14', crown: '#c8322e'
  };

  /** Hạc bay hướng +x; size = đơn vị (thân dài ~1.3 size); flap -1..1; mirror lật để cánh giơ về phía ngược lại */
  function crane(c, x, y, ang, size, flap, col, mirror, lwPx) {
    var lw = lwPx / size;
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.scale(size, mirror ? -size : size);
    c.lineJoin = 'round';
    c.lineCap = 'round';

    wing(c, flap, 0.72, col, lw, true);

    c.beginPath();
    c.moveTo(-0.1, 0.05);
    c.quadraticCurveTo(-0.45, 0.1, -0.8, 0.12);
    c.moveTo(-0.08, 0.06);
    c.quadraticCurveTo(-0.42, 0.13, -0.76, 0.17);
    c.strokeStyle = col.legs;
    c.lineWidth = lw * 1.4;
    c.stroke();

    c.beginPath();
    c.moveTo(-0.2, -0.03);
    c.lineTo(-0.44, -0.01);
    c.lineTo(-0.4, 0.03);
    c.lineTo(-0.2, 0.06);
    c.closePath();
    c.fillStyle = col.tail;
    c.fill();
    c.strokeStyle = col.ink;
    c.lineWidth = lw;
    c.stroke();

    c.beginPath();
    c.ellipse(0.02, 0.01, 0.26, 0.085, -0.06, 0, TAU);
    c.fillStyle = col.body;
    c.fill();
    c.stroke();

    c.beginPath();
    c.moveTo(0.2, -0.05);
    c.bezierCurveTo(0.33, -0.1, 0.45, -0.03, 0.58, -0.05);
    c.lineTo(0.585, -0.005);
    c.bezierCurveTo(0.45, 0.02, 0.33, -0.03, 0.22, 0.04);
    c.closePath();
    c.fillStyle = col.neck;
    c.fill();
    c.stroke();

    c.beginPath();
    c.arc(0.605, -0.025, 0.042, 0, TAU);
    c.fillStyle = col.body;
    c.fill();
    c.stroke();

    c.beginPath();
    c.moveTo(0.64, -0.042);
    c.lineTo(0.92, -0.012);
    c.lineTo(0.64, -0.008);
    c.closePath();
    c.fillStyle = col.beak;
    c.fill();
    c.stroke();

    if (col.crown) {
      c.beginPath();
      c.arc(0.6, -0.056, 0.022, 0, TAU);
      c.fillStyle = col.crown;
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(0.59, -0.06);
      c.quadraticCurveTo(0.5, -0.16, 0.38, -0.17);
      c.strokeStyle = col.ink;
      c.lineWidth = lw * 1.2;
      c.stroke();
    }
    c.beginPath();
    c.arc(0.617, -0.03, 0.009, 0, TAU);
    c.fillStyle = '#120a06';
    c.fill();

    wing(c, flap, 1, col, lw, false);
    c.restore();
  }

  function drawRotated(c, img, ang) {
    c.save();
    c.rotate(ang);
    c.drawImage(img, -img.width / 2, -img.height / 2);
    c.restore();
  }

  E.define('trong-dong', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      s.k = u / 19.2;
      s.R = s.portrait ? w * 0.6 : h * 0.6;
      s.cx = w / 2;
      s.cy = h / 2;
      s.bg = buildBackground(s);
      s.vignette = buildVignette(s);
      s.outer = buildOuter(s);
      s.mid = buildMid(s);
      s.inner = buildInner(s);
      s.star = buildStar(s);
      s.starGlow = E.glow(s.R * 0.34, [[0, 'rgba(255, 240, 190, 0.95)'], [0.3, 'rgba(255, 190, 90, 0.4)'], [1, 'rgba(255, 150, 60, 0)']]);
      s.sheen = E.glow(s.R * 0.62, [[0, 'rgba(255, 222, 160, 0.55)'], [0.5, 'rgba(255, 186, 100, 0.12)'], [1, 'rgba(255, 170, 90, 0)']]);
      s.mote = E.glow(10, [[0, 'rgba(255, 244, 210, 1)'], [0.3, 'rgba(255, 210, 130, 0.5)'], [1, 'rgba(255, 190, 100, 0)']]);

      s.sky = s.portrait
        ? [{ y: 0.07, v: 0.05, off: 0.1, size: 8, dir: 1, ph: 0 }, { y: 0.12, v: 0.038, off: 0.6, size: 6.4, dir: 1, ph: 1.7 }, { y: 0.92, v: 0.045, off: 0.3, size: 7.2, dir: -1, ph: 3.1 }]
        : [{ y: 0.1, v: 0.028, off: 0.1, size: 9, dir: 1, ph: 0 }, { y: 0.19, v: 0.022, off: 0.55, size: 7, dir: 1, ph: 1.7 }, { y: 0.9, v: 0.025, off: 0.3, size: 8, dir: -1, ph: 3.1 }];

      s.motes = [];
      var n = Math.round((s.portrait ? 50 : 70) * Math.sqrt((w * h) / (1920 * 1080)));
      for (var i = 0; i < n; i++) {
        s.motes.push({ x: rand() * w, y: rand() * h, v: u * (0.3 + rand() * 0.8), amp: u * (1 + rand() * 3), sf: 0.2 + rand() * 0.5, r: u * (0.25 + rand() * 0.6), tw: 0.8 + rand() * 2.4, ph: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var k = s.k;
      var R = s.R;
      var i;
      ctx.drawImage(s.bg, 0, 0);

      // nhịp trống: beat giảm dần sau mỗi lần đổi cảnh, waves = các sóng đang lan
      var beat = 0;
      var waves = [];
      for (i = 0; i < ev.drops.length; i++) {
        var dt = t - ev.drops[i];
        if (dt < 0 || dt > 3) continue;
        beat = Math.max(beat, Math.exp(-dt * 2.2));
        if (dt < 1.8) waves.push(dt / 1.8);
      }

      ctx.save();
      ctx.translate(s.cx, s.cy);
      var bump = 1 + 0.014 * beat * Math.cos(Math.min(1, (1 - beat) * 6) * Math.PI * 0.5);
      ctx.scale(bump, bump);
      drawRotated(ctx, s.outer, 0);
      drawRotated(ctx, s.mid, -t * 0.012);
      drawRotated(ctx, s.inner, t * 0.02);

      // vành chim hạc bay ngược chiều kim đồng hồ
      var count = 10;
      var rc = R * 0.71;
      var orbit = -t * 0.045;
      for (i = 0; i < count; i++) {
        var a = orbit + (i / count) * TAU;
        var flap = Math.sin(t * 2.4 + i * 0.9) * (1 + 0.5 * beat);
        crane(ctx, Math.cos(a) * rc, Math.sin(a) * rc, a - Math.PI / 2, R * 0.165, Math.max(-1.2, Math.min(1.2, flap)), ENGRAVE, true, 1.3 * k);
      }

      // sao tâm + quầng sáng thở / loé khi có tiếng trống
      ctx.globalCompositeOperation = 'lighter';
      var gs = s.starGlow.width * (1 + 0.5 * beat);
      ctx.globalAlpha = Math.min(1, 0.32 + 0.08 * Math.sin(t * 1.4) + 0.65 * beat);
      ctx.drawImage(s.starGlow, -gs / 2, -gs / 2, gs, gs);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      drawRotated(ctx, s.star, t * 0.03);

      // ánh sáng lướt trên mặt đồng
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.985, 0, TAU);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.16;
      var sa = t * 0.13;
      var ss = s.sheen.width;
      ctx.drawImage(s.sheen, Math.cos(sa) * R * 0.45 - ss / 2, Math.sin(sa) * R * 0.45 - ss / 2, ss, ss);
      ctx.restore();
      ctx.restore();

      // sóng vàng lan ra từ tâm
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < waves.length; i++) {
        var q = waves[i];
        var e = 1 - Math.pow(1 - q, 3);
        for (var ring = 0; ring < 2; ring++) {
          var qq = Math.max(0, e - ring * 0.12);
          ctx.beginPath();
          ctx.arc(s.cx, s.cy, R * (0.15 + 1.1 * qq), 0, TAU);
          ctx.strokeStyle = 'rgba(255, 206, 120, ' + (Math.pow(1 - q, 1.4) * (ring ? 0.25 : 0.5)).toFixed(3) + ')';
          ctx.lineWidth = (1 - q) * (ring ? 4 : 9) * k;
          ctx.stroke();
        }
      }

      // bụi vàng
      var motes = Math.round(s.motes.length * ev.detail);
      for (i = 0; i < motes; i++) {
        var m = s.motes[i];
        var my = ((m.y - t * m.v) % h + h) % h;
        var mx = m.x + m.amp * Math.sin(t * m.sf + m.ph);
        var ma = 0.25 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * m.tw + m.ph), 2);
        var msz = m.r * 3;
        ctx.globalAlpha = ma;
        ctx.drawImage(s.mote, mx - msz / 2, my - msz / 2, msz, msz);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // hạc đầu đỏ bay ngang trời
      for (i = 0; i < s.sky.length; i++) {
        var b = s.sky[i];
        var size = u * b.size;
        var L = size * 1.4;
        var span = w + L * 2;
        var run = (t * w * b.v + b.off * span) % span;
        var bx = b.dir > 0 ? run - L : w + L - run;
        var by = h * b.y + Math.sin(t * 0.4 + b.ph) * u * 1.2;
        var sflap = Math.sin(t * 1.6 + b.ph);
        crane(ctx, bx, by, b.dir > 0 ? 0.04 * Math.sin(t * 0.8 + b.ph) : Math.PI, size, sflap, SKY, b.dir < 0, 1.1 * k);
      }

      ctx.drawImage(s.vignette, 0, 0);
    }
  });
})();
