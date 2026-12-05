/*
 * Mẫu slide ảnh cưới "Lụa mềm mại" (lua-mem) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (lụa sáng hoa gấm chìm, dải lụa hồng phấn / champagne / hồng tím uốn lượn, bokeh, kim tuyến) + chuyển cảnh (làn gió
 * lướt qua, lụa gợn mạnh rồi lắng) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền khung là nét hồng rượu đặc + bóng hồng mờ, không phát quang cộng sáng.
 * Bảy bố cục lấy LỤA SATIN + RUY BĂNG làm ý chính; dải lụa nào cũng xoắn nhẹ (bề rộng co giãn theo cos) và có một vệt
 * ánh satin chạy dọc thớ:
 *   no-lua     1 ảnh  khung ngà bo góc, nơ lụa lớn trên mép trên, hai đuôi nơ phất phơ
 *   rem-lua    1 ảnh  ô cửa vòm, rèm lụa vén hai bên buộc dây ngang hông, diềm rủ trên thanh vàng; tên đôi bên dưới
 *   vat-cheo   2 ảnh  hai khung lụa, dải ruy băng vắt chéo qua góc ngoài mỗi khung + nơ nhỏ; một dải lụa lượn phía sau
 *   dai-luon   3 ảnh  ba khung bầu dục viền satin, một dải lụa dài uốn lượn luồn phía sau nối ba ảnh
 *   gap-nep    4 ảnh  bốn khung viền lụa gấp nếp (xếp ly), nơ nhỏ giữa mép trên
 *   hop-qua    5 ảnh  năm "hộp quà": ruy băng dọc + ngang lệch về một góc, nơ ở chỗ giao (khổ ngang 3 trên 2 dưới)
 *   rem-treo   6 ảnh  sáu ảnh treo bằng nơ dưới các dải lụa rủ võng (khổ ngang 2 hàng × 3, khổ dọc 3 hàng × 2)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Ruy băng / rèm chỉ vẽ ĐÈ ở mép, góc ảnh — không bao giờ chạy qua vùng 30–55% chiều cao giữa ảnh (chỗ mặt người).
 * ⚠️ Đuôi nơ, dải lụa gợn sóng tính thẳng từ lt; khung ảnh chỉ xoay rất khẽ cả khối (ảnh không méo).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var RUOU = '176, 104, 122';
  var HONG_BONG = '150, 90, 104';
  var NGA_RGB = '255, 242, 236';
  // bảng màu lụa [sẫm, gốc, sáng] lấy từ PALETTES của màn thông tin
  var HONG = ['156, 88, 104', '230, 178, 178', '255, 246, 242'];
  var CHAMP = ['168, 122, 90', '238, 206, 170', '255, 250, 238'];
  var TIM = ['126, 72, 96', '206, 150, 168', '255, 238, 244'];

  function rgba(c, a) { return 'rgba(' + c + ', ' + a.toFixed(3) + ')'; }

  /* ───────────── hình (không beginPath) ───────────── */

  function boGoc(x, y, w, h, r) {
    return function (g) {
      var rr = Math.min(r, w / 2, h / 2);
      g.moveTo(x + rr, y);
      g.arcTo(x + w, y, x + w, y + h, rr);
      g.arcTo(x + w, y + h, x, y + h, rr);
      g.arcTo(x, y + h, x, y, rr);
      g.arcTo(x, y, x + w, y, rr);
      g.closePath();
    };
  }

  function vom(x, y, w, h) {
    return function (g) {
      g.moveTo(x, y + h);
      g.lineTo(x, y + w / 2);
      g.arc(x + w / 2, y + w / 2, w / 2, PI, 0);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  function bauDuc(cx, cy, rx, ry) {
    return function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
  }

  /* ───────────── lụa ───────────── */

  /**
   * Một dải lụa theo đường giữa `p` [x, y, ...]: bề rộng `rong` co giãn theo cos (chỗ hẹp như lụa xoắn lật mặt), nền màu
   * gốc → thớ sáng giữa dải → hai mép sẫm; một vệt ánh satin chạy dọc dải. `catV` = cắt đuôi chữ V ở đầu cuối.
   */
  function bang(ctx, R, p, rong, pal, alpha, lt, xoan, catV) {
    if (alpha <= 0.01 || p.length < 4) return;
    var u = R.u;
    var n = p.length / 2;
    var trai = [];
    var phai = [];
    var L = 0;
    for (var i = 0; i < n; i++) {
      var i0 = Math.max(0, i - 1);
      var i1 = Math.min(n - 1, i + 1);
      var tx = p[i1 * 2] - p[i0 * 2];
      var ty = p[i1 * 2 + 1] - p[i0 * 2 + 1];
      var tl = Math.hypot(tx, ty) || 1;
      var wi = rong / 2 * (0.6 + 0.4 * Math.abs(Math.cos(i * (xoan || 0.12) + lt * 0.5)));
      trai.push(p[i * 2] - ty / tl * wi, p[i * 2 + 1] + tx / tl * wi);
      phai.push(p[i * 2] + ty / tl * wi, p[i * 2 + 1] - tx / tl * wi);
      if (i) L += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trai[0], trai[1]);
    for (i = 2; i < trai.length; i += 2) ctx.lineTo(trai[i], trai[i + 1]);
    if (catV) {
      var ex = p[p.length - 2] - p[p.length - 4];
      var ey = p[p.length - 1] - p[p.length - 3];
      var el = Math.hypot(ex, ey) || 1;
      ctx.lineTo(p[p.length - 2] - ex / el * rong * 0.45, p[p.length - 1] - ey / el * rong * 0.45);
    }
    for (i = phai.length - 2; i >= 0; i -= 2) ctx.lineTo(phai[i], phai[i + 1]);
    ctx.closePath();
    ctx.fillStyle = 'rgb(' + pal[1] + ')';
    ctx.fill();
    ctx.strokeStyle = rgba(pal[0], 0.8);
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    // thớ sáng giữa dải
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (i = 2; i < p.length - (catV ? 2 : 0); i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.strokeStyle = rgba(pal[2], 0.55);
    ctx.lineWidth = rong * 0.28;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, .55)';
    ctx.lineWidth = Math.max(1, rong * 0.06);
    ctx.stroke();
    // vệt ánh satin chạy dọc
    var k = (lt * 0.18 + (xoan || 0) * 3) % 1.3;
    ctx.setLineDash([L * 0.12, L * 3]);
    ctx.lineDashOffset = -L * (k - 0.12);
    ctx.strokeStyle = 'rgba(255, 255, 255, .5)';
    ctx.lineWidth = rong * 0.5;
    ctx.stroke();
    ctx.restore();
  }

  /** Đường cong bậc hai lấy mẫu thành điểm (để dựng dải lụa). */
  function cong(x0, y0, cx, cy, x1, y1, n) {
    var p = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var a = (1 - t) * (1 - t);
      var b = 2 * (1 - t) * t;
      var c = t * t;
      p.push(a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1);
    }
    return p;
  }

  /** Đuôi nơ: dải ngắn rủ xuống từ (x, y) theo hướng `huong` (rad), dài `dai`, phất phơ theo lt; đuôi cắt chữ V. */
  function duoiNo(ctx, R, x, y, huong, dai, rong, pal, alpha, lt, seed) {
    var p = [];
    for (var i = 0; i <= 10; i++) {
      var t = i / 10;
      var lac = Math.sin(lt * 1.6 + seed + t * 3) * rong * 0.5 * t;
      var g = huong + Math.sin(t * 2.4 + seed) * 0.25;
      p.push(x + Math.cos(g) * dai * t - Math.sin(g) * lac, y + Math.sin(g) * dai * t + Math.cos(g) * lac);
    }
    bang(ctx, R, p, rong, pal, alpha, lt, 0.3 + seed * 0.1, true);
  }

  /** Nơ lụa ở (cx, cy), cỡ `s` (nửa bề ngang): hai quai giọt nước có nếp gấp, nút thắt giữa; đuôi vẽ riêng trước. */
  function no(ctx, R, cx, cy, s, pal, alpha, lt) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var th = 1 + Math.sin(lt * 1.3) * 0.025;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    [-1, 1].forEach(function (sg) {
      ctx.save();
      ctx.scale(sg * th, 1 / th);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 0.45, -s * 0.75, s * 1.1, -s * 0.55, s * 0.98, -s * 0.05);
      ctx.bezierCurveTo(s * 0.92, s * 0.42, s * 0.45, s * 0.42, 0, 0);
      var gr = ctx.createRadialGradient(s * 0.55, -s * 0.2, s * 0.05, s * 0.5, -s * 0.1, s * 0.75);
      gr.addColorStop(0, 'rgb(' + pal[2] + ')');
      gr.addColorStop(0.55, 'rgb(' + pal[1] + ')');
      gr.addColorStop(1, 'rgb(' + pal[0] + ')');
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.strokeStyle = rgba(pal[0], 0.7);
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.stroke();
      // nếp gấp trong quai
      ctx.beginPath();
      ctx.moveTo(s * 0.12, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.28, s * 0.8, -s * 0.1);
      ctx.moveTo(s * 0.12, s * 0.05);
      ctx.quadraticCurveTo(s * 0.5, s * 0.15, s * 0.72, s * 0.15);
      ctx.strokeStyle = rgba(pal[0], 0.4);
      ctx.stroke();
      ctx.restore();
    });
    // nút thắt
    var kw = s * 0.32;
    var kh = s * 0.42;
    var gk = ctx.createLinearGradient(-kw / 2, 0, kw / 2, 0);
    gk.addColorStop(0, 'rgb(' + pal[0] + ')');
    gk.addColorStop(0.45, 'rgb(' + pal[2] + ')');
    gk.addColorStop(1, 'rgb(' + pal[1] + ')');
    ctx.beginPath();
    ctx.ellipse(0, 0, kw / 2, kh / 2, 0, 0, TAU);
    ctx.fillStyle = gk;
    ctx.fill();
    ctx.strokeStyle = rgba(pal[0], 0.75);
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.stroke();
    ctx.restore();
  }

  /** Nơ đủ bộ: hai đuôi rủ chéo xuống + nơ. */
  function noDu(ctx, R, cx, cy, s, pal, alpha, lt, seed) {
    duoiNo(ctx, R, cx - s * 0.05, cy + s * 0.1, PI * 0.62, s * 1.5, s * 0.36, pal, alpha, lt, seed);
    duoiNo(ctx, R, cx + s * 0.05, cy + s * 0.1, PI * 0.38, s * 1.4, s * 0.36, pal, alpha, lt, seed + 1.7);
    no(ctx, R, cx, cy, s, pal, alpha, lt);
  }

  /** Viền ngà satin quanh ảnh: khung ngoài tô gradient ngà-champagne, chỉ hồng mảnh trong, ảnh khoét giữa. */
  function khungNga(ctx, R, ngoai, x, y, w, h, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ngoai(ctx);
    var gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#fffaf4');
    gr.addColorStop(0.45, '#f6e6da');
    gr.addColorStop(0.7, '#fff8f2');
    gr.addColorStop(1, '#ecd2c4');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
  }

  /** Tên đôi trên tấm lụa ngà viền hồng (nền nhiều dải lụa, chữ cần nệm). */
  function tenLua(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 8;
    var h = cap.height + u * 1.8;
    var hinh = boGoc(x - w / 2, y - h / 2, w, h, h / 2);
    S.quang(ctx, R, x, y + u * 0.5, w * 0.8, en * 0.7);
    khungNga(ctx, R, hinh, x - w / 2, y - h / 2, w, h, en * 0.96);
    S.vien(ctx, R, hinh, en * 0.8, 0.35);
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* NƠ LỤA: khung ngà bo góc, nơ lụa hồng lớn đậu giữa mép trên, hai đuôi nơ rủ chéo phất phơ qua hai bên mép trên. */
    'no-lua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var h = P ? W * 0.82 * 1.32 : H * 0.72;
      var w = P ? W * 0.82 : h * 1.42;
      var x = W / 2 - w / 2;
      var y = (P ? H * 0.17 : H * 0.17) + (1 - K.easeOut((lt - 0.2) / 1.2)) * u * 3;
      var m = u * 1.8;
      var a = S.hien(lt, dur);
      var ngoai = boGoc(x, y, w, h, u * 1.6);
      var trong = boGoc(x + m, y + m, w - m * 2, h - m * 2, u * 0.8);
      S.quang(ctx, R, W / 2, y + h / 2 + u, Math.max(w, h) * 0.95, a);
      khungNga(ctx, R, ngoai, x, y, w, h, a);
      S.anh(ctx, R, s.slots[0], trong, x + m, y + m, w - m * 2, h - m * 2, lt, dur, a);
      S.vien(ctx, R, trong, a, 0.4);
      S.vien(ctx, R, ngoai, a * 0.5, 0.25);
      var aNo = Math.min(a, K.easeOut((lt - 0.6) / 0.9));
      var sN = u * (P ? 8 : 7.5);
      // dải ruy băng ôm mép trên khung, nơ đậu giữa
      bang(ctx, R, cong(x - u * 0.5, y + u * 0.2, W / 2, y - u * 0.6, x + w + u * 0.5, y + u * 0.2, 30), u * 2.4, HONG, aNo, lt, 0.2);
      noDu(ctx, R, W / 2, y - u * 0.4, sN, HONG, aNo, lt, 0.3);
    },

    /* RÈM LỤA: ô cửa vòm, hai tấm rèm lụa vén sang hai bên buộc dây ngang hông, diềm rủ trên thanh vàng; tên đôi bên dưới. */
    'rem-lua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.66 : W * 0.38;
      var h = P ? H * 0.52 : H * 0.7;
      var x = W / 2 - w / 2;
      var y = P ? H * 0.13 : H * 0.11;
      var a = S.hien(lt, dur);
      var hinh = vom(x, y, w, h);
      S.quang(ctx, R, W / 2, y + h / 2, h * 0.95, a);
      khungNga(ctx, R, vom(x - u * 1.4, y - u * 1.4, w + u * 2.8, h + u * 2.8), x, y, w, h, a);
      S.anh(ctx, R, s.slots[0], hinh, x, y, w, h, lt, dur, a);
      S.vien(ctx, R, hinh, a, 0.45);
      // rèm: kéo từ giữa ra (mo 0 → 1), tấm rèm lấn vào ảnh tối đa 9% bề ngang ở mép
      var mo = K.easeInOut((lt - 0.3) / 1.6);
      var yThanh = y - u * 2.6;
      var rong = (P ? W * 0.14 : W * 0.12);
      var hong = y + h * 0.6;                                         // chỗ buộc rèm
      [-1, 1].forEach(function (sg) {
        var xNgoai = W / 2 + sg * (w / 2 + rong);
        var xTrong = W / 2 + sg * (w / 2 - w * 0.09 - (1 - mo) * w * 0.41);
        var xBuoc = W / 2 + sg * (w / 2 + rong * 0.2);
        var yDay = y + h + u * 1.4;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(xNgoai, yThanh);
        ctx.lineTo(xTrong, yThanh);
        ctx.quadraticCurveTo(xTrong + (xBuoc - xTrong) * 0.2, yThanh + (hong - yThanh) * 0.6, xBuoc, hong);
        ctx.quadraticCurveTo(xBuoc - sg * rong * 0.25, hong + (yDay - hong) * 0.5, xBuoc - sg * rong * 0.05, yDay);
        ctx.lineTo(xNgoai + sg * u * 0.5, yDay);
        ctx.quadraticCurveTo(xNgoai - sg * rong * 0.1, hong, xNgoai, yThanh);
        ctx.closePath();
        // nếp rèm: gradient ngang lặp sáng tối
        var x0 = Math.min(xNgoai, xTrong);
        var x1 = Math.max(xNgoai, xTrong);
        var gr = ctx.createLinearGradient(x0, 0, x1, 0);
        for (var k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? 'rgb(' + HONG[2] + ')' : 'rgb(' + HONG[1] + ')');
        ctx.fillStyle = gr;
        ctx.fill();
        ctx.strokeStyle = rgba(HONG[0], 0.55);
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.stroke();
        ctx.restore();
        // dây buộc
        bang(ctx, R, cong(xBuoc - sg * u * 2.4, hong - u * 0.4, xBuoc + sg * u * 0.4, hong + u * 0.8, xBuoc + sg * rong * 0.75, hong - u * 0.3, 10), u * 1.1, CHAMP, a, lt, 0.4);
        S.hat(ctx, R, xBuoc + sg * rong * 0.75, hong - u * 0.3, u * 0.9, a, false);
      });
      // thanh treo vàng + diềm rủ ba võng
      ctx.save();
      ctx.globalAlpha = a;
      var tx0 = W / 2 - w / 2 - rong - u * 1.5;
      var tx1 = W / 2 + w / 2 + rong + u * 1.5;
      var gt = ctx.createLinearGradient(0, yThanh - u * 0.5, 0, yThanh + u * 0.5);
      gt.addColorStop(0, '#f6e2b8');
      gt.addColorStop(1, '#b8895a');
      ctx.fillStyle = gt;
      ctx.fillRect(tx0, yThanh - u * 0.45, tx1 - tx0, u * 0.9);
      [tx0, tx1].forEach(function (tx) {
        ctx.beginPath();
        ctx.arc(tx, yThanh, u * 0.9, 0, TAU);
        ctx.fill();
      });
      ctx.restore();
      for (var v = 0; v < 3; v++) {
        var vx0 = tx0 + (tx1 - tx0) * v / 3;
        var vx1 = tx0 + (tx1 - tx0) * (v + 1) / 3;
        bang(ctx, R, cong(vx0, yThanh + u * 0.4, (vx0 + vx1) / 2, yThanh + u * (P ? 5 : 5.5), vx1, yThanh + u * 0.4, 18), u * 2.2, v === 1 ? CHAMP : HONG, a, lt, 0.25 + v);
      }
      tenLua(ctx, R, W / 2, P ? H * 0.8 : H * 0.905, lt, dur, 1.5);
    },

    /* VẮT CHÉO: hai khung lụa (khổ dọc chồng trên dưới); dải lụa lượn phía sau, ruy băng vắt chéo qua góc ngoài + nơ nhỏ. */
    'vat-cheo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.74 : W * 0.355;
      var h = P ? H * 0.35 : H * 0.66;
      var o = P ? [[0.5, 0.265], [0.5, 0.735]] : [[0.285, 0.5], [0.715, 0.5]];
      // dải lụa lượn phía sau cả hai khung
      var aN = S.hien(lt, dur);
      var p = [];
      for (var i = 0; i <= 40; i++) {
        var t = i / 40;
        var sg = Math.sin(t * TAU * 1.2 + lt * 0.4) * (P ? W : H) * 0.12;
        p.push(P ? W / 2 + sg : W * (0.02 + t * 0.96), P ? H * (0.02 + t * 0.96) : H / 2 + sg);
      }
      bang(ctx, R, p, u * 3.4, CHAMP, aN * 0.9, lt, 0.15);
      s.slots.forEach(function (slot, j) {
        var tre = j * 0.2;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = o[j][0] * W;
        var cy = o[j][1] * H + (1 - K.easeOut((lt - 0.2 - tre) / 1.2)) * u * 3;
        var goc = (j ? 1 : -1) * 0.018 + Math.sin(lt * 0.5 + j * 2) * 0.004;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(goc);
        var m = u * 1.5;
        var ngoai = boGoc(-w / 2, -h / 2, w, h, u * 1.2);
        var trong = boGoc(-w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2, u * 0.6);
        S.quang(ctx, R, 0, u, Math.max(w, h) * 1.05, a);
        khungNga(ctx, R, ngoai, -w / 2, -h / 2, w, h, a);
        S.anh(ctx, R, slot, trong, -w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2, lt, dur, a);
        S.vien(ctx, R, trong, a, 0.4);
        // ruy băng vắt chéo góc ngoài (khung 1: góc dưới trái, khung 2: góc trên phải)
        var sx = j ? 1 : -1;
        var sy = j ? -1 : 1;
        var d = Math.min(w, h) * 0.24;
        var gx = sx * w / 2;
        var gy = sy * h / 2;
        var aB = Math.min(a, K.easeOut((lt - 0.7 - tre) / 0.8));
        bang(ctx, R, cong(gx - sx * d * 1.25, gy + sy * u * 1.5, gx - sx * d * 0.55, gy - sy * d * 0.55, gx + sx * u * 1.5, gy - sy * d * 1.25, 16), u * 2.2, HONG, aB, lt, 0.2 + j);
        noDu(ctx, R, gx - sx * d * 0.58, gy - sy * d * 0.58, u * 3.4, HONG, aB, lt, j * 2);
        ctx.restore();
      });
    },

    /* DẢI LỤA LƯỢN: ba khung bầu dục viền satin so le, một dải lụa dài uốn lượn luồn phía sau nối ba ảnh. */
    'dai-luon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P ? [[0.36, 0.2], [0.64, 0.5], [0.36, 0.8]] : [[0.19, 0.43], [0.5, 0.57], [0.81, 0.43]];
      var rx = P ? W * 0.28 : W * 0.125;
      var ry = P ? H * 0.124 : H * 0.3;
      var aN = S.hien(lt, dur);
      // dải lụa: đi qua tâm ba khung (nằm sau ảnh), lượn thêm hai đầu ra mép màn
      var p = [];
      for (var i = 0; i <= 60; i++) {
        var t = i / 60;
        var a1 = Math.sin(t * PI * 3 + 0.5 * PI) ;
        var song = Math.sin(lt * 0.6 + t * 6) * u * 1.2;
        p.push(P ? W * (0.5 - 0.14 * a1) + song : W * (-0.02 + t * 1.04), P ? H * (-0.02 + t * 1.04) : H * (0.5 + 0.07 * a1 * -1) + song);
      }
      bang(ctx, R, p, u * 4.2, HONG, aN, lt, 0.11);
      bang(ctx, R, p.map(function (v, k) { return v + (k % 2 ? u * 2.6 : 0); }), u * 2, CHAMP, aN * 0.9, lt + 2, 0.17);
      s.slots.forEach(function (slot, j) {
        var tre = j * 0.18;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = o[j][0] * W;
        var cy = o[j][1] * H + Math.sin(lt * 0.7 + j * 2) * u * 0.4;
        var hinh = bauDuc(cx, cy, rx, ry);
        S.quang(ctx, R, cx, cy + u, Math.max(rx, ry) * 2.2, a);
        // viền satin dày champagne + chuỗi ngọc trai
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + u * 1.3, ry + u * 1.3, 0, 0, TAU);
        var gr = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
        gr.addColorStop(0, 'rgb(' + CHAMP[2] + ')');
        gr.addColorStop(0.5, 'rgb(' + CHAMP[1] + ')');
        gr.addColorStop(1, 'rgb(' + CHAMP[0] + ')');
        ctx.strokeStyle = gr;
        ctx.lineWidth = u * 1.6;
        ctx.stroke();
        ctx.restore();
        S.anh(ctx, R, slot, hinh, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.35);
        ctx.save();
        var n = Math.round(TAU * Math.sqrt((rx * rx + ry * ry) / 2) / (u * 1.3));
        for (var q = 0; q < n; q++) {
          var g = q / n * TAU;
          S.hat(ctx, R, cx + Math.cos(g) * (rx + u * 2.5), cy + Math.sin(g) * (ry + u * 2.5), u * 0.42, a * 0.9, false);
        }
        ctx.restore();
      });
    },

    /* GẤP NẾP: bốn khung viền lụa xếp ly (dải nếp sáng tối chạy vuông góc mép), nơ nhỏ giữa mép trên; lưới 2 × 2. */
    'gap-nep': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.34 : W * 0.3;
      var h = P ? H * 0.33 : H * 0.35;
      var b = u * 2.3;                                                  // bề dày viền nếp
      var PAL = [HONG, CHAMP, TIM, HONG];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.14;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = W * (i % 2 ? (P ? 0.745 : 0.69) : (P ? 0.255 : 0.31));
        var cy = H * (i < 2 ? (P ? 0.25 : 0.255) : (P ? 0.73 : 0.745)) + (1 - K.easeOut((lt - 0.2 - tre) / 1.1)) * u * 2.5;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var pal = PAL[i];
        S.quang(ctx, R, cx, cy + u, Math.max(w, h) * 1.1, a);
        // viền nếp: nền gốc, rồi các nếp sáng / tối xen kẽ (gộp thành hai đường vẽ)
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(x - b, y - b, w + b * 2, h + b * 2);
        ctx.rect(x, y, w, h);
        ctx.fillStyle = 'rgb(' + pal[1] + ')';
        ctx.fill('evenodd');
        var buoc = u * 1.8;
        var song = Math.sin(lt * 0.8 + i) * u * 0.25;
        [[pal[2], 0.5, 0], [pal[0], 0.2, 0.5]].forEach(function (lop) {
          ctx.beginPath();
          // trên + dưới
          for (var xx = x - b + buoc * lop[2]; xx < x + w + b - buoc * 0.5; xx += buoc) {
            ctx.moveTo(xx, y - b);
            ctx.lineTo(xx + buoc * 0.45, y - b);
            ctx.lineTo(xx + buoc * 0.45 + song, y);
            ctx.lineTo(xx + song, y);
            ctx.closePath();
            ctx.moveTo(xx + song, y + h);
            ctx.lineTo(xx + buoc * 0.45 + song, y + h);
            ctx.lineTo(xx + buoc * 0.45, y + h + b);
            ctx.lineTo(xx, y + h + b);
            ctx.closePath();
          }
          // trái + phải
          for (var yy = y + buoc * lop[2]; yy < y + h - buoc * 0.5; yy += buoc) {
            ctx.moveTo(x - b, yy);
            ctx.lineTo(x, yy + song);
            ctx.lineTo(x, yy + buoc * 0.45 + song);
            ctx.lineTo(x - b, yy + buoc * 0.45);
            ctx.closePath();
            ctx.moveTo(x + w, yy + song);
            ctx.lineTo(x + w + b, yy);
            ctx.lineTo(x + w + b, yy + buoc * 0.45);
            ctx.lineTo(x + w, yy + buoc * 0.45 + song);
            ctx.closePath();
          }
          ctx.fillStyle = rgba(lop[0], lop[1]);
          ctx.fill();
        });
        ctx.strokeStyle = rgba(pal[0], 0.6);
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(x - b, y - b, w + b * 2, h + b * 2);
        ctx.restore();
        var hinh = function (g) { g.rect(x, y, w, h); };
        S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.35);
        no(ctx, R, cx, y - b * 0.5, u * 2.6, pal === TIM ? HONG : TIM, Math.min(a, K.easeOut((lt - 0.6 - tre) / 0.7)), lt + i);
      });
    },

    /* HỘP QUÀ: năm ảnh như năm hộp quà — ruy băng dọc + ngang lệch về một góc (tránh mặt), nơ ở chỗ giao. */
    'hop-qua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.27, 0.165], [0.73, 0.165], [0.5, 0.5], [0.27, 0.835], [0.73, 0.835]]
        : [[0.19, 0.28], [0.5, 0.28], [0.81, 0.28], [0.345, 0.73], [0.655, 0.73]];
      var w = P ? W * 0.42 : W * 0.26;
      var h = P ? H * 0.24 : H * 0.39;
      var PAL = [HONG, CHAMP, TIM, CHAMP, HONG];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = K.easeOut((lt - 0.2 - tre) / 1.1);
        var cx = o[i][0] * W;
        var cy = o[i][1] * H - (1 - v) * u * 3;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var hinh = boGoc(x, y, w, h, u * 0.9);
        S.quang(ctx, R, cx, cy + u, Math.max(w, h) * 1.1, a);
        S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.45);
        var aB = Math.min(a, K.easeOut((lt - 0.5 - tre) / 0.8));
        var pal = PAL[i];
        var lech = i % 2 ? 1 : -1;
        var bx = cx + lech * w * 0.36;                                   // ruy băng dọc gần mép trái / phải
        var by = y + h * 0.84;                                           // ruy băng ngang gần mép dưới
        ctx.save();
        ctx.beginPath();
        hinh(ctx);
        ctx.clip();
        bang(ctx, R, [bx, y - u, bx, by, bx, y + h + u], u * 1.7, pal, aB, lt, 0, false);
        bang(ctx, R, [x - u, by, bx, by, x + w + u, by], u * 1.7, pal, aB, lt + 1, 0, false);
        ctx.restore();
        noDu(ctx, R, bx, by, u * (P ? 3.2 : 2.9), pal, aB, lt, i);
      });
    },

    /* RÈM TREO: sáu ảnh treo bằng nơ dưới các dải lụa rủ võng giữa những chiếc ghim ngọc trai. */
    'rem-treo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var hang = P ? [0.06, 0.375, 0.69] : [0.07, 0.535];
      var moi = P ? 2 : 3;
      var w = P ? W * 0.4 : W * 0.25;
      var h = P ? H * 0.235 : H * 0.355;
      var aD = S.hien(lt, dur);
      hang.forEach(function (hy, k) {
        var y0 = hy * H;
        // ghim: hai mép màn + giữa các ảnh; lụa rủ võng giữa từng cặp ghim
        var ghim = [W * 0.02];
        for (var j = 0; j < moi; j++) ghim.push(P ? W * (j ? 0.73 : 0.27) : W * (0.2 + j * 0.3));
        ghim.push(W * 0.98);
        for (var q = 0; q < ghim.length - 1; q++) {
          var mx = (ghim[q] + ghim[q + 1]) / 2;
          var vong = (ghim[q + 1] - ghim[q]) * 0.12 + Math.sin(lt * 0.7 + q + k) * u * 0.4;
          bang(ctx, R, cong(ghim[q], y0, mx, y0 + vong * 2, ghim[q + 1], y0, 16), u * 2.4, (q + k) % 2 ? CHAMP : HONG, aD, lt, 0.2 + q);
        }
        for (j = 0; j < moi; j++) {
          var i = k * moi + j;
          var slot = s.slots[i];
          if (!slot) continue;
          var tre = 0.15 + i * 0.1;
          var a = S.hien(lt, dur, tre);
          if (a <= 0.01) continue;
          var cx = ghim[j + 1];
          var goc = Math.sin(lt * 0.9 + i * 1.7) * 0.012 + (1 - K.easeOut((lt - 0.1 - tre) / 1.3)) * 0.06 * (i % 2 ? 1 : -1);
          ctx.save();
          ctx.translate(cx, y0);
          ctx.rotate(goc);
          var yy = u * 2.6;
          var m = u * 1.1;
          var ngoai = boGoc(-w / 2, yy, w, h, u * 0.9);
          var trong = boGoc(-w / 2 + m, yy + m, w - m * 2, h - m * 2, u * 0.5);
          // dây lụa từ ghim xuống mép khung
          bang(ctx, R, [0, 0, 0, yy + u * 0.5], u * 0.9, CHAMP, a, lt, 0);
          S.quang(ctx, R, 0, yy + h / 2 + u, Math.max(w, h) * 1.05, a);
          khungNga(ctx, R, ngoai, -w / 2, yy, w, h, a);
          S.anh(ctx, R, slot, trong, -w / 2 + m, yy + m, w - m * 2, h - m * 2, lt, dur, a);
          S.vien(ctx, R, trong, a, 0.35);
          no(ctx, R, 0, yy, u * 2.4, (i % 2 ? TIM : HONG), a, lt + i);
          ctx.restore();
          // ghim ngọc trai
          ctx.save();
          S.hat(ctx, R, cx, y0, u * 1, aD, false);
          ctx.restore();
        }
      });
    }
  };

  S.dinh('lua-mem', {
    effect: 'lua-mem',
    sang: true,
    mau: [RUOU, HONG_BONG, NGA_RGB],
    nen: ['#fbf3ee', '#f7e8e2', '#f2dcd6'],
    layouts: LAYOUTS,
    theme: {
      ink: '#5c2436',
      inkSoft: '#7d4353',
      accent: '#b07856',
      accentDeep: '#5c2436',
      line: '176, 104, 122',
      metal: [[0, '#8a3a52'], [0.42, '#5c2436'], [0.7, '#9a5068'], [1, '#6e2c42']],
      shine: '255, 246, 240',
      textGlow: 'rgba(255, 250, 247, .95)',
      textHalo: 'rgba(255, 247, 243, .92)',
      paper: '#fffaf6',
      paperStroke: 'rgba(150, 90, 104, .3)',
      printRadius: 0.6,
      blank: '#f4e2dc',
      blankLine: '176, 104, 122',
      blankText: '124, 67, 83',
      blankLabel: '124, 67, 83',
      shadow: 'rgba(120, 60, 76, .38)',
      shadowAlpha: 0.45,
      portraitShadowAlpha: 0.45,
      mark: 'heart',
      portrait: 'arch',
      vignette: '247, 236, 230',
      wash: '251, 242, 238'
    }
  });
})(window);
