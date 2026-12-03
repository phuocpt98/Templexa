/*
 * Mẫu slide ảnh cưới "Hoa hồng màu nước" (hoa-hong-nuoc) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (giấy mỹ thuật trắng ngà, cụm hồng – mẫu đơn màu nước bốn góc, chữ 囍 lồng đôi nhẫn, cánh hoa rơi, màu loang) + nhịp
 * đổi cảnh (囍 loé, vòng màu nước lan, hoa nở bung) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền khung là nét vàng hồng đặc + bóng hồng thẫm mờ, không phát quang cộng sáng.
 * Bảy bố cục lấy THIỆP GIẤY VẼ MÀU NƯỚC + HỒNG – MẪU ĐƠN làm ý chính; tông hồng phấn, hồng đào, đỏ đô, lá xanh xám, vàng hồng:
 *   oval-hoa    1 ảnh  ảnh oval, vòng hoa màu nước ôm lệch (cụm hồng góc dưới trái + góc trên phải, lá rải theo vành); tên đôi
 *   vet-mau     1 ảnh  ảnh nằm trong một vết màu nước loang (mép lượn, quầng màu đậm ở rìa, giọt bắn); tên đôi trên vệt cọ
 *   nhan-doi    2 ảnh  đôi nhẫn vàng hồng lồng vào nhau (nhẫn trước đè đúng một chỗ giao), mỗi nhẫn ôm một ảnh tròn
 *   thiep-tang  3 ảnh  ba tấm thiệp nhiều tầng (giấy hồng loang dưới, giấy ngà trên, mép xé), dải lụa vắt ngang + nơ
 *   vom-hoa     4 ảnh  bốn ảnh vòm, mỗi vòm một dây hoa vắt qua đỉnh (khổ dọc 2 × 2)
 *   vong-hoa    5 ảnh  vòng hoa: ảnh tròn lớn giữa, bốn ảnh oval nhỏ trên một vòng dây lá bao quanh
 *   giay-ep     6 ảnh  sáu tấm thiếp hoa ép: giấy ngà mép xé, ảnh lồng trong, băng dính giấy dán trên, hoa ép ở góc
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Hoa / lá vẽ sẵn một lần thành ảnh (setup), mỗi khung chỉ drawImage — vẽ màu nước trực tiếp sẽ quá 5 ms.
 * ⚠️ Hoa chỉ đặt trên VÀNH khung (nửa trong nửa ngoài) ở góc dưới / góc trên lệch — không bao giờ ở vùng mặt (35–45 %).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG_HONG = '196, 128, 104';                                   // nét viền vàng hồng
  var HONG_DAM = '168, 50, 84';                                      // bóng hồng thẫm
  var NGA = '255, 250, 244';                                         // chỉ mảnh trong
  // ba sắc hoa: [nhạt, đậm] (giống bảng PINK của effect) + đỏ đô cho điểm nhấn
  var SAC = [['252, 214, 223', '224, 108, 140'], ['250, 200, 205', '214, 86, 108'], ['255, 228, 220', '236, 150, 150'], ['246, 176, 190', '170, 30, 62']];

  /* ── Hoa, lá màu nước (vẽ sẵn) ─────────────────────────────────────── */

  /** Vệt màu nước bầu: đường khép kín bán kính dao động mềm theo hash. */
  function blobPath(g, cx, cy, rx, ry, seed, bien, so) {
    so = so || 40;
    g.beginPath();
    for (var i = 0; i <= so; i++) {
      var a = i / so * TAU;
      var k = 1 + bien * (Math.sin(a * 3 + seed * 1.7) * 0.5 + Math.sin(a * 5 + seed * 2.3) * 0.3 + Math.sin(a * 9 + seed) * 0.2);
      var x = cx + Math.cos(a) * rx * k;
      var y = cy + Math.sin(a) * ry * k;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
  }

  /** Hoa hồng màu nước nhìn chính diện: vầng loang, hai vòng cánh, lõi cuộn xoắn. D = cạnh ảnh. */
  function dungHong(D, sac, seed, mauDon) {
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var o = D / 2;
    var R0 = D * 0.42;
    var nhat = 'rgba(' + sac[0] + ', ';
    var dam = 'rgba(' + sac[1] + ', ';
    g.translate(o, o);
    // vầng màu loang
    var rg = g.createRadialGradient(0, 0, R0 * 0.2, 0, 0, R0 * 1.05);
    rg.addColorStop(0, nhat + '.55)');
    rg.addColorStop(0.7, nhat + '.3)');
    rg.addColorStop(1, nhat + '0)');
    g.fillStyle = rg;
    blobPath(g, 0, 0, R0, R0, seed, 0.08);
    g.fill();
    // các vòng cánh: ngoài → trong
    var vong = mauDon ? [[9, 0.6, 0.42, 0.34], [8, 0.42, 0.36, 0.3], [7, 0.26, 0.28, 0.24], [6, 0.13, 0.2, 0.17]]
      : [[7, 0.56, 0.44, 0.34], [6, 0.34, 0.36, 0.28], [5, 0.18, 0.26, 0.2]];
    vong.forEach(function (v, k) {
      for (var p = 0; p < v[0]; p++) {
        var a = (p + k * 0.5) / v[0] * TAU + K.hash(seed + k * 7 + p) * 0.4;
        g.save();
        g.rotate(a);
        g.translate(R0 * v[1], 0);
        blobPath(g, 0, 0, R0 * v[2] * 0.62, R0 * v[3] * 0.62 * (mauDon ? 1.15 : 1), seed + p * 3 + k, mauDon ? 0.12 : 0.06, 18);
        g.fillStyle = (k === vong.length - 1 ? dam + '.38)' : (k % 2 ? dam + '.22)' : nhat + '.6)'));
        g.fill();
        g.strokeStyle = dam + (0.18 + k * 0.08).toFixed(2) + ')';
        g.lineWidth = Math.max(1, D * 0.006);
        g.stroke();
        g.restore();
      }
    });
    // lõi: các nét cung cuộn xoắn (hồng) hoặc nhị vàng (mẫu đơn)
    if (mauDon) {
      g.fillStyle = 'rgba(232, 186, 90, .7)';
      for (var m = 0; m < 14; m++) {
        var am = K.hash(seed + m * 1.3) * TAU;
        var rm = R0 * 0.1 * Math.sqrt(K.hash(seed + m * 2.1));
        g.beginPath();
        g.arc(Math.cos(am) * rm, Math.sin(am) * rm, D * 0.012, 0, TAU);
        g.fill();
      }
    } else {
      g.lineCap = 'round';
      for (var k2 = 0; k2 < 5; k2++) {
        g.strokeStyle = dam + (0.45 + k2 * 0.08).toFixed(2) + ')';
        g.lineWidth = Math.max(1, D * (0.016 - k2 * 0.002));
        g.beginPath();
        g.arc(0, 0, R0 * (0.24 - k2 * 0.045), k2 * 1.3 + seed, k2 * 1.3 + seed + PI * 1.3);
        g.stroke();
      }
    }
    return c;
  }

  /** Lá màu nước thon, gốc ở trái giữa, mũi ở phải; D × D/2. */
  function dungLa(D, seed) {
    var c = K.makeCanvas(D, Math.round(D / 2));
    var g = c.getContext('2d');
    var y = D / 4;
    g.beginPath();
    g.moveTo(D * 0.04, y);
    g.bezierCurveTo(D * 0.3, y - D * 0.2, D * 0.7, y - D * 0.17, D * 0.96, y);
    g.bezierCurveTo(D * 0.7, y + D * 0.15, D * 0.3, y + D * 0.2, D * 0.04, y);
    var lg = g.createLinearGradient(0, 0, D, 0);
    lg.addColorStop(0, 'rgba(118, 160, 116, .7)');
    lg.addColorStop(1, 'rgba(160, 196, 150, .45)');
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = 'rgba(80, 120, 84, .45)';
    g.lineWidth = Math.max(1, D * 0.012);
    g.stroke();
    g.beginPath();
    g.moveTo(D * 0.06, y);
    g.quadraticCurveTo(D * 0.5, y - D * 0.03 * (seed % 2 ? 1 : -1), D * 0.9, y);
    g.stroke();
    return c;
  }

  /** Vẽ một bông (chỉ số `k` trong R.hoa) tâm (x, y), đường kính d, xoay `goc`, thở nhẹ theo lt. */
  function bong(ctx, R, k, x, y, d, goc, lt, alpha) {
    if (alpha <= 0.01) return;
    var th = 1 + 0.025 * Math.sin(lt * 1.1 + k * 1.7 + x * 0.01);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(goc);
    ctx.scale(th, th);
    var c = R.hoa[k % R.hoa.length];
    ctx.drawImage(c, -d / 2, -d / 2, d, d);
    ctx.restore();
  }

  /** Lá: gốc tại (x, y), dài d, hướng `goc`, đung đưa nhẹ. */
  function la(ctx, R, x, y, d, goc, lt, alpha, k) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(goc + Math.sin(lt * 0.9 + k * 2.1) * 0.05);
    ctx.drawImage(R.la[k % 2], 0, -d / 4, d, d / 2);
    ctx.restore();
  }

  /**
   * Một cụm hoa trên vành khung tại (x, y), hướng ra ngoài `goc`: một bông lớn, hai bông nhỏ, ba lá toả.
   * d = đường kính bông lớn.
   */
  function cum(ctx, R, x, y, d, goc, lt, alpha, seed) {
    var c = Math.cos(goc);
    var s = Math.sin(goc);
    la(ctx, R, x, y, d * 1.05, goc - 1.2, lt, alpha, seed);
    la(ctx, R, x, y, d * 0.95, goc + 1.25, lt, alpha, seed + 1);
    la(ctx, R, x, y, d * 0.8, goc + 0.2, lt, alpha, seed + 2);
    bong(ctx, R, seed + 1, x - s * d * 0.5 + c * d * 0.12, y + c * d * 0.5 + s * d * 0.12, d * 0.62, seed, lt, alpha);
    bong(ctx, R, seed + 2, x + s * d * 0.48 + c * d * 0.1, y - c * d * 0.48 + s * d * 0.1, d * 0.55, seed * 2, lt, alpha);
    bong(ctx, R, seed, x, y, d, seed * 0.7, lt, alpha);
  }

  /* ── Khung, giấy, chữ ─────────────────────────────────────────────── */

  function oval(cx, cy, rx, ry) {
    return function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
  }

  function vom(x, y, w, h) {
    return function (g) {
      var r = w / 2;
      g.moveTo(x, y + h);
      g.lineTo(x, y + r);
      g.arc(x + r, y + r, r, PI, 0);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  /** Tấm giấy ngà mép xé (răng cưa mịn theo hash) + bóng mềm. */
  function giay(ctx, R, x, y, w, h, alpha, seed, mau) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    function hinh(dx, dy) {
      ctx.beginPath();
      var n = 26;
      var i;
      var j = u * 0.25;
      ctx.moveTo(x + dx, y + dy);
      for (i = 1; i <= n; i++) ctx.lineTo(x + w * i / n + dx, y + dy + (K.hash(seed + i) - 0.5) * j * 2);
      for (i = 1; i <= n; i++) ctx.lineTo(x + w + dx + (K.hash(seed + 40 + i) - 0.5) * j * 2, y + h * i / n + dy);
      for (i = 1; i <= n; i++) ctx.lineTo(x + w - w * i / n + dx, y + h + dy + (K.hash(seed + 80 + i) - 0.5) * j * 2);
      for (i = 1; i < n; i++) ctx.lineTo(x + dx + (K.hash(seed + 120 + i) - 0.5) * j * 2, y + h - h * i / n + dy);
      ctx.closePath();
    }
    ctx.fillStyle = 'rgba(' + HONG_DAM + ', .12)';
    hinh(u * 0.5, u * 0.8);
    ctx.fill();
    ctx.fillStyle = mau || '#fffaf3';
    hinh(0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + VANG_HONG + ', .35)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    ctx.restore();
  }

  /** Vệt cọ màu nước nằm ngang (nệm cho tên đôi). */
  function vetCo(ctx, R, cx, cy, w, h, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, 'rgba(252, 214, 223, 0)');
    gr.addColorStop(0.15, 'rgba(252, 214, 223, .5)');
    gr.addColorStop(0.85, 'rgba(250, 200, 205, .45)');
    gr.addColorStop(1, 'rgba(250, 200, 205, 0)');
    ctx.fillStyle = gr;
    blobPath(ctx, cx, cy, w / 2, h / 2, seed, 0.1);
    ctx.fill();
    ctx.restore();
  }

  /** Tên đôi trên vệt cọ hồng nhạt. */
  function ten(ctx, R, x, y, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var u = R.u;
    var en = K.enter(lt, tre - 0.3, 1.2) * K.leave(lt, dur, 0.8);
    vetCo(ctx, R, x, y, Math.min(R.W * 0.9, u * (R.portrait ? 48 : 44)), u * (R.portrait ? 7 : 6), en * 0.9, 5);
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Nhẫn vàng hồng: vành dày gradient + chỉ sáng; `cung` (tuỳ chọn) chỉ vẽ một cung [a0, a1]. */
  function nhan(ctx, R, cx, cy, r, day, alpha, a0, a1) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gr.addColorStop(0, '#f6dcc8');
    gr.addColorStop(0.35, '#d49a7c');
    gr.addColorStop(0.6, '#f2cdb4');
    gr.addColorStop(1, '#a8664e');
    ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgba(' + HONG_DAM + ', .18)';
    ctx.lineWidth = day * 1.5;
    ctx.beginPath();
    ctx.arc(cx + day * 0.2, cy + day * 0.35, r, a0 == null ? 0 : a0, a1 == null ? TAU : a1);
    ctx.stroke();
    ctx.strokeStyle = gr;
    ctx.lineWidth = day;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0 == null ? 0 : a0, a1 == null ? TAU : a1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 236, .8)';
    ctx.lineWidth = Math.max(1, day * 0.14);
    ctx.beginPath();
    ctx.arc(cx, cy, r - day * 0.22, a0 == null ? 0 : a0, a1 == null ? TAU : a1);
    ctx.stroke();
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* OVAL VÒNG HOA: ảnh oval, cụm hồng – mẫu đơn ôm vành ở góc dưới trái và góc trên phải, lá rải theo vành; tên đôi. */
    'oval-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var ry = P ? H * 0.27 : H * 0.355;
      var rx = ry * (P ? 0.8 : 0.76);
      var cx = W / 2;
      var cy = P ? H * 0.39 : H * 0.43;
      var no = K.easeOut((lt - 0.5) / 1.6);
      // lá rải theo vành
      for (var i = 0; i < 9; i++) {
        var g = PI * 0.15 + i * 0.36 + (i > 4 ? PI * 0.35 : 0);
        la(ctx, R, cx + Math.cos(g) * rx * 1.02, cy + Math.sin(g) * ry * 1.02, u * 5.5 * no, g + (i % 2 ? 0.5 : -0.5), lt, a * 0.9, i);
      }
      S.khung(ctx, R, s.slots[0], oval(cx, cy, rx, ry), cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a, 0.9);
      var d = (P ? W * 0.26 : H * 0.22) * (0.7 + 0.3 * no);
      cum(ctx, R, cx + Math.cos(PI * 0.72) * rx, cy + Math.sin(PI * 0.72) * ry, d, PI * 0.72, lt, a, 1);
      cum(ctx, R, cx + Math.cos(-PI * 0.3) * rx, cy + Math.sin(-PI * 0.3) * ry, d * 0.82, -PI * 0.3, lt, a, 4);
      ten(ctx, R, W / 2, P ? H * 0.8 : H * 0.925, lt, dur, 1.5);
    },

    /* VẾT MÀU NƯỚC: ảnh trong một vết màu loang mép lượn; quầng màu đậm ở rìa + giọt bắn; tên đôi trên vệt cọ. */
    'vet-mau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var loang = K.easeOut((lt - 0.3) / 1.4);
      var rx = (P ? W * 0.4 : H * 0.42) * (0.92 + 0.08 * loang);
      var ry = (P ? H * 0.25 : H * 0.36) * (0.92 + 0.08 * loang);
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.44;
      var seed = 3 + s.slots[0].index % 5;
      // vết loang ngoài: hồng đào, mép đậm (màu dồn ra rìa khi khô)
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(250, 200, 205, .45)';
      blobPath(ctx, cx + u, cy + u * 0.5, rx * 1.12, ry * 1.1, seed + 1, 0.07);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 108, 140, .35)';
      ctx.lineWidth = Math.max(1, u * 0.35);
      ctx.stroke();
      ctx.fillStyle = 'rgba(252, 214, 223, .55)';
      blobPath(ctx, cx - u, cy - u * 0.6, rx * 1.05, ry * 1.04, seed + 2, 0.06);
      ctx.fill();
      // giọt bắn quanh vết
      for (var i = 0; i < 12; i++) {
        var g = K.hash(seed + i * 2.3) * TAU;
        var dd = 1.18 + K.hash(seed + i * 3.1) * 0.25;
        ctx.fillStyle = 'rgba(' + SAC[i % 4][1] + ', ' + (0.25 + 0.3 * K.hash(seed + i)).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(g) * rx * dd, cy + Math.sin(g) * ry * dd, u * (0.25 + 0.6 * K.hash(seed + i * 5.7)) * loang, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      var hinh = function (g2) {
        blobPath(g2, cx, cy, rx, ry, seed, 0.045);
      };
      S.anh(ctx, R, s.slots[0], hinh, cx - rx * 1.05, cy - ry * 1.05, rx * 2.1, ry * 2.1, lt, dur, a);
      // mép ảnh tan vào màu: viền hồng đậm mỏng như mép nước khô
      ctx.save();
      ctx.globalAlpha = a;
      hinh(ctx);
      ctx.strokeStyle = 'rgba(214, 86, 108, .45)';
      ctx.lineWidth = Math.max(1, u * 0.3);
      ctx.stroke();
      ctx.restore();
      bong(ctx, R, 2, cx + rx * 0.82, cy + ry * 0.78, (P ? W * 0.17 : H * 0.15), 0.4, lt, a);
      la(ctx, R, cx + rx * 0.82, cy + ry * 0.78, u * 6, -0.3, lt, a, 1);
      ten(ctx, R, W / 2, P ? H * 0.8 : H * 0.925, lt, dur, 1.6);
    },

    /* ĐÔI NHẪN: hai nhẫn vàng hồng lồng vào nhau, mỗi nhẫn ôm một ảnh tròn; nhẫn trước đè đúng một chỗ giao. */
    'nhan-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.32 : H * 0.31;
      var d = r * 0.86;
      var tam = P ? [[W / 2 - r * 0.18, H * 0.47 - d], [W / 2 + r * 0.18, H * 0.47 + d]] : [[W / 2 - d, H * 0.47], [W / 2 + d, H * 0.47]];
      var day = r * 0.11;
      var a0 = S.hien(lt, dur);
      var a1 = S.hien(lt, dur, 0.25);
      var al = [a0, a1];
      s.slots.forEach(function (slot, i) {
        var t = tam[i];
        var ri = r - day * 0.55;
        S.quang(ctx, R, t[0], t[1], r * 2.2, al[i] * 0.6);
        S.anh(ctx, R, slot, S.tron(t[0], t[1], ri), t[0] - ri, t[1] - ri, ri * 2, ri * 2, lt, dur, al[i]);
      });
      // nhẫn 0 cả vòng, nhẫn 1 cả vòng, rồi vẽ lại một cung của nhẫn 0 ở chỗ giao thứ hai → lồng vào nhau
      nhan(ctx, R, tam[0][0], tam[0][1], r, day, a0);
      nhan(ctx, R, tam[1][0], tam[1][1], r, day, a1);
      var goc = Math.atan2(tam[1][1] - tam[0][1], tam[1][0] - tam[0][0]);
      var lech = Math.acos(Math.min(1, d / r));
      nhan(ctx, R, tam[0][0], tam[0][1], r, day, a0, goc + lech - 0.22, goc + lech + 0.22);
      // viên kim cương trên nhẫn 0 + lấp lánh
      var gx = tam[0][0] + Math.cos(goc - PI * 0.62) * r;
      var gy = tam[0][1] + Math.sin(goc - PI * 0.62) * r;
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.translate(gx, gy);
      ctx.rotate(goc - PI * 0.62 + PI / 2);
      var kc = day * 1.5;
      ctx.beginPath();
      ctx.moveTo(-kc, -kc * 0.4);
      ctx.lineTo(-kc * 0.5, -kc);
      ctx.lineTo(kc * 0.5, -kc);
      ctx.lineTo(kc, -kc * 0.4);
      ctx.lineTo(0, kc * 0.6);
      ctx.closePath();
      ctx.fillStyle = 'rgba(236, 246, 255, .95)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(140, 150, 180, .8)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.restore();
      S.saoVien(ctx, R, gx, gy, u * 1.2, u * 1.2, lt, 3, a0, 3);
      // cụm hoa nhỏ dưới chỗ giao
      var mx = (tam[0][0] + tam[1][0]) / 2;
      var my = (tam[0][1] + tam[1][1]) / 2;
      cum(ctx, R, mx + (P ? r * 1.0 : 0), my + (P ? 0 : r * 0.98), P ? W * 0.16 : H * 0.15, P ? 0 : PI / 2, lt, S.hien(lt, dur, 0.5), 2);
    },

    /* THIỆP BA TẦNG: ba thiệp nhiều lớp (giấy hồng loang dưới, giấy ngà trên, mép xé), dải lụa vắt ngang phía sau + nơ. */
    'thiep-tang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var aL = S.hien(lt, dur);
      // dải lụa hồng vắt ngang sau các thiệp
      var ly = P ? H * 0.5 : H * 0.5;
      ctx.save();
      ctx.globalAlpha = aL;
      ctx.strokeStyle = 'rgba(232, 150, 170, .8)';
      ctx.lineWidth = u * 1.6;
      ctx.beginPath();
      if (P) {
        ctx.moveTo(W * 0.5, -u);
        ctx.bezierCurveTo(W * 0.15, H * 0.35, W * 0.85, H * 0.65, W * 0.5, H + u);
      } else {
        ctx.moveTo(-u, ly);
        ctx.bezierCurveTo(W * 0.35, ly - H * 0.12, W * 0.65, ly + H * 0.12, W + u, ly);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 244, .7)';
      ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.stroke();
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var w = P ? W * 0.5 : W * 0.215;
        var h = P ? H * 0.24 : H * 0.6;
        var cx = P ? W * (i === 1 ? 0.6 : 0.4) : W * (0.21 + i * 0.29);
        var cy = P ? H * (0.19 + i * 0.31) : H * (i === 1 ? 0.46 : 0.5);
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.18);
        var len = (1 - a) * u * 2;
        var p = u * 1.6;
        // tầng dưới: giấy hồng loang lệch, tầng giữa: giấy ngà, tầng trên: ảnh
        giay(ctx, R, x - p * 1.6 + u, y - p * 1.6 + u * 1.5 + len, w + p * 3.2, h + p * 3.2, a, 11 + i * 7, 'rgba(250, 208, 214, .95)');
        giay(ctx, R, x - p, y - p + len, w + p * 2, h + p * 2, a, 31 + i * 7);
        var hinh = function (g) { g.rect(x, y + len, w, h); };
        S.anh(ctx, R, slot, hinh, x, y + len, w, h, lt, dur, a);
        S.vien(ctx, R, hinh, a * 0.7, 0.5);
      });
      // nơ lụa trên thiệp giữa
      var nx = P ? W * 0.6 + W * 0.25 : W * 0.5;
      var ny = P ? H * 0.5 - H * 0.12 : H * 0.46 - H * 0.3 - u * 1.6;
      ctx.save();
      ctx.globalAlpha = aL;
      ctx.fillStyle = 'rgba(232, 140, 164, .92)';
      [-1, 1].forEach(function (d) {
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.bezierCurveTo(nx + d * u * 4, ny - u * 3.2, nx + d * u * 5, ny + u * 2.4, nx, ny);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + d * u * 2.2, ny + u * 4.4);
        ctx.lineTo(nx + d * u * 1.2, ny + u * 4);
        ctx.closePath();
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(nx, ny, u * 0.9, 0, TAU);
      ctx.fillStyle = '#d06a8a';
      ctx.fill();
      ctx.restore();
    },

    /* VÒM DÂY HOA: bốn ảnh vòm, dây hoa vắt qua đỉnh mỗi vòm (khổ dọc 2 × 2). */
    'vom-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var w = P ? W * 0.38 : W * 0.19;
        var h = P ? H * 0.32 : H * 0.6;
        var cx = P ? W * (i % 2 ? 0.73 : 0.27) : W * (0.14 + i * 0.24);
        var cy = P ? H * (i < 2 ? 0.27 : 0.69) : H * (i % 2 ? 0.52 : 0.47);
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.14);
        S.khung(ctx, R, slot, vom(x, y, w, h), x, y, w, h, lt, dur, a, 0.7);
        // dây hoa: lá dọc mép trái vòm từ đỉnh xuống ~1/3, cụm hoa trên đỉnh lệch phải
        for (var k = 0; k < 4; k++) {
          var g = PI + 0.25 + k * 0.32;
          la(ctx, R, cx + Math.cos(g) * w / 2, y + w / 2 + Math.sin(g) * w / 2, u * 3.6, g - PI / 2 + (k % 2 ? 0.6 : -0.3), lt, a, k + i);
        }
        cum(ctx, R, cx + w * 0.3, y + w * 0.08, P ? W * 0.15 : W * 0.075, -PI * 0.35, lt, a, i + 1);
      });
    },

    /* VÒNG HOA: ảnh tròn lớn giữa, bốn ảnh oval nhỏ trên một vòng dây lá bao quanh, hoa điểm giữa các ảnh. */
    'vong-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var cx = W / 2;
      var cy = P ? H * 0.47 : H * 0.49;
      var rx = P ? W * 0.35 : W * 0.3;
      var ry = P ? H * 0.31 : H * 0.34;
      var ve = K.easeInOut((lt - 0.2) / 1.6);
      // dây vòng: nét cành mảnh + lá rải đều
      ctx.save();
      ctx.globalAlpha = a * 0.8;
      ctx.strokeStyle = 'rgba(110, 140, 100, .7)';
      ctx.lineWidth = Math.max(1, u * 0.22);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, -PI / 2, -PI / 2 + TAU * ve);
      ctx.stroke();
      ctx.restore();
      for (var k = 0; k < 16; k++) {
        var g = k / 16 * TAU + 0.2;
        if (g / TAU > ve) continue;
        la(ctx, R, cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, u * 3.8, g + PI / 2 + (k % 2 ? 0.7 : -0.7), lt, a, k);
      }
      var rc = P ? W * 0.25 : H * 0.235;
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, rc), cx - rc, cy - rc, rc * 2, rc * 2, lt, dur, a, 0.9);
      var nho = [-PI * 0.78, -PI * 0.22, PI * 0.22, PI * 0.78];
      if (P) nho = [-PI * 0.7, -PI * 0.3, PI * 0.3, PI * 0.7];
      for (var i = 1; i < 5; i++) {
        var gn = nho[i - 1];
        var ox = cx + Math.cos(gn) * rx;
        var oy = cy + Math.sin(gn) * ry;
        var orx = P ? W * 0.13 : H * 0.12;
        var ory = orx * 1.25;
        S.khung(ctx, R, s.slots[i], oval(ox, oy, orx, ory), ox - orx, oy - ory, orx * 2, ory * 2, lt, dur, S.hien(lt, dur, 0.15 + i * 0.1), 0.7);
      }
      // hoa điểm ở đỉnh, đáy và hai bên vòng
      [[-PI / 2, 0], [PI / 2, 1], [0, 2], [PI, 3]].forEach(function (p) {
        bong(ctx, R, p[1], cx + Math.cos(p[0]) * rx, cy + Math.sin(p[0]) * ry, u * (P ? 8 : 7.5), p[0], lt, a * ve);
      });
    },

    /* THIẾP HOA ÉP: sáu tấm giấy ngà mép xé, ảnh lồng trong, băng dính giấy dán trên, hoa ép nhỏ ở góc. */
    'giay-ep': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.36 : W * 0.2;
        var h = P ? H * 0.2 : H * 0.31;
        var cx = P ? W * (cot ? 0.72 : 0.28) : W * (0.2 + cot * 0.3);
        var cy = P ? H * (0.18 + hang * 0.31) : H * (0.27 + hang * 0.46);
        cy += (cot % 2 ? u : -u) * 1.2;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.1);
        var p = u * 1.4;
        giay(ctx, R, x - p, y - p, w + p * 2, h + p * 3.6, a, 50 + i * 9);
        var hinh = function (g) { g.rect(x, y, w, h); };
        S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
        // băng dính giấy chéo nhẹ ở mép trên
        ctx.save();
        ctx.globalAlpha = a * 0.8;
        ctx.translate(cx, y - p * 0.6);
        ctx.rotate((K.hash(i + 3) - 0.5) * 0.12);
        ctx.fillStyle = 'rgba(' + SAC[i % 4][0] + ', .85)';
        ctx.fillRect(-w * 0.16, -u * 0.9, w * 0.32, u * 1.8);
        ctx.restore();
        // hoa ép ở góc dưới (trên phần giấy chừa dưới ảnh)
        var hx = x + (i % 2 ? w - u * 2.4 : u * 2.4);
        la(ctx, R, hx, y + h + p * 1.3, u * 4.2, i % 2 ? PI + 0.3 : -0.3, lt, a, i);
        bong(ctx, R, i, hx, y + h + p * 1.3, u * 4.8, i, lt, a);
      });
    }
  };

  S.dinh('hoa-hong-nuoc', {
    effect: 'hoa-hong-nuoc',
    sang: true,
    mau: [VANG_HONG, HONG_DAM, NGA],
    nen: ['#fbf3ee', '#f8ece6', '#f4e4de'],
    layouts: LAYOUTS,
    setup: function (R) {
      R.hoa = [dungHong(220, SAC[0], 1, false), dungHong(220, SAC[1], 2, true), dungHong(220, SAC[2], 3, false), dungHong(220, SAC[3], 4, false)];
      R.la = [dungLa(160, 1), dungLa(160, 2)];
    },
    theme: {
      ink: '#a8102a',
      inkSoft: '#b93a50',
      accent: '#c4806a',
      accentDeep: '#a8102a',
      line: '196, 128, 104',
      metal: [[0, '#c8304e'], [0.42, '#8e0c28'], [0.72, '#c03050'], [1, '#a8102a']],
      shine: '255, 240, 236',
      textGlow: 'rgba(255, 250, 246, .95)',
      textHalo: 'rgba(252, 244, 240, .92)',
      paper: '#fffaf3',
      paperStroke: 'rgba(168, 50, 84, .18)',
      printRadius: 0.5,
      blank: '#f6e6e4',
      blankLine: '196, 128, 104',
      blankText: '168, 16, 42',
      blankLabel: '185, 58, 80',
      shadow: 'rgba(140, 60, 80, .4)',
      shadowAlpha: 0.45,
      portraitShadowAlpha: 0.45,
      mark: 'heart',
      portrait: 'oval',
      vignette: '251, 243, 238',
      wash: '248, 236, 230'
    }
  });
})(window);
