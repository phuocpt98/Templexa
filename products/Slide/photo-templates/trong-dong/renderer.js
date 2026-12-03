/*
 * Mẫu slide ảnh cưới "Trống đồng" (trong-dong) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (mặt trống đồng Đông Sơn: sao 14 cánh, vành hoa văn khắc nổi, vành chim hạc bay, bụi vàng) + chuyển cảnh ("tiếng
 * trống": sao tâm loé, sóng vàng lan, mặt trống nảy) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy HOA VĂN ĐÔNG SƠN làm ý chính; đồng thau vàng, đồng sẫm, gỉ xanh; mọi hoa văn KHẮC NỔI (bóng tối lệch
 * xuống phải + ánh sáng lệch lên trái + nét vàng):
 *   mat-trong   1 ảnh  ảnh tròn ở tâm mặt trống, sao 14 cánh toả quanh, vành vòng tròn tiếp tuyến + răng cưa xoay chậm,
 *                      sóng vàng "tiếng trống" lan ra theo nhịp; tên đôi trên tấm đồng dưới
 *   hac-bay     1 ảnh  ảnh bầu dục viền đồng, đôi chim hạc Đông Sơn (mỏ dài, mào, cánh xoè) bay vòng ôm hai bên, vỗ cánh
 *   doi-trong   2 ảnh  đôi mặt trống nhỏ, mỗi mặt một ảnh tròn + sao + vành hoa văn, xoay ngược chiều nhau
 *   than-trong  3 ảnh  dáng tang trống nhìn ngang (vai phình, lưng thẳng, chân loe, quai), ảnh là ba ô trang trí trên thân
 *   bon-phuong  4 ảnh  bốn ảnh tròn ở bốn phương quanh một mặt trống nhỏ có sao tâm, vành hoa văn quay chậm
 *   nha-san     5 ảnh  năm nếp nhà sàn mái cong hình thuyền (hoạ tiết trên trống), ảnh là vách nhà, chim đậu nóc
 *   bang-dong   6 ảnh  sáu tấm đồng chữ nhật viền răng cưa + vòng tròn, giữa hai hàng là dải chim hạc bay nối đuôi
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Vành hoa văn, thân trống, viền tấm đồng vẽ sẵn một lần thành ảnh (bộ đệm theo cỡ); mỗi khung chỉ drawImage (+ xoay).
 * ⚠️ Chim hạc vỗ cánh = đổi góc cánh theo sin(lt) — vẽ path trực tiếp (ít nét), không đè lên vùng mặt người.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '240, 199, 122';
  var DONG_DO = '214, 140, 60';
  var KEM = '255, 236, 200';
  var TOI = 'rgba(28, 15, 5, 0.75)';
  var SANG = 'rgba(255, 228, 168, 0.4)';
  var NET = 'rgba(222, 172, 98, 0.95)';

  /* ───────────── khắc nổi ───────────── */

  /** Khắc nổi: dựng path bằng `ve(g)` ba lần — bóng tối lệch xuống phải, ánh sáng lệch lên trái, rồi nét/tô vàng. */
  function khac(g, k, ve, to, lw) {
    var lop = [[TOI, k * 0.9], [SANG, -k * 0.7], [NET, 0]];
    for (var i = 0; i < 3; i++) {
      g.save();
      g.translate(lop[i][1], lop[i][1]);
      g.beginPath();
      ve(g);
      if (to) {
        g.fillStyle = lop[i][0];
        g.fill();
      } else {
        g.strokeStyle = lop[i][0];
        g.lineWidth = lw;
        g.stroke();
      }
      g.restore();
    }
  }

  /** Mặt đồng: gradient chéo đồng sẫm → đồng vàng → đồng sẫm, vài vệt gỉ xanh mờ (hash cố định). */
  function matDong(g, x0, y0, x1, y1, seed) {
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, '#4a2e12');
    gr.addColorStop(0.35, '#a8743a');
    gr.addColorStop(0.55, '#c8924a');
    gr.addColorStop(1, '#3e2610');
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    for (var i = 0; i < 7; i++) {
      var x = x0 + (x1 - x0) * K.hash(seed + i * 3.1);
      var y = y0 + (y1 - y0) * K.hash(seed + i * 7.3);
      var r = Math.max(x1 - x0, y1 - y0) * (0.06 + 0.1 * K.hash(seed + i));
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(80, 130, 110, .28)');
      rg.addColorStop(1, 'rgba(80, 130, 110, 0)');
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
  }

  /* ───────────── vành hoa văn (vẽ sẵn) ───────────── */

  /** Chuỗi vòng tròn tiếp tuyến có chấm giữa trên vành r1..r2 (hoa văn đặc trưng Đông Sơn). */
  function vongTiepTuyen(g, k, r1, r2, lw) {
    var rm = (r1 + r2) / 2;
    var br = (r2 - r1) * 0.32;
    var n = Math.max(12, Math.round(TAU * rm / ((r2 - r1) * 1.3)));
    khac(g, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = i / n * TAU;
        var a2 = (i + 1) / n * TAU;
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

  /** Răng cưa (tam giác chĩa ra ngoài) trên vành r1..r2. */
  function rangCua(g, k, r1, r2, lw) {
    var n = Math.max(16, Math.round(TAU * r1 / ((r2 - r1) * 1.1)));
    khac(g, k, function (x) {
      for (var i = 0; i <= n * 2; i++) {
        var a = i / (n * 2) * TAU;
        var r = i % 2 ? r2 : r1;
        if (i) x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
    }, false, lw);
  }

  function vongTron(g, k, radii, lw) {
    khac(g, k, function (x) {
      radii.forEach(function (r) {
        x.moveTo(r, 0);
        x.arc(0, 0, r, 0, TAU);
      });
    }, false, lw);
  }

  function chamTron(g, k, rm, rad) {
    var n = Math.max(12, Math.round(TAU * rm / (rad * 4.2)));
    khac(g, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = i / n * TAU;
        x.moveTo(Math.cos(a) * rm + rad, Math.sin(a) * rm);
        x.arc(Math.cos(a) * rm, Math.sin(a) * rm, rad, 0, TAU);
      }
    }, true);
  }

  /**
   * Vành mặt trống từ r0 tới r1 (lòng trong suốt): mặt đồng + ba dải hoa văn khắc nổi — chấm tròn trong, vòng tròn tiếp
   * tuyến giữa, răng cưa ngoài — ngăn bằng các chỉ tròn kép. Bộ đệm theo cỡ.
   */
  function vanhTrong(R, r0, r1) {
    var u = R.u;
    var khoa = Math.round(r0) + '|' + Math.round(r1);
    var bo = R.vanhCache || (R.vanhCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 16) bo = R.vanhCache = {};
    var D = Math.ceil(r1 * 2 + u * 2);
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    g.translate(D / 2, D / 2);
    g.beginPath();
    g.arc(0, 0, r1, 0, TAU);
    g.arc(0, 0, r0, 0, TAU, true);
    matDong(g, -r1, -r1, r1, r1, r0);
    var d = r1 - r0;
    var k = Math.max(1, u * 0.09);
    var lw = Math.max(1, u * 0.1);
    var m1 = r0 + d * 0.2;
    var m2 = r0 + d * 0.68;
    vongTron(g, k, [r0 + d * 0.03, m1 - d * 0.02, m1 + d * 0.02, m2 - d * 0.02, m2 + d * 0.02, r1 - d * 0.04], lw);
    chamTron(g, k, (r0 + m1) / 2, d * 0.035);
    vongTiepTuyen(g, k, m1 + d * 0.04, m2 - d * 0.04, lw);
    rangCua(g, k, m2 + d * 0.05, r1 - d * 0.08, lw);
    bo[khoa] = c;
    return c;
  }

  /** Sao nhiều cánh khắc nổi quanh tâm: `n` tia từ r0 tới r1 (vẽ sẵn, lòng trong suốt). */
  function saoTrong(R, r0, r1, n) {
    var u = R.u;
    var khoa = Math.round(r0) + '|' + Math.round(r1) + '|' + n;
    var bo = R.saoCache || (R.saoCache = {});
    if (bo[khoa]) return bo[khoa];
    var D = Math.ceil(r1 * 2 + u * 2);
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    g.translate(D / 2, D / 2);
    // nền đồng sẫm giữa các tia
    g.beginPath();
    g.arc(0, 0, r1, 0, TAU);
    g.arc(0, 0, r0, 0, TAU, true);
    matDong(g, -r1, -r1, r1, r1, n);
    g.fillStyle = 'rgba(30, 16, 5, .35)';
    g.fill();
    var k = Math.max(1, u * 0.1);
    var nua = PI / n * 0.62;
    khac(g, k, function (x) {
      for (var i = 0; i < n; i++) {
        var a = i / n * TAU - PI / 2;
        x.moveTo(Math.cos(a - nua) * r0, Math.sin(a - nua) * r0);
        x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        x.lineTo(Math.cos(a + nua) * r0, Math.sin(a + nua) * r0);
        x.closePath();
      }
    }, true);
    // tô vàng sáng lòng tia
    g.beginPath();
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU - PI / 2;
      g.moveTo(Math.cos(a - nua * 0.55) * (r0 + u * 0.2), Math.sin(a - nua * 0.55) * (r0 + u * 0.2));
      g.lineTo(Math.cos(a) * (r1 - u * 0.5), Math.sin(a) * (r1 - u * 0.5));
      g.lineTo(Math.cos(a + nua * 0.55) * (r0 + u * 0.2), Math.sin(a + nua * 0.55) * (r0 + u * 0.2));
      g.closePath();
    }
    g.fillStyle = 'rgba(255, 220, 150, .55)';
    g.fill();
    // hoạ tiết lông công (chữ V) giữa các tia
    khac(g, k, function (x) {
      for (var j = 0; j < n; j++) {
        var b = (j + 0.5) / n * TAU - PI / 2;
        var rr = r0 + (r1 - r0) * 0.45;
        var w = (r1 - r0) * 0.16;
        var cx = Math.cos(b) * rr;
        var cy = Math.sin(b) * rr;
        x.moveTo(cx - Math.cos(b) * w + Math.cos(b + PI / 2) * w * 0.7, cy - Math.sin(b) * w + Math.sin(b + PI / 2) * w * 0.7);
        x.lineTo(cx + Math.cos(b) * w, cy + Math.sin(b) * w);
        x.lineTo(cx - Math.cos(b) * w - Math.cos(b + PI / 2) * w * 0.7, cy - Math.sin(b) * w - Math.sin(b + PI / 2) * w * 0.7);
      }
    }, false, Math.max(1, u * 0.1));
    vongTron(g, k, [r0, r1], Math.max(1.5, u * 0.18));
    bo[khoa] = c;
    return c;
  }

  /** Vẽ một ảnh vẽ sẵn ở tâm (cx, cy), xoay `quay`, phóng `k`. */
  function datGiua(ctx, img, cx, cy, quay, k, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    if (quay) ctx.rotate(quay);
    if (k !== 1) ctx.scale(k, k);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  /** Sóng vàng "tiếng trống": vòng sáng lan từ r0 ra r1, mỗi `nhip` giây một lần. */
  function songTrong(ctx, R, cx, cy, r0, r1, lt, nhip, alpha) {
    var q = ((lt - 0.6) % nhip) / nhip;
    if (lt < 0.6 || alpha <= 0.01) return;
    var k = K.easeOut(q / 0.6);
    if (q > 0.6) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + VANG + ', ' + (0.55 * alpha * (1 - k)).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, R.u * (0.9 - 0.6 * k));
    ctx.beginPath();
    ctx.arc(cx, cy, r0 + (r1 - r0) * k, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  /* ───────────── chim hạc Đông Sơn ───────────── */

  /**
   * Chim hạc bay nhìn ngang, đầu hướng sang phải (huong = 1) hoặc trái (−1), cỡ `s` (≈ nửa thân dài): mỏ rất dài, mào hai
   * sợi, cổ cong, đuôi xoè, chân duỗi ra sau, hai cánh (cánh xa sẫm hơn) vỗ theo `vo` (−1..1). Tô vàng đồng khắc nổi.
   */
  function hac(ctx, R, x, y, s, huong, vo, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(huong, 1);
    var k = Math.max(1, u * 0.08);
    function canh(g, xa) {
      // cánh: gốc trên lưng, đầu cánh lên (vo > 0) hoặc xuống, mép sau răng lông
      var ty = -s * 1.05 * vo;
      var tx = -s * 0.5 + xa;
      g.moveTo(s * 0.18 + xa, -s * 0.06);
      g.quadraticCurveTo(s * 0.1 + xa, ty * 0.6 - s * 0.05, tx, ty);
      for (var i = 1; i <= 4; i++) {
        var f = i / 4;
        g.lineTo(tx + (s * 0.68) * f - s * 0.05, ty * (1 - f) - s * 0.02 + (i % 2 ? s * 0.06 * Math.sign(vo || 1) : 0));
      }
      g.closePath();
    }
    // cánh xa (sẫm)
    ctx.beginPath();
    canh(ctx, s * 0.12);
    ctx.fillStyle = 'rgba(150, 100, 45, .85)';
    ctx.fill();
    khac(ctx, k, function (g) {
      // thân
      g.moveTo(s * 0.45, -s * 0.02);
      g.quadraticCurveTo(s * 0.1, -s * 0.16, -s * 0.45, -s * 0.03);
      g.lineTo(-s * 0.85, -s * 0.12);
      g.lineTo(-s * 0.72, s * 0.0);
      g.lineTo(-s * 0.88, s * 0.1);
      g.lineTo(-s * 0.45, s * 0.06);
      g.quadraticCurveTo(s * 0.05, s * 0.14, s * 0.45, s * 0.04);
      // cổ + đầu
      g.quadraticCurveTo(s * 0.7, s * 0.02, s * 0.8, -s * 0.14);
      g.arc(s * 0.86, -s * 0.16, s * 0.07, PI * 0.8, PI * 2.1);
      g.lineTo(s * 1.55, -s * 0.12);                                   // mỏ dài
      g.lineTo(s * 0.9, -s * 0.1);
      g.quadraticCurveTo(s * 0.72, -s * 0.06, s * 0.45, -s * 0.02);
      g.closePath();
    }, true);
    khac(ctx, k, function (g) { canh(g, 0); }, true);
    // mào + chân + mắt (nét)
    ctx.lineCap = 'round';
    khac(ctx, k, function (g) {
      g.moveTo(s * 0.84, -s * 0.22); g.quadraticCurveTo(s * 0.7, -s * 0.38, s * 0.55, -s * 0.36);
      g.moveTo(s * 0.88, -s * 0.22); g.quadraticCurveTo(s * 0.8, -s * 0.42, s * 0.66, -s * 0.46);
      g.moveTo(-s * 0.3, s * 0.08); g.lineTo(-s * 1.0, s * 0.24);
      g.moveTo(-s * 0.2, s * 0.08); g.lineTo(-s * 0.95, s * 0.3);
    }, false, Math.max(1, u * 0.14));
    ctx.fillStyle = 'rgba(40, 20, 6, .9)';
    ctx.beginPath();
    ctx.arc(s * 0.88, -s * 0.17, Math.max(1, s * 0.022), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* ───────────── khung chữ nhật đồng (vẽ sẵn) ───────────── */

  /**
   * Viền tấm đồng rộng `b` ôm NGOÀI ô ảnh w × h: mặt đồng, dải răng cưa chĩa vào trong, chuỗi vòng tròn có chấm, chỉ kép
   * hai mép; bốn góc là sao nhỏ 8 cánh. Lòng trong suốt. Bộ đệm theo cỡ.
   */
  function vienTam(R, w, h, b) {
    var u = R.u;
    var khoa = [Math.round(w), Math.round(h), Math.round(b)].join('|');
    var bo = R.tamCache || (R.tamCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 16) bo = R.tamCache = {};
    var CW = Math.ceil(w + b * 2);
    var CH = Math.ceil(h + b * 2);
    var c = K.makeCanvas(CW, CH);
    var g = c.getContext('2d');
    g.beginPath();
    g.rect(0, 0, CW, CH);
    g.rect(b, b, w, h);
    matDong(g, 0, 0, CW, CH, w);
    g.save();
    g.beginPath();
    g.rect(0, 0, CW, CH);
    g.rect(b, b, w, h);
    g.clip('evenodd');
    var k = Math.max(1, u * 0.08);
    var lw = Math.max(1, u * 0.1);
    khac(g, k, function (x) {
      x.rect(b * 0.12, b * 0.12, CW - b * 0.24, CH - b * 0.24);
      x.rect(b * 0.22, b * 0.22, CW - b * 0.44, CH - b * 0.44);
      x.rect(b * 0.9, b * 0.9, CW - b * 1.8, CH - b * 1.8);
    }, false, lw);
    // răng cưa dọc mép trong
    var t = b * 0.26;
    khac(g, k, function (x) {
      function day(x0, y0, x1, y1, nx, ny) {
        var L = Math.hypot(x1 - x0, y1 - y0);
        var n = Math.max(3, Math.round(L / (t * 1.2)));
        for (var i = 0; i <= n * 2; i++) {
          var f = i / (n * 2);
          var px = x0 + (x1 - x0) * f + (i % 2 ? nx * t : 0);
          var py = y0 + (y1 - y0) * f + (i % 2 ? ny * t : 0);
          if (i) x.lineTo(px, py);
          else x.moveTo(px, py);
        }
      }
      day(b * 0.9, b * 0.9, CW - b * 0.9, b * 0.9, 0, -1);
      day(b * 0.9, CH - b * 0.9, CW - b * 0.9, CH - b * 0.9, 0, 1);
      day(b * 0.9, b * 0.9, b * 0.9, CH - b * 0.9, -1, 0);
      day(CW - b * 0.9, b * 0.9, CW - b * 0.9, CH - b * 0.9, 1, 0);
    }, false, lw);
    // chuỗi vòng tròn có chấm giữa dải
    var rr = b * 0.15;
    khac(g, k, function (x) {
      function day(x0, y0, x1, y1) {
        var L = Math.hypot(x1 - x0, y1 - y0);
        var n = Math.max(2, Math.round(L / (rr * 3.2)));
        for (var i = 0; i <= n; i++) {
          var px = x0 + (x1 - x0) * i / n;
          var py = y0 + (y1 - y0) * i / n;
          x.moveTo(px + rr, py);
          x.arc(px, py, rr, 0, TAU);
          x.moveTo(px + rr * 0.35, py);
          x.arc(px, py, rr * 0.35, 0, TAU);
        }
      }
      var m = b * 0.45;
      day(b * 1.3, m, CW - b * 1.3, m);
      day(b * 1.3, CH - m, CW - b * 1.3, CH - m);
      day(m, b * 1.3, m, CH - b * 1.3);
      day(CW - m, b * 1.3, CW - m, CH - b * 1.3);
    }, false, Math.max(1, u * 0.08));
    // sao nhỏ bốn góc
    [[b * 0.45, b * 0.45], [CW - b * 0.45, b * 0.45], [b * 0.45, CH - b * 0.45], [CW - b * 0.45, CH - b * 0.45]].forEach(function (p) {
      khac(g, k, function (x) {
        for (var i = 0; i < 8; i++) {
          var a = i / 8 * TAU;
          x.moveTo(p[0] + Math.cos(a - 0.25) * b * 0.08, p[1] + Math.sin(a - 0.25) * b * 0.08);
          x.lineTo(p[0] + Math.cos(a) * b * 0.32, p[1] + Math.sin(a) * b * 0.32);
          x.lineTo(p[0] + Math.cos(a + 0.25) * b * 0.08, p[1] + Math.sin(a + 0.25) * b * 0.08);
        }
      }, true);
    });
    g.restore();
    // khoét lòng (mặt đồng tô theo luật nonzero nên phủ cả lòng)
    g.globalCompositeOperation = 'destination-out';
    g.fillRect(b, b, w, h);
    bo[khoa] = c;
    return c;
  }

  /** Ảnh chữ nhật trong tấm đồng: bóng → ảnh → viền đồng vẽ sẵn → chỉ sáng mảnh. Vào: nhô lên + rõ dần. */
  function tamDong(ctx, R, slot, x, y, w, h, b, lt, dur, tre) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var e = K.easeOut((lt - 0.2 - tre) / 1.1);
    y += (1 - e) * R.u * 2;
    S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.1, a * 0.6);
    S.anh(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a);
    var v = vienTam(R, w, h, b);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(v, x - b, y - b);
    ctx.restore();
    S.vien(ctx, R, function (g) { g.rect(x, y, w, h); }, a * 0.7, 0.35);
  }

  /**
   * Một mặt trống có ảnh: ảnh tròn bán kính r ở tâm → sao `n` cánh r..r·k1 → vành hoa văn r·k1..r·k2 (xoay chậm `quay`)
   * → viền sáng mảnh quanh ảnh → sóng tiếng trống. Vào: mặt trống nảy (phóng 0,94 → 1).
   */
  function matTrong(ctx, R, slot, cx, cy, r, lt, dur, tre, quay, n) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var e = K.easeOut((lt - 0.2 - tre) / 1.1);
    var k = 0.94 + 0.06 * e;
    var k1 = 1.32;
    var k2 = 1.62;
    S.quang(ctx, R, cx, cy, r * k2 * 2.1, a * 0.7);
    var sao = saoTrong(R, r * 0.98, r * k1, n || 14);
    var vanh = vanhTrong(R, r * k1 - R.u * 0.1, r * k2);
    datGiua(ctx, vanh, cx, cy, quay, k, a);
    datGiua(ctx, sao, cx, cy, -quay * 0.5, k, a);
    S.anh(ctx, R, slot, S.tron(cx, cy, r * k), cx - r * k, cy - r * k, r * 2 * k, r * 2 * k, lt, dur, a);
    S.vien(ctx, R, S.tron(cx, cy, r * k), a, 0.5);
    songTrong(ctx, R, cx, cy, r * k2, r * k2 * 1.16, lt - tre, 3.2, a);
  }

  /** Tên đôi trên một tấm đồng sẫm viền răng cưa (nền mặt trống dày hoa văn, chữ vàng cần nệm tối). */
  function tenDong(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 8;
    var h = cap.height + u * 2.2;
    ctx.save();
    ctx.globalAlpha = en;
    ctx.beginPath();
    ctx.rect(x - w / 2, y - h / 2, w, h);
    var gr = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    gr.addColorStop(0, 'rgba(46, 28, 10, .95)');
    gr.addColorStop(1, 'rgba(22, 12, 4, .95)');
    ctx.fillStyle = gr;
    ctx.fill();
    khac(ctx, Math.max(1, u * 0.08), function (g) {
      g.rect(x - w / 2 + u * 0.4, y - h / 2 + u * 0.4, w - u * 0.8, h - u * 0.8);
      // răng cưa hai mép trên dưới
      var n = Math.round(w / (u * 1.4));
      [y - h / 2 + u * 0.4, y + h / 2 - u * 0.4].forEach(function (yy, j) {
        for (var i = 0; i <= n * 2; i++) {
          var px = x - w / 2 + u * 0.4 + (w - u * 0.8) * i / (n * 2);
          var py = yy + (i % 2 ? (j ? -1 : 1) * u * 0.55 : 0);
          if (i) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
      });
    }, false, Math.max(1, u * 0.09));
    ctx.restore();
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /* ───────────── thân trống + nhà sàn ───────────── */

  /** Nửa bề ngang tang trống (phần bề ngang lớn nhất) theo độ cao t (0 = mặt, 1 = chân): vai phình, lưng thắt, chân loe. */
  function nuaThan(t) {
    var M = [[0, 0.9], [0.06, 0.95], [0.2, 1], [0.34, 0.9], [0.46, 0.83], [0.82, 0.84], [0.94, 0.9], [1, 0.92]];
    for (var i = 1; i < M.length; i++) {
      if (t <= M[i][0]) {
        var f = (t - M[i - 1][0]) / (M[i][0] - M[i - 1][0]);
        return M[i - 1][1] + (M[i][1] - M[i - 1][1]) * K.smooth(f);
      }
    }
    return M[M.length - 1][1];
  }

  /** Thân trống nhìn ngang (vẽ sẵn) cỡ w × h: mặt trống elip trên, vai, lưng, chân, hai quai, các dải hoa văn ngang. */
  function thanTrong(R, w, h) {
    var u = R.u;
    var khoa = Math.round(w) + '|' + Math.round(h);
    var bo = R.thanCache || (R.thanCache = {});
    if (bo[khoa]) return bo[khoa];
    var pad = Math.ceil(u * 4);
    var c = K.makeCanvas(Math.ceil(w + pad * 2), Math.ceil(h + pad * 2));
    var g = c.getContext('2d');
    g.translate(pad + w / 2, pad);
    var ry = h * 0.05;
    function vien(gg) {
      var n = 40;
      var i;
      gg.moveTo(-w / 2 * nuaThan(0), ry);
      for (i = 0; i <= n; i++) gg.lineTo(w / 2 * nuaThan(i / n), ry + (h - ry * 2) * i / n);
      gg.ellipse(0, h - ry, w / 2 * nuaThan(1), ry, 0, 0, PI);
      for (i = n; i >= 0; i--) gg.lineTo(-w / 2 * nuaThan(i / n), ry + (h - ry * 2) * i / n);
      gg.closePath();
    }
    // hai quai (vòng dẹt) hai bên vai
    var k = Math.max(1, u * 0.1);
    [-1, 1].forEach(function (sx) {
      khac(g, k, function (x) {
        x.ellipse(sx * w / 2 * 0.98, ry + h * 0.24, w * 0.045, h * 0.07, 0, 0, TAU);
      }, false, Math.max(2, u * 0.5));
    });
    // thân: đồng đổ bóng hình trụ (sáng giữa trái, tối hai mép)
    g.beginPath();
    vien(g);
    var gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    gr.addColorStop(0, '#2e1c0a');
    gr.addColorStop(0.25, '#9a6a34');
    gr.addColorStop(0.42, '#d4a058');
    gr.addColorStop(0.7, '#7a5226');
    gr.addColorStop(1, '#24160a');
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    for (var i = 0; i < 9; i++) {
      var x = (K.hash(i * 3.3) - 0.5) * w;
      var y = K.hash(i * 5.9) * h;
      var r = w * (0.05 + 0.08 * K.hash(i * 1.7));
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(80, 130, 110, .3)');
      rg.addColorStop(1, 'rgba(80, 130, 110, 0)');
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // dải hoa văn ngang: vai (vòng tròn tiếp tuyến dẹt), giữa (răng cưa), chân (chấm)
    var lw = Math.max(1, u * 0.1);
    [0.1, 0.16, 0.28, 0.9, 0.95].forEach(function (t) {
      khac(g, k, function (xx) {
        var yy = ry + (h - ry * 2) * t;
        xx.moveTo(-w / 2, yy);
        xx.lineTo(w / 2, yy);
      }, false, lw);
    });
    khac(g, k, function (xx) {
      var y0 = ry + (h - ry * 2) * 0.13;
      var n = Math.round(w / (h * 0.045));
      for (var j = 0; j < n; j++) {
        var px = -w / 2 + (j + 0.5) * w / n;
        xx.moveTo(px + h * 0.016, y0);
        xx.arc(px, y0, h * 0.016, 0, TAU);
      }
    }, false, lw);
    khac(g, k, function (xx) {
      var y0 = ry + (h - ry * 2) * 0.16;
      var y1 = ry + (h - ry * 2) * 0.28;
      var n = Math.round(w / (h * 0.06));
      for (var j = 0; j <= n * 2; j++) {
        var px = -w / 2 + j * w / (n * 2);
        if (j) xx.lineTo(px, j % 2 ? y1 : y0);
        else xx.moveTo(px, y0);
      }
    }, false, lw);
    g.restore();
    // mặt trống: elip trên cùng, chỉ tròn + sao nhỏ ở tâm
    g.beginPath();
    g.ellipse(0, ry, w / 2 * nuaThan(0), ry, 0, 0, TAU);
    var gm = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    gm.addColorStop(0, '#6a4520');
    gm.addColorStop(0.45, '#e6b56a');
    gm.addColorStop(1, '#5a3a18');
    g.fillStyle = gm;
    g.fill();
    khac(g, k, function (xx) {
      [0.95, 0.7, 0.45].forEach(function (f) {
        xx.moveTo(w / 2 * nuaThan(0) * f, ry);
        xx.ellipse(0, ry, w / 2 * nuaThan(0) * f, ry * f, 0, 0, TAU);
      });
    }, false, lw);
    g.strokeStyle = 'rgba(20, 10, 3, .6)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.beginPath();
    vien(g);
    g.stroke();
    bo[khoa] = { c: c, pad: pad };
    return bo[khoa];
  }

  /**
   * Nhà sàn mái thuyền (hoạ tiết trên tang trống Đông Sơn): ảnh là vách nhà (x, y, w, h); mái cong võng ở giữa, hai đầu
   * hất cao như mũi thuyền, có chim đậu nóc; sàn + cột sàn bên dưới. Vào: nhà nhô lên.
   */
  function nhaSan(ctx, R, slot, x, y, w, h, lt, dur, tre, seed) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var e = K.easeOut((lt - 0.2 - tre) / 1.1);
    y += (1 - e) * u * 3;
    var mH = h * 0.32;                                                   // cao mái
    var san = h * 0.28;                                                  // cao cột sàn
    var cx = x + w / 2;
    var k = Math.max(1, u * 0.09);
    S.quang(ctx, R, cx, y + h / 2, Math.max(w, h) * 1.2, a * 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    // cột sàn + dầm
    khac(ctx, k, function (g) {
      for (var i = 0; i < 4; i++) {
        var px = x + w * (0.08 + i * 0.28);
        g.moveTo(px, y + h);
        g.lineTo(px - w * 0.02, y + h + san);
      }
      g.moveTo(x - w * 0.06, y + h + u * 0.5);
      g.lineTo(x + w * 1.06, y + h + u * 0.5);
      // bậc thang lên nhà
      g.moveTo(x + w * 0.8, y + h + u * 0.5);
      g.lineTo(x + w * 1.08, y + h + san);
      g.moveTo(x + w * 0.9, y + h + u * 0.5);
      g.lineTo(x + w * 1.18, y + h + san);
    }, false, Math.max(1.5, u * 0.3));
    ctx.restore();
    S.anh(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a);
    S.vien(ctx, R, function (g) { g.rect(x, y, w, h); }, a * 0.7, 0.35);
    // mái thuyền: đáy mái võng nhẹ, nóc võng sâu, hai đầu hất cao
    var tran = w * 0.2;
    var x0 = x - tran;
    var x1 = x + w + tran;
    ctx.save();
    ctx.globalAlpha = a;
    function mai(g) {
      // mép dưới (diềm mái) võng từ mũi trái xuống góc vách, thẳng qua đỉnh vách, rồi võng lên mũi phải
      g.moveTo(x0, y - mH * 1.25);
      g.quadraticCurveTo(x0 + tran * 0.4, y - mH * 0.05, x - w * 0.04, y + u * 0.3);
      g.lineTo(x + w * 1.04, y + u * 0.3);
      g.quadraticCurveTo(x1 - tran * 0.4, y - mH * 0.05, x1, y - mH * 1.25);
      // nóc võng sâu ở giữa (yên ngựa), hai đầu cong vút lên thành mũi thuyền
      g.quadraticCurveTo(x1 - tran * 0.9, y - mH * 0.75, cx, y - mH * 0.5);
      g.quadraticCurveTo(x0 + tran * 0.9, y - mH * 0.75, x0, y - mH * 1.25);
      g.closePath();
    }
    ctx.beginPath();
    mai(ctx);
    matDong(ctx, x0, y - mH, x1, y, seed);
    khac(ctx, k, function (g) {
      mai(g);
      // lớp lá lợp: vạch xiên
      for (var i = 1; i < 9; i++) {
        var px = x + w * (i / 9);
        g.moveTo(px, y);
        g.lineTo(px - w * 0.05, y - mH * 0.5);
      }
    }, false, Math.max(1, u * 0.1));
    ctx.restore();
    // chim đậu nóc (nhỏ, cánh khép)
    hac(ctx, R, cx + w * 0.05, y - mH * 0.6, w * 0.12, seed % 2 ? 1 : -1, 0.12 + 0.06 * Math.sin(lt * 2 + seed), a);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* MẶT TRỐNG: ảnh tròn ở tâm, sao 14 cánh toả quanh, vành hoa văn xoay chậm, sóng vàng theo nhịp; tên đôi bên dưới. */
    'mat-trong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.29 : H * 0.235;
      var cy = P ? H * 0.4 : H * 0.435;
      matTrong(ctx, R, s.slots[0], W / 2, cy, r, lt, dur, 0, lt * 0.04, 14);
      S.saoVien(ctx, R, W / 2, cy, r * 1.75, r * 1.75, lt, s.slots[0].index * 3, S.hien(lt, dur) * 0.6, 8);
      tenDong(ctx, R, W / 2, P ? H * 0.715 : H * 0.91, lt, dur, 1.3);
    },

    /* ĐÔI HẠC: ảnh bầu dục viền đồng hoa văn, đôi chim hạc bay vòng ôm hai bên (một trên trái, một dưới phải), vỗ cánh. */
    'hac-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.62 : H * 0.6;
      var h = P ? H * 0.42 : H * 0.78;
      var cx = W / 2;
      var cy = P ? H * 0.48 : H * 0.5;
      var a = S.hien(lt, dur);
      var e = K.easeOut((lt - 0.2) / 1.1);
      var b = u * 2.2;
      S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.15, a * 0.8);
      // viền đồng bầu dục: mặt đồng + răng cưa + chỉ kép
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w / 2 + b, h / 2 + b, 0, 0, TAU);
      ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU, true);
      matDong(ctx, cx - w / 2 - b, cy - h / 2 - b, cx + w / 2 + b, cy + h / 2 + b, 7);
      var k = Math.max(1, u * 0.08);
      khac(ctx, k, function (g) {
        g.ellipse(cx, cy, w / 2 + b * 0.85, h / 2 + b * 0.85, 0, 0, TAU);
        g.moveTo(cx + w / 2 + b * 0.2, cy);
        g.ellipse(cx, cy, w / 2 + b * 0.2, h / 2 + b * 0.2, 0, 0, TAU);
      }, false, Math.max(1, u * 0.1));
      khac(ctx, k, function (g) {
        var n = 64;
        for (var i = 0; i <= n * 2; i++) {
          var t = i / (n * 2) * TAU;
          var rr = i % 2 ? 0.62 : 0.3;
          var px = cx + Math.cos(t) * (w / 2 + b * rr);
          var py = cy + Math.sin(t) * (h / 2 + b * rr);
          if (i) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
      }, false, Math.max(1, u * 0.08));
      ctx.restore();
      S.anh(ctx, R, s.slots[0], function (g) { g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); }, cx - w / 2, cy - h / 2, w, h, lt, dur, a);
      S.vien(ctx, R, function (g) { g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); }, a, 0.5);
      // đôi hạc: bay vào từ ngoài, rồi lượn nhẹ (lên xuống) quanh chỗ đậu cạnh ảnh
      var sz = P ? W * 0.17 : H * 0.17;
      var ah = a * K.smooth((lt - 0.5) / 0.8);
      var vao = 1 - K.easeOut((lt - 0.3) / 1.6);
      var dx = P ? W * 0.3 : w / 2 + sz * 1.1;
      var dy = P ? h / 2 + sz * 0.5 : h * 0.28;
      hac(ctx, R, cx - dx - vao * W * 0.3, cy - dy + Math.sin(lt * 0.9) * u * 0.8, sz, 1, Math.sin(lt * 3.2), ah);
      hac(ctx, R, cx + dx + vao * W * 0.3, cy + dy + Math.sin(lt * 0.9 + 2) * u * 0.8, sz, -1, Math.sin(lt * 3.2 + 1.6), ah);
      S.saoVien(ctx, R, cx, cy, w * 0.62, h * 0.6, lt, s.slots[0].index * 7, a * 0.5, 6);
    },

    /* ĐÔI MẶT TRỐNG: hai mặt trống nhỏ, mỗi mặt một ảnh tròn + sao + vành hoa văn, xoay ngược chiều nhau. */
    'doi-trong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.235 : H * 0.22;                                  // vành ngoài = 1,62 r → hai mặt trống không chạm
      s.slots.forEach(function (slot, i) {
        var cx = P ? W / 2 : W * (i ? 0.71 : 0.29);
        var cy = P ? H * (i ? 0.73 : 0.27) : H * 0.5;
        matTrong(ctx, R, slot, cx, cy, r, lt, dur, i * 0.2, (i ? -1 : 1) * lt * 0.05, 12);
      });
    },

    /* TANG TRỐNG: dáng thân trống nhìn ngang (vai phình, lưng thẳng, chân loe, quai); ảnh là ba ô trang trí trên thân. */
    'than-trong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.86 : W * 0.78;
      var h = P ? H * 0.8 : H * 0.88;
      var x = W / 2 - w / 2;
      var y = H / 2 - h / 2;
      var a = S.hien(lt, dur);
      var e = K.easeOut((lt - 0.2) / 1.2);
      var t = thanTrong(R, w, h);
      S.quang(ctx, R, W / 2, H / 2, Math.max(w, h) * 1.05, a * 0.7);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(t.c, x - t.pad, y - t.pad + (1 - e) * u * 2);
      ctx.restore();
      // ba ô trên lưng trống (phần thẳng 0,36..0,86 chiều cao)
      var ry = h * 0.05;
      var y0 = y + ry + (h - ry * 2) * 0.35;
      var y1 = y + ry + (h - ry * 2) * 0.86;
      var bw = w * nuaThan(0.6);                                          // bề ngang lưng trống
      var b = u * 1.4;
      var o;
      if (P) {
        var hh = (y1 - y0 - b * 3) / 2;
        var ww = (bw - b * 5) / 2;
        o = [[W / 2 - (bw - b * 4) / 2, y0, bw - b * 4, hh], [W / 2 - ww - b * 0.5, y0 + hh + b * 2, ww, hh], [W / 2 + b * 0.5, y0 + hh + b * 2, ww, hh]];
      } else {
        var cw = (bw - b * 8) / 3;
        o = [0, 1, 2].map(function (i) { return [W / 2 - bw / 2 + b * 2 + i * (cw + b * 2), y0, cw, y1 - y0]; });
        o = [o[1], o[0], o[2]];
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        tamDong(ctx, R, slot, c[0], c[1] + (1 - e) * u * 2, c[2], c[3], b, lt, dur, 0.2 + i * 0.12);
      });
    },

    /* BỐN PHƯƠNG: bốn ảnh tròn ở bốn phương quanh một mặt trống nhỏ có sao tâm loé theo nhịp, vành hoa văn quay chậm. */
    'bon-phuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      var rx = P ? W * 0.23 : W * 0.26;
      var ry = P ? H * 0.24 : H * 0.235;
      var r = P ? W * 0.17 : H * 0.165;
      var a = S.hien(lt, dur);
      // mặt trống nhỏ giữa: sao 14 cánh + vành
      var rt = P ? W * 0.12 : H * 0.12;
      var sao = saoTrong(R, rt * 0.2, rt, 14);
      var vanh = vanhTrong(R, rt, rt * 1.4);
      datGiua(ctx, vanh, cx, cy, -lt * 0.05, 1, a * K.smooth((lt - 0.4) / 0.8));
      datGiua(ctx, sao, cx, cy, lt * 0.03, 1, a * K.smooth((lt - 0.4) / 0.8));
      // sao tâm loé theo nhịp trống
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var nhip = Math.pow(Math.max(0, Math.cos(((lt - 0.6) % 3.2) / 3.2 * PI)), 8);
      ctx.globalAlpha = a * (0.5 + 0.5 * nhip);
      ctx.drawImage(R.halo, cx - rt * 0.6, cy - rt * 0.6, rt * 1.2, rt * 1.2);
      ctx.restore();
      var vt = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      s.slots.forEach(function (slot, i) {
        var px = cx + vt[i][0] * rx;
        var py = cy + vt[i][1] * ry;
        var ai = S.hien(lt, dur, i * 0.12);
        var e = K.easeOut((lt - 0.2 - i * 0.12) / 1.1);
        // trượt ra từ tâm trống
        px = cx + (px - cx) * (0.7 + 0.3 * e);
        py = cy + (py - cy) * (0.7 + 0.3 * e);
        var vr = vanhTrong(R, r * 0.99, r * 1.22);
        S.quang(ctx, R, px, py, r * 2.6, ai * 0.6);
        datGiua(ctx, vr, px, py, lt * 0.04 * (i % 2 ? -1 : 1), 1, ai);
        S.anh(ctx, R, slot, S.tron(px, py, r), px - r, py - r, r * 2, r * 2, lt, dur, ai);
        S.vien(ctx, R, S.tron(px, py, r), ai, 0.45);
      });
      songTrong(ctx, R, cx, cy, rt * 1.4, rt * 2, lt, 3.2, a);
    },

    /* NHÀ SÀN: năm nếp nhà sàn mái thuyền (hoạ tiết tang trống), ảnh là vách nhà, chim đậu nóc. Khổ dọc hai trên ba dưới. */
    'nha-san': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var o;
      if (P) {
        o = [[0.27, 0.165, 0.33, 0.19], [0.73, 0.165, 0.33, 0.19], [0.18, 0.575, 0.23, 0.17], [0.5, 0.575, 0.23, 0.17], [0.82, 0.575, 0.23, 0.17]];
      } else {
        // [tâm x, đỉnh vách y, bề ngang (phần W), cao vách (phần H)] — so le cao thấp nhẹ
        o = [0, 1, 2, 3, 4].map(function (i) { return [0.5 + (i - 2) * 0.19, i % 2 ? 0.31 : 0.26, 0.13, 0.4]; });
        o = [o[2], o[1], o[3], o[0], o[4]];
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        nhaSan(ctx, R, slot, c[0] * W - w / 2, c[1] * H, w, c[3] * H, lt, dur, i * 0.12, slot.index);
      });
    },

    /* TẤM ĐỒNG: sáu tấm đồng chữ nhật viền răng cưa + vòng tròn; giữa hai hàng là dải chim hạc bay nối đuôi. */
    'bang-dong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var b = u * 1.6;
      var cw = P ? W * 0.4 : W * 0.265;
      var ch = P ? H * 0.205 : H * 0.315;
      var dai = P ? H * 0.075 : H * 0.14;                                  // dải chim giữa các hàng
      var gx = P ? W * 0.04 : W * 0.035;
      var GW = cw * cot + gx * (cot - 1);
      var GH = ch * hang + dai * (hang - 1);
      var X0 = W / 2 - GW / 2;
      var Y0 = H / 2 - GH / 2;
      var a = S.hien(lt, dur);
      // dải chim hạc bay nối đuôi (trôi sang phải, vòng lại)
      for (var r = 0; r < hang - 1; r++) {
        var yd = Y0 + ch * (r + 1) + dai * r + dai / 2;
        var so = P ? 4 : 7;
        var sz = dai * 0.3;
        var buoc = (W + sz * 4) / so;
        for (var j = 0; j < so; j++) {
          var px = ((j * buoc + lt * u * 2.2 * (r % 2 ? -1 : 1)) % (W + sz * 4) + (W + sz * 4)) % (W + sz * 4) - sz * 2;
          hac(ctx, R, px, yd + Math.sin(lt * 1.3 + j) * u * 0.3, sz, r % 2 ? -1 : 1, Math.sin(lt * 3 + j * 1.3), a * K.smooth((lt - 0.6) / 0.8) * 0.9);
        }
      }
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var rr = Math.floor(i / cot);
        tamDong(ctx, R, slot, X0 + c * (cw + gx), Y0 + rr * (ch + dai), cw, ch, b, lt, dur, (c + rr) * 0.1);
      });
    }
  };

  S.dinh('trong-dong', {
    effect: 'trong-dong',
    mau: [VANG, DONG_DO, KEM],
    nen: ['#1a1006', '#24160a', '#120a04'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fbeed6',
      inkSoft: '#f5dcaa',
      accent: '#f0c77a',
      accentDeep: '#ffd9a0',
      line: '240, 199, 122',
      metal: [[0, '#fff6d6'], [0.4, '#f5d38a'], [0.72, '#cc9446'], [1, '#f7dc9a']],
      shine: '255, 240, 200',
      textGlow: 'rgba(240, 170, 80, .4)',
      textHalo: 'rgba(14, 8, 3, .92)',
      paper: '#2a1a0c',
      paperStroke: 'rgba(240, 199, 122, .5)',
      printRadius: 0.3,
      blank: '#2a1a0c',
      blankLine: '240, 199, 122',
      blankText: '255, 240, 210',
      blankLabel: '240, 220, 190',
      shadow: 'rgba(10, 5, 1, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '12, 7, 2',
      wash: '30, 18, 6'
    }
  });
})(window);
