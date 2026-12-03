/*
 * Mẫu slide ảnh cưới "Gatsby Art Deco" (art-deco) — bản slide ảnh của màn thông tin cùng tên (tiệc Gatsby thập niên 1920).
 * Nền + chuyển cảnh (mống mắt vàng khép, nắng vàng bùng ra, hoa văn tự vẽ lại) là effect của màn thông tin.
 *
 * Bảy bố cục lấy KIẾN TRÚC ART DECO làm ý chính: gương mặt trời, cửa vòm, tháp bậc thang, kim cương, ô kính bát giác.
 * Tông đen tuyền + vàng kim phát quang; mọi khung có nét kép (nét vàng dày + chỉ mảnh song song) TỰ VẼ ra lúc vào cảnh.
 *   guong-mat-troi 1 ảnh  ảnh tròn trong gương mặt trời Gatsby, tia dài ngắn xen kẽ vươn ra, tên đôi bên dưới
 *   cua-vom        1 ảnh  ảnh trong cửa vòm cao, quạt nan vàng xoè sau đỉnh vòm, ba vạch tốc độ hai bên
 *   doi-cot        2 ảnh  hai cửa vòm đứng cạnh nhau, cột giữa chuỗi hình thoi + quạt nhỏ trên đỉnh
 *   ba-thap        3 ảnh  ba tháp đỉnh bậc thang (ziggurat), tháp giữa cao nhất; khổ dọc: một trên hai dưới
 *   kim-cuong      4 ảnh  hình thoi lớn chia bốn thoi nhỏ, bốn mảnh trượt vào từ bốn phía, tia toả từ bốn đỉnh
 *   cao-oc         5 ảnh  đường chân trời năm toà cao ốc (đỉnh vòm / bậc / chóp nhọn); khổ dọc: ba tháp trên, hai vòm dưới
 *   o-kinh         6 ảnh  sáu ô kính bát giác lát kín, hình thoi vàng chèn ở chỗ bốn góc vát gặp nhau; ô lật mở lần lượt
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mọi khung là ĐA GIÁC điểm (cung tròn đã lấy mẫu) để dùng chung: nét kép (noRa = dời cạnh ra ngoài), chu vi cho nét tự
 *    vẽ (setLineDash), hộp bao cho drawCover. Ảnh chỉ bị CẮT theo đa giác, không bao giờ bị kéo theo.
 * ⚠️ Ô lật / mảnh trượt chỉ đổi HÌNH CẮT, ảnh vẫn vẽ phủ hộp bao cố định của ô → không méo, không giật.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '240, 200, 120';
  var VANG_DAM = '196, 136, 48';
  var NGA = '255, 244, 214';

  /* ───────────── hình học đa giác (mảng phẳng [x, y, x, y, ...]) ───────────── */

  /** Dời mọi cạnh ra ngoài `d` (d âm = thu vào): giao của các cạnh đã dời, góc nhọn quá thì kẹp lại. */
  function noRa(p, d) {
    var n = p.length / 2;
    var dt = 0;
    var i;
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n;
      dt += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1];
    }
    var chieu = dt > 0 ? 1 : -1;                                   // y hướng xuống: dt > 0 là thuận chiều kim đồng hồ
    var q = [];
    for (i = 0; i < n; i++) {
      var a = (i + n - 1) % n;
      var b = (i + 1) % n;
      var x = p[i * 2];
      var y = p[i * 2 + 1];
      var d1x = x - p[a * 2];
      var d1y = y - p[a * 2 + 1];
      var d2x = p[b * 2] - x;
      var d2y = p[b * 2 + 1] - y;
      var l1 = Math.hypot(d1x, d1y) || 1;
      var l2 = Math.hypot(d2x, d2y) || 1;
      var n1x = d1y / l1 * chieu;
      var n1y = -d1x / l1 * chieu;
      var n2x = d2y / l2 * chieu;
      var n2y = -d2x / l2 * chieu;
      var k = Math.max(0.35, 1 + n1x * n2x + n1y * n2y);
      q.push(x + d * (n1x + n2x) / k, y + d * (n1y + n2y) / k);
    }
    return q;
  }

  function chuVi(p) {
    var L = 0;
    for (var i = 0; i < p.length; i += 2) {
      var j = (i + 2) % p.length;
      L += Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]);
    }
    return L;
  }

  function bao(p) {
    var x0 = 1e9;
    var y0 = 1e9;
    var x1 = -1e9;
    var y1 = -1e9;
    for (var i = 0; i < p.length; i += 2) {
      x0 = Math.min(x0, p[i]);
      x1 = Math.max(x1, p[i]);
      y0 = Math.min(y0, p[i + 1]);
      y1 = Math.max(y1, p[i + 1]);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /** Co giãn đa giác quanh (cx, cy): dùng cho ô lật (sx < 1) — chỉ đổi hình cắt. */
  function coGian(p, cx, cy, sx, sy) {
    var q = [];
    for (var i = 0; i < p.length; i += 2) q.push(cx + (p[i] - cx) * sx, cy + (p[i + 1] - cy) * sy);
    return q;
  }

  function doi(p, dx, dy) {
    var q = [];
    for (var i = 0; i < p.length; i += 2) q.push(p[i] + dx, p[i + 1] + dy);
    return q;
  }

  /** Cửa vòm: thân chữ nhật rộng w, đáy ở y1, cao h, đỉnh nửa tròn. */
  function vom(cx, y1, w, h) {
    var r = w / 2;
    var yc = y1 - h + r;
    var p = [cx - r, y1];
    for (var i = 0; i <= 28; i++) {
      var g = PI + i / 28 * PI;
      p.push(cx + Math.cos(g) * r, yc + Math.sin(g) * r);
    }
    p.push(cx + r, y1);
    return p;
  }

  /** Tháp đỉnh bậc thang (ziggurat): `n` bậc, mỗi bậc thụt vào `st`, cao `sh`; `chop` > 0 thêm chóp nhọn trên cùng. */
  function thap(cx, y1, w, h, n, st, sh, chop) {
    var L = cx - w / 2;
    var Rr = cx + w / 2;
    var yb = y1 - h + n * sh + (chop || 0);                          // mép trên của thân (chưa tính bậc)
    // đi từ đáy trái lên, mỗi bậc = (vào st) rồi (lên sh); lên tới đỉnh thì đi xuống phía phải đối xứng
    var p = [L, y1, L, yb];
    var x = L;
    var y = yb;
    var k;
    for (k = 0; k < n; k++) {
      x += st;
      p.push(x, y);
      y -= sh;
      p.push(x, y);
    }
    if (chop) p.push(cx, y - chop);
    for (k = 0; k < n; k++) {
      p.push(2 * cx - x, y);
      y += sh;
      p.push(2 * cx - x, y);
      x -= st;
    }
    p.push(Rr, yb, Rr, y1);
    return p;
  }

  /** Bát giác: hộp w × h tâm (cx, cy), vát góc `c`. */
  function batGiac(cx, cy, w, h, c) {
    var x0 = cx - w / 2;
    var y0 = cy - h / 2;
    var x1 = cx + w / 2;
    var y1 = cy + h / 2;
    return [x0 + c, y0, x1 - c, y0, x1, y0 + c, x1, y1 - c, x1 - c, y1, x0 + c, y1, x0, y1 - c, x0, y0 + c];
  }

  function thoi(cx, cy, a, b) {
    return [cx, cy - b, cx + a, cy, cx, cy + b, cx - a, cy];
  }

  /* ───────────── nét vàng ───────────── */

  /** Độ hiện của NÉT khung: hiện sớm hơn ảnh (nét vẽ ra trước, ảnh hiện sau). */
  function hienNet(lt, dur, tre) {
    return K.smooth((lt - 0.12 - (tre || 0)) / 0.3) * K.smooth((dur - lt - 0.05) / 0.75);
  }

  /** Tiến độ nét tự vẽ 0 → 1. */
  function veNet(lt, tre) {
    return K.easeInOut((lt - 0.15 - (tre || 0)) / 1.25);
  }

  /** Viền kép của một đa giác: viền phát quang của kit + chỉ mảnh song song bên ngoài; `ve` < 1 thì nét đang tự vẽ. */
  function vienKep(ctx, R, p, alpha, ve, day) {
    if (alpha <= 0.01 || ve <= 0.001) return;
    var q = noRa(p, R.u * 1.15 * (day || 1));
    ctx.save();
    if (ve < 1) ctx.setLineDash([chuVi(p) * ve, 1e6]);
    S.vien(ctx, R, S.daGiac(p), alpha, day);
    if (ve < 1) ctx.setLineDash([chuVi(q) * ve, 1e6]);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = Math.max(1, R.u * 0.1);
    ctx.strokeStyle = 'rgba(' + VANG + ', ' + (0.75 * alpha).toFixed(3) + ')';
    ctx.beginPath();
    S.daGiac(q)(ctx);
    ctx.stroke();
    ctx.restore();
  }

  /** Một ô ảnh hình đa giác `p`: quầng + ảnh (phủ hộp bao `hop`, mặc định hộp bao của p) + viền kép tự vẽ. */
  function oAnh(ctx, R, slot, p, lt, dur, tre, day, hop) {
    var b = hop || bao(p);
    var a = S.hien(lt, dur, tre);
    var an = hienNet(lt, dur, tre);
    S.quang(ctx, R, b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) * 1.05, a * 0.55);
    S.anh(ctx, R, slot, S.daGiac(p), b.x, b.y, b.w, b.h, lt, dur, a);
    vienKep(ctx, R, p, an, veNet(lt, tre), day);
  }

  /** Ánh kim trượt chéo qua mặt ảnh (như ánh đèn trên mặt gương) — mỗi ~7 giây một lượt. */
  function anhKim(ctx, R, p, lt, alpha, pha) {
    var k = ((lt + (pha || 0)) * 0.16) % 1.15 - 0.075;
    if (alpha <= 0.01 || k < 0 || k > 1) return;
    var b = bao(p);
    var x = b.x - b.h * 0.6 + (b.w + b.h * 1.2) * k;
    ctx.save();
    ctx.beginPath();
    S.daGiac(p)(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var g = ctx.createLinearGradient(x - b.h * 0.35, b.y, x + b.h * 0.15, b.y + b.h * 0.5);
    g.addColorStop(0, 'rgba(' + NGA + ', 0)');
    g.addColorStop(0.5, 'rgba(' + NGA + ', ' + (0.22 * alpha).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + NGA + ', 0)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  }

  /**
   * Tia mặt trời Art Deco: `so` tia hình nêm, dài (r1) ngắn (r2) xen kẽ, gốc ở r0, trong cung [a0, a1] (mặc định cả vòng).
   * Một đường dẫn, một lần tô gradient toả tròn → rẻ dù nhiều tia.
   */
  function tiaNang(ctx, R, cx, cy, r0, r1, r2, so, quay, alpha, a0, a1) {
    if (alpha <= 0.01) return;
    var tron = a0 === undefined;
    var buoc = (tron ? TAU : a1 - a0) / (tron ? so : so - 1);
    var nua = buoc * 0.26;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    for (var i = 0; i < so; i++) {
      var g = (tron ? 0 : a0) + i * buoc + quay;
      var rr = i % 2 ? r2 : r1;
      ctx.moveTo(cx + Math.cos(g - nua) * r0, cy + Math.sin(g - nua) * r0);
      ctx.lineTo(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr);
      ctx.lineTo(cx + Math.cos(g + nua) * r0, cy + Math.sin(g + nua) * r0);
      ctx.closePath();
    }
    var gr = ctx.createRadialGradient(cx, cy, r0, cx, cy, Math.max(r1, r2));
    gr.addColorStop(0, 'rgba(' + NGA + ', ' + (0.6 * alpha).toFixed(3) + ')');
    gr.addColorStop(0.35, 'rgba(' + VANG + ', ' + (0.42 * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + VANG_DAM + ', 0)');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
  }

  /** Hình thoi vàng đặc (điểm nút hoa văn), tâm sáng. */
  function thoiVang(ctx, R, x, y, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(' + VANG + ', .85)';
    ctx.beginPath();
    S.daGiac(thoi(x, y, s * 0.62, s))(ctx);
    ctx.fill();
    ctx.fillStyle = 'rgba(' + NGA + ', .9)';
    ctx.beginPath();
    S.daGiac(thoi(x, y, s * 0.26, s * 0.42))(ctx);
    ctx.fill();
    ctx.restore();
  }

  /** Nét vàng mảnh theo danh sách đoạn [x0, y0, x1, y1, ...]. */
  function ke(ctx, R, doan, rong, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(' + VANG + ', ' + (0.8 * alpha).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, rong);
    ctx.beginPath();
    for (var i = 0; i < doan.length; i += 4) {
      ctx.moveTo(doan[i], doan[i + 1]);
      ctx.lineTo(doan[i + 2], doan[i + 3]);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Ba vạch tốc độ dài ngắn so le, kết bằng hình thoi; `huong` = −1 chạy sang trái, 1 sang phải; vươn ra theo `k`. */
  function vachTocDo(ctx, R, x, y, huong, dai, k, alpha) {
    var u = R.u;
    var doan = [];
    [[-1, 0.62], [0, 1], [1, 0.62]].forEach(function (v) {
      var L = dai * v[1] * k;
      doan.push(x, y + v[0] * u * 1.1, x + huong * L, y + v[0] * u * 1.1);
    });
    ke(ctx, R, doan, u * 0.16, alpha);
    thoiVang(ctx, R, x + huong * (dai * k + u * 1.2), y, u * 0.9, alpha * k);
  }

  /** Cột chuỗi hình thoi: vạch đứng từ y0 tới y1 tại x, hình thoi cách đều, nhấp nháy lần lượt. */
  function cotThoi(ctx, R, x, y0, y1, lt, alpha) {
    var u = R.u;
    ke(ctx, R, [x - u * 0.45, y0, x - u * 0.45, y1, x + u * 0.45, y0, x + u * 0.45, y1], u * 0.1, alpha * 0.8);
    var so = Math.max(3, Math.round((y1 - y0) / (u * 7)));
    for (var i = 0; i <= so; i++) {
      var nh = 0.6 + 0.4 * Math.pow(0.5 + 0.5 * Math.sin(lt * 2.2 - i * 0.9), 4);
      thoiVang(ctx, R, x, y0 + (y1 - y0) * i / so, u * (i % 2 ? 0.8 : 1.2), alpha * nh);
    }
  }

  /** Quạt nan nhỏ (nửa trên) — tia + hai vòng sườn, tâm (cx, cy). */
  function quatNan(ctx, R, cx, cy, r, k, lt, alpha) {
    if (alpha <= 0.01) return;
    tiaNang(ctx, R, cx, cy, r * 0.18, r * k, r * 0.72 * k, 13, 0, alpha, PI * 1.06, PI * 1.94);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + VANG + ', ' + (0.7 * alpha).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, R.u * 0.12);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5 * k, PI * 1.02, PI * 1.98);
    ctx.moveTo(cx + Math.cos(PI * 1.02) * r * 1.02 * k, cy + Math.sin(PI * 1.02) * r * 1.02 * k);
    ctx.arc(cx, cy, r * 1.02 * k, PI * 1.02, PI * 1.98);
    ctx.stroke();
    ctx.restore();
    void lt;
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* GƯƠNG MẶT TRỜI: ảnh tròn là mặt gương Gatsby, tia dài ngắn xen kẽ vươn ra rồi xoay rất chậm, vành kép bậc. */
    'guong-mat-troi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.31 : H * 0.28;
      var cx = W / 2;
      var cy = P ? H * 0.44 : H * 0.455;
      var a = S.hien(lt, dur);
      var an = hienNet(lt, dur);
      var mo = K.easeOut((lt - 0.2) / 1.6);
      var tho = 1 + 0.03 * Math.sin(lt * 1.1);
      var quay = lt * 0.025;
      // hai tầng tia: tầng sau dài, mảnh; tầng trước ngắn, dày
      tiaNang(ctx, R, cx, cy, r * 1.1, r * (1.1 + 0.33 * mo * tho), r * (1.1 + 0.2 * mo), 48, quay, an * 0.85);
      tiaNang(ctx, R, cx, cy, r * 1.08, r * (1.08 + 0.18 * mo), r * (1.08 + 0.1 * mo), 24, -quay * 0.6 + PI / 24, an);
      // vòng hạt châu giữa hai tầng tia
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 24; i++) {
        var g = i / 24 * TAU - quay * 0.6;
        var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * 1.8 - i * 0.7), 3);
        S.hat(ctx, R, cx + Math.cos(g) * r * 1.06, cy + Math.sin(g) * r * 1.06, u * (0.3 + 0.35 * nh), an * mo * (0.5 + 0.5 * nh), i % 6 === 0);
      }
      ctx.restore();
      var p = [];                                                            // vòng tròn lấy mẫu 64 điểm
      for (var j = 0; j < 64; j++) p.push(cx + Math.cos(j / 64 * TAU - PI / 2) * r, cy + Math.sin(j / 64 * TAU - PI / 2) * r);
      oAnh(ctx, R, s.slots[0], p, lt, dur, 0, 1.2);
      anhKim(ctx, R, p, lt, a, 3);
      S.ten(ctx, R, W / 2, P ? H * 0.82 : H * 0.925, lt, dur, 1.4);
    },

    /* CỬA VÒM: ảnh trong cửa vòm cao, quạt nan xoè sau đỉnh vòm, ba vạch tốc độ hai bên, hình thoi dưới chân. */
    'cua-vom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.66 : H * 0.54;
      var h = P ? H * 0.6 : H * 0.72;
      var cx = W / 2;
      var y1 = P ? H * 0.82 : H * 0.88;
      var r = w / 2;
      var yc = y1 - h + r;
      var an = hienNet(lt, dur);
      var mo = K.easeOut((lt - 0.35) / 1.5);
      // quạt nan sau đỉnh vòm: dài tối đa tới cách mép trên và hai mép bên một khoảng an toàn
      var rMax = Math.min(r * 1.95, yc - u * 2.2, (W / 2 - u * 2.2) / Math.cos(PI * 0.06));
      tiaNang(ctx, R, cx, yc, r * 1.12, rMax * mo, (r * 1.12 + (rMax - r * 1.12) * 0.62) * mo, 25, 0, an, PI * 1.06, PI * 1.94);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(' + VANG + ', ' + (0.55 * an * mo).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      ctx.arc(cx, yc, Math.max(r * 1.13, rMax * 0.82 * mo), PI * 1.03, PI * 1.97);
      ctx.stroke();
      ctx.restore();
      var p = vom(cx, y1, w, h);
      oAnh(ctx, R, s.slots[0], p, lt, dur, 0, 1.2);
      anhKim(ctx, R, p, lt, S.hien(lt, dur), 1);
      // vạch tốc độ ở giữa thân vòm, vươn ra hai bên
      var k = K.easeOut((lt - 0.6) / 1.1);
      var ym = y1 - h * (P ? 0.32 : 0.36);
      var dai = Math.min((W / 2 - r) - u * 7, P ? u * 6 : u * 20);
      if (dai > u * 2) {
        vachTocDo(ctx, R, cx - r - u * 2.4, ym, -1, dai, k, an);
        vachTocDo(ctx, R, cx + r + u * 2.4, ym, 1, dai, k, an);
      }
      thoiVang(ctx, R, cx, y1 + u * 2.6, u * 1.3, an * k);
      ke(ctx, R, [cx - r * 0.8 * k, y1 + u * 2.6, cx - u * 2, y1 + u * 2.6, cx + u * 2, y1 + u * 2.6, cx + r * 0.8 * k, y1 + u * 2.6], u * 0.12, an * k);
    },

    /* ĐÔI CỘT: hai cửa vòm cao đứng cạnh nhau, giữa là cột chuỗi hình thoi, trên đỉnh cột một quạt nan nhỏ. */
    'doi-cot': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.375 : W * 0.3;
      var h = P ? H * 0.6 : H * 0.76;
      var y1 = P ? H * 0.8 : H * 0.9;
      var dx = P ? W * 0.235 : W * 0.215;
      var cx = W / 2;
      var an = hienNet(lt, dur);
      var k = K.easeOut((lt - 0.5) / 1.3);
      // cột giữa + quạt
      var yTop = y1 - h * 0.78;
      cotThoi(ctx, R, cx, yTop + (y1 - yTop) * (1 - k), y1, lt, an);
      quatNan(ctx, R, cx, yTop, Math.min(dx - w / 2 + u * 3, u * 9), k, lt, an);
      s.slots.forEach(function (slot, i) {
        var x = cx + (i ? dx : -dx);
        var lech = (1 - K.easeOut((lt - 0.2 - i * 0.15) / 1.3)) * u * 6;        // trồi lên nhẹ lúc vào
        var p = vom(x, y1 + lech, w, h);
        oAnh(ctx, R, slot, p, lt, dur, i * 0.15, 1, { x: x - w / 2, y: y1 - h, w: w, h: h });
      });
      // chân đế chung: một vạch dài + ba thoi
      var d = W * (P ? 0.46 : 0.4) * k;
      ke(ctx, R, [cx - d, y1 + u * 2.4, cx + d, y1 + u * 2.4], u * 0.14, an);
      thoiVang(ctx, R, cx - d, y1 + u * 2.4, u, an * k);
      thoiVang(ctx, R, cx + d, y1 + u * 2.4, u, an * k);
    },

    /* BA THÁP: ba tháp đỉnh bậc thang kiểu ziggurat; khổ ngang tháp giữa cao nhất, khổ dọc một tháp lớn trên hai tháp dưới. */
    'ba-thap': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var an = hienNet(lt, dur);
      var o = P
        ? [[0.5, 0.51, 0.64, 0.41], [0.275, 0.92, 0.4, 0.36], [0.725, 0.92, 0.4, 0.36]]      // [cx, đáy, rộng (phần W), cao (phần H)]
        : [[0.5, 0.92, 0.29, 0.8], [0.2, 0.92, 0.25, 0.64], [0.8, 0.92, 0.25, 0.64]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        var h = c[3] * H;
        var st = w * 0.085;
        var p = thap(c[0] * W, c[1] * H, w, h, 3, st, u * 2.3, 0);
        var tre = i ? 0.15 + i * 0.1 : 0;
        oAnh(ctx, R, slot, p, lt, dur, tre, i ? 0.9 : 1.1);
        // tia nắng nhỏ trên đỉnh mỗi tháp
        var mo = K.easeOut((lt - 0.8 - tre) / 1.2);
        var yd = c[1] * H - h;
        // tâm quạt nằm dưới mặt đỉnh một chút → tia mọc ra ngay từ mặt đỉnh tháp
        if (!P || i === 0) tiaNang(ctx, R, c[0] * W, yd + w * 0.14, w * 0.2, w * 0.2 + u * 3.2 * mo, w * 0.2 + u * 1.8 * mo, 15, 0, an * 0.9, PI * 1.12, PI * 1.88);
      });
      var al = S.hien(lt, dur);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, o[0][0] * W, o[0][1] * H - o[0][3] * H, u * 1.6, al * (0.75 + 0.25 * Math.sin(lt * 1.7)), true);
      ctx.restore();
    },

    /* KIM CƯƠNG: thoi lớn chia bốn thoi nhỏ, mỗi mảnh trượt vào từ phía của nó; tia vàng toả từ bốn đỉnh, tâm loé sao. */
    'kim-cuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      var A = P ? W * 0.43 : W * 0.38;                                      // nửa đường chéo ngang
      var B = P ? H * 0.38 : H * 0.42;                                      // nửa đường chéo đứng
      var khe = u * 0.7;
      var an = hienNet(lt, dur);
      var huong = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      // tia toả từ bốn đỉnh thoi lớn
      var mo = K.easeOut((lt - 0.9) / 1.2);
      var tia = [];
      huong.forEach(function (hg) {
        var x = cx + hg[0] * (A + u * 2);
        var y = cy + hg[1] * (B + u * 2);
        var dai = (hg[0] ? Math.min(W / 2 - A - u * 4.5, u * 14) : Math.min(H / 2 - B - u * 4.5, u * 14)) * mo;
        if (dai > 1) for (var t = -1; t <= 1; t++) {
          var g = Math.atan2(hg[1], hg[0]) + t * 0.32;
          tia.push(x, y, x + Math.cos(g) * dai * (t ? 0.7 : 1), y + Math.sin(g) * dai * (t ? 0.7 : 1));
        }
      });
      ke(ctx, R, tia, u * 0.14, an);
      s.slots.forEach(function (slot, i) {
        var hg = huong[i];
        var tcx = cx + hg[0] * A / 2;
        var tcy = cy + hg[1] * B / 2;
        var b = 1 - K.easeOut((lt - 0.2 - i * 0.12) / 1.4);
        var tx = hg[0] * (khe + b * A * 0.5);
        var ty = hg[1] * (khe + b * B * 0.5);
        var p = doi(thoi(tcx, tcy, A / 2 - khe * 0.7, B / 2 - khe * 0.7), tx, ty);
        oAnh(ctx, R, slot, p, lt, dur, i * 0.12, 0.85, { x: tcx - A / 2 + tx, y: tcy - B / 2 + ty, w: A, h: B });
      });
      vienKep(ctx, R, thoi(cx, cy, A + u * 1.6, B + u * 1.6), an * 0.8, veNet(lt, 0.4), 0.6);
      var al = S.hien(lt, dur);
      thoiVang(ctx, R, cx, cy, u * 1.6, al);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, cx, cy, u * 1.9, al * (0.7 + 0.3 * Math.sin(lt * 2.1)), true);
      ctx.restore();
    },

    /* CAO ỐC: đường chân trời năm toà nhà Art Deco (đỉnh vòm, bậc thang, chóp nhọn ở giữa), mọc lên lần lượt từ giữa ra.
       Khổ dọc: ba tháp hàng trên, hai cửa vòm rộng hàng dưới. */
    'cao-oc': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var an = hienNet(lt, dur);
      var o;                                                              // [cx, đáy, rộng, cao, kiểu đỉnh, thứ tự hiện]
      if (P) {
        o = [[0.5, 0.49, 0.27, 0.39, 'nhon', 0], [0.2, 0.49, 0.27, 0.32, 'bac', 1], [0.8, 0.49, 0.27, 0.32, 'bac', 1],
          [0.275, 0.91, 0.4, 0.36, 'vom', 2], [0.725, 0.91, 0.4, 0.36, 'vom', 2]];
      } else {
        o = [[0.5, 0.92, 0.17, 0.78, 'nhon', 0], [0.315, 0.92, 0.17, 0.66, 'bac', 1], [0.685, 0.92, 0.17, 0.66, 'bac', 1],
          [0.13, 0.92, 0.17, 0.54, 'vom', 2], [0.87, 0.92, 0.17, 0.54, 'vom', 2]];
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        var h = c[3] * H;
        var x = c[0] * W;
        var y1 = c[1] * H;
        var tre = c[5] * 0.18;
        var p = c[4] === 'vom' ? vom(x, y1, w, h)
          : c[4] === 'bac' ? thap(x, y1, w, h, 2, w * 0.12, u * 2.4, 0)
          : thap(x, y1, w, h, 3, w * 0.1, u * 1.9, u * 4.2);
        oAnh(ctx, R, slot, p, lt, dur, tre, 0.85);
        if (c[4] === 'nhon') {
          // cột thu lôi trên chóp giữa, đầu loé sáng
          var yc = y1 - h;
          var k = K.easeOut((lt - 1) / 0.8);
          ke(ctx, R, [x, yc - u * 0.4, x, yc - u * 0.4 - u * 2.6 * k], u * 0.16, an);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          S.hat(ctx, R, x, yc - u * 0.4 - u * 2.6 * k, u * 1.1, an * k * (0.7 + 0.3 * Math.sin(lt * 2.4)), true);
          ctx.restore();
        }
      });
      // vạch nền chung dưới chân các toà
      var k2 = K.easeOut((lt - 0.4) / 1.4);
      var yb = (P ? 0.91 : 0.92) * H + u * 2.2;
      ke(ctx, R, [W / 2 - W * 0.44 * k2, yb, W / 2 + W * 0.44 * k2, yb], u * 0.14, an);
      if (P) ke(ctx, R, [W / 2 - W * 0.44 * k2, 0.49 * H + u * 2.2, W / 2 + W * 0.44 * k2, 0.49 * H + u * 2.2], u * 0.12, an * 0.8);
    },

    /* Ô KÍNH: sáu ô bát giác lát kín như cửa kính sảnh khách sạn Gatsby; chỗ bốn góc vát gặp nhau chèn hình thoi vàng.
       Mỗi ô LẬT MỞ (hình cắt giãn từ một vạch giữa) lần lượt theo đường chéo. */
    'o-kinh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var khe = u * 0.9;
      var tw = P ? W * 0.415 : W * 0.29;
      var th = P ? H * 0.265 : H * 0.4;
      var vat = Math.min(tw, th) * 0.2;
      var x0 = W / 2 - (cot * tw + (cot - 1) * khe) / 2;
      var y0 = H / 2 - (hang * th + (hang - 1) * khe) / 2;
      var an = hienNet(lt, dur);
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var h = Math.floor(i / cot);
        var cx = x0 + c * (tw + khe) + tw / 2;
        var cy = y0 + h * (th + khe) + th / 2;
        var tre = (c + h) * 0.14;
        var lat = K.easeOut((lt - 0.2 - tre) / 0.9);
        var p = batGiac(cx, cy, tw, th, vat);
        if (lat < 1) p = coGian(p, cx, cy, Math.max(0.02, lat), 1);
        oAnh(ctx, R, slot, p, lt, dur, tre, 0.8, { x: cx - tw / 2, y: cy - th / 2, w: tw, h: th });
      });
      // hình thoi ở các giao điểm bên trong lưới (nơi bốn góc vát chừa ra một ô thoi)
      var k = K.easeOut((lt - 1) / 0.8);
      for (var c = 1; c < cot; c++) {
        for (var h = 1; h < hang; h++) {
          var x = x0 + c * (tw + khe) - khe / 2;
          var y = y0 + h * (th + khe) - khe / 2;
          thoiVang(ctx, R, x, y, (vat * 0.62) * k, an * (0.8 + 0.2 * Math.sin(lt * 2 + c + h)));
        }
      }
    }
  };

  S.dinh('art-deco', {
    effect: 'art-deco',
    mau: [VANG, VANG_DAM, NGA],
    nen: ['#15100a', '#0a0806', '#030202'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fbf3e0',
      inkSoft: '#e8d6ae',
      accent: '#e2be6e',
      accentDeep: '#f2cf86',
      line: '226, 190, 110',
      metal: [[0, '#fff3cc'], [0.3, '#efcc7c'], [0.6, '#b3842f'], [0.82, '#efcc7c'], [1, '#fff3cc']],
      shine: '255, 243, 214',
      textGlow: 'rgba(240, 196, 110, .38)',
      textHalo: 'rgba(6, 6, 8, .92)',
      paper: '#15100a',
      paperStroke: 'rgba(226, 190, 110, .55)',
      printRadius: 0.2,
      blank: '#1c160e',
      blankLine: '226, 190, 110',
      blankText: '251, 243, 224',
      blankLabel: '232, 214, 174',
      shadow: 'rgba(0, 0, 0, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'arch',
      vignette: '3, 2, 2',
      wash: '12, 9, 6'
    }
  });
})(window);
