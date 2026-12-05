/*
 * Mẫu slide ảnh "Truyện tranh" (user đặt hàng 2026-09-30) — một trang truyện tranh đang được lật:
 * giấy ngà cũ có lưới chấm bán sắc (halftone), khung ô truyện viền mực dày vẽ hơi run tay, mảnh giấy xé dán băng
 * keo, bong bóng thoại, và những vệt tốc độ loé lên mỗi khi sang cảnh mới.
 *
 * Nhân vật vẽ THẲNG BẰNG CODE theo lối truyện tranh (viền mực dày, mảng màu phẳng): chú rể, cô dâu, đôi nhẫn
 * cưới và bó hoa — không dùng ảnh nên đổi cỡ màn hình bao nhiêu cũng nét.
 *
 * Bảy bố cục ảnh, đều là cách bày một TRANG TRUYỆN:
 *   khung-truyen (1)  một ô truyện lớn, bong bóng thoại ghi tên cô dâu chú rể
 *   giay-xe (1)       ảnh trên mảnh giấy xé, bốn góc dán băng keo, hơi rung như giấy thật
 *   hai-khung (2)     hai ô cạnh nhau, rãnh trắng ở giữa như trang truyện
 *   trang-3-khung (3) một ô lớn trên, hai ô nhỏ dưới
 *   trang-4-khung (4) lưới 2×2, mỗi ô vào lệch nhịp nhau
 *   dan-trang (5)     một ô lớn + bốn ô nhỏ xếp quanh
 *   bang-truyen (6)   sáu ô kín trang, vào theo thứ tự đọc truyện
 *
 * Mọi chuyển động tính thẳng từ thời gian nên trang chiếu, khung xem trước và video tải về giống hệt nhau.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var hash = K.hash;
  var enter = K.enter;
  var leave = K.leave;
  var lerp = K.lerp;
  var clamp01 = K.clamp01;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;

  var INK = '#221f2b';
  var RED = '#e2453c';
  var GOLD = '#f2b52e';
  var PAPER = '#f6edda';

  /** Bật ra rồi lắc nhẹ về chỗ — nhịp "đóng dấu" của ô truyện */
  function pop(k) {
    k = clamp01(k);
    return 1 + 2.4 * Math.pow(1 - k, 2) * Math.sin(k * 7.2);
  }

  // ── Nét vẽ ──────────────────────────────────────────────────────────────
  /* Một cạnh vẽ hơi run tay. KHÔNG gọi moveTo ở đây — phải nối tiếp cạnh trước thành MỘT đường khép kín,
     không thì fill() và clip() nhận bốn đường rời nhau và cho ra vùng gần như rỗng (ảnh biến mất). */
  function shakyEdge(ctx, x1, y1, x2, y2, wob, seed) {
    var n = 6;
    for (var i = 1; i <= n; i++) {
      var k = i / n;
      var nx = lerp(x1, x2, k);
      var ny = lerp(y1, y2, k);
      if (i < n) {
        nx += (hash(seed + i * 1.7) - 0.5) * wob;
        ny += (hash(seed + i * 3.1) - 0.5) * wob;
      }
      ctx.lineTo(nx, ny);
    }
  }

  /** Khung ô truyện: hình chữ nhật vẽ tay, bốn cạnh đều hơi run — một đường khép kín duy nhất */
  function panelPath(ctx, x, y, w, h, wob, seed) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    shakyEdge(ctx, x, y, x + w, y, wob, seed);
    shakyEdge(ctx, x + w, y, x + w, y + h, wob, seed + 11);
    shakyEdge(ctx, x + w, y + h, x, y + h, wob, seed + 23);
    shakyEdge(ctx, x, y + h, x, y, wob, seed + 37);
    ctx.closePath();
  }

  /** Mép giấy xé: răng cưa ngẫu nhiên nhưng cố định theo seed */
  function tornPath(ctx, x, y, w, h, bite, seed) {
    var step = Math.max(6, Math.min(w, h) / 14);
    ctx.beginPath();
    var i = 0;
    function edge(x1, y1, x2, y2) {
      var len = Math.hypot(x2 - x1, y2 - y1);
      var n = Math.max(3, Math.round(len / step));
      var nx = (y2 - y1) / len;
      var ny = -(x2 - x1) / len;
      for (var j = 0; j <= n; j++) {
        var k = j / n;
        var d = (hash(seed + (i++) * 2.3) - 0.45) * bite;
        var px = lerp(x1, x2, k) + nx * d;
        var py = lerp(y1, y2, k) + ny * d;
        if (j === 0 && i === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    }
    edge(x, y, x + w, y);
    edge(x + w, y, x + w, y + h);
    edge(x + w, y + h, x, y + h);
    edge(x, y + h, x, y);
    ctx.closePath();
  }

  /** Bong bóng thoại: bầu dục vẽ tay + đuôi nhọn chỉ xuống */
  function bubblePath(ctx, cx, cy, w, h, tail) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU);
    if (tail) {
      var tx = cx + tail * w * 0.18;
      ctx.moveTo(tx - w * 0.07, cy + h * 0.42);
      ctx.lineTo(tx + tail * w * 0.12, cy + h * 0.78);
      ctx.lineTo(tx + w * 0.07, cy + h * 0.44);
      ctx.closePath();
    }
  }

  /**
   * Screentone: tấm lưới chấm đều dùng để phủ lên ảnh cho ra chất in truyện.
   * Dựng 1 lần rồi lặp bằng createPattern — vẽ từng chấm mỗi khung hình thì tốn CPU vô ích.
   */
  function buildTone(R, dot, gap) {
    var c = K.makeCanvas(gap, gap);
    var g = c.getContext('2d');
    g.fillStyle = INK;
    g.beginPath();
    g.arc(gap / 2, gap / 2, dot, 0, TAU);
    g.fill();
    return c;
  }

  /** Ngôi sao nổ — mảng nền giật gân sau ô ảnh chính */
  function burstPath(ctx, cx, cy, r, spikes, seed) {
    ctx.beginPath();
    var n = spikes * 2;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU - Math.PI / 2;
      var rr = i % 2 ? r * (0.58 + 0.12 * hash(seed + i)) : r * (0.94 + 0.14 * hash(seed + i * 2.3));
      var x = cx + Math.cos(a) * rr;
      var y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /** Vạch chuyển động bên cạnh nhân vật — cho thấy đang nhún nhảy */
  function motionLines(ctx, x, y, s, side, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      ctx.lineWidth = Math.max(1.2, s * 0.055);
      var yy = y - s * (0.45 - i * 0.42);
      var len = s * (0.55 + i * 0.16);
      ctx.beginPath();
      ctx.moveTo(x + side * s * 0.78, yy);
      ctx.lineTo(x + side * (s * 0.78 + len), yy);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Băng keo dán góc ảnh */
  function tape(ctx, x, y, w, h, rot, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(255, 244, 205, .9)';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(34, 31, 43, .28)';
    ctx.lineWidth = Math.max(1, h * 0.08);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Vệt tốc độ toả ra từ một điểm — dấu hiệu nhận ra ngay của truyện tranh */
  function speedLines(ctx, cx, cy, far, count, alpha, spin, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var a = (i / count) * TAU + spin;
      var r0 = far * (0.34 + 0.26 * hash(seed + i * 3.7));
      var r1 = far * (0.78 + 0.5 * hash(seed + i * 5.3));
      ctx.lineWidth = far * 0.004 * (0.6 + hash(seed + i * 7.1) * 1.8);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Nhân vật vẽ bằng code (lối truyện tranh: viền mực dày, mảng màu phẳng) ──
  function inked(ctx, u, lw) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.4, u * (lw || 0.26));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  }

  /** Mặt cười chung cho cả hai nhân vật */
  function face(ctx, s, blink) {
    ctx.fillStyle = INK;
    if (blink) {
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(-s * 0.26, -s * 0.03); ctx.lineTo(-s * 0.1, -s * 0.03);
      ctx.moveTo(s * 0.1, -s * 0.03); ctx.lineTo(s * 0.26, -s * 0.03);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, -s * 0.03, s * 0.055, s * 0.075, 0, 0, TAU);
      ctx.ellipse(s * 0.18, -s * 0.03, s * 0.055, s * 0.075, 0, 0, TAU);
      ctx.fill();
    }
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.arc(0, s * 0.06, s * 0.15, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
    // má hồng
    ctx.fillStyle = 'rgba(226, 69, 60, .35)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.3, s * 0.08, s * 0.07, s * 0.045, 0, 0, TAU);
    ctx.ellipse(s * 0.3, s * 0.08, s * 0.07, s * 0.045, 0, 0, TAU);
    ctx.fill();
  }

  /** Chú rể: tóc rẽ ngôi, vest đen, nơ đỏ */
  function groom(ctx, x, y, s, t) {
    var bob = Math.sin(t * 1.6) * s * 0.03;
    ctx.save();
    ctx.translate(x, y + bob);
    inked(ctx, s, 0.055);
    // thân + vest
    ctx.fillStyle = '#2b2735';
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, s * 1.5);
    ctx.quadraticCurveTo(-s * 0.58, s * 0.62, 0, s * 0.5);
    ctx.quadraticCurveTo(s * 0.58, s * 0.62, s * 0.62, s * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // áo sơ mi
    ctx.fillStyle = '#fdf8ec';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.53);
    ctx.lineTo(0, s * 1.5);
    ctx.lineTo(s * 0.2, s * 0.53);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // nơ
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(-s * 0.17, s * 0.66); ctx.lineTo(-s * 0.02, s * 0.74); ctx.lineTo(-s * 0.17, s * 0.82);
    ctx.closePath();
    ctx.moveTo(s * 0.17, s * 0.66); ctx.lineTo(s * 0.02, s * 0.74); ctx.lineTo(s * 0.17, s * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // đầu
    ctx.fillStyle = '#ffe2c4';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.52, s * 0.56, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // tóc
    ctx.fillStyle = '#2b2735';
    ctx.beginPath();
    ctx.moveTo(-s * 0.53, -s * 0.08);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.66, 0, -s * 0.58);
    ctx.quadraticCurveTo(s * 0.52, -s * 0.66, s * 0.53, -s * 0.06);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.34, s * 0.06, -s * 0.26);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.2, -s * 0.53, -s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    face(ctx, s, Math.sin(t * 1.9) > 0.96);
    ctx.restore();
  }

  /** Cô dâu: tóc dài, voan cưới, váy trắng */
  function bride(ctx, x, y, s, t) {
    var bob = Math.sin(t * 1.6 + 1) * s * 0.03;
    ctx.save();
    ctx.translate(x, y + bob);
    inked(ctx, s, 0.055);
    // voan bay phía sau
    ctx.fillStyle = 'rgba(253, 248, 236, .62)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.36);
    ctx.quadraticCurveTo(-s * (1.25 + Math.sin(t * 1.1) * 0.08), s * 0.5, -s * 0.72, s * 1.5);
    ctx.lineTo(s * 0.72, s * 1.5);
    ctx.quadraticCurveTo(s * (1.25 - Math.sin(t * 1.1) * 0.08), s * 0.5, s * 0.4, -s * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // váy
    ctx.fillStyle = '#fdf8ec';
    ctx.beginPath();
    ctx.moveTo(-s * 0.66, s * 1.5);
    ctx.quadraticCurveTo(-s * 0.36, s * 0.66, 0, s * 0.5);
    ctx.quadraticCurveTo(s * 0.36, s * 0.66, s * 0.66, s * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // đầu
    ctx.fillStyle = '#ffe2c4';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.5, s * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // tóc dài hai bên
    ctx.fillStyle = '#3a2a2a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.51, -s * 0.06);
    ctx.quadraticCurveTo(-s * 0.52, -s * 0.66, 0, -s * 0.58);
    ctx.quadraticCurveTo(s * 0.52, -s * 0.66, s * 0.51, -s * 0.06);
    ctx.quadraticCurveTo(s * 0.62, s * 0.5, s * 0.44, s * 0.62);
    ctx.quadraticCurveTo(s * 0.4, s * 0.05, s * 0.2, -s * 0.2);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.06, -s * 0.2, -s * 0.2);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.05, -s * 0.44, s * 0.62);
    ctx.quadraticCurveTo(-s * 0.62, s * 0.5, -s * 0.51, -s * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // vòng hoa trên đầu
    ctx.fillStyle = GOLD;
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * s * 0.17, -s * 0.5 + Math.abs(i) * s * 0.05, s * 0.06, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    face(ctx, s, Math.sin(t * 1.9 + 2) > 0.96);
    ctx.restore();
  }

  /** Đôi nhẫn cưới lồng nhau, có tia sáng nhấp nháy */
  function rings(ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.9) * 0.08);
    inked(ctx, s, 0.16);
    ctx.strokeStyle = INK;
    [[-s * 0.3, GOLD], [s * 0.3, '#ffd977']].forEach(function (r, i) {
      ctx.beginPath();
      ctx.arc(r[0], 0, s * 0.52, 0, TAU);
      ctx.lineWidth = Math.max(2.5, s * 0.2);
      ctx.strokeStyle = r[1];
      ctx.stroke();
      ctx.lineWidth = Math.max(1.4, s * 0.075);
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.arc(r[0], 0, s * 0.62, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r[0], 0, s * 0.42, 0, TAU);
      ctx.stroke();
      if (i === 1) {
        // viên đá trên nhẫn cô dâu
        ctx.fillStyle = '#bfe6ff';
        ctx.beginPath();
        ctx.moveTo(r[0], -s * 0.95);
        ctx.lineTo(r[0] + s * 0.2, -s * 0.66);
        ctx.lineTo(r[0], -s * 0.44);
        ctx.lineTo(r[0] - s * 0.2, -s * 0.66);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    });
    // tia sáng
    var tw = 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 3);
    ctx.globalAlpha = tw;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, s * 0.06);
    [[s * 0.95, -s * 0.8], [-s * 1.05, s * 0.55]].forEach(function (p, i) {
      var r2 = s * (0.28 + i * 0.06) * tw;
      ctx.beginPath();
      ctx.moveTo(p[0] - r2, p[1]); ctx.lineTo(p[0] + r2, p[1]);
      ctx.moveTo(p[0], p[1] - r2); ctx.lineTo(p[0], p[1] + r2);
      ctx.stroke();
    });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Bó hoa cưới */
  function bouquet(ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 1.2) * 0.05);
    inked(ctx, s, 0.1);
    // cuống
    ctx.strokeStyle = '#4b7a44';
    ctx.lineWidth = Math.max(2, s * 0.13);
    [-0.22, 0, 0.22].forEach(function (d) {
      ctx.beginPath();
      ctx.moveTo(d * s * 0.7, s * 0.2);
      ctx.lineTo(d * s * 1.5, s * 1.15);
      ctx.stroke();
    });
    // lá
    ctx.fillStyle = '#5c8f51';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, s * 0.06);
    [[-0.7, 0.2, -0.7], [0.7, 0.18, 0.7]].forEach(function (l) {
      ctx.save();
      ctx.translate(l[0] * s, l[1] * s);
      ctx.rotate(l[2]);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.16, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // hoa
    var FLOWERS = [[0, -0.34, 1], [-0.52, -0.06, 0.82], [0.52, -0.08, 0.86], [-0.24, -0.62, 0.72], [0.26, -0.6, 0.76]];
    FLOWERS.forEach(function (f, i) {
      var r = s * 0.3 * f[2];
      var col = i % 2 ? '#fdf8ec' : RED;
      ctx.save();
      ctx.translate(f[0] * s, f[1] * s);
      ctx.rotate(t * 0.3 + i);
      ctx.fillStyle = col;
      for (var p = 0; p < 5; p++) {
        var a = (p / 5) * TAU;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.5, r * 0.36, a, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // dây ruy băng
    ctx.strokeStyle = RED;
    ctx.lineWidth = Math.max(2, s * 0.1);
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.75);
    ctx.quadraticCurveTo(0, s * 0.95, s * 0.2, s * 0.75);
    ctx.stroke();
    ctx.restore();
  }

  // ── Nền dựng sẵn ────────────────────────────────────────────────────────
  function buildPaper(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = PAPER;
    g.fillRect(0, 0, W, H);
    // vết ố + sợi giấy — để nhỏ và nhạt thôi, to quá thì trông như giấy bẩn chứ không ra giấy in
    for (var i = 0; i < 220; i++) {
      g.globalAlpha = 0.012 + 0.026 * hash(i * 3.3);
      g.fillStyle = i % 3 ? '#c9b086' : '#8d7550';
      var r = R.u * (0.4 + 1.8 * hash(i * 5.7));
      g.beginPath();
      g.ellipse(hash(i * 2.1) * W, hash(i * 7.9) * H, r, r * (0.3 + hash(i * 9.1)), hash(i) * TAU, 0, TAU);
      g.fill();
    }
    // lưới chấm bán sắc ở hai góc — dấu hiệu của trang truyện in
    g.globalAlpha = 1;
    var dot = R.u * 0.42;
    var gap = R.u * 1.35;
    [[0, 0, 1, 1], [W, H, -1, -1]].forEach(function (corner, ci) {
      for (var y = 0; y < H * 0.42; y += gap) {
        for (var x = 0; x < W * 0.36; x += gap) {
          var k = 1 - Math.hypot(x / (W * 0.36), y / (H * 0.42));
          if (k <= 0) continue;
          g.globalAlpha = 0.3 * k;
          g.fillStyle = ci ? RED : INK;
          g.beginPath();
          g.arc(corner[0] + x * corner[2], corner[1] + y * corner[3], dot * k, 0, TAU);
          g.fill();
        }
      }
    });
    g.globalAlpha = 1;
    return c;
  }

  /** Mảnh giấy xé trôi lững lờ ở nền */
  function scrap(ctx, R, i, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var w = u * (9 + 13 * hash(i * 3.1));
    var h = w * (0.34 + 0.3 * hash(i * 5.9));
    var sp = 0.25 + hash(i * 7.3) * 0.5;
    var y = H * 1.1 - ((wall * u * sp * 1.1 + hash(i * 11.7) * H * 1.4) % (H * 1.4));
    var x = hash(i * 2.7) * W + Math.sin(wall * 0.4 + i) * u * 3;
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * hash(i * 13.1);
    ctx.translate(x, y);
    ctx.rotate(Math.sin(wall * 0.5 + i * 2.1) * 0.5);
    tornPath(ctx, -w / 2, -h / 2, w, h, u * 0.5, i * 17);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(226, 69, 60, .5)' : 'rgba(255, 252, 240, .92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 31, 43, .3)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Ảnh vào một ô truyện: viền mực dày + bóng đổ cứng + góc bán sắc */
  function panelPhoto(ctx, R, slot, x, y, w, h, kb, alpha, seed) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    // bóng đổ cứng (không mờ) — đúng kiểu in truyện
    ctx.fillStyle = 'rgba(34, 31, 43, .3)';
    panelPath(ctx, x + u * 0.7, y + u * 0.8, w, h, u * 0.22, seed);
    ctx.fill();
    ctx.save();
    panelPath(ctx, x, y, w, h, u * 0.22, seed);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    // screentone: lưới chấm mực phủ lên ảnh, đậm dần về một góc — chất in truyện tranh
    if (R.tone) {
      var grad = ctx.createLinearGradient(x, y, x + w * 0.85, y + h);
      grad.addColorStop(0, 'rgba(0, 0, 0, .2)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, .05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      /* Rất nhẹ thôi: screentone là để ảnh CÓ CHẤT IN, không phải để che ảnh.
         Phủ đậm thì ảnh cưới thật biến thành tấm lưới, nhìn không ra mặt ai. */
      ctx.globalAlpha = alpha * 0.17;
      ctx.fillStyle = R.tone;
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    inked(ctx, u, 0.5);
    panelPath(ctx, x, y, w, h, u * 0.22, seed);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Bong bóng thoại ghi tên cô dâu chú rể */
  function nameBubble(ctx, R, cx, cy, alpha, maxW, tail) {
    var names = K.coupleNames(R.data);
    if (!names || alpha <= 0.01) return 0;
    var u = R.u;
    var layer = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 3.6 : 3.3), color: INK, maxWidth: maxW * 0.78 });
    var bw = layer.width + u * 5;
    var bh = layer.height + u * 4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fffdf4';
    bubblePath(ctx, cx, cy, bw, bh, tail || 0);
    ctx.fill();
    inked(ctx, u, 0.3);
    bubblePath(ctx, cx, cy, bw, bh, tail || 0);
    ctx.stroke();
    ctx.restore();
    K.put(ctx, layer, cx, cy, alpha);
    return bh;
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  /** Tờ giấy trắng đặt dưới các ô: rãnh giữa hai ô mới đọc ra là "trang truyện" chứ không phải ô trôi trên nền */
  function pageUnder(ctx, R, boxes, alpha) {
    if (alpha <= 0.02) return;
    var u = R.u;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    boxes.forEach(function (b) {
      x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]);
    });
    var m = u * 1.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(34, 31, 43, .22)';
    tornPath(ctx, x0 - m + u * 0.7, y0 - m + u * 0.9, (x1 - x0) + m * 2, (y1 - y0) + m * 2, u * 0.55, 777);
    ctx.fill();
    tornPath(ctx, x0 - m, y0 - m, (x1 - x0) + m * 2, (y1 - y0) + m * 2, u * 0.55, 777);
    ctx.fillStyle = '#fffdf4';
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Vẽ một lưới ô truyện: mỗi ô vào lệch nhịp nhau, có vệt tốc độ lúc ô đầu bật ra */
  function grid(ctx, R, s, lt, dur, boxes) {
    var out = leave(lt, dur, 1.05);
    var u = R.u;
    pageUnder(ctx, R, boxes, Math.min(1, enter(lt, 0, 0.5) * 1.6) * out);
    boxes.forEach(function (b, i) {
      var slot = s.slots[i];
      if (!slot) return;
      var e = enter(lt, 0.12 + i * 0.16, 0.9);
      var a = Math.min(1, e * 1.5) * out;
      if (a <= 0.01) return;
      var cx = b[0] + b[2] / 2;
      var cy = b[1] + b[3] / 2;
      var k = pop(clamp01((lt - 0.12 - i * 0.16) / 0.9));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(lerp(0.82, 1, easeOut(e)) * (1 + (k - 1) * 0.06), lerp(0.82, 1, easeOut(e)) * (1 + (k - 1) * 0.06));
      ctx.rotate((hash(slot.index + i * 3) - 0.5) * 0.03);
      ctx.translate(-cx, -cy);
      panelPhoto(ctx, R, slot, b[0], b[1], b[2], b[3], K.kenBurns(slot.index + i, lt, dur, 0.07), a, slot.index * 7 + i);
      ctx.restore();
      if (e < 0.55) {
        speedLines(ctx, cx, cy, Math.max(b[2], b[3]) * 0.9, 18, (1 - e / 0.55) * 0.6 * out, i, slot.index + i);
        // tia nổ nhỏ ở góc ô, như tiếng "tách" của trang truyện
        var pk = 1 - e / 0.55;
        ctx.save();
        ctx.globalAlpha = pk * out;
        burstPath(ctx, b[0] + b[2] * 0.06, b[1] + b[3] * 0.08, u * 2.6 * pk, 9, slot.index * 3 + i);
        ctx.fillStyle = i % 2 ? GOLD : RED;
        ctx.fill();
        inked(ctx, u, 0.18);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    });
  }

  var LAYOUTS = {
    /* MỘT Ô TRUYỆN: ảnh lớn giữa trang, bong bóng thoại ghi tên */
    'khung-truyen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.85 : 1.45), W * (P ? 0.8 : 0.6), H * (P ? 0.52 : 0.64));
      var e = enter(lt, 0.1, 0.95);
      var out = leave(lt, dur, 1.05);
      var a = Math.min(1, e * 1.5) * out;
      var cx = W / 2;
      var cy = H * (P ? 0.42 : 0.44);
      var k = pop(clamp01((lt - 0.1) / 0.95));
      // mảng sao nổ phía sau ô — thứ khiến trang đọc ra "truyện tranh" ngay lập tức
      var bk = Math.min(1, e * 1.3) * out;
      ctx.save();
      ctx.globalAlpha = bk * 0.9;
      burstPath(ctx, cx, cy, Math.max(box.w, box.h) * (0.63 + 0.025 * Math.sin(lt * 2.2)), 18, slot.index * 11);
      ctx.fillStyle = '#fff6df';
      ctx.fill();
      inked(ctx, u, 0.3);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
      speedLines(ctx, cx, cy, Math.max(W, H) * 0.5, 34, Math.max(0, 1 - lt / 0.9) * 0.5 * out, lt * 0.4, slot.index);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(lerp(0.84, 1, easeOut(e)) * (1 + (k - 1) * 0.05), lerp(0.84, 1, easeOut(e)) * (1 + (k - 1) * 0.05));
      ctx.translate(-cx, -cy);
      panelPhoto(ctx, R, slot, cx - box.w / 2, cy - box.h / 2, box.w, box.h,
        K.kenBurns(slot.index, lt, dur, 0.08), a, slot.index * 5);
      ctx.restore();
      nameBubble(ctx, R, cx, cy + box.h / 2 + u * (P ? 6 : 5.4), enter(lt, 1, 0.8) * out, box.w, -1);
    },

    /* MẢNH GIẤY XÉ: ảnh trên giấy xé, bốn góc dán băng keo */
    'giay-xe': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.88 : 1.4), W * (P ? 0.74 : 0.55), H * (P ? 0.48 : 0.6));
      var pad = u * 2.2;
      var e = enter(lt, 0.1, 1.1);
      var out = leave(lt, dur, 1.05);
      var a = Math.min(1, e * 1.4) * out;
      if (a <= 0.01) return;
      var cx = W / 2;
      var cy = H * (P ? 0.44 : 0.46);
      var sway = Math.sin(lt * 1.3) * 0.012;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      ctx.rotate(sway + (1 - easeOut(e)) * 0.08);
      ctx.scale(lerp(0.88, 1, easeOut(e)), lerp(0.88, 1, easeOut(e)));
      // mảnh giấy
      var pw = box.w + pad * 2;
      var ph = box.h + pad * 2 + u * 2.6;
      ctx.fillStyle = 'rgba(34, 31, 43, .26)';
      tornPath(ctx, -pw / 2 + u * 0.6, -ph / 2 + u * 0.8, pw, ph, u * 0.75, slot.index * 3);
      ctx.fill();
      tornPath(ctx, -pw / 2, -ph / 2, pw, ph, u * 0.75, slot.index * 3);
      ctx.fillStyle = '#fffdf3';
      ctx.fill();
      // ảnh
      ctx.save();
      panelPath(ctx, -box.w / 2, -ph / 2 + pad, box.w, box.h, u * 0.18, slot.index * 9);
      ctx.clip();
      var img = R.image(slot.file);
      if (img) K.drawCover(ctx, img, -box.w / 2, -ph / 2 + pad, box.w, box.h, K.kenBurns(slot.index + 2, lt, dur, 0.07));
      else K.drawBlank(ctx, R, -box.w / 2, -ph / 2 + pad, box.w, box.h, slot);
      ctx.restore();
      inked(ctx, u, 0.26);
      panelPath(ctx, -box.w / 2, -ph / 2 + pad, box.w, box.h, u * 0.18, slot.index * 9);
      ctx.stroke();
      // băng keo hai góc
      tape(ctx, -pw / 2 + u * 0.6, -ph / 2 + u * 0.6, u * 7, u * 2.2, -0.68, a);
      tape(ctx, pw / 2 - u * 0.6, -ph / 2 + u * 0.6, u * 7, u * 2.2, 0.68, a);
      // chú thích viết tay dưới ảnh
      var names = K.coupleNames(R.data);
      if (names) {
        var cap = R.text({ text: names, font: R.fonts.body, size: u * 2.1, italic: true, color: INK, maxWidth: box.w * 0.92 });
        K.put(ctx, cap, 0, ph / 2 - u * 1.5, enter(lt, 0.8, 0.8) * out);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },

    /* HAI Ô CẠNH NHAU */
    'hai-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var g = u * 1.8;
      var boxes = P
        ? [[W * 0.12, H * 0.15, W * 0.76, H * 0.33], [W * 0.12, H * 0.15 + H * 0.33 + g, W * 0.76, H * 0.33]]
        : [[W * 0.08, H * 0.16, W * 0.41, H * 0.6], [W * 0.08 + W * 0.41 + g, H * 0.16, W * 0.41, H * 0.6]];
      grid(ctx, R, s, lt, dur, boxes);
    },

    /* TRANG 3 Ô: một ô lớn trên, hai ô nhỏ dưới */
    'trang-3-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var g = u * 1.7;
      var x = W * 0.08;
      var w = W * 0.84;
      var y = H * 0.13;
      var hTop = H * 0.4;
      var hBot = H * 0.3;
      grid(ctx, R, s, lt, dur, [
        [x, y, w, hTop],
        [x, y + hTop + g, (w - g) / 2, hBot],
        [x + (w - g) / 2 + g, y + hTop + g, (w - g) / 2, hBot]
      ]);
    },

    /* TRANG 4 Ô: lưới 2×2 */
    'trang-4-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var g = u * 1.7;
      var x = W * 0.09;
      var w = W * 0.82;
      var y = H * 0.14;
      var h = H * 0.68;
      var cw = (w - g) / 2;
      var ch = (h - g) / 2;
      grid(ctx, R, s, lt, dur, [
        [x, y, cw, ch], [x + cw + g, y, cw, ch],
        [x, y + ch + g, cw, ch], [x + cw + g, y + ch + g, cw, ch]
      ]);
    },

    /* DÀN TRANG: một ô lớn + bốn ô nhỏ */
    'dan-trang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var g = u * 1.6;
      var x = W * 0.08;
      var w = W * 0.84;
      var y = H * 0.13;
      var h = H * 0.7;
      var boxes;
      if (P) {
        var rh = (h - g * 2) / 3;
        boxes = [
          [x, y, w, rh * 1.35],
          [x, y + rh * 1.35 + g, (w - g) / 2, rh * 0.82], [x + (w - g) / 2 + g, y + rh * 1.35 + g, (w - g) / 2, rh * 0.82],
          [x, y + rh * 2.17 + g * 2, (w - g) / 2, rh * 0.82], [x + (w - g) / 2 + g, y + rh * 2.17 + g * 2, (w - g) / 2, rh * 0.82]
        ];
      } else {
        var bw = w * 0.52;
        var sw = w - bw - g;
        var sh = (h - g) / 2;
        boxes = [
          [x, y, bw, h],
          [x + bw + g, y, (sw - g) / 2, sh], [x + bw + g + (sw - g) / 2 + g, y, (sw - g) / 2, sh],
          [x + bw + g, y + sh + g, (sw - g) / 2, sh], [x + bw + g + (sw - g) / 2 + g, y + sh + g, (sw - g) / 2, sh]
        ];
      }
      grid(ctx, R, s, lt, dur, boxes);
    },

    /* BĂNG TRUYỆN: sáu ô kín trang, vào theo thứ tự đọc */
    'bang-truyen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var g = u * 1.5;
      var x = W * 0.07;
      var w = W * 0.86;
      var y = H * 0.12;
      var h = H * 0.72;
      var cols = P ? 2 : 3;
      var rows = P ? 3 : 2;
      var cw = (w - g * (cols - 1)) / cols;
      var ch = (h - g * (rows - 1)) / rows;
      var boxes = [];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) boxes.push([x + c * (cw + g), y + r * (ch + g), cw, ch]);
      }
      grid(ctx, R, s, lt, dur, boxes);
    }
  };

  K.define('truyen-tranh', {
    ink: INK,
    inkSoft: '#5a5366',
    accent: RED,
    accentDeep: '#b62f28',
    line: '34, 31, 43',
    metal: [[0, '#2f2b3a'], [0.5, '#221f2b'], [1, '#3a3446']],
    shine: '255, 250, 235',
    textHalo: 'rgba(246, 237, 218, .9)',
    paper: '#fffdf3',
    paperStroke: 'rgba(34, 31, 43, .55)',
    printRadius: 0,
    blank: '#e7dcc4',
    blankLine: '34, 31, 43',
    blankText: '60, 54, 72',
    blankLabel: '92, 84, 110',
    shadow: 'rgba(34, 31, 43, .45)',
    shadowAlpha: 0.32,
    portraitShadowAlpha: 0.38,
    mark: 'diamond',
    portrait: 'circle',
    vignette: '120, 104, 70',
    wash: '246, 237, 218',

    layouts: LAYOUTS,

    layout: function (R) {
      R.paperBg = buildPaper(R);
      // screentone dựng 1 lần rồi lặp — mỗi khung hình chỉ tô một hình chữ nhật
      var probe = K.makeCanvas(1, 1).getContext('2d');
      R.tone = probe.createPattern(buildTone(R, Math.max(0.8, R.u * 0.115), Math.max(3, Math.round(R.u * 0.52))), 'repeat');
    },

    background: function (ctx, R, wall) {
      ctx.drawImage(R.paperBg, 0, 0);
      var n = R.count(R.preview ? 5 : 10);
      for (var i = 0; i < n; i++) scrap(ctx, R, i, wall);
    },

    frame: function (ctx, R) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var m = u * 2.4;
      ctx.save();
      inked(ctx, u, 0.5);
      panelPath(ctx, m, m, W - m * 2, H - m * 2, u * 0.3, 991);
      ctx.stroke();
      // số trang trong vòng tròn ở góc dưới phải, như trang truyện in
      ctx.fillStyle = '#fffdf3';
      ctx.beginPath();
      ctx.arc(W - m - u * 3, H - m - u * 3, u * 1.9, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      var no = R.text({ text: '❤', font: R.fonts.body, size: u * 1.9, color: RED });
      K.put(ctx, no, W - m - u * 3, H - m - u * 3, 1);
    },

    /* Nhân vật xuất hiện ở các cảnh CHỮ — chỗ có khoảng trống, không đè lên ảnh */
    decorate: {
      opening: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var e = enter(lt, 0.9, 1.1);
        var out = leave(lt, dur, 1);
        var a = e * out;
        if (a <= 0.01) return;
        var sc = u * (P ? 6.2 : 7.4);
        var y = H * (P ? 0.78 : 0.72);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(0, (1 - easeOut(e)) * u * 6);
        var gx = W * (P ? 0.19 : 0.13);
        var bx = W * (P ? 0.81 : 0.87);
        var mv = Math.pow(Math.abs(Math.sin(lt * 1.6)), 3) * 0.75;
        motionLines(ctx, gx, y, sc, -1, mv * a);
        motionLines(ctx, bx, y, sc, 1, mv * a);
        groom(ctx, gx, y, sc, lt);
        bride(ctx, bx, y, sc, lt);
        rings(ctx, W / 2, H * (P ? 0.16 : 0.13), u * (P ? 3 : 3.4), lt);
        ctx.restore();
        ctx.globalAlpha = 1;
      },
      couple: function (ctx, R, s, lt, dur) {
        var a = enter(lt, 1.1, 1) * leave(lt, dur, 1);
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        rings(ctx, R.W / 2, R.H * (R.portrait ? 0.5 : 0.48), R.u * (R.portrait ? 2.6 : 3), lt);
        ctx.restore();
        ctx.globalAlpha = 1;
      },
      date: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var a = enter(lt, 0.8, 1) * leave(lt, dur, 1);
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        bouquet(ctx, W * (R.portrait ? 0.19 : 0.12), H * 0.74, u * (R.portrait ? 4.6 : 5.2), lt);
        rings(ctx, W * (R.portrait ? 0.81 : 0.88), H * 0.74, u * (R.portrait ? 3.4 : 3.8), lt);
        ctx.restore();
        ctx.globalAlpha = 1;
      },
      thanks: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var a = enter(lt, 1, 1.1) * leave(lt, dur, 1);
        if (a <= 0.01) return;
        /* Đứng hai MÉP trang, không đứng giữa: cảnh cảm ơn có tên cô dâu chú rể ở dưới cùng,
           để nhân vật vào giữa là che mất tên. */
        var sc = u * (R.portrait ? 5.2 : 6.2);
        ctx.save();
        ctx.globalAlpha = a;
        groom(ctx, W * (R.portrait ? 0.17 : 0.12), H * (R.portrait ? 0.78 : 0.72), sc, lt);
        bride(ctx, W * (R.portrait ? 0.83 : 0.88), H * (R.portrait ? 0.78 : 0.72), sc, lt);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  });
})(window);
