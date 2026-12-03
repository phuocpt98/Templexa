/*
 * Mẫu slide ảnh cưới "Lung Linh Bokeh" (lung-linh) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (sảnh tiệc tối, ba lớp đốm bokeh vàng champagne trôi lên) + chuyển cảnh (đốm lao về kết thành trái tim, đập một nhịp
 * rồi nổ bung) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy ĐỐM SÁNG BOKEH + ỐNG KÍNH MÁY ẢNH làm ý chính; tông nâu đen ấm, champagne, hồng đào, trắng ấm:
 *   dom-bokeh   1 ảnh  ảnh trong một đốm bokeh tròn lớn (mép sáng hơn lòng như bokeh thật), đốm nhỏ trôi quanh; tên đôi dưới
 *   tim-bokeh   1 ảnh  ảnh trong khung trái tim, viền tim kết bằng chuỗi đốm bokeh lấp lánh, tim đập khẽ theo nhịp
 *   khau-do     2 ảnh  đôi ống kính: lá khẩu mở dần lộ ảnh trong lỗ khẩu lục giác, vành ống kính khắc số f
 *   day-kep     3 ảnh  dây đèn fairy-light giăng võng, ảnh in viền trắng kẹp bằng kẹp gỗ, đung đưa khẽ (khổ dọc: hai dây)
 *   bon-dom     4 ảnh  bốn đốm bokeh to nhỏ trôi bồng bềnh, mỗi đốm một ảnh
 *   to-ong      5 ảnh  năm đốm bokeh lục giác (dáng lá khẩu) xếp tổ ong: một giữa, bốn quanh
 *   tim-sau     6 ảnh  sáu đốm ảnh tròn xếp trên đường viền trái tim, chuỗi đốm nhỏ nối kín hình tim (đúng ý chuyển cảnh)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Đốm bokeh vẽ bằng ảnh vẽ sẵn (R.bokeh / R.vanhBokeh) với 'lighter' và alpha thấp — nhiều đốm chồng nhau cộng sáng rất
 *    nhanh trên nền tối. Mọi vị trí đốm tính thẳng từ lt + hash(seed), không Math.random().
 * ⚠️ Lá khẩu chỉ là lớp kim loại vẽ ĐÈ quanh lỗ lục giác; ảnh vẫn drawCover trong hộp cố định, lỗ lớn dần không làm méo ảnh.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var CHAMPAGNE = '255, 214, 150';
  var DAO = '255, 168, 128';
  var KEM = '255, 246, 228';
  var SAC = [CHAMPAGNE, DAO, '255, 236, 200', '250, 190, 120'];

  /* ───────────── bokeh ───────────── */

  /** Một đốm bokeh ở (x, y) bán kính r, sắc `mau`, độ sáng `a` (vẽ 'lighter', alpha thấp). */
  function dom(ctx, R, x, y, r, mau, a) {
    if (a <= 0.01 || r < 0.5) return;
    var sp = R.bokeh[mau];
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
  }

  /**
   * Đám đốm bokeh trôi quanh tâm (cx, cy) trong vành bầu dục rx × ry: mỗi đốm trôi chậm theo quỹ đạo riêng (hash theo seed),
   * thở sáng; dùng tô điểm quanh khung ảnh.
   */
  function damDom(ctx, R, cx, cy, rx, ry, lt, seed, alpha, so, co) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var h1 = K.hash(seed + i * 3.7);
      var h2 = K.hash(seed + i * 5.1);
      var g = h1 * TAU + lt * (0.05 + 0.08 * h2) * (i % 2 ? 1 : -1);
      var lech = 0.85 + 0.3 * K.hash(seed + i * 9.3);
      var x = cx + Math.cos(g) * rx * lech;
      var y = cy + Math.sin(g) * ry * lech - Math.sin(lt * 0.3 + i) * u * 0.6;
      var r = u * (co || 1) * (0.5 + 1.6 * K.hash(seed + i * 2.3));
      var tho = 0.55 + 0.45 * Math.sin(lt * (0.8 + h2) + i * 1.9);
      dom(ctx, R, x, y, r, i % 4, alpha * (0.35 + 0.4 * tho));
    }
    ctx.restore();
  }

  /** Mép đốm bokeh quanh ảnh tròn: vành sáng mềm (mép bokeh sáng hơn lòng) — ảnh vẽ sẵn, phóng theo bán kính. */
  function mepBokeh(ctx, R, cx, cy, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    var d = r * 1.24;
    ctx.drawImage(R.vanhBokeh, cx - d, cy - d, d * 2, d * 2);
    ctx.restore();
  }

  /** Đường lục giác tâm (cx, cy) bán kính rh; `quay` = 0 là đỉnh nằm ngang (cạnh trên phẳng). */
  function lucGiac(cx, cy, rh, quay) {
    return function (g) {
      for (var i = 0; i < 6; i++) {
        var a = quay + i / 6 * TAU;
        if (i) g.lineTo(cx + Math.cos(a) * rh, cy + Math.sin(a) * rh);
        else g.moveTo(cx + Math.cos(a) * rh, cy + Math.sin(a) * rh);
      }
      g.closePath();
    };
  }

  /* ───────────── trái tim ───────────── */

  /** Điểm trên đường tim tham số (x = 16 sin³t, y = −(13 cos t − 5 cos 2t − 2 cos 3t − cos 4t)), đơn vị gốc. */
  function tim(t) {
    var s = Math.sin(t);
    return [16 * s * s * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  }

  /** Khung trái tim tâm (cx, cy), một đơn vị = k px (bề ngang 32k, cao ≈ 29k; tâm hộp lệch xuống 2,5k). */
  function timPath(cx, cy, k) {
    return function (g) {
      for (var i = 0; i <= 72; i++) {
        var p = tim(i / 72 * TAU);
        if (i) g.lineTo(cx + p[0] * k, cy + (p[1] - 2.5) * k);
        else g.moveTo(cx + p[0] * k, cy + (p[1] - 2.5) * k);
      }
      g.closePath();
    };
  }

  /** Chuỗi đốm bokeh dọc viền tim (cx, cy, k; `ky` = tỉ lệ dọc nếu khác k): `so` đốm, lấp lánh lệch nhịp, sao bốn cánh xen kẽ. */
  function vienTimBokeh(ctx, R, cx, cy, k, lt, alpha, so, co, ky) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var p = tim(i / so * TAU + lt * 0.02);
      var x = cx + p[0] * k;
      var y = cy + (p[1] - 2.5) * (ky || k);
      var nh = 0.5 + 0.5 * Math.sin(lt * 1.6 + i * 2.3);
      dom(ctx, R, x, y, u * (co || 1) * (0.7 + 0.9 * K.hash(i * 1.7)), i % 3, alpha * (0.35 + 0.45 * nh));
      if (i % 5 === 0) S.hat(ctx, R, x, y, u * (0.3 + 0.5 * Math.pow(nh, 3)), alpha * nh, true);
    }
    ctx.restore();
  }

  /* ───────────── ống kính ───────────── */

  /**
   * Vành ống kính (vẽ sẵn) bán kính ngoài Ro, lòng Ri: kim loại đen bóng nhiều nấc, vành khía bám tay, dãy số f khắc vàng,
   * vạch chia, vệt phản chiếu. Lòng trong suốt.
   */
  function vanhOngKinh(R, Ro, Ri) {
    var u = R.u;
    var khoa = Math.round(Ro) + '|' + Math.round(Ri);
    var bo = R.kinhCache || (R.kinhCache = {});
    if (bo[khoa]) return bo[khoa];
    var D = Math.ceil(Ro * 2 + u * 2);
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    g.translate(D / 2, D / 2);
    var gr = g.createLinearGradient(-Ro, -Ro, Ro, Ro);
    gr.addColorStop(0, '#4a4038');
    gr.addColorStop(0.45, '#17120e');
    gr.addColorStop(1, '#2c241e');
    g.beginPath();
    g.arc(0, 0, Ro, 0, TAU);
    g.arc(0, 0, Ri, 0, TAU, true);
    g.fillStyle = gr;
    g.fill();
    var d = Ro - Ri;
    // các nấc vành
    [[Ri + d * 0.08, 'rgba(255, 220, 170, .25)'], [Ri + d * 0.42, 'rgba(0, 0, 0, .6)'], [Ri + d * 0.44, 'rgba(255, 220, 170, .18)'], [Ro - d * 0.04, 'rgba(255, 220, 170, .3)']].forEach(function (v) {
      g.beginPath();
      g.arc(0, 0, v[0], 0, TAU);
      g.strokeStyle = v[1];
      g.lineWidth = Math.max(1, u * 0.12);
      g.stroke();
    });
    // vành khía bám tay (ngoài)
    var n = Math.round(TAU * Ro / (u * 0.55));
    g.strokeStyle = 'rgba(255, 230, 200, .14)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.beginPath();
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU;
      g.moveTo(Math.cos(a) * (Ro - d * 0.08), Math.sin(a) * (Ro - d * 0.08));
      g.lineTo(Math.cos(a) * (Ro - d * 0.42), Math.sin(a) * (Ro - d * 0.42));
    }
    g.stroke();
    // số f khắc vàng trên nấc trong
    var so = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
    g.fillStyle = 'rgba(' + CHAMPAGNE + ', .85)';
    g.font = '600 ' + Math.max(8, Math.round(d * 0.2)) + 'px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    so.forEach(function (t, j) {
      var a = -PI * 0.85 + j / (so.length - 1) * PI * 0.7;
      g.save();
      g.rotate(a + PI / 2);
      g.fillText(t, 0, -(Ri + d * 0.25));
      g.restore();
      g.beginPath();
      g.moveTo(Math.cos(a) * (Ri + d * 0.38), Math.sin(a) * (Ri + d * 0.38));
      g.lineTo(Math.cos(a) * (Ri + d * 0.41), Math.sin(a) * (Ri + d * 0.41));
      g.strokeStyle = 'rgba(' + CHAMPAGNE + ', .7)';
      g.stroke();
    });
    // vệt phản chiếu
    g.strokeStyle = 'rgba(255, 240, 220, .22)';
    g.lineCap = 'round';
    g.lineWidth = d * 0.12;
    g.beginPath();
    g.arc(0, 0, Ri + d * 0.7, PI * 1.1, PI * 1.38);
    g.stroke();
    bo[khoa] = c;
    return c;
  }

  /**
   * Lá khẩu: sáu lá kim loại phủ lòng ống kính (bán kính Ri) trừ lỗ lục giác bán kính rh (xoay `quay`). Mỗi lá là phần nằm
   * giữa hai tia chéo từ đỉnh lục giác → mép lòng; nét viền lá xoắn nhẹ như lá khẩu thật.
   */
  function laKhau(ctx, R, cx, cy, Ri, rh, quay, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(cx, cy, Ri, 0, TAU);
    lucGiac(cx, cy, rh, quay)(ctx);
    var gr = ctx.createRadialGradient(cx - Ri * 0.3, cy - Ri * 0.3, rh * 0.5, cx, cy, Ri);
    gr.addColorStop(0, '#3a3028');
    gr.addColorStop(1, '#0e0a08');
    ctx.fillStyle = gr;
    ctx.fill('evenodd');
    // mép lá: từ mỗi đỉnh lục giác kéo tiếp theo cạnh tới mép lòng
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = quay + i / 6 * TAU;
      var b = quay + (i + 1) / 6 * TAU;
      var x0 = cx + Math.cos(a) * rh;
      var y0 = cy + Math.sin(a) * rh;
      var dx = Math.cos(b) * rh - Math.cos(a) * rh;
      var dy = Math.sin(b) * rh - Math.sin(a) * rh;
      var L = Math.hypot(dx, dy) || 1;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 - dx / L * Ri * 2, y0 - dy / L * Ri * 2);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Ri, 0, TAU);
    ctx.clip();
    ctx.beginPath();
    for (i = 0; i < 6; i++) {
      var a2 = quay + i / 6 * TAU;
      var b2 = quay + (i + 1) / 6 * TAU;
      var px = cx + Math.cos(a2) * rh;
      var py = cy + Math.sin(a2) * rh;
      var ex = Math.cos(b2) * rh - Math.cos(a2) * rh;
      var ey = Math.sin(b2) * rh - Math.sin(a2) * rh;
      var LL = Math.hypot(ex, ey) || 1;
      ctx.moveTo(px, py);
      ctx.lineTo(px - ex / LL * Ri * 2, py - ey / LL * Ri * 2);
    }
    ctx.strokeStyle = 'rgba(255, 230, 200, .22)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  /* ───────────── tên đôi + ảnh in ───────────── */

  /** Tên đôi trên một lớp nệm tối mềm (nền đốm sáng dày, chữ kem dễ lẫn). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 9;
    var h = cap.height + u * 2.4;
    ctx.save();
    ctx.globalAlpha = en;
    for (var i = 3; i >= 0; i--) {
      K.roundRectPath(ctx, x - w / 2 - i * u * 0.6, y - h / 2 - i * u * 0.6, w + i * u * 1.2, h + i * u * 1.2, h / 2 + i * u * 0.6);
      ctx.fillStyle = 'rgba(16, 10, 6, ' + (i ? 0.16 : 0.5) + ')';
      ctx.fill();
    }
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, h / 2);
    ctx.strokeStyle = 'rgba(' + CHAMPAGNE + ', .35)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    ctx.restore();
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /**
   * Ảnh in viền trắng ngà (kiểu polaroid) treo ở điểm kẹp (px, py), lắc góc `goc` quanh điểm kẹp: thẻ w × h, ảnh trong lề
   * mỏng, lề dưới dày; kẹp gỗ ở đỉnh. Lắc = xoay CẢ thẻ lẫn ảnh (không méo).
   */
  function anhKep(ctx, R, slot, px, py, w, h, goc, lt, dur, tre) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var le = w * 0.05;
    var day = w * 0.16;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(goc);
    S.quang(ctx, R, 0, h * 0.55, Math.max(w, h) * 1.05, a * 0.55);
    // bóng thẻ
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = 'rgba(0, 0, 0, .55)';
    ctx.fillRect(-w / 2 + u * 0.4, u * 0.9, w, h);
    ctx.globalAlpha = a;
    var gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#fbf5ea');
    gr.addColorStop(1, '#efe4d0');
    ctx.fillStyle = gr;
    ctx.fillRect(-w / 2, u * 0.4, w, h);
    ctx.restore();
    var x = -w / 2 + le;
    var y = u * 0.4 + le;
    var iw = w - le * 2;
    var ih = h - le - day;
    S.anh(ctx, R, slot, function (g) { g.rect(x, y, iw, ih); }, x, y, iw, ih, lt, dur, a);
    // kẹp gỗ
    ctx.save();
    ctx.globalAlpha = a;
    var kw = u * 1.1;
    var kh = u * 3.4;
    var gk = ctx.createLinearGradient(-kw / 2, 0, kw / 2, 0);
    gk.addColorStop(0, '#a87a4a');
    gk.addColorStop(0.5, '#d8b07a');
    gk.addColorStop(1, '#9a6c3e');
    ctx.fillStyle = gk;
    K.roundRectPath(ctx, -kw / 2, -kh * 0.45, kw, kh, kw * 0.3);
    ctx.fill();
    ctx.fillStyle = '#7a8088';
    ctx.fillRect(-kw / 2 - u * 0.1, kh * 0.05, kw + u * 0.2, u * 0.35);
    ctx.restore();
    ctx.restore();
  }

  /** Dây đèn fairy-light võng từ (x0, y0) tới (x1, y1), võng sâu `vong`: dây mảnh + bóng đèn nhỏ lấp lánh. Trả hàm y(x). */
  function dayDen(ctx, R, x0, y0, x1, y1, vong, lt, alpha, seed) {
    var u = R.u;
    function yAt(x) {
      var f = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * f + vong * 4 * f * (1 - f);
    }
    if (alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(60, 46, 34, .9)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var x = x0 + (x1 - x0) * i / 40;
        if (i) ctx.lineTo(x, yAt(x));
        else ctx.moveTo(x, yAt(x));
      }
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      var n = Math.round(Math.abs(x1 - x0) / (u * 3.2));
      for (var j = 0; j <= n; j++) {
        var bx = x0 + (x1 - x0) * j / n;
        var by = yAt(bx) + u * 0.35;
        var nh = 0.5 + 0.5 * Math.sin(lt * (1.2 + K.hash(seed + j) * 1.4) + j * 2.1);
        ctx.globalAlpha = alpha * (0.5 + 0.5 * nh);
        ctx.drawImage(R.halo, bx - u * 2.2, by - u * 2.2, u * 4.4, u * 4.4);
        ctx.drawImage(R.hat, bx - u * 0.45, by - u * 0.45, u * 0.9, u * 0.9);
      }
      ctx.restore();
    }
    return yAt;
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* ĐỐM BOKEH: ảnh trong một đốm bokeh tròn lớn (mép sáng hơn lòng), đốm nhỏ trôi quanh, phóng nhẹ lúc lấy nét; tên đôi dưới. */
    'dom-bokeh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.36 : H * 0.33;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.43;
      var a = S.hien(lt, dur);
      // "lấy nét": vào cảnh đốm hơi lớn + mờ rồi co về đúng cỡ
      var net = K.easeOut((lt - 0.2) / 1.4);
      var rr = r * (1.06 - 0.06 * net);
      S.quang(ctx, R, cx, cy, rr * 2.3, a);
      damDom(ctx, R, cx, cy, rr * 1.45, rr * 1.3, lt, s.slots[0].index * 7, a, 14, 1.3);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, rr), cx - rr, cy - rr, rr * 2, rr * 2, lt, dur, a);
      mepBokeh(ctx, R, cx, cy, rr, a * (0.55 + 0.2 * Math.sin(lt * 1.1)));
      S.vien(ctx, R, S.tron(cx, cy, rr), a, 0.6);
      S.saoVien(ctx, R, cx, cy, rr * 1.08, rr * 1.08, lt, s.slots[0].index * 3, a, 7);
      tenNem(ctx, R, W / 2, P ? H * 0.71 : H * 0.905, lt, dur, 1.3);
    },

    /* TIM BOKEH: ảnh trong khung trái tim, viền tim kết bằng chuỗi đốm bokeh lấp lánh, tim đập khẽ hai nhịp mỗi 2,4 giây. */
    'tim-bokeh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var k = P ? W * 0.028 : H * 0.029;
      var cx = W / 2;
      var cy = P ? H * 0.47 : H * 0.5;
      var a = S.hien(lt, dur);
      var q = (lt % 2.4) / 2.4;
      var dap = 1 + 0.018 * (Math.exp(-Math.pow((q - 0.1) / 0.04, 2)) + 0.6 * Math.exp(-Math.pow((q - 0.24) / 0.04, 2)));
      var kk = k * dap * (0.94 + 0.06 * K.easeOut((lt - 0.2) / 1.2));
      // hộp ảnh: bề ngang tim 32k, cao 29k (y −11,9 → 17 lệch 2,5)
      var x = cx - 16 * kk;
      var y = cy - 14.4 * kk;
      S.quang(ctx, R, cx, cy, 36 * kk, a);
      S.anh(ctx, R, s.slots[0], timPath(cx, cy, kk), x, y, 32 * kk, 29 * kk, lt, dur, a);
      S.vien(ctx, R, timPath(cx, cy, kk), a, 0.6);
      vienTimBokeh(ctx, R, cx, cy, kk * 1.06, lt, a * K.smooth((lt - 0.6) / 0.8), 44, P ? 1.1 : 1.2);
    },

    /* KHẨU ĐỘ: đôi ống kính; lá khẩu mở dần lộ ảnh trong lỗ khẩu lục giác, vành ống kính khắc số f, loé sáng thấu kính. */
    'khau-do': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var Ri = P ? W * 0.31 : H * 0.29;
      var Ro = Ri * 1.24;
      s.slots.forEach(function (slot, i) {
        var cx = P ? W / 2 : W * (i ? 0.72 : 0.28);
        var cy = P ? H * (i ? 0.73 : 0.27) : H * 0.5;
        var tre = i * 0.3;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var mo = K.easeInOut((lt - 0.3 - tre) / 1.5);
        var rh = Ri * (0.12 + 0.88 * mo);
        var quay = -PI / 6 * (1 - mo) * 2;
        S.quang(ctx, R, cx, cy, Ro * 2.1, a * 0.8);
        // ảnh trong lỗ khẩu (hộp = vòng tròn lòng, cố định)
        S.anh(ctx, R, slot, lucGiac(cx, cy, rh, quay), cx - Ri, cy - Ri, Ri * 2, Ri * 2, lt, dur, a);
        laKhau(ctx, R, cx, cy, Ri, rh, quay, a);
        var v = vanhOngKinh(R, Ro, Ri * 0.99);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.drawImage(v, cx - v.width / 2, cy - v.height / 2);
        ctx.restore();
        S.vien(ctx, R, lucGiac(cx, cy, rh, quay), a * 0.7, 0.4);
        // loé thấu kính: hai đốm lục giác nhỏ trôi chéo + vệt sáng
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var f = Math.sin(lt * 0.5 + i * 2);
        dom(ctx, R, cx - Ri * 0.45 + f * u, cy - Ri * 0.5, u * 1.6, 2, a * 0.25);
        dom(ctx, R, cx + Ri * 0.3 - f * u, cy + Ri * 0.35, u * 2.4, 1, a * 0.18);
        ctx.restore();
      });
    },

    /* DÂY KẸP ẢNH: dây đèn fairy-light giăng võng, ba ảnh in viền trắng kẹp gỗ đung đưa khẽ. Khổ dọc hai dây (1 + 2). */
    'day-kep': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var al = a * K.smooth((lt - 0.1) / 0.6);
      var o;
      if (P) {
        var y1 = dayDen(ctx, R, -u * 2, H * 0.07, W + u * 2, H * 0.09, H * 0.05, lt, al, 3);
        var y2 = dayDen(ctx, R, -u * 2, H * 0.53, W + u * 2, H * 0.51, H * 0.05, lt, al, 9);
        o = [[W * 0.5, y1(W * 0.5), W * 0.66, H * 0.37], [W * 0.27, y2(W * 0.27), W * 0.42, H * 0.3], [W * 0.73, y2(W * 0.73), W * 0.42, H * 0.3]];
      } else {
        var yy = dayDen(ctx, R, -u * 2, H * 0.1, W + u * 2, H * 0.1, H * 0.12, lt, al, 5);
        o = [[W * 0.5, yy(W * 0.5), W * 0.27, H * 0.66], [W * 0.19, yy(W * 0.19), W * 0.25, H * 0.6], [W * 0.81, yy(W * 0.81), W * 0.25, H * 0.6]];
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = 0.1 + i * 0.18;
        // treo vào: thả từ trên xuống một đoạn ngắn, rồi đung đưa nhỏ dần về nhịp thở
        var roi = 1 - K.easeOut((lt - 0.2 - tre) / 1.1);
        var goc = Math.sin(lt * 1.3 + i * 1.7) * 0.012 + roi * 0.06 * Math.sin(lt * 6 + i);
        anhKep(ctx, R, slot, c[0], c[1] - roi * u * 6, c[2], c[3], goc, lt, dur, tre);
      });
    },

    /* BỐN ĐỐM TRÔI: bốn đốm bokeh to nhỏ trôi bồng bềnh, mỗi đốm một ảnh, mép sáng thở theo nhịp riêng. */
    'bon-dom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // [x, y, bán kính] — x, y phần W/H; bán kính phần H (ngang) hoặc W (dọc). Đã soát: không chạm nhau, không chạm mép.
      var o = P
        ? [[0.42, 0.24, 0.32], [0.74, 0.5, 0.215], [0.3, 0.6, 0.235], [0.66, 0.815, 0.255]]
        : [[0.23, 0.5, 0.29], [0.52, 0.3, 0.2], [0.56, 0.73, 0.185], [0.8, 0.48, 0.25]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var r = c[2] * (P ? W : H);
        var tre = i * 0.15;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = c[0] * W + Math.sin(lt * 0.35 + i * 1.7) * u * 0.6;
        var cy = c[1] * H + Math.sin(lt * 0.45 + i * 2.3) * u * 0.8 + (1 - K.easeOut((lt - 0.2 - tre) / 1.3)) * u * 3;
        S.quang(ctx, R, cx, cy, r * 2.2, a * 0.7);
        S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
        mepBokeh(ctx, R, cx, cy, r, a * (0.45 + 0.2 * Math.sin(lt * 1.2 + i * 2)));
        S.vien(ctx, R, S.tron(cx, cy, r), a, 0.5);
      });
      damDom(ctx, R, W / 2, H / 2, W * 0.46, H * 0.44, lt, s.slots[0].index * 11, S.hien(lt, dur) * 0.8, 12, 1);
    },

    /* TỔ ONG: năm đốm bokeh lục giác (dáng lá khẩu) xếp tổ ong — một giữa, bốn quanh; khổ dọc xoay đứng. */
    'to-ong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var rh = P ? W * 0.245 : H * 0.245;
      var g = 1.07;                                                      // giãn khe giữa các ô
      var quay = P ? PI / 6 : 0;                                         // ngang: cạnh trên phẳng; dọc: đỉnh trên
      var d = P
        ? [[0, 0], [-0.866, -1.5], [0.866, -1.5], [-0.866, 1.5], [0.866, 1.5]]
        : [[0, 0], [-1.5, -0.866], [1.5, -0.866], [-1.5, 0.866], [1.5, 0.866]];
      s.slots.forEach(function (slot, i) {
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var e = K.easeOut((lt - 0.2 - tre) / 1.2);
        var cx = W / 2 + d[i][0] * rh * g * (0.9 + 0.1 * e);
        var cy = H / 2 + d[i][1] * rh * g * (0.9 + 0.1 * e) + Math.sin(lt * 0.5 + i * 1.3) * u * 0.4;
        var hop = rh * (P ? 1 : 0.866);                                  // nửa cạnh hộp ảnh (cắt sát lục giác)
        S.quang(ctx, R, cx, cy, rh * 2.3, a * 0.7);
        S.anh(ctx, R, slot, lucGiac(cx, cy, rh, quay), cx - (P ? hop * 0.866 : rh), cy - (P ? rh : hop), (P ? hop * 0.866 : rh) * 2, (P ? rh : hop) * 2, lt, dur, a);
        // mép bokeh lục giác: hai nét sáng mềm
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineJoin = 'round';
        [[u * 1.6, 0.12], [u * 0.5, 0.35]].forEach(function (l) {
          ctx.beginPath();
          lucGiac(cx, cy, rh * 1.01, quay)(ctx);
          ctx.strokeStyle = 'rgba(' + SAC[i % 4] + ', ' + (l[1] * a * (0.7 + 0.3 * Math.sin(lt * 1.3 + i))).toFixed(3) + ')';
          ctx.lineWidth = l[0];
          ctx.stroke();
        });
        ctx.restore();
        S.vien(ctx, R, lucGiac(cx, cy, rh, quay), a, 0.45);
      });
      damDom(ctx, R, W / 2, H / 2, P ? W * 0.5 : W * 0.38, P ? H * 0.42 : H * 0.48, lt, s.slots[0].index * 13, S.hien(lt, dur) * 0.7, 10, 0.9);
    },

    /* TIM SÁU ĐỐM: sáu ảnh tròn xếp trên đường viền trái tim, chuỗi đốm nhỏ nối kín hình tim, tim đập khẽ theo nhịp. */
    'tim-sau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // hình tim (đơn vị gốc) chứa 6 tâm ảnh: t = ±0,85 (đỉnh hai thuỳ), ±1,75 (hai hông), ±2,3 (hai sườn dưới); khoảng
      // cách gần nhất giữa hai tâm 12,7 đơn vị → bán kính ảnh 5,6 đơn vị. Khung bao: x ±21,2, y −17,5 … 14,4.
      // khổ dọc: giãn hình tim theo chiều dọc (ky = 1,35 kx — chỉ dời TÂM ảnh, ảnh vẫn tròn) để ảnh to hơn; cặp đỉnh thuỳ
      // (cách 13,56 kx) quyết định bán kính tối đa
      var k = P ? W * 0.94 / 43 : H * 0.9 / 32;
      var ky = P ? k * 1.35 : k;
      var cx = W / 2;
      var cy = H / 2 + 1.55 * ky;
      var T = [0.85, -0.85, 1.75, -1.75, 2.3, -2.3];
      var a = S.hien(lt, dur);
      var q = (lt % 2.4) / 2.4;
      var dap = 1 + 0.012 * Math.exp(-Math.pow((q - 0.1) / 0.05, 2));
      // chuỗi đốm nối viền tim (cùng hình, cùng tỉ lệ; tâm hộp lệch 2,5 trong timPath nên bù lại)
      vienTimBokeh(ctx, R, cx, cy + 2.5 * ky * dap, k * dap, lt, a * K.smooth((lt - 0.4) / 0.8), 52, 1, ky * dap);
      var r = (P ? 6.3 : 5.6) * k;
      s.slots.forEach(function (slot, i) {
        var p = tim(T[i]);
        var tre = 0.15 + i * 0.1;
        var ai = S.hien(lt, dur, tre);
        if (ai <= 0.01) return;
        var e = K.easeOut((lt - 0.2 - tre) / 1.2);
        // bay từ tâm tim ra chỗ trên viền
        var px = cx + p[0] * k * dap * (0.6 + 0.4 * e);
        var py = cy + p[1] * ky * dap * (0.6 + 0.4 * e);
        S.quang(ctx, R, px, py, r * 2.2, ai * 0.6);
        S.anh(ctx, R, slot, S.tron(px, py, r), px - r, py - r, r * 2, r * 2, lt, dur, ai);
        mepBokeh(ctx, R, px, py, r, ai * (0.4 + 0.2 * Math.sin(lt * 1.4 + i)));
        S.vien(ctx, R, S.tron(px, py, r), ai, 0.45);
      });
      S.saoVien(ctx, R, cx, cy - 2 * ky, 4 * k, 4 * ky, lt, s.slots[0].index * 5, a * 0.8, 5);
    }
  };

  S.dinh('lung-linh', {
    effect: 'lung-linh',
    mau: [CHAMPAGNE, DAO, KEM],
    nen: ['#1a120c', '#120c08', '#0c0806'],
    layouts: LAYOUTS,
    setup: function (R) {
      // đốm bokeh vẽ sẵn: lòng mờ, MÉP SÁNG hơn giữa, viền loe mềm — bốn sắc
      R.bokeh = SAC.map(function (m) {
        return K.radialSprite(96, [[0, 'rgba(' + m + ', .22)'], [0.62, 'rgba(' + m + ', .3)'], [0.84, 'rgba(' + m + ', .62)'],
          [0.92, 'rgba(' + m + ', .3)'], [1, 'rgba(' + m + ', 0)']]);
      });
      // vành mép bokeh quanh ảnh tròn (tâm trong suốt): ảnh tròn bán kính 1/1,24 nửa cạnh
      R.vanhBokeh = K.radialSprite(256, [[0, 'rgba(' + CHAMPAGNE + ', 0)'], [0.74, 'rgba(' + CHAMPAGNE + ', 0)'], [0.79, 'rgba(' + CHAMPAGNE + ', .55)'],
        [0.83, 'rgba(' + KEM + ', .35)'], [0.9, 'rgba(' + DAO + ', .12)'], [1, 'rgba(' + DAO + ', 0)']]);
    },
    theme: {
      ink: '#fff8ec',
      inkSoft: '#efe0c6',
      accent: '#f0d296',
      accentDeep: '#ffdcae',
      line: '240, 210, 150',
      metal: [[0, '#fffaf0'], [0.35, '#f6dca8'], [0.65, '#e0b070'], [1, '#fff2d8']],
      shine: '255, 244, 220',
      textGlow: 'rgba(255, 200, 130, .4)',
      textHalo: 'rgba(14, 10, 6, .92)',
      paper: '#24180f',
      paperStroke: 'rgba(240, 210, 150, .5)',
      printRadius: 0.5,
      blank: '#24180f',
      blankLine: '240, 210, 150',
      blankText: '255, 244, 225',
      blankLabel: '240, 224, 200',
      shadow: 'rgba(8, 5, 2, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '10, 7, 4',
      wash: '26, 18, 10'
    }
  });
})(window);
