/*
 * Mẫu "Điện Biên" — mẫu thứ ba của bộ theo văn hoá các tỉnh thành (user đặt hàng 2026-10-02).
 *
 * Bố cục KHÁC HẲN hai mẫu trước: Hà Nội nhìn ngang mặt hồ, Sài Gòn nhìn hút sâu một điểm tụ;
 * còn đây là THUNG LŨNG NHÌN CHẾCH TỪ TRÊN XUỐNG — những dải RUỘNG BẬC THANG uốn lượn xếp chồng
 * lên nhau, càng xuống gần người xem thì dải càng dày và càng cong, đúng kiểu nhìn từ sườn núi sang.
 *
 * Cảnh lấy những thứ nhắc tới Điện Biên là nhận ra ngay:
 *   - ruộng bậc thang Tây Bắc: dải ruộng mạ xanh xen dải ruộng ĐỔ NƯỚC soi bóng trời bình minh;
 *   - các lớp núi xa mờ dần trong sương, sương bò trong lòng thung;
 *   - TƯỢNG ĐÀI CHIẾN THẮNG ĐIỆN BIÊN PHỦ trên đồi D1: ba chiến sĩ, em bé Thái và lá cờ PHẤT THẬT;
 *   - nhà sàn Thái lợp cỏ gianh, khói bếp bay lên rồi tan vào sương;
 *   - cành HOA BAN trắng rủ hai góc khung, cánh ban rơi lả tả xoay tròn;
 *   - đàn chim én liệng ngang thung lũng.
 *
 * Chuyển cảnh: một CƠN GIÓ NÚI thổi qua — cánh ban cuốn thành luồng, sương dâng lên một nhịp,
 * lá cờ trên tượng đài phất mạnh và nắng sớm bừng lên trên mặt ruộng nước.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var GUST = 3.2;       // cơn gió núi kéo 3,2 giây

  // Bảng màu: trời bình minh Tây Bắc, núi chàm (màu vải chàm của người Thái), ruộng mạ, ruộng nước
  var RIDGE = ['#2f3557', '#3c4468', '#4d5880', '#637099', '#7d8bb0'];
  var FIELD = ['#6d8c3c', '#7c9c45', '#8aa950', '#5e7c33', '#94b35a'];
  var BUND = 'rgba(70, 54, 28, .55)';            // bờ ruộng đắp đất
  /* Thửa nào đổ nước: ghi thẳng ra đây thay vì bốc thăm. Bốc thăm hay ra bốn năm thửa nước liền nhau,
     cả thung lũng loá trắng và mất hẳn màu mạ — mà xem ảnh mới biết, nhìn công thức thì tưởng đã thưa. */
  var WATER_ROWS = [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0];
  var BAN_PETAL = '#fdf3ef';
  var BAN_HEART = '#e6b7c6';

  function withAlpha(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /* Độ sâu của một dải ruộng: k = 0 ở đường chân trời, 1 ở mép dưới khung.
     Dùng luỹ thừa nên các dải dồn lại ở xa và giãn ra ở gần — đó là thứ cho ra cảm giác nhìn chếch xuống. */
  function bandY(s, k) {
    return s.hz + (s.h - s.hz) * Math.pow(k, 1.55);
  }

  // ── Dãy núi: bóng đen có đỉnh nhấp nhô, nướng sẵn thành ảnh ────────────────
  function buildRidge(w, h, seed, color) {
    var c = E.makeCanvas(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
    var g = c.getContext('2d');
    var n = 7 + Math.round(E.hash2(seed, 1) * 4);
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, h * (0.5 + E.hash2(seed, 2) * 0.3));
    for (var i = 0; i <= n; i++) {
      var x = (i / n) * w;
      // hai tầng sóng: tầng lớn cho dáng núi, tầng nhỏ cho mỏm đá
      var big = Math.sin(i * 1.7 + seed) * 0.5 + 0.5;
      var small = E.hash2(seed, i + 9);
      var y = h * (0.62 - big * 0.46 - small * 0.14);
      var xp = (i - 0.5) / n * w;
      var yp = h * (0.62 - (Math.sin((i - 0.5) * 1.7 + seed) * 0.5 + 0.5) * 0.46);
      g.quadraticCurveTo(xp, yp, x, Math.max(2, y));
    }
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    return c;
  }

  // ── Cành hoa ban trắng ────────────────────────────────────────────────────
  // Hoa ban: 5 cánh thuôn, một cánh có vệt hồng ở giữa — dấu hiệu nhận ra ngay của Tây Bắc.
  function banFlower(g, x, y, r, rot, open) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    for (var i = 0; i < 5; i++) {
      var a = i * TAU / 5;
      g.save();
      g.rotate(a);
      // cánh ban BẢN RỘNG đầu tròn — vẽ thuôn nhọn là ra hình bông tuyết, không ra hoa ban
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(r * 0.82, -r * 0.22, r * 0.62, -r * open, 0, -r * open);
      g.bezierCurveTo(-r * 0.62, -r * open, -r * 0.82, -r * 0.22, 0, 0);
      g.closePath();
      g.fillStyle = i === 0 ? BAN_HEART : BAN_PETAL;
      g.fill();
      g.restore();
    }
    // nhuỵ
    g.fillStyle = '#d8a24e';
    for (var k = 0; k < 4; k++) {
      var aa = -0.9 + k * 0.6;
      g.fillRect(Math.cos(aa) * r * 0.1, Math.sin(aa) * r * 0.1 - r * 0.42, r * 0.07, r * 0.42);
    }
    g.restore();
  }

  function buildBan(size, seed, flip) {
    var w = Math.round(size * 2.3);
    var h = Math.round(size * 1.7);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    if (flip) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    // cành chính rủ chéo từ góc trên
    g.strokeStyle = '#4a3a2c';
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.5, size * 0.055);
    g.beginPath();
    g.moveTo(-size * 0.06, size * 0.06);
    g.quadraticCurveTo(w * 0.42, h * 0.2, w * 0.86, h * 0.62);
    g.stroke();
    // nhánh con
    var spots = [];
    for (var i = 0; i < 7; i++) {
      var k = 0.18 + i * 0.12;
      var bx = (1 - k) * (1 - k) * (-size * 0.06) + 2 * (1 - k) * k * (w * 0.42) + k * k * (w * 0.86);
      var by = (1 - k) * (1 - k) * (size * 0.06) + 2 * (1 - k) * k * (h * 0.2) + k * k * (h * 0.62);
      var dir = i % 2 ? 1 : -1;
      var len = size * (0.26 + E.hash2(seed, i) * 0.24);
      var ex = bx + dir * len * 0.5;
      var ey = by + len * (dir > 0 ? 0.75 : 0.42);
      g.lineWidth = Math.max(1, size * 0.03);
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + dir * len * 0.4, by + len * 0.2, ex, ey);
      g.stroke();
      spots.push([ex, ey, size * (0.15 + E.hash2(seed, i + 20) * 0.07)]);
      if (i % 2 === 0) spots.push([bx + dir * len * 0.2, by + len * 0.18, size * 0.11]);
    }
    // lá ban hình móng bò (hai thuỳ)
    g.fillStyle = '#5e7a3c';
    for (var L = 0; L < 5; L++) {
      var sp = spots[L % spots.length];
      g.save();
      g.translate(sp[0] - size * 0.14, sp[1] + size * 0.1);
      g.rotate(E.hash2(seed, L + 40) * 1.2 - 0.6);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-size * 0.17, size * 0.1, -size * 0.04, size * 0.24);
      g.quadraticCurveTo(0, size * 0.17, size * 0.04, size * 0.24);
      g.quadraticCurveTo(size * 0.17, size * 0.1, 0, 0);
      g.fill();
      g.restore();
    }
    // chùm hoa
    for (var f = 0; f < spots.length; f++) {
      banFlower(g, spots[f][0], spots[f][1], spots[f][2], E.hash2(seed, f + 60) * TAU, 1.15);
    }
    return c;
  }

  // ── Nhà sàn Thái: sàn cao, mái cỏ gianh dốc, khau cút trên nóc ────────────
  function buildHouse(size) {
    var w = Math.round(size * 2.1);
    var h = Math.round(size * 1.8);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var floor = h * 0.72;
    // cột sàn
    g.fillStyle = '#4e3a28';
    for (var i = 0; i < 5; i++) {
      g.fillRect(w * (0.14 + i * 0.18), floor, Math.max(1, size * 0.05), h - floor);
    }
    // thân nhà
    g.fillStyle = '#6a513a';
    g.fillRect(w * 0.1, h * 0.44, w * 0.8, floor - h * 0.44);
    g.fillStyle = 'rgba(0, 0, 0, .18)';
    for (var v = 0; v < 6; v++) g.fillRect(w * (0.12 + v * 0.13), h * 0.46, Math.max(1, size * 0.02), floor - h * 0.47);
    // mái cỏ gianh dốc, hai đầu hồi nhô
    g.fillStyle = '#7a6341';
    g.beginPath();
    g.moveTo(w * 0.02, h * 0.46);
    g.lineTo(w * 0.5, h * 0.05);
    g.lineTo(w * 0.98, h * 0.46);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(40, 30, 18, .35)';
    g.lineWidth = Math.max(1, size * 0.018);
    for (var r = 1; r < 5; r++) {
      var k = r / 5;
      g.beginPath();
      g.moveTo(w * (0.02 + 0.48 * k), h * (0.46 - 0.41 * k));
      g.lineTo(w * (0.98 - 0.48 * k), h * (0.46 - 0.41 * k));
      g.stroke();
    }
    // khau cút: hai thanh gỗ bắt chéo trên nóc — dấu riêng của nhà sàn người Thái đen
    g.strokeStyle = '#4e3a28';
    g.lineWidth = Math.max(1.2, size * 0.035);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(w * 0.42, h * 0.1);
    g.lineTo(w * 0.52, h * -0.02);
    g.moveTo(w * 0.58, h * 0.1);
    g.lineTo(w * 0.48, h * -0.02);
    g.stroke();
    return c;
  }

  /* ── Tượng đài Chiến thắng Điện Biên Phủ trên đồi D1 ───────────────────────
     Vẽ theo BÓNG ĐEN cho dễ nhận: bệ vuông, ba chiến sĩ đứng sát nhau, một người bế em bé Thái,
     và lá cờ cắm cao — lá cờ KHÔNG nướng vào ảnh này mà vẽ động ở draw() để còn phất được. */
  function buildMonument(size) {
    var w = Math.round(size * 1.5);
    var h = Math.round(size * 2.2);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#242a46';
    // bệ
    g.fillRect(w * 0.1, h * 0.76, w * 0.8, h * 0.24);
    g.fillRect(w * 0.18, h * 0.68, w * 0.64, h * 0.1);
    // ba thân người
    var men = [[0.3, 0.3], [0.5, 0.24], [0.7, 0.32]];
    for (var i = 0; i < 3; i++) {
      var mx = w * men[i][0];
      var top = h * men[i][1];
      g.beginPath();
      g.ellipse(mx, top, w * 0.075, w * 0.085, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(mx - w * 0.085, h * 0.7);
      g.lineTo(mx - w * 0.06, top + w * 0.1);
      g.quadraticCurveTo(mx, top + w * 0.05, mx + w * 0.06, top + w * 0.1);
      g.lineTo(mx + w * 0.085, h * 0.7);
      g.closePath();
      g.fill();
    }
    // em bé Thái trên tay người bên trái
    g.beginPath();
    g.ellipse(w * 0.21, h * 0.4, w * 0.05, w * 0.055, 0, 0, TAU);
    g.fill();
    g.fillRect(w * 0.16, h * 0.43, w * 0.1, h * 0.1);
    // cán cờ
    g.fillRect(w * 0.49, h * 0.02, Math.max(1.4, w * 0.022), h * 0.28);
    return c;
  }

  // ── Mảng sương: đám mờ mềm ───────────────────────────────────────────────
  function buildMist(size) {
    var c = E.makeCanvas(size, Math.round(size * 0.42));
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(size * 0.5, size * 0.21, 0, size * 0.5, size * 0.21, size * 0.5);
    gr.addColorStop(0, 'rgba(255, 252, 246, .85)');
    gr.addColorStop(0.45, 'rgba(250, 246, 240, .4)');
    gr.addColorStop(1, 'rgba(248, 244, 238, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size * 0.42);
    return c;
  }

  // ── Nền tĩnh: trời, núi, ruộng bậc thang ─────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');

    // trời bình minh: hồng đào ở chân trời chuyển lên xanh lơ
    var sky = g.createLinearGradient(0, 0, 0, s.hz + (h - s.hz) * 0.1);
    sky.addColorStop(0, '#9fb6d8');
    sky.addColorStop(0.42, '#d7d2d6');
    sky.addColorStop(0.72, '#f5d7bd');
    sky.addColorStop(1, '#fde9cf');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, s.hz + 2);

    // quầng mặt trời sớm nhô sau núi
    var sunX = w * (s.portrait ? 0.7 : 0.74);
    var sunY = s.hz - s.u * 3.4;
    var sun = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, s.u * 22);
    sun.addColorStop(0, 'rgba(255, 244, 214, .95)');
    sun.addColorStop(0.3, 'rgba(255, 219, 160, .5)');
    sun.addColorStop(1, 'rgba(255, 206, 150, 0)');
    g.fillStyle = sun;
    g.fillRect(0, 0, w, s.hz + s.u * 10);
    g.beginPath();
    g.arc(sunX, sunY, s.u * 2.6, 0, TAU);
    g.fillStyle = 'rgba(255, 250, 230, .9)';
    g.fill();

    // các lớp núi: lớp xa nhạt và cao, lớp gần đậm và thấp
    for (var i = 0; i < s.ridges.length; i++) {
      var r = s.ridges[i];
      g.globalAlpha = r.a;
      g.drawImage(r.img, r.x, r.y, r.w, r.hgt);
    }
    g.globalAlpha = 1;

    /* Đồi D1 đỡ lấy tượng đài: một gò đất thẫm nhô trên đường chân trời. Phải vẽ TRƯỚC dải sương để sương
       phủ lên chân gò; phần dưới đường chân trời thì ruộng che hết nên chỉ cần cái chỏm. */
    if (s.monX != null) {
      var hx = s.monX + s.monW * 0.5;
      var hw = s.u * 24;
      var hh = s.u * 3.4;
      g.beginPath();
      g.moveTo(hx - hw, s.hz + s.u * 2);
      g.quadraticCurveTo(hx - hw * 0.42, s.hz - hh, hx + s.u * 0.5, s.hz - hh * 0.92);
      g.quadraticCurveTo(hx + hw * 0.52, s.hz - hh * 0.7, hx + hw, s.hz + s.u * 2);
      g.closePath();
      g.fillStyle = '#58637f';
      g.fill();
    }

    // dải sương nằm ngang ngay dưới chân núi, ngăn núi với ruộng
    var hz = g.createLinearGradient(0, s.hz - s.u * 5, 0, s.hz + s.u * 5);
    hz.addColorStop(0, 'rgba(255, 253, 248, 0)');
    hz.addColorStop(0.5, 'rgba(255, 253, 248, .75)');
    hz.addColorStop(1, 'rgba(255, 253, 248, 0)');
    g.fillStyle = hz;
    g.fillRect(0, s.hz - s.u * 5, w, s.u * 10);

    /* ── ruộng bậc thang ──
       Vẽ theo lối "thợ sơn": mỗi dải tô từ MÉP TRÊN UỐN LƯỢN của nó xuống hết đáy khung, dải xa vẽ trước,
       dải gần vẽ đè lên. Nhờ vậy bề rộng nhìn thấy của mỗi thửa đổi theo từng chỗ (đúng như ruộng thật) và
       không bao giờ hở ra khe giữa hai dải. Vẽ ruy băng rời từng dải thì chắc chắn hở. */
    var step = Math.max(3, w / 160);
    for (var b = 0; b < s.bands.length; b++) {
      var bd = s.bands[b];
      var x;
      g.beginPath();
      g.moveTo(-4, bd.top(-4));
      for (x = -4; x <= w + 4; x += step) g.lineTo(x, bd.top(x));
      g.lineTo(w + 4, bd.top(w + 4));
      g.lineTo(w + 4, h + 4);
      g.lineTo(-4, h + 4);
      g.closePath();
      if (bd.water) {
        // ruộng đổ nước: soi bóng trời bình minh, bạc dần về phía người xem
        var wg = g.createLinearGradient(0, bd.y0 - bd.amp, 0, bd.y0 + bd.thick * 1.8);
        wg.addColorStop(0, '#ded9d2');
        wg.addColorStop(0.45, '#c2cbd2');
        wg.addColorStop(1, '#9fadba');
        g.fillStyle = wg;
      } else {
        g.fillStyle = bd.color;
      }
      g.fill();
      // bờ ruộng: một vạch đất sẫm đắp dọc mép trên, dưới nó là một vệt sáng hắt lên
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255, 250, 240, .24)';
      g.lineWidth = Math.max(1, bd.thick * 0.16);
      g.beginPath();
      g.moveTo(-4, bd.top(-4) + bd.thick * 0.16);
      for (x = -4; x <= w + 4; x += step) g.lineTo(x, bd.top(x) + bd.thick * 0.16);
      g.stroke();
      g.strokeStyle = BUND;
      g.lineWidth = Math.max(1, bd.thick * 0.13);
      g.beginPath();
      g.moveTo(-4, bd.top(-4));
      for (x = -4; x <= w + 4; x += step) g.lineTo(x, bd.top(x));
      g.stroke();
      g.restore();
    }

    /* Chiều sâu: thửa càng gần người xem càng thẫm. Thiếu lớp này thì cả thung lũng một tông, nhìn ra
       tấm vải kẻ sọc chứ không ra sườn núi đổ xuống. */
    var depth = g.createLinearGradient(0, s.hz, 0, h);
    depth.addColorStop(0, 'rgba(40, 52, 62, 0)');
    depth.addColorStop(0.45, 'rgba(40, 52, 62, .07)');
    depth.addColorStop(1, 'rgba(32, 42, 54, .3)');
    g.fillStyle = depth;
    g.fillRect(0, s.hz, w, h - s.hz);

    // sườn núi tối ở hai mép khung cho khung hình đóng lại
    var sideL = g.createLinearGradient(0, 0, w * 0.18, 0);
    sideL.addColorStop(0, 'rgba(40, 46, 70, .34)');
    sideL.addColorStop(1, 'rgba(40, 46, 70, 0)');
    g.fillStyle = sideL;
    g.fillRect(0, 0, w * 0.18, h);
    var sideR = g.createLinearGradient(w, 0, w * 0.82, 0);
    sideR.addColorStop(0, 'rgba(40, 46, 70, .34)');
    sideR.addColorStop(1, 'rgba(40, 46, 70, 0)');
    g.fillStyle = sideR;
    g.fillRect(w * 0.82, 0, w * 0.18, h);
    return c;
  }

  E.define('dien-bien', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);
      s.hz = Math.round(h * (P ? 0.4 : 0.44));

      // ── các lớp núi ──
      s.ridges = [];
      var layers = P ? 4 : 5;
      for (i = 0; i < layers; i++) {
        var k = i / (layers - 1);
        var rw = w * (1.25 - k * 0.1);
        var rh = h * (0.3 - k * 0.1) + u * 4;
        s.ridges.push({
          img: buildRidge(rw, rh, 11 + i * 7, RIDGE[Math.min(RIDGE.length - 1, RIDGE.length - 1 - i)]),
          x: -w * 0.12 + i * w * 0.04,
          y: s.hz - rh + u * (1.2 + i * 0.9),
          w: rw,
          hgt: rh,
          a: 0.55 + k * 0.45
        });
      }
      s.ridges.reverse();   // lớp xa (nhạt) vẽ trước

      /* ── dải ruộng bậc thang ──
         Mỗi dải là một ruy băng ngang có mép trên uốn theo hai sóng sin chồng nhau. Dải càng gần
         người xem thì càng dày, biên độ sóng càng lớn — đó là thứ làm nên cảm giác nhìn chếch xuống. */
      s.bands = [];
      var nb = P ? 22 : 18;
      for (i = 0; i < nb; i++) {
        var k2 = i / nb;
        var y0 = bandY(s, k2);
        var y1 = bandY(s, (i + 1) / nb);
        var thick = Math.max(2, y1 - y0);
        // biên độ sóng vừa phải: to quá thì thửa ruộng thành đồi, mất hẳn dáng bậc thang
        var amp = thick * (0.28 + E.hash2(i, 3) * 0.5) + u * 0.2;
        var f1 = (0.7 + E.hash2(i, 5) * 1.1) / w * TAU;
        var f2 = (1.9 + E.hash2(i, 7) * 1.6) / w * TAU;
        var p1 = E.hash2(i, 9) * TAU;
        var p2 = E.hash2(i, 11) * TAU;
        var water = !!WATER_ROWS[i % WATER_ROWS.length];
        s.bands.push({
          y0: y0,
          y1: y1,
          thick: thick,
          water: water,
          // thửa xa ngả xanh nhạt vì sương, thửa gần đậm và ấm hơn
          color: FIELD[(i * 2 + (i % 3)) % FIELD.length],
          amp: amp,
          f1: f1,
          f2: f2,
          p1: p1,
          p2: p2,
          /* Mép trên = ĐƯỜNG CONG LÒNG THUNG dùng chung (võng xuống ở giữa, hẫng lên hai mép, càng gần
             người xem càng võng sâu) + hai tầng sóng riêng của từng thửa. Thiếu đường cong dùng chung thì
             các bờ ruộng thành những vạch ngang song song, nhìn ra cái rèm chứ không ra thung lũng. */
          top: (function (yy, aa, ff1, ff2, pp1, pp2, va, ww) {
            return function (x) {
              var c = Math.sin(Math.PI * Math.min(1, Math.max(0, x / ww)));
              return yy + c * c * va + Math.sin(x * ff1 + pp1) * aa + Math.sin(x * ff2 + pp2) * aa * 0.35;
            };
          })(y0, amp, f1, f2, p1, p2, (h - s.hz) * 0.2 * (0.2 + k2), w)
        });
      }

      // ── tượng đài trên đồi D1 (bên trái, ngay trên đường chân trời) ──
      var mS = u * (P ? 5.8 : 6.8);
      s.monument = buildMonument(mS);
      s.monW = s.monument.width;
      s.monH = s.monument.height;
      /* Kéo tượng đài ra ngoài quầng sương sáng giữa khung (template.css .stage::before): nằm trong quầng
         là bóng đen bị rửa thành xám, mất hẳn dáng ba chiến sĩ. */
      s.monX = Math.round(w * (P ? 0.17 : 0.145));
      s.monY = Math.round(s.hz - s.monH + u * 0.6);

      // ── nhà sàn Thái trên một thềm ruộng ──
      var hS = u * (P ? 3.4 : 3.8);
      s.house = buildHouse(hS);
      s.houseX = Math.round(w * (P ? 0.74 : 0.79));
      s.houseY = Math.round(bandY(s, P ? 0.26 : 0.24) - s.house.height * 0.82);

      // ── cành hoa ban hai góc trên ──
      var banS = u * (P ? 9.5 : 11);
      s.banL = buildBan(banS, 31, false);
      s.banR = buildBan(banS * 0.86, 77, true);

      // ── cánh ban rơi ──
      s.petals = [];
      var np = Math.max(8, Math.round((P ? 26 : 32) * s.density));
      for (i = 0; i < np; i++) {
        s.petals.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.018 + s.rand() * 0.03,
          sz: u * (0.3 + s.rand() * 0.34),
          sway: 0.5 + s.rand() * 1.5,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 2.4,
          near: s.rand() < 0.35
        });
      }

      // ── sương bò trong lòng thung ──
      s.mist = buildMist(Math.round(u * 46));
      s.mists = [];
      var nm = Math.max(4, Math.round((P ? 7 : 9) * s.density));
      for (i = 0; i < nm; i++) {
        s.mists.push({
          x: s.rand(),
          y: 0.04 + s.rand() * 0.5,
          sp: 0.004 + s.rand() * 0.012,
          sc: 0.6 + s.rand() * 1.1,
          a: 0.2 + s.rand() * 0.34
        });
      }

      // ── đàn chim én ──
      s.birds = [];
      var nbird = Math.max(3, Math.round(6 * s.density));
      for (i = 0; i < nbird; i++) {
        s.birds.push({
          t0: s.rand() * 26,
          y: 0.1 + s.rand() * 0.2,
          sp: 0.055 + s.rand() * 0.05,
          sz: u * (0.5 + s.rand() * 0.45),
          dir: s.rand() < 0.5 ? 1 : -1
        });
      }

      s.base = buildBase(s);
      s.vig = null;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: cơn gió núi ──
      var gust = 0;
      var gustAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / GUST;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.4)) * (1 - q);
          if (pulse > gust) {
            gust = pulse;
            gustAt = ev.drops[i];
          }
        }
      }
      gust *= s.burst;

      // ── nắng bừng trên mặt ruộng nước ──
      if (gust > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = gust * 0.3;
        var fg = ctx.createLinearGradient(0, s.hz, 0, h);
        fg.addColorStop(0, 'rgba(255, 236, 196, .9)');
        fg.addColorStop(0.5, 'rgba(255, 224, 170, .35)');
        fg.addColorStop(1, 'rgba(255, 216, 160, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, s.hz, w, h - s.hz);
        ctx.restore();
      }

      // ── lăn tăn sáng trên các dải ruộng ĐỔ NƯỚC ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.bands.length; i++) {
        var bd = s.bands[i];
        if (!bd.water) continue;
        var shine = 0.1 + 0.07 * Math.sin(t * 0.5 + i * 1.3) + gust * 0.22;
        ctx.globalAlpha = shine;
        ctx.strokeStyle = 'rgba(255, 250, 236, .9)';
        ctx.lineWidth = Math.max(1, bd.thick * 0.1);
        ctx.beginPath();
        var off = Math.sin(t * 0.35 + i) * bd.thick * 0.12;
        for (var x = -2; x <= w + 2; x += Math.max(5, w / 70)) {
          var y = bd.top(x) + bd.thick * 0.42 + off + Math.sin(x * 0.02 + t * 0.9 + i) * bd.thick * 0.08;
          if (x < 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── sương bò trong thung ──
      ctx.save();
      for (i = 0; i < s.mists.length; i++) {
        var m = s.mists[i];
        var mw = s.mist.width * m.sc;
        var mh = s.mist.height * m.sc;
        var mx = wrap(m.x + t * m.sp, 1.4) * (w + mw) - mw * 0.7;
        var my = s.hz + (h - s.hz) * m.y - mh * 0.5 - gust * u * 2.4;
        ctx.globalAlpha = m.a * (0.75 + gust * 0.5);
        ctx.drawImage(s.mist, mx, my, mw, mh);
      }
      ctx.restore();

      // ── nhà sàn + khói bếp ──
      ctx.drawImage(s.house, s.houseX, s.houseY);
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#efe6da';
      for (i = 0; i < 5; i++) {
        var sk = (t * 0.26 + i * 0.2) % 1;
        var sx = s.houseX + s.house.width * 0.5 + Math.sin(sk * 5 + i) * u * 1.6;
        var sy = s.houseY - sk * u * 7;
        ctx.globalAlpha = 0.26 * (1 - sk);
        ctx.beginPath();
        ctx.arc(sx, sy, u * (0.5 + sk * 1.5), 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── tượng đài + lá cờ phất ──
      ctx.drawImage(s.monument, s.monX, s.monY);
      var fx = s.monX + s.monW * 0.49 + Math.max(1.4, s.monW * 0.022);
      var fy = s.monY + s.monH * 0.03;
      var fw = s.monW * 0.52;
      var fh = s.monH * 0.13;
      var wave = 0.5 + gust * 1.6;
      ctx.save();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      for (var fi = 0; fi <= 10; fi++) {
        var fk = fi / 10;
        ctx.lineTo(fx + fw * fk, fy + Math.sin(fk * 5 - t * 4.2) * fh * 0.22 * wave * fk);
      }
      for (var fj = 10; fj >= 0; fj--) {
        var fk2 = fj / 10;
        ctx.lineTo(fx + fw * fk2, fy + fh + Math.sin(fk2 * 5 - t * 4.2) * fh * 0.22 * wave * fk2);
      }
      ctx.closePath();
      ctx.fill();
      // ngôi sao vàng
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      var sxx = fx + fw * 0.42;
      var syy = fy + fh * 0.5;
      for (var sp2 = 0; sp2 < 10; sp2++) {
        var sa = -Math.PI / 2 + sp2 * Math.PI / 5;
        var sr = sp2 % 2 ? fh * 0.14 : fh * 0.33;
        var px = sxx + Math.cos(sa) * sr;
        var py = syy + Math.sin(sa) * sr;
        if (sp2 === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // ── đàn chim én ──
      ctx.save();
      ctx.strokeStyle = 'rgba(46, 52, 78, .72)';
      ctx.lineCap = 'round';
      for (i = 0; i < s.birds.length; i++) {
        var b = s.birds[i];
        var bk = wrap((t - b.t0) * b.sp, 1.3) - 0.15;
        if (bk < 0 || bk > 1) continue;
        var bx = b.dir > 0 ? bk * w : (1 - bk) * w;
        var by = h * b.y + Math.sin(bk * 6 + i) * u * 2.2;
        var flap = Math.sin(t * 9 + i * 2) * 0.5 + 0.5;
        ctx.lineWidth = Math.max(1, b.sz * 0.22);
        ctx.beginPath();
        ctx.moveTo(bx - b.sz, by + b.sz * flap * 0.5);
        ctx.quadraticCurveTo(bx - b.sz * 0.3, by - b.sz * 0.3, bx, by);
        ctx.quadraticCurveTo(bx + b.sz * 0.3, by - b.sz * 0.3, bx + b.sz, by + b.sz * flap * 0.5);
        ctx.stroke();
      }
      ctx.restore();

      // ── cành hoa ban hai góc ──
      ctx.drawImage(s.banL, -s.banL.width * 0.08, -s.banL.height * 0.1);
      ctx.drawImage(s.banR, w - s.banR.width * 0.92, -s.banR.height * 0.12);

      // ── cánh ban rơi (gió cuốn thành luồng lúc chuyển cảnh) ──
      ctx.save();
      for (i = 0; i < s.petals.length; i++) {
        var p = s.petals[i];
        if (s.quiet && !p.near && p.x > 0.3 && p.x < 0.7) continue;
        var py2 = wrap(p.y + t * p.sp, 1.25) - 0.12;
        if (py2 < -0.08 || py2 > 1.08) continue;
        var drift = Math.sin(t * 0.8 * p.sway + p.ph) * 0.035 * p.sway;
        var push = gust * easeOut4((t - gustAt) / GUST) * 0.26 * (0.4 + p.sway * 0.5);
        var px2 = wrap(p.x + drift + push, 1.2) * w;
        var sz = p.sz * (p.near ? 1.35 : 1);
        ctx.save();
        ctx.translate(px2, py2 * h);
        ctx.rotate(p.ph + t * p.spin);
        // cánh ban: bóp bề ngang theo cos(xoay) cho ra cảm giác lật mặt
        ctx.scale(Math.max(0.2, Math.abs(Math.cos(t * p.spin * 0.8 + p.ph))), 1);
        ctx.globalAlpha = p.near ? 0.92 : 0.6;
        ctx.fillStyle = BAN_PETAL;
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.quadraticCurveTo(sz * 0.72, -sz * 0.2, 0, sz);
        ctx.quadraticCurveTo(-sz * 0.72, -sz * 0.2, 0, -sz);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // ── viền tối quanh khung cho chữ nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.22, w / 2, h * 0.46, Math.max(w, h) * 0.74);
        vgr.addColorStop(0, 'rgba(26, 30, 50, 0)');
        vgr.addColorStop(0.62, 'rgba(26, 30, 50, .14)');
        vgr.addColorStop(1, 'rgba(22, 26, 44, .5)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
