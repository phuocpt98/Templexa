/*
 * Mẫu "Hà Nội" — mùa thu bên Hồ Gươm. Mẫu mở đầu bộ theo văn hoá các tỉnh thành Việt Nam (user đặt hàng 2026-10-02).
 *
 * Cảnh dựng từ những thứ ai cũng nhận ra ngay là Hà Nội:
 *   - trời thu vàng nắng, mây mỏng trôi, đàn chim bay ngang;
 *   - dải phố cổ mái ngói lô xô, cửa sổ lên đèn vàng ấm lúc chiều xuống;
 *   - Khuê Văn Các (Văn Miếu) với ô cửa tròn đặc trưng, nép trong vòm cây;
 *   - cầu Thê Húc đỏ son cong cong dẫn ra đền Ngọc Sơn;
 *   - Tháp Rùa đứng giữa hồ Gươm, mặt nước lục thuỷ in bóng tất cả và gợn sóng;
 *   - bờ hồ có xe đạp chở hoa đạp ngang qua;
 *   - lá bàng / lá sấu vàng rơi đầy trời, hoa sữa bay li ti.
 *
 * Chuyển cảnh: một cơn gió thu cuốn lá vàng thổi ngang màn, mặt hồ lan một vòng sóng, nắng loé lên một nhịp.
 *
 * Bóng phản chiếu dưới nước được DỰNG SẴN vào nền tĩnh (lật dọc + nhoè + mờ), lúc chạy chỉ phủ thêm các vệt sóng
 * chuyển động lên trên — rẻ hơn nhiều so với vẽ lại cảnh mỗi khung mà nhìn vẫn rung rinh đúng kiểu mặt nước.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra giống màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.25;      // quãng chuyển cảnh của khung chung (chữ cảnh mới hiện ở 72% quãng này)
  var GUST = 3.2;       // cơn gió thu thổi trong 3,2 giây rồi lặng
  var INTRO = 2;        // nền hiện dần 2 giây lúc mở màn (SlideScenes.TIMING.introMs)

  /* Bảng màu mùa thu Hà Nội. Nền SÁNG (khác phần lớn mẫu khác đang là nền đêm) nên chữ của template.css
     là nâu mực đậm — xem ghi chú "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README. */
  var SKY_TOP = '#9fc2cc';
  var SKY_MID = '#e7dcbd';
  var SKY_LOW = '#f7cf98';
  var SUN = 'rgba(255, 226, 158, ';
  var WATER_TOP = '#6f8a66';     // lục thuỷ — hồ Gươm vốn xanh rêu
  var WATER_DEEP = '#2b3f33';
  var QUAY = '#3a2f22';          // bờ hồ lát đá, tông nâu ấm
  var VERMILION = '#d8452b';     // đỏ son cầu Thê Húc
  var ROOF = '#9c4a30';

  /* Lá thu: vàng ruộm, vàng cam, đỏ nâu và vài chiếc còn xanh cho đỡ đều màu. */
  var LEAF = [
    { a: '#f3c860', b: '#d79a33' },
    { a: '#eaa94a', b: '#c3762a' },
    { a: '#dd8a44', b: '#a9531f' },
    { a: '#c9603a', b: '#8e3a1c' },
    { a: '#c9cf79', b: '#8d9a42' }
  ];

  function withAlpha(color, a) {
    var p = color.slice(color.indexOf('(') + 1, color.lastIndexOf(')')).split(',');
    return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')';
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /** Nhoè rẻ tiền: vẽ lại ảnh nhiều lượt lệch nhau một chút, mờ dần — không dùng ctx.filter cho chắc khi xuất video. */
  function blurInto(g, img, x, y, w, h, spread, times) {
    for (var i = 0; i < times; i++) {
      var ang = (i / times) * TAU;
      g.globalAlpha = 1 / times;
      g.drawImage(img, x + Math.cos(ang) * spread, y + Math.sin(ang) * spread, w, h);
    }
    g.globalAlpha = 1;
  }

  // ── Mái ngói, nhà phố cổ ───────────────────────────────────────────────────

  /** Một nếp mái ngói có đầu đao cong lên — nét nhận ra kiến trúc Việt ngay từ bóng đổ. */
  function roofPath(g, cx, y, half, rise, flick) {
    g.beginPath();
    g.moveTo(cx - half, y);
    g.quadraticCurveTo(cx - half * 0.55, y - rise * 0.75, cx, y - rise);
    g.quadraticCurveTo(cx + half * 0.55, y - rise * 0.75, cx + half, y);
    // đầu đao hất lên hai bên
    g.quadraticCurveTo(cx + half * 0.72, y + flick * 0.35, cx + half + flick, y - flick * 0.55);
    g.lineTo(cx + half * 0.86, y + rise * 0.12);
    g.lineTo(cx - half * 0.86, y + rise * 0.12);
    g.lineTo(cx - half - flick, y - flick * 0.55);
    g.quadraticCurveTo(cx - half * 0.72, y + flick * 0.35, cx - half, y);
    g.closePath();
  }

  /** Dải phố cổ: nhà ống cao thấp lô xô, mái ngói, cửa sổ nhỏ (sẽ lên đèn lúc chạy). */
  function buildStreet(s, W, H, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var x = -W * 0.04;
    var lamps = [];
    while (x < W) {
      var bw = W * (0.05 + rand() * 0.055);
      var bh = H * (0.42 + rand() * 0.52);
      var y = H - bh;
      var wall = ['#d9b377', '#c89a5e', '#b98a52', '#e2c489', '#cfa96f'][(rand() * 5) | 0];
      g.fillStyle = wall;
      g.fillRect(x, y, bw, bh);
      // mái ngói nhô ra hai bên
      g.fillStyle = ROOF;
      g.beginPath();
      g.moveTo(x - bw * 0.1, y);
      g.lineTo(x + bw * 0.16, y - bh * 0.1);
      g.lineTo(x + bw * 0.84, y - bh * 0.1);
      g.lineTo(x + bw * 1.1, y);
      g.closePath();
      g.fill();
      // viền tường cho hàng nhà tách khỏi nhau
      g.fillStyle = 'rgba(90, 60, 32, .22)';
      g.fillRect(x + bw - 1, y, 1.5, bh);
      // cửa sổ: nhớ vị trí để lúc chạy thắp đèn
      var cols = 1 + ((rand() * 2) | 0);
      var rows = 1 + ((rand() * 3) | 0);
      var ww = bw / (cols * 2 + 1);
      var wh = Math.min(bh / (rows * 2 + 1), ww * 1.5);
      for (var r = 0; r < rows; r++) {
        for (var k = 0; k < cols; k++) {
          var wx = x + ww * (1 + k * 2);
          var wy = y + bh * 0.16 + wh * (r * 1.9);
          if (wy + wh > H - 2) continue;
          g.fillStyle = 'rgba(70, 48, 28, .55)';
          g.fillRect(wx, wy, ww, wh);
          lamps.push({ x: wx + ww / 2, y: wy + wh / 2, w: ww, h: wh, ph: rand() * TAU, on: rand() });
        }
      }
      x += bw * (1.02 + rand() * 0.1);
    }
    return { img: c, lamps: lamps };
  }

  // ── Các công trình nhận ra ngay là Hà Nội ─────────────────────────────────

  /** Tháp Rùa giữa hồ Gươm: ba tầng nhỏ dần, tầng dưới có vòm cuốn, trên cùng là vọng lâu. */
  function buildTower(S) {
    var W = S * 1.5;
    var H = S * 2.05;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var stone = g.createLinearGradient(0, 0, 0, H);
    stone.addColorStop(0, '#8d8468');
    stone.addColorStop(0.55, '#6f6a51');
    stone.addColorStop(1, '#4f4c39');
    var cx = W / 2;
    var tiers = [
      { w: S * 1.06, h: S * 0.62, arches: 4 },
      { w: S * 0.82, h: S * 0.52, arches: 3 },
      { w: S * 0.58, h: S * 0.44, arches: 2 }
    ];
    var y = H - S * 0.12;
    // nền đảo cỏ
    g.fillStyle = '#56603f';
    g.beginPath();
    g.ellipse(cx, H - S * 0.06, S * 0.78, S * 0.13, 0, 0, TAU);
    g.fill();
    for (var i = 0; i < tiers.length; i++) {
      var tr = tiers[i];
      g.fillStyle = stone;
      g.fillRect(cx - tr.w / 2, y - tr.h, tr.w, tr.h);
      // vòm cuốn
      g.fillStyle = 'rgba(48, 40, 28, .62)';
      var aw = tr.w / (tr.arches * 2 + 1);
      for (var k = 0; k < tr.arches; k++) {
        var ax = cx - tr.w / 2 + aw * (1 + k * 2);
        var ah = tr.h * 0.62;
        var ay = y - ah;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(ax, ay - (tr.h * 0.38 - aw / 2));
        g.arc(ax + aw / 2, ay - (tr.h * 0.38 - aw / 2), aw / 2, Math.PI, 0);
        g.lineTo(ax + aw, ay);
        g.closePath();
        g.fill();
      }
      // mái ngói của tầng
      g.fillStyle = '#5e5740';
      roofPath(g, cx, y - tr.h, tr.w / 2 + S * 0.08, S * 0.1, S * 0.07);
      g.fill();
      y -= tr.h + S * 0.07;
    }
    // vọng lâu trên cùng
    g.fillStyle = stone;
    g.fillRect(cx - S * 0.16, y - S * 0.2, S * 0.32, S * 0.2);
    g.fillStyle = '#5e5740';
    roofPath(g, cx, y - S * 0.2, S * 0.3, S * 0.13, S * 0.08);
    g.fill();
    return c;
  }

  /** Khuê Văn Các: hai tầng, tầng trên có bốn ô cửa TRÒN — chi tiết làm nên biểu tượng của Hà Nội. */
  function buildPavilion(S) {
    var W = S * 1.7;
    var H = S * 2.2;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var base = H - S * 0.08;
    // 4 trụ đá vuông ở tầng dưới
    g.fillStyle = '#9a8b6e';
    [-0.46, -0.16, 0.16, 0.46].forEach(function (k) {
      g.fillRect(cx + S * k - S * 0.07, base - S * 0.72, S * 0.14, S * 0.72);
    });
    g.fillStyle = 'rgba(52, 42, 28, .35)';
    g.fillRect(cx - S * 0.6, base - S * 0.06, S * 1.2, S * 0.06);
    // sàn gác
    g.fillStyle = '#6d4a2e';
    g.fillRect(cx - S * 0.62, base - S * 0.8, S * 1.24, S * 0.09);
    // thân gác gỗ sơn son
    var wood = g.createLinearGradient(0, base - S * 1.5, 0, base - S * 0.8);
    wood.addColorStop(0, '#a0472c');
    wood.addColorStop(1, '#80321f');
    g.fillStyle = wood;
    g.fillRect(cx - S * 0.52, base - S * 1.46, S * 1.04, S * 0.66);
    // ô cửa tròn (mặt trước thấy 2 ô)
    [-0.24, 0.24].forEach(function (k) {
      var r = S * 0.19;
      g.beginPath();
      g.arc(cx + S * k, base - S * 1.14, r, 0, TAU);
      g.fillStyle = '#f2e3c2';
      g.fill();
      g.lineWidth = Math.max(1, S * 0.035);
      g.strokeStyle = '#6d2f1c';
      g.stroke();
      // nan cửa toả ra như tia mặt trời
      g.save();
      g.beginPath();
      g.arc(cx + S * k, base - S * 1.14, r, 0, TAU);
      g.clip();
      g.strokeStyle = 'rgba(109, 47, 28, .8)';
      g.lineWidth = Math.max(1, S * 0.02);
      for (var a = 0; a < 8; a++) {
        g.beginPath();
        g.moveTo(cx + S * k, base - S * 1.14);
        g.lineTo(cx + S * k + Math.cos((a / 8) * TAU) * r, base - S * 1.14 + Math.sin((a / 8) * TAU) * r);
        g.stroke();
      }
      g.restore();
    });
    // hai tầng mái
    g.fillStyle = ROOF;
    roofPath(g, cx, base - S * 1.46, S * 0.72, S * 0.26, S * 0.16);
    g.fill();
    roofPath(g, cx, base - S * 0.78, S * 0.78, S * 0.2, S * 0.17);
    g.fill();
    return c;
  }

  /** Cầu Thê Húc: vòng cầu đỏ son có lan can và hàng cột chống xuống nước. */
  function buildBridge(S) {
    var W = S * 2.3;
    var H = S * 0.86;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var y0 = H * 0.78;
    var rise = H * 0.5;
    function arc(off, thick) {
      g.beginPath();
      g.moveTo(0, y0 - off);
      g.quadraticCurveTo(W / 2, y0 - off - rise * 2, W, y0 - off);
      g.lineWidth = thick;
      g.stroke();
    }
    // cột chống xuống nước — thưa và mảnh, nhiều quá thành hàng rào
    g.strokeStyle = withAlpha('rgba(168, 50, 30, 1)', 0.75);
    g.lineWidth = Math.max(1, S * 0.026);
    for (var i = 1; i < 6; i++) {
      var k = i / 6;
      var bx = k * W;
      var by = y0 - (1 - Math.pow(2 * k - 1, 2)) * rise;
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx, H);
      g.stroke();
    }
    // mặt cầu + lan can
    g.strokeStyle = VERMILION;
    arc(0, Math.max(2, S * 0.1));
    g.strokeStyle = '#ef6a44';
    arc(S * 0.17, Math.max(1, S * 0.045));
    // con tiện lan can
    g.strokeStyle = withAlpha('rgba(216, 69, 43, 1)', 0.85);
    g.lineWidth = Math.max(1, S * 0.03);
    for (var j = 0; j <= 14; j++) {
      var q = j / 14;
      var px = q * W;
      var py = y0 - (1 - Math.pow(2 * q - 1, 2)) * rise;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px, py - S * 0.17);
      g.stroke();
    }
    return c;
  }

  /** Vòm cây cổ thụ ven hồ — khối lá tròn chồng lên nhau, có thân cây. */
  function buildTree(S, seed, tone) {
    var W = S * 1.9;
    var H = S * 2;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    g.strokeStyle = '#4a3827';
    g.lineWidth = Math.max(1.5, S * 0.09);
    g.beginPath();
    g.moveTo(W / 2, H);
    g.lineTo(W / 2 - S * 0.06, H * 0.56);
    g.stroke();
    for (var b = 0; b < 3; b++) {
      g.lineWidth = Math.max(1, S * 0.05);
      g.beginPath();
      g.moveTo(W / 2 - S * 0.04, H * (0.68 - b * 0.06));
      g.lineTo(W / 2 + (b % 2 ? 1 : -1) * S * (0.3 + b * 0.1), H * (0.5 - b * 0.08));
      g.stroke();
    }
    for (var i = 0; i < 16; i++) {
      var r = S * (0.26 + rand() * 0.3);
      var cx = W / 2 + (rand() - 0.5) * S * 1.1;
      var cy = H * 0.42 + (rand() - 0.5) * H * 0.42;
      g.globalAlpha = 0.6 + rand() * 0.4;
      g.fillStyle = tone[(rand() * tone.length) | 0];
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  /** Xe đạp chở hoa — hình bóng quen thuộc của phố Hà Nội, sọt hoa phía sau nở bung. */
  function buildBike(S) {
    var W = S * 2.4;
    var H = S * 1.55;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(99);
    var wr = S * 0.42;
    var base = H - S * 0.06;
    g.strokeStyle = '#2a2118';
    g.lineWidth = Math.max(1.4, S * 0.055);
    // hai bánh
    [S * 0.52, W - S * 0.56].forEach(function (x) {
      g.beginPath();
      g.arc(x, base - wr, wr, 0, TAU);
      g.stroke();
    });
    var bx = S * 0.52;
    var fx = W - S * 0.56;
    var by = base - wr;
    // khung xe
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx + S * 0.46, by);
    g.lineTo(bx + S * 0.2, by - S * 0.52);
    g.closePath();
    g.moveTo(bx + S * 0.46, by);
    g.lineTo(fx, by);
    g.moveTo(bx + S * 0.2, by - S * 0.52);
    g.lineTo(fx, by);
    g.moveTo(fx, by);
    g.lineTo(fx - S * 0.06, by - S * 0.62);
    g.stroke();
    // ghi đông + yên
    g.beginPath();
    g.moveTo(fx - S * 0.26, by - S * 0.66);
    g.lineTo(fx + S * 0.1, by - S * 0.6);
    g.moveTo(bx + S * 0.08, by - S * 0.58);
    g.lineTo(bx + S * 0.34, by - S * 0.58);
    g.stroke();
    // sọt hoa sau xe: nan sọt rồi tới hoa
    g.fillStyle = '#8a6334';
    g.fillRect(bx - S * 0.18, by - S * 0.92, S * 0.74, S * 0.34);
    g.strokeStyle = 'rgba(40, 28, 16, .5)';
    g.lineWidth = Math.max(1, S * 0.02);
    for (var n = 1; n < 4; n++) {
      g.beginPath();
      g.moveTo(bx - S * 0.18 + (S * 0.74 * n) / 4, by - S * 0.92);
      g.lineTo(bx - S * 0.18 + (S * 0.74 * n) / 4, by - S * 0.58);
      g.stroke();
    }
    var petals = ['#f0758f', '#f7a8bb', '#ffd9e2', '#f6e3a8', '#ef9f54'];
    for (var i = 0; i < 46; i++) {
      var px = bx - S * 0.2 + rand() * S * 0.8;
      var py = by - S * 0.94 - rand() * S * 0.42;
      g.fillStyle = petals[(rand() * petals.length) | 0];
      g.beginPath();
      g.arc(px, py, S * (0.045 + rand() * 0.05), 0, TAU);
      g.fill();
    }
    // vài cọng lá xanh thò ra
    g.strokeStyle = '#5d7a3c';
    g.lineWidth = Math.max(1, S * 0.025);
    for (var l = 0; l < 7; l++) {
      var lx = bx - S * 0.1 + rand() * S * 0.7;
      g.beginPath();
      g.moveTo(lx, by - S * 0.9);
      g.quadraticCurveTo(lx + (rand() - 0.5) * S * 0.3, by - S * 1.2, lx + (rand() - 0.5) * S * 0.5, by - S * 1.3);
      g.stroke();
    }
    return c;
  }

  /** Chiếc lá: phiến lá có gân giữa và gân phụ, tô chuyển sắc cho ra chất lá thu. */
  function buildLeaf(S, tone) {
    var c = E.makeCanvas(S * 1.3, S * 2);
    var g = c.getContext('2d');
    var cx = c.width / 2;
    var grad = g.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, tone.a);
    grad.addColorStop(1, tone.b);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx, S * 0.06);
    g.bezierCurveTo(cx + S * 0.72, S * 0.52, cx + S * 0.6, S * 1.48, cx, S * 1.9);
    g.bezierCurveTo(cx - S * 0.6, S * 1.48, cx - S * 0.72, S * 0.52, cx, S * 0.06);
    g.closePath();
    g.fill();
    g.strokeStyle = withAlpha('rgba(90, 52, 20, 1)', 0.45);
    g.lineWidth = Math.max(1, S * 0.05);
    g.beginPath();
    g.moveTo(cx, S * 0.12);
    g.lineTo(cx, S * 1.98);
    g.stroke();
    g.lineWidth = Math.max(0.8, S * 0.03);
    for (var i = 1; i <= 4; i++) {
      var y = S * (0.3 + i * 0.3);
      g.beginPath();
      g.moveTo(cx, y);
      g.lineTo(cx + S * 0.42, y + S * 0.22);
      g.moveTo(cx, y);
      g.lineTo(cx - S * 0.42, y + S * 0.22);
      g.stroke();
    }
    return c;
  }

  /** Chùm hoa sữa: mấy chấm trắng ngà chụm lại, nhỏ xíu, bay là là. */
  function buildBlossom(S) {
    var c = E.makeCanvas(S * 2, S * 2);
    var g = c.getContext('2d');
    var rand = E.mulberry32(17);
    for (var i = 0; i < 9; i++) {
      var a = rand() * TAU;
      var r = rand() * S * 0.55;
      g.fillStyle = 'rgba(255, 252, 238, ' + (0.5 + rand() * 0.5).toFixed(2) + ')';
      g.beginPath();
      g.arc(S + Math.cos(a) * r, S + Math.sin(a) * r, S * (0.14 + rand() * 0.12), 0, TAU);
      g.fill();
    }
    return c;
  }

  // ── Nền tĩnh: trời, phố, công trình, hồ (kèm bóng in xuống nước) và bờ ────

  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var P = s.portrait;
    var wy = s.waterY;
    var qy = s.quayY;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');

    // trời thu
    var sky = g.createLinearGradient(0, 0, 0, wy);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(0.45, SKY_MID);
    sky.addColorStop(1, SKY_LOW);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, wy);

    // nắng chiều hắt từ phía mặt trời
    var sg = g.createRadialGradient(s.sun[0], s.sun[1], 0, s.sun[0], s.sun[1], Math.max(w, h) * 0.6);
    sg.addColorStop(0, SUN + '0.85)');
    sg.addColorStop(0.3, SUN + '0.28)');
    sg.addColorStop(1, SUN + '0)');
    g.fillStyle = sg;
    g.fillRect(0, 0, w, wy);

    // ── lớp cảnh trên bờ: vẽ vào một canvas riêng để lát nữa lật xuống làm bóng nước ──
    var scene = E.makeCanvas(w, Math.ceil(wy));
    var sc = scene.getContext('2d');

    // dải phố cổ xa, mờ hơn
    sc.globalAlpha = 0.5;
    sc.drawImage(s.farStreet.img, 0, wy - s.farStreet.img.height * 1.02, w, s.farStreet.img.height);
    sc.globalAlpha = 1;
    sc.drawImage(s.street.img, 0, wy - s.street.img.height, w, s.street.img.height);

    // Khuê Văn Các nép bên trái, trong vòm cây
    sc.drawImage(s.pavilion, s.pav[0], s.pav[1], s.pavW, s.pavH);

    // cây ven hồ (sau Khuê Văn Các để thành vòm cây ôm lấy gác)
    s.trees.forEach(function (tr) {
      sc.drawImage(tr.img, tr.x, wy - tr.h + u * 0.4, tr.w, tr.h);
    });

    // bờ cỏ bên kia hồ: một vệt xanh đậm cho thành phố lùi hẳn ra sau mặt nước
    var bank = sc.createLinearGradient(0, wy - u * 1.5, 0, wy);
    bank.addColorStop(0, 'rgba(60, 76, 44, 0)');
    bank.addColorStop(0.5, 'rgba(60, 76, 44, .75)');
    bank.addColorStop(1, 'rgba(44, 58, 34, .95)');
    sc.fillStyle = bank;
    sc.fillRect(0, wy - u * 1.5, w, u * 1.5);

    // cầu Thê Húc bắc ngang, chân cầu chạm đúng mép nước
    sc.drawImage(s.bridge, s.bri[0], s.bri[1], s.briW, s.briH);

    g.drawImage(scene, 0, 0);

    /* Màn sương nắng phủ lên bờ bên kia: phố xá lùi ra xa, nhường chỗ cho Tháp Rùa (vẽ sau, ở ngay mặt nước)
       nổi lên rõ ràng. Không có lớp này thì tháp lẫn vào dãy nhà cùng tông be. */
    var haze = g.createLinearGradient(0, wy - u * 16, 0, wy);
    haze.addColorStop(0, 'rgba(255, 240, 210, 0)');
    haze.addColorStop(0.55, 'rgba(255, 238, 204, .16)');
    haze.addColorStop(1, 'rgba(255, 234, 196, .34)');
    g.fillStyle = haze;
    g.fillRect(0, wy - u * 16, w, u * 16);

    // ── mặt hồ ──
    var wat = g.createLinearGradient(0, wy, 0, qy);
    wat.addColorStop(0, WATER_TOP);
    wat.addColorStop(0.45, '#4a6450');
    wat.addColorStop(1, WATER_DEEP);
    g.fillStyle = wat;
    g.fillRect(0, wy, w, qy - wy);

    /* Bóng lộn ngược của cả cảnh, nhoè và mờ dần theo chiều sâu.
       ⚠️ Sau scale(1, -1) thì ảnh vẽ ở y = dy hiện lên màn ở [-dy - cao, -dy]; muốn mép DƯỚI của cảnh
          (chính là mép nước) nằm đúng ở đỉnh vùng nước thì dy = -wy. Trừ nhầm là bóng trôi mất khỏi khung. */
    var mirror = E.makeCanvas(w, Math.ceil(qy - wy));
    var mg = mirror.getContext('2d');
    mg.save();
    mg.scale(1, -1);
    blurInto(mg, scene, 0, -wy, w, wy, Math.max(1, u * 0.22), 6);
    mg.restore();
    // mờ dần xuống đáy
    mg.globalCompositeOperation = 'destination-in';
    var fade = mg.createLinearGradient(0, 0, 0, qy - wy);
    fade.addColorStop(0, 'rgba(0, 0, 0, .5)');
    fade.addColorStop(0.5, 'rgba(0, 0, 0, .18)');
    fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    mg.fillStyle = fade;
    mg.fillRect(0, 0, w, qy - wy);
    g.globalAlpha = 0.85;
    g.drawImage(mirror, 0, wy);
    g.globalAlpha = 1;
    s.mirror = mirror;

    /* Tháp Rùa vẽ SAU mặt nước và chân lún xuống dưới mép nước — có thế tháp mới thật là đứng GIỮA HỒ.
       Nếu vẽ chung vào lớp cảnh trên bờ thì nó bị cắt đúng mép nước và nhìn như một ngôi nhà trong phố. */
    var isx = s.tow[0] + s.towW / 2;
    var towBase = s.tow[1] + s.towH;          // chân tháp, đã nằm dưới mép nước
    g.fillStyle = '#4e5c3c';
    g.beginPath();
    g.ellipse(isx, towBase - u * 0.2, s.towW * 0.58, u * 0.62, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(26, 38, 26, .4)';
    g.beginPath();
    g.ellipse(isx, towBase + u * 0.3, s.towW * 0.5, u * 0.34, 0, 0, TAU);
    g.fill();
    g.drawImage(s.tower, s.tow[0], s.tow[1], s.towW, s.towH);
    // bóng tháp đổ xuống nước
    var tm = E.makeCanvas(Math.ceil(s.towW), Math.ceil(s.towH));
    var tmg = tm.getContext('2d');
    tmg.save();
    tmg.scale(1, -1);
    blurInto(tmg, s.tower, 0, -s.towH, s.towW, s.towH, Math.max(1, u * 0.18), 5);
    tmg.restore();
    tmg.globalCompositeOperation = 'destination-in';
    var tfade = tmg.createLinearGradient(0, 0, 0, s.towH);
    tfade.addColorStop(0, 'rgba(0, 0, 0, .55)');
    tfade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    tmg.fillStyle = tfade;
    tmg.fillRect(0, 0, s.towW, s.towH);
    g.globalAlpha = 0.8;
    g.drawImage(tm, s.tow[0], towBase);
    g.globalAlpha = 1;

    /* Vùng nắng loang dưới chân mặt trời. Dùng vệt tròn mờ chứ KHÔNG dùng hình thang: cạnh thẳng của hình thang
       nhìn ra ngay là hình vẽ. Lăn tăn ánh nắng trên vệt này do phần draw() rắc thêm lúc chạy. */
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(s.sun[0], wy + (qy - wy) * 0.28);
    g.scale(u * 10, (qy - wy) * 0.62);
    var lane = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    lane.addColorStop(0, 'rgba(255, 228, 164, .3)');
    lane.addColorStop(0.5, 'rgba(255, 216, 140, .1)');
    lane.addColorStop(1, 'rgba(255, 206, 122, 0)');
    g.fillStyle = lane;
    g.fillRect(-2, -2, 4, 4);
    g.restore();

    // ── bờ hồ lát đá + lan can ──
    var quay = g.createLinearGradient(0, qy, 0, h);
    quay.addColorStop(0, '#4b3c2b');
    quay.addColorStop(1, QUAY);
    g.fillStyle = quay;
    g.fillRect(0, qy, w, h - qy);
    g.fillStyle = 'rgba(255, 226, 170, .16)';
    g.fillRect(0, qy, w, Math.max(1, u * 0.18));
    // lan can bờ hồ
    g.strokeStyle = 'rgba(247, 226, 182, .3)';
    g.lineWidth = Math.max(1, u * 0.12);
    var ry = qy + (h - qy) * 0.3;
    g.beginPath();
    g.moveTo(0, ry);
    g.lineTo(w, ry);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.1);
    for (var px = u * 1.5; px < w; px += u * (P ? 4.6 : 5.4)) {
      g.beginPath();
      g.moveTo(px, ry - u * 0.5);
      g.lineTo(px, ry + u * 0.9);
      g.stroke();
    }
    // cột đèn bờ hồ: thân cao, tay cong, bóng đèn tròn (lúc chạy sẽ sáng vàng)
    s.lampPosts = [];
    var step = w / (P ? 3 : 5);
    for (var lx = step * 0.45; lx < w; lx += step) {
      var ly = qy + (h - qy) * 0.26;
      var lh = u * (P ? 5 : 5.8);
      g.strokeStyle = '#2a2117';
      g.lineWidth = Math.max(1.4, u * 0.16);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx, ly - lh);
      g.quadraticCurveTo(lx, ly - lh - u * 0.7, lx + u * 0.85, ly - lh - u * 0.7);
      g.stroke();
      g.fillStyle = '#2a2117';
      g.beginPath();
      g.ellipse(lx, ly + u * 0.1, u * 0.5, u * 0.16, 0, 0, TAU);
      g.fill();
      s.lampPosts.push({ x: lx + u * 0.85, y: ly - lh - u * 0.45, r: u * 0.42 });
    }
    return c;
  }

  /** Các vệt sóng ngang trên hồ — dựng sẵn thành một dải để lúc chạy chỉ việc trượt lên xuống. */
  function buildRipples(s) {
    var w = s.w;
    var hh = Math.ceil(s.quayY - s.waterY);
    var c = E.makeCanvas(w, hh);
    var g = c.getContext('2d');
    var rand = E.mulberry32(5150);
    var rows = Math.max(14, Math.round(hh / (s.u * 1.1)));
    for (var i = 0; i < rows; i++) {
      var k = i / rows;
      var y = Math.pow(k, 1.25) * hh;
      var alpha = (1 - k) * 0.3 + 0.05;
      g.strokeStyle = 'rgba(236, 246, 226, ' + alpha.toFixed(3) + ')';
      g.lineWidth = Math.max(1, s.u * (0.07 + k * 0.1));
      var seg = w * (0.05 + rand() * 0.16);
      var x = -rand() * seg;
      while (x < w) {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + seg * 0.5, y + Math.max(1, s.u * 0.2) * (rand() - 0.5), x + seg, y);
        g.stroke();
        x += seg * (1.3 + rand() * 1.4);
        seg = w * (0.05 + rand() * 0.16);
      }
    }
    return c;
  }

  /** Mây thu mỏng như khói, mép dưới hắt nắng vàng. */
  function buildCloud(seed, W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    for (var i = 0; i < 16; i++) {
      var r = H * (0.22 + rand() * 0.3);
      var x = r + rand() * (W - r * 2);
      var y = H * (0.35 + rand() * 0.4);
      var grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(255, 250, 238, .5)');
      grd.addColorStop(0.55, 'rgba(255, 244, 222, .22)');
      grd.addColorStop(1, 'rgba(255, 240, 215, 0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  // ── Khai báo mẫu ──────────────────────────────────────────────────────────

  E.define('ha-noi', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var rand = s.rand;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt lá ở vùng giữa cho khỏi rối
      s.quiet = !!(s.opts && s.opts.quiet);

      s.waterY = Math.round(h * (P ? 0.62 : 0.58));
      s.quayY = Math.round(h * (P ? 0.86 : 0.86));
      s.sun = [Math.round(w * (P ? 0.72 : 0.78)), Math.round(h * (P ? 0.17 : 0.2))];

      // dải phố cổ: một dải xa mờ và một dải gần rõ
      s.farStreet = buildStreet(s, Math.ceil(w), Math.ceil(h * 0.14), 821);
      s.street = buildStreet(s, Math.ceil(w), Math.ceil(h * (P ? 0.13 : 0.16)), 404);

      // Khuê Văn Các bên trái, Tháp Rùa giữa hồ bên phải, cầu Thê Húc bắc ngang giữa.
      // Ba cái này là thứ người xem nhận ra Hà Nội ngay -> để chân chạm đúng mép nước và KHÔNG cho cây che.
      var pavS = u * (P ? 6 : 7);
      s.pavilion = buildPavilion(pavS);
      s.pavW = s.pavilion.width;
      s.pavH = s.pavilion.height;
      s.pav = [Math.round(w * (P ? 0.07 : 0.05)), Math.round(s.waterY - s.pavH - u * 0.2)];

      var towS = u * (P ? 6.6 : 8);
      s.tower = buildTower(towS);
      s.towW = s.tower.width;
      s.towH = s.tower.height;
      // chân tháp lún xuống dưới mép nước -> tháp nổi hẳn trên mặt hồ
      s.tow = [Math.round(w * (P ? 0.56 : 0.66)), Math.round(s.waterY - s.towH + u * 2.4)];

      var briS = u * (P ? 6 : 7.2);
      s.bridge = buildBridge(briS);
      s.briW = s.bridge.width;
      s.briH = s.bridge.height;
      s.bri = [Math.round(w * (P ? 0.18 : 0.24)), Math.round(s.waterY - s.briH + u * 0.3)];

      // vòm cây ven hồ, xanh pha vàng thu
      var tone = [['#5f7a3f', '#6f8a46', '#4d6634'], ['#8a9440', '#a8a745', '#6d7a38'], ['#9b8338', '#b59440', '#7d6a2c']];
      s.trees = [];
      // chừa trống chỗ của cầu Thê Húc và Tháp Rùa
      var spots = P ? [0.0, 0.42, 0.88, 1.0] : [0.0, 0.14, 0.53, 0.88, 1.0];
      for (i = 0; i < spots.length; i++) {
        var ts = u * (4.4 + rand() * 2.6);
        var img = buildTree(ts, 300 + i * 37, tone[i % tone.length]);
        s.trees.push({ img: img, x: Math.round(w * spots[i] - img.width * 0.5), w: img.width, h: img.height });
      }

      s.base = buildBase(s);
      s.ripples = buildRipples(s);
      s.sunGlow = E.glow(256, [
        [0, SUN + '0.6)'],
        [0.25, SUN + '0.26)'],
        [0.6, SUN + '0.06)'],
        [1, SUN + '0)']
      ]);
      s.lampGlow = E.glow(64, [
        [0, 'rgba(255, 216, 140, .95)'],
        [0.3, 'rgba(255, 196, 110, .45)'],
        [1, 'rgba(255, 180, 90, 0)']
      ]);

      // lá rơi: 3 lớp sâu nông, lớp gần to và nhoè hơn
      s.leafImgs = LEAF.map(function (tone2) { return buildLeaf(u * 1.5, tone2); });
      s.blossom = buildBlossom(u * 0.8);
      var leafCount = Math.round((P ? 26 : 34) * s.density);
      s.leaves = [];
      for (i = 0; i < leafCount; i++) {
        var depth = rand();
        s.leaves.push({
          img: (rand() * s.leafImgs.length) | 0,
          x0: rand(),
          y0: rand(),
          size: u * (1.1 + depth * 2.2),
          fall: u * (2.2 + depth * 3.6),        // tốc độ rơi theo chiều sâu
          drift: u * (1.4 + rand() * 3.2),      // biên độ đảo ngang
          dsp: 0.24 + rand() * 0.42,            // nhịp đảo
          spin: 0.5 + rand() * 1.5,             // nhịp lật mặt lá
          tilt: rand() * TAU,
          alpha: 0.55 + depth * 0.45,
          depth: depth
        });
      }
      var blossomCount = Math.round((P ? 22 : 30) * s.density);
      s.blossoms = [];
      for (i = 0; i < blossomCount; i++) {
        s.blossoms.push({
          x0: rand(),
          y0: rand(),
          size: u * (0.5 + rand() * 0.9),
          sp: u * (0.5 + rand() * 1.4),
          drift: u * (2 + rand() * 4),
          dsp: 0.2 + rand() * 0.5,
          ph: rand() * TAU,
          alpha: 0.35 + rand() * 0.5
        });
      }

      // mây: 3 lớp trôi chậm dần theo độ cao
      s.clouds = [];
      for (i = 0; i < 5; i++) {
        var cw = w * (0.4 + rand() * 0.45);
        var ch = h * (0.08 + rand() * 0.08);
        s.clouds.push({
          img: buildCloud(700 + i * 53, Math.ceil(cw), Math.ceil(ch)),
          w: cw,
          h: ch,
          y: h * (0.03 + rand() * 0.3),
          x0: rand() * w,
          sp: u * (0.12 + rand() * 0.3),
          a: 0.4 + rand() * 0.5,
          bob: u * (0.3 + rand() * 0.6),
          ph: rand() * TAU
        });
      }

      // đàn chim bay ngang trời, cứ mươi giây lại một lượt
      s.birds = [];
      for (i = 0; i < 7; i++) {
        s.birds.push({ off: rand(), y: rand(), sz: 0.6 + rand() * 0.8, ph: rand() * TAU });
      }

      s.bike = buildBike(u * (P ? 2.4 : 2.8));
      s.bikeW = s.bike.width;
      s.bikeH = s.bike.height;
      s.bikeEvery = P ? 26 : 21;     // giây giữa hai lượt xe đạp qua
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var wy = s.waterY;
      var qy = s.quayY;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── mốc chuyển cảnh: cơn gió thu ──
      var gusts = [];
      var pulse = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / GUST;
        if (q >= 0 && q < 1) {
          gusts.push({ q: q, seed: Math.round(ev.drops[i] * 7) });
          pulse = Math.max(pulse, Math.sin(Math.PI * Math.min(1, q * 3)) * (1 - q));
        }
      }
      pulse *= s.burst;

      // ── mây trôi ──
      for (i = 0; i < s.clouds.length; i++) {
        var cl = s.clouds[i];
        var cx = wrap(cl.x0 + t * cl.sp, w + cl.w * 1.5) - cl.w * 1.25;
        ctx.globalAlpha = cl.a;
        ctx.drawImage(cl.img, cx, cl.y + Math.sin(t * 0.11 + cl.ph) * cl.bob, cl.w, cl.h);
      }
      ctx.globalAlpha = 1;

      // ── nắng thu: quầng sáng thở, loé thêm một nhịp lúc đổi cảnh ──
      var sg = Math.max(w, h) * (0.92 + 0.05 * Math.sin(t * 0.3)) + pulse * u * 14;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6 + pulse * 0.35;
      ctx.drawImage(s.sunGlow, s.sun[0] - sg / 2, s.sun[1] - sg / 2, sg, sg);
      ctx.restore();

      // ── đàn chim bay ngang trời ──
      ctx.save();
      ctx.strokeStyle = 'rgba(62, 52, 40, .5)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      for (i = 0; i < s.birds.length; i++) {
        var bd = s.birds[i];
        var cyc = 17;
        var k = wrap(t / cyc + bd.off, 1);
        if (k > 0.78) continue;
        var bx = (k / 0.78) * (w + u * 16) - u * 8;
        var by = h * (0.05 + bd.y * 0.26) + Math.sin(t * 0.6 + bd.ph) * u * 0.8;
        var flap = Math.sin(t * 6 + bd.ph) * 0.45 + 0.55;
        var bs = u * 0.5 * bd.sz;
        ctx.globalAlpha = 0.5 * Math.sin(Math.PI * E.clamp01(k / 0.78));
        ctx.beginPath();
        ctx.moveTo(bx - bs, by + bs * flap);
        ctx.quadraticCurveTo(bx - bs * 0.4, by - bs * flap * 0.6, bx, by);
        ctx.quadraticCurveTo(bx + bs * 0.4, by - bs * flap * 0.6, bx + bs, by + bs * flap);
        ctx.stroke();
      }
      ctx.restore();

      // ── đèn phố cổ: cửa sổ lên đèn, nhấp nháy rất nhẹ ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var sh = s.street.img.height;
      var lampOn = Math.round(s.street.lamps.length * ev.detail);
      for (i = 0; i < lampOn; i++) {
        var lp = s.street.lamps[i];
        if (lp.on < 0.45) continue;
        var la = (0.5 + 0.5 * Math.sin(t * (0.5 + lp.on) + lp.ph)) * 0.55 + 0.3;
        var lx = lp.x;
        var ly = wy - sh + lp.y;
        ctx.globalAlpha = la * 0.85;
        ctx.fillStyle = 'rgba(255, 214, 140, .9)';
        ctx.fillRect(lx - lp.w / 2, ly - lp.h / 2, lp.w, lp.h);
        var gr = Math.max(lp.w, lp.h) * 4;
        ctx.globalAlpha = la * 0.45;
        ctx.drawImage(s.lampGlow, lx - gr / 2, ly - gr / 2, gr, gr);
      }
      // đèn đường bờ hồ: sáng vàng ấm, thở rất chậm
      for (i = 0; i < s.lampPosts.length; i++) {
        var pst = s.lampPosts[i];
        var pa = 0.72 + 0.28 * Math.sin(t * 0.7 + i * 1.7) + pulse * 0.3;
        var pr = pst.r * 9;
        ctx.globalAlpha = Math.min(1, pa) * 0.55;
        ctx.drawImage(s.lampGlow, pst.x - pr / 2, pst.y - pr / 2, pr, pr);
        ctx.globalAlpha = Math.min(1, pa);
        ctx.fillStyle = 'rgba(255, 232, 178, .95)';
        ctx.beginPath();
        ctx.arc(pst.x, pst.y, pst.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── mặt hồ: vệt sóng trượt + lấp lánh ──
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, wy, w, qy - wy);
      ctx.clip();
      var rh = s.ripples.height;
      var slide = wrap(t * u * 0.5, rh);
      ctx.globalAlpha = 0.5 + pulse * 0.2;
      ctx.drawImage(s.ripples, 0, wy + slide - rh);
      ctx.drawImage(s.ripples, 0, wy + slide);
      // lăn tăn ánh nắng trên đường trăng nước
      ctx.globalCompositeOperation = 'lighter';
      var sparkN = Math.round(34 * ev.detail * s.density);
      for (i = 0; i < sparkN; i++) {
        var hx = E.hash2(i, 3);
        var hy = E.hash2(i, 9);
        var sx = s.sun[0] + (hx - 0.5) * u * 14;
        var sy = wy + hy * (qy - wy);
        var sa = Math.pow(0.5 + 0.5 * Math.sin(t * (1.4 + hx * 2) + hy * 9), 4);
        if (sa < 0.08) continue;
        ctx.globalAlpha = sa * 0.5 * (1 - hy * 0.7);
        ctx.fillStyle = 'rgba(255, 240, 200, .9)';
        ctx.fillRect(sx - u * 0.5, sy, u * (0.6 + hx), Math.max(1, u * 0.12));
      }
      // vòng sóng lan ra lúc đổi cảnh
      ctx.globalCompositeOperation = 'source-over';
      for (var gi = 0; gi < gusts.length; gi++) {
        var rq = easeOut4(gusts[gi].q * 1.5);
        var rr = rq * Math.max(w, h) * 0.6;
        ctx.globalAlpha = (1 - rq) * 0.4 * s.burst;
        ctx.strokeStyle = 'rgba(245, 252, 236, .9)';
        ctx.lineWidth = Math.max(1, u * 0.22 * (1 - rq));
        ctx.beginPath();
        ctx.ellipse(s.tow[0] + s.towW / 2, wy + (qy - wy) * 0.2, rr, rr * 0.26, 0, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = (1 - rq) * 0.22 * s.burst;
        ctx.beginPath();
        ctx.ellipse(s.tow[0] + s.towW / 2, wy + (qy - wy) * 0.2, rr * 0.62, rr * 0.16, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();

      // ── xe đạp chở hoa đạp ngang bờ hồ ──
      var cycle = s.bikeEvery;
      var bq = wrap(t / cycle, 1);
      var ride = bq / 0.55;      // 55% chu kỳ là xe đi hết màn, còn lại bờ vắng
      if (ride < 1) {
        var bw = s.bikeW;
        var bikeX = -bw * 1.2 + ride * (w + bw * 2.4);
        var bikeY = qy + (h - qy) * 0.52 - s.bikeH;
        var bob = Math.sin(t * 7) * u * 0.1;
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(s.bike, bikeX, bikeY + bob, bw, s.bikeH);
        // bóng xe trên mặt đá
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#17110a';
        ctx.beginPath();
        ctx.ellipse(bikeX + bw / 2, bikeY + s.bikeH + u * 0.1, bw * 0.42, u * 0.3, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // ── hoa sữa bay là là ──
      ctx.save();
      for (i = 0; i < s.blossoms.length; i++) {
        var bl = s.blossoms[i];
        var byy = wrap(bl.y0 * h - t * bl.sp, h + u * 4) - u * 2;
        var bxx = wrap(bl.x0 * w + t * u * 0.35 + Math.sin(t * bl.dsp + bl.ph) * bl.drift, w + u * 6) - u * 3;
        ctx.globalAlpha = bl.alpha * (0.6 + 0.4 * Math.sin(t * 1.3 + bl.ph));
        ctx.drawImage(s.blossom, bxx - bl.size, byy - bl.size, bl.size * 2, bl.size * 2);
      }
      ctx.restore();

      // ── lá vàng rơi (lớp xa vẽ trước) ──
      var windX = 0;
      var windSpin = 0;
      for (var g2 = 0; g2 < gusts.length; g2++) {
        var gq = gusts[g2].q;
        var force = Math.sin(Math.PI * Math.min(1, gq * 1.25)) * (1 - gq * 0.3);
        windX += force * u * 26 * s.burst;
        windSpin += force * 3.2 * s.burst;
      }
      ctx.save();
      for (i = 0; i < s.leaves.length; i++) {
        var lf = s.leaves[i];
        var ly2 = wrap(lf.y0 * (h + u * 8) + t * lf.fall, h + u * 10) - u * 5;
        var lx2 = wrap(lf.x0 * w + Math.sin(t * lf.dsp + lf.tilt) * lf.drift + t * u * 0.4 + windX, w + u * 10) - u * 5;
        // giữa khung là ảnh (mẫu slide ảnh) -> lá lớp gần né vùng giữa cho khỏi che
        if (s.quiet && lf.depth > 0.45 && lx2 > w * 0.2 && lx2 < w * 0.8 && ly2 > h * 0.18 && ly2 < h * 0.74) continue;
        var spin = t * lf.spin + lf.tilt + windSpin;
        var flip = Math.cos(spin);             // lật mặt lá: bóp ngang theo cos
        var tilt = Math.sin(spin * 0.5) * 0.7 + (windX ? 0.5 : 0);
        ctx.save();
        ctx.translate(lx2, ly2);
        ctx.rotate(tilt);
        ctx.globalAlpha = lf.alpha * (0.45 + 0.55 * Math.abs(flip));
        var lw = lf.size * Math.max(0.12, Math.abs(flip));
        ctx.drawImage(s.leafImgs[lf.img], -lw / 2, -lf.size, lw, lf.size * 2);
        ctx.restore();
      }
      ctx.restore();

      // ── gió thu: vệt lá cuốn thành luồng ngang màn ──
      for (var g3 = 0; g3 < gusts.length; g3++) {
        var gg = gusts[g3];
        var head = easeOut4(gg.q * 1.1);
        var band = Math.round(16 * ev.detail * s.density);
        ctx.save();
        for (var n = 0; n < band; n++) {
          var hn = E.hash2(gg.seed, n);
          var hn2 = E.hash2(gg.seed + 11, n);
          var lead = head - hn * 0.42;
          if (lead < 0 || lead > 1.15) continue;
          var gx = lead * (w + u * 20) - u * 10;
          var gy = h * (0.08 + hn2 * 0.78) + Math.sin(lead * 7 + hn * 9) * u * 3.2;
          var gs = u * (1 + hn2 * 2.3);
          var gspin = t * (2 + hn * 3) + hn2 * 9;
          var gflip = Math.cos(gspin);
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(Math.sin(lead * 5 + hn * 6) * 0.9);
          ctx.globalAlpha = Math.sin(Math.PI * E.clamp01(lead)) * 0.9 * s.burst;
          var gw = gs * Math.max(0.12, Math.abs(gflip));
          ctx.drawImage(s.leafImgs[(hn * LEAF.length) | 0], -gw / 2, -gs, gw, gs * 2);
          ctx.restore();
        }
        ctx.restore();
      }

      // ── viền tối ấm quanh khung cho chữ nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.22, w / 2, h * 0.46, Math.max(w, h) * 0.75);
        vgr.addColorStop(0, 'rgba(70, 44, 18, 0)');
        vgr.addColorStop(0.65, 'rgba(70, 44, 18, .12)');
        vgr.addColorStop(1, 'rgba(58, 34, 12, .4)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
