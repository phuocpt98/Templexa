/*
 * Mẫu slide ảnh cưới "Nghìn Lẻ Một Đêm" (ngan-le) — bản slide ảnh của màn thông tin cùng tên. Nền (trời đêm sa mạc lam
 * ngọc, thành cổ mái vòm củ hành, tường + vòm cung Ba Tư nhiều múi, đèn lồng đồng chiếu đốm sao, rèm voan) + chuyển cảnh
 * (khói thần vàng phụt từ đèn thần, cuộn xoắn ốc phủ kín màn rồi tan thành mưa bụi vàng) là effect của màn thông tin.
 *
 * Mẫu NỀN TỐI: viền khung phát quang vàng đồng. Bảy bố cục lấy KIẾN TRÚC + ĐỒ VẬT BA TƯ làm ý chính — vòm củ hành, đèn
 * thần, đèn đồng chạm lỗ, mashrabiya, sao tám cánh, thảm bay; vàng kim, đồng thau, lam ngọc, điểm hồng ngọc:
 *   vom-cu-hanh  1 ảnh  ảnh trong ô cửa vòm củ hành, khung chữ nhật (alfiz) ôm vòm, sao tám cánh ở hai góc vai, trăng
 *                       lưỡi liềm trên chóp; tên đôi bên dưới
 *   den-than     1 ảnh  đèn thần đồng thau dưới đáy, làn khói vàng uốn lượn từ vòi lên thành đám mây ôm ảnh bầu dục
 *   doi-den      2 ảnh  đôi đèn lồng đồng thau treo xích (ảnh là ô kính), chạm lỗ hai đầu, chiếu đốm sao quay quanh
 *                       (khổ dọc: so le trên dưới)
 *   ba-vom       3 ảnh  dãy ba vòm củ hành (giữa cao hơn), cột vàng mũ cột chạm, chân tường gạch zellige
 *   mashrabiya   4 ảnh  tấm bình phong gỗ lưới mashrabiya (sao tám cánh khoét rỗng), bốn ô cửa vòm nhọn mở ra ảnh
 *   sao-tam      5 ảnh  ảnh lớn trong sao tám cánh giữa, bốn sao nhỏ ở bốn góc, dây vàng nối tâm (khổ dọc: góc trên/dưới)
 *   tham-bay     6 ảnh  tấm thảm bay bồng bềnh: viền hoa văn thoi vàng hồng ngọc, tua hai đầu phất phơ, sáu ô ảnh 3 × 2
 *                       (khổ dọc 2 × 3)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Lưới mashrabiya là MẪU LẶP (pattern) vẽ sẵn theo R.u: gỗ có lỗ sao khoét trong suốt → nền đêm nhìn xuyên qua.
 * ⚠️ Đèn đung đưa / thảm bồng bềnh = biến đổi CẢ món đồ (ảnh theo cùng), góc rất nhỏ; ảnh vẫn drawCover nên không méo.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '240, 192, 112';
  var DONG = '200, 130, 50';
  var KEM = '255, 240, 210';
  var HONG_NGOC = '#a8183c';
  var LAM_NGOC = '#0d4a4e';

  /* ───────────── hình ───────────── */

  /**
   * Ô cửa vòm củ hành: thân chữ nhật rộng w, vai ở y + w·0.78, phình ra hai bên rồi thu nhọn lên chóp (cx, y). Trả hàm vẽ
   * đường (không beginPath) để dùng làm hình cắt / viền / lỗ khoét evenodd.
   */
  function cuHanh(cx, y, w, h) {
    var r = w / 2;
    var ys = y + w * 0.8;
    var yb = ys - w * 0.2;                                              // chỗ phình rộng nhất (1,12 × nửa bề ngang)
    return function (g) {
      g.moveTo(cx - r, y + h);
      g.lineTo(cx - r, ys);
      g.bezierCurveTo(cx - r, ys - w * 0.08, cx - r * 1.12, yb + w * 0.08, cx - r * 1.12, yb);
      g.bezierCurveTo(cx - r * 1.12, yb - w * 0.3, cx - r * 0.12, y + w * 0.24, cx, y);
      g.bezierCurveTo(cx + r * 0.12, y + w * 0.24, cx + r * 1.12, yb - w * 0.3, cx + r * 1.12, yb);
      g.bezierCurveTo(cx + r * 1.12, yb + w * 0.08, cx + r, ys - w * 0.08, cx + r, ys);
      g.lineTo(cx + r, y + h);
      g.closePath();
    };
  }

  /** Vòm nhọn (hai cung bán kính = bề ngang gặp nhau ở chóp) — ô cửa mashrabiya. */
  function vomNhon(cx, y, w, h) {
    var r = w / 2;
    var ys = y + w * 0.87;
    return function (g) {
      g.moveTo(cx - r, y + h);
      g.lineTo(cx - r, ys);
      g.arc(cx + r, ys, w, PI, PI + PI / 3);
      g.arc(cx - r, ys, w, -PI / 3, 0);
      g.lineTo(cx + r, y + h);
      g.closePath();
    };
  }

  /** Sao tám cánh (hai hình vuông chồng xoay 45°) tâm (cx, cy), bán kính đỉnh r, xoay a0. */
  function sao8(cx, cy, r, a0) {
    var p = [];
    var ri = r * 0.765;
    for (var i = 0; i < 16; i++) {
      var g = (a0 || 0) - PI / 2 + i * PI / 8;
      var rr = i % 2 ? ri : r;
      p.push(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr);
    }
    return S.daGiac(p);
  }

  /** Viền vàng đồng hai lượt (nét đồng dày + chỉ kem mảnh) theo hình `ve`. */
  function chiVang(ctx, R, ve, alpha, day) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1.5, R.u * (day || 0.3));
    ctx.strokeStyle = '#c99440';
    ctx.stroke();
    ctx.lineWidth = Math.max(1, R.u * (day || 0.3) * 0.33);
    ctx.strokeStyle = 'rgba(255, 238, 190, .85)';
    ctx.stroke();
    ctx.restore();
  }

  /** Đốm sao vàng nhỏ (sao tám cánh đặc) — đèn lồng chiếu lên tường, nhấp nháy theo nhịp riêng. */
  function domSao(ctx, R, x, y, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    sao8(x, y, r)(ctx);
    ctx.fill();
  }

  /** Vòng đốm sao quay chậm quanh (cx, cy) — chùm sao đèn đồng chiếu ra. */
  function vongSao(ctx, R, cx, cy, rx, ry, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgb(' + VANG + ')';
    for (var i = 0; i < so; i++) {
      var h = K.hash(seed + i * 2.9);
      var g = i / so * TAU + lt * 0.08 + h * 0.4;
      var k = 0.85 + h * 0.3;
      var n = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(lt * (1 + h) + i * 1.7), 2);
      domSao(ctx, R, cx + Math.cos(g) * rx * k, cy + Math.sin(g) * ry * k, u * (0.35 + h * 0.4), alpha * 0.55 * n);
    }
    ctx.restore();
  }

  /** Trăng lưỡi liềm vàng nhỏ ở (x, y), bán kính r (khoét bằng destination-out trên lớp riêng thì tốn — vẽ hai cung). */
  function trangLiem(ctx, R, x, y, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f6d690';
    ctx.beginPath();
    ctx.arc(x, y, r, PI * 0.25, PI * 1.75, false);
    ctx.arc(x + r * 0.45, y - r * 0.05, r * 0.78, PI * 1.62, PI * 0.38, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Mẫu lặp lưới MASHRABIYA: gỗ nâu sẫm, mỗi ô khoét một sao tám cánh + bốn góc khoét phần tư hình tròn, mép lỗ chỉ vàng. */
  function maLuoi(ctx, R) {
    var k = Math.round(R.u * 10);
    if (R.maLuoi && R.maLuoi.k === k) return R.maLuoi.p;
    var T = Math.max(24, Math.round(R.u * 4.2));
    var c = K.makeCanvas(T, T);
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, T, T);
    gr.addColorStop(0, '#4a2c16');
    gr.addColorStop(1, '#2e1a0c');
    g.fillStyle = gr;
    g.fillRect(0, 0, T, T);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    sao8(T / 2, T / 2, T * 0.34)(g);
    [[0, 0], [T, 0], [0, T], [T, T]].forEach(function (q) {
      g.moveTo(q[0] + T * 0.17, q[1]);
      g.arc(q[0], q[1], T * 0.17, 0, TAU);
    });
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(220, 170, 90, .55)';
    g.lineWidth = Math.max(1, T * 0.03);
    g.beginPath();
    sao8(T / 2, T / 2, T * 0.34)(g);
    g.stroke();
    R.maLuoi = { k: k, p: ctx.createPattern(c, 'repeat') };
    return R.maLuoi.p;
  }

  /** Đệm tối dưới tên đôi (nền có vòm + đèn + sao dày, chữ kem cần nền lặng). */
  function tenDem(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = K.enter(lt, tre - 0.2, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var w = R.portrait ? R.W * 0.95 : R.W * 0.62;
      ctx.save();
      ctx.globalAlpha = en * 0.8;
      ctx.translate(x, y);
      ctx.scale(1, 0.2);
      ctx.drawImage(R.dem, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Lối vào: món đồ hạ xuống `u·2.5` trong 1,1 giây. */
  function ha(R, lt, tre) {
    return (1 - K.easeOut((lt - 0.2 - (tre || 0)) / 1.1)) * R.u * 2.5;
  }

  /** Ảnh trong ô vòm củ hành + viền vàng hai lớp + quầng; (cx, y, w, h) như cuHanh. Hộp ảnh rộng hơn w để phủ phần phình. */
  function vomAnh(ctx, R, slot, cx, y, w, h, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var hinh = cuHanh(cx, y, w, h);
    S.quang(ctx, R, cx, y + h * 0.5, Math.max(w, h) * 1.05, a * 0.7);
    S.anh(ctx, R, slot, hinh, cx - w * 0.62, y, w * 1.24, h, lt, dur, a);
    S.vien(ctx, R, hinh, a, 0.55);
    chiVang(ctx, R, cuHanh(cx, y - u * 1.3, w + u * 2.2, h + u * 1.3), a, 0.26);
    // nụ chóp + trăng liềm trên chóp
    trangLiem(ctx, R, cx, y - u * 3.1, u * 1.1, a);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* VÒM CỦ HÀNH: ảnh trong ô cửa vòm củ hành, khung alfiz ôm vòm, sao tám cánh ở hai vai; tên đôi bên dưới. */
    'vom-cu-hanh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var w = P ? W * 0.6 : W * 0.29;
      var h = P ? H * 0.56 : H * 0.7;
      var cx = W / 2;
      var y = (P ? H * 0.085 : H * 0.115) - ha(R, lt, 0);
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      // khung alfiz: chữ nhật ôm vòm, góc vai mỗi bên một sao tám cánh vàng viền hồng ngọc
      var m = u * 3.4;
      var ax0 = cx - w * 0.62 - m;
      var ax1 = cx + w * 0.62 + m;
      var ay0 = y - u * 4.5;
      var ay1 = y + h + u * 1.2;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = 'rgba(8, 30, 34, .75)';
      ctx.beginPath();
      ctx.rect(ax0, ay0, ax1 - ax0, ay1 - ay0);
      cuHanh(cx, y - u * 1.3, w + u * 2.2, h + u * 1.3)(ctx);
      ctx.fill('evenodd');
      ctx.restore();
      chiVang(ctx, R, function (g) { g.rect(ax0, ay0, ax1 - ax0, ay1 - ay0); }, a, 0.3);
      chiVang(ctx, R, function (g) { g.rect(ax0 + u * 0.8, ay0 + u * 0.8, ax1 - ax0 - u * 1.6, ay1 - ay0 - u * 1.6); }, a, 0.12);
      [ax0 + m * 1.15, ax1 - m * 1.15].forEach(function (x, i) {
        var sy = ay0 + m * 1.3;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = HONG_NGOC;
        ctx.beginPath();
        sao8(x, sy, m * 0.75, lt * 0.15 * (i ? 1 : -1))(ctx);
        ctx.fill();
        ctx.restore();
        chiVang(ctx, R, sao8(x, sy, m * 0.75, lt * 0.15 * (i ? 1 : -1)), a, 0.16);
      });
      vomAnh(ctx, R, slot, cx, y, w, h, lt, dur, a);
      vongSao(ctx, R, cx, y + h * 0.5, (ax1 - ax0) * 0.7, h * 0.62, lt, a * K.smooth((lt - 0.8) / 1), 14, slot.index * 3 + 1);
      tenDem(ctx, R, W / 2, P ? H * 0.74 : H * 0.925, lt, dur, 1.4);
    },

    /* ĐÈN THẦN: đèn thần đồng thau dưới đáy, khói vàng uốn lượn từ vòi lên thành đám mây ôm ảnh bầu dục. */
    'den-than': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var cx = W / 2;
      var rx = P ? W * 0.36 : W * 0.19;
      var ry = P ? H * 0.25 : H * 0.34;
      var cy = P ? H * 0.36 : H * 0.4;
      var lw = P ? W * 0.42 : W * 0.25;                                 // bề ngang đèn
      var lx = P ? W * 0.44 : W * 0.45;
      var ly = P ? H * 0.8 : H * 0.89;                                   // đáy đèn
      var aD = S.hien(lt, dur) * K.smooth((lt - 0.05) / 0.5);
      var a = S.hien(lt, dur, 0.5);
      // đèn thần
      denThan(ctx, R, lx, ly, lw, aD);
      // khói: dải cụm khói từ vòi lên mép dưới đám mây, đi tới đâu hiện tới đó
      var vx = lx + lw * 0.62;
      var vy = ly - lw * 0.3;
      var lenK = K.easeInOut((lt - 0.25) / 1.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 26; i++) {
        var k = i / 25;
        if (k > lenK) break;
        var x = vx + (cx + rx * 0.35 - vx) * k + Math.sin(k * 7 - lt * 1.6) * u * 2.2 * (1 - k * 0.5);
        var y = vy + (cy + ry * 0.92 - vy) * K.smooth(k);
        var d = u * (2 + k * 4.5);
        ctx.globalAlpha = aD * 0.35 * (1 - k * 0.3);
        ctx.drawImage(R.khoi, x - d, y - d, d * 2, d * 2);
      }
      ctx.restore();
      // đám mây khói ôm ảnh: cụm khói xoay chậm quanh mép bầu dục
      if (a > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var j = 0; j < 22; j++) {
          var g = j / 22 * TAU + lt * 0.12;
          var dd = u * (4 + 2.5 * K.hash(j + slot.index));
          var kk = 1.02 + 0.06 * Math.sin(lt * 0.9 + j * 1.3);
          ctx.globalAlpha = a * 0.28;
          ctx.drawImage(R.khoi, cx + Math.cos(g) * rx * kk - dd, cy + Math.sin(g) * ry * kk - dd, dd * 2, dd * 2);
        }
        ctx.restore();
      }
      var hinh = function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
      S.anh(ctx, R, slot, hinh, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a);
      S.vien(ctx, R, hinh, a, 0.6);
      S.saoVien(ctx, R, cx, cy, rx * 1.15, ry * 1.1, lt, slot.index * 5 + 2, a, 7);
    },

    /* ĐÔI ĐÈN ĐỒNG: đôi đèn lồng đồng thau treo xích, ảnh là ô kính, chạm lỗ hai đầu, chiếu đốm sao quay quanh. */
    'doi-den': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var o = P
        ? [[0.3, 0.13, 0.46, 0.33], [0.7, 0.53, 0.46, 0.33]]             // [cx, đỉnh thân, w (phần W), h (phần H)]
        : [[0.3, 0.25, 0.25, 0.6], [0.7, 0.25, 0.25, 0.6]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        denLong(ctx, R, slot, c[0] * W, c[1] * H, c[2] * W, c[3] * H, lt, dur, i * 0.2, i);
      });
    },

    /* BA VÒM: dãy ba vòm củ hành (giữa cao hơn), cột vàng mũ cột chạm, chân tường gạch zellige; khổ dọc một trên hai dưới. */
    'ba-vom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.06, 0.54, 0.4], [0.27, 0.53, 0.37, 0.37], [0.73, 0.53, 0.37, 0.37]]   // [cx, đỉnh, w (phần W), h (phần H)]
        : [[0.5, 0.09, 0.24, 0.75], [0.2, 0.22, 0.2, 0.62], [0.8, 0.22, 0.2, 0.62]];
      var aC = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.5);
      // cột vàng giữa các vòm (khổ ngang) — thân cột + mũ cột + chân
      if (!P && aC > 0.01) {
        [0.35, 0.65].forEach(function (f) {
          var x = f * W;
          var y0 = H * 0.3;
          var y1 = H * 0.84;
          ctx.save();
          ctx.globalAlpha = aC;
          var gr = ctx.createLinearGradient(x - u, 0, x + u, 0);
          gr.addColorStop(0, '#8a5a20');
          gr.addColorStop(0.5, '#f0c878');
          gr.addColorStop(1, '#8a5a20');
          ctx.fillStyle = gr;
          ctx.fillRect(x - u * 0.7, y0, u * 1.4, y1 - y0);
          ctx.fillRect(x - u * 1.6, y0 - u * 1.2, u * 3.2, u * 1.2);
          ctx.fillRect(x - u * 1.3, y0 - u * 2, u * 2.6, u * 0.8);
          ctx.fillRect(x - u * 1.6, y1 - u * 0.4, u * 3.2, u * 1.2);
          ctx.restore();
        });
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        vomAnh(ctx, R, slot, c[0] * W, c[1] * H - ha(R, lt, tre), c[2] * W, c[3] * H, lt, dur, a);
      });
      // chân tường: dải gạch zellige sao tám cánh lam ngọc / vàng / hồng ngọc
      if (aC > 0.01) {
        var yz = P ? H * 0.925 : H * 0.865;
        var hz = u * 2.6;
        ctx.save();
        ctx.globalAlpha = aC;
        ctx.fillStyle = 'rgba(8, 30, 34, .85)';
        ctx.fillRect(W * 0.05, yz, W * 0.9, hz);
        var mau = [LAM_NGOC, '#d4a24a', HONG_NGOC];
        var n = Math.floor(W * 0.9 / hz);
        for (var k = 0; k < n; k++) {
          ctx.fillStyle = mau[k % 3];
          ctx.beginPath();
          sao8(W * 0.05 + (k + 0.5) * W * 0.9 / n, yz + hz / 2, hz * 0.42)(ctx);
          ctx.fill();
        }
        ctx.restore();
        chiVang(ctx, R, function (g) { g.rect(W * 0.05, yz, W * 0.9, hz); }, aC, 0.16);
      }
    },

    /* MASHRABIYA: tấm bình phong gỗ lưới sao tám cánh, bốn ô cửa vòm nhọn mở ra ảnh (khổ dọc 2 × 2). */
    'mashrabiya': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var px = P ? W * 0.05 : W * 0.06;
      var py = P ? H * 0.06 : H * 0.07;
      var pw = W - px * 2;
      var ph = H - py * 2;
      var cot = P ? 2 : 4;
      var hang = P ? 2 : 1;
      var gx = u * 2.6;
      var ow = (pw - gx * (cot + 1)) / cot;
      var oh = (ph - gx * (hang + 1) - u * 2) / hang;
      var aP = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.5);
      var o = [];
      for (var i = 0; i < 4; i++) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        o.push([px + gx + c * (ow + gx) + ow / 2, py + gx + u * 2 + r * (oh + gx)]);
      }
      if (aP > 0.01) {
        ctx.save();
        ctx.globalAlpha = aP;
        ctx.beginPath();
        ctx.rect(px, py, pw, ph);
        o.forEach(function (q) { vomNhon(q[0], q[1], ow, oh)(ctx); });
        ctx.fillStyle = maLuoi(ctx, R);
        ctx.fill('evenodd');
        ctx.restore();
        chiVang(ctx, R, function (g) { g.rect(px, py, pw, ph); }, aP, 0.34);
        chiVang(ctx, R, function (g) { g.rect(px + u * 0.9, py + u * 0.9, pw - u * 1.8, ph - u * 1.8); }, aP, 0.12);
      }
      s.slots.forEach(function (slot, i) {
        var q = o[i];
        var tre = 0.2 + i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var hinh = vomNhon(q[0], q[1], ow, oh);
        S.anh(ctx, R, slot, hinh, q[0] - ow / 2, q[1], ow, oh, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.45);
        chiVang(ctx, R, hinh, a, 0.2);
      });
    },

    /* SAO TÁM CÁNH: ảnh lớn trong sao tám cánh giữa, bốn sao nhỏ ở bốn góc, dây vàng nối tâm. */
    'sao-tam': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.5, 0.38], [0.25, 0.145, 0.19], [0.75, 0.145, 0.19], [0.25, 0.855, 0.19], [0.75, 0.855, 0.19]]   // [cx, cy, r (phần W)]
        : [[0.5, 0.5, 0.215], [0.14, 0.27, 0.095], [0.86, 0.27, 0.095], [0.14, 0.73, 0.095], [0.86, 0.73, 0.095]];
      var aD = S.hien(lt, dur, 0.2) * K.smooth((lt - 0.6) / 0.8);
      // dây vàng nối tâm với bốn sao góc (vẽ trước, nằm dưới ảnh)
      if (aD > 0.01) {
        ctx.save();
        ctx.globalAlpha = aD * 0.7;
        ctx.strokeStyle = '#c99440';
        ctx.lineWidth = Math.max(1, u * 0.16);
        ctx.setLineDash([u * 0.8, u * 0.6]);
        ctx.lineDashOffset = -lt * u * 1.2;
        ctx.beginPath();
        for (var k = 1; k < 5; k++) {
          ctx.moveTo(o[0][0] * W, o[0][1] * H);
          ctx.lineTo(o[k][0] * W, o[k][1] * H);
        }
        ctx.stroke();
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var r = c[2] * W;
        var cx = c[0] * W;
        var cy = c[1] * H - ha(R, lt, tre);
        var hinh = sao8(cx, cy, r, PI / 8);
        S.quang(ctx, R, cx, cy, r * 2.1, a * 0.7);
        // nền sao ngoài hồng ngọc / lam ngọc, viền vàng
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = i ? LAM_NGOC : HONG_NGOC;
        ctx.beginPath();
        sao8(cx, cy, r + u * 1.6, PI / 8)(ctx);
        ctx.fill();
        ctx.restore();
        chiVang(ctx, R, sao8(cx, cy, r + u * 1.6, PI / 8), a, 0.24);
        S.anh(ctx, R, slot, hinh, cx - r, cy - r, r * 2, r * 2, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.5);
        if (!i) vongSao(ctx, R, cx, cy, r * 1.3, r * 1.3, lt, a * K.smooth((lt - 0.8) / 1), 16, slot.index * 7);
      });
    },

    /* THẢM BAY: tấm thảm bay bồng bềnh, viền hoa văn thoi vàng hồng ngọc, tua hai đầu phất phơ, sáu ô ảnh (khổ dọc 2 × 3). */
    'tham-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var tw = P ? W * 0.84 : W * 0.8;
      var th = P ? H * 0.78 : H * 0.8;
      var cx = W / 2;
      var bob = Math.sin(lt * 0.9) * u * 0.8;
      var cy = H / 2 + bob - ha(R, lt, 0) * 0.6;
      var x0 = cx - tw / 2;
      var y0 = cy - th / 2;
      var vb = u * 2.8;                                                  // bề rộng dải viền
      var aT = S.hien(lt, dur) * K.smooth((lt - 0.05) / 0.5);
      if (aT > 0.01) {
        ctx.save();
        ctx.globalAlpha = aT;
        // bóng thảm bay hắt xuống (mờ, lệch dưới)
        ctx.fillStyle = 'rgba(0, 10, 14, .35)';
        ctx.fillRect(x0 + u * 2, y0 + u * 4 - bob * 0.5, tw, th);
        // tua: hai đầu theo chiều dài thảm (khổ ngang: trái phải; khổ dọc: trên dưới), sợi phất phơ theo sóng
        ctx.strokeStyle = '#e6c27a';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.beginPath();
        var n = 26;
        for (var k = 0; k <= n; k++) {
          var f = k / n;
          var song = Math.sin(lt * 2.2 + f * 9) * u * 0.5;
          if (P) {
            var xt = x0 + u + (tw - u * 2) * f;
            ctx.moveTo(xt, y0); ctx.lineTo(xt + song, y0 - u * 2.2);
            ctx.moveTo(xt, y0 + th); ctx.lineTo(xt - song, y0 + th + u * 2.2);
          } else {
            var yt = y0 + u + (th - u * 2) * f;
            ctx.moveTo(x0, yt); ctx.lineTo(x0 - u * 2.2, yt + song);
            ctx.moveTo(x0 + tw, yt); ctx.lineTo(x0 + tw + u * 2.2, yt - song);
          }
        }
        ctx.stroke();
        // nền thảm: viền hồng ngọc + lòng lam ngọc sẫm
        ctx.fillStyle = HONG_NGOC;
        ctx.fillRect(x0, y0, tw, th);
        var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(tw, th) * 0.6);
        gr.addColorStop(0, '#125a5c');
        gr.addColorStop(1, '#082c30');
        ctx.fillStyle = gr;
        ctx.fillRect(x0 + vb, y0 + vb, tw - vb * 2, th - vb * 2);
        // hoa văn thoi vàng chạy quanh dải viền
        ctx.fillStyle = '#e0b060';
        var buoc = vb * 1.25;
        var dt = function (x, y) {
          ctx.moveTo(x, y - vb * 0.3); ctx.lineTo(x + vb * 0.3, y); ctx.lineTo(x, y + vb * 0.3); ctx.lineTo(x - vb * 0.3, y); ctx.closePath();
        };
        ctx.beginPath();
        for (var x = x0 + vb / 2; x < x0 + tw; x += buoc) {
          dt(x, y0 + vb / 2);
          dt(x, y0 + th - vb / 2);
        }
        for (var y = y0 + vb / 2 + buoc; y < y0 + th - buoc / 2; y += buoc) {
          dt(x0 + vb / 2, y);
          dt(x0 + tw - vb / 2, y);
        }
        ctx.fill();
        ctx.restore();
        chiVang(ctx, R, function (g) { g.rect(x0, y0, tw, th); }, aT, 0.2);
        chiVang(ctx, R, function (g) { g.rect(x0 + vb, y0 + vb, tw - vb * 2, th - vb * 2); }, aT, 0.16);
      }
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var m = u * 2;
      var fx = x0 + vb + m;
      var fy = y0 + vb + m;
      var cw = (tw - vb * 2 - m * (cot + 1)) / cot;
      var ch = (th - vb * 2 - m * (hang + 1)) / hang;
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var tre = 0.2 + i * 0.08;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = fx + c * (cw + m);
        var y = fy + r * (ch + m);
        // ô ảnh vạt bốn góc (kiểu khung thảm Ba Tư)
        var v = Math.min(cw, ch) * 0.08;
        var p = [x + v, y, x + cw - v, y, x + cw, y + v, x + cw, y + ch - v, x + cw - v, y + ch, x + v, y + ch, x, y + ch - v, x, y + v];
        var hinh = S.daGiac(p);
        S.anh(ctx, R, slot, hinh, x, y, cw, ch, lt, dur, a);
        chiVang(ctx, R, hinh, a, 0.2);
      });
    }
  };

  /**
   * Đèn thần đồng thau, đáy ở (x, yDay), rộng w (thân + vòi + quai): thân dẹt nửa bầu dục, vòi cong vươn phải, quai trái,
   * nắp có núm, đế tròn. Gradient đồng + vệt sáng.
   */
  function denThan(ctx, R, x, yDay, w, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var h = w * 0.42;
    var cy = yDay - h * 0.42;
    var gr = ctx.createLinearGradient(x - w * 0.4, cy - h, x + w * 0.3, yDay);
    gr.addColorStop(0, '#ffe7a8');
    gr.addColorStop(0.35, '#d9a246');
    gr.addColorStop(0.75, '#8a5418');
    gr.addColorStop(1, '#5a3410');
    ctx.save();
    ctx.globalAlpha = alpha;
    S.quang(ctx, R, x, cy, w * 1.4, 0.6);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gr;
    ctx.strokeStyle = 'rgba(70, 40, 10, .7)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    // đế
    ctx.beginPath();
    ctx.ellipse(x, yDay - h * 0.06, w * 0.17, h * 0.08, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // thân + vòi (một đường liền)
    ctx.beginPath();
    ctx.moveTo(x - w * 0.34, cy);
    ctx.bezierCurveTo(x - w * 0.34, cy + h * 0.42, x + w * 0.2, cy + h * 0.46, x + w * 0.3, cy + h * 0.05);
    ctx.bezierCurveTo(x + w * 0.4, cy - h * 0.1, x + w * 0.5, cy - h * 0.55, x + w * 0.64, cy - h * 0.62);
    ctx.lineTo(x + w * 0.62, cy - h * 0.5);
    ctx.bezierCurveTo(x + w * 0.5, cy - h * 0.38, x + w * 0.38, cy - h * 0.12, x + w * 0.26, cy - h * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // quai trái
    ctx.lineWidth = Math.max(2, w * 0.035);
    ctx.strokeStyle = '#b07a2c';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.32, cy - h * 0.02);
    ctx.bezierCurveTo(x - w * 0.56, cy - h * 0.12, x - w * 0.52, cy + h * 0.38, x - w * 0.26, cy + h * 0.26);
    ctx.stroke();
    // nắp + núm
    ctx.fillStyle = gr;
    ctx.strokeStyle = 'rgba(70, 40, 10, .7)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    ctx.ellipse(x - w * 0.04, cy - h * 0.05, w * 0.2, h * 0.16, 0, PI, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - w * 0.04, cy - h * 0.26, w * 0.035, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // vệt sáng thân
    ctx.strokeStyle = 'rgba(255, 245, 210, .6)';
    ctx.lineWidth = Math.max(1, w * 0.012);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.24, cy + h * 0.06);
    ctx.quadraticCurveTo(x - w * 0.1, cy + h * 0.2, x + w * 0.08, cy + h * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Đèn lồng đồng thau treo xích: xích từ mép trên màn xuống nóc, nóc vòm củ hành nhỏ có chóp, thân lục giác dẹt (ảnh
   * trong ô kính), dải đồng chạm lỗ ở vai và chân thân, chóp dưới. Đung đưa quanh đầu xích; chiếu vòng đốm sao.
   */
  function denLong(ctx, R, slot, cx, y, w, h, lt, dur, tre, i) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var noc = w * 0.32;                                                // cao nóc
    var yNoc = y - noc;
    ctx.save();
    ctx.translate(cx, 0);
    ctx.rotate(Math.sin(lt * 0.8 + i * 2.1) * 0.012);
    ctx.translate(-cx, -ha(R, lt, tre));
    vongSao(ctx, R, cx, y + h / 2, w * 1.0, h * 0.75, lt, a * K.smooth((lt - 0.8 - tre) / 1), 16, slot.index * 3 + i);
    S.quang(ctx, R, cx, y + h * 0.5, Math.max(w, h) * 1.1, a);
    // xích: các mắt bầu dục xen dọc / ngang
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#c99440';
    ctx.lineWidth = Math.max(1.5, u * 0.18);
    for (var yy = yNoc - u * 1.2; yy > -u * 2; yy -= u * 1.3) {
      ctx.beginPath();
      if (Math.round(yy / (u * 1.3)) % 2) ctx.ellipse(cx, yy, u * 0.35, u * 0.75, 0, 0, TAU);
      else ctx.ellipse(cx, yy, u * 0.12, u * 0.75, 0, 0, TAU);
      ctx.stroke();
    }
    // nóc: vòm củ hành nhỏ + chóp
    var gr = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, '#6a4012');
    gr.addColorStop(0.4, '#f0c878');
    gr.addColorStop(0.65, '#c08a34');
    gr.addColorStop(1, '#5a3410');
    ctx.fillStyle = gr;
    ctx.beginPath();
    cuHanh(cx, yNoc, w * 0.62, noc + u * 0.2)(ctx);
    ctx.fill();
    ctx.fillRect(cx - w * 0.36, y - u * 0.6, w * 0.72, u * 1.2);
    ctx.beginPath();
    ctx.arc(cx, yNoc - u * 0.5, u * 0.6, 0, TAU);
    ctx.fill();
    // chóp dưới
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, y + h);
    ctx.lineTo(cx + w * 0.22, y + h);
    ctx.lineTo(cx, y + h + w * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, y + h + w * 0.2, u * 0.55, 0, TAU);
    ctx.fill();
    ctx.restore();
    // thân lục giác dẹt: ảnh là ô kính
    var p = [cx - w * 0.3, y, cx + w * 0.3, y, cx + w / 2, y + h * 0.2, cx + w / 2, y + h * 0.8, cx + w * 0.3, y + h, cx - w * 0.3, y + h, cx - w / 2, y + h * 0.8, cx - w / 2, y + h * 0.2];
    var hinh = S.daGiac(p);
    S.anh(ctx, R, slot, hinh, cx - w / 2, y, w, h, lt, dur, a);
    // dải đồng chạm lỗ ở vai + chân thân (trong hình cắt)
    ctx.save();
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.globalAlpha = a;
    var bh = h * 0.075;
    [y, y + h - bh].forEach(function (yb) {
      ctx.fillStyle = gr;
      ctx.fillRect(cx - w / 2, yb, w, bh);
      ctx.fillStyle = 'rgba(255, 220, 140, .9)';
      for (var x = cx - w / 2 + bh * 0.6; x < cx + w / 2; x += bh * 0.9) {
        ctx.beginPath();
        sao8(x, yb + bh / 2, bh * 0.28)(ctx);
        ctx.fill();
      }
    });
    ctx.restore();
    S.vien(ctx, R, hinh, a, 0.55);
    chiVang(ctx, R, hinh, a, 0.22);
    ctx.restore();
  }

  S.dinh('ngan-le', {
    effect: 'ngan-le',
    mau: [VANG, DONG, KEM],
    nen: ['#041a20', '#06262c', '#0a1c22'],
    setup: function (R) {
      R.dem = K.radialSprite(128, [[0, 'rgba(4, 18, 22, .88)'], [0.55, 'rgba(4, 18, 22, .55)'], [1, 'rgba(4, 18, 22, 0)']]);
      R.khoi = K.radialSprite(64, [[0, 'rgba(255, 220, 140, .9)'], [0.35, 'rgba(240, 180, 90, .45)'], [1, 'rgba(200, 130, 50, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fff8ea',
      inkSoft: '#ecdcbc',
      accent: '#f0c070',
      accentDeep: '#f0c98a',
      line: '230, 190, 110',
      metal: [[0, '#fff3d0'], [0.35, '#f0c070'], [0.65, '#c8893a'], [1, '#fff8ea']],
      shine: '255, 240, 210',
      textGlow: 'rgba(240, 180, 90, .42)',
      textHalo: 'rgba(4, 18, 22, .92)',
      paper: '#0a2a2e',
      paperStroke: 'rgba(240, 192, 112, .5)',
      printRadius: 0.4,
      blank: '#0c3034',
      blankLine: '240, 192, 112',
      blankText: '255, 248, 234',
      blankLabel: '236, 220, 188',
      shadow: 'rgba(0, 8, 10, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'arch',
      vignette: '2, 12, 16',
      wash: '8, 34, 40'
    }
  });
})(window);
