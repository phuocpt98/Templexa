/*
 * Mẫu cưới "Tranh Đông Hồ" (dong-ho) — đợt 4 (2026-10-28). Mô tả khách thấy: "Tranh Đông Hồ giấy điệp, đám cưới
 * chuột; đổi cảnh, khuôn gỗ in từng lớp màu."
 *
 * Tông: mẫu NỀN SÁNG — giấy điệp NGÀ có ánh xà cừ (hạt vỏ sò óng ánh hồng / ngọc / lam, lấp lánh theo t + một vệt
 * óng chéo trôi chậm như khi nghiêng tờ giấy). Màu tranh dân gian: ĐỎ SON, VÀNG HOÈ, XANH LÁ, ĐEN THAN; nét viền đen
 * đậm kiểu khắc gỗ. Chữ (template.css) nâu mực #2b1d14 → nệm sau chữ là màu GIẤY SÁNG rgba(246, 236, 214, …).
 *
 * Nền: tranh tự vẽ (nguyên tác, không chép tranh có sẵn), chừa giữa cho chữ. BA BỨC xoay vòng theo cảnh:
 *   (0) ĐÁM CƯỚI CHUỘT — đoàn rước dâu ở dải dưới (cờ, kiệu hoa, chú rể cưỡi ngựa che lọng, trống, kèn, chuột dâng
 *       chim cho mèo), gà trống trên mỏm đá, cá chép vượt sóng, hoa sen ở góc, dây cờ đuôi nheo dải trên;
 *   (1) GÀ VÀ HOA — gà trống lớn, khóm mẫu đơn cao, mặt trời son giữa mây, gà mái dắt đàn gà con mổ thóc;
 *   (2) CÁ CHÉP VÀ SEN — khóm sen cao, cá chép vượt sóng trông trăng, ao sen có cá con bơi.
 * Khổ dọc: tranh dồn vào dải trên + dải dưới (đoàn rước xếp hai hàng). Viền khung hoa văn (dải son có hình thoi vàng,
 * bốn góc ô xanh hoa vàng) và con dấu son là một phần của bức tranh.
 * Mỗi bức dựng thành BỐN LỚP MỰC (canvas trong suốt, mỗi lớp một màu) — đúng như in mộc bản: mỗi hình vẽ một lần cho
 * từng lớp, hình nằm trên XOÁ mọi lớp ở dưới nó (destination-out) nên các mảng màu không chồng nhau; lớp màu lệch
 * khuôn một chút so với nét đen; mỗi lớp bị "ăn" bớt bằng vân gỗ lốm đốm (mực đậm nhạt).
 * Đồ ĐỘNG (chuột trong đoàn rước nhích bước, cờ phấp phới, cá chép uốn mình, gà con mổ thóc, gà trống gật gù) là
 * sprite riêng, cũng bốn lớp, vẽ theo phép biến hình tính thẳng từ t.
 *
 * CHUYỂN CẢNH = IN MỘC BẢN: một tấm KHUÔN GỖ THỊ khổng lồ (mặt khắc nổi phết son) trượt từ trên xuống, áp sát mặt
 * giấy (bóng đổ đậm và sắc dần), ÉP cái rầm phủ kín màn — nảy nhẹ, rung — rồi nhấc lên bay chéo ra khỏi khung, để lại
 * giấy mới với LỚP SON tươi của bức tranh mới. Tiếp đó ba khuôn KHUNG (khoét rỗng giữa — chữ vẫn sạch) lần lượt hạ
 * xuống in lớp VÀNG → XANH → NÉT ĐEN; mỗi lớp mới in còn ướt (đậm hơn) rồi khô dần. Tranh thành hình quanh chữ.
 *   Nhịp gốc 1,4 s (CHAM = 1,5 → trên màn thật chậm gấp rưỡi): khuôn lớn phủ kín màn ở 0,42–0,62 s, nhấc lên, giữa
 *   khung sạch ở ~0,85 s; ba khuôn khung NỐI NHAU SÁT ở 0,9 / 1,0 / 1,1 s, mỗi khuôn lao vào từ ngoài khung (to → vừa
 *   khung, lỗ khoét luôn rộng hơn vùng chữ), nằm trên giấy ≤ ~0,15 s rồi bay ra — in xong hết ở 1,34 s; khô ở HET = 2 s.
 *   (2026-10-28 điều phối: bản đầu mỗi khuôn khung nằm 0,45 s, trông như khung gỗ bị kẹt trên tranh.)
 * Mốc sát nhau: tranh "đang in" là của mốc muộn nhất đã ÉP xong (q ≥ G_SW) — chuyển đổi luôn xảy ra dưới khuôn lớn
 * đang phủ kín màn, nên không nhảy hình. Khuôn lớn của các mốc vẽ chồng theo thứ tự mốc.
 * ⚠️ Mọi vật trong tranh phải nằm NGOÀI lỗ khoét của khuôn khung (s.lo) — lớp màu mới bật lên khi khuôn khung đang
 *    áp, thứ gì lọt vào lỗ sẽ hiện cái rụp.
 * ⚠️ Sprite động không che nhau được giữa các lớp (vẽ theo lớp) — đặt sprite đừng chồng lên nhau.
 * ⚠️ Lớp CSS .stage::before là ellipse màu giấy sáng — khuôn gỗ đi qua giữa màn sẽ bị phủ mờ một chút (cố ý chấp nhận,
 *    khuôn chỉ nằm đó ~0,3 s nhịp gốc).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;       // chuyển cảnh chậm lại 1,5 lần (effect-2d dời mốc)

  /* Khuôn lớn (nhịp gốc, giây sau mốc) */
  var G_HIT = 0.42;     // áp xuống giấy
  var G_SW = 0.46;      // đổi sang tranh mới (khuôn đang phủ kín)
  var G_UP = 0.6;       // bắt đầu nhấc
  var G_OUT = 1.06;     // đã ra khỏi khung
  /* Khuôn khung (vàng → xanh → đen) */
  var F_START = 0.9;   // ba khuôn khung nối nhau sát: 0,9 / 1,0 / 1,1 (user 2026-10-28: khung gỗ nằm lâu như bị kẹt)
  var F_STEP = 0.1;
  var F_HIT = 0.09;     // từ ngoài khung lao vào, chạm giấy
  var F_UP = 0.13;      // nhấc
  var F_END = 0.24;     // đã bay ra ngoài khung → in xong hết ở 1,34
  var HET = 2.0;        // mực khô hết
  var TK = 1.05;        // mặt trên khuôn to hơn mặt dưới chừng ấy lần (bề dày khuôn, phối cảnh)
  var PAD = 0.05;       // khuôn rộng hơn khung hình mỗi bên chừng ấy phần

  var INK = ['#b8322a', '#e2a93a', '#3c7a4c', '#2b1d14'];
  var INK_RGB = ['184, 50, 42', '226, 169, 58', '60, 122, 76', '43, 29, 20'];
  var GIAY = '#f1e5ca';
  var MAU = { hong: [0, 0.5], xam: [3, 0.26], vn: [1, 0.5], xn: [2, 0.42] };
  MAU[0] = [0, 1];
  MAU[1] = [1, 1];
  MAU[2] = [2, 1];
  MAU[3] = [3, 1];
  var LAP_MAU = ['255, 250, 242', '255, 222, 236', '214, 250, 236', '226, 228, 255'];

  /* ── nhiễu ─────────────────────────────────────────────────────────────── */
  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed, oct) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < (oct || 3); o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /* ── hình học nhỏ ─────────────────────────────────────────────────────── */
  function el(g, x, y, rx, ry, rot) {
    rot = rot || 0;
    g.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
    g.ellipse(x, y, rx, ry, rot, 0, TAU);
  }

  function poly(g, p) {
    g.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  }

  /** Cánh nhọn (lá, cánh sen, lông đuôi): gốc (bx, by), góc ang (0 = thẳng lên), dài len, nửa bề ngang wid. */
  function canh(g, bx, by, ang, len, wid, cong) {
    var dx = Math.sin(ang);
    var dy = -Math.cos(ang);
    var px = Math.cos(ang);
    var py = Math.sin(ang);
    var k = cong || 0;
    var tx = bx + dx * len + px * k * len;
    var ty = by + dy * len + py * k * len;
    g.moveTo(bx, by);
    g.bezierCurveTo(bx + px * wid + dx * len * 0.25, by + py * wid + dy * len * 0.25,
      tx + px * wid * 0.9 - dx * len * 0.3, ty + py * wid * 0.9 - dy * len * 0.3, tx, ty);
    g.bezierCurveTo(tx - px * wid * 0.7 - dx * len * 0.3, ty - py * wid * 0.7 - dy * len * 0.3,
      bx - px * wid + dx * len * 0.25, by - py * wid + dy * len * 0.25, bx, by);
    g.closePath();
  }

  /** Lông đuôi lưỡi liềm từ gốc (bx, by) tới ngọn (tx, ty), võng ra phía "ngoài" bằng bulge. */
  function liem(g, bx, by, tx, ty, bulge, day) {
    var mx = (bx + tx) / 2;
    var my = (by + ty) / 2;
    var dx = tx - bx;
    var dy = ty - by;
    var L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = dy / L;
    var ny = -dx / L;
    g.moveTo(bx, by);
    g.quadraticCurveTo(mx + nx * L * bulge, my + ny * L * bulge, tx, ty);
    g.quadraticCurveTo(mx + nx * L * (bulge - day), my + ny * L * (bulge - day), bx + 3, by + 9);
    g.closePath();
  }

  function xoan(g, x, y, r) {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, Math.PI * 1.5);
    g.arc(x + r * 0.22, y + r * 0.05, r * 0.55, Math.PI * 1.5, Math.PI * 3.1);
  }

  /* ── BÚT IN: mỗi hình gọi một lần cho mỗi lớp mực L (0 son, 1 vàng, 2 xanh, 3 đen) ──────────────────────────
     shape(ci): xoá mọi lớp dưới hình (để hình nằm trên che hình dưới), tô màu ci nếu ci thuộc lớp này, viền đen ở
     lớp đen. ci = -1: hình màu giấy (chỉ có viền). */
  function Pen(g, L, lw) {
    this.g = g;
    this.L = L;
    this.lw = lw;
  }

  Pen.prototype.shape = function (ci, fn, m) {
    var g = this.g;
    g.beginPath();
    fn(g);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.fill();
    g.globalCompositeOperation = 'source-over';
    var mm = MAU[ci];
    if (mm && mm[0] === this.L) {
      g.fillStyle = 'rgba(' + INK_RGB[this.L] + ', ' + mm[1] + ')';
      g.fill();
    }
    if (this.L === 3 && m !== 0) {
      g.lineWidth = this.lw * (m || 1);
      g.strokeStyle = INK[3];
      g.stroke();
    }
  };

  Pen.prototype.line = function (fn, m) {
    if (this.L !== 3) return;
    var g = this.g;
    g.beginPath();
    fn(g);
    g.lineWidth = this.lw * (m || 1);
    g.strokeStyle = INK[3];
    g.stroke();
  };

  /** Nét màu (cán, dây, sọc): xoá các lớp dưới nét rồi tô màu ci (ci = -1: nét màu giấy). */
  Pen.prototype.stroke = function (ci, fn, m) {
    var g = this.g;
    g.beginPath();
    fn(g);
    g.lineWidth = this.lw * (m || 1);
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000';
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    var mm = MAU[ci];
    if (mm && mm[0] === this.L) {
      g.strokeStyle = 'rgba(' + INK_RGB[this.L] + ', ' + mm[1] + ')';
      g.stroke();
    }
  };

  /** Ống có viền đen hai bên (thân cây, chân gà, đòn kiệu): lõi màu ci rộng wm nét. */
  Pen.prototype.tube = function (ci, fn, wm) {
    var g = this.g;
    var ngoai = this.lw * (wm + 2);
    var trong = this.lw * wm;
    g.beginPath();
    fn(g);
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000';
    g.lineWidth = ngoai;
    g.stroke();
    if (this.L === 3) {
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = INK[3];
      g.stroke();
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = trong;
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    var mm = MAU[ci];
    if (mm && mm[0] === this.L) {
      g.strokeStyle = 'rgba(' + INK_RGB[this.L] + ', ' + mm[1] + ')';
      g.lineWidth = trong;
      g.stroke();
    }
  };

  /** Vẽ hình con fn ở (x, y) cỡ sc (lật ngang nếu flip < 0), nét giữ nguyên độ dày. */
  function sub(p, x, y, sc, fn, flip) {
    p.g.save();
    p.g.translate(x, y);
    p.g.scale(sc * (flip || 1), sc);
    fn(new Pen(p.g, p.L, p.lw / sc));
    p.g.restore();
  }

  /* ══ NHÂN VẬT & CẢNH VẬT (toạ độ "đơn vị", chân ở y = 0, quay mặt sang phải) ══════════════════════════════ */

  function mu(p, k) {
    if (k === 'non') {
      p.shape(1, function (g) { g.moveTo(-11, -57); g.quadraticCurveTo(6, -63, 23, -56); g.lineTo(6, -81); g.closePath(); });
      p.line(function (g) { g.moveTo(6, -80); g.lineTo(1, -59); g.moveTo(6, -80); g.lineTo(12, -59); }, 0.45);
    } else if (k === 'khan') {
      p.shape(0, function (g) { el(g, -9, -58, 3.2, 4.4, 0.5); }, 0.7);
      p.shape(0, function (g) { el(g, 3, -61, 11.5, 5.8, -0.12); });
      p.line(function (g) { g.moveTo(-6, -60); g.quadraticCurveTo(3, -64, 13, -63); }, 0.4);
    } else if (k === 'quan') {
      p.shape(3, function (g) { el(g, -11, -69, 8.5, 2.4, -0.35); el(g, 19, -69, 8.5, 2.4, 0.35); }, 0);
      p.shape(3, function (g) { g.moveTo(-5, -58); g.lineTo(-4, -71); g.quadraticCurveTo(4, -76, 12, -71); g.lineTo(13, -58); g.closePath(); });
      p.shape(1, function (g) { g.rect(-5, -63, 18, 3.2); }, 0.5);
    }
  }

  var TAY = {
    truoc: [[-2, -41, 14, -36, 15, -29, -1, -32], [17, -32]],
    len: [[-1, -42, 10, -51, 14, -46, 2, -36], [14, -51]],
    ken: [[-2, -41, 18, -45, 19, -39, -1, -34], [21, -42]],
    vac: [[-3, -41, 5, -50, 10, -46, 2, -37], [8, -49]]
  };

  /** Chuột mặc áo (o.ao), đội mũ (o.mu), tay (o.tay), cầm đồ (o.cam), o.ngoi = ngồi (không vẽ chân). */
  function chuot(o) {
    return function (p) {
      p.line(function (g) { g.moveTo(-9, -16); g.bezierCurveTo(-26, -14, -37, -26, -30, -38); g.bezierCurveTo(-27, -44, -20, -44, -19, -38); }, 0.8);
      if (!o.ngoi) {
        p.shape('xam', function (g) { poly(g, [-9, -15, -12, -1, -4, -1, -2, -15]); poly(g, [3, -15, 7, -1, 15, -1, 10, -15]); });
      }
      p.shape('xam', function (g) { el(g, -3, -60, 6, 6.5); });
      p.shape(o.ao, function (g) { g.moveTo(-13, -12); g.bezierCurveTo(-17, -26, -12, -40, -6, -44); g.lineTo(8, -44); g.bezierCurveTo(14, -38, 17, -24, 13, -12); g.closePath(); });
      p.shape(o.dai == null ? 1 : o.dai, function (g) { g.rect(-15, -28, 30, 4.5); }, 0.6);
      p.line(function (g) { g.moveTo(1, -44); g.lineTo(2, -28); g.moveTo(-5, -23); g.lineTo(-7, -13); g.moveTo(6, -23); g.lineTo(7, -13); }, 0.5);
      if (o.cham != null) p.shape(o.cham, function (g) { el(g, -5, -36, 1.9, 1.9); el(g, 6, -35, 1.9, 1.9); el(g, -1, -18, 1.9, 1.9); }, 0);
      p.shape('xam', function (g) { g.moveTo(-7, -42); g.bezierCurveTo(-11, -54, -3, -64, 8, -60); g.bezierCurveTo(14, -58, 21, -52, 25, -48); g.bezierCurveTo(19, -43, 8, -39, -7, -42); g.closePath(); });
      p.shape('xam', function (g) { el(g, 2, -63, 6, 6.5); });
      p.shape('hong', function (g) { el(g, 2, -63, 3.2, 3.8); }, 0);
      p.shape(3, function (g) { el(g, 11, -53, 1.9, 2.1); el(g, 25, -48, 1.6, 1.6); }, 0);
      p.line(function (g) { g.moveTo(19, -47); g.lineTo(31, -51); g.moveTo(19, -46); g.lineTo(32, -45); }, 0.35);
      mu(p, o.mu);
      var t = TAY[o.tay || 'truoc'];
      if (t) {
        p.shape(o.ao, function (g) { poly(g, t[0]); }, 0.8);
        p.shape('xam', function (g) { el(g, t[1][0], t[1][1], 3, 3); }, 0.7);
      }
      if (o.cam) o.cam(p);
    };
  }

  function camKen(p) {
    p.shape(1, function (g) { poly(g, [23, -49, 44, -44, 52, -51, 53, -31, 45, -38, 23, -45]); });
    p.line(function (g) { g.moveTo(31, -48); g.lineTo(31, -43); g.moveTo(38, -46); g.lineTo(38, -41); }, 0.5);
  }

  function camTrong(p) {
    p.shape(0, function (g) { g.moveTo(9, -40); g.lineTo(25, -40); g.quadraticCurveTo(29, -29, 25, -18); g.lineTo(9, -18); g.quadraticCurveTo(5, -29, 9, -40); g.closePath(); });
    p.shape(1, function (g) { el(g, 25.5, -29, 3, 11); });
    p.line(function (g) { g.moveTo(9, -36); g.lineTo(25, -36); g.moveTo(9, -22); g.lineTo(25, -22); }, 0.5);
    p.shape(1, function (g) { el(g, 16, -29, 2.4, 2.4); }, 0.5);
    p.stroke(3, function (g) { g.moveTo(14, -51); g.lineTo(32, -38); }, 1.1);
    p.shape(0, function (g) { el(g, 32, -38, 2.3, 2.3); }, 0.5);
  }

  function camCo(p) {
    p.stroke(3, function (g) { g.moveTo(17, -22); g.lineTo(19, -100); }, 1.4);
    p.shape(1, function (g) { el(g, 19, -102, 2.6, 3.3); }, 0.6);
  }

  function camLe(p) {
    p.shape(1, function (g) { g.rect(12, -37, 25, 3.5); }, 0.6);
    p.shape(2, function (g) { poly(g, [18, -44, 9, -51, 12, -42]); });
    p.shape(0, function (g) { el(g, 24, -43, 7, 4.5, -0.1); });
    p.shape(0, function (g) { el(g, 31, -47, 3.4, 3.2); });
    p.shape(1, function (g) { poly(g, [34, -48, 39, -46.5, 34, -45.5]); }, 0.4);
    p.shape(2, function (g) { el(g, 22, -44, 4.5, 2.4, -0.3); }, 0.5);
    p.shape(3, function (g) { el(g, 32, -48, 0.9, 0.9); }, 0);
  }

  /** Lá cờ đuôi nheo — mốc ở chỗ buộc vào cán, bay sang phải. */
  function laCo(p) {
    p.shape(0, function (g) { g.moveTo(0, -1); g.lineTo(37, 0); g.lineTo(28, 10.5); g.lineTo(37, 21); g.lineTo(0, 22); g.closePath(); });
    p.stroke(1, function (g) { g.moveTo(3, 3); g.lineTo(31, 3.4); g.moveTo(3, 18.4); g.lineTo(31, 18); }, 0.6);
    p.shape(1, function (g) { el(g, 13, 10.5, 5.2, 5.2); }, 0.6);
    p.shape(0, function (g) { el(g, 13, 10.5, 2, 2); }, 0);
  }

  function meo(p) {
    p.tube(1, function (g) { g.moveTo(-16, -5); g.bezierCurveTo(-34, -4, -40, -22, -30, -32); g.bezierCurveTo(-26, -36, -22, -34, -22, -30); }, 2.2);
    p.shape(1, function (g) { g.moveTo(-20, 0); g.bezierCurveTo(-27, -22, -19, -50, 0, -55); g.bezierCurveTo(14, -58, 21, -44, 18, -28); g.bezierCurveTo(16, -15, 19, -6, 21, 0); g.closePath(); });
    p.line(function (g) {
      g.moveTo(-19, -22); g.quadraticCurveTo(-12, -24, -9, -18);
      g.moveTo(-17, -34); g.quadraticCurveTo(-10, -36, -7, -30);
      g.moveTo(-12, -46); g.quadraticCurveTo(-6, -46, -4, -41);
      g.moveTo(-21, -10); g.quadraticCurveTo(-15, -12, -12, -7);
    }, 0.9);
    p.shape(1, function (g) { poly(g, [4, -30, 3, -2, 10, -2, 11, -30]); poly(g, [12, -30, 13, -2, 20, -2, 19, -30]); });
    p.shape(1, function (g) { el(g, 7, -2, 5, 2.8); el(g, 17, -2, 5, 2.8); });
    p.shape(1, function (g) { poly(g, [-7, -70, -4, -88, 5, -76]); poly(g, [9, -77, 17, -89, 20, -70]); });
    p.shape('hong', function (g) { poly(g, [-4.5, -73, -3.6, -83, 2, -76]); poly(g, [11, -76, 16, -84, 17.5, -72]); }, 0);
    p.shape(1, function (g) { el(g, 6, -64, 15.5, 13); });
    p.line(function (g) { g.moveTo(2, -77); g.lineTo(3, -72); g.moveTo(6, -77.5); g.lineTo(6, -72.5); g.moveTo(10, -77); g.lineTo(9, -72); }, 0.6);
    p.shape(2, function (g) { el(g, 0, -66, 3.4, 2.8); el(g, 12, -66, 3.4, 2.8); }, 0.6);
    p.shape(3, function (g) { el(g, 0.4, -66, 1, 2.4); el(g, 12.4, -66, 1, 2.4); }, 0);
    p.shape(0, function (g) { poly(g, [4.5, -60, 8, -60, 6.2, -57.5]); }, 0.4);
    p.line(function (g) {
      g.moveTo(6.2, -57.5); g.quadraticCurveTo(4, -54, 1.5, -55.5);
      g.moveTo(6.2, -57.5); g.quadraticCurveTo(8.5, -54, 11, -55.5);
      g.moveTo(-2, -58); g.lineTo(-14, -60); g.moveTo(-2, -57); g.lineTo(-14, -55);
      g.moveTo(14, -58); g.lineTo(26, -60); g.moveTo(14, -57); g.lineTo(26, -55);
    }, 0.4);
    p.shape(0, function (g) { g.moveTo(-6, -53); g.quadraticCurveTo(6, -47, 18, -53); g.lineTo(18, -50); g.quadraticCurveTo(6, -44, -6, -50); g.closePath(); }, 0.6);
    p.shape(1, function (g) { el(g, 6, -45, 3, 3); }, 0.6);
  }

  /** Chú rể cưỡi ngựa, người hầu che lọng đi sau. */
  function ruocNgua(p) {
    sub(p, -60, 0, 1, chuot({ ao: 2, mu: 'non', tay: 'len', cham: 1 }));
    p.stroke(3, function (g) { g.moveTo(-46, -51); g.lineTo(-16, -136); }, 1.3);
    [-27, -17, 19, 29].forEach(function (x, i) {
      p.shape(i % 2 ? 'hong' : 0, function (g) { poly(g, [x - 3.5, -40, x - 3, -6, x + 3, -6, x + 3.5, -40]); });
      p.shape(3, function (g) { g.rect(x - 3.4, -6, 6.8, 6); }, 0);
    });
    p.shape(3, function (g) { g.moveTo(-34, -54); g.bezierCurveTo(-50, -54, -56, -34, -50, -14); g.bezierCurveTo(-46, -26, -42, -40, -32, -44); g.closePath(); }, 0);
    p.shape(0, function (g) { el(g, 0, -47, 37, 15); });
    p.shape(0, function (g) { g.moveTo(20, -58); g.bezierCurveTo(26, -74, 34, -88, 44, -90); g.bezierCurveTo(52, -91, 60, -81, 63, -73); g.bezierCurveTo(63, -69, 60, -67, 56, -68); g.bezierCurveTo(50, -72, 47, -72, 43, -66); g.bezierCurveTo(40, -57, 36, -47, 27, -38); g.closePath(); });
    p.shape(0, function (g) { poly(g, [42, -88, 44, -99, 49, -90]); });
    p.shape(3, function (g) { g.moveTo(20, -59); g.bezierCurveTo(25, -74, 32, -87, 42, -91); g.lineTo(43, -85); g.bezierCurveTo(35, -81, 30, -70, 27, -56); g.closePath(); }, 0);
    p.shape(3, function (g) { el(g, 52, -81, 2, 2); el(g, 61, -72, 1.1, 1.1); }, 0);
    p.shape(1, function (g) { el(g, -24, -50, 3, 3); el(g, -13, -41, 3, 3); el(g, 24, -45, 3, 3); el(g, -28, -40, 2.4, 2.4); el(g, 13, -38, 2.6, 2.6); }, 0.5);
    p.stroke(1, function (g) { g.moveTo(61, -70); g.lineTo(49, -76); g.lineTo(45, -87); g.moveTo(55, -74); g.lineTo(13, -80); }, 0.8);
    p.shape(2, function (g) { g.moveTo(-18, -61); g.lineTo(14, -61); g.lineTo(16, -38); g.lineTo(-20, -38); g.closePath(); });
    p.shape(1, function (g) { g.rect(-20, -42, 36, 4); }, 0.6);
    p.line(function (g) { for (var x = -16; x < 15; x += 5) { g.moveTo(x, -38); g.lineTo(x, -34); } }, 0.5);
    sub(p, -3, -49, 0.85, chuot({ ao: 1, mu: 'quan', tay: 'truoc', ngoi: true, cham: 0 }));
    p.shape('xam', function (g) { poly(g, [-3, -55, 0, -37, 6, -37, 4, -55]); });
    p.shape(3, function (g) { el(g, 3, -36, 4.2, 2.2); }, 0);
    // lọng
    p.shape(0, function (g) { g.moveTo(-40, -124); g.bezierCurveTo(-36, -146, 8, -146, 12, -124); g.closePath(); });
    p.line(function (g) { g.moveTo(-14, -141); g.lineTo(-27, -125); g.moveTo(-14, -141); g.lineTo(-1, -125); }, 0.5);
    p.shape(1, function (g) { g.rect(-41, -126, 54, 5); });
    for (var i = 0; i < 7; i++) {
      (function (i) { p.shape(1, function (g) { el(g, -37 + i * 8, -119, 3.8, 3.2); }, 0.6); })(i);
    }
    p.shape(1, function (g) { el(g, -14, -143, 2.6, 3.2); }, 0.6);
  }

  /** Kiệu hoa có cô dâu, hai chuột khiêng. */
  function kieu(p) {
    sub(p, -48, 0, 1, chuot({ ao: 0, mu: 'non', tay: 'vac', cham: 1 }));
    sub(p, 48, 0, 1, chuot({ ao: 2, mu: 'khan', tay: 'vac' }));
    p.shape(2, function (g) { g.rect(-25, -96, 50, 46); });
    p.line(function (g) { g.rect(-21.5, -92.5, 43, 39); }, 0.45);
    p.shape(1, function (g) { el(g, -20, -60, 2.4, 2.4); el(g, 20, -60, 2.4, 2.4); el(g, -20, -90, 2, 2); el(g, 20, -90, 2, 2); }, 0.5);
    p.shape(-1, function (g) { g.rect(-14, -89, 28, 23); }, 0.8);
    p.shape(0, function (g) { g.moveTo(-14, -66); g.quadraticCurveTo(-3, -75, 9, -66); g.closePath(); }, 0.6);
    p.shape('xam', function (g) { el(g, -2, -75, 7.5, 6.5); });
    p.shape('xam', function (g) { poly(g, [3, -79, 12, -76, 3, -71]); }, 0.6);
    p.shape(3, function (g) { el(g, 3, -77, 1.3, 1.5); el(g, 12, -76, 1, 1); }, 0);
    p.shape(0, function (g) { g.moveTo(-12, -78); g.quadraticCurveTo(-3, -93, 8, -79); g.closePath(); }, 0.7);
    p.shape(0, function (g) { g.moveTo(-36, -95); g.quadraticCurveTo(0, -101, 36, -95); g.lineTo(28, -107); g.quadraticCurveTo(0, -113, -28, -107); g.closePath(); });
    p.line(function (g) { g.moveTo(-36, -95); g.quadraticCurveTo(-42, -99, -39, -105); g.moveTo(36, -95); g.quadraticCurveTo(42, -99, 39, -105); }, 0.8);
    p.shape(1, function (g) { g.moveTo(-28, -106); g.quadraticCurveTo(0, -112, 28, -106); g.lineTo(26, -103); g.quadraticCurveTo(0, -108, -26, -103); g.closePath(); }, 0.5);
    p.shape(1, function (g) { el(g, 0, -117, 3.6, 4.6); }, 0.7);
    p.shape(1, function (g) { g.rect(-29, -53, 58, 5); }, 0.7);
    p.tube(1, function (g) { g.moveTo(-74, -48); g.lineTo(74, -48); }, 1.6);
  }

  /** Gà trống quay phải; o.gay = 0..1 ngẩng cổ gáy (chỉ đổi tư thế mào/mỏ). */
  function gaTrong(p) {
    p.tube(1, function (g) { g.moveTo(-2, -32); g.lineTo(-5, -3); g.moveTo(9, -32); g.lineTo(11, -3); }, 1.7);
    p.tube(1, function (g) { g.moveTo(-14, -1); g.lineTo(-5, -3); g.lineTo(2, 0); g.moveTo(3, -1); g.lineTo(11, -3); g.lineTo(19, 0); }, 0.9);
    var LONG = [[-62, -68, 2, 0.32], [-66, -40, 0, 0.26], [-54, -112, 3, 0.38], [-70, -92, 2, 0.34], [-46, -26, 3, 0.2], [-40, -106, 1, 0.3]];
    LONG.forEach(function (l) {
      p.shape(l[2], function (g) { liem(g, -14, -60, l[0], l[1], l[3], 0.18); });
      p.line(function (g) { var mx = (-14 + l[0]) / 2; var my = (-60 + l[1]) / 2; var dx = l[0] + 14; var dy = l[1] + 60; var L = Math.sqrt(dx * dx + dy * dy); g.moveTo(-12, -56); g.quadraticCurveTo(mx + dy / L * L * (l[3] - 0.09), my - dx / L * L * (l[3] - 0.09), l[0], l[1]); }, 0.45);
    });
    p.shape(0, function (g) {
      g.moveTo(-22, -58);
      g.bezierCurveTo(-26, -34, -4, -22, 16, -30);
      g.bezierCurveTo(28, -36, 30, -56, 24, -70);
      g.bezierCurveTo(30, -80, 32, -90, 26, -98);
      g.bezierCurveTo(20, -106, 8, -104, 6, -96);
      g.bezierCurveTo(4, -84, 0, -74, -8, -66);
      g.bezierCurveTo(-14, -62, -18, -60, -22, -58);
      g.closePath();
    });
    p.line(function (g) {
      var V = [[6, -40], [13, -44], [19, -50], [2, -33], [10, -36], [17, -40], [22, -46]];
      V.forEach(function (v) { g.moveTo(v[0] - 3, v[1]); g.quadraticCurveTo(v[0], v[1] + 4, v[0] + 3, v[1]); });
    }, 0.5);
    p.shape(1, function (g) {
      g.moveTo(7, -99); g.bezierCurveTo(2, -86, -2, -74, -13, -63);
      g.lineTo(-7, -58); g.lineTo(-4, -65); g.lineTo(2, -56); g.lineTo(5, -64); g.lineTo(11, -55); g.lineTo(13, -64); g.lineTo(20, -58); g.lineTo(22, -67);
      g.bezierCurveTo(27, -80, 29, -90, 25, -98); g.closePath();
    });
    p.line(function (g) { g.moveTo(4, -86); g.lineTo(0, -72); g.moveTo(10, -88); g.lineTo(8, -68); g.moveTo(17, -86); g.lineTo(16, -70); g.moveTo(22, -84); g.lineTo(21, -72); }, 0.45);
    p.shape(2, function (g) { g.moveTo(-15, -57); g.bezierCurveTo(-6, -66, 10, -62, 14, -50); g.bezierCurveTo(10, -40, 0, -36, -12, -40); g.bezierCurveTo(-17, -44, -18, -52, -15, -57); g.closePath(); });
    p.line(function (g) { g.moveTo(-10, -52); g.quadraticCurveTo(0, -54, 8, -46); g.moveTo(-11, -46); g.quadraticCurveTo(-2, -48, 6, -41); }, 0.5);
    p.shape(1, function (g) { g.moveTo(-14, -43); g.quadraticCurveTo(-2, -38, 9, -42); g.lineTo(6, -39); g.quadraticCurveTo(-2, -35, -12, -40); g.closePath(); }, 0.4);
    p.shape(0, function (g) { poly(g, [8, -102, 9, -113, 13, -106, 16, -116, 19, -107, 23, -114, 25, -103]); });
    p.shape(0, function (g) { el(g, 17, -98, 9.5, 7.5); });
    p.shape(1, function (g) { poly(g, [25, -101, 35, -97, 25, -93]); }, 0.6);
    p.shape(0, function (g) { el(g, 24, -88, 3.2, 5.2); }, 0.6);
    p.shape(-1, function (g) { el(g, 19, -100, 2.7, 2.7); }, 0.5);
    p.shape(3, function (g) { el(g, 19.6, -100, 1.3, 1.3); }, 0);
  }

  function gaMai(p) {
    p.tube(1, function (g) { g.moveTo(-3, -20); g.lineTo(-5, -2); g.moveTo(6, -20); g.lineTo(8, -2); }, 1.5);
    p.tube(1, function (g) { g.moveTo(-12, -1); g.lineTo(-5, -2); g.lineTo(1, 0); g.moveTo(1, -1); g.lineTo(8, -2); g.lineTo(14, 0); }, 0.8);
    [[-40, -54, 2], [-44, -40, 3], [-38, -30, 2]].forEach(function (l) {
      p.shape(l[2], function (g) { liem(g, -18, -38, l[0], l[1], 0.22, 0.16); });
    });
    p.shape(1, function (g) {
      g.moveTo(-24, -38); g.bezierCurveTo(-26, -18, -6, -12, 12, -18);
      g.bezierCurveTo(22, -24, 24, -38, 18, -48); g.bezierCurveTo(20, -58, 14, -64, 8, -62);
      g.bezierCurveTo(2, -60, 0, -52, -4, -46); g.bezierCurveTo(-12, -44, -20, -42, -24, -38); g.closePath();
    });
    p.shape(0, function (g) { g.moveTo(-16, -38); g.bezierCurveTo(-8, -44, 6, -40, 9, -30); g.bezierCurveTo(4, -22, -8, -22, -14, -26); g.closePath(); });
    p.line(function (g) { g.moveTo(-12, -33); g.quadraticCurveTo(-3, -36, 4, -30); g.moveTo(4, -48); g.quadraticCurveTo(8, -44, 12, -46); g.moveTo(-2, -44); g.quadraticCurveTo(2, -40, 6, -42); }, 0.45);
    p.shape(0, function (g) { poly(g, [4, -64, 6, -70, 9, -66, 12, -71, 14, -63]); }, 0.6);
    p.shape(1, function (g) { poly(g, [16, -60, 23, -57, 16, -54]); }, 0.5);
    p.shape(0, function (g) { el(g, 15, -51, 2, 3.2); }, 0.5);
    p.shape(3, function (g) { el(g, 11, -59, 1.4, 1.4); }, 0);
  }

  function gaCon(p) {
    p.line(function (g) { g.moveTo(-1, -6); g.lineTo(-2, 0); g.lineTo(-5, 0.5); g.moveTo(3, -6); g.lineTo(4, 0); g.lineTo(7, 0.5); }, 0.6);
    p.shape(1, function (g) { el(g, 0, -11, 8, 6.5); });
    p.shape(1, function (g) { el(g, 6, -19, 5, 4.6); });
    p.shape(0, function (g) { poly(g, [10, -20, 15, -18.5, 10, -17]); }, 0.4);
    p.shape(3, function (g) { el(g, 7.5, -20, 0.9, 0.9); }, 0);
    p.line(function (g) { g.moveTo(-5, -12); g.quadraticCurveTo(0, -8, 4, -11); }, 0.5);
  }

  function la(p, ci, x, y, ang, len, wid, cong) {
    p.shape(ci, function (g) { canh(g, x, y, ang, len, wid, cong); });
    p.line(function (g) { g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * len * 0.8 + Math.cos(ang) * (cong || 0) * len * 0.7, y - Math.cos(ang) * len * 0.8 + Math.sin(ang) * (cong || 0) * len * 0.7); }, 0.45);
  }

  function bongMauDon(p, x, y, r, ci) {
    var i;
    for (i = 0; i < 8; i++) {
      (function (a) { p.shape(ci, function (g) { el(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.44, r * 0.36, a); }); })(i / 8 * TAU + 0.2);
    }
    for (i = 0; i < 5; i++) {
      (function (a) { p.shape('hong', function (g) { el(g, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.24 - r * 0.05, r * 0.3, r * 0.26, a); }); })(i / 5 * TAU + 0.5);
    }
    p.shape(1, function (g) { el(g, x, y - r * 0.06, r * 0.24, r * 0.2); }, 0.7);
    p.shape(0, function (g) { el(g, x - r * 0.08, y - r * 0.08, r * 0.05, r * 0.05); el(g, x + r * 0.09, y - r * 0.02, r * 0.05, r * 0.05); el(g, x, y - r * 0.16, r * 0.05, r * 0.05); }, 0);
  }

  /** Khóm mẫu đơn: than = [[x0, y0, x1, y1, cx, cy]] (cành), hoa = [[x, y, r, ci]], la = [[x, y, ang, len]]. */
  function khomMauDon(than, hoa, las) {
    return function (p) {
      than.forEach(function (c) { p.tube(2, function (g) { g.moveTo(c[0], c[1]); g.quadraticCurveTo(c[4], c[5], c[2], c[3]); }, 1.6); });
      las.forEach(function (l) { la(p, 2, l[0], l[1], l[2], l[3], l[3] * 0.32, l[4] || 0); });
      hoa.forEach(function (h) { bongMauDon(p, h[0], h[1], h[2], h[3]); });
    };
  }

  function canhSen(p, ci, x, y, ang, len, wid) {
    p.shape(ci, function (g) { canh(g, x, y, ang, len, wid); });
    p.line(function (g) { g.moveTo(x + Math.sin(ang) * len * 0.15, y - Math.cos(ang) * len * 0.15); g.lineTo(x + Math.sin(ang) * len * 0.75, y - Math.cos(ang) * len * 0.75); }, 0.4);
  }

  function bongSen(p, x, y, r) {
    canhSen(p, 'hong', x, y, -1.15, r * 1.05, r * 0.34);
    canhSen(p, 'hong', x, y, 1.15, r * 1.05, r * 0.34);
    canhSen(p, 'hong', x, y, 0, r * 1.15, r * 0.4);
    p.shape(1, function (g) { g.moveTo(x - r * 0.42, y - r * 0.55); g.lineTo(x + r * 0.42, y - r * 0.55); g.lineTo(x + r * 0.3, y - r * 0.3); g.lineTo(x - r * 0.3, y - r * 0.3); g.closePath(); }, 0.7);
    p.shape(2, function (g) { el(g, x - r * 0.2, y - r * 0.47, r * 0.05, r * 0.04); el(g, x, y - r * 0.47, r * 0.05, r * 0.04); el(g, x + r * 0.2, y - r * 0.47, r * 0.05, r * 0.04); }, 0);
    canhSen(p, 0, x, y, -0.55, r * 0.95, r * 0.36);
    canhSen(p, 0, x, y, 0.55, r * 0.95, r * 0.36);
    canhSen(p, 0, x, y + r * 0.02, -0.18, r * 0.7, r * 0.32);
    canhSen(p, 0, x, y + r * 0.02, 0.2, r * 0.7, r * 0.32);
  }

  function nuSen(p, x, y, r, ang) {
    canhSen(p, 'hong', x, y, ang || 0, r * 1.2, r * 0.42);
    p.shape(0, function (g) { canh(g, x + Math.sin(ang || 0) * r * 0.6, y - Math.cos(ang || 0) * r * 0.6, ang || 0, r * 0.62, r * 0.24); }, 0.6);
  }

  function laSen(p, x, y, rx, ry, rot) {
    p.shape(2, function (g) { el(g, x, y, rx, ry, rot); });
    p.line(function (g) {
      for (var i = 0; i < 9; i++) {
        var a = i / 9 * TAU;
        var ex = Math.cos(a) * rx * 0.86;
        var ey = Math.sin(a) * ry * 0.86;
        g.moveTo(x, y);
        g.lineTo(x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot));
      }
    }, 0.45);
    p.shape('xn', function (g) { el(g, x, y, rx * 0.16, ry * 0.16, rot); }, 0.5);
  }

  /** Khóm sen: cuống (tube), lá, hoa, nụ, gương — tham số đều theo đơn vị. */
  function khomSen(spec) {
    return function (p) {
      spec.cuong.forEach(function (c) { p.tube(2, function (g) { g.moveTo(c[0], c[1]); g.quadraticCurveTo(c[4], c[5], c[2], c[3]); }, 1.5); });
      p.line(function (g) {
        spec.cuong.forEach(function (c) {
          for (var k = 1; k < 6; k++) {
            var tt = k / 6;
            var x = (1 - tt) * (1 - tt) * c[0] + 2 * (1 - tt) * tt * c[4] + tt * tt * c[2];
            var y = (1 - tt) * (1 - tt) * c[1] + 2 * (1 - tt) * tt * c[5] + tt * tt * c[3];
            g.moveTo(x - 1.2, y); g.lineTo(x - 2.6, y - 1.2);
          }
        });
      }, 0.35);
      (spec.la || []).forEach(function (l) { laSen(p, l[0], l[1], l[2], l[3], l[4]); });
      (spec.nu || []).forEach(function (n) { nuSen(p, n[0], n[1], n[2], n[3]); });
      (spec.huong || []).forEach(function (n) {
        p.shape(1, function (g) { g.moveTo(n[0] - n[2], n[1] - n[2] * 0.7); g.lineTo(n[0] + n[2], n[1] - n[2] * 0.7); g.lineTo(n[0] + n[2] * 0.5, n[1]); g.lineTo(n[0] - n[2] * 0.5, n[1]); g.closePath(); });
        p.shape(2, function (g) { el(g, n[0] - n[2] * 0.4, n[1] - n[2] * 0.5, n[2] * 0.14, n[2] * 0.1); el(g, n[0] + n[2] * 0.4, n[1] - n[2] * 0.5, n[2] * 0.14, n[2] * 0.1); el(g, n[0], n[1] - n[2] * 0.5, n[2] * 0.14, n[2] * 0.1); }, 0);
      });
      (spec.hoa || []).forEach(function (h) { bongSen(p, h[0], h[1], h[2]); });
    };
  }

  /** Cá chép quay phải, tâm ở (0, 0), dài ~120. */
  function caChep(p) {
    p.shape(0, function (g) { g.moveTo(-40, -2); g.bezierCurveTo(-50, -10, -58, -22, -73, -27); g.quadraticCurveTo(-64, -10, -60, 0); g.quadraticCurveTo(-64, 10, -73, 27); g.bezierCurveTo(-58, 22, -50, 10, -40, 2); g.closePath(); });
    p.line(function (g) { g.moveTo(-44, -2); g.lineTo(-64, -18); g.moveTo(-45, 0); g.lineTo(-58, -6); g.moveTo(-45, 0); g.lineTo(-58, 6); g.moveTo(-44, 2); g.lineTo(-64, 18); }, 0.45);
    p.shape(0, function (g) { g.moveTo(-28, -11); g.quadraticCurveTo(-20, -30, 0, -29); g.quadraticCurveTo(10, -27, 14, -16); g.closePath(); });
    p.line(function (g) { for (var i = 0; i < 5; i++) { var x = -22 + i * 7; g.moveTo(x, -12); g.lineTo(x + 3, -25 + Math.abs(i - 2) * 1.2); } }, 0.4);
    p.shape(0, function (g) { g.moveTo(-18, 11); g.quadraticCurveTo(-25, 23, -32, 21); g.quadraticCurveTo(-27, 15, -27, 10); g.closePath(); });
    p.shape(1, function (g) { g.moveTo(40, 0); g.bezierCurveTo(34, -14, 10, -20, -14, -14); g.bezierCurveTo(-30, -10, -40, -4, -46, 0); g.bezierCurveTo(-40, 4, -30, 10, -14, 13); g.bezierCurveTo(10, 18, 34, 12, 40, 0); g.closePath(); });
    p.line(function (g) {
      for (var r = 0; r < 3; r++) {
        var y = -8 + r * 7.5;
        for (var x = -32 + (r % 2) * 4; x < 16; x += 8) {
          var hh = 15 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 0) / 46, 2)));
          if (Math.abs(y) > hh - 4) continue;
          g.moveTo(x, y - 3.6); g.quadraticCurveTo(x + 4.2, y, x, y + 3.6);
        }
      }
    }, 0.42);
    p.shape(0, function (g) { g.moveTo(22, -15); g.bezierCurveTo(32, -12, 38, -6, 40, 0); g.bezierCurveTo(36, 9, 30, 13, 22, 14); g.quadraticCurveTo(16, 0, 22, -15); g.closePath(); });
    p.shape(0, function (g) { g.moveTo(14, 7); g.quadraticCurveTo(10, 20, 2, 22); g.quadraticCurveTo(5, 14, 6, 8); g.closePath(); }, 0.8);
    p.shape(-1, function (g) { el(g, 30, -4, 3.4, 3.4); }, 0.6);
    p.shape(3, function (g) { el(g, 31, -4, 1.6, 1.6); }, 0);
    p.line(function (g) { g.moveTo(37, 4); g.bezierCurveTo(42, 10, 37, 15, 44, 19); g.moveTo(39, 1); g.bezierCurveTo(46, 4, 46, 9, 51, 9); g.moveTo(36, 2); g.lineTo(40, 1); }, 0.5);
  }

  /** Dải sóng nước rộng `rong`, cao `cao` (gốc ở đáy trái). */
  function song(rong, cao, buoc) {
    buoc = buoc || 22;
    return function (p) {
      p.shape('xn', function (g) {
        g.moveTo(0, 0);
        g.lineTo(0, -cao + 6);
        for (var x = 0; x < rong; x += buoc) {
          var x1 = Math.min(rong, x + buoc);
          g.quadraticCurveTo((x + x1) / 2, -cao - 6, x1, -cao + 6);
        }
        g.lineTo(rong, 0);
        g.closePath();
      }, 0.9);
      p.line(function (g) {
        for (var j = 1; j * 10 < cao - 4; j++) {
          var y = -cao + 6 + j * 10;
          var lech = (j % 2) * buoc / 2;
          for (var x = -lech; x < rong; x += buoc) {
            var a = Math.max(0, x);
            var b = Math.min(rong, x + buoc);
            if (b - a < buoc * 0.5) continue;
            g.moveTo(a, y);
            g.quadraticCurveTo((a + b) / 2, y - 8, b, y);
          }
        }
        for (var k = buoc / 2; k < rong; k += buoc) xoan(g, k + 2, -cao + 1.5, 3.2);
      }, 0.5);
      p.shape(-1, function (g) { for (var k = buoc / 2; k < rong; k += buoc * 2) el(g, k - 5, -cao + 5.5, 1.6, 1.6); }, 0);
    };
  }

  function may(p) {
    var T = [[-30, -12, 11], [-13, -21, 15], [9, -20, 13], [27, -11, 10], [0, -9, 13], [-20, -6, 9]];
    T.forEach(function (c) { p.shape('vn', function (g) { el(g, c[0], c[1], c[2], c[2] * 0.88); }); });
    p.line(function (g) { xoan(g, -13, -21, 7); xoan(g, 9, -20, 6); xoan(g, 27, -11, 4.5); xoan(g, -30, -12, 5); }, 0.5);
  }

  function matTroi(mau) {
    return function (p) {
      p.line(function (g) {
        for (var i = 0; i < 12; i++) {
          var a = i / 12 * TAU;
          g.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
          g.quadraticCurveTo(Math.cos(a + 0.18) * 40, Math.sin(a + 0.18) * 40, Math.cos(a) * 44, Math.sin(a) * 44);
        }
      }, 0.7);
      p.shape(mau, function (g) { el(g, 0, 0, 29, 29); }, 1.2);
      p.shape(mau === 0 ? 'hong' : 'vn', function (g) { el(g, -7, -7, 12, 12); }, 0);
    };
  }

  function dayCo(rong) {
    return function (p) {
      function yAt(x) { return 10 * Math.sin(Math.PI * x / rong); }
      var n = Math.max(3, Math.round(rong / 26));
      p.line(function (g) { g.moveTo(0, 0); for (var x = 0; x <= rong; x += rong / 30) g.lineTo(x, yAt(x)); }, 0.7);
      for (var i = 0; i < n; i++) {
        (function (i) {
          var x0 = (i + 0.2) * rong / n;
          var x1 = (i + 0.8) * rong / n;
          p.shape([0, 1, 2][i % 3], function (g) { g.moveTo(x0, yAt(x0)); g.lineTo(x1, yAt(x1)); g.lineTo((x0 + x1) / 2 + 1, (yAt(x0) + yAt(x1)) / 2 + 17); g.closePath(); }, 0.8);
        })(i);
      }
    };
  }

  function bui(p) {
    p.shape(2, function (g) { poly(g, [-11, 0, -16, -13, -6, 0]); poly(g, [-5, 0, -3, -21, 3, 0]); poly(g, [3, 0, 12, -16, 9, 0]); poly(g, [-1, 0, -10, -10, -7, 0]); }, 0.8);
  }

  function da(p) {
    p.shape('xam', function (g) { g.moveTo(-46, 6); g.bezierCurveTo(-50, -12, -36, -22, -18, -20); g.bezierCurveTo(-10, -30, 14, -30, 22, -18); g.bezierCurveTo(40, -20, 50, -6, 46, 6); g.closePath(); });
    p.line(function (g) { g.moveTo(-30, -8); g.quadraticCurveTo(-24, -14, -16, -12); g.moveTo(4, -20); g.quadraticCurveTo(10, -14, 18, -15); g.moveTo(26, -6); g.quadraticCurveTo(32, -10, 38, -6); }, 0.5);
    p.shape(2, function (g) { el(g, -34, -12, 2.2, 2.2); el(g, -6, -24, 2.2, 2.2); el(g, 30, -14, 2.2, 2.2); el(g, 12, -8, 2, 2); }, 0);
  }

  function dauSon(p) {
    p.shape(0, function (g) { g.moveTo(-15, -12); g.arcTo(-15, -15, -12, -15, 3); g.lineTo(12, -15); g.arcTo(15, -15, 15, -12, 3); g.lineTo(15, 12); g.arcTo(15, 15, 12, 15, 3); g.lineTo(-12, 15); g.arcTo(-15, 15, -15, 12, 3); g.closePath(); }, 0);
    p.stroke(-1, function (g) { g.rect(-12.5, -12.5, 25, 25); }, 0.5);
    p.shape(-1, function (g) {
      g.rect(-9, -9, 7, 2.2); g.rect(-6.5, -9, 2.2, 8); g.rect(-9, -3, 7, 2.2); g.rect(-9, 2, 7, 2.2); g.rect(-9, 2, 2.2, 7); g.rect(-4.2, 2, 2.2, 7);
      g.rect(2, -9, 7, 2.2); g.rect(2, -9, 2.2, 18); g.rect(6.8, -5, 2.2, 7); g.rect(2, 4, 7, 2.2); g.rect(4.4, 6.8, 4.6, 2.2);
    }, 0);
  }

  function dat(rong) {
    return function (p) {
      p.line(function (g) {
        g.moveTo(0, 0);
        for (var x = 0; x <= rong; x += 12) g.lineTo(x, Math.sin(x * 0.07) * 1.2);
        for (var k = 6; k < rong; k += 17) { g.moveTo(k, 4); g.lineTo(k + 3, 4); }
      }, 0.7);
    };
  }

  function trang(p) {
    p.shape(1, function (g) { el(g, 0, 0, 26, 26); }, 1.1);
    p.shape('vn', function (g) { el(g, 6, 5, 8, 6); el(g, -9, -6, 5, 4); }, 0);
  }

  /* ══ Viền khung hoa văn (toạ độ điểm ảnh CSS) ══════════════════════════════════════════════════════════════ */
  function vienKhung(p, w, h, u) {
    var b0 = u * 0.6;
    var bw = u * 1.05;
    var i;
    p.shape(0, function (g) {
      g.rect(b0, b0, w - b0 * 2, h - b0 * 2);
      poly(g, [b0 + bw, b0 + bw, b0 + bw, h - b0 - bw, w - b0 - bw, h - b0 - bw, w - b0 - bw, b0 + bw]);
    }, 1.3);
    var buoc = bw * 2.6;
    var r = bw * 0.33;
    function thoi(g, x, y) { poly(g, [x - r, y, x, y - r, x + r, y, x, y + r]); }
    p.shape(1, function (g) {
      var nx = Math.floor((w - 2 * (b0 + bw)) / buoc);
      var bx = (w - nx * buoc) / 2;
      for (i = 0; i <= nx; i++) { thoi(g, bx + i * buoc, b0 + bw / 2); thoi(g, bx + i * buoc, h - b0 - bw / 2); }
      var ny = Math.floor((h - 2 * (b0 + bw)) / buoc);
      var by = (h - ny * buoc) / 2;
      for (i = 0; i <= ny; i++) { thoi(g, b0 + bw / 2, by + i * buoc); thoi(g, w - b0 - bw / 2, by + i * buoc); }
    }, 0.55);
    [[b0, b0], [w - b0 - bw, b0], [b0, h - b0 - bw], [w - b0 - bw, h - b0 - bw]].forEach(function (c) {
      p.shape(2, function (g) { g.rect(c[0], c[1], bw, bw); }, 1);
      p.shape(1, function (g) { var x = c[0] + bw / 2; var y = c[1] + bw / 2; var q = bw * 0.2; el(g, x - q, y, q, q * 0.7); el(g, x + q, y, q, q * 0.7); el(g, x, y - q, q * 0.7, q); el(g, x, y + q, q * 0.7, q); }, 0.4);
    });
    p.line(function (g) { var k = b0 + bw + u * 0.4; g.rect(k, k, w - k * 2, h - k * 2); }, 0.55);
  }

  /* ══ BỐ CỤC ba bức × hai khổ ═════════════════════════════════════════════════════════════════════════════
     Mỗi vật: { f, x, y, k (px / đơn vị), flip, rot, dyn, ph, bb [x0, y0, x1, y1] (đơn vị, trước lật) }. */
  function vat(f, x, y, k, o) {
    o = o || {};
    return { f: f, x: x, y: y, k: k, flip: o.flip || 1, rot: o.rot || 0, dyn: o.dyn || null, ph: o.ph || 0, bb: o.bb || null, cha: o.cha };
  }

  var BB_CO = [-36, -104, 40, 0];
  var DOAN = {
    co: { f: chuot({ ao: 0, mu: 'non', tay: 'truoc', cam: camCo, cham: 1 }), bb: [-36, -106, 24, 0], co: true },
    co2: { f: chuot({ ao: 2, mu: 'khan', tay: 'truoc', cam: camCo }), bb: [-36, -106, 24, 0], co: true },
    kieu: { f: kieu, bb: [-80, -120, 80, 0] },
    ngua: { f: ruocNgua, bb: [-80, -148, 66, 0] },
    trong: { f: chuot({ ao: 1, mu: 'non', tay: 'len', cam: camTrong, dai: 0 }), bb: [-36, -84, 36, 0] },
    ken: { f: chuot({ ao: 2, mu: 'khan', tay: 'ken', cam: camKen }), bb: [-36, -84, 55, 0] },
    le: { f: chuot({ ao: 0, mu: 'non', tay: 'truoc', cam: camLe, cham: 1 }), bb: [-36, -84, 42, 0] },
    meo: { f: meo, bb: [-42, -92, 30, 0], flip: -1 }
  };

  /** Xếp một hàng đoàn rước từ x0 tới x1, chân ở y, cỡ k; trả danh sách vật (cờ đi kèm người cầm cờ). */
  function hangRuoc(ds, x0, x1, y, k, phase) {
    var out = [];
    var tong = 0;
    ds.forEach(function (id) { var d = DOAN[id]; tong += (d.bb[2] - d.bb[0]) * k; });
    var gap = ds.length > 1 ? (x1 - x0 - tong) / (ds.length - 1) : 0;
    var x = x0;
    ds.forEach(function (id, i) {
      var d = DOAN[id];
      var fl = d.flip || 1;
      var left = fl > 0 ? d.bb[0] : -d.bb[2];
      var cx = x - left * k;
      var ph = (phase || 0) + i * 0.37;
      var it = vat(d.f, cx, y, k, { flip: fl, dyn: id === 'meo' ? 'meo' : 'buoc', ph: ph, bb: d.bb });
      out.push(it);
      if (d.co) out.push(vat(laCo, cx + 19 * k, y - 98 * k, k, { dyn: 'co', ph: ph, bb: [-1, -3, 39, 24], cha: it }));
      x += (d.bb[2] - d.bb[0]) * k + gap;
    });
    return out;
  }

  function boCuc(n, w, h, u, doc) {
    var K = Math.min(w, h) / 720;
    var A = [];
    var vb = u * 2.15;            // mép trong của viền
    var yB = h - vb - u * 0.35;   // chân dải dưới
    var i;
    if (!doc) {
      var top = h * 0.215;        // dải trên: y < top
      var bot = h * 0.79;         // dải dưới: y > bot
      var kp = (yB - bot - 2) / 148;
      if (n === 0) {
        A.push(vat(dayCo(0.56 * w / (K * 0.9)), 0.22 * w, 0.06 * h, K * 0.9));
        A.push(vat(may, 0.3 * w, 0.185 * h, K * 0.95));
        A.push(vat(may, 0.7 * w, 0.185 * h, K * 0.95, { flip: -1 }));
        A.push(vat(may, 0.105 * w, 0.12 * h, K * 0.95));
        A.push(vat(dauSon, 0.935 * w, 0.085 * h, K * 0.95));
        A.push(vat(da, 0.11 * w, 0.585 * h, K * 1.2));
        A.push(vat(gaTrong, 0.115 * w, 0.565 * h, K * 1.32));
        A.push(vat(khomSen({ cuong: [[0, 0, -14, -120, -4, -60], [0, 0, 22, -88, 16, -40], [0, 0, -30, -60, -24, -20]],
          la: [[-34, -62, 26, 9, -0.2], [26, -88, 22, 8, 0.25]], hoa: [[-14, -118, 30]], nu: [] }), 0.105 * w, bot - 2, K * 0.85));
        A.push(vat(song(0.17 * w / K, 46), 0.81 * w, bot - 2, K));
        A.push(vat(caChep, 0.895 * w, 0.43 * h, K * 1.32, { rot: -1.2, dyn: 'lac', ph: 0.3, bb: [-75, -30, 52, 28] }));
        A.push(vat(may, 0.885 * w, 0.2 * h, K * 0.85, { flip: -1 }));
        A.push(vat(dat(w / K - 2 * vb / K), vb, yB + 1, K));
        A = A.concat(hangRuoc(['co2', 'kieu', 'ngua', 'trong', 'ken', 'co', 'le', 'meo'], vb + u * 1.4, w - vb - u * 1.4, yB, kp, 0));
      } else if (n === 1) {
        A.push(vat(may, 0.33 * w, 0.14 * h, K * 1.05));
        A.push(vat(may, 0.67 * w, 0.14 * h, K * 1.05, { flip: -1 }));
        A.push(vat(matTroi(0), 0.5 * w, 0.105 * h, K * 1.2));
        A.push(vat(dauSon, 0.065 * w, 0.085 * h, K * 0.95));
        A.push(vat(may, 0.12 * w, 0.2 * h, K * 0.9));
        A.push(vat(bui, 0.06 * w, bot - 2, K * 1.2));
        A.push(vat(bui, 0.16 * w, bot - 2, K * 1.1));
        A.push(vat(gaTrong, 0.112 * w, bot - 6, K * 1.62, { dyn: 'gat', ph: 0.2, bb: [-72, -118, 37, 2] }));
        A.push(vat(khomMauDon(
          [[0, 0, -8, -330, 10, -160], [0, 0, 26, -230, 24, -110], [0, 0, -26, -150, -26, -70], [0, 0, 16, -90, 14, -40]],
          [[-8, -330, 30, 0], [26, -232, 26, 0], [-26, -152, 24, 'hong'], [16, -92, 20, 0]],
          [[-4, -290, -0.9, 34], [4, -275, 0.8, 32], [22, -190, 0.9, 30], [10, -190, -0.7, 30], [-22, -110, -0.9, 30], [-12, -120, 0.6, 28], [14, -60, 0.9, 26], [4, -40, -0.8, 26], [0, -20, 0.5, 24]]
        ), 0.895 * w, bot - 2, K * 1.42));
        A.push(vat(dat(w / K - 2 * vb / K), vb, yB + 1, K));
        var kh = (yB - bot - 4) / 74;
        A.push(vat(khomMauDon([[0, 0, -6, -52, -4, -26], [0, 0, 14, -34, 10, -16]], [[-6, -54, 15, 0], [14, -36, 12, 'hong']], [[-8, -22, -0.9, 18], [6, -16, 0.9, 16]]), 0.06 * w, yB, kh));
        A.push(vat(khomMauDon([[0, 0, 6, -52, 4, -26], [0, 0, -14, -34, -10, -16]], [[6, -54, 15, 0], [-14, -36, 12, 'hong']], [[8, -22, 0.9, 18], [-6, -16, -0.9, 16]]), 0.94 * w, yB, kh));
        A.push(vat(gaMai, 0.56 * w, yB, kh * 1.0, { flip: -1, dyn: 'gat', ph: 0.6, bb: [-46, -72, 26, 2] }));
        var gc = [0.2, 0.3, 0.4, 0.68, 0.78];
        for (i = 0; i < gc.length; i++) A.push(vat(gaCon, gc[i] * w, yB, kh * 1.25, { flip: i < 3 ? 1 : -1, dyn: 'mo', ph: i * 0.29, bb: [-9, -25, 16, 1] }));
        A.push(vat(bui, 0.13 * w, yB, kh * 0.9));
        A.push(vat(bui, 0.49 * w, yB, kh * 0.8));
        A.push(vat(bui, 0.86 * w, yB, kh * 0.9));
      } else {
        A.push(vat(may, 0.27 * w, 0.13 * h, K));
        A.push(vat(may, 0.5 * w, 0.16 * h, K * 1.1, { flip: -1 }));
        A.push(vat(may, 0.73 * w, 0.13 * h, K));
        A.push(vat(dauSon, 0.065 * w, 0.085 * h, K * 0.95));
        A.push(vat(trang, 0.89 * w, 0.13 * h, K * 1.25));
        A.push(vat(khomSen({
          cuong: [[0, 0, -6, -300, 6, -150], [0, 0, 28, -200, 26, -100], [0, 0, -30, -150, -30, -70], [0, 0, 24, -70, 20, -30], [0, 0, -16, -232, -12, -120]],
          la: [[-34, -150, 34, 12, -0.2], [30, -72, 30, 11, 0.25], [30, -200, 26, 10, 0.3]],
          hoa: [[-6, -300, 34]], nu: [[-16, -234, 16, -0.15]], huong: [[28, -204, 13]]
        }), 0.105 * w, bot - 2, K * 1.38));
        A.push(vat(song(0.17 * w / (K * 1.1), 52), 0.81 * w, bot - 2, K * 1.1));
        A.push(vat(caChep, 0.89 * w, 0.45 * h, K * 1.45, { rot: -1.3, dyn: 'lac', ph: 0.5, bb: [-75, -30, 52, 28] }));
        var ks = (yB - bot - 2) / 60;
        A.push(vat(song(w / ks - 2 * vb / ks, 34, 26), vb, yB + 1, ks));
        var cs = [[0.08, 0], [0.27, 1], [0.5, 0], [0.73, 1], [0.92, 0]];
        cs.forEach(function (c, j) {
          A.push(vat(khomSen({ cuong: [[0, 0, -4, -40, -2, -20]], la: [[j % 2 ? 16 : -16, -8, 18, 6, 0]], hoa: c[1] ? [] : [[-4, -40, 18]], nu: c[1] ? [[-4, -38, 10, 0.1]] : [] }), c[0] * w, yB - 4, ks));
        });
        A.push(vat(caChep, 0.38 * w, yB - 26 * ks, ks * 0.32, { dyn: 'boi', ph: 0.1, bb: [-75, -30, 52, 28] }));
        A.push(vat(caChep, 0.62 * w, yB - 18 * ks, ks * 0.3, { flip: -1, dyn: 'boi', ph: 0.6, bb: [-75, -30, 52, 28] }));
      }
    } else {
      var top2 = h * 0.268;
      var bot2 = h * 0.732;
      if (n === 0) {
        A.push(vat(dayCo((w - 2 * vb - 2 * u) / (K * 0.9)), vb + u, vb + u * 1.8, K * 0.9));
        A.push(vat(may, 0.5 * w, 0.125 * h, K * 1.05));
        A.push(vat(da, 0.25 * w, top2 - 2 - 6 * K * 1.1, K * 1.1));
        A.push(vat(gaTrong, 0.26 * w, top2 - 10 * K - 12 * K, K * 1.38));
        A.push(vat(dauSon, 0.5 * w, 0.215 * h, K * 0.95));
        A.push(vat(song(0.36 * w / K, 40), 0.6 * w, top2 - 2, K));
        A.push(vat(caChep, 0.77 * w, 0.15 * h, K * 1.4, { rot: -0.85, dyn: 'lac', ph: 0.3, bb: [-75, -30, 52, 28] }));
        var kb = 1.1 * K;
        var yb = bot2 + 4 + 106 * kb;
        A.push(vat(khomSen({ cuong: [[0, 0, 6, -60, 4, -30]], la: [[-10, -14, 16, 6, -0.1]], hoa: [[6, -60, 16]] }), vb + u * 1.6, yb, kb * 0.9));
        A = A.concat(hangRuoc(['co', 'trong', 'ken', 'le', 'meo'], vb + u * 5.2, w - vb - u * 1.2, yb, kb, 0.15));
        var kf = (yB - yb - 6) / 148;
        A.push(vat(dat(w / K - 2 * vb / K), vb, yB + 1, K));
        A = A.concat(hangRuoc(['co2', 'kieu', 'ngua'], vb + u * 1.4, w - vb - u * 1.4, yB, kf, 0.5));
      } else if (n === 1) {
        A.push(vat(matTroi(0), 0.55 * w, 0.075 * h, K * 1.1));
        A.push(vat(may, 0.42 * w, 0.12 * h, K * 0.95));
        A.push(vat(dauSon, 0.08 * w, 0.06 * h, K * 0.9));
        A.push(vat(bui, 0.12 * w, top2 - 2, K * 1.2));
        A.push(vat(bui, 0.42 * w, top2 - 2, K * 1.1));
        A.push(vat(gaTrong, 0.28 * w, top2 - 4, K * 1.7, { dyn: 'gat', ph: 0.2, bb: [-72, -118, 37, 2] }));
        A.push(vat(khomMauDon(
          [[0, 0, -10, -190, 6, -100], [0, 0, 30, -130, 26, -60], [0, 0, -30, -90, -26, -40]],
          [[-10, -190, 28, 0], [30, -132, 24, 'hong'], [-30, -92, 22, 0]],
          [[-4, -150, -0.9, 30], [6, -160, 0.8, 30], [20, -90, 0.9, 28], [-16, -60, -0.9, 28], [6, -40, 0.7, 24], [-2, -20, -0.6, 22]]
        ), 0.76 * w, top2 - 2, K * 1.32));
        A.push(vat(dat(w / K - 2 * vb / K), vb, yB + 1, K));
        A.push(vat(khomMauDon(
          [[0, 0, -6, -150, 6, -80], [0, 0, 26, -100, 22, -50], [0, 0, -24, -70, -22, -30]],
          [[-6, -152, 26, 0], [26, -102, 22, 'hong'], [-24, -72, 20, 0]],
          [[-2, -120, -0.9, 28], [6, -126, 0.8, 26], [18, -70, 0.9, 24], [-14, -44, -0.9, 24], [4, -26, 0.7, 22]]
        ), 0.16 * w, yB, K * 1.15));
        A.push(vat(gaMai, 0.6 * w, yB, K * 1.55, { flip: -1, dyn: 'gat', ph: 0.6, bb: [-46, -72, 26, 2] }));
        var gp = [[0.36, 1], [0.45, 1], [0.8, -1], [0.9, -1]];
        gp.forEach(function (c, j) { A.push(vat(gaCon, c[0] * w, yB, K * 1.6, { flip: c[1], dyn: 'mo', ph: j * 0.31, bb: [-9, -25, 16, 1] })); });
        A.push(vat(bui, 0.71 * w, yB, K * 1.1));
        A.push(vat(may, 0.72 * w, bot2 + 0.045 * h, K * 0.95, { flip: -1 }));
        A.push(vat(may, 0.42 * w, bot2 + 0.06 * h, K * 0.85));
      } else {
        A.push(vat(trang, 0.5 * w, 0.075 * h, K * 1.25));
        A.push(vat(may, 0.25 * w, 0.06 * h, K * 0.95));
        A.push(vat(may, 0.75 * w, 0.06 * h, K * 0.95, { flip: -1 }));
        A.push(vat(dauSon, 0.1 * w, 0.2 * h, K * 0.9));
        A.push(vat(song(w / (K * 1.05) - 2 * vb / (K * 1.05), 44, 26), vb, top2 - 2, K * 1.05));
        A.push(vat(caChep, 0.3 * w, 0.155 * h, K * 1.42, { rot: -0.6, dyn: 'lac', ph: 0.2, bb: [-75, -30, 52, 28] }));
        A.push(vat(caChep, 0.7 * w, 0.155 * h, K * 1.42, { flip: -1, rot: 0.6, dyn: 'lac', ph: 0.7, bb: [-75, -30, 52, 28] }));
        var kq = K * 1.05;
        A.push(vat(song(w / kq - 2 * vb / kq, 36, 26), vb, yB + 1, kq));
        A.push(vat(khomSen({
          cuong: [[0, 0, -6, -210, 6, -110], [0, 0, 30, -140, 28, -70], [0, 0, -30, -110, -30, -50], [0, 0, 22, -60, 18, -30]],
          la: [[-34, -110, 30, 11, -0.2], [30, -62, 26, 10, 0.25]],
          hoa: [[-6, -210, 30]], nu: [], huong: [[30, -144, 12]]
        }), 0.2 * w, yB - 20 * kq, kq * 1.15));
        A.push(vat(khomSen({
          cuong: [[0, 0, 6, -180, -6, -90], [0, 0, -28, -120, -26, -60], [0, 0, 26, -90, 26, -40]],
          la: [[30, -90, 28, 10, 0.2], [-30, -50, 26, 9, -0.25]],
          hoa: [[6, -180, 28]], nu: [[-28, -122, 14, -0.15]]
        }), 0.8 * w, yB - 20 * kq, kq * 1.15));
        A.push(vat(caChep, 0.5 * w, yB - 62 * kq, kq * 0.55, { dyn: 'boi', ph: 0.1, bb: [-75, -30, 52, 28] }));
      }
    }
    return A;
  }

  /* ══ DỰNG ẢNH ════════════════════════════════════════════════════════════════════════════════════════════ */

  function veVat(g, it, L, lwp) {
    g.save();
    g.translate(it.x, it.y);
    if (it.rot) g.rotate(it.rot);
    g.scale(it.k * it.flip, it.k);
    it.f(new Pen(g, L, lwp / it.k));
    g.restore();
  }

  /** Vân gỗ lốm đốm để "ăn" bớt mực (destination-out). */
  function buildNT(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var n = fbm(x / 26, y / 22, 31, 3);
        var vg = fbm(x / 90, y / 3.2, 47, 2);
        var a = cl((n - 0.5) * 2.6) * 0.75 + cl((vg - 0.56) * 3.2) * 0.4;
        if (E.hash2(x * 7 + 3, y * 13 + 1) < 0.02) a += 0.55;
        var p = (y * W + x) * 4;
        d[p + 3] = Math.min(255, a * 255);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function buildPaper(w, h, rs, rand, day) {
    var W = Math.ceil(w * rs);
    var H = Math.ceil(h * rs);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = GIAY;
    g.fillRect(0, 0, W, H);
    // loang ấm + mảng sáng ngọc (nhiễu thấp phân giải, phóng mịn)
    var LW = 160;
    var LH = Math.max(20, Math.round(LW * h / w));
    var lo = E.makeCanvas(LW, LH);
    var gl = lo.getContext('2d');
    var img = gl.createImageData(LW, LH);
    var d = img.data;
    for (var y = 0; y < LH; y++) {
      for (var x = 0; x < LW; x++) {
        var n = fbm(x / 22, y / 22, 5, 4);
        var m = fbm(x / 9, y / 9, 11, 3);
        var p = (y * LW + x) * 4;
        if (n > 0.5) {
          d[p] = 214; d[p + 1] = 188; d[p + 2] = 146;
          d[p + 3] = cl((n - 0.5) * 3) * 70;
        } else {
          var k = cl((0.5 - n) * 3);
          var hue = m * 3;
          d[p] = 255; d[p + 1] = hue < 1 ? 236 : hue < 2 ? 250 : 242;
          d[p + 2] = hue < 1 ? 244 : hue < 2 ? 238 : 255;
          d[p + 3] = k * 60;
        }
      }
    }
    gl.putImageData(img, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(lo, 0, 0, W, H);
    // hạt điệp: vảy nhỏ óng ánh + vụn vỏ ngà
    var so = Math.round(W * H / 260 * day);
    for (var i = 0; i < so; i++) {
      var px = rand() * W;
      var py = rand() * H;
      var r = (0.6 + Math.pow(rand(), 2) * 2.2) * rs * Math.max(1, w / 1280);
      var mau = rand() < 0.2 ? '206, 182, 140' : LAP_MAU[Math.floor(rand() * 4)];
      g.fillStyle = 'rgba(' + mau + ', ' + (0.25 + rand() * 0.45).toFixed(2) + ')';
      g.beginPath();
      var a0 = rand() * TAU;
      g.moveTo(px + Math.cos(a0) * r, py + Math.sin(a0) * r);
      g.lineTo(px + Math.cos(a0 + 2) * r * 0.7, py + Math.sin(a0 + 2) * r * 0.7);
      g.lineTo(px + Math.cos(a0 + 3.9) * r, py + Math.sin(a0 + 3.9) * r);
      g.closePath();
      g.fill();
    }
    // thớ giấy
    g.lineWidth = Math.max(0.6, rs * 0.8);
    for (i = 0; i < Math.round(W * H / 2200); i++) {
      var fx = rand() * W;
      var fy = rand() * H;
      var L = (6 + rand() * 18) * rs;
      var an = rand() * TAU;
      g.strokeStyle = 'rgba(150, 118, 78, ' + (0.05 + rand() * 0.08).toFixed(3) + ')';
      g.beginPath();
      g.moveTo(fx, fy);
      g.quadraticCurveTo(fx + Math.cos(an + 0.6) * L * 0.5, fy + Math.sin(an + 0.6) * L * 0.5, fx + Math.cos(an) * L, fy + Math.sin(an) * L);
      g.stroke();
    }
    // ố nhẹ mép giấy
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(170, 128, 76, 0)');
    vg.addColorStop(1, 'rgba(170, 128, 76, .18)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Gỗ thị: vàng nhạt, thớ dọc theo chiều ngang, mắt gỗ uốn lượn. */
  function buildWood(W, H, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    var sc = 640 / W;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var X = x * sc;
        var Y = y * sc;
        var wp = fbm(X / 140, Y / 46, seed, 3);
        var v = 0.5 + 0.5 * Math.sin(Y * 0.19 + wp * 13 + Math.sin(X * 0.006) * 2);
        var k = Math.pow(v, 5) * 0.55 + (wp - 0.5) * 0.5 + (vnoise(X / 2.5, Y / 0.9, seed + 3) - 0.5) * 0.22;
        if (E.hash2(Math.floor(X / 5), Math.floor(Y * 1.3) + seed) < 0.035) k += 0.25;
        k = cl(k + 0.18);
        var p = (y * W + x) * 4;
        d[p] = 230 - k * 74;
        d[p + 1] = 200 - k * 84;
        d[p + 2] = 146 - k * 78;
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Mặt khuôn: gỗ khoét chìm + phần khắc nổi (theo mặt nạ lớp mực) phết mực màu L. */
  function buildKhuon(s, mask, L, hole) {
    var W = s.KW;
    var H = s.KH;
    var o = Math.max(1, Math.round(W / 640));
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.drawImage(s.goLom, 0, 0);
    // dày mặt nạ (nét khắc nổi rộng hơn nét in một chút) + bão hoà alpha
    var m = E.makeCanvas(W, H);
    var gm = m.getContext('2d');
    for (var k = 0; k < 3; k++) {
      gm.drawImage(mask, -o, 0); gm.drawImage(mask, o, 0); gm.drawImage(mask, 0, -o); gm.drawImage(mask, 0, o);
    }
    var tmp = E.makeCanvas(W, H);
    var gt = tmp.getContext('2d');
    function tint(color, ox, oy) {
      gt.globalCompositeOperation = 'copy';
      gt.drawImage(m, 0, 0);
      gt.globalCompositeOperation = 'source-in';
      gt.fillStyle = color;
      gt.fillRect(0, 0, W, H);
      gt.globalCompositeOperation = 'source-over';
      g.drawImage(tmp, ox, oy);
    }
    tint('rgba(58, 32, 12, .62)', o * 2, o * 2);
    tint('rgba(255, 238, 200, .7)', -o, -o);
    // mặt nổi: gỗ sáng + mực
    gt.globalCompositeOperation = 'copy';
    gt.drawImage(m, 0, 0);
    gt.globalCompositeOperation = 'source-in';
    gt.drawImage(s.go, 0, 0);
    gt.globalCompositeOperation = 'source-atop';
    gt.globalAlpha = L === 3 ? 0.86 : 0.8;
    gt.fillStyle = INK[L];
    gt.fillRect(0, 0, W, H);
    gt.globalAlpha = 0.22;
    gt.drawImage(s.go, 0, 0);
    gt.globalAlpha = 1;
    gt.globalCompositeOperation = 'source-over';
    g.drawImage(tmp, 0, 0);
    // gờ mép khuôn
    g.lineWidth = o * 3;
    g.strokeStyle = 'rgba(255, 236, 196, .55)';
    g.beginPath(); g.moveTo(o * 2, H - o * 2); g.lineTo(o * 2, o * 2); g.lineTo(W - o * 2, o * 2); g.stroke();
    g.strokeStyle = 'rgba(70, 40, 16, .6)';
    g.beginPath(); g.moveTo(W - o * 2, o * 2); g.lineTo(W - o * 2, H - o * 2); g.lineTo(o * 2, H - o * 2); g.stroke();
    if (hole) {
      var ox = (hole.x0 + PAD * s.w) * s.kr;
      var oy = (hole.y0 + PAD * s.h) * s.kr;
      var hw = (hole.x1 - hole.x0) * s.kr;
      var hh = (hole.y1 - hole.y0) * s.kr;
      g.globalCompositeOperation = 'destination-out';
      g.fillRect(ox, oy, hw, hh);
      g.globalCompositeOperation = 'source-over';
      g.lineWidth = o * 3;
      g.strokeStyle = 'rgba(70, 40, 16, .6)';
      g.beginPath(); g.moveTo(ox, oy + hh); g.lineTo(ox, oy); g.lineTo(ox + hw, oy); g.stroke();
      g.strokeStyle = 'rgba(255, 236, 196, .55)';
      g.beginPath(); g.moveTo(ox + hw, oy); g.lineTo(ox + hw, oy + hh); g.lineTo(ox, oy + hh); g.stroke();
    }
    return c;
  }

  /** Sprite bóng mềm 9 mảnh: r(i)·r(j), r tăng 0 → 1 từ mép vào trong M điểm ảnh. */
  function buildSoft(M, inv) {
    var N = M * 2 + 1;
    var c = E.makeCanvas(N, N);
    var g = c.getContext('2d');
    var img = g.createImageData(N, N);
    var d = img.data;
    function r(i) { return E.smooth(Math.min(i + 0.5, N - i - 0.5) / M); }
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var a = r(x) * r(y);
        if (inv) a = 1 - a;
        var p = (y * N + x) * 4;
        d[p] = 52; d[p + 1] = 30; d[p + 2] = 14;
        d[p + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Vẽ 9 mảnh: khung chữ nhật (x0, y0)–(x1, y1), mép mềm rộng sf ở phía trong; inv thì bỏ ô giữa. */
  function nineSlice(ctx, spr, x0, y0, x1, y1, sf, inv) {
    var M = (spr.width - 1) / 2;
    sf = Math.min(sf, (x1 - x0) / 2, (y1 - y0) / 2);
    var xs = [x0, x0 + sf, x1 - sf, x1];
    var ys = [y0, y0 + sf, y1 - sf, y1];
    var ss = [0, M, M + 1, M * 2 + 1];
    for (var j = 0; j < 3; j++) {
      for (var i = 0; i < 3; i++) {
        if (inv && i === 1 && j === 1) continue;
        var dw = xs[i + 1] - xs[i];
        var dh = ys[j + 1] - ys[j];
        if (dw <= 0 || dh <= 0) continue;
        ctx.drawImage(spr, ss[i], ss[j], ss[i + 1] - ss[i], ss[j + 1] - ss[j], xs[i] - 0.25, ys[j] - 0.25, dw + 0.5, dh + 0.5);
      }
    }
  }

  function buildSheen(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lg = g.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, 'rgba(255, 220, 236, 0)');
    lg.addColorStop(0.3, 'rgba(255, 214, 234, .6)');
    lg.addColorStop(0.5, 'rgba(206, 255, 236, .75)');
    lg.addColorStop(0.7, 'rgba(214, 220, 255, .6)');
    lg.addColorStop(1, 'rgba(214, 220, 255, 0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    return c;
  }

  function buildSpark(R, mau) {
    R = Math.max(3, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.16, 'rgba(' + mau + ', .7)');
    q.addColorStop(0.45, 'rgba(' + mau + ', .14)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 255, 255, .8)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.05, R - d[1] * R - d[0] * R * 0.05, d[0] * R * 2 + d[1] * R * 0.1, d[1] * R * 2 + d[0] * R * 0.1);
    });
    return c;
  }

  /** Dựng một bức: 4 lớp tĩnh + sprite động 4 lớp + 4 mặt khuôn. */
  function buildTranh(s, n) {
    var w = s.w;
    var h = s.h;
    var rs = s.rs;
    var rand = s.rand;
    var W = Math.ceil(w * rs);
    var H = Math.ceil(h * rs);
    var items = boCuc(n, w, h, s.u, s.portrait);
    var lech = [];
    var nto = [];
    for (var L = 0; L < 4; L++) {
      var a = rand() * TAU;
      var m = L === 3 ? 0 : s.u * (0.16 + rand() * 0.12);
      lech.push([Math.cos(a) * m, Math.sin(a) * m]);
      nto.push([rand() * 0.25, rand() * 0.25]);
    }
    var lop = [];
    var tinh = items.filter(function (it) { return !it.dyn; });
    var dong = items.filter(function (it) { return it.dyn; });
    for (L = 0; L < 4; L++) {
      var c = E.makeCanvas(W, H);
      var g = c.getContext('2d');
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.setTransform(rs, 0, 0, rs, lech[L][0] * rs, lech[L][1] * rs);
      vienKhung(new Pen(g, L, s.lwp), w, h, s.u);
      for (var i = 0; i < tinh.length; i++) veVat(g, tinh[i], L, s.lwp);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = L === 3 ? 0.3 : 0.52;
      g.drawImage(s.NT, -nto[L][0] * W, -nto[L][1] * H, W * 1.3, H * 1.3);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      lop.push(c);
    }
    // sprite
    var spr = dong.map(function (it) {
      var bb = it.bb;
      var x0 = it.flip > 0 ? bb[0] : -bb[2];
      var x1 = it.flip > 0 ? bb[2] : -bb[0];
      var pad = s.lwp * 3 + s.u * 0.4;
      var cw = (x1 - x0) * it.k + pad * 2;
      var ch = (bb[3] - bb[1]) * it.k + pad * 2;
      var sp = { it: it, ax: -x0 * it.k + pad, ay: -bb[1] * it.k + pad, cw: cw, ch: ch, lay: [] };
      var CW = Math.ceil(cw * rs);
      var CH = Math.ceil(ch * rs);
      for (var L2 = 0; L2 < 4; L2++) {
        var cc = E.makeCanvas(CW, CH);
        var gg = cc.getContext('2d');
        gg.lineJoin = 'round';
        gg.lineCap = 'round';
        gg.setTransform(rs, 0, 0, rs, (sp.ax + lech[L2][0]) * rs, (sp.ay + lech[L2][1]) * rs);
        veVat(gg, { f: it.f, x: 0, y: 0, k: it.k, flip: it.flip, rot: 0 }, L2, s.lwp);
        gg.setTransform(1, 0, 0, 1, 0, 0);
        gg.globalCompositeOperation = 'destination-out';
        gg.globalAlpha = L2 === 3 ? 0.3 : 0.52;
        gg.drawImage(s.NT, -nto[L2][0] * W - (it.x - sp.ax) * rs, -nto[L2][1] * H - (it.y - sp.ay) * rs, W * 1.3, H * 1.3);
        gg.globalAlpha = 1;
        sp.lay.push(cc);
      }
      return sp;
    });
    spr.forEach(function (sp) {
      if (sp.it.cha) {
        for (var j = 0; j < spr.length; j++) if (spr[j].it === sp.it.cha) sp.cha = spr[j];
      }
    });
    // mặt khuôn: lớp mực (cả sprite ở tư thế nghỉ) thu nhỏ → khắc nổi
    var khuon = [];
    for (L = 0; L < 4; L++) {
      var mk = E.makeCanvas(s.KW, s.KH);
      var gk = mk.getContext('2d');
      var kr = s.kr;
      gk.drawImage(lop[L], PAD * w * kr, PAD * h * kr, w * kr, h * kr);
      for (var j2 = 0; j2 < spr.length; j2++) {
        var sp2 = spr[j2];
        var it2 = sp2.it;
        gk.save();
        gk.translate((PAD * w + it2.x) * kr, (PAD * h + it2.y) * kr);
        if (it2.rot) gk.rotate(it2.rot);
        gk.drawImage(sp2.lay[L], -sp2.ax * kr, -sp2.ay * kr, sp2.cw * kr, sp2.ch * kr);
        gk.restore();
      }
      khuon.push(buildKhuon(s, mk, L, L > 0 ? s.lo : null));
    }
    return { lop: lop, spr: spr, khuon: khuon };
  }

  /* ══ Chuyển động của sprite (tính thẳng từ t) ══ */
  function dongTac(sp, t) {
    var it = sp.it;
    var k = it.k;
    var r = { dx: 0, dy: 0, rot: it.rot, sh: 0, sx: 1 };
    var ph = it.ph;
    var c;
    if (it.dyn === 'buoc') {
      c = TAU * (t * 1.05 + ph);
      r.dy = -k * 2.4 * (0.5 - 0.5 * Math.cos(c * 2));
      r.rot += 0.03 * Math.sin(c);
    } else if (it.dyn === 'co') {
      var cha = sp.cha ? dongTac(sp.cha, t) : null;
      if (cha) {
        // cờ đi theo người cầm: xoay quanh chân người đó
        var lx = it.x - sp.cha.it.x;
        var ly = it.y - sp.cha.it.y;
        var cs = Math.cos(cha.rot - sp.cha.it.rot);
        var sn = Math.sin(cha.rot - sp.cha.it.rot);
        r.dx = cha.dx + lx * cs - ly * sn - lx;
        r.dy = cha.dy + lx * sn + ly * cs - ly;
      }
      c = TAU * (t * 0.9 + ph);
      r.sh = 0.14 * Math.sin(c) + 0.05 * Math.sin(c * 2.3 + 1);
      r.sx = 0.94 + 0.06 * Math.sin(c * 1.4 + 0.5);
    } else if (it.dyn === 'lac') {
      c = TAU * (t * 0.32 + ph);
      r.rot += 0.07 * Math.sin(c);
      r.dy = -k * 4 * Math.sin(c + 0.8);
    } else if (it.dyn === 'gat') {
      c = TAU * (t * 0.16 + ph);
      r.rot += 0.035 * Math.pow(0.5 - 0.5 * Math.cos(c), 2) * it.flip * -1;
    } else if (it.dyn === 'mo') {
      c = TAU * (t * 0.42 + ph);
      r.rot += 0.42 * Math.pow(0.5 - 0.5 * Math.cos(c), 4) * it.flip;
    } else if (it.dyn === 'boi') {
      c = TAU * (t * 0.11 + ph);
      r.dx = k * 22 * Math.sin(c) * it.flip;
      r.dy = k * 3 * Math.sin(c * 2.2);
      r.rot += 0.05 * Math.sin(TAU * (t * 0.5 + ph));
    } else if (it.dyn === 'meo') {
      c = TAU * (t * 0.2 + ph);
      r.rot += 0.02 * Math.sin(c);
    }
    return r;
  }

  /* ══ Nhịp các lớp mực của bức đang in (q = giây nhịp gốc sau mốc của nó) ══ */
  function hien(L, q) {
    if (L === 0) return E.smooth((q - G_SW) / 0.05);
    return E.smooth((q - (F_START + (L - 1) * F_STEP + F_HIT)) / 0.03);
  }

  function uot(L, q) {
    if (L === 0) return q < G_SW ? 0 : 1 - E.smooth((q - G_UP) / 0.9);
    var hit = F_START + (L - 1) * F_STEP + F_HIT;
    return hien(L, q) * (1 - E.smooth((q - hit - 0.04) / 0.55));
  }

  function veTranh(ctx, s, T, q, t) {
    var w = s.w;
    var h = s.h;
    var bd = T.spr.map(function (sp) { return dongTac(sp, t); });
    for (var L = 0; L < 4; L++) {
      var rv = q > HET ? 1 : hien(L, q);
      if (rv <= 0.001) continue;
      var wet = q > HET ? 0 : uot(L, q);
      var lan = wet > 0.01 ? 2 : 1;
      for (var n = 0; n < lan; n++) {
        ctx.globalAlpha = n === 0 ? rv : rv * wet * 0.5;
        ctx.drawImage(T.lop[L], 0, 0, w, h);
        for (var i = 0; i < T.spr.length; i++) {
          var sp = T.spr[i];
          var b = bd[i];
          ctx.save();
          ctx.translate(sp.it.x + b.dx, sp.it.y + b.dy);
          if (b.rot) ctx.rotate(b.rot);
          if (b.sh || b.sx !== 1) ctx.transform(b.sx, b.sh, 0, 1, 0, 0);
          ctx.drawImage(sp.lay[L], -sp.ax, -sp.ay, sp.cw, sp.ch);
          ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Giấy điệp: vệt óng chéo trôi + hạt lấp lánh. */
  function veLapLanh(ctx, s, t) {
    var w = s.w;
    var h = s.h;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var chu = 19;
    var f = (t / chu) % 1;
    ctx.globalAlpha = 0.11;
    ctx.translate(E.lerp(-s.sheenR, w + s.sheenR, f), h * 0.5);
    ctx.rotate(0.5);
    ctx.drawImage(s.sheen, -s.sheen.width / 2, -s.sheen.height / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (var i = 0; i < s.lap.length; i++) {
      var p = s.lap[i];
      var v = 0.5 + 0.5 * Math.sin(t * p.sp + p.ph);
      var a = Math.pow(v, 7) * p.a;
      // vệt óng đi qua thì hạt bừng lên (hạt điệp bắt sáng khi "nghiêng")
      var dd = (p.x - E.lerp(-s.sheenR, w + s.sheenR, f)) * 0.88 + (p.y - h * 0.5) * -0.48;
      a += Math.exp(-dd * dd / (s.sheenR * s.sheenR * 0.12)) * 0.5 * p.a * (0.4 + 0.6 * v);
      if (a < 0.02) continue;
      var spr = s.spark[p.mau];
      var R = spr.width / 2 * p.r * (0.55 + 0.45 * v);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(spr, p.x - R, p.y - R, R * 2, R * 2);
    }
    ctx.restore();
  }

  function goc4(cx, cy, hw, hh, rot) {
    var c = Math.cos(rot);
    var sn = Math.sin(rot);
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function (p) {
      return [cx + p[0] * c - p[1] * sn, cy + p[0] * sn + p[1] * c];
    });
  }

  /** Vách bên của khuôn: tứ giác giữa cạnh mặt trên A và mặt dưới B; sáng/tối theo hướng (đèn trên-trái). */
  function veVach(ctx, A, B, ngoai) {
    var SANG = 'rgb(206, 166, 110)';
    var TOI = 'rgb(122, 82, 44)';
    for (var i = 0; i < 4; i++) {
      var j = (i + 1) % 4;
      // cạnh 0: trên, 1: phải, 2: dưới, 3: trái
      var sang = ngoai ? (i === 0 || i === 3) : (i === 1 || i === 2);
      ctx.fillStyle = sang ? SANG : TOI;
      ctx.beginPath();
      ctx.moveTo(A[i][0], A[i][1]);
      ctx.lineTo(A[j][0], A[j][1]);
      ctx.lineTo(B[j][0], B[j][1]);
      ctx.lineTo(B[i][0], B[i][1]);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** Khuôn lớn (lớp son) của một mốc, q = giây nhịp gốc sau mốc. */
  function veKhuonLon(ctx, s, T, q, idx) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var cx = w / 2;
    var cy = h / 2;
    var dir = idx % 2 ? 1 : -1;
    var sb;
    var ox;
    var oy;
    var rot;
    var cao;
    if (q < G_HIT) {
      var p = q / G_HIT;
      var e = 0.55 * p * p + 0.45 * E.smooth(p);
      sb = E.lerp(1.34, 1, e);
      oy = E.lerp(-1.32 * h, 0, e);
      ox = E.lerp(dir * 0.12 * w, 0, e);
      rot = dir * 0.05 * (1 - e);
      cao = 1 - e;
    } else if (q < G_UP) {
      var tau = q - G_HIT;
      sb = 1 - 0.022 * Math.sin(Math.PI * Math.min(1, tau / 0.11)) + 0.006 * Math.sin(Math.PI * cl((tau - 0.11) / 0.07));
      ox = 0;
      oy = 0;
      rot = 0;
      cao = 0;
    } else {
      var e2 = E.smooth((q - G_UP) / (G_OUT - G_UP));
      sb = E.lerp(1, 1.3, e2);
      oy = E.lerp(0, -1.5 * h, e2);
      ox = E.lerp(0, -dir * 0.22 * w, e2);
      rot = -dir * 0.06 * e2;
      cao = e2;
    }
    var hw = w / 2 * (1 + 2 * PAD);
    var hh = h / 2 * (1 + 2 * PAD);
    // bóng đổ trên giấy: xa thì nhạt + nhoè, sát thì đậm + sắc
    var sdx = u * (0.6 + cao * 7);
    var sdy = u * (1 + cao * 12);
    var sf = u * (1.2 + cao * 9);
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - 0.78 * cao) * (q > G_UP ? 1 - cao : E.smooth(q / 0.2));
    ctx.translate(cx + ox + sdx, cy + oy + sdy);
    ctx.rotate(rot);
    nineSlice(ctx, s.soft, -hw * sb - sf * 0.5, -hh * sb - sf * 0.5, hw * sb + sf * 0.5, hh * sb + sf * 0.5, sf, false);
    ctx.restore();
    // vách ngoài (giữa mặt dưới sb và mặt trên sb·TK, cùng tâm phối cảnh là giữa khung)
    var A = goc4(cx + ox * TK, cy + oy * TK, hw * sb * TK, hh * sb * TK, rot);
    var B = goc4(cx + ox, cy + oy, hw * sb, hh * sb, rot);
    veVach(ctx, A, B, true);
    ctx.save();
    ctx.translate(cx + ox * TK, cy + oy * TK);
    ctx.rotate(rot);
    ctx.scale(sb * TK, sb * TK);
    ctx.drawImage(T.khuon[0], -hw, -hh, hw * 2, hh * 2);
    ctx.restore();
  }

  /** Khuôn khung in lớp L (1 vàng, 2 xanh, 3 đen); r = giây nhịp gốc kể từ lúc khuôn này bắt đầu hạ. */
  function veKhuonKhung(ctx, s, T, L, r, idx) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var cx = w / 2;
    var cy = h / 2;
    var dir = (idx + L) % 2 ? 1 : -1;
    var sb;
    var al;
    var rot;
    if (r < F_HIT) {
      // hạ êm, vận tốc về 0 đúng lúc chạm giấy (khuôn khung nhẹ — nảy ngắn gây giật 1 khung)
      var p = r / F_HIT;
      var e = 1 - Math.pow(1 - E.smooth(Math.min(1, p * 1.0)), 1.6);
      sb = E.lerp(1.7, 1, e);
      al = E.smooth(r / 0.07);
      rot = dir * 0.05 * (1 - e);
    } else if (r < F_UP) {
      sb = 1;
      al = 1;
      rot = 0;
    } else {
      var e2 = E.smooth((r - F_UP) / (F_END - F_UP));
      sb = 1 + 0.7 * e2 * e2;
      al = 1 - E.smooth((r - F_UP - 0.02) / (F_END - F_UP - 0.02));
      rot = -dir * 0.05 * e2;
    }
    if (al < 0.003) return;
    var cao = cl((sb - 1) / 0.7);
    var lo = s.lo;
    // bóng trong lỗ khoét
    var sdx = u * (0.5 + cao * 5);
    var sdy = u * (0.8 + cao * 8);
    var sf = u * (1 + cao * 6);
    var hx0 = cx + (lo.x0 - cx) * sb;
    var hx1 = cx + (lo.x1 - cx) * sb;
    var hy0 = cy + (lo.y0 - cy) * sb;
    var hy1 = cy + (lo.y1 - cy) * sb;
    ctx.save();
    ctx.globalAlpha = al * (0.42 - 0.24 * cao);
    ctx.fillStyle = 'rgb(52, 30, 14)';
    var X0 = hx0 + sdx;
    var X1 = hx1 + sdx;
    var Y0 = hy0 + sdy;
    var Y1 = hy1 + sdy;
    ctx.fillRect(-w, -h, w * 3, Y0 + h);
    ctx.fillRect(-w, Y1, w * 3, h * 2);
    ctx.fillRect(-w, Y0, X0 + w, Y1 - Y0);
    ctx.fillRect(X1, Y0, w * 2, Y1 - Y0);
    nineSlice(ctx, s.softInv, X0, Y0, X1, Y1, sf, true);
    ctx.restore();
    // mặt trên khuôn
    var hw = w / 2 * (1 + 2 * PAD);
    var hh = h / 2 * (1 + 2 * PAD);
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(sb * TK, sb * TK);
    ctx.drawImage(T.khuon[L], -hw, -hh, hw * 2, hh * 2);
    ctx.restore();
    // vách trong lỗ (mặt trên lỗ to hơn mặt dưới lỗ)
    var lcx = (lo.x0 + lo.x1) / 2 - cx;
    var lcy = (lo.y0 + lo.y1) / 2 - cy;
    var lhw = (lo.x1 - lo.x0) / 2;
    var lhh = (lo.y1 - lo.y0) / 2;
    var cs = Math.cos(rot);
    var sn = Math.sin(rot);
    var A = goc4(cx + (lcx * cs - lcy * sn) * sb * TK, cy + (lcx * sn + lcy * cs) * sb * TK, lhw * sb * TK, lhh * sb * TK, rot);
    var B = goc4(cx + (lcx * cs - lcy * sn) * sb, cy + (lcx * sn + lcy * cs) * sb, lhw * sb, lhh * sb, rot);
    ctx.save();
    ctx.globalAlpha = al;
    veVach(ctx, A, B, false);
    ctx.restore();
  }

  E.define('dong-ho', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var day = 0.55 + s.density * 0.75;
      s.rs = Math.min(1, Math.sqrt(1.2e6 / (w * h)));
      s.lwp = Math.max(1.4, u * 0.2);
      s.lo = s.portrait
        ? { x0: w * 0.05, x1: w * 0.95, y0: h * 0.272, y1: h * 0.728 }
        : { x0: w * 0.198, x1: w * 0.802, y0: h * 0.212, y1: h * 0.787 };
      s.NT = buildNT(Math.ceil(w * s.rs * 1.3 / 3), Math.ceil(h * s.rs * 1.3 / 3));
      s.giay = buildPaper(w, h, s.rs, rand, day);
      // mặt khuôn: phân giải thấp (gỗ mềm, chỉ thoáng qua)
      s.kr = s.rs * 0.5;
      s.KW = Math.ceil(w * (1 + 2 * PAD) * s.kr);
      s.KH = Math.ceil(h * (1 + 2 * PAD) * s.kr);
      s.go = buildWood(s.KW, s.KH, 3);
      // gỗ khoét chìm: tối hơn + vết đục
      s.goLom = E.makeCanvas(s.KW, s.KH);
      var gl = s.goLom.getContext('2d');
      gl.drawImage(s.go, 0, 0);
      gl.fillStyle = 'rgba(104, 64, 28, .3)';
      gl.fillRect(0, 0, s.KW, s.KH);
      var o = Math.max(1, s.KW / 640);
      for (var i = 0; i < Math.round(s.KW * s.KH / 900); i++) {
        var x = rand() * s.KW;
        var y = rand() * s.KH;
        var L = (4 + rand() * 9) * o;
        var a = (rand() - 0.5) * 0.8;
        gl.lineWidth = (1 + rand() * 1.6) * o;
        gl.strokeStyle = 'rgba(70, 40, 14, ' + (0.12 + rand() * 0.18).toFixed(2) + ')';
        gl.beginPath();
        gl.moveTo(x, y);
        gl.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 - 2 * o, x + Math.cos(a) * L, y + Math.sin(a) * L);
        gl.stroke();
        gl.strokeStyle = 'rgba(250, 226, 180, ' + (0.1 + rand() * 0.12).toFixed(2) + ')';
        gl.beginPath();
        gl.moveTo(x, y + 1.4 * o);
        gl.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 - 0.6 * o, x + Math.cos(a) * L, y + Math.sin(a) * L + 1.4 * o);
        gl.stroke();
      }
      s.soft = buildSoft(32, false);
      s.softInv = buildSoft(32, true);
      s.tranh = [buildTranh(s, 0), buildTranh(s, 1), buildTranh(s, 2)];
      // ánh xà cừ
      var sw = Math.max(w, h) * 0.5;
      s.sheen = buildSheen(Math.ceil(sw), Math.ceil(Math.max(w, h) * 1.9));
      s.sheenR = (sw * Math.cos(0.5) + s.sheen.height * Math.sin(0.5)) / 2 + 4;
      s.spark = LAP_MAU.map(function (m) { return buildSpark(u * 1.1, m); });
      var lap = [];
      var so = Math.round((s.portrait ? 150 : 170) * day);
      for (i = 0; i < so; i++) {
        var px = rand() * w;
        var py = rand() * h;
        var giua = Math.abs(px - w / 2) < w * (s.portrait ? 0.42 : 0.3) && Math.abs(py - h / 2) < h * (s.portrait ? 0.22 : 0.28);
        lap.push({ x: px, y: py, sp: 0.6 + rand() * 1.6, ph: rand() * TAU, mau: Math.floor(rand() * 4), r: 0.35 + rand() * 0.75, a: giua ? 0.35 : 0.9 });
      }
      s.lap = lap;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var manh = Math.min(1, s.burst);

      // bức đang in = mốc muộn nhất đã ép xong
      var b = -1;
      for (i = drops.length - 1; i >= 0; i--) {
        if (t - drops[i] >= G_SW) {
          b = i;
          break;
        }
      }
      var T = s.tranh[(b < 0 ? goc : goc + b + 1) % 3];
      var qb = b < 0 ? 99 : t - drops[b];

      // rung khi khuôn lớn ép
      var shx = 0;
      var shy = 0;
      for (i = 0; i < drops.length; i++) {
        var tau = t - drops[i] - G_HIT;
        if (tau <= 0 || tau > 0.8) continue;
        var A = u * 0.8 * manh * Math.exp(-tau / 0.1);
        shy += A * Math.sin(TAU * tau / 0.18);
        shx += A * 0.45 * Math.sin(TAU * tau / 0.14);
      }

      ctx.fillStyle = GIAY;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(shx, shy);
      ctx.drawImage(s.giay, 0, 0, w, h);
      veTranh(ctx, s, T, qb, t);
      veLapLanh(ctx, s, t);
      if (b >= 0 && qb < HET) {
        for (var L = 1; L < 4; L++) {
          var r = qb - (F_START + (L - 1) * F_STEP);
          if (r > 0 && r < F_END) veKhuonKhung(ctx, s, T, L, r, goc + b);
        }
      }
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q > 0 && q < G_OUT) veKhuonLon(ctx, s, s.tranh[(goc + i + 1) % 3], q, goc + i);
      }
      ctx.restore();

      /* ── Nệm giấy sáng sau chữ + ố ấm bốn góc ── */
      var cx = w / 2;
      ctx.save();
      ctx.translate(cx, h * 0.5);
      ctx.scale(1, s.portrait ? 0.6 : 0.72);
      var R = Math.max(w, h) * (s.portrait ? 0.55 : 0.4);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      nem.addColorStop(0, 'rgba(246, 236, 214, .5)');
      nem.addColorStop(0.55, 'rgba(246, 236, 214, .24)');
      nem.addColorStop(1, 'rgba(246, 236, 214, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.45, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(120, 84, 48, 0)');
      vig.addColorStop(1, 'rgba(120, 84, 48, .16)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
