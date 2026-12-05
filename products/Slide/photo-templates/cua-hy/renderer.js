/*
 * Mẫu slide ảnh "Cửa Hỷ" (cua-hy) — tông đỏ son ngày cưới, hiệu ứng mở cửa.
 * Cảnh mở đầu: đôi cánh cửa sơn son đinh vàng, chữ 囍 chia đôi trên hai cánh, mở ra theo phối cảnh cùng luồng sáng ấm;
 * lời cảm ơn cuối slide cửa khép lại nên slide lặp liền mạch. Nền đỏ nhung in chìm chữ 囍, dải lụa đỏ và cầu hoa trên
 * cạnh trên, tua vàng đung đưa. Theo đợt (đồng hồ liên tục): bong bóng bay lên rồi vỡ, trái tim bay, sao lấp lánh.
 * Bố cục ảnh riêng (khớp 'layouts' của cua-hy trong lib/album.php):
 *   cua-hy (1)      ảnh sau đôi cánh cửa nhỏ gắn chữ Hỷ, cửa mở ra
 *   mo-cua (1)      ảnh tràn màn hình sau đôi cánh cửa lớn
 *   trang-tron (1)  cửa sổ trăng tròn: ảnh mở dần từ tâm, vành song cửa xoay
 *   cau-doi (2)     đôi câu đối cuộn mở từ trên xuống, chữ Hỷ treo giữa
 *   trai-tim (3)    ảnh trái tim ở giữa bung ra kèm tim nhỏ, hai ảnh tròn bay lên
 *   treo-khung (4)  bốn khung ảnh rơi xuống treo trên thanh vàng, đung đưa
 *   cong-cuoi (5)   cổng cưới: ảnh vòm giữa hai cột, bảng Hỷ trên mái, bốn ảnh tròn hai bên
 * Chữ 囍 cùng hình học với photo-templates/co-dien-do (kiểu cắt giấy, lưới 23.4 × 23.6).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;
  var hash = K.hash;

  var GOLD = [[0, '#9c6a1c'], [0.3, '#e9bd5c'], [0.5, '#fff0bd'], [0.7, '#d59a31'], [1, '#95641a']];

  function gold(g, x0, y0, x1, y1) {
    var grad = g.createLinearGradient(x0, y0, x1, y1);
    GOLD.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    return grad;
  }

  function easeOutBack(k) {
    k = clamp01(k) - 1;
    return 1 + 2.7 * k * k * k + 1.7 * k * k;
  }

  /** Chữ 囍 kiểu cắt giấy trong khung vuông góc trên trái (x, y), cao `size` — tô bằng fill('nonzero') */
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

  /** Chữ 囍 căn giữa tại (cx, cy), cao `size` */
  function hyAt(c, cx, cy, size) {
    hyPath(c, cx - size * 23.4 / 23.6 / 2, cy - size / 2, size);
  }

  // ── Hình vẽ sẵn (không phụ thuộc khung hình) ────────────────────────────
  /** Bong bóng xà phòng: lòng trong, viền ánh cầu vồng, chấm sáng */
  function buildBubble(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var r = m - 2;
    var body = g.createRadialGradient(m, m, r * 0.55, m, m, r);
    body.addColorStop(0, 'rgba(255, 255, 255, .03)');
    body.addColorStop(0.8, 'rgba(255, 214, 226, .14)');
    body.addColorStop(1, 'rgba(255, 236, 200, .42)');
    g.fillStyle = body;
    g.beginPath();
    g.arc(m, m, r, 0, TAU);
    g.fill();
    var rim = g.createLinearGradient(0, 0, size, size);
    rim.addColorStop(0, 'rgba(255, 190, 220, .75)');
    rim.addColorStop(0.35, 'rgba(255, 238, 170, .7)');
    rim.addColorStop(0.65, 'rgba(180, 236, 255, .65)');
    rim.addColorStop(1, 'rgba(230, 190, 255, .7)');
    g.strokeStyle = rim;
    g.lineWidth = Math.max(1.2, size * 0.022);
    g.beginPath();
    g.arc(m, m, r - g.lineWidth / 2, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(255, 255, 255, .85)';
    g.beginPath();
    g.ellipse(m - r * 0.42, m - r * 0.45, r * 0.2, r * 0.1, -0.75, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .45)';
    g.beginPath();
    g.arc(m + r * 0.45, m + r * 0.5, r * 0.07, 0, TAU);
    g.fill();
    return c;
  }

  /** Trái tim bóng: đỏ son / hồng / vàng, viền sáng + vệt bóng */
  function buildHeart(size, tones) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var body = g.createRadialGradient(m * 0.8, m * 0.7, 0, m, m, size * 0.62);
    body.addColorStop(0, tones[0]);
    body.addColorStop(0.55, tones[1]);
    body.addColorStop(1, tones[2]);
    K.heartPath(g, m, m, size * 0.86, size * 0.8);
    g.fillStyle = body;
    g.fill();
    g.strokeStyle = tones[3];
    g.lineWidth = Math.max(1, size * 0.03);
    g.stroke();
    g.fillStyle = 'rgba(255, 255, 255, .55)';
    g.beginPath();
    g.ellipse(m - size * 0.17, m - size * 0.16, size * 0.1, size * 0.055, -0.6, 0, TAU);
    g.fill();
    return c;
  }

  /** Sao lấp lánh 4 cánh vàng trắng */
  function buildStar(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var core = g.createRadialGradient(m, m, 0, m, m, m * 0.55);
    core.addColorStop(0, 'rgba(255, 253, 240, 1)');
    core.addColorStop(0.4, 'rgba(255, 222, 150, .6)');
    core.addColorStop(1, 'rgba(255, 200, 110, 0)');
    g.fillStyle = core;
    g.fillRect(0, 0, size, size);
    g.fillStyle = 'rgba(255, 244, 205, .95)';
    [[1, 0.075], [0.075, 1]].forEach(function (s) {
      g.beginPath();
      g.moveTo(m - m * s[0], m);
      g.lineTo(m, m - m * s[1]);
      g.lineTo(m + m * s[0], m);
      g.lineTo(m, m + m * s[1]);
      g.closePath();
      g.fill();
    });
    return c;
  }

  /** Huy hiệu tròn: vành vàng đôi, đĩa đỏ son, chữ 囍 vàng */
  function buildMedal(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    g.fillStyle = gold(g, 0, 0, size, size);
    g.beginPath();
    g.arc(m, m, m - 1, 0, TAU);
    g.fill();
    var disc = g.createRadialGradient(m * 0.8, m * 0.75, 0, m, m, m * 0.86);
    disc.addColorStop(0, '#d8222f');
    disc.addColorStop(1, '#7d0913');
    g.fillStyle = disc;
    g.beginPath();
    g.arc(m, m, m * 0.86, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(255, 226, 150, .9)';
    g.lineWidth = Math.max(1, size * 0.012);
    g.beginPath();
    g.arc(m, m, m * 0.78, 0, TAU);
    g.stroke();
    g.beginPath();
    hyAt(g, m, m, size * 0.46);
    g.fillStyle = gold(g, m * 0.5, m * 0.5, m * 1.5, m * 1.5);
    g.fill();
    return c;
  }

  /** Đinh tán vàng hình vòm */
  function buildStud(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var body = g.createRadialGradient(m * 0.7, m * 0.65, 0, m, m, m);
    body.addColorStop(0, '#fff6d0');
    body.addColorStop(0.35, '#f1c35e');
    body.addColorStop(0.8, '#9a6417');
    body.addColorStop(1, 'rgba(80, 30, 5, 0)');
    g.fillStyle = body;
    g.beginPath();
    g.arc(m, m, m, 0, TAU);
    g.fill();
    return c;
  }

  // ── Hình vẽ sẵn theo khung hình ─────────────────────────────────────────
  /** Nền đỏ nhung: sáng ở giữa, tối dần ra mép, chữ 囍 in chìm xếp so le */
  function buildBase(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var big = Math.hypot(W, H);
    var bg = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.48, big * 0.62);
    bg.addColorStop(0, '#b8131f');
    bg.addColorStop(0.45, '#8a0b17');
    bg.addColorStop(1, '#3a0307');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    var step = u * 9;
    var size = u * 3;
    g.beginPath();
    for (var row = 0, y = step * 0.5; y < H + step; y += step * 0.866, row++) {
      for (var x = (row % 2 ? step / 2 : 0); x < W + step; x += step) hyAt(g, x, y, size);
    }
    g.fillStyle = 'rgba(255, 200, 120, .05)';
    g.fill();
    // nếp nhung dọc rất mờ
    for (var i = 0; i < 14; i++) {
      var fx = hash(i * 3.3 + 0.4) * W;
      var fw = u * (4 + hash(i * 1.7) * 10);
      var fold = g.createLinearGradient(fx - fw, 0, fx + fw, 0);
      fold.addColorStop(0, 'rgba(0, 0, 0, 0)');
      fold.addColorStop(0.5, hash(i * 5.1) < 0.5 ? 'rgba(255, 120, 120, .035)' : 'rgba(30, 0, 0, .08)');
      fold.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = fold;
      g.fillRect(fx - fw, 0, fw * 2, H);
    }
    var vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, big * 0.6);
    vig.addColorStop(0, 'rgba(30, 0, 4, 0)');
    vig.addColorStop(1, 'rgba(30, 0, 4, .55)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Cầu hoa lụa đỏ: ba vòng cánh hình bầu dục hướng ra ngoài, mép cánh sáng, vòng trong đè vòng ngoài */
  function flowerBall(g, cx, cy, r) {
    var base = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    base.addColorStop(0, '#8e0914');
    base.addColorStop(1, '#4f030a');
    g.fillStyle = base;
    g.beginPath();
    g.arc(cx, cy, r * 0.95, 0, TAU);
    g.fill();
    [[0.6, 11, 0.4, 0.27], [0.36, 8, 0.33, 0.22], [0.14, 5, 0.24, 0.17]].forEach(function (ring, k) {
      for (var i = 0; i < ring[1]; i++) {
        var a = (i / ring[1]) * TAU + k * 0.37;
        var pw = r * ring[2];
        var ph = r * ring[3];
        g.save();
        g.translate(cx + Math.cos(a) * r * ring[0], cy + Math.sin(a) * r * ring[0]);
        g.rotate(a);
        var petal = g.createLinearGradient(-pw, 0, pw, 0);
        petal.addColorStop(0, '#7a0611');
        petal.addColorStop(0.55, '#d6222e');
        petal.addColorStop(1, '#ff8a86');
        g.fillStyle = petal;
        g.beginPath();
        g.ellipse(0, 0, pw, ph, 0, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(80, 0, 8, .35)';
        g.lineWidth = Math.max(1, r * 0.02);
        g.stroke();
        g.restore();
      }
    });
    g.fillStyle = gold(g, cx - r * 0.15, cy - r * 0.15, cx + r * 0.15, cy + r * 0.15);
    g.beginPath();
    g.arc(cx, cy, r * 0.12, 0, TAU);
    g.fill();
    var gloss = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 0, cx - r * 0.35, cy - r * 0.4, r * 0.7);
    gloss.addColorStop(0, 'rgba(255, 220, 210, .35)');
    gloss.addColorStop(1, 'rgba(255, 220, 210, 0)');
    g.fillStyle = gloss;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
  }

  /**
   * Khung trên cùng: viền vàng đôi, góc hoa văn, dải lụa đỏ võng hai nhịp ở cạnh trên, cầu hoa giữa + hai dải đuôi.
   * Trả về điểm treo tua (đáy hai nhịp lụa) để vẽ tua đung đưa trực tiếp.
   */
  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.3;
    g.strokeStyle = gold(g, 0, 0, W, H);
    g.lineWidth = Math.max(1.5, u * 0.22);
    g.strokeRect(m, m, W - m * 2, H - m * 2);
    g.lineWidth = Math.max(1, u * 0.08);
    g.strokeRect(m + u * 0.7, m + u * 0.7, W - (m + u * 0.7) * 2, H - (m + u * 0.7) * 2);
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (q) {
      g.save();
      g.translate(q[0], q[1]);
      g.scale(q[2], q[3]);
      g.fillStyle = g.strokeStyle;
      g.lineWidth = Math.max(1, u * 0.12);
      g.beginPath();
      g.arc(0, 0, u * 3.2, 0, Math.PI / 2);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 2.2, 0, Math.PI / 2);
      g.stroke();
      K.markShape(g, 'heart', u * 1.1, u * 1.1, u * 0.55, g.strokeStyle);
      g.restore();
    });
    // dải lụa: hai nhịp võng từ hai góc trên về giữa
    var sag = u * 5.2;
    var mid = W / 2;
    var tassels = [];
    [-1, 1].forEach(function (side) {
      var x0 = side < 0 ? 0 : W;
      var qx = lerp(x0, mid, 0.5);
      var drape = g.createLinearGradient(0, 0, 0, sag + u * 2);
      drape.addColorStop(0, '#6d0510');
      drape.addColorStop(0.55, '#c4151f');
      drape.addColorStop(1, '#8c0b16');
      g.fillStyle = drape;
      g.beginPath();
      g.moveTo(x0, -u);
      g.quadraticCurveTo(qx, sag * 2 + u * 2.4, mid, u * 1.2);
      g.lineTo(mid, -u);
      g.closePath();
      g.fill();
      // nếp gấp
      g.strokeStyle = 'rgba(255, 120, 120, .28)';
      g.lineWidth = Math.max(1, u * 0.12);
      for (var f = 1; f <= 3; f++) {
        g.beginPath();
        g.moveTo(x0, -u + f * u * 0.2);
        g.quadraticCurveTo(qx, sag * 2 - f * u * 1.1, mid, u * 0.6 - f * u * 0.25);
        g.stroke();
      }
      g.strokeStyle = gold(g, x0, 0, mid, sag);
      g.lineWidth = Math.max(1.2, u * 0.2);
      g.beginPath();
      g.moveTo(x0, -u);
      g.quadraticCurveTo(qx, sag * 2 + u * 2.4, mid, u * 1.2);
      g.stroke();
      // tua treo gần góc (giữa nhịp lụa đè lên khung ảnh / thanh treo của các bố cục)
      var tt = 0.17;
      tassels.push({
        x: (1 - tt) * (1 - tt) * x0 + 2 * (1 - tt) * tt * qx + tt * tt * mid,
        y: (1 - tt) * (1 - tt) * -u + 2 * (1 - tt) * tt * (sag * 2 + u * 2.4) + tt * tt * u * 1.2 - u * 0.2
      });
    });
    [-1, 1].forEach(function (side) {
      g.fillStyle = '#b3121e';
      g.beginPath();
      g.moveTo(mid + side * u * 0.6, u * 2);
      g.quadraticCurveTo(mid + side * u * 2.6, u * 5, mid + side * u * 1.8, u * 7.6);
      g.lineTo(mid + side * u * 0.6, u * 7.2);
      g.quadraticCurveTo(mid + side * u * 1.4, u * 5, mid, u * 2.6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(245, 200, 110, .9)';
      g.lineWidth = Math.max(1, u * 0.08);
      g.stroke();
    });
    flowerBall(g, mid, u * 2.2, u * 3);
    R.tasselPoints = tassels;
    return c;
  }

  // ── Đôi cánh cửa ────────────────────────────────────────────────────────
  /** Cả đôi cửa trên 1 canvas w × h: nửa trái = cánh trái, nửa phải = cánh phải (chữ 囍 nằm vắt qua khe giữa) */
  function buildDoors(R, w, h) {
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var half = w / 2;
    var s = Math.min(half, h);
    var lac = g.createLinearGradient(0, 0, 0, h);
    lac.addColorStop(0, '#7a0913');
    lac.addColorStop(0.45, '#ad151f');
    lac.addColorStop(1, '#650610');
    g.fillStyle = lac;
    g.fillRect(0, 0, w, h);
    // vân gỗ dọc
    for (var i = 0; i < 60; i++) {
      g.fillStyle = hash(i * 2.1) < 0.5 ? 'rgba(40, 0, 0, .07)' : 'rgba(255, 110, 100, .045)';
      g.fillRect(hash(i * 7.7 + 0.3) * w, 0, Math.max(1, s * (0.002 + hash(i * 3.9) * 0.006)), h);
    }
    var stud = buildStud(64);
    [0, half].forEach(function (x0, side) {
      var pad = s * 0.06;
      g.strokeStyle = gold(g, x0, 0, x0 + half, h);
      g.lineWidth = Math.max(1.5, s * 0.018);
      g.strokeRect(x0 + pad, pad, half - pad * 2, h - pad * 2);
      // hai ô ván nổi trên / dưới
      [[0.1, 0.34], [0.66, 0.9]].forEach(function (band) {
        var px = x0 + pad * 2.2;
        var pw = half - pad * 4.4;
        var py = h * band[0];
        var ph = h * (band[1] - band[0]);
        var panel = g.createLinearGradient(px, py, px + pw, py + ph);
        panel.addColorStop(0, 'rgba(255, 120, 110, .1)');
        panel.addColorStop(1, 'rgba(30, 0, 0, .22)');
        g.fillStyle = panel;
        g.fillRect(px, py, pw, ph);
        g.lineWidth = Math.max(1, s * 0.008);
        g.strokeRect(px, py, pw, ph);
        // đinh tán vàng 3 × 3
        var sr = Math.max(2, s * 0.03);
        for (var row = 0; row < 3; row++) {
          for (var col = 0; col < 3; col++) {
            var sx = px + pw * (0.2 + col * 0.3);
            var sy = py + ph * (0.2 + row * 0.3);
            g.drawImage(stud, sx - sr, sy - sr, sr * 2, sr * 2);
          }
        }
      });
      // vòng cửa ngay cạnh huy hiệu 囍, ngang tâm huy hiệu
      var rr = s * 0.07;
      var gapR = Math.min(half * 0.62, h * 0.2) + rr * 2.4;
      var rx = side ? half + gapR : half - gapR;
      var ry = h * 0.47 + rr;
      g.fillStyle = gold(g, rx - rr, ry - rr, rx + rr, ry + rr);
      g.beginPath();
      g.arc(rx, ry - rr * 0.9, rr * 0.45, 0, TAU);
      g.fill();
      g.strokeStyle = g.fillStyle;
      g.lineWidth = Math.max(1.5, rr * 0.22);
      g.beginPath();
      g.arc(rx, ry, rr, 0, TAU);
      g.stroke();
    });
    // khe giữa + nẹp vàng
    g.fillStyle = 'rgba(25, 0, 0, .6)';
    g.fillRect(half - Math.max(1, s * 0.006), 0, Math.max(2, s * 0.012), h);
    // huy hiệu 囍 vắt qua khe
    var mr = Math.min(half * 0.62, h * 0.2);
    var medal = buildMedal(Math.ceil(mr * 2));
    g.drawImage(medal, half - mr, h * 0.47 - mr, mr * 2, mr * 2);
    return c;
  }

  /** Đôi cửa theo kích thước (cache nhỏ theo khung hình) */
  function doorsFor(R, w, h) {
    var key = Math.round(w) + 'x' + Math.round(h);
    var hit = R.doorCache.get(key);
    if (!hit) {
      if (R.doorCache.size > 6) R.doorCache.clear();
      hit = buildDoors(R, Math.round(w), Math.round(h));
      R.doorCache.set(key, hit);
    }
    return hit;
  }

  /**
   * Vẽ đôi cửa trong khung (x, y, w, h), open 0 (đóng) → 1 (mở hết). Mỗi cánh quay quanh bản lề ở mép ngoài, vào phía
   * trong: cắt thành lát dọc, lát càng xa bản lề càng thấp (phối cảnh), tối dần theo góc mở. Luồng sáng ấm lọt qua khe.
   */
  function drawDoors(ctx, R, img, x, y, w, h, open, alpha) {
    if (alpha <= 0.004) return;
    var p = easeInOut(open);
    var ang = p * 1.42;
    var half = w / 2;
    var cx = x + half;
    var cy = y + h / 2;
    var depth = Math.max(w, h) * 3;
    var N = Math.max(20, Math.min(64, Math.round(w / 28))); // đủ lát để mép trên / dưới không răng cưa
    var cos = Math.cos(ang);
    var sin = Math.sin(ang);
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    if (p > 0.001 && p < 1) {
      // luồng sáng từ khe cửa
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
      glow.addColorStop(0, 'rgba(255, 226, 170, ' + (0.28 * Math.sin(Math.PI * p)).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.fillRect(x - w * 0.1, y - h * 0.1, w * 1.2, h * 1.2);
      ctx.globalCompositeOperation = 'source-over';
    }
    [-1, 1].forEach(function (side) {
      var hinge = side < 0 ? x : x + w;
      var dir = -side; // cánh trái trải sang phải, cánh phải trải sang trái
      var px = function (k) {
        var persp = depth / (depth + k * half * sin);
        return { x: cx + (hinge + dir * k * half * cos - cx) * persp, s: persp };
      };
      var prev = px(0);
      var quad = [];
      for (var i = 0; i < N; i++) {
        var next = px((i + 1) / N);
        var sMid = (prev.s + next.s) / 2;
        var hh = h * sMid;
        var srcX = side < 0 ? (i / N) * half : w - ((i + 1) / N) * half;
        var dx = Math.min(prev.x, next.x);
        var dw = Math.abs(next.x - prev.x) + 0.6;
        if (dw > 0.3) ctx.drawImage(img, srcX, 0, half / N, h, dx, cy - hh / 2, dw, hh);
        if (!i) quad.push([prev.x, cy - (h * prev.s) / 2], [prev.x, cy + (h * prev.s) / 2]);
        if (i === N - 1) quad.push([next.x, cy + (h * next.s) / 2], [next.x, cy - (h * next.s) / 2]);
        prev = next;
      }
      if (sin > 0.01) {
        ctx.fillStyle = 'rgba(25, 0, 3, ' + (sin * 0.55).toFixed(3) + ')';
        ctx.beginPath();
        quad.forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
        ctx.closePath();
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // ── Hiệu ứng theo đợt: bong bóng → trái tim → lấp lánh ─────────────────
  var CYCLE = 21;

  /** Mức che mặt ảnh: phần giữa khung hình mờ hơn để không đè lên ảnh */
  function edgeFade(R, x) {
    return lerp(0.5, 1, Math.min(1, Math.abs(x - R.W / 2) / (R.W * 0.45)));
  }

  function bursts(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var phase = ((wall % CYCLE) + CYCLE) % CYCLE;
    ctx.save();
    // bong bóng bay lên, lắc nhẹ, tới đỉnh thì phồng to rồi vỡ
    if (phase < 8) {
      for (var i = 0; i < 18; i++) {
        var life = 3.4 + hash(i * 1.9) * 1.8;
        var age = phase - hash(i * 4.3) * 4;
        if (age <= 0 || age >= life) continue;
        var k = age / life;
        var bx = W * (0.04 + hash(i * 7.1) * 0.92) + Math.sin(age * 1.7 + i) * u * 2.2;
        var by = H * 1.04 - k * H * (0.55 + hash(i * 2.7) * 0.4);
        var pop = clamp01((k - 0.9) / 0.1);
        var bs = u * (1.5 + hash(i * 3.3) * 2.3) * (1 + pop * 0.35);
        ctx.globalAlpha = clamp01(age / 0.4) * (1 - pop) * edgeFade(R, bx);
        ctx.drawImage(R.bubble, bx - bs, by - bs, bs * 2, bs * 2);
      }
    }
    // trái tim bay lên xoay nghiêng
    if (phase > 7 && phase < 15.5) {
      for (var j = 0; j < 16; j++) {
        var hl = 3.8 + hash(j * 2.3) * 1.6;
        var ha = phase - 7 - hash(j * 5.7) * 4;
        if (ha <= 0 || ha >= hl) continue;
        var hk = ha / hl;
        var hx = W * (0.05 + hash(j * 8.9) * 0.9) + Math.sin(ha * 1.3 + j * 2) * u * 3;
        var hy = H * 1.05 - hk * H * (0.6 + hash(j * 1.3) * 0.35);
        var hs = u * (1.1 + hash(j * 6.1) * 1.4);
        ctx.globalAlpha = clamp01(ha / 0.5) * clamp01((hl - ha) / 0.8) * edgeFade(R, hx);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(Math.sin(ha * 1.6 + j) * 0.35);
        ctx.drawImage(R.hearts[j % R.hearts.length], -hs, -hs, hs * 2, hs * 2);
        ctx.restore();
      }
    }
    // lấp lánh: đợt sao bừng sáng khắp khung hình
    ctx.globalCompositeOperation = 'lighter';
    var burst = phase > 14.5 ? clamp01((phase - 14.5) / 0.8) * clamp01((CYCLE - phase) / 1.2) : 0;
    for (var s = 0; s < 22; s++) {
      var tw = Math.pow(Math.max(0, Math.sin(wall * (1.2 + hash(s * 2.9) * 1.6) + s * 3.1)), 10);
      var level = s < 6 ? 0.55 : burst; // vài sao luôn lấp lánh nhẹ, số còn lại chỉ bừng lên theo đợt
      if (tw * level < 0.03) continue;
      var ss = u * (1.4 + hash(s * 4.4) * 2) * (0.5 + tw * 0.7);
      var sx = W * (0.05 + hash(s * 9.3) * 0.9);
      ctx.globalAlpha = tw * level;
      ctx.drawImage(R.star, sx - ss, H * (0.08 + hash(s * 3.7) * 0.84) - ss, ss * 2, ss * 2);
    }
    ctx.restore();
  }

  /** Sao lấp lánh đơn (cộng sáng) */
  function sparkle(ctx, R, x, y, size, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp01(alpha);
    ctx.drawImage(R.star, x - size, y - size, size * 2, size * 2);
    ctx.restore();
  }

  /** Tua vàng đỏ treo dưới nhịp lụa, đung đưa */
  function tassel(ctx, R, x, y, wall, i) {
    var u = R.u;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(wall * 1.1 + i * 2.4) * 0.12);
    ctx.fillStyle = '#e8b54f';
    ctx.beginPath();
    ctx.arc(0, u * 0.5, u * 0.55, 0, TAU);
    ctx.fill();
    var cord = ctx.createLinearGradient(0, u, 0, u * 5.5);
    cord.addColorStop(0, '#d2182a');
    cord.addColorStop(1, 'rgba(160, 10, 24, .2)');
    ctx.fillStyle = cord;
    ctx.beginPath();
    ctx.moveTo(-u * 0.45, u * 1);
    ctx.lineTo(u * 0.45, u * 1);
    ctx.lineTo(u * 0.9, u * 5.4);
    ctx.lineTo(-u * 0.9, u * 5.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gold(ctx, -u * 0.5, 0, u * 0.5, 0);
    ctx.fillRect(-u * 0.55, u * 1.3, u * 1.1, u * 0.35);
    ctx.restore();
  }

  function medal(ctx, R, cx, cy, r, alpha, rot) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(R.medal, -r, -r, r * 2, r * 2);
    ctx.restore();
  }

  // ── Khung ảnh sơn son thếp vàng ─────────────────────────────────────────
  function shapePath(ctx, shape, cx, cy, w, h) {
    if (shape === 'circle') K.ellipsePath(ctx, cx, cy, w, h);
    else if (shape === 'heart') K.heartPath(ctx, cx, cy, w, h);
    else if (shape === 'arch') K.archPath(ctx, cx, cy, w, h);
    else K.roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(w, h) * 0.05);
  }

  /**
   * o: { cx, cy, w, h (phần ảnh), shape: rect | circle | heart | arch, slot, kb, alpha, scale, rot }
   * -> { ow, oh } kích thước ngoài cả viền
   */
  function lacquerFrame(ctx, R, o) {
    var u = R.u;
    var band = Math.max(u * 0.55, Math.min(o.w, o.h) * (o.shape === 'heart' ? 0.05 : 0.038));
    var ow = o.w + band * 2;
    var oh = o.h + band * 2;
    if (o.alpha <= 0.004) return { ow: ow, oh: oh };
    ctx.save();
    ctx.translate(o.cx, o.cy);
    if (o.rot) ctx.rotate(o.rot);
    if (o.scale != null && o.scale !== 1) ctx.scale(Math.max(0.001, o.scale), Math.max(0.001, o.scale));
    ctx.globalAlpha = clamp01(o.alpha) * 0.8;
    ctx.drawImage(R.shadow, -ow * 0.8, -oh * 0.8 + oh * 0.04, ow * 1.6, oh * 1.6);
    ctx.globalAlpha = clamp01(o.alpha);
    var lac = ctx.createLinearGradient(0, -oh / 2, 0, oh / 2);
    lac.addColorStop(0, '#b51822');
    lac.addColorStop(1, '#6e0711');
    shapePath(ctx, o.shape, 0, 0, ow, oh);
    ctx.fillStyle = lac;
    ctx.fill();
    ctx.strokeStyle = gold(ctx, -ow / 2, -oh / 2, ow / 2, oh / 2);
    ctx.lineWidth = Math.max(1.5, band * 0.3);
    ctx.stroke();
    ctx.save();
    shapePath(ctx, o.shape, 0, 0, o.w, o.h);
    ctx.clip();
    var img = o.slot && R.image(o.slot.file);
    if (img) K.drawCover(ctx, img, -o.w / 2, -o.h / 2, o.w, o.h, o.kb);
    else K.drawBlank(ctx, R, -o.w / 2, -o.h / 2, o.w, o.h, o.slot);
    ctx.restore();
    ctx.lineWidth = Math.max(1, u * 0.08);
    shapePath(ctx, o.shape, 0, 0, o.w + band * 0.55, o.h + band * 0.55);
    ctx.stroke();
    if (o.shape === 'rect' || !o.shape) {
      var sr = band * 0.42;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
        ctx.drawImage(R.stud, q[0] * (ow / 2 - band / 2) - sr, q[1] * (oh / 2 - band / 2) - sr, sr * 2, sr * 2);
      });
    }
    ctx.restore();
    return { ow: ow, oh: oh };
  }

  /** Vành cửa sổ trăng: vòng sơn son, song cửa vàng, bốn chữ 囍 nhỏ */
  function moonRing(R, d) {
    var key = Math.round(d);
    var hit = R.ringCache.get(key);
    if (hit) return hit;
    var u = R.u;
    var band = Math.max(u * 2.4, d * 0.09);
    var ro = d / 2 + band;
    var size = Math.ceil(ro * 2 + 4);
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    g.beginPath();
    g.arc(m, m, ro, 0, TAU);
    g.arc(m, m, d / 2, 0, TAU, true);
    var lac = g.createRadialGradient(m, m, d / 2, m, m, ro);
    lac.addColorStop(0, '#6e0711');
    lac.addColorStop(0.5, '#b8161f');
    lac.addColorStop(1, '#700811');
    g.fillStyle = lac;
    g.fill();
    var paint = gold(g, 0, 0, size, size);
    g.strokeStyle = paint;
    g.fillStyle = paint;
    g.lineWidth = Math.max(1.5, u * 0.22);
    [d / 2, ro - g.lineWidth / 2].forEach(function (r) {
      g.beginPath();
      g.arc(m, m, r, 0, TAU);
      g.stroke();
    });
    g.lineWidth = Math.max(1, u * 0.09);
    var mid = d / 2 + band / 2;
    for (var i = 0; i < 36; i++) {
      var a = (i / 36) * TAU;
      if (i % 9 === 4) continue; // chừa chỗ chữ 囍
      g.beginPath();
      g.arc(m + Math.cos(a) * mid, m + Math.sin(a) * mid, band * 0.22, a + 1.2, a + 5.1);
      g.stroke();
    }
    g.beginPath();
    for (var q = 0; q < 4; q++) {
      var qa = ((q * 9 + 4) / 36) * TAU;
      hyAt(g, m + Math.cos(qa) * mid, m + Math.sin(qa) * mid, band * 0.6);
    }
    g.fill();
    R.ringCache.set(key, c);
    return c;
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  // Mọi ảnh hiện trọn trước mốc giữ hình của trang sửa (0.9 + 0.45 giây mỗi ảnh, tối đa 3.2 giây).
  var LAYOUTS = {
    'cua-hy': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.8 : 1.3), W * (P ? 0.74 : 0.46), H * (P ? 0.5 : 0.58));
      var cy = H * (P ? 0.48 : 0.54);
      var out = leave(lt, dur, 0.9);
      var e = enter(lt, 0, 0.35);
      ctx.globalAlpha = e * out * 0.9;
      var gs = Math.max(box.w, box.h) * 2.1;
      ctx.drawImage(R.glow, W / 2 - gs / 2, cy - gs / 2, gs, gs);
      var fr = lacquerFrame(ctx, R, { cx: W / 2, cy: cy, w: box.w, h: box.h, shape: 'rect', slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.08), alpha: e * out });
      drawDoors(ctx, R, doorsFor(R, fr.ow, fr.oh), W / 2 - fr.ow / 2, cy - fr.oh / 2, fr.ow, fr.oh, clamp01((lt - 0.15) / 1.05), e * out * (1 - clamp01((lt - 1.2) / 0.35)));
      var es = enter(lt, 1.15, 0.6) * out;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q, i) {
        var tw = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(lt * 2.4 + i * 1.7), 3);
        sparkle(ctx, R, W / 2 + q[0] * fr.ow / 2, cy + q[1] * fr.oh / 2, u * 2.3 * tw, es * tw);
      });
    },

    'mo-cua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.0);
      if (out > 0.004) {
        ctx.save();
        ctx.globalAlpha = out;
        if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 3, lt, dur, 0.1));
        else K.drawBlank(ctx, R, 0, 0, W, H, slot);
        ctx.drawImage(R.vignette, 0, 0);
        ctx.restore();
      }
      drawDoors(ctx, R, R.bigDoors, 0, 0, W, H, clamp01((lt - 0.05) / 1.15), 1 - clamp01((lt - 1.2) / 0.4));
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.3, 1.3);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.8 : 5.4), gradient: true, maxWidth: W * 0.78 });
        K.put(ctx, cap, W / 2, H * (P ? 0.87 : 0.855), en * out, (1 - en) * u * 1.4);
      }
    },

    'trang-tron': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var d = Math.min(W * (P ? 0.72 : 0.44), H * (P ? 0.42 : 0.62));
      var cx = W / 2;
      var cy = H * (P ? 0.48 : 0.54);
      var out = leave(lt, dur, 0.9);
      var e = enter(lt, 0.05, 0.9);
      ctx.globalAlpha = e * out * 0.9;
      ctx.drawImage(R.glow, cx - d * 1.1, cy - d * 1.1, d * 2.2, d * 2.2);
      var r = (d / 2) * easeOut((lt - 0.1) / 1.0);
      var img = R.image(slot.file);
      if (r > 0.5 && out > 0.004) {
        ctx.save();
        ctx.globalAlpha = out;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.clip();
        if (img) K.drawCover(ctx, img, cx - d / 2, cy - d / 2, d, d, K.kenBurns(slot.index + 7, lt, dur, 0.09));
        else K.drawBlank(ctx, R, cx - d / 2, cy - d / 2, d, d, slot);
        ctx.restore();
      }
      var ring = moonRing(R, d);
      var sc = lerp(1.3, 1, e);
      ctx.save();
      ctx.globalAlpha = e * out;
      ctx.translate(cx, cy);
      ctx.rotate((1 - e) * -1.4 + lt * 0.05);
      ctx.scale(sc, sc);
      ctx.drawImage(ring, -ring.width / 2, -ring.height / 2);
      ctx.restore();
      var orbit = ring.width / 2 + u * 0.8;
      var so = enter(lt, 0.9, 0.7) * out;
      for (var i = 0; i < 6; i++) {
        var a = lt * 0.6 + (i / 6) * TAU;
        var tw = 0.5 + 0.5 * Math.sin(lt * 3 + i * 2);
        sparkle(ctx, R, cx + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, u * (1.2 + tw * 1.2), so * (0.4 + 0.6 * tw));
      }
    },

    'cau-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var sw = P ? W * 0.31 : W * 0.2;
      var sh = P ? H * 0.48 : H * 0.6;
      var cy = H * (P ? 0.5 : 0.56);
      var top = cy - sh / 2;
      var band = Math.max(u * 0.6, sw * 0.05);
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var cx = W / 2 + sign * (P ? W * 0.225 : W * 0.17);
        var delay = 0.15 + i * 0.25;
        var a = enter(lt, delay - 0.15, 0.3) * leave(lt, dur, 0.9, (n - 1 - i) * 0.12);
        if (a <= 0.004) return;
        var vis = sh * easeInOut((lt - delay) / 0.95);
        ctx.save();
        ctx.globalAlpha = a;
        // dây treo chữ V + nút vàng
        ctx.strokeStyle = 'rgba(240, 196, 110, .9)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.beginPath();
        ctx.moveTo(cx - sw * 0.35, top - band);
        ctx.lineTo(cx, top - band - u * 3.2);
        ctx.lineTo(cx + sw * 0.35, top - band);
        ctx.stroke();
        ctx.fillStyle = '#efc160';
        ctx.beginPath();
        ctx.arc(cx, top - band - u * 3.2, u * 0.5, 0, TAU);
        ctx.fill();
        if (vis > 1) {
          ctx.globalAlpha = a * 0.75;
          ctx.drawImage(R.shadow, cx - (sw + band * 2) * 0.8, top - band - (vis + band * 2) * 0.3 + u * 0.6, (sw + band * 2) * 1.6, (vis + band * 2) * 1.6);
          ctx.globalAlpha = a;
          var lac = ctx.createLinearGradient(cx - sw / 2, 0, cx + sw / 2, 0);
          lac.addColorStop(0, '#8e0c17');
          lac.addColorStop(0.5, '#b8161f');
          lac.addColorStop(1, '#8e0c17');
          ctx.fillStyle = lac;
          ctx.fillRect(cx - sw / 2 - band, top - band, sw + band * 2, vis + band * 2);
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx - sw / 2, top, sw, vis);
          ctx.clip();
          var img = R.image(slot.file);
          if (img) K.drawCover(ctx, img, cx - sw / 2, top, sw, sh, K.kenBurns(slot.index, lt, dur, 0.07));
          else K.drawBlank(ctx, R, cx - sw / 2, top, sw, sh, slot);
          ctx.restore();
          ctx.strokeStyle = gold(ctx, cx - sw / 2, top, cx + sw / 2, top + sh);
          ctx.lineWidth = Math.max(1, u * 0.08);
          ctx.strokeRect(cx - sw / 2 - band * 0.5, top - band * 0.5, sw + band, vis + band);
        }
        roller(ctx, cx, top - band, sw + band * 2 + u * 1.8, band * 1.4);
        roller(ctx, cx, top + vis + band, sw + band * 2 + u * 1.8, band * 1.4);
        ctx.restore();
      });
      if (n > 1) {
        var em = clamp01((lt - 0.9) / 0.4) * leave(lt, dur, 0.9);
        var mr = u * (P ? 4.4 : 5) * lerp(0.5, 1, easeOutBack((lt - 0.9) / 0.7));
        var my = P ? H * 0.875 : cy;
        if (!P && em > 0.004) {
          ctx.globalAlpha = em;
          ctx.strokeStyle = 'rgba(240, 196, 110, .85)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.beginPath();
          ctx.moveTo(W / 2, top - u * 2);
          ctx.lineTo(W / 2, my - mr);
          ctx.stroke();
        }
        medal(ctx, R, W / 2, my, mr, em, Math.sin(lt * 1.5) * 0.07);
      }
    },

    'trai-tim': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var main = s.slots[0];
      var hw = P ? W * 0.7 : H * 0.62;
      var hh = hw * 0.92;
      var hcx = W / 2;
      var hcy = H * (P ? 0.36 : 0.53);
      var out = leave(lt, dur, 0.9);
      var eh = (lt - 0.1) / 0.8;
      var pulse = 1 + 0.03 * Math.pow(Math.max(0, Math.sin(lt * 3.2)), 14);
      ctx.globalAlpha = clamp01(eh) * out * 0.9;
      ctx.drawImage(R.glow, hcx - hw * 1.05, hcy - hw * 1.05, hw * 2.1, hw * 2.1);
      lacquerFrame(ctx, R, {
        cx: hcx, cy: hcy, w: hw, h: hh, shape: 'heart', slot: main, kb: K.kenBurns(main.index + 11, lt, dur, 0.08),
        alpha: clamp01(eh * 2) * out, scale: lerp(0.3, 1, easeOutBack(eh)) * pulse
      });
      // tim nhỏ bung ra từ giữa ảnh trái tim
      var bk = (lt - 0.55) / 1.7;
      if (bk > 0 && bk < 1) {
        for (var i = 0; i < 14; i++) {
          var ang = (i / 14) * TAU + hash(i * 3.1) * 0.4;
          var dist = easeOut(bk) * hw * (0.55 + hash(i * 5.3) * 0.35);
          var hs = u * (0.9 + hash(i * 2.2) * 1.1) * (1 - bk * 0.35);
          ctx.save();
          ctx.globalAlpha = (1 - bk) * out;
          ctx.translate(hcx + Math.cos(ang) * dist, hcy + Math.sin(ang) * dist * 0.9);
          ctx.rotate(Math.cos(ang) * 0.5);
          ctx.drawImage(R.hearts[i % R.hearts.length], -hs, -hs, hs * 2, hs * 2);
          ctx.restore();
        }
      }
      var d = P ? W * 0.38 : H * 0.3;
      var spots = P ? [[0.27, 0.735], [0.73, 0.735]] : [[0.2, 0.56], [0.8, 0.56]];
      s.slots.slice(1).forEach(function (slot, i) {
        var e = enter(lt, 0.5 + i * 0.25, 0.8);
        var sx = W * spots[i][0];
        var sy = H * spots[i][1] + (1 - e) * u * 8 + Math.sin(lt * 1.2 + i * 2) * u * 0.4;
        var a = Math.min(1, e * 1.5) * leave(lt, dur, 0.9, (n - 2 - i) * 0.1);
        lacquerFrame(ctx, R, { cx: sx, cy: sy, w: d, h: d, shape: 'circle', slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.07), alpha: a });
        if (a > 0.004) {
          var ps = u * 1.6;
          ctx.globalAlpha = a;
          ctx.drawImage(R.hearts[0], sx - ps, sy - d / 2 - ps * 1.3, ps * 2, ps * 2);
        }
      });
    },

    'treo-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var rows = P ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]];
      var beams = P ? [H * 0.19, H * 0.555] : [H * 0.2];
      var fw = P ? W * 0.36 : W * 0.17;
      var fh = P ? H * 0.24 : H * 0.4;
      var eb = enter(lt, 0, 0.5) * leave(lt, dur, 0.9);
      rows.forEach(function (row, r) {
        var by = beams[r];
        if (!row.some(function (idx) { return s.slots[idx]; })) return;
        beam(ctx, R, P ? W * 0.1 : W * 0.08, P ? W * 0.9 : W * 0.92, by, eb);
        row.forEach(function (idx, col) {
          var slot = s.slots[idx];
          if (!slot) return;
          var hx = P ? W * (col ? 0.72 : 0.28) : W * (0.2 + col * 0.2);
          var cord = P ? u * 3 : u * (col % 2 ? 7 : 3.5);
          var box = K.fit(K.aspectFor(slot.photo, P ? 1.2 : 0.8), fw, fh);
          var delay = 0.1 + idx * 0.22;
          var k = (lt - delay) / 0.75;
          var a = clamp01(k * 3) * leave(lt, dur, 0.9, (n - 1 - idx) * 0.08);
          if (a <= 0.004) return;
          var age = lt - delay - 0.75;
          var swing = (age > 0 ? 0.13 * Math.exp(-age * 1.3) * Math.sin(age * 5.2 + idx) : 0) + 0.012 * Math.sin(lt * 1.5 + idx * 1.9);
          ctx.save();
          ctx.translate(hx, by + (1 - easeOutBack(k)) * -H * 0.45);
          ctx.rotate(swing);
          ctx.globalAlpha = a;
          ctx.strokeStyle = 'rgba(214, 36, 48, .95)';
          ctx.lineWidth = Math.max(1, u * 0.14);
          ctx.beginPath();
          ctx.moveTo(-box.w * 0.32, cord);
          ctx.lineTo(0, 0);
          ctx.lineTo(box.w * 0.32, cord);
          ctx.stroke();
          ctx.fillStyle = '#efc160';
          ctx.beginPath();
          ctx.arc(0, 0, u * 0.55, 0, TAU);
          ctx.fill();
          lacquerFrame(ctx, R, { cx: 0, cy: cord + box.h / 2 + u * 0.6, w: box.w, h: box.h, shape: 'rect', slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.06), alpha: 1 });
          ctx.restore();
        });
      });
    },

    'cong-cuoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var main = s.slots[0];
      var aw = P ? W * 0.54 : W * 0.28;
      var ah = P ? H * 0.34 : H * 0.6;
      var acx = W / 2;
      var acy = H * (P ? 0.37 : 0.585);
      var px = aw / 2 + u * (P ? 4 : 5);
      var top = acy - ah / 2 - u * 3.5;
      var bottom = acy + ah / 2 + u * 1.5;
      var out = leave(lt, dur, 1.0);
      // hai cột son mọc lên
      var ep = easeOut((lt - 0.05) / 0.8);
      if (ep > 0 && out > 0.004) {
        ctx.save();
        ctx.globalAlpha = out;
        [-1, 1].forEach(function (side) { pillar(ctx, R, acx + side * px, bottom, lerp(bottom, top, ep)); });
        ctx.restore();
      }
      var ea = enter(lt, 0.3, 0.9);
      lacquerFrame(ctx, R, { cx: acx, cy: acy + (1 - ea) * u * 4, w: aw, h: ah, shape: 'arch', slot: main, kb: K.kenBurns(main.index + 5, lt, dur, 0.08), alpha: Math.min(1, ea * 1.5) * out });
      // mái cong hạ xuống + bảng Hỷ
      var er = (lt - 0.45) / 0.6;
      if (er > 0 && out > 0.004) {
        ctx.save();
        ctx.globalAlpha = clamp01(er * 2) * out;
        ctx.translate(0, (1 - easeOutBack(er)) * -u * 10);
        roof(ctx, R, acx, top, px + u * 6);
        ctx.restore();
      }
      medal(ctx, R, acx, top, u * 3.6 * lerp(0.4, 1, easeOutBack((lt - 0.8) / 0.6)), clamp01((lt - 0.8) / 0.3) * out, Math.sin(lt * 1.3) * 0.04);
      var d = P ? W * 0.32 : H * 0.26;
      var spots = P ? [[0.27, 0.675], [0.73, 0.675], [0.27, 0.865], [0.73, 0.865]] : [[0.15, 0.36], [0.85, 0.36], [0.15, 0.72], [0.85, 0.72]];
      s.slots.slice(1).forEach(function (slot, i) {
        var k = (lt - 1.0 - i * 0.25) / 0.6;
        lacquerFrame(ctx, R, {
          cx: W * spots[i][0], cy: H * spots[i][1], w: d, h: d, shape: 'circle', slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.06),
          alpha: clamp01(k * 2) * leave(lt, dur, 0.9, (n - 2 - i) * 0.08), scale: lerp(0.2, 1, easeOutBack(k))
        });
      });
      // sao chạy dọc mái
      var sk = ((lt - 1.4) * 0.35) % 1;
      if (lt > 1.4) sparkle(ctx, R, lerp(acx - px - u * 5, acx + px + u * 5, sk), top - u * 1.2 + Math.sin(sk * Math.PI) * -u * 0.6, u * 1.8, Math.sin(sk * Math.PI) * out);
    }
  };

  /** Trục cuộn câu đối: ống vàng, hai đầu núm đỏ */
  function roller(ctx, cx, cy, w, h) {
    var body = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
    body.addColorStop(0, '#8c5c16');
    body.addColorStop(0.45, '#fff0bd');
    body.addColorStop(1, '#8a5a14');
    ctx.fillStyle = body;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = '#8f0c18';
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.ellipse(cx + side * (w / 2 + h * 0.35), cy, h * 0.55, h * 0.75, 0, 0, TAU);
      ctx.fill();
    });
  }

  /** Thanh treo vàng ngang, hai đầu núm đỏ */
  function beam(ctx, R, x0, x1, y, alpha) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    var w = (x1 - x0) * easeOut(alpha);
    roller(ctx, (x0 + x1) / 2, y, w, u * 0.75);
    ctx.restore();
  }

  /** Cột son có đai vàng, mọc từ `bottom` lên `topY` */
  function pillar(ctx, R, x, bottom, topY) {
    var u = R.u;
    var w = u * 2.6;
    var body = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    body.addColorStop(0, '#6a0610');
    body.addColorStop(0.45, '#c1182a');
    body.addColorStop(1, '#6a0610');
    ctx.fillStyle = body;
    ctx.fillRect(x - w / 2, topY, w, bottom - topY);
    ctx.fillStyle = gold(ctx, x - w / 2, 0, x + w / 2, 0);
    ctx.fillRect(x - w * 0.7, bottom - u * 0.9, w * 1.4, u * 0.9);
    for (var k = 1; k <= 3; k++) {
      var ry = lerp(bottom, topY, k / 4);
      if (ry < topY + u * 0.5) continue;
      ctx.fillRect(x - w / 2 - u * 0.15, ry - u * 0.2, w + u * 0.3, u * 0.4);
    }
  }

  /** Mái cổng cong: dải dày hai đầu vểnh, gờ vàng trên + dưới, hàng ngói sọc tối */
  function roof(ctx, R, cx, y, half) {
    var u = R.u;
    var top = y - u * 2.8;
    function body() {
      ctx.beginPath();
      ctx.moveTo(cx - half, y - u * 3);
      ctx.quadraticCurveTo(cx - half * 0.72, y + u * 1.1, cx, y + u * 0.8);
      ctx.quadraticCurveTo(cx + half * 0.72, y + u * 1.1, cx + half, y - u * 3);
      ctx.lineTo(cx + half - u * 1.1, y - u * 3.9);
      ctx.quadraticCurveTo(cx + half * 0.7, top + u * 0.5, cx, top);
      ctx.quadraticCurveTo(cx - half * 0.7, top + u * 0.5, cx - half + u * 1.1, y - u * 3.9);
      ctx.closePath();
    }
    body();
    var fill = ctx.createLinearGradient(0, top, 0, y + u);
    fill.addColorStop(0, '#e0303a');
    fill.addColorStop(0.5, '#a3121d');
    fill.addColorStop(1, '#650610');
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(60, 0, 6, .35)';
    ctx.lineWidth = Math.max(1, u * 0.18);
    ctx.beginPath();
    for (var k = -14; k <= 14; k++) {
      var x = cx + (k / 14) * half;
      ctx.moveTo(x, top - u * 2);
      ctx.lineTo(x + k * u * 0.05, y + u * 2);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = gold(ctx, cx - half, y, cx + half, y);
    ctx.lineWidth = Math.max(1.2, u * 0.24);
    body();
    ctx.stroke();
  }

  /** Đôi cửa lớn phủ cả khung hình cho cảnh mở đầu / lời cảm ơn / bố cục mo-cua; loé sáng trên chữ 囍 khi cửa đóng */
  function fullDoors(ctx, R, open, alpha, glint) {
    drawDoors(ctx, R, R.bigDoors, 0, 0, R.W, R.H, open, alpha);
    if (glint > 0 && glint < 1 && alpha > 0.5) {
      var mr = Math.min(R.W * 0.31, R.H * 0.2);
      sparkle(ctx, R, R.W / 2 + mr * lerp(-0.5, 0.5, glint), R.H * 0.47 - mr * 0.3, R.u * 5 * Math.sin(Math.PI * glint), Math.sin(Math.PI * glint));
    }
  }

  K.define('cua-hy', {
    ink: '#fff1d8',
    inkSoft: '#f6d3a3',
    accent: '#f2c768',
    accentDeep: '#ffd684',
    line: '242, 199, 104',
    metal: [[0, '#b7812a'], [0.35, '#f6d27a'], [0.52, '#fff5cf'], [0.72, '#e3a93e'], [1, '#b27b24']],
    shine: '255, 246, 220',
    textGlow: 'rgba(60, 0, 8, .9)',
    textHalo: 'rgba(70, 0, 10, .75)',
    bodyScale: 0.95, // Alegreya rộng ngang — thu nhỏ để đoạn văn không rớt 1 chữ xuống dòng
    paper: '#fff4e3',
    paperStroke: 'rgba(226, 170, 80, .9)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.strokeStyle = 'rgba(214, 150, 60, .8)';
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
    },
    blank: '#7a0c17',
    blankLine: '242, 199, 104',
    blankText: '255, 222, 160',
    blankLabel: '255, 214, 170',
    shadow: 'rgba(30, 0, 4, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.6,
    mark: 'heart',
    portrait: 'arch',
    vignette: '45, 0, 6',
    wash: '80, 6, 14',
    layouts: LAYOUTS,

    // vòm cửa: viền vàng dày + huy hiệu 囍 trên đỉnh
    portraitDecor: function (ctx, R, cx, cy, w, h) {
      var u = R.u;
      ctx.strokeStyle = gold(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      ctx.lineWidth = Math.max(2, u * 0.4);
      K.archPath(ctx, cx, cy, w + u * 0.3, h + u * 0.3);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.1);
      K.archPath(ctx, cx, cy, w + u * 1.4, h + u * 1.4);
      ctx.stroke();
      ctx.drawImage(R.medal, cx - w * 0.12, cy - h / 2 - w * 0.12, w * 0.24, w * 0.24); // ngồi trên đỉnh vòm
    },

    setup: function (R) {
      R.bubble = buildBubble(128);
      R.hearts = [
        buildHeart(96, ['#ff8aa2', '#e41f45', '#9c0a26', 'rgba(255, 220, 160, .9)']),
        buildHeart(96, ['#fff0bd', '#f0bf57', '#9c6a1c', 'rgba(255, 250, 230, .9)']),
        buildHeart(96, ['#ffc4d2', '#ff6f93', '#c21f4f', 'rgba(255, 240, 245, .9)'])
      ];
      R.star = buildStar(64);
      R.stud = buildStud(48);
      R.medal = buildMedal(256);
      R.glow = K.radialSprite(256, [[0, 'rgba(255, 196, 120, .42)'], [0.5, 'rgba(255, 150, 90, .12)'], [1, 'rgba(255, 150, 90, 0)']]);
      R.dust = K.radialSprite(32, [[0, 'rgba(255, 230, 170, 1)'], [0.45, 'rgba(250, 196, 110, .5)'], [1, 'rgba(250, 196, 110, 0)']]);
      R.doorCache = new Map();
      R.ringCache = new Map();
    },

    layout: function (R) {
      R.base = buildBase(R);
      R.frameImg = buildFrame(R);
      R.bigDoors = buildDoors(R, R.W, R.H);
      R.doorCache.clear();
      R.ringCache.clear();
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.base, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      // tia sáng ấm toả xuống từ giữa cạnh trên, xoay + thở chậm
      var ox = W / 2;
      var oy = -H * 0.08;
      var reach = Math.hypot(W, H);
      for (var i = 0; i < 6; i++) {
        var a = Math.PI / 2 + (i - 2.5) * 0.28 + Math.sin(wall * 0.12 + i * 1.3) * 0.08;
        var spread = 0.05 + hash(i * 2.9) * 0.05;
        var ray = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * reach * 0.7, oy + Math.sin(a) * reach * 0.7);
        ray.addColorStop(0, 'rgba(255, 210, 140, ' + (0.07 + 0.04 * Math.sin(wall * 0.5 + i * 2)).toFixed(3) + ')');
        ray.addColorStop(1, 'rgba(255, 180, 120, 0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(a - spread) * reach, oy + Math.sin(a - spread) * reach);
        ctx.lineTo(ox + Math.cos(a + spread) * reach, oy + Math.sin(a + spread) * reach);
        ctx.closePath();
        ctx.fill();
      }
      // bụi vàng bay lên
      for (var d = 0; d < 30; d++) {
        var y = H * 1.05 - ((hash(d * 3.1) + wall * (0.012 + hash(d * 1.9) * 0.018)) % 1.1) * H;
        var x = hash(d * 4.7) * W + Math.sin(wall * 0.5 + d) * u * 1.6;
        var ds = u * (0.25 + hash(d * 8.3) * 0.4);
        ctx.globalAlpha = 0.35 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(wall * (1.5 + hash(d) * 2) + d), 3);
        ctx.drawImage(R.dust, x - ds, y - ds, ds * 2, ds * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    },

    decorate: {
      // cửa đóng ~0.35 giây (loé sáng trên chữ 囍) rồi mở trong 1.75 giây, xong trước mốc giữ hình 3.1 giây
      opening: function (ctx, R, s, lt) {
        fullDoors(ctx, R, clamp01((lt - 0.35) / 1.75), 1 - clamp01((lt - 2.1) / 0.5), lt / 0.4);
      },
      // cửa khép lại cuối lời cảm ơn → vòng sau mở đầu bằng cửa đóng, slide lặp liền mạch
      thanks: function (ctx, R, s, lt, dur) {
        var start = dur - 2.3;
        if (lt < start) return;
        fullDoors(ctx, R, 1 - clamp01((lt - start - 0.3) / 1.7), clamp01((lt - start) / 0.3), (lt - dur + 0.35) / 0.35);
      }
    },

    frame: function (ctx, R, wall) {
      bursts(ctx, R, wall);
      ctx.globalAlpha = 1;
      ctx.drawImage(R.frameImg, 0, 0);
      (R.tasselPoints || []).forEach(function (p, i) { tassel(ctx, R, p.x, p.y, wall, i); });
    }
  });
})(window);
