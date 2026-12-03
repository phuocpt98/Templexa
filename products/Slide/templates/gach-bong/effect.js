/*
 * Mẫu cưới "Gạch Bông Xưa" (gach-bong) — đợt 4 (2026-10-28).
 * Mô tả cho khách: "Gạch bông Sài Gòn xưa; đổi cảnh, từng viên gạch lật như sóng ra hoa văn mới."
 *
 * Tông: gạch bông xi măng Sài Gòn / Đông Dương xưa — nền KEM NGÀ, hoa văn xanh ngọc, đỏ gạch, vàng mù tạt, xám than,
 * hồng phấn, xanh lá; mặt gạch mờ (không bóng), có vết phai / rỗ nhẹ, mạch vữa mảnh giữa các viên.
 * ⚠️ Mẫu NỀN SÁNG: chữ xanh đen #1f2a2c → nệm sau chữ là màu kem sáng rgba(246, 240, 228, …), không phải nệm tối.
 *
 * Nền: sàn lát gạch bông nhìn thẳng xuống, lưới viên vuông (ngang 10 cột, dọc 7 cột). Ba loại viên:
 *   - viên HOA (ngoài rìa): hoa văn đối xứng 4 phương, góc là ¼ hình tròn nên 4 viên ghép thành một bông lớn;
 *   - viên VIỀN (vòng ngoài cùng của khung giữa): dải diềm chạy dọc mép phía ngoài, viên góc có ô vuông chặn góc;
 *   - viên TRƠN (lòng khung giữa, chỗ chữ): kem trơn, chỉ có vòng tròn rất nhạt ở mắt lưới.
 *   Ba BỘ gạch (hoa văn + màu riêng, mỗi bộ đủ 4 kiểu viên): xanh ngọc–đỏ gạch / vàng mù tạt–xám than / hồng phấn–
 *   xanh lá. Mỗi bộ dựng sẵn thành MỘT tấm nền toàn màn (s.bo[k]) trong layout, kèm vết phai, rỗ, gờ viên.
 *   Nắng chiều xiên qua hai khung cửa sổ in hai mảng sáng ấm có song cửa lên mặt gạch, bóng lá cây đung đưa trong
 *   mảng nắng, bụi nắng lơ lửng — đặt ở rìa, KHÔNG phủ vùng chữ.
 *
 * CHUYỂN CẢNH = "SÓNG GẠCH LẬT": một làn sóng lan khắp sàn (lần lượt: vòng tròn từ tâm → chéo từ góc trên trái →
 * vòng tròn từ tâm → chéo từ góc dưới phải). Đầu sóng tới viên nào, viên đó NHẤC lên (phóng to, đổ bóng xuống lòng
 * vữa sẫm bên dưới), LẬT quanh trục vuông góc với hướng sóng (bề rộng co theo |cos|, mặt đang úp đi sẫm lại, thấy
 * cạnh dày của viên gạch, mặt mới lật lên bắt một vệt nắng loé), quá đà một chút rồi đáp xuống nảy nhẹ — mặt mới là
 * bộ gạch kế tiếp. Một dải sáng ấm lướt theo đầu sóng. Đỉnh: cả sàn đang lật cùng lúc ~0.3–0.9 s (nhịp gốc).
 * Viên ở lòng khung giữa lật xong trước ~1.0 s (nhịp gốc) → giữa màn sáng sạch trước khi chữ mới hiện.
 *
 * Cách làm: mỗi viên có góc lật th (đơn vị nửa vòng) = TỔNG góc của mọi mốc đang chạy → mặt đang thấy = bộ nền +
 * round(th). Hai mốc sát nhau thì viên chỉ lật tiếp thêm vòng nữa — không có chỗ nào nhảy hình. Mốc sớm nhất đã xong
 * hẳn ở MỌI viên thì gộp vào bộ nền (dau tăng, th của mọi viên trừ đúng 1 → hình y nguyên).
 * Nhịp: viết theo nhịp gốc 1.4 s, khai cham 1.5 (effect-2d dời mốc) → trên màn thật chậm hơn 1.5 lần.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 * ⚠️ Đường cong lật eLat(): vận tốc = 0 ở cả hai đầu (smooth + bướu sin²), nhấc/nảy cũng vậy — viên không giật
 *    lúc bắt đầu hay lúc đáp (fx-giat STRICT bắt được cả một viên bật cái rụp).
 * ⚠️ Cạnh dày của viên luôn ở CÙNG một phía (không đổi dấu ở giữa vòng lật), kẻo vạch sẫm nhảy qua lại trong 1 khung.
 * ⚠️ Lớp CSS .stage::before (ellipse kem .56) nằm ĐÈ lên canvas — nệm trong effect chỉ nhẹ, kẻo giữa màn bạc phếch.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;       // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var TRE = 0.05;       // sóng xuất phát sau mốc chừng ấy
  var LAN = 0.75;       // đầu sóng đi hết sàn trong chừng ấy (nhịp gốc)
  var LECH = 0.06;      // so le ngẫu nhiên từng viên
  var LAT = 0.4;        // một viên lật mất chừng ấy
  var HET = TRE + LAN + LECH + LAT + 0.02; // mốc xong hẳn ở mọi viên
  var NHAC = 0.13;      // viên phóng to tối đa chừng ấy khi nhấc lên
  var KIEU_SONG = [0, 1, 0, 2]; // 0 = vòng tròn từ tâm, 1 = chéo từ góc trên trái, 2 = chéo từ góc dưới phải

  var VUA = '#c9bfad';      // mạch vữa
  var LONG = '#a3825f';     // lòng vữa sẫm lộ ra khi viên nhấc lên
  var VANH = '#a07a58';     // cạnh dày của viên gạch

  /* Ba bộ gạch: nen = men kem, a = màu chính, a2 = chính đậm, b = màu nhấn, c = nhấn phụ, d = nét mảnh */
  var BO = [
    { nen: '#efe5cf', a: '#2f7d78', a2: '#1e5a57', b: '#b85a3c', c: '#d6a443', d: '#3a4042' },
    { nen: '#f0e3c6', a: '#cc9a2c', a2: '#94701e', b: '#3b3e40', c: '#e6c879', d: '#5e5d58' },
    { nen: '#f1e6d6', a: '#d79b93', a2: '#ad6b66', b: '#5d8a58', c: '#3c6844', d: '#8a6a5c' }
  ];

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

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /* ── Bộ vẽ hoa văn trong hệ toạ độ đơn vị (viên = ô 0..1) ─────────────────────────────── */
  function tron(g, x, y, r, mau) {
    g.fillStyle = mau;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }

  /** Cánh hoa / lá hình thấu kính, gốc ở (x, y), hướng goc. */
  function canh(g, x, y, goc, dai, rong, mau) {
    g.save();
    g.translate(x, y);
    g.rotate(goc);
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(dai * 0.5, rong, dai, 0);
    g.quadraticCurveTo(dai * 0.5, -rong, 0, 0);
    g.fill();
    g.restore();
  }

  function thoi(g, x, y, r, mau) {
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(x, y - r);
    g.lineTo(x + r, y);
    g.lineTo(x, y + r);
    g.lineTo(x - r, y);
    g.closePath();
    g.fill();
  }

  function sao(g, x, y, n, r1, r2, mau) {
    g.fillStyle = mau;
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? r2 : r1;
      var a = i / (n * 2) * TAU - Math.PI / 2;
      if (i) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  }

  /** Vẽ fn bốn lần, xoay quanh tâm viên — đối xứng 4 phương. */
  function bon(g, fn) {
    for (var k = 0; k < 4; k++) {
      g.save();
      g.translate(0.5, 0.5);
      g.rotate(k * Math.PI / 2);
      g.translate(-0.5, -0.5);
      fn();
      g.restore();
    }
  }

  /* Bộ 0 — xanh ngọc / đỏ gạch: huy chương ¼ ở góc (4 viên ghép thành bông tròn lớn), khung thoi, hoa 8 cánh giữa */
  function hoa0(g, b) {
    g.fillStyle = b.nen;
    g.fillRect(0, 0, 1, 1);
    bon(g, function () {
      tron(g, 0, 0, 0.35, b.a2);
      tron(g, 0, 0, 0.305, b.nen);
      tron(g, 0, 0, 0.26, b.b);
      tron(g, 0, 0, 0.17, b.a);
      tron(g, 0, 0, 0.088, b.c);
      tron(g, 0, 0, 0.036, b.b);
      // tràng cánh nhỏ trên vành huy chương
      for (var k = 0; k < 3; k++) canh(g, 0, 0, (k + 0.5) / 3 * Math.PI / 2, 0.235, 0.06, b.nen);
      tron(g, 0.5, 0, 0.068, b.a);
      tron(g, 0.5, 0, 0.03, b.nen);
      canh(g, 0.5, 0.5, -Math.PI / 2, 0.275, 0.14, b.b);
      canh(g, 0.5, 0.5, -3 * Math.PI / 4, 0.2, 0.085, b.a);
      tron(g, 0.5, 0.18, 0.018, b.c);
    });
    g.strokeStyle = b.a2;
    g.lineWidth = 0.016;
    g.beginPath();
    g.moveTo(0.5, 0.09);
    g.lineTo(0.91, 0.5);
    g.lineTo(0.5, 0.91);
    g.lineTo(0.09, 0.5);
    g.closePath();
    g.stroke();
    tron(g, 0.5, 0.5, 0.068, b.c);
    tron(g, 0.5, 0.5, 0.03, b.b);
  }

  /* Bộ 1 — vàng mù tạt / xám than: cánh quạt xoay 4 lá, sao 8 cánh giữa, khung chỉ mảnh, quạt tròn ¼ ở góc */
  function hoa1(g, b) {
    g.fillStyle = b.nen;
    g.fillRect(0, 0, 1, 1);
    g.strokeStyle = b.d;
    g.lineWidth = 0.011;
    g.strokeRect(0.04, 0.04, 0.92, 0.92);
    bon(g, function () {
      tron(g, 0, 0, 0.255, b.b);
      tron(g, 0, 0, 0.195, b.nen);
      tron(g, 0, 0, 0.155, b.a);
      for (var k = 0; k < 4; k++) canh(g, 0, 0, (k + 0.5) / 4 * Math.PI / 2, 0.15, 0.05, b.c);
      tron(g, 0, 0, 0.07, b.b);
      g.fillStyle = b.b;
      g.beginPath();
      g.moveTo(0.415, 0);
      g.lineTo(0.585, 0);
      g.lineTo(0.5, 0.08);
      g.closePath();
      g.fill();
      g.fillStyle = b.a;
      g.beginPath();
      g.moveTo(0.5, 0.5);
      g.quadraticCurveTo(0.47, 0.19, 0.77, 0.2);
      g.quadraticCurveTo(0.64, 0.41, 0.5, 0.5);
      g.fill();
      g.strokeStyle = b.b;
      g.lineWidth = 0.013;
      g.stroke();
      tron(g, 0.67, 0.25, 0.022, b.b);
    });
    tron(g, 0.5, 0.5, 0.105, b.b);
    sao(g, 0.5, 0.5, 8, 0.082, 0.036, b.c);
    tron(g, 0.5, 0.5, 0.022, b.b);
  }

  /* Bộ 2 — hồng phấn / xanh lá: vòng cung nối giữa cạnh, hoa bốn thuỳ hồng, lá xanh toả từ góc và từ tâm */
  function hoa2(g, b) {
    g.fillStyle = b.nen;
    g.fillRect(0, 0, 1, 1);
    bon(g, function () {
      g.strokeStyle = b.b;
      g.lineWidth = 0.02;
      g.beginPath();
      g.arc(0, 0, 0.5, 0, Math.PI / 2);
      g.stroke();
    });
    bon(g, function () { tron(g, 0.5, 0.385, 0.126, b.a2); });
    bon(g, function () { tron(g, 0.5, 0.385, 0.106, b.a); });
    bon(g, function () {
      canh(g, 0, 0, Math.PI / 4, 0.31, 0.15, b.c);
      canh(g, 0, 0, Math.PI / 4 - 0.6, 0.22, 0.09, b.b);
      canh(g, 0, 0, Math.PI / 4 + 0.6, 0.22, 0.09, b.b);
      tron(g, 0, 0, 0.09, b.a);
      tron(g, 0, 0, 0.045, b.a2);
      tron(g, 0.5, 0, 0.046, b.a2);
      tron(g, 0.5, 0, 0.02, b.nen);
      canh(g, 0.5, 0.5, -3 * Math.PI / 4, 0.21, 0.1, b.c);
    });
    tron(g, 0.5, 0.5, 0.052, b.a2);
    tron(g, 0.5, 0.5, 0.022, b.nen);
  }

  var HOA = [hoa0, hoa1, hoa2];

  /** Viên trơn: kem, chỉ có vòng tròn rất nhạt ở bốn góc (4 viên ghép thành vòng nhỏ ở mắt lưới). */
  function gachTron(g, b) {
    g.fillStyle = b.nen;
    g.fillRect(0, 0, 1, 1);
    g.globalAlpha = 0.3;
    bon(g, function () {
      tron(g, 0, 0, 0.1, b.a);
      tron(g, 0, 0, 0.06, b.nen);
      tron(g, 0, 0, 0.025, b.b);
    });
    g.globalAlpha = 0.16;
    thoi(g, 0.5, 0.5, 0.045, b.b);
    g.globalAlpha = 1;
  }

  /** Dải diềm chạy dọc mép TRÊN của viên (y 0..0.3), chu kỳ 0.5 nên viên cạnh nhau nối liền. */
  function dai(g, b) {
    g.fillStyle = b.b;
    g.fillRect(0, 0.012, 1, 0.012);
    g.fillRect(0, 0.282, 1, 0.014);
    g.fillStyle = b.a2;
    g.fillRect(0, 0.04, 1, 0.226);
    for (var k = 0; k < 3; k++) {
      tron(g, k * 0.5, 0.153, 0.064, b.nen);
      tron(g, k * 0.5, 0.153, 0.027, b.b);
    }
    for (k = 0; k < 2; k++) {
      thoi(g, 0.25 + k * 0.5, 0.153, 0.082, b.c);
      thoi(g, 0.25 + k * 0.5, 0.153, 0.032, b.nen);
    }
  }

  function gachVien(g, b) {
    gachTron(g, b);
    dai(g, b);
  }

  function gachGoc(g, b) {
    gachTron(g, b);
    dai(g, b);
    g.save();
    g.transform(0, 1, 1, 0, 0, 0); // lật qua đường chéo: diềm trên → diềm trái
    dai(g, b);
    g.restore();
    g.fillStyle = b.nen;
    g.fillRect(0, 0, 0.3, 0.3);
    g.fillStyle = b.b;
    g.fillRect(0.03, 0.03, 0.24, 0.24);
    g.fillStyle = b.a2;
    g.fillRect(0.05, 0.05, 0.2, 0.2);
    thoi(g, 0.15, 0.15, 0.085, b.c);
    tron(g, 0.15, 0.15, 0.03, b.nen);
  }

  var KIEU_VE = { hoa: null, tron: gachTron, vien: gachVien, goc: gachGoc };

  function veSprite(S, fn, b) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.scale(S, S);
    fn(g, b);
    return c;
  }

  /** Đường lật (đơn vị nửa vòng): êm từ 0, quá đà ~7% rồi về đúng 1 — vận tốc 0 ở cả hai đầu. */
  function eLat(f) {
    if (f <= 0) return 0;
    if (f >= 1) return 1;
    var x = E.clamp01((f - 0.58) / 0.42);
    var bu = Math.sin(Math.PI * x);
    return E.smooth(f / 0.8) + 0.075 * bu * bu;
  }

  E.define('gach-bong', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      var cot = s.portrait ? 7 : 10;
      var T = w / cot;
      var hang = Math.ceil(h / T - 0.001);
      var ox = 0;
      var oy = (h - hang * T) / 2;
      var khe = Math.max(1, Math.round(T * 0.024));
      var tl = Math.max(4, Math.round(T - khe));
      s.T = T;

      /* ── Phân loại viên: khung giữa (chỗ chữ) = các viên có tâm trong hình chữ nhật này ── */
      var FW = s.portrait ? 0.36 : 0.32;
      var FH = s.portrait ? 0.3 : 0.36;
      var c0 = 99;
      var c1 = -1;
      var r0 = 99;
      var r1 = -1;
      var c;
      var r;
      for (c = 0; c < cot; c++) {
        if (Math.abs(ox + (c + 0.5) * T - w / 2) < FW * w) {
          c0 = Math.min(c0, c);
          c1 = Math.max(c1, c);
        }
      }
      for (r = 0; r < hang; r++) {
        if (Math.abs(oy + (r + 0.5) * T - h / 2) < FH * h) {
          r0 = Math.min(r0, r);
          r1 = Math.max(r1, r);
        }
      }

      var vien = [];
      var dx = w / Math.hypot(w, h);
      var dy = h / Math.hypot(w, h);
      var pmin = 1e9;
      var pmax = -1e9;
      var maxD = 1;
      for (r = 0; r < hang; r++) {
        for (c = 0; c < cot; c++) {
          var x0 = Math.round(ox + c * T);
          var x1 = Math.round(ox + (c + 1) * T);
          var y0 = Math.round(oy + r * T);
          var y1 = Math.round(oy + (r + 1) * T);
          var kieu = 'hoa';
          var xoay = Math.floor(rand() * 4) * Math.PI / 2;
          if (c >= c0 && c <= c1 && r >= r0 && r <= r1) {
            var tren = r === r0;
            var duoi = r === r1;
            var trai = c === c0;
            var phai = c === c1;
            if ((tren || duoi) && (trai || phai)) {
              kieu = 'goc';
              xoay = tren ? (trai ? 0 : Math.PI / 2) : (phai ? Math.PI : -Math.PI / 2);
            } else if (tren || duoi || trai || phai) {
              kieu = 'vien';
              xoay = tren ? 0 : duoi ? Math.PI : phai ? Math.PI / 2 : -Math.PI / 2;
            } else {
              kieu = 'tron';
              xoay = 0;
            }
          }
          var o = {
            x: x0 + Math.floor(khe / 2),
            y: y0 + Math.floor(khe / 2),
            w: Math.max(2, x1 - x0 - khe),
            h: Math.max(2, y1 - y0 - khe),
            kieu: kieu,
            xoay: xoay,
            j: rand(),
            sac: rand()
          };
          o.cx = o.x + o.w / 2;
          o.cy = o.y + o.h / 2;
          o.p = o.cx * dx + o.cy * dy;
          o.rc = Math.hypot(o.cx - w / 2, o.cy - h / 2);
          pmin = Math.min(pmin, o.p);
          pmax = Math.max(pmax, o.p);
          maxD = Math.max(maxD, o.rc);
          vien.push(o);
        }
      }
      // Trục lật chỉ dọc hoặc ngang (viên vuông co thành chữ nhật — đọc ra "lật gạch"; co theo đường chéo thì viên
      // thành hình thoi mảnh trông như giấy gấp). Sóng chéo: lật quanh trục dọc; sóng tròn: theo phương trội.
      var phiCheo = 0;
      for (i = 0; i < vien.length; i++) {
        var v = vien[i];
        var dTL = (v.p - pmin) / (pmax - pmin);
        // d: quãng đường sóng (0..1) theo từng kiểu sóng; phi: hướng sóng tại viên (trục lật vuông góc với nó)
        v.d = [v.rc / maxD, dTL, 1 - dTL];
        v.phi = [Math.abs(v.cx - w / 2) * h >= Math.abs(v.cy - h / 2) * w ? 0 : Math.PI / 2, phiCheo, phiCheo];
      }
      s.vien = vien;
      s.maxD = maxD;
      s.cheo = { dx: dx, dy: dy, pmin: pmin, pmax: pmax };

      /* ── Vết phai / bẩn dùng chung cho cả ba bộ (cùng một sàn) ── */
      var NW = Math.max(16, Math.round(W / 4));
      var NH = Math.max(16, Math.round(H / 4));
      var mon = E.makeCanvas(NW, NH);
      var gm = mon.getContext('2d');
      var img = gm.createImageData(NW, NH);
      var dd = img.data;
      var tan = 4 / T * 1.6; // một đơn vị nhiễu ≈ 0.6 viên
      for (var yy = 0; yy < NH; yy++) {
        for (var xx = 0; xx < NW; xx++) {
          var n = fbm(xx * tan, yy * tan, 5);
          var p = (yy * NW + xx) * 4;
          if (n > 0.56) {
            // men phai: hoa văn bạc đi về màu kem
            dd[p] = 240;
            dd[p + 1] = 233;
            dd[p + 2] = 216;
            dd[p + 3] = Math.min(1, (n - 0.56) / 0.16) * 0.42 * 255;
          } else if (n < 0.33) {
            // bẩn cũ ngả nâu
            dd[p] = 120;
            dd[p + 1] = 98;
            dd[p + 2] = 72;
            dd[p + 3] = Math.min(1, (0.33 - n) / 0.14) * 0.1 * 255;
          }
        }
      }
      gm.putImageData(img, 0, 0);

      var ro = [];
      var soRo = Math.round(2400 * (W * H) / (1280 * 720));
      for (i = 0; i < soRo; i++) {
        ro.push([rand() * W, rand() * H, rand() < 0.62, 0.6 + rand() * 1.1, rand()]);
      }

      /* ── Ba tấm sàn dựng sẵn ── */
      s.bo = BO.map(function (b, k) {
        var sp = {
          hoa: veSprite(tl, HOA[k], b),
          tron: veSprite(tl, gachTron, b),
          vien: veSprite(tl, gachVien, b),
          goc: veSprite(tl, gachGoc, b)
        };
        var cv = E.makeCanvas(W, H);
        var g = cv.getContext('2d');
        g.fillStyle = VUA;
        g.fillRect(0, 0, W, H);
        var q;
        for (q = 0; q < vien.length; q++) {
          var o2 = vien[q];
          // ⚠️ Kẹp đúng ô viên: xoay 90° mà ô không vuông tuyệt đối (lệch 1 px do làm tròn) thì hoa văn tràn ra mạch
          // vữa — mạch vữa của ba tấm khác nhau, lúc gộp mốc vào bộ nền sẽ nháy một loạt vạch 1 px (fx-giat bắt được).
          var nghieng = Math.abs(Math.sin(o2.xoay)) > 0.5;
          g.save();
          g.beginPath();
          g.rect(o2.x, o2.y, o2.w, o2.h);
          g.clip();
          g.translate(o2.cx, o2.cy);
          g.rotate(o2.xoay);
          if (nghieng) g.drawImage(sp[o2.kieu], -o2.h / 2, -o2.w / 2, o2.h, o2.w);
          else g.drawImage(sp[o2.kieu], -o2.w / 2, -o2.h / 2, o2.w, o2.h);
          g.restore();
          // mỗi viên một sắc men hơi khác (gạch thủ công)
          g.fillStyle = o2.sac < 0.5 ? 'rgba(255, 248, 230, 1)' : 'rgba(120, 96, 66, 1)';
          g.globalAlpha = 0.03 + Math.abs(o2.sac - 0.5) * 0.08;
          g.fillRect(o2.x, o2.y, o2.w, o2.h);
          g.globalAlpha = 1;
        }
        g.drawImage(mon, 0, 0, W, H);
        for (q = 0; q < ro.length; q++) {
          var R = ro[q];
          g.fillStyle = R[2] ? 'rgba(92, 74, 54, ' + (0.12 + R[4] * 0.2).toFixed(3) + ')' : 'rgba(255, 252, 244, ' + (0.25 + R[4] * 0.3).toFixed(3) + ')';
          g.fillRect(R[0], R[1], R[3], R[3]);
        }
        // gờ viên: sáng mép trên trái, sẫm mép dưới phải
        var gc = Math.max(1, Math.round(T * 0.012));
        for (q = 0; q < vien.length; q++) {
          var o3 = vien[q];
          g.fillStyle = 'rgba(255, 252, 240, .5)';
          g.fillRect(o3.x, o3.y, o3.w, gc);
          g.fillRect(o3.x, o3.y, gc, o3.h);
          g.fillStyle = 'rgba(86, 68, 48, .22)';
          g.fillRect(o3.x, o3.y + o3.h - gc, o3.w, gc);
          g.fillRect(o3.x + o3.w - gc, o3.y, gc, o3.h);
        }
        return cv;
      });

      /* ── Bóng đổ của viên đang nhấc (vuông nhoè, vẽ một lần) ── */
      var BS = Math.round(tl * 1.7);
      var bong = E.makeCanvas(BS, BS);
      var gb = bong.getContext('2d');
      gb.shadowColor = 'rgba(52, 38, 24, 1)';
      gb.shadowBlur = tl * 0.14;
      gb.shadowOffsetX = BS * 4;
      gb.fillStyle = '#000';
      gb.fillRect((BS - tl) / 2 - BS * 4, (BS - tl) / 2, tl, tl);
      s.bong = bong;
      s.bongTi = BS / tl;

      /* ── Vệt nắng loé chéo trên mặt viên vừa lật lên ── */
      var bl = E.makeCanvas(tl, tl);
      var gbl = bl.getContext('2d');
      var lg = gbl.createLinearGradient(0, 0, tl, tl);
      lg.addColorStop(0.2, 'rgba(255, 250, 236, 0)');
      lg.addColorStop(0.45, 'rgba(255, 250, 236, .9)');
      lg.addColorStop(0.55, 'rgba(255, 250, 236, .9)');
      lg.addColorStop(0.8, 'rgba(255, 250, 236, 0)');
      gbl.fillStyle = lg;
      gbl.fillRect(0, 0, tl, tl);
      s.bongLoe = bl;

      /* ── Nắng qua cửa sổ: hai mảng nắng xiên có song cửa (toạ độ theo tỉ lệ w, h) ── */
      var CUA = s.portrait
        ? [{ p: [-0.06, 0.79], a: [0.5, 0.035], b: [0.1, 0.3], cot: 3, hang: 2 },
          { p: [0.54, -0.13], a: [0.5, 0.035], b: [0.1, 0.34], cot: 3, hang: 2 }]
        : [{ p: [-0.05, 0.37], a: [0.2, 0.055], b: [0.06, 0.74], cot: 2, hang: 3 },
          { p: [0.81, -0.22], a: [0.2, 0.055], b: [0.06, 0.74], cot: 2, hang: 3 }];
      var SC = 5;
      var sw = Math.max(8, Math.round(W / SC));
      var sh = Math.max(8, Math.round(H / SC));
      var cuaSo = E.makeCanvas(sw, sh);
      var gc2 = cuaSo.getContext('2d');
      gc2.fillStyle = 'rgba(255, 210, 140, 1)';
      var SONG = 0.04; // nửa bề dày song cửa (theo tỉ lệ ô)
      CUA.forEach(function (cu) {
        function P(uu, vv) {
          return [(cu.p[0] + cu.a[0] * uu + cu.b[0] * vv) * sw, (cu.p[1] + cu.a[1] * uu + cu.b[1] * vv) * sh];
        }
        for (var ic = 0; ic < cu.cot; ic++) {
          for (var ih = 0; ih < cu.hang; ih++) {
            var u0 = ic / cu.cot + SONG / cu.cot * 2;
            var u1 = (ic + 1) / cu.cot - SONG / cu.cot * 2;
            var v0 = ih / cu.hang + SONG / cu.hang * 2;
            var v1 = (ih + 1) / cu.hang - SONG / cu.hang * 2;
            var A = P(u0, v0);
            var B = P(u1, v0);
            var C = P(u1, v1);
            var D = P(u0, v1);
            gc2.beginPath();
            gc2.moveTo(A[0], A[1]);
            gc2.lineTo(B[0], B[1]);
            gc2.lineTo(C[0], C[1]);
            gc2.lineTo(D[0], D[1]);
            gc2.closePath();
            gc2.fill();
          }
        }
      });
      s.cuaSo = cuaSo;
      s.nang = E.makeCanvas(sw, sh);

      /* Cành lá (vẽ đen, dùng để khoét bóng vào mảng nắng) */
      var LS = Math.max(12, Math.round(Math.min(sw, sh) * 0.62));
      function veCanh(seed) {
        var cv = E.makeCanvas(LS, LS);
        var g = cv.getContext('2d');
        g.fillStyle = '#000';
        g.strokeStyle = '#000';
        g.lineWidth = Math.max(1, LS * 0.014);
        g.beginPath();
        g.moveTo(LS * 0.05, LS * 0.55);
        g.quadraticCurveTo(LS * 0.45, LS * (0.38 + seed * 0.1), LS * 0.92, LS * 0.48);
        g.stroke();
        for (var k = 0; k < 18; k++) {
          var uu = 0.08 + k / 18 * 0.84;
          var bx = LS * (0.05 + uu * 0.87);
          var by = LS * (0.55 - Math.sin(uu * Math.PI) * (0.12 - seed * 0.05) + (uu * 0.07 - 0.07) * 0);
          var huong = (k % 2 ? 1 : -1) * (0.7 + rand() * 0.6) - 0.2;
          var dl = LS * (0.11 + rand() * 0.08) * (0.7 + 0.5 * Math.sin(uu * Math.PI));
          g.save();
          g.translate(bx, by);
          g.rotate(huong);
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(dl * 0.5, dl * 0.32, dl, 0);
          g.quadraticCurveTo(dl * 0.5, -dl * 0.32, 0, 0);
          g.fill();
          g.restore();
        }
        return cv;
      }
      s.canhLa = [veCanh(0), veCanh(0.6), veCanh(1)];
      var la = [];
      CUA.forEach(function (cu, ci) {
        var cho = [[0.95, 0.06], [0.1, 0.5], [0.8, 0.82]];
        cho.forEach(function (ch, k) {
          la.push({
            x: (cu.p[0] + cu.a[0] * ch[0] + cu.b[0] * ch[1]) * sw,
            y: (cu.p[1] + cu.a[1] * ch[0] + cu.b[1] * ch[1]) * sh,
            goc: rand() * TAU,
            sp: 0.45 + rand() * 0.35,
            pha: rand() * TAU,
            m: (ci + k) % 3,
            to: 0.8 + rand() * 0.45
          });
        });
      });
      s.la = la;

      /* Bụi nắng: lơ lửng trong hai mảng nắng, trôi theo quỹ đạo sin (không cộng dồn) */
      var bui = [];
      var soBui = Math.round(44 * day);
      for (i = 0; i < soBui; i++) {
        var cu2 = CUA[i % CUA.length];
        var uu2 = 0.08 + rand() * 0.84;
        var vv2 = 0.05 + rand() * 0.9;
        var bxp = (cu2.p[0] + cu2.a[0] * uu2 + cu2.b[0] * vv2) * w;
        var byp = (cu2.p[1] + cu2.a[1] * uu2 + cu2.b[1] * vv2) * h;
        if (bxp < 0 || bxp > w || byp < 0 || byp > h) continue;
        bui.push({ x: bxp, y: byp, ax: s.u * (1 + rand() * 2.5), ay: s.u * (1 + rand() * 2.5), s1: 0.12 + rand() * 0.25,
          s2: 0.1 + rand() * 0.22, s3: 0.5 + rand() * 1.2, pha: rand() * TAU, r: rand() });
      }
      s.bui = bui;
      s.buiSp = E.glow(Math.max(3, s.u * 0.55), [[0, 'rgba(255, 253, 244, 1)'], [0.3, 'rgba(255, 244, 214, .6)'], [1, 'rgba(255, 236, 196, 0)']]);

      /* ── Lớp phủ cuối: nệm kem sau chữ + bốn góc ngả nâu ấm (dựng một lần) ── */
      var phu = E.makeCanvas(W, H);
      var gp = phu.getContext('2d');
      var rx = w * (s.portrait ? 0.5 : 0.4);
      var ry = h * (s.portrait ? 0.27 : 0.37);
      gp.save();
      gp.translate(w / 2, h / 2);
      gp.scale(rx, ry);
      var nem = gp.createRadialGradient(0, 0, 0, 0, 0, 1);
      nem.addColorStop(0, 'rgba(246, 240, 228, .5)');
      nem.addColorStop(0.55, 'rgba(246, 240, 228, .26)');
      nem.addColorStop(1, 'rgba(246, 240, 228, 0)');
      gp.fillStyle = nem;
      gp.fillRect(-1, -1, 2, 2);
      gp.restore();
      var M = Math.max(w, h);
      var vig = gp.createRadialGradient(w / 2, h / 2, M * 0.36, w / 2, h / 2, M * 0.78);
      vig.addColorStop(0, 'rgba(70, 50, 32, 0)');
      vig.addColorStop(1, 'rgba(70, 50, 32, .3)');
      gp.fillStyle = vig;
      gp.fillRect(0, 0, W, H);
      s.phu = phu;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = (ev && ev.dropsGone) || 0;
      var str = Math.min(1, s.burst);

      /* ── Bộ nền = bộ sau mốc cuối cùng đã lật xong ở MỌI viên ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < HET) {
          dau = i;
          break;
        }
      }
      var nen = (goc + dau) % 3;
      ctx.drawImage(s.bo[nen], 0, 0);

      var dang = [];
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        dang.push({ q: q, m: KIEU_SONG[(goc + i + 1) % 4] });
      }

      /* ── Sóng gạch lật ── */
      if (dang.length) {
        var phang = [];
        var dong = [];
        for (i = 0; i < s.vien.length; i++) {
          var o = s.vien[i];
          var th = 0;
          var nhac = 0;
          var nay = 0;
          var hx = 0;
          var hy = 0;
          for (k = 0; k < dang.length; k++) {
            var D = dang[k];
            var f = (D.q - TRE - LAN * o.d[D.m] - LECH * o.j) / LAT;
            if (f <= 0) continue;
            th += eLat(f);
            if (f < 1) {
              var L = Math.sin(Math.PI * E.smooth(f / 0.85));
              var bu = Math.sin(Math.PI * E.clamp01((f - 0.72) / 0.28));
              nhac = Math.max(nhac, L);
              nay += 0.035 * bu * bu;
              var wt = L + 0.02;
              hx += Math.cos(2 * o.phi[D.m]) * wt;
              hy += Math.sin(2 * o.phi[D.m]) * wt;
            }
          }
          if (th <= 0) continue;
          var n = Math.round(th);
          var mat = (nen + n) % 3;
          if (nhac < 1e-4 && nay < 1e-4 && Math.abs(th - n) < 1e-4) {
            if (mat !== nen) phang.push(o, mat);
            continue;
          }
          dong.push({ o: o, th: th, nhac: nhac * str, nay: nay * str, phi: Math.atan2(hy, hx) / 2, mat: mat });
        }
        for (i = 0; i < phang.length; i += 2) {
          var op = phang[i];
          ctx.drawImage(s.bo[phang[i + 1]], op.x, op.y, op.w, op.h, op.x, op.y, op.w, op.h);
        }
        if (dong.length) {
          dong.sort(function (a, b) { return a.nhac - b.nhac; });
          var A;
          var o4;
          var cw;
          // lòng vữa sẫm lộ ra dưới viên đang nhấc
          ctx.fillStyle = LONG;
          for (i = 0; i < dong.length; i++) {
            A = dong[i];
            cw = Math.abs(Math.cos(Math.PI * A.th));
            ctx.globalAlpha = Math.min(0.9, (1 - cw) * 3 + A.nhac * 2.5);
            o4 = A.o;
            ctx.fillRect(o4.x, o4.y, o4.w, o4.h);
          }
          // bóng đổ (nắng từ trên trái → bóng lệch xuống dưới phải)
          for (i = 0; i < dong.length; i++) {
            A = dong[i];
            if (A.nhac < 0.01) continue;
            o4 = A.o;
            cw = Math.abs(Math.cos(Math.PI * A.th));
            var kb = 1 + NHAC * A.nhac;
            var lech = A.nhac * o4.w * 0.16;
            ctx.globalAlpha = 0.55 * A.nhac;
            ctx.save();
            ctx.translate(o4.cx + lech * 0.6, o4.cy + lech * 0.85);
            ctx.rotate(A.phi);
            ctx.scale(Math.max(0.12, cw) * kb, kb);
            ctx.rotate(-A.phi);
            var bw = o4.w * s.bongTi;
            var bh = o4.h * s.bongTi;
            ctx.drawImage(s.bong, -bw / 2, -bh / 2, bw, bh);
            ctx.restore();
          }
          // viên gạch: cạnh dày → mặt → sẫm/loé theo góc nghiêng
          for (i = 0; i < dong.length; i++) {
            A = dong[i];
            o4 = A.o;
            cw = Math.abs(Math.cos(Math.PI * A.th));
            var ph = A.th - Math.floor(A.th);
            var sn = Math.sin(Math.PI * ph);
            var kk = 1 + NHAC * A.nhac - A.nay;
            ctx.save();
            ctx.translate(o4.cx, o4.cy);
            ctx.rotate(A.phi);
            if (sn > 0.002) {
              ctx.save();
              ctx.translate(o4.w * 0.075 * sn, 0);
              ctx.scale(cw * kk, kk);
              ctx.rotate(-A.phi);
              ctx.globalAlpha = 1;
              ctx.fillStyle = VANH;
              ctx.fillRect(-o4.w / 2, -o4.h / 2, o4.w, o4.h);
              ctx.restore();
            }
            ctx.scale(cw * kk, kk);
            ctx.rotate(-A.phi);
            ctx.globalAlpha = 1;
            ctx.drawImage(s.bo[A.mat], o4.x, o4.y, o4.w, o4.h, -o4.w / 2, -o4.h / 2, o4.w, o4.h);
            // nửa đầu: mặt cũ úp dần đi → sẫm; nửa sau: mặt mới ngửa lên → bắt nắng loé
            var sam = ph < 0.5 ? 0.46 * sn : 0.16 * sn;
            if (sam > 0.004) {
              ctx.globalAlpha = sam;
              ctx.fillStyle = '#5e3a22';
              ctx.fillRect(-o4.w / 2, -o4.h / 2, o4.w, o4.h);
            }
            if (ph > 0.5 && sn > 0.004) {
              ctx.globalAlpha = 0.42 * sn * sn * str;
              ctx.drawImage(s.bongLoe, -o4.w / 2, -o4.h / 2, o4.w, o4.h);
            }
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }
      }

      /* ── Nắng qua cửa sổ + bóng lá đung đưa ── */
      // ⚠️ KHÔNG điều độ sáng cả mảng nắng theo t (mây trôi): đổi chậm thì cả mảng nhảy một bậc màu 8 bit trong CÙNG một
      // khung — lúc yên sai khác giữa hai khung rất nhỏ nên fx-giat STRICT đọc ra giật gấp 6 lần.
      var may = 1;
      var gn = s.nang.getContext('2d');
      gn.globalCompositeOperation = 'copy';
      gn.globalAlpha = 1;
      gn.drawImage(s.cuaSo, 0, 0);
      gn.globalCompositeOperation = 'destination-out';
      var sw = s.nang.width;
      for (i = 0; i < s.la.length; i++) {
        var la = s.la[i];
        var cl = s.canhLa[la.m];
        var lap = Math.sin(t * la.sp + la.pha);
        var lap2 = Math.sin(t * la.sp * 2.3 + la.pha * 1.7);
        gn.globalAlpha = 0.72;
        gn.save();
        gn.translate(la.x + lap * sw * 0.006, la.y + lap2 * sw * 0.004);
        gn.rotate(la.goc + lap * 0.07 + lap2 * 0.025);
        gn.scale(la.to, la.to);
        gn.drawImage(cl, -cl.width * 0.1, -cl.height * 0.55);
        gn.restore();
      }
      gn.globalCompositeOperation = 'source-over';
      gn.globalAlpha = 1;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.72 * may;
      ctx.drawImage(s.nang, 0, 0, w, h);

      // bụi nắng lơ lửng
      var sp = s.buiSp;
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var nh = 0.5 + 0.5 * Math.sin(t * b.s3 + b.pha);
        ctx.globalAlpha = (0.2 + 0.7 * nh * nh) * may;
        var rr = sp.width / 2 * (0.5 + b.r * 0.8);
        ctx.drawImage(sp, b.x + b.ax * Math.sin(t * b.s1 + b.pha) - rr, b.y + b.ay * Math.sin(t * b.s2 + b.pha * 1.3) - rr, rr * 2, rr * 2);
      }

      /* ── Dải sáng ấm lướt theo đầu sóng ── */
      for (k = 0; k < dang.length; k++) {
        var Dg = dang[k];
        var env = E.smooth(Dg.q / 0.16) * E.smooth((HET - Dg.q) / 0.3);
        var al = 0.3 * env * str;
        if (al < 0.01) continue;
        var dsong = (Dg.q - TRE - 0.5 * LAT - 0.5 * LECH) / LAN;
        var gr;
        if (Dg.m === 0) {
          var R = Math.max(0, dsong) * s.maxD;
          var band = s.maxD * 0.16;
          gr = ctx.createRadialGradient(w / 2, h / 2, Math.max(0, R - band), w / 2, h / 2, R + band * 0.7);
        } else {
          var C = s.cheo;
          var Pp = Dg.m === 1 ? C.pmin + dsong * (C.pmax - C.pmin) : C.pmax - dsong * (C.pmax - C.pmin);
          var bd = (C.pmax - C.pmin) * 0.15 * (Dg.m === 1 ? 1 : -1);
          gr = ctx.createLinearGradient(C.dx * (Pp - bd), C.dy * (Pp - bd), C.dx * (Pp + bd * 0.7), C.dy * (Pp + bd * 0.7));
        }
        gr.addColorStop(0, 'rgba(255, 232, 186, 0)');
        gr.addColorStop(0.6, 'rgba(255, 236, 196, ' + al.toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(255, 244, 214, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();

      /* ── Nệm kem sau chữ + bốn góc ấm ── */
      ctx.drawImage(s.phu, 0, 0);
    }
  });
})();
