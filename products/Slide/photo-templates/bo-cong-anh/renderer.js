/*
 * Mẫu slide ảnh cưới "Bồ Công Anh Ánh Sao" (bo-cong-anh) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu slide ảnh
 * 2026-11-04). Nền (đêm xanh lục thẫm, trời sao, đồi cỏ, hai cụm bồ công anh phát sáng) + chuyển cảnh (cơn gió thổi trụi
 * hoa rồi hoa mọc lại) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Nền TỐI: viền ảnh phát quang vàng ấm + quầng xanh ngọc. Bảy bố cục lấy BỒ CÔNG ANH làm ý chính:
 *   qua-cau     1 ảnh  ảnh tròn là nhuỵ của một quả cầu bông lớn, tơ toả quanh, vài hạt rời bông bay theo gió + tên đôi
 *   hat-du      1 ảnh  một hạt dù khổng lồ: chùm tơ xoè như chiếc dù, cuống mảnh treo ảnh tròn bên dưới, lơ lửng + tên đôi
 *   doi-bong    2 ảnh  đôi bông bồ công anh, hai cuống bắt chéo nhau dưới chân
 *   ba-hat      3 ảnh  ba hạt dù mang ảnh tròn bay lên so le
 *   dong-co     4 ảnh  bốn ô vòm đứng giữa đồng cỏ đêm, ngọn cỏ mọc che chân ảnh, đom đóm bay
 *   bong-no     5 ảnh  năm ảnh tròn xoè ra như năm cánh quanh một nhuỵ bông sáng, tơ toả giữa các cánh
 *   gio-thoi    6 ảnh  sáu hạt dù nghiêng theo gió bay so le hai hàng, vệt gió mờ lướt qua
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Tơ bông vẽ gộp MỘT path cho mọi sợi (một lần stroke), đốm sáng đầu sợi là sprite R.hat — giữ mỗi khung < 5 ms.
 * ⚠️ Hạt dù nghiêng theo gió = chỉ xoay chùm tơ + cuống; ảnh tròn luôn đứng thẳng (xoay ảnh = mặt người nghiêng).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '255, 214, 140';
  var NGOC = '110, 226, 196';
  var KEM = '255, 250, 230';

  /** Phần lẻ của x (0..1). */
  function le(x) { return x - Math.floor(x); }

  /* ── Tơ bông, hạt dù, cuống, cỏ ──────────────────────────────────────── */

  /**
   * Chùm tơ: n sợi toả từ tâm (cx, cy) trong góc a0..a1, từ bán kính r0 ra r1 (sợi dài ngắn theo hash), đầu sợi xoè ô dù nhỏ
   * và một đốm sáng. mo (0..1) = sợi đang mọc dài ra; tơ khẽ rung theo lt.
   */
  function chumTo(ctx, R, cx, cy, r0, r1, a0, a1, n, lt, alpha, seed, mo) {
    if (alpha <= 0.01 || mo <= 0.01) return;
    var u = R.u;
    var tips = [];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var h = K.hash(seed + i * 1.37);
      var g = a0 + (a1 - a0) * (n > 1 ? (i + 0.5 * h) / n : 0.5) + Math.sin(lt * 0.9 + i * 1.3 + seed) * 0.018;
      var ca = Math.cos(g);
      var sa = Math.sin(g);
      var rr = r0 + (r1 - r0) * (0.78 + 0.22 * K.hash(seed + i * 2.11)) * mo;
      var tx = cx + ca * rr;
      var ty = cy + sa * rr;
      ctx.moveTo(cx + ca * r0, cy + sa * r0);
      ctx.lineTo(tx, ty);
      // ô dù đầu sợi: năm nan ngắn xoè ra ngoài
      var L = u * 0.62 * mo;
      for (var k = -2; k <= 2; k++) {
        var gk = g + k * 0.3;
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + Math.cos(gk) * L, ty + Math.sin(gk) * L);
      }
      tips.push(tx, ty, i);
    }
    ctx.strokeStyle = 'rgba(' + KEM + ', ' + (0.48 * alpha).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    for (var j = 0; j < tips.length; j += 3) {
      var nh = 0.6 + 0.4 * Math.sin(lt * (1.1 + K.hash(seed + tips[j + 2]) * 1.4) + tips[j + 2] * 2.3);
      S.hat(ctx, R, tips[j], tips[j + 1], u * (0.32 + 0.22 * nh) * mo, alpha * (0.45 + 0.4 * nh));
    }
    ctx.restore();
  }

  /**
   * Một hạt dù: chùm tơ xoè ở (x, y), cuống thẳng dài `cuong` thòng xuống theo hướng `goc` (0 = thẳng đứng), tơ dài L.
   * Trả về toạ độ đầu dưới của cuống (chỗ treo ảnh / quả hạt).
   */
  function hatDu(ctx, R, x, y, cuong, L, goc, lt, alpha, seed, n) {
    var bx = x - Math.sin(goc) * cuong;
    var by = y + Math.cos(goc) * cuong;
    if (alpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(' + KEM + ', ' + (0.5 * alpha).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, R.u * 0.1);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();
      // chùm tơ hướng lên (ngược chiều cuống), xoè ~150°
      var up = goc - Math.PI / 2;
      chumTo(ctx, R, x, y, R.u * 0.2, L, up - 1.3, up + 1.3, n || 26, lt, alpha, seed, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, x, y, R.u * 0.9, alpha, true);
      ctx.restore();
    }
    return [bx, by];
  }

  /** Hạt dù nhỏ trang trí (không ảnh): chùm tơ + cuống + quả hạt sáng. */
  function hatNho(ctx, R, x, y, s, goc, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var b = hatDu(ctx, R, x, y, s * 1.3, s, goc, lt, alpha, seed, 11);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    S.hat(ctx, R, b[0], b[1], R.u * 0.4, alpha);
    ctx.restore();
  }

  /** Mấy hạt rời bông bay theo gió từ điểm (x0, y0) về hướng (dx, dy); chu kỳ lặp tính thẳng từ lt. */
  function hatBay(ctx, R, x0, y0, dx, dy, so, lt, alpha, seed) {
    var u = R.u;
    for (var k = 0; k < so; k++) {
      var p = le(lt * 0.085 + K.hash(seed + k * 3.1));
      var x = x0 + dx * p + Math.sin(p * 7 + k) * u * 1.6;
      var y = y0 + dy * p + Math.sin(p * 9 + k * 2) * u * 1.2;
      hatNho(ctx, R, x, y, u * (1.1 + 0.6 * K.hash(seed + k)), 0.25 + Math.sin(p * 6 + k) * 0.15, lt, alpha * Math.sin(p * Math.PI), seed + k * 5);
    }
  }

  /** Cuống bồ công anh: đường cong mảnh từ (x0, y0) xuống (x1, y1), uốn `cong`; thân tối + gân sáng. */
  function cuong(ctx, R, x0, y0, x1, y1, cong, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var mx = (x0 + x1) / 2 + cong;
    var my = (y0 + y1) / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.strokeStyle = 'rgba(20, 70, 58, .9)';
    ctx.lineWidth = Math.max(1.5, u * 0.42);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + NGOC + ', .35)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.stroke();
    ctx.restore();
  }

  /** Dải cỏ ở chân (x0..x1, gốc y), ngọn cao tới h, lay theo gió; một path tô tối + viền ngọn sáng nhạt. */
  function co(ctx, R, x0, x1, y, h, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var n = Math.max(6, Math.round((x1 - x0) / (u * 0.9)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var bx = x0 + (x1 - x0) * (i + K.hash(seed + i)) / n;
      var hh = h * (0.45 + 0.55 * K.hash(seed + i * 1.9));
      var lac = Math.sin(lt * 1.1 + bx * 0.01 + i) * u * 0.6 + (K.hash(seed + i * 3.3) - 0.5) * u * 2;
      var w = u * (0.22 + 0.18 * K.hash(seed + i * 4.7));
      ctx.moveTo(bx - w, y);
      ctx.quadraticCurveTo(bx + lac * 0.3, y - hh * 0.55, bx + lac, y - hh);
      ctx.quadraticCurveTo(bx + lac * 0.3 + w * 0.6, y - hh * 0.5, bx + w, y);
      ctx.closePath();
    }
    ctx.fillStyle = 'rgb(6, 34, 30)';
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + NGOC + ', .16)';
    ctx.lineWidth = Math.max(1, u * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  /** Đom đóm: vài đốm sáng vàng trôi lững lờ trong hộp (x, y, w, h). */
  function domDom(ctx, R, x, y, w, h, so, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var px = x + w * le(K.hash(seed + i) + Math.sin(lt * 0.2 + i) * 0.04);
      var py = y + h * le(K.hash(seed + i * 2.3) + Math.sin(lt * 0.27 + i * 1.7) * 0.06);
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.2 + K.hash(seed + i * 5) * 1.5) + i * 2), 2);
      S.hat(ctx, R, px, py, R.u * (0.5 + 0.5 * nh), alpha * (0.3 + 0.7 * nh));
    }
    ctx.restore();
  }

  /** Tên đôi trên một lớp nệm tối mờ (nền có cụm hoa sáng ở chân khung, không lót thì chữ lẫn vào hoa). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var rx = R.portrait ? R.W * 0.48 : R.W * 0.3;
      var ry = R.u * 4.2;
      ctx.save();
      ctx.globalAlpha = en;
      ctx.translate(x, y);
      ctx.scale(rx / ry, 1);
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      rg.addColorStop(0, 'rgba(2, 18, 18, .86)');
      rg.addColorStop(0.6, 'rgba(2, 18, 18, .62)');
      rg.addColorStop(1, 'rgba(2, 18, 18, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  /** Ảnh tròn treo dưới một hạt dù: tâm ảnh (cx, cy) bán kính r, cuống dài `dai`, tơ dài L, nghiêng gió `goc`. */
  function duAnh(ctx, R, slot, cx, cy, r, dai, L, goc, lt, dur, a, seed, n) {
    var top = cy - r;
    hatDu(ctx, R, cx + Math.sin(goc) * dai, top - Math.cos(goc) * dai, dai, L, goc, lt, a, seed, n);
    S.khung(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.8);
  }

  var LAYOUTS = {
    /* QUẢ CẦU: ảnh tròn là nhuỵ của quả cầu bông lớn, cuống cong xuống góc dưới, vài hạt rời bông bay theo gió. */
    'qua-cau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var cx = W / 2 + Math.sin(lt * 0.5) * R.u * 0.3;
      var cy = P ? H * 0.38 : H * 0.44;
      var r = P ? W * 0.3 : H * 0.3;
      var mo = K.easeInOut((lt - 0.2) / 1.6);
      cuong(ctx, R, cx - r * 0.45, cy + r * 0.85, P ? W * 0.16 : W * 0.2, H * 1.02, -r * 0.5, a);
      chumTo(ctx, R, cx, cy, r * 0.96, r * 1.36, 0, TAU, 72, lt, a, s.slots[0].index * 7, mo);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.9);
      hatBay(ctx, R, cx + r * 1.1, cy - r * 0.5, P ? W * 0.35 : W * 0.45, -cy * 0.8, 6, lt, a * mo, 11);
      tenNem(ctx, R, W / 2, H * (P ? 0.8 : 0.925), lt, dur, 1.4);
    },

    /* HẠT DÙ: một hạt bồ công anh khổng lồ — chùm tơ xoè như chiếc dù, cuống mảnh treo ảnh tròn, lơ lửng trôi nhẹ. */
    'hat-du': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.3 : H * 0.22;
      var cx = W / 2 + Math.sin(lt * 0.4) * u * 1.2;
      var cy = (P ? H * 0.52 : H * 0.62) + Math.sin(lt * 0.7) * u * 0.6;
      var goc = Math.sin(lt * 0.4 + 0.6) * 0.06;
      duAnh(ctx, R, s.slots[0], cx, cy, r, P ? H * 0.055 : H * 0.075, P ? W * 0.38 : H * 0.27, goc, lt, dur, a, s.slots[0].index * 5, 54);
      hatBay(ctx, R, W * 0.1, H * 0.7, W * 0.3, -H * 0.5, 3, lt, a, 21);
      hatBay(ctx, R, W * 0.68, H * 0.75, W * 0.3, -H * 0.55, 3, lt, a, 37);
      tenNem(ctx, R, W / 2, H * (P ? 0.8 : 0.925), lt, dur, 1.6);
    },

    /* ĐÔI BÔNG: hai quả cầu bông có ảnh, hai cuống bắt chéo nhau dưới chân; khổ dọc so le trên dưới. */
    'doi-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.22 : H * 0.23;
      var pos = P ? [[W * 0.36, H * 0.26], [W * 0.64, H * 0.58]] : [[W * 0.31, H * 0.42], [W * 0.69, H * 0.42]];
      var day = P ? [[W * 0.46, H * 1.02], [W * 0.54, H * 1.02]] : [[W * 0.56, H * 1.02], [W * 0.44, H * 1.02]];
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        var cx = pos[i][0] + Math.sin(lt * 0.5 + i * 2) * R.u * 0.4;
        var cy = pos[i][1];
        cuong(ctx, R, cx, cy + r * 0.9, day[i][0], day[i][1], (i ? 1 : -1) * r * (P ? 0.5 : 0.3), a);
      });
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        var cx = pos[i][0] + Math.sin(lt * 0.5 + i * 2) * R.u * 0.4;
        var cy = pos[i][1];
        var mo = K.easeInOut((lt - 0.3 - i * 0.2) / 1.5);
        chumTo(ctx, R, cx, cy, r * 0.96, r * 1.3, 0, TAU, 56, lt, a, slot.index * 7 + i, mo);
        S.khung(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.8);
      });
    },

    /* BA HẠT: ba hạt dù mang ảnh tròn bay lên so le, nghiêng nhẹ theo gió. */
    'ba-hat': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.19 : H * 0.165;
      var pos = P ? [[0.32, 0.29], [0.68, 0.55], [0.32, 0.81]] : [[0.2, 0.62], [0.5, 0.52], [0.8, 0.62]];
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.18);
        var cx = W * pos[i][0] + Math.sin(lt * 0.45 + i * 2.1) * u * 0.8;
        var cy = H * pos[i][1] - K.easeOut((lt - i * 0.15) / 2.2) * u * 3 + u * 3 + Math.sin(lt * 0.8 + i) * u * 0.4;
        var goc = Math.sin(lt * 0.5 + i * 1.7) * 0.07;
        duAnh(ctx, R, slot, cx, cy, r, P ? H * 0.035 : H * 0.05, P ? W * 0.16 : H * 0.15, goc, lt, dur, a, slot.index * 5 + i, 28);
      });
    },

    /* ĐỒNG CỎ: bốn ô vòm đứng giữa đồng cỏ đêm, ngọn cỏ che chân ảnh (dưới mặt người), đom đóm bay. */
    'dong-co': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.38 : W * 0.19;
      var h = P ? H * 0.31 : H * 0.56;
      domDom(ctx, R, 0, H * 0.05, W, H * 0.9, 14, lt, S.hien(lt, dur) * 0.8, 9);
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.14);
        var cx = P ? W * (i % 2 ? 0.72 : 0.28) : W * (0.14 + i * 0.24);
        var cy = P ? H * (i < 2 ? 0.27 : 0.65) + (i % 2 ? H * 0.025 : 0) : H * (0.47 + (i % 2 ? 0.035 : 0));
        var lift = (1 - K.easeOut((lt - 0.2 - i * 0.14) / 1.2)) * u * 2;
        cy += lift;
        var hinh = function (g) { K.archPath(g, cx, cy, w, h); };
        S.khung(ctx, R, slot, hinh, cx - w / 2, cy - h / 2, w, h, lt, dur, a, 0.8);
        // cỏ mọc che 1/6 chân ảnh
        co(ctx, R, cx - w * 0.68, cx + w * 0.68, cy + h / 2 + u * 0.4, h * 0.25, lt, a, slot.index * 3 + i);
        hatNho(ctx, R, cx + w * (i % 2 ? -0.5 : 0.5), cy - h * 0.48, u * 1.6, 0.2, lt, a * 0.9, i * 13);
      });
    },

    /* BÔNG NỞ: năm ảnh tròn xoè ra như năm cánh quanh nhuỵ bông sáng, tơ toả giữa các cánh. */
    'bong-no': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = P ? H * 0.47 : H * 0.5;
      var rx = P ? W * 0.31 : H * 0.44;
      var ry = P ? W * 0.33 : H * 0.29;
      var r = P ? W * 0.17 : H * 0.15;
      var a0 = S.hien(lt, dur);
      var mo = K.easeInOut((lt - 0.2) / 1.4);
      chumTo(ctx, R, cx, cy, u * 1.2, Math.max(rx, ry) * 1.05, 0, TAU, 60, lt, a0, 17, mo);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.quang(ctx, R, cx, cy, u * 10, a0);
      S.hat(ctx, R, cx, cy, u * 2.2, a0, true);
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.12);
        var g = -Math.PI / 2 + i * TAU / 5 + Math.sin(lt * 0.25) * 0.02;
        var k = 0.35 + 0.65 * K.easeOut((lt - 0.25 - i * 0.12) / 1.3);
        var x = cx + Math.cos(g) * rx * k;
        var y = cy + Math.sin(g) * ry * k;
        S.khung(ctx, R, slot, S.tron(x, y, r), x - r, y - r, r * 2, r * 2, lt, dur, a, 0.7);
      });
    },

    /* GIÓ THỔI: sáu hạt dù mang ảnh nghiêng theo gió, bay so le hai hàng; vệt gió mờ lướt qua. */
    'gio-thoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.15 : H * 0.115;
      var a0 = S.hien(lt, dur);
      // vệt gió: vài đường cong mảnh trôi ngang
      if (a0 > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, u * 0.12);
        for (var v = 0; v < 4; v++) {
          var p = le(lt * 0.12 + v * 0.27);
          var y = H * (0.18 + v * 0.22);
          var x = -W * 0.3 + p * W * 1.4;
          ctx.strokeStyle = 'rgba(' + NGOC + ', ' + (0.16 * a0 * Math.sin(p * Math.PI)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + W * 0.1, y - u * 2, x + W * 0.18, y + u * 2, x + W * 0.28, y - u);
          ctx.stroke();
        }
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.1);
        var cx;
        var cy;
        if (P) {
          var cot = i % 2;
          cx = W * (cot ? 0.7 : 0.3);
          cy = H * ((cot ? 0.3 : 0.24) + Math.floor(i / 2) * 0.27);
        } else {
          cx = W * (0.1 + i * 0.16);
          cy = H * (i % 2 ? 0.69 : 0.42);
        }
        cx += Math.sin(lt * 0.6 + i * 1.3) * u * 0.8 + K.easeOut((lt - i * 0.1) / 2.4) * u * 2 - u;
        cy += Math.sin(lt * 0.9 + i * 0.7) * u * 0.5;
        var goc = 0.24 + Math.sin(lt * 0.7 + i * 1.1) * 0.06;
        duAnh(ctx, R, slot, cx, cy, r, P ? H * 0.03 : H * 0.04, P ? W * 0.13 : H * 0.11, goc, lt, dur, a, slot.index * 5 + i, 22);
      });
    }
  };

  S.dinh('bo-cong-anh', {
    effect: 'bo-cong-anh',
    mau: [VANG, NGOC, KEM],
    nen: ['#04161a', '#06221f', '#0a2a24'],
    layouts: LAYOUTS,
    theme: {
      ink: '#f6fbf4',
      inkSoft: '#d6e8dc',
      accent: '#ffe0a0',
      accentDeep: '#ffeec4',
      line: '230, 214, 150',
      metal: [[0, '#fffbea'], [0.34, '#ffe3a0'], [0.64, '#c8f0dc'], [1, '#fff6d8']],
      shine: '255, 248, 220',
      textGlow: 'rgba(120, 230, 190, .38)',
      textHalo: 'rgba(4, 20, 22, .92)',
      paper: '#0c2a26',
      paperStroke: 'rgba(230, 214, 150, .5)',
      printRadius: 0.5,
      blank: '#0e2c28',
      blankLine: '230, 214, 150',
      blankText: '240, 250, 236',
      blankLabel: '214, 232, 220',
      shadow: 'rgba(2, 12, 12, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '2, 14, 14',
      wash: '6, 30, 28'
    }
  });
})(window);
