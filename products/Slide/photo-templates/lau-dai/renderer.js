/*
 * Mẫu slide ảnh cưới "Lâu Đài Cổ Tích" (lau-dai) — bản slide ảnh của màn thông tin cùng tên (đợt "hiệu ứng đẹp" 2026-11-03).
 * Nền (trời chạng vạng tím xanh, trăng, lâu đài trên đồi, rừng thông, sương) + chuyển cảnh (sao chổi bụi tiên bay xoắn ốc,
 * cửa sổ bừng đèn, pháo hoa pastel) là effect của màn thông tin. Nền TỐI: viền ảnh phát quang vàng ấm + tím hồng.
 *
 * Bảy bố cục lấy LÂU ĐÀI làm ý chính: ảnh là ô cửa sổ vòm bừng đèn, gương thần, cánh cổng, tranh treo sảnh, kính màu, sách.
 *   cua-vom       1 ảnh  ảnh trong ô cửa sổ vòm lớn, vòm đá xếp múi có đá khoá, bậu cửa; cửa bừng đèn vàng rồi dịu xuống
 *   guong-than    1 ảnh  ảnh trong gương thần bầu dục khung vàng viền hạt, vương miện trên đỉnh, vệt sáng lướt qua mặt gương
 *   cong-thanh    2 ảnh  hai cánh cổng vòm, mỗi cánh một ảnh, cổng hé dần để lộ khe sáng; vòm đá + hai đèn lồng
 *   ba-thap       3 ảnh  ba tháp nhọn mái chóp có cờ bay, mỗi tháp một ô cửa vòm lớn (dọc: tháp giữa cao phía sau)
 *   tranh-sanh    4 ảnh  bốn khung tranh mạ vàng treo dây trên thanh treo của sảnh, đung đưa rất nhẹ
 *   kinh-mau      5 ảnh  năm ô cửa kính màu vòm nhọn (ngang: một hàng, giữa cao nhất; dọc: 2 trên + 3 dưới), viền kính màu
 *   sach-co-tich  6 ảnh  cuốn sách cổ tích mở: mỗi trang ba ảnh (ngang: một vòm + hai ô; dọc: sách lật dọc, mỗi trang ba vòm)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Cánh cổng, tháp, tranh: hình khối vẽ bằng path mỗi khung (rẻ), ảnh chỉ CẮT theo khung — không bóp méo.
 * ⚠️ Lâu đài của nền ở bên PHẢI (ngang) / phía DƯỚI (dọc): bố cục nào có tên đôi thì đặt tên ở giữa, có nệm tối của kit.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '255, 214, 150';     // vàng ấm đèn cửa sổ
  var TIM = '220, 160, 235';      // tím hồng chạng vạng
  var KEM = '255, 244, 228';

  function fr(v) { return v - Math.floor(v); }

  /** Vòm cửa (đỉnh tròn): trả hàm vẽ cho S.khung. */
  function vom(cx, cy, w, h) {
    return function (g) {
      var r = w / 2;
      var y0 = cy - h / 2;
      var y1 = cy + h / 2;
      g.moveTo(cx - r, y1);
      g.lineTo(cx - r, y0 + r);
      g.arc(cx, y0 + r, r, Math.PI, 0);
      g.lineTo(cx + r, y1);
      g.closePath();
    };
  }

  /** Vòm nhọn gothic (hai cung bán kính = bề rộng). */
  function vomNhon(cx, cy, w, h) {
    return function (g) {
      var x0 = cx - w / 2;
      var x1 = cx + w / 2;
      var y1 = cy + h / 2;
      var ys = cy - h / 2 + w * 0.866;
      g.moveTo(x0, y1);
      g.lineTo(x0, ys);
      g.arc(x1, ys, w, Math.PI, Math.PI * 4 / 3);
      g.arc(x0, ys, w, -Math.PI / 3, 0);
      g.lineTo(x1, y1);
      g.closePath();
    };
  }

  /** Bụi tiên: hạt vàng/tím bay vòng bầu dục quanh (cx, cy), mỗi hạt một vòng riêng, nhấp nháy. */
  function buiTien(ctx, R, cx, cy, rx, ry, lt, alpha, seed, so) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var h1 = K.hash(seed + i * 1.37);
      var g = h1 * TAU + lt * (0.15 + K.hash(seed + i * 2.1) * 0.25) * (i % 2 ? 1 : -1);
      var k = 0.85 + K.hash(seed + i * 4.3) * 0.35;
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (2 + h1 * 2) + i * 1.9), 2);
      S.hat(ctx, R, cx + Math.cos(g) * rx * k, cy + Math.sin(g) * ry * k + Math.sin(lt + i) * u * 0.4,
        u * (0.25 + 0.45 * nh), alpha * (0.3 + 0.7 * nh), i % 7 === 0);
    }
    ctx.restore();
  }

  /** Đèn bừng trong ô cửa: phủ vàng cam 'lighter' rất mạnh lúc mở rồi dịu xuống còn ánh nhẹ. */
  function bungDen(ctx, hinh, x, y, w, h, lt, a, tre) {
    var k = 1 - K.smooth((lt - 0.45 - (tre || 0)) / 1.3);
    var al = a * (0.08 + 0.55 * k);
    if (al <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = al;
    ctx.beginPath();
    hinh(ctx);
    var lg = ctx.createLinearGradient(0, y, 0, y + h);
    lg.addColorStop(0, 'rgba(255, 210, 140, .55)');
    lg.addColorStop(0.6, 'rgba(255, 180, 100, .3)');
    lg.addColorStop(1, 'rgba(255, 150, 80, .6)');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Vòm đá xếp múi quanh ô cửa (cx, cy, w, h), dày t: khối đá tím ngà, mạch vữa toả theo bán kính ở phần cong, mạch ngang
   * ở hai chân; đá khoá sáng hơn ở đỉnh. Vẽ TRƯỚC ảnh (ảnh đè lên phần lòng).
   */
  function daVom(ctx, cx, cy, w, h, t, a, nhon) {
    if (a <= 0.01) return;
    var W2 = w + t * 2;
    var H2 = h + t;
    var cy2 = cy - t / 2;
    var ngoai = nhon ? vomNhon(cx, cy2, W2, H2) : vom(cx, cy2, W2, H2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    var lg = ctx.createLinearGradient(cx - W2 / 2, 0, cx + W2 / 2, 0);
    lg.addColorStop(0, '#5d4d8c');
    lg.addColorStop(0.3, '#c9b8e2');
    lg.addColorStop(0.7, '#a592c8');
    lg.addColorStop(1, '#4d3f7a');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 12, 44, .55)';
    ctx.lineWidth = Math.max(1, t * 0.06);
    ctx.stroke();
    // mạch vữa
    ctx.beginPath();
    var r = w / 2;
    var yc = cy - h / 2 + r;                                    // tâm cung trong
    if (!nhon) {
      for (var i = 1; i < 9; i++) {
        var g = Math.PI + i / 9 * Math.PI;
        ctx.moveTo(cx + Math.cos(g) * r, yc + Math.sin(g) * r);
        ctx.lineTo(cx + Math.cos(g) * (r + t), yc + Math.sin(g) * (r + t));
      }
    }
    var buoc = t * 1.3;
    for (var y = yc + buoc * 0.5; y < cy + h / 2 - buoc * 0.4; y += buoc) {
      ctx.moveTo(cx - r - t, y); ctx.lineTo(cx - r, y);
      ctx.moveTo(cx + r, y); ctx.lineTo(cx + r + t, y);
    }
    ctx.stroke();
    // đá khoá
    var yk = cy - h / 2;
    ctx.fillStyle = '#e6daf4';
    ctx.beginPath();
    ctx.moveTo(cx - t * 0.42, yk + t * 0.15);
    ctx.lineTo(cx + t * 0.42, yk + t * 0.15);
    ctx.lineTo(cx + t * 0.62, yk - t * 1.1);
    ctx.lineTo(cx - t * 0.62, yk - t * 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Bậu cửa đá dưới ô cửa. */
  function bauCua(ctx, cx, y, w, t, a) {
    ctx.save();
    ctx.globalAlpha = a;
    var lg = ctx.createLinearGradient(0, y, 0, y + t);
    lg.addColorStop(0, '#e2d6ee');
    lg.addColorStop(1, '#6a5a96');
    ctx.fillStyle = lg;
    ctx.fillRect(cx - w / 2, y, w, t);
    ctx.strokeStyle = 'rgba(20, 12, 44, .5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - w / 2, y, w, t);
    ctx.restore();
  }

  /** Mái chóp nhọn (đáy rộng bw ở yDay, đỉnh ở yDinh) + chóp vàng + cờ đuôi nheo bay. */
  function maiChop(ctx, R, cx, yDinh, yDay, bw, lt, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    var lg = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    lg.addColorStop(0, '#2c2670');
    lg.addColorStop(0.35, '#7d8ae6');
    lg.addColorStop(0.6, '#5868cc');
    lg.addColorStop(1, '#211b5a');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(cx - bw / 2, yDay);
    ctx.quadraticCurveTo(cx - bw * 0.18, yDay - (yDay - yDinh) * 0.45, cx, yDinh);
    ctx.quadraticCurveTo(cx + bw * 0.18, yDay - (yDay - yDinh) * 0.45, cx + bw / 2, yDay);
    ctx.closePath();
    ctx.fill();
    // vạch ngói
    ctx.strokeStyle = 'rgba(20, 14, 60, .35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = 1; i < 5; i++) {
      var k = i / 5;
      var yy = yDinh + (yDay - yDinh) * k;
      var nua = bw / 2 * Math.pow(k, 1.25);
      ctx.moveTo(cx - nua, yy);
      ctx.quadraticCurveTo(cx, yy + u * 0.5, cx + nua, yy);
    }
    ctx.stroke();
    // gờ mái
    ctx.fillStyle = '#3a3896';
    ctx.fillRect(cx - bw / 2 - u * 0.4, yDay - u * 0.2, bw + u * 0.8, u * 0.7);
    // cột cờ + cờ
    ctx.strokeStyle = '#f2d79a';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx, yDinh);
    ctx.lineTo(cx, yDinh - u * 3);
    ctx.stroke();
    ctx.fillStyle = 'rgb(255, 160, 196)';
    ctx.beginPath();
    var fx = cx;
    var fy = yDinh - u * 3;
    ctx.moveTo(fx, fy);
    for (var j = 1; j <= 6; j++) {
      var q = j / 6;
      ctx.lineTo(fx + u * 3 * q, fy + u * 0.4 * q + Math.sin(lt * 4 - q * 4 + seed) * u * 0.3 * q);
    }
    for (var m = 6; m >= 0; m--) {
      var q2 = m / 6;
      ctx.lineTo(fx + u * 3 * q2 - (m === 6 ? u * 0.6 : 0), fy + u * 1.1 - u * 0.3 * q2 + Math.sin(lt * 4 - q2 * 4 + seed) * u * 0.3 * q2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath();
    ctx.arc(cx, yDinh - u * 0.1, u * 0.35, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Thân tháp tròn (x giữa cx, rộng tw, từ y0 tới y1): đổ bóng hai bên + mạch đá ngang + gờ lỗ châu mai ở đỉnh. */
  function thanThap(ctx, R, cx, y0, y1, tw, a) {
    if (a <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    var lg = ctx.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
    lg.addColorStop(0, '#3f3170');
    lg.addColorStop(0.3, '#c6b5de');
    lg.addColorStop(0.55, '#a894cc');
    lg.addColorStop(1, '#33285e');
    ctx.fillStyle = lg;
    ctx.fillRect(cx - tw / 2, y0, tw, y1 - y0);
    var vg = ctx.createLinearGradient(0, y0, 0, y1);
    vg.addColorStop(0, 'rgba(255, 200, 214, .12)');
    vg.addColorStop(1, 'rgba(20, 12, 50, .6)');
    ctx.fillStyle = vg;
    ctx.fillRect(cx - tw / 2, y0, tw, y1 - y0);
    ctx.strokeStyle = 'rgba(30, 20, 66, .22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var y = y0 + u * 2; y < y1; y += u * 2) {
      ctx.moveTo(cx - tw / 2, y);
      ctx.lineTo(cx + tw / 2, y);
    }
    ctx.stroke();
    // gờ + lỗ châu mai
    var gw = tw * 1.12;
    ctx.fillStyle = '#b6a4d4';
    ctx.fillRect(cx - gw / 2, y0 - u * 0.8, gw, u * 1.2);
    var n = 5;
    var rw = gw / (n * 2 - 1);
    for (var i = 0; i < n; i++) ctx.fillRect(cx - gw / 2 + i * rw * 2, y0 - u * 2, rw, u * 1.3);
    ctx.restore();
  }

  /** Đèn lồng treo tường: hộp vàng toả quầng, nhấp nháy như lửa nến. */
  function denLong(ctx, R, x, y, lt, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var lua = 0.85 + 0.15 * Math.sin(lt * 7 + seed) * Math.sin(lt * 3.1 + seed * 2);
    S.quang(ctx, R, x, y, u * 9, a * lua);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#2a1f50';
    ctx.fillRect(x - u * 0.9, y - u * 1.6, u * 1.8, u * 0.4);
    ctx.fillRect(x - u * 0.7, y + u * 1.1, u * 1.4, u * 0.4);
    ctx.fillStyle = 'rgba(255, 214, 140, ' + (0.85 * lua).toFixed(3) + ')';
    ctx.fillRect(x - u * 0.7, y - u * 1.2, u * 1.4, u * 2.3);
    ctx.strokeStyle = '#2a1f50';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.strokeRect(x - u * 0.7, y - u * 1.2, u * 1.4, u * 2.3);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    S.hat(ctx, R, x, y, u * 1.4, a * lua, false);
    ctx.restore();
  }

  /** Khung tranh mạ vàng: viền gradient dày + chỉ trong, ảnh trong lòng. Gọi trong hệ toạ độ đã xoay. */
  function khungTranh(ctx, R, slot, x, y, w, h, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var t = u * 1.3;
    S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.05, a * 0.8);
    ctx.save();
    ctx.globalAlpha = a;
    var lg = ctx.createLinearGradient(x - t, y - t, x + w + t, y + h + t);
    lg.addColorStop(0, '#fff0bd');
    lg.addColorStop(0.3, '#c99a44');
    lg.addColorStop(0.55, '#ffe2a0');
    lg.addColorStop(0.8, '#9a6e28');
    lg.addColorStop(1, '#f2d79a');
    ctx.fillStyle = lg;
    K.roundRectPath(ctx, x - t, y - t, w + t * 2, h + t * 2, t * 0.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 36, 10, .6)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    // hạt chuỗi trên viền
    ctx.fillStyle = 'rgba(255, 246, 220, .8)';
    var so = Math.round((w + h) * 2 / (u * 1.6));
    for (var i = 0; i < so; i++) {
      var k = i / so * (w + h) * 2;
      var px;
      var py;
      if (k < w) { px = x + k; py = y - t * 0.5; } else if (k < w + h) { px = x + w + t * 0.5; py = y + k - w; } else if (k < w * 2 + h) { px = x + w - (k - w - h); py = y + h + t * 0.5; } else { px = x - t * 0.5; py = y + h - (k - w * 2 - h); }
      ctx.fillRect(px - u * 0.12, py - u * 0.12, u * 0.24, u * 0.24);
    }
    ctx.restore();
    var hinh = function (g) { g.rect(x, y, w, h); };
    S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    S.vien(ctx, R, hinh, a, 0.5);
  }

  /* ── BỐ CỤC ─────────────────────────────────────────────────────────────────────────────────────────────── */

  /** Một ô cửa vòm đầy đủ: vòm đá + bậu + ảnh + đèn bừng + viền sáng. */
  function oCua(ctx, R, slot, cx, cy, w, h, lt, dur, a, tre, nhon) {
    var u = R.u;
    var t = Math.max(u * 1.2, w * 0.075);
    var hinh = nhon ? vomNhon(cx, cy, w, h) : vom(cx, cy, w, h);
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.1, a * 0.8);
    daVom(ctx, cx, cy, w, h, t, a, nhon);
    bauCua(ctx, cx, cy + h / 2, w + t * 2.8, t * 0.7, a);
    S.anh(ctx, R, slot, hinh, cx - w / 2, cy - h / 2, w, h, lt, dur, a);
    bungDen(ctx, hinh, cx - w / 2, cy - h / 2, w, h, lt, a, tre);
    S.vien(ctx, R, hinh, a, 0.7);
  }

  /** Tên đôi ở (x, y) nhưng giới hạn bề ngang. */
  function tenRieng(ctx, R, x, y, lt, dur, tre, co, maxW) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    var cap = R.text({ text: names, font: R.fonts.name, size: R.u * co, gradient: true, maxWidth: maxW });
    ctx.save();
    K.put(ctx, cap, x, y, en, (1 - en) * R.u);
    ctx.restore();
  }

  var LAYOUTS = {
    /* CỬA VÒM: một ô cửa sổ vòm lớn của tháp lâu đài, bừng đèn vàng lúc vào; bụi tiên bay vòng quanh. */
    'cua-vom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.6 : H * 0.5;
      var h = P ? w * 1.55 : H * 0.68;
      var cx = W / 2;
      var cy = P ? H * 0.36 : H * 0.45;
      buiTien(ctx, R, cx, cy, w * 0.95, h * 0.62, lt, a, 3, 36);
      oCua(ctx, R, s.slots[0], cx, cy, w, h, lt, dur, a, 0);
      tenRieng(ctx, R, cx, P ? H * 0.685 : H * 0.92, lt, dur, 1.4, P ? 5 : 4.6, W * 0.84);
    },

    /* GƯƠNG THẦN: gương bầu dục khung vàng viền hạt, vương miện trên đỉnh; vệt sáng lướt chéo qua mặt gương mỗi ~4 giây. */
    'guong-than': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var rx = P ? W * 0.36 : H * 0.25;
      var ry = rx / 0.76;
      var cx = W / 2;
      var cy = P ? H * 0.385 : H * 0.48;
      var t = u * 1.6;
      var hinh = function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
      buiTien(ctx, R, cx, cy, rx * 1.5, ry * 1.12, lt, a, 9, 40);
      S.quang(ctx, R, cx, cy, ry * 2.2, a);
      ctx.save();
      ctx.globalAlpha = a;
      // khung vàng dày
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + t, ry + t, 0, 0, TAU);
      var lg = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      lg.addColorStop(0, '#fff0bd');
      lg.addColorStop(0.35, '#c99a44');
      lg.addColorStop(0.6, '#ffe2a0');
      lg.addColorStop(1, '#8a5e20');
      ctx.fillStyle = lg;
      ctx.fill();
      // viền hạt tròn ngoài khung
      ctx.fillStyle = '#f2d79a';
      var so = 44;
      for (var i = 0; i < so; i++) {
        var g = i / so * TAU;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(g) * (rx + t * 1.25), cy + Math.sin(g) * (ry + t * 1.25), u * 0.42, 0, TAU);
        ctx.fill();
      }
      // vương miện trên đỉnh
      var yv = cy - ry - t * 1.4;
      var vw = u * 7;
      ctx.beginPath();
      ctx.moveTo(cx - vw / 2, yv);
      ctx.lineTo(cx - vw / 2 - u * 0.4, yv - u * 3);
      ctx.lineTo(cx - vw / 4, yv - u * 1.6);
      ctx.lineTo(cx, yv - u * 3.8);
      ctx.lineTo(cx + vw / 4, yv - u * 1.6);
      ctx.lineTo(cx + vw / 2 + u * 0.4, yv - u * 3);
      ctx.lineTo(cx + vw / 2, yv);
      ctx.closePath();
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(80, 50, 10, .6)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.fillStyle = 'rgb(255, 160, 196)';
      ctx.beginPath();
      ctx.arc(cx, yv - u * 1.2, u * 0.55, 0, TAU);
      ctx.fill();
      ctx.restore();
      S.anh(ctx, R, s.slots[0], hinh, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a);
      // vệt sáng lướt chéo (gương thần "thức dậy")
      var k = fr((lt - 1) / 4.2);
      if (lt > 1 && k < 0.45) {
        var q = k / 0.45;
        var xv = cx - rx * 1.6 + q * rx * 3.2;
        ctx.save();
        ctx.beginPath();
        hinh(ctx);
        ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * Math.sin(Math.PI * q) * 0.7;
        ctx.translate(xv, cy);
        ctx.rotate(0.35);
        var sg = ctx.createLinearGradient(-rx * 0.25, 0, rx * 0.25, 0);
        sg.addColorStop(0, 'rgba(255, 240, 255, 0)');
        sg.addColorStop(0.5, 'rgba(255, 240, 255, .55)');
        sg.addColorStop(1, 'rgba(255, 240, 255, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(-rx * 0.25, -ry * 1.3, rx * 0.5, ry * 2.6);
        ctx.restore();
      }
      S.vien(ctx, R, hinh, a, 0.8);
      tenRieng(ctx, R, cx, P ? H * 0.725 : H * 0.92, lt, dur, 1.4, P ? 5 : 4.6, W * 0.84);
    },

    /* CỔNG THÀNH: hai cánh cổng vòm, mỗi cánh một ảnh; cổng hé dần, khe giữa bừng sáng; vòm đá + hai đèn lồng. */
    'cong-thanh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var Wg = P ? W * 0.8 : H * 0.88;
      var Hg = P ? Wg * 1.32 : H * 0.74;
      var cx = W / 2;
      var cy = P ? H * 0.47 : H * 0.55;
      var r = Wg / 2;
      var y0 = cy - Hg / 2;
      var y1 = cy + Hg / 2;
      var a = S.hien(lt, dur);
      var mo = K.easeInOut((lt - 0.6) / 2.2);
      var khe = u * 0.25 + mo * u * 0.75;
      var t = Math.max(u * 2, Wg * 0.07);
      S.quang(ctx, R, cx, cy, Hg * 1.1, a * 0.7);
      daVom(ctx, cx, cy, Wg, Hg, t, a, false);
      // lòng cổng tối (khe giữa hai cánh không lộ màu đá)
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#140c2c';
      ctx.beginPath();
      vom(cx, cy, Wg, Hg)(ctx);
      ctx.fill();
      ctx.restore();
      // ánh sáng sau cổng lọt qua khe
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * (0.3 + 0.7 * mo);
      var lg = ctx.createLinearGradient(cx - khe * 4, 0, cx + khe * 4, 0);
      lg.addColorStop(0, 'rgba(255, 200, 120, 0)');
      lg.addColorStop(0.5, 'rgba(255, 226, 170, .55)');
      lg.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(cx - khe * 4, y0, khe * 8, Hg);
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var b = i ? 1 : -1;
        var dx = b * khe;
        var ai = S.hien(lt, dur, i * 0.15);
        // cánh trái: từ mép trái tới giữa, đầu là 1/4 cung
        var hinh = function (g) {
          if (b < 0) {
            g.moveTo(cx + dx, y1);
            g.lineTo(cx - r + dx, y1);
            g.lineTo(cx - r + dx, y0 + r);
            g.arc(cx + dx, y0 + r, r, Math.PI, Math.PI * 1.5);
          } else {
            g.moveTo(cx + dx, y1);
            g.lineTo(cx + dx, y0);
            g.arc(cx + dx, y0 + r, r, Math.PI * 1.5, TAU);
            g.lineTo(cx + r + dx, y1);
          }
          g.closePath();
        };
        var bx = b < 0 ? cx - r + dx : cx + dx;
        S.anh(ctx, R, slot, hinh, bx, y0, r, Hg, lt, dur, ai);
        S.vien(ctx, R, hinh, ai, 0.8);
        // vòng gõ cửa bằng đồng
        ctx.save();
        ctx.globalAlpha = ai;
        ctx.strokeStyle = '#f2d79a';
        ctx.lineWidth = Math.max(1.5, u * 0.3);
        ctx.beginPath();
        ctx.arc(cx + dx + b * u * 2.2, cy + Hg * 0.12, u * 1, 0, TAU);
        ctx.stroke();
        ctx.restore();
      });
      denLong(ctx, R, cx - r - t - u * 2.6, cy - Hg * 0.05, lt, a, 1);
      denLong(ctx, R, cx + r + t + u * 2.6, cy - Hg * 0.05, lt, a, 2);
      buiTien(ctx, R, cx, y0 + r * 0.6, Wg * 0.7, r * 0.5, lt, a, 17, 22);
    },

    /* BA THÁP: ba tháp nhọn có cờ, mỗi tháp một ô cửa vòm lớn chứa ảnh. Ngang: ba tháp cạnh nhau, giữa cao nhất. Dọc: tháp
       giữa cao ở phía sau, hai tháp thấp đứng trước ở nửa dưới. */
    'ba-thap': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // [x giữa, đỉnh mái, chân mái/đầu thân, đáy thân, bề rộng thân, tâm ô cửa y, cao ô cửa] — theo W/H
      var T = P
        ? [[0.5, 0.06, 0.18, 1.02, 0.46, 0.335, 0.26], [0.27, 0.43, 0.54, 1.02, 0.42, 0.72, 0.25], [0.73, 0.43, 0.54, 1.02, 0.42, 0.72, 0.25]]
        : [[0.5, 0.08, 0.26, 1.02, 0.25, 0.59, 0.56], [0.21, 0.17, 0.36, 1.02, 0.21, 0.66, 0.46], [0.79, 0.17, 0.36, 1.02, 0.21, 0.66, 0.46]];
      // dọc: vẽ tháp giữa (phía sau) trước
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        var tre = i * 0.2;
        var a = S.hien(lt, dur, tre);
        var len = (1 - K.easeOut((lt - 0.15 - tre) / 1.4)) * u * 6;   // tháp nhô lên từ dưới
        var cx = c[0] * W;
        var tw = c[4] * W;
        var y0 = c[2] * H + len;
        maiChop(ctx, R, cx, c[1] * H + len, y0, tw * 1.18, lt, a, i * 2);
        thanThap(ctx, R, cx, y0, c[3] * H + len, tw, a);
        var ww = tw * 0.74;
        oCua(ctx, R, slot, cx, c[5] * H + len, ww, c[6] * H, lt, dur, a, tre, false);
      });
      buiTien(ctx, R, W / 2, H * (P ? 0.3 : 0.32), W * 0.45, H * 0.22, lt, a0, 23, 30);
    },

    /* TRANH SẢNH: bốn khung tranh mạ vàng treo bằng dây từ thanh treo đồng, đung đưa rất nhẹ quanh đinh treo. */
    'tranh-sanh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // mỗi tranh: [x giữa, y thanh treo, rộng, cao, y mép trên tranh] theo W/H
      var T = P
        ? [[0.26, 0.07, 0.38, 0.27, 0.12], [0.74, 0.07, 0.38, 0.23, 0.12], [0.26, 0.52, 0.38, 0.23, 0.57], [0.74, 0.52, 0.38, 0.27, 0.57]]
        : [[0.14, 0.08, 0.18, 0.62, 0.2], [0.38, 0.08, 0.18, 0.52, 0.2], [0.62, 0.08, 0.18, 0.62, 0.2], [0.86, 0.08, 0.18, 0.52, 0.2]];
      var rails = P ? [0.07, 0.52] : [0.08];
      ctx.save();
      ctx.globalAlpha = a0;
      rails.forEach(function (ry) {
        var y = ry * H;
        var lg = ctx.createLinearGradient(0, y - u * 0.4, 0, y + u * 0.4);
        lg.addColorStop(0, '#fff0bd');
        lg.addColorStop(0.5, '#c99a44');
        lg.addColorStop(1, '#6e4a18');
        ctx.fillStyle = lg;
        ctx.fillRect(W * 0.04, y - u * 0.35, W * 0.92, u * 0.7);
        [W * 0.04, W * 0.96].forEach(function (x) {
          ctx.beginPath();
          ctx.arc(x, y, u * 0.9, 0, TAU);
          ctx.fill();
        });
      });
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        var a = S.hien(lt, dur, i * 0.15);
        var xn = c[0] * W;
        var yn = c[1] * H;
        var w = c[2] * W;
        var h = c[3] * H;
        var yt = c[4] * H;
        var goc = Math.sin(lt * 1.1 + i * 1.7) * 0.012 + (1 - K.easeOut((lt - 0.2 - i * 0.15) / 1.6)) * 0.05 * (i % 2 ? 1 : -1);
        ctx.save();
        ctx.translate(xn, yn);
        ctx.rotate(goc);
        // dây treo chữ V từ đinh
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(242, 215, 154, .85)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.moveTo(-w * 0.32, yt - yn);
        ctx.lineTo(0, 0);
        ctx.lineTo(w * 0.32, yt - yn);
        ctx.stroke();
        ctx.fillStyle = '#ffe2a0';
        ctx.beginPath();
        ctx.arc(0, 0, u * 0.45, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        khungTranh(ctx, R, slot, -w / 2, yt - yn, w, h, lt, dur, a);
        ctx.restore();
      });
      buiTien(ctx, R, W / 2, H * 0.5, W * 0.5, H * 0.45, lt, a0, 29, 26);
    },

    /* KÍNH MÀU: năm ô cửa vòm nhọn như cửa sảnh lớn, viền kính màu lấp lánh; ngang một hàng (giữa cao), dọc 2 trên + 3 dưới. */
    'kinh-mau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // [x giữa, đáy, rộng, cao] theo W/H
      var T = P
        ? [[0.28, 0.46, 0.36, 0.36], [0.72, 0.46, 0.36, 0.36], [0.17, 0.88, 0.26, 0.33], [0.5, 0.88, 0.26, 0.36], [0.83, 0.88, 0.26, 0.33]]
        : [[0.5, 0.9, 0.15, 0.74], [0.315, 0.9, 0.14, 0.64], [0.685, 0.9, 0.14, 0.64], [0.13, 0.9, 0.14, 0.54], [0.87, 0.9, 0.14, 0.54]];
      var MAU = ['255, 150, 190', '150, 170, 255', '255, 214, 130', '160, 230, 200', '210, 150, 255'];
      s.slots.forEach(function (slot, i) {
        var c = T[i];
        var a = S.hien(lt, dur, i * 0.13);
        var w = c[2] * W;
        var h = c[3] * H;
        var cx = c[0] * W;
        var cy = c[1] * H - h / 2;
        var t = Math.max(u * 1.1, w * 0.07);
        daVom(ctx, cx, cy, w, h, t, a, true);
        var hinh = vomNhon(cx, cy, w, h);
        S.quang(ctx, R, cx, cy, h * 0.9, a * 0.6);
        S.anh(ctx, R, slot, hinh, cx - w / 2, cy - h / 2, w, h, lt, dur, a);
        bungDen(ctx, hinh, cx - w / 2, cy - h / 2, w, h, lt, a * 0.7, i * 0.13);
        // viền kính màu: các mảnh màu dọc mép, sáng lên lần lượt
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineWidth = Math.max(2, u * 0.5);
        ctx.beginPath();
        hinh(ctx);
        ctx.clip();
        for (var k = 0; k < 6; k++) {
          var nh = 0.5 + 0.5 * Math.sin(lt * 1.6 + k * 1.1 + i);
          ctx.globalAlpha = a * (0.35 + 0.45 * nh);
          ctx.strokeStyle = 'rgb(' + MAU[(k + i) % MAU.length] + ')';
          ctx.setLineDash([u * 2.2, u * 13.2]);
          ctx.lineDashOffset = -k * u * 2.2;
          ctx.beginPath();
          hinh(ctx);
          ctx.stroke();
        }
        ctx.restore();
        S.vien(ctx, R, hinh, a, 0.6);
      });
      buiTien(ctx, R, W / 2, H * 0.35, W * 0.48, H * 0.3, lt, a0, 37, 24);
    },

    /* SÁCH CỔ TÍCH: cuốn sách mở, mỗi trang ba ảnh; ngang: một vòm lớn + hai ô; dọc: sách lật dọc, mỗi trang ba vòm. */
    'sach-co-tich': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var len = (1 - K.easeOut((lt - 0.1) / 1.4)) * u * 8;
      var bw = P ? W * 0.92 : W * 0.86;
      var bh = P ? H * 0.74 : H * 0.86;
      var cx = W / 2;
      var cy = H / 2 + len;
      var x0 = cx - bw / 2;
      var y0 = cy - bh / 2;
      var m = u * 2.2;
      // bìa sách da tím + mép trang
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#3a2468';
      K.roundRectPath(ctx, x0 - u * 1.2, y0 - u * 1.2, bw + u * 2.4, bh + u * 2.4, u * 0.8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 215, 154, .7)';
      ctx.lineWidth = Math.max(1, u * 0.15);
      ctx.stroke();
      // hai trang
      [0, 1].forEach(function (p) {
        var px = P ? x0 : x0 + p * bw / 2;
        var py = P ? y0 + p * bh / 2 : y0;
        var pw = P ? bw : bw / 2;
        var ph = P ? bh / 2 : bh;
        var lg = P ? ctx.createLinearGradient(0, py, 0, py + ph) : ctx.createLinearGradient(px, 0, px + pw, 0);
        // gáy sách tối dần ở giữa
        if (p === 0) { lg.addColorStop(0, '#fbf3e2'); lg.addColorStop(0.85, '#f1e2c4'); lg.addColorStop(1, '#bfa47a'); } else { lg.addColorStop(0, '#bfa47a'); lg.addColorStop(0.15, '#f1e2c4'); lg.addColorStop(1, '#fbf3e2'); }
        ctx.fillStyle = lg;
        ctx.fillRect(px, py, pw, ph);
      });
      ctx.restore();
      // ô ảnh của từng trang
      var o = [];
      if (P) {
        [0, 1].forEach(function (p) {
          var py = y0 + p * bh / 2 + m;
          var ph = bh / 2 - m * 2;
          var ow = (bw - m * 4) / 3;
          for (var k = 0; k < 3; k++) o.push(['vom', x0 + m + k * (ow + m), py, ow, ph]);
        });
      } else {
        [0, 1].forEach(function (p) {
          var px = x0 + p * bw / 2 + m * 1.3;
          var pw = bw / 2 - m * 2.6;
          var ph = bh - m * 2;
          var py = y0 + m;
          var ow = (pw - m) * 0.5;
          var oh = (ph - m) / 2;
          // trang trái: vòm bên trái; trang phải: vòm bên phải (đối xứng qua gáy)
          var xv = p ? px + pw - ow : px;
          var xo = p ? px : px + ow + m;
          o.push(['vom', xv, py, ow, ph]);
          o.push(['o', xo, py, ow, oh]);
          o.push(['o', xo, py + oh + m, ow, oh]);
        });
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        if (!c) return;
        var ai = S.hien(lt, dur, 0.3 + i * 0.12);
        var hinh = c[0] === 'vom' ? vom(c[1] + c[3] / 2, c[2] + c[4] / 2, c[3], c[4]) : function (g) { K.roundRectPath(g, c[1], c[2], c[3], c[4], u * 0.6); };
        S.anh(ctx, R, slot, hinh, c[1], c[2], c[3], c[4], lt, dur, ai);
        // khung mực nâu + chỉ vàng như tranh minh hoạ sách
        ctx.save();
        ctx.globalAlpha = ai;
        ctx.beginPath();
        hinh(ctx);
        ctx.strokeStyle = 'rgba(120, 80, 30, .85)';
        ctx.lineWidth = Math.max(1.5, u * 0.35);
        ctx.stroke();
        ctx.beginPath();
        hinh(ctx);
        ctx.strokeStyle = 'rgba(255, 226, 160, .9)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.stroke();
        ctx.restore();
      });
      // dải đánh dấu trang ở gáy
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgb(214, 90, 140)';
      ctx.fillRect((P ? x0 + bw * 0.82 : cx) - u * 0.6, y0 + bh - u * 0.5, u * 1.2, u * 3.4 + Math.sin(lt * 1.2) * u * 0.3);
      ctx.restore();
      buiTien(ctx, R, cx, cy, bw * 0.56, bh * 0.56, lt, a, 43, 30);
    }
  };

  S.dinh('lau-dai', {
    effect: 'lau-dai',
    mau: [VANG, TIM, KEM],
    nen: ['#150f3c', '#2e1e62', '#6c3c88'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fffaf4',
      inkSoft: '#e8dcf0',
      accent: '#ffd796',
      accentDeep: '#ffe6b8',
      line: '255, 215, 150',
      metal: [[0, '#fffbe8'], [0.32, '#ffe0a8'], [0.62, '#e0b0ee'], [1, '#fff4dc']],
      shine: '255, 240, 220',
      textGlow: 'rgba(220, 150, 240, .42)',
      textHalo: 'rgba(12, 8, 30, .92)',
      paper: '#2a1f50',
      paperStroke: 'rgba(255, 215, 150, .5)',
      printRadius: 0.7,
      blank: '#2e2456',
      blankLine: '255, 215, 150',
      blankText: '255, 244, 228',
      blankLabel: '232, 220, 240',
      shadow: 'rgba(6, 4, 18, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '8, 6, 22',
      wash: '20, 14, 48'
    }
  });
})(window);
