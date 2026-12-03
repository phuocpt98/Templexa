/*
 * Mẫu slide ảnh cưới "Hologram Tương Lai" (hologram) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu slide ảnh
 * 2026-11-04). Nền (xanh đêm, vòng HUD đồng tâm, trái tim + đôi nhẫn khung dây xoay, lưới phối cảnh, hạt dữ liệu) + chuyển
 * cảnh (mặt phẳng laser quét ngang, cảnh cũ vỡ voxel, khung dây dựng lại từng cạnh) là effect của màn thông tin;
 * assets/js/photo-sao-chung.js lo phần nối.
 *
 * Nền TỐI: viền ảnh phát quang cyan + quầng tím. Mỗi ảnh là một HÌNH CHIẾU HOLOGRAM: hiện dần từ trên xuống theo một tia
 * quét sáng, phủ vạch scanline mờ, một dải sáng trôi xuống chậm. Bảy bố cục lấy GIAO DIỆN TƯƠNG LAI làm ý chính:
 *   man-chieu   1 ảnh  màn chiếu nổi trên một đĩa chiếu (vòng sáng + chùm tia hình thang), ngoặc góc, thẻ nhãn + tên đôi
 *   vong-hud    1 ảnh  ảnh tròn giữa ba vòng HUD xoay ngược chiều (vạch chia, cung đứt, vòng mốc tam giác) + tên đôi
 *   nhan-doi    2 ảnh  hai ảnh tròn, mỗi ảnh một vòng sáng lớn lồng vào nhau như đôi nhẫn, nút tim ở giao điểm
 *   the-noi     3 ảnh  ba thẻ dữ liệu nổi (thanh tiêu đề, ảnh, biểu đồ cột nhỏ), dây nối có xung sáng chạy
 *   khung-hud   4 ảnh  bốn ảnh trong ngoặc góc ngắm, tâm ngắm tròn ở giữa nối dây tới từng ảnh
 *   mang-luoi   5 ảnh  năm nút mạng tròn nối bằng dây, xung sáng chạy dọc dây, vòng đứt xoay quanh mỗi nút
 *   to-ong      6 ảnh  sáu ô lục giác ghép tổ ong (ngang: đỉnh nhọn 2 hàng; dọc: cạnh bằng 2 cột)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Màn thông tin xoay vòng 3 bộ màu (cyan–tím, tím–lục, vàng); bản ảnh giữ một bộ cyan–tím cố định cho mọi cảnh.
 * ⚠️ Scanline là pattern dựng sẵn (một lần fill), không vẽ từng vạch mỗi khung.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var CYAN = '90, 230, 255';
  var TIM = '190, 100, 255';
  var TRANG = '235, 252, 255';
  var HONG = '255, 110, 200';

  function le(x) { return x - Math.floor(x); }

  /* ── Hình chiếu hologram ─────────────────────────────────────────────── */

  /**
   * Ảnh dạng hình chiếu: hiện dần từ trên xuống theo tia quét (vào sau `tre` giây), scanline + ánh cyan phủ nhẹ, một dải
   * sáng trôi xuống chậm, viền phát quang. Hộp (x, y, w, h) là hộp bao của hình `veHinh`.
   */
  function holo(ctx, R, slot, veHinh, x, y, w, h, lt, dur, a, tre, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var k = K.easeInOut((lt - 0.3 - (tre || 0)) / 1.1);
    if (k <= 0.001) return;
    S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.1, a * 0.6 * k);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - u, y - u, w + u * 2, (h + u * 2) * k);
    ctx.clip();
    S.anh(ctx, R, slot, veHinh, x, y, w, h, lt, dur, a);
    // lớp phủ hologram (trong hình)
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    if (!R.scanPat) R.scanPat = ctx.createPattern(R.scan, 'repeat');
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = R.scanPat;
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(' + CYAN + ', .07)';
    ctx.fillRect(x, y, w, h);
    // dải sáng trôi xuống
    var sy = y - h * 0.2 + le(lt * 0.22 + (seed || 0) * 0.37) * h * 1.4;
    var g = ctx.createLinearGradient(0, sy - h * 0.1, 0, sy + h * 0.02);
    g.addColorStop(0, 'rgba(' + CYAN + ', 0)');
    g.addColorStop(0.85, 'rgba(' + CYAN + ', .16)');
    g.addColorStop(1, 'rgba(' + TRANG + ', .3)');
    ctx.fillStyle = g;
    ctx.fillRect(x, sy - h * 0.1, w, h * 0.12);
    ctx.restore();
    S.vien(ctx, R, veHinh, a * k, 0.8);
    // tia quét đang dựng hình
    if (k < 1) {
      var ly = y + h * k;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * Math.sin(k * Math.PI) * 0.9 + 0.1 * a;
      var gl = ctx.createLinearGradient(x - w * 0.1, 0, x + w * 1.1, 0);
      gl.addColorStop(0, 'rgba(' + CYAN + ', 0)');
      gl.addColorStop(0.5, 'rgba(' + TRANG + ', 1)');
      gl.addColorStop(1, 'rgba(' + CYAN + ', 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(x - w * 0.1, ly - u * 0.15, w * 1.2, u * 0.3);
      ctx.fillStyle = 'rgba(' + CYAN + ', .18)';
      ctx.fillRect(x - w * 0.05, ly - u * 1.2, w * 1.1, u * 2.4);
      ctx.restore();
    }
  }

  /** Bốn ngoặc góc (kiểu khung ngắm) quanh hộp (x, y, w, h), cách mép `o`, cạnh ngoặc L. */
  function ngoac(ctx, R, x, y, w, h, L, o, a, mau) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + (mau || CYAN) + ', ' + (0.9 * a).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.5, R.u * 0.22);
    ctx.lineCap = 'square';
    ctx.beginPath();
    var x0 = x - o;
    var y0 = y - o;
    var x1 = x + w + o;
    var y1 = y + h + o;
    ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
    ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x1, y1 - L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - L, y1);
    ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L);
    ctx.stroke();
    ctx.restore();
  }

  /** Nhãn chữ HUD nhỏ (phông thân bài, chữ in), canh `canh` ('left' | 'center' | 'right'). */
  function nhan(ctx, R, text, x, y, a, canh, co, mau) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.font = '500 ' + Math.round(R.u * (co || 0.85)) + 'px ' + R.fonts.body;
    ctx.textAlign = canh || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(' + (mau || CYAN) + ', .9)';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /** Vòng HUD: vành vạch chia từ r0 tới r1 (n vạch, vạch thứ 5 dài hơn), xoay theo `xoay`. */
  function vachChia(ctx, R, cx, cy, r0, r1, n, xoay, a, mau) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + (mau || CYAN) + ', ' + (0.6 * a).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, R.u * 0.09);
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var g = xoay + i * TAU / n;
      var rr = i % 5 ? r0 + (r1 - r0) * 0.5 : r0;
      ctx.moveTo(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr);
      ctx.lineTo(cx + Math.cos(g) * r1, cy + Math.sin(g) * r1);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Các cung đứt trên vòng bán kính r: `so` cung dài `dai` rad, xoay theo `xoay`. */
  function cungDut(ctx, R, cx, cy, r, so, dai, xoay, a, mau, day) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + (mau || CYAN) + ', ' + (0.75 * a).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, R.u * (day || 0.2));
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < so; i++) {
      var g = xoay + i * TAU / so;
      ctx.moveTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r);
      ctx.arc(cx, cy, r, g, g + dai);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Dây nối (x0, y0) → (x1, y1) mảnh + một xung sáng chạy dọc dây (pha `p` 0..1). */
  function day(ctx, R, x0, y0, x1, y1, p, a, mau) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + (mau || CYAN) + ', ' + (0.35 * a).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, R.u * 0.09);
    ctx.setLineDash([R.u * 0.6, R.u * 0.35]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    S.hat(ctx, R, x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, R.u * 0.8, a * Math.sin(p * Math.PI));
    ctx.restore();
  }

  /** Lục giác tâm (cx, cy) bán kính đỉnh r; nhon = true: đỉnh nhọn hướng lên. */
  function lucGiac(cx, cy, r, nhon) {
    var p = [];
    for (var i = 0; i < 6; i++) {
      var g = i * Math.PI / 3 + (nhon ? -Math.PI / 2 : 0);
      p.push(cx + Math.cos(g) * r, cy + Math.sin(g) * r);
    }
    return S.daGiac(p);
  }

  /** Tên đôi trên một tấm nệm tối mờ (nền có lưới + vòng HUD sáng phía dưới, không lót thì chữ lẫn vào vạch). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var rx = R.portrait ? R.W * 0.46 : R.W * 0.28;
      var ry = R.u * 4;
      ctx.save();
      ctx.globalAlpha = en;
      ctx.translate(x, y);
      ctx.scale(rx / ry, 1);
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      rg.addColorStop(0, 'rgba(2, 6, 18, .85)');
      rg.addColorStop(0.6, 'rgba(2, 6, 18, .6)');
      rg.addColorStop(1, 'rgba(2, 6, 18, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Mã số 2 chữ số cho nhãn (01, 02…). */
  function so2(n) { return (n < 9 ? '0' : '') + (n + 1); }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* MÀN CHIẾU: ảnh nổi trên đĩa chiếu (vòng sáng + chùm tia hình thang), ngoặc góc, nhãn dữ liệu, tên đôi dưới. */
    'man-chieu': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.8 : W * 0.42;
      var h = P ? H * 0.38 : H * 0.54;
      var cx = W / 2;
      var y = (P ? H * 0.15 : H * 0.12) + Math.sin(lt * 0.9) * u * 0.3;
      var x = cx - w / 2;
      var dy = P ? H * 0.66 : H * 0.8;
      var drx = P ? W * 0.3 : W * 0.15;
      var dry = drx * 0.22;
      if (a > 0.01) {
        // chùm tia từ đĩa lên đáy màn
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(cx - drx * 0.8, dy);
        ctx.lineTo(x + w * 0.04, y + h);
        ctx.lineTo(x + w * 0.96, y + h);
        ctx.lineTo(cx + drx * 0.8, dy);
        ctx.closePath();
        var gc = ctx.createLinearGradient(0, dy, 0, y + h);
        gc.addColorStop(0, 'rgba(' + CYAN + ', .32)');
        gc.addColorStop(1, 'rgba(' + TIM + ', .04)');
        ctx.fillStyle = gc;
        ctx.fill();
        ctx.restore();
        // đĩa chiếu: ba vòng elip + vạch xoay
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineWidth = Math.max(1, u * 0.16);
        [1, 0.72, 0.45].forEach(function (k, i) {
          ctx.strokeStyle = 'rgba(' + (i === 1 ? TIM : CYAN) + ', ' + (a * (0.9 - i * 0.2)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.ellipse(cx, dy, drx * k, dry * k, 0, 0, TAU);
          ctx.stroke();
        });
        ctx.restore();
        ctx.save();
        ctx.translate(cx, dy);
        ctx.scale(1, dry / drx);
        vachChia(ctx, R, 0, 0, drx * 1.06, drx * 1.14, 60, lt * 0.3, a);
        ctx.restore();
        S.quang(ctx, R, cx, dy, drx * 1.4, a);
      }
      holo(ctx, R, s.slots[0], function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a, 0, s.slots[0].index);
      ngoac(ctx, R, x, y, w, h, u * 2.4, u * 0.9, a);
      nhan(ctx, R, 'HOLO · ' + so2(s.slots[0].index % 99), x - u * 0.9, y - u * 1.9, a * 0.9);
      nhan(ctx, R, 'SYNC ' + Math.min(100, Math.round(K.easeOut(lt / 2.2) * 100)) + '%', x + w + u * 0.9, y - u * 1.9, a * 0.9, 'right', 0.85, TIM);
      tenNem(ctx, R, W / 2, H * (P ? 0.8 : 0.925), lt, dur, 1.6);
    },

    /* VÒNG HUD: ảnh tròn giữa ba vòng HUD xoay ngược chiều (vạch chia, cung đứt, vòng mốc tam giác), tên đôi dưới. */
    'vong-hud': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.33 : H * 0.27;
      var cx = W / 2;
      var cy = P ? H * 0.41 : H * 0.46;
      var mo = K.easeOut((lt - 0.2) / 1.4);
      vachChia(ctx, R, cx, cy, r * 1.06, r * 1.13, 120, lt * 0.08, a * mo);
      cungDut(ctx, R, cx, cy, r * 1.21, 3, 1.4 * mo, -lt * 0.22, a, TIM, 0.28);
      cungDut(ctx, R, cx, cy, r * 1.3, 8, 0.3 * mo, lt * 0.12, a * 0.8, CYAN, 0.1);
      // bốn mốc tam giác trên vòng ngoài
      if (a > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(' + CYAN + ', ' + (0.85 * a * mo).toFixed(3) + ')';
        ctx.beginPath();
        for (var i = 0; i < 4; i++) {
          var g = i * Math.PI / 2 + lt * 0.05;
          var tx = cx + Math.cos(g) * r * 1.38;
          var ty = cy + Math.sin(g) * r * 1.38;
          ctx.moveTo(tx + Math.cos(g) * u * 0.9, ty + Math.sin(g) * u * 0.9);
          ctx.lineTo(tx + Math.cos(g + 2.4) * u * 0.7, ty + Math.sin(g + 2.4) * u * 0.7);
          ctx.lineTo(tx + Math.cos(g - 2.4) * u * 0.7, ty + Math.sin(g - 2.4) * u * 0.7);
          ctx.closePath();
        }
        ctx.fill();
        ctx.restore();
      }
      holo(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 0.1, s.slots[0].index);
      nhan(ctx, R, 'ID ' + so2(s.slots[0].index % 99) + ' ♥', cx + r * 1.45, cy - r * 0.9, a * mo, 'left', 0.9);
      tenNem(ctx, R, W / 2, H * (P ? 0.8 : 0.925), lt, dur, 1.6);
    },

    /* NHẪN ĐÔI: hai ảnh tròn, mỗi ảnh một vòng sáng lớn lồng vào nhau như đôi nhẫn, nút tim nhịp ở giữa. */
    'nhan-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.255 : H * 0.235;
      var vr = r * (P ? 1.3 : 1.62);
      var pos = P ? [[W * 0.38, H * 0.32], [W * 0.62, H * 0.63]] : [[W * 0.3, H * 0.5], [W * 0.7, H * 0.5]];
      var a0 = S.hien(lt, dur);
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        var mo = K.easeOut((lt - 0.3 - i * 0.2) / 1.3);
        var mau = i ? TIM : CYAN;
        cungDut(ctx, R, pos[i][0], pos[i][1], vr, 1, TAU * mo, -Math.PI / 2, a, mau, 0.34);
        vachChia(ctx, R, pos[i][0], pos[i][1], vr * 1.03, vr * 1.07, 90, (i ? -1 : 1) * lt * 0.07, a * mo, mau);
        cungDut(ctx, R, pos[i][0], pos[i][1], r * 1.12, 6, 0.55, (i ? 1 : -1) * lt * 0.3, a * mo, mau, 0.14);
        holo(ctx, R, slot, S.tron(pos[i][0], pos[i][1], r), pos[i][0] - r, pos[i][1] - r, r * 2, r * 2, lt, dur, a, i * 0.25, slot.index + i);
      });
      // nút tim ở giữa, đập nhịp
      var hx = (pos[0][0] + pos[1][0]) / 2;
      var hy = (pos[0][1] + pos[1][1]) / 2;
      var nh = 1 + 0.12 * Math.pow(Math.max(0, Math.sin(lt * 4.2)), 6);
      var hs = u * 1.5 * nh * K.easeOut((lt - 1.2) / 0.6);
      if (a0 > 0.01 && hs > 0.1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        S.quang(ctx, R, hx, hy, u * 9, a0);
        ctx.fillStyle = 'rgba(' + HONG + ', ' + (0.95 * a0).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(hx, hy + hs * 1.1);
        ctx.bezierCurveTo(hx - hs * 2.2, hy - hs * 0.2, hx - hs * 0.9, hy - hs * 1.7, hx, hy - hs * 0.55);
        ctx.bezierCurveTo(hx + hs * 0.9, hy - hs * 1.7, hx + hs * 2.2, hy - hs * 0.2, hx, hy + hs * 1.1);
        ctx.fill();
        ctx.restore();
      }
    },

    /* THẺ NỔI: ba thẻ dữ liệu nổi (thanh tiêu đề, ảnh, biểu đồ cột nhỏ), dây nối có xung sáng (khổ dọc: so le). */
    'the-noi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.6 : W * 0.255;
      var h = P ? H * 0.255 : H * 0.62;
      var tam = s.slots.map(function (slot, i) {
        return P ? [W * (i === 1 ? 0.6 : 0.4), H * (0.2 + i * 0.3)] : [W * (0.19 + i * 0.31), H * (i === 1 ? 0.47 : 0.53)];
      });
      var a0 = S.hien(lt, dur);
      for (var j = 0; j < 2; j++) day(ctx, R, tam[j][0], tam[j][1], tam[j + 1][0], tam[j + 1][1], le(lt * 0.45 + j * 0.5), a0);
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.15);
        var cx = tam[i][0];
        var cy = tam[i][1] + Math.sin(lt * 0.8 + i * 2) * u * 0.35;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var tieuDe = u * 2;
        var chan = u * 2.4;
        if (a > 0.01) {
          // nền thẻ kính mờ + thanh tiêu đề
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = 'rgba(8, 24, 48, .55)';
          K.roundRectPath(ctx, x, y, w, h, u * 0.6);
          ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(' + (i % 2 ? TIM : CYAN) + ', .22)';
          ctx.fillRect(x + u * 0.3, y + u * 0.3, w - u * 0.6, tieuDe - u * 0.5);
          // biểu đồ cột nhỏ ở chân thẻ
          ctx.fillStyle = 'rgba(' + CYAN + ', .7)';
          var so = 14;
          for (var b = 0; b < so; b++) {
            var ch = (0.25 + 0.75 * Math.abs(Math.sin(lt * 1.3 + b * 0.9 + i * 2))) * (chan - u * 0.9);
            ctx.fillRect(x + u * 0.8 + b * (w * 0.5 - u) / so, y + h - u * 0.45 - ch, Math.max(1, (w * 0.5 - u) / so * 0.6), ch);
          }
          ctx.restore();
          S.vien(ctx, R, function (g) { K.roundRectPath(g, x, y, w, h, u * 0.6); }, a * 0.55, 0.45);
          nhan(ctx, R, 'MEMORY · ' + so2(i), x + u * 0.8, y + tieuDe / 2, a, 'left', 0.8);
          nhan(ctx, R, '● REC', x + w - u * 0.8, y + tieuDe / 2, a * (0.6 + 0.4 * Math.sin(lt * 3 + i)), 'right', 0.8, HONG);
          nhan(ctx, R, (2026 + i) + '.' + so2(slot.index % 12), x + w - u * 0.8, y + h - chan / 2, a * 0.8, 'right', 0.8, TIM);
        }
        var px = x + u * 0.5;
        var py = y + tieuDe;
        var pw = w - u;
        var ph = h - tieuDe - chan;
        holo(ctx, R, slot, function (g) { g.rect(px, py, pw, ph); }, px, py, pw, ph, lt, dur, a, i * 0.2, slot.index + i);
      });
    },

    /* KHUNG NGẮM: bốn ảnh trong ngoặc góc, tâm ngắm tròn ở giữa nối dây tới góc trong của từng ảnh (2 × 2). */
    'khung-hud': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.38 : W * 0.3;
      var h = P ? H * 0.28 : H * 0.355;
      var cx = W / 2;
      var cy = P ? H * 0.48 : H * 0.5;
      var gx = P ? W * 0.045 : W * 0.07;
      var gy = P ? H * 0.03 : H * 0.045;
      var a0 = S.hien(lt, dur);
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.13);
        var sx = i % 2 ? 1 : -1;
        var sy = i < 2 ? -1 : 1;
        var x = sx < 0 ? cx - gx - w : cx + gx;
        var y = sy < 0 ? cy - gy - h : cy + gy;
        var gocX = sx < 0 ? x + w : x;
        var gocY = sy < 0 ? y + h : y;
        day(ctx, R, cx + sx * u * 3, cy + sy * u * 3, gocX + sx * u * 0.4, gocY + sy * u * 0.4, le(lt * 0.5 + i * 0.25), a);
        holo(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a, i * 0.15, slot.index + i);
        ngoac(ctx, R, x, y, w, h, u * 1.8, u * 0.7, a, i % 3 ? CYAN : TIM);
        nhan(ctx, R, 'TARGET ' + so2(i), sx < 0 ? x : x + w, sy < 0 ? y - u * 1.6 : y + h + u * 1.6, a * 0.85, sx < 0 ? 'left' : 'right', 0.8);
      });
      // tâm ngắm
      if (a0 > 0.01) {
        var rr = u * 3;
        cungDut(ctx, R, cx, cy, rr, 4, 1.1, lt * 0.6, a0, CYAN, 0.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(' + TRANG + ', ' + (0.8 * a0).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.moveTo(cx - rr * 1.5, cy); ctx.lineTo(cx - rr * 0.5, cy);
        ctx.moveTo(cx + rr * 0.5, cy); ctx.lineTo(cx + rr * 1.5, cy);
        ctx.moveTo(cx, cy - rr * 1.5); ctx.lineTo(cx, cy - rr * 0.5);
        ctx.moveTo(cx, cy + rr * 0.5); ctx.lineTo(cx, cy + rr * 1.5);
        ctx.stroke();
        S.hat(ctx, R, cx, cy, u * 0.9, a0 * (0.6 + 0.4 * Math.sin(lt * 4)));
        ctx.restore();
      }
    },

    /* MẠNG LƯỚI: năm nút mạng tròn nối dây, xung sáng chạy dọc dây, vòng đứt xoay quanh mỗi nút. */
    'mang-luoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var r = P ? W * 0.175 : H * 0.155;
      var L = P
        ? [[0.28, 0.2], [0.72, 0.3], [0.5, 0.5], [0.28, 0.7], [0.72, 0.8]]
        : [[0.15, 0.37], [0.33, 0.66], [0.5, 0.33], [0.67, 0.66], [0.85, 0.37]];
      var tam = L.map(function (q, i) { return [W * q[0], H * q[1] + Math.sin(R.u * 0 + i * 1.7) * 0]; });
      var noi = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [2, 4], [1, 3]];
      var a0 = S.hien(lt, dur);
      noi.forEach(function (e, n) {
        day(ctx, R, tam[e[0]][0], tam[e[0]][1], tam[e[1]][0], tam[e[1]][1], le(lt * 0.4 + n * 0.29), a0 * K.easeOut((lt - 0.2) / 1), n % 3 ? CYAN : TIM);
      });
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.12);
        var x = tam[i][0];
        var y = tam[i][1] + Math.sin(lt * 0.7 + i * 1.3) * R.u * 0.3;
        cungDut(ctx, R, x, y, r * 1.14, 3, 1.5, (i % 2 ? -1 : 1) * lt * 0.35 + i, a * K.easeOut((lt - 0.4 - i * 0.12) / 1), i % 2 ? TIM : CYAN, 0.18);
        holo(ctx, R, slot, S.tron(x, y, r), x - r, y - r, r * 2, r * 2, lt, dur, a, i * 0.15, slot.index + i);
      });
    },

    /* TỔ ONG: sáu ô lục giác ghép tổ ong — ngang: đỉnh nhọn, 2 hàng × 3 lệch nửa ô; dọc: cạnh bằng, 2 cột × 3 lệch nửa ô. */
    'to-ong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var khe = u * 0.9;
      var rh = P ? W * 0.215 : H * 0.205;
      var cx = W / 2;
      var cy = H / 2;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.1);
        var x;
        var y;
        var w;
        var h;
        if (P) {
          // cạnh bằng: rộng 2r, cao √3 r; cột trái / phải lệch nửa ô theo chiều dọc
          var cot = i % 2;
          var hang = Math.floor(i / 2) - 1;
          var bx = 1.5 * rh + khe;
          var by = Math.sqrt(3) * rh + khe;
          x = cx + (cot ? 0.5 : -0.5) * bx;
          y = cy + hang * by + (cot ? 0.25 : -0.25) * by;
          w = rh * 2;
          h = Math.sqrt(3) * rh;
        } else {
          var hg = Math.floor(i / 3);
          var k = i % 3 - 1;
          var sx = Math.sqrt(3) * rh + khe;
          var sy = 1.5 * rh + khe;
          x = cx + k * sx + (hg ? 0.25 : -0.25) * sx;
          y = cy + (hg ? 0.5 : -0.5) * sy;
          w = Math.sqrt(3) * rh;
          h = rh * 2;
        }
        y += (1 - K.easeOut((lt - 0.2 - i * 0.1) / 1)) * u * 1.5;
        holo(ctx, R, slot, lucGiac(x, y, rh, !P), x - w / 2, y - h / 2, w, h, lt, dur, a, i * 0.12, slot.index + i);
        S.hat(ctx, R, x + (P ? rh : 0), y - (P ? 0 : rh), u * 0.6, a * (0.5 + 0.5 * Math.sin(lt * 3 + i)));
      });
    }
  };

  S.dinh('hologram', {
    effect: 'hologram',
    mau: [CYAN, TIM, TRANG],
    nen: ['#040814', '#060c1c', '#0a1024'],
    setup: function (R) {
      // vạch scanline: 1 vạch tối mỗi 4 điểm ảnh, lặp bằng pattern
      var c = K.makeCanvas(4, 4);
      var g = c.getContext('2d');
      g.fillStyle = 'rgba(2, 8, 20, .55)';
      g.fillRect(0, 0, 4, 1);
      g.fillStyle = 'rgba(2, 8, 20, .2)';
      g.fillRect(0, 1, 4, 1);
      R.scan = c;
      R.scanPat = null;
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#f2fdff',
      inkSoft: '#c8eaf4',
      accent: '#7ae6ff',
      accentDeep: '#b8f2ff',
      line: '90, 230, 255',
      metal: [[0, '#f2fdff'], [0.34, '#8ae8ff'], [0.66, '#c49cff'], [1, '#f2fdff']],
      shine: '230, 250, 255',
      textGlow: 'rgba(90, 230, 255, .45)',
      textHalo: 'rgba(2, 6, 18, .92)',
      paper: '#081428',
      paperStroke: 'rgba(90, 230, 255, .5)',
      printRadius: 0.3,
      blank: '#0a1830',
      blankLine: '90, 230, 255',
      blankText: '230, 250, 255',
      blankLabel: '200, 234, 244',
      shadow: 'rgba(0, 4, 12, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '2, 6, 16',
      wash: '6, 14, 34'
    }
  });
})(window);
