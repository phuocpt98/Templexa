/*
 * Mẫu slide ảnh cưới "Men Lam Kintsugi" (kintsugi) — bản slide ảnh của màn thông tin cùng tên. Nền (bức sứ trắng hoạ tiết lam)
 * + chuyển cảnh (mặt sứ vỡ thành mảnh, lật, hạ về, vàng lỏng chảy vào khe) là effect của màn thông tin.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền khung là nét vàng kim đặc + bóng lam mờ, không phát quang cộng sáng.
 * Bảy bố cục lấy ĐỒ GỐM MEN LAM + KINTSUGI làm ý chính: ảnh nằm trong đĩa, bình, chén, hoặc là mảnh sứ vỡ được hàn lại
 * bằng đường vàng (mảnh tách ra → bay về khớp lại → vàng chảy dọc khe, loé một nhịp rồi dịu thành chỉ vàng có ánh kim chạy).
 *   dia-su    1 ảnh  ảnh là lòng đĩa sứ, vành đĩa vẽ cánh sen lam, hai vết nứt vàng trên vành; tên đôi bên dưới
 *   binh-mai  1 ảnh  ảnh trong dáng bình mai (miệng nhỏ, vai đầy), vòng mây như ý trên vai, cánh sen ở chân, vết hàn vàng
 *   hai-manh  2 ảnh  tấm sứ vỡ đôi theo đường răng cưa, hai nửa bay về ghép lại, vàng chảy dọc khe
 *   ba-chen   3 ảnh  ba chén trà men lam (khổ dọc: một trên hai dưới), khói trà lượn, mỗi chén một vết hàn vàng
 *   bon-manh  4 ảnh  đĩa bầu dục vỡ bốn mảnh từ một điểm lệch tâm, mảnh dạt ra rồi hàn lại
 *   nam-dia   5 ảnh  năm đĩa sứ treo tường: một đĩa lớn giữa, bốn đĩa nhỏ quanh, mỗi đĩa một kiểu vành
 *   sau-manh  6 ảnh  tấm sứ vỡ sáu mảnh theo lưới lệch, mảnh xoay nhẹ bay về, mạng đường vàng loé lên
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mảnh vỡ dùng CHUNG một đường răng cưa cho hai mảnh kề nhau (sinh từ hash của chỉ số cạnh) → khớp khít, không hở.
 * ⚠️ Mảnh bay = dời + xoay CẢ mảnh lẫn hộp ảnh (phép cứng) → ảnh không méo, không trượt trong khung.
 * ⚠️ Vành đĩa vẽ sẵn một lần thành ảnh (bộ đệm theo bán kính + kiểu), mỗi khung chỉ drawImage.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '196, 150, 62';
  var LAM_BONG = '30, 56, 130';
  var KEM = '255, 240, 200';
  var LAM_DAM = '#173483';
  var LAM = '#2b56ad';
  var TRONG = 0.74;                                                  // bán kính lòng đĩa / bán kính đĩa

  /* ───────────── hình học ───────────── */

  /** Đường nứt răng cưa từ (x0, y0) tới (x1, y1): `so` đoạn, lệch ngang tối đa `bien` × chiều dài; hai đầu giữ nguyên. */
  function nut(x0, y0, x1, y1, so, bien, seed) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var L = Math.hypot(dx, dy) || 1;
    var nx = -dy / L;
    var ny = dx / L;
    var p = [x0, y0];
    for (var i = 1; i < so; i++) {
      var k = (i + (K.hash(seed + i * 1.7) - 0.5) * 0.6) / so;
      var lech = ((i % 2 ? 0.55 : -0.55) + (K.hash(seed + i * 3.1) - 0.5)) * bien * L;
      p.push(x0 + dx * k + nx * lech, y0 + dy * k + ny * lech);
    }
    p.push(x1, y1);
    return p;
  }

  /** Đảo chiều một đường điểm [x, y, ...]. */
  function dao(p) {
    var q = [];
    for (var i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]);
    return q;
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

  function trongTam(p) {
    var x = 0;
    var y = 0;
    for (var i = 0; i < p.length; i += 2) {
      x += p[i];
      y += p[i + 1];
    }
    return [x / (p.length / 2), y / (p.length / 2)];
  }

  /* ───────────── đường vàng kintsugi ───────────── */

  /** Điểm ở phần `k` (0..1) chiều dài một đường gấp khúc. */
  function diemTren(p, k) {
    var L = 0;
    var i;
    for (i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    var con = L * k;
    for (i = 2; i < p.length; i += 2) {
      var d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      if (con <= d || i === p.length - 2) {
        var f = d ? Math.min(1, con / d) : 0;
        return [p[i - 2] + (p[i] - p[i - 2]) * f, p[i - 1] + (p[i + 1] - p[i - 1]) * f, L];
      }
      con -= d;
    }
    return [p[0], p[1], L];
  }

  /**
   * Đường hàn vàng dọc đường gấp khúc `p`: bóng nâu mảnh → vàng kim → chỉ sáng; `ve` < 1 thì vàng đang chảy từ đầu đường,
   * `loe` > 0 thì có quầng vàng loé (lúc vừa hàn). Hết chảy thì có một đốm ánh kim trôi dọc đường.
   */
  function duongVang(ctx, R, p, alpha, ve, loe, lt, seed) {
    if (alpha <= 0.01 || ve <= 0.001) return;
    var u = R.u;
    var L = diemTren(p, 1)[2];
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (ve < 1) ctx.setLineDash([L * ve, 1e6]);
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    var lop = [[u * 0.62, 'rgba(110, 76, 18, ' + (0.32 * alpha).toFixed(3) + ')'], [u * 0.34, 'rgba(206, 160, 66, ' + alpha.toFixed(3) + ')'],
      [u * 0.11, 'rgba(255, 242, 205, ' + (0.9 * alpha).toFixed(3) + ')']];
    if (loe > 0.01) lop.unshift([u * (1 + 2.2 * loe), 'rgba(250, 210, 120, ' + (0.4 * loe * alpha).toFixed(3) + ')']);
    lop.forEach(function (l) {
      ctx.lineWidth = Math.max(1, l[0]);
      ctx.strokeStyle = l[1];
      ctx.stroke();
    });
    ctx.restore();
    if (ve >= 1) {
      var k = (lt * 0.2 + K.hash(seed)) % 1;
      var d = diemTren(p, k);
      ctx.save();
      S.hat(ctx, R, d[0], d[1], u * 0.9, alpha * Math.pow(Math.sin(k * PI), 2), true);
      ctx.restore();
    }
  }

  /* ───────────── đồ sứ ───────────── */

  /**
   * Vành đĩa sứ (vẽ sẵn, có bộ đệm): mặt sứ trắng ngả lam ở mép, viền lam đậm, dải hoạ tiết (kiểu 0 cánh sen, 1 sóng mây có
   * chấm, 2 hồi văn chấm thoi), hai chỉ lam ôm lòng đĩa, vệt bóng men ở góc trên trái.
   */
  function vanhDia(R, Ro, kieu) {
    var khoa = Math.round(Ro) + '|' + kieu;
    var bo = R.diaCache || (R.diaCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 16) bo = R.diaCache = {};
    var u = R.u;
    var D = Math.ceil(Ro * 2 + 4);
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var o = D / 2;
    var Ri = Ro * TRONG;
    var r1 = Ri + (Ro - Ri) * 0.24;
    var r2 = Ro - (Ro - Ri) * 0.2;
    var rg = g.createRadialGradient(o - Ro * 0.3, o - Ro * 0.35, Ri * 0.4, o, o, Ro);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.72, '#f2f5fb');
    rg.addColorStop(1, '#d8e1f0');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(o, o, Ro, 0, TAU);
    g.arc(o, o, Ri, 0, TAU, true);
    g.fill();
    g.strokeStyle = LAM_DAM;
    g.lineWidth = Math.max(1.5, u * 0.32);
    g.beginPath();
    g.arc(o, o, Ro - u * 0.4, 0, TAU);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.1);
    g.beginPath();
    g.arc(o, o, r2 + (Ro - u * 0.4 - r2) * 0.45, 0, TAU);
    g.stroke();
    var n;
    var i;
    var a;
    if (kieu === 0) {
      // cánh sen: cánh ngoài tô men loang + nét viền, cánh trong chỉ nét
      n = Math.max(12, Math.round(TAU * r2 / (u * 3.4)));
      var hw = PI / n * 0.92;
      g.lineWidth = Math.max(1, u * 0.12);
      for (i = 0; i < n; i++) {
        a = i / n * TAU;
        [[1, 'rgba(43, 86, 173, .26)'], [0.55, null]].forEach(function (v) {
          var rr = r1 + (r2 - r1) * v[0];
          var w = hw * (0.4 + 0.6 * v[0]);
          g.beginPath();
          g.moveTo(o + Math.cos(a - w) * r1, o + Math.sin(a - w) * r1);
          g.quadraticCurveTo(o + Math.cos(a - w * 1.1) * (r1 + (rr - r1) * 0.8), o + Math.sin(a - w * 1.1) * (r1 + (rr - r1) * 0.8), o + Math.cos(a) * rr, o + Math.sin(a) * rr);
          g.quadraticCurveTo(o + Math.cos(a + w * 1.1) * (r1 + (rr - r1) * 0.8), o + Math.sin(a + w * 1.1) * (r1 + (rr - r1) * 0.8), o + Math.cos(a + w) * r1, o + Math.sin(a + w) * r1);
          if (v[1]) {
            g.fillStyle = v[1];
            g.fill();
          }
          g.strokeStyle = LAM;
          g.stroke();
        });
      }
    } else if (kieu === 1) {
      // sóng mây: dải men lam mép ngoài lượn sóng, chấm trắng giữa các ngấn
      n = Math.max(10, Math.round(TAU * r2 / (u * 4.2)));
      g.beginPath();
      for (i = 0; i <= n * 8; i++) {
        a = i / (n * 8) * TAU;
        var rr = r1 + (r2 - r1) * (0.55 + 0.45 * Math.abs(Math.sin(a * n / 2)));
        if (i) g.lineTo(o + Math.cos(a) * rr, o + Math.sin(a) * rr);
        else g.moveTo(o + Math.cos(a) * rr, o + Math.sin(a) * rr);
      }
      g.closePath();
      g.arc(o, o, r1, 0, TAU, true);
      g.fillStyle = 'rgba(43, 86, 173, .55)';
      g.fill();
      g.strokeStyle = LAM_DAM;
      g.lineWidth = Math.max(1, u * 0.1);
      g.stroke();
      g.fillStyle = '#f5f7fa';
      for (i = 0; i < n; i++) {
        a = (i + 0.5) / n * TAU;
        g.beginPath();
        g.arc(o + Math.cos(a) * (r1 + (r2 - r1) * 0.3), o + Math.sin(a) * (r1 + (r2 - r1) * 0.3), Math.max(1, u * 0.28), 0, TAU);
        g.fill();
      }
    } else {
      // hồi văn chấm thoi: hai vòng chỉ, giữa là chuỗi hình thoi lam xen chấm
      n = Math.max(14, Math.round(TAU * (r1 + r2) / 2 / (u * 2.6)));
      g.lineWidth = Math.max(1, u * 0.12);
      g.strokeStyle = LAM;
      g.beginPath();
      g.arc(o, o, r1, 0, TAU);
      g.moveTo(o + r2, o);
      g.arc(o, o, r2, 0, TAU);
      g.stroke();
      var rm = (r1 + r2) / 2;
      var s = (r2 - r1) * 0.38;
      for (i = 0; i < n; i++) {
        a = i / n * TAU;
        var x = o + Math.cos(a) * rm;
        var y = o + Math.sin(a) * rm;
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = i % 2 ? LAM : 'rgba(43, 86, 173, .35)';
        g.beginPath();
        g.moveTo(s, 0); g.lineTo(0, s * 0.62); g.lineTo(-s, 0); g.lineTo(0, -s * 0.62);
        g.closePath();
        g.fill();
        g.restore();
      }
    }
    // hai chỉ lam ôm lòng đĩa
    g.strokeStyle = LAM_DAM;
    g.lineWidth = Math.max(1, u * 0.16);
    g.beginPath();
    g.arc(o, o, Ri + u * 0.45, 0, TAU);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.07);
    g.beginPath();
    g.arc(o, o, Ri + (r1 - Ri) * 0.7, 0, TAU);
    g.stroke();
    // vệt bóng men
    g.strokeStyle = 'rgba(255, 255, 255, .75)';
    g.lineCap = 'round';
    g.lineWidth = (Ro - Ri) * 0.16;
    g.beginPath();
    g.arc(o, o, (Ro + Ri) / 2, PI * 1.08, PI * 1.32);
    g.stroke();
    bo[khoa] = c;
    return c;
  }

  /** Vết nứt vàng trên vành đĩa ở góc `a`: từ mép lòng đĩa ra mép ngoài, răng cưa nhẹ. */
  function nutVanh(cx, cy, Ro, a, seed) {
    var Ri = Ro * TRONG;
    var a2 = a + (K.hash(seed) - 0.5) * 0.25;
    return nut(cx + Math.cos(a) * Ri, cy + Math.sin(a) * Ri, cx + Math.cos(a2) * Ro, cy + Math.sin(a2) * Ro, 5, 0.12, seed);
  }

  /**
   * Một đĩa sứ: bóng đổ → ảnh trong lòng đĩa → vành vẽ sẵn → viền vàng mảnh ở mép lòng → vết nứt vàng trên vành.
   * `vao` 0..1 = đĩa đang hạ xuống (nhỏ hơn chút + lệch lên), ảnh không méo vì cả đĩa co đều.
   */
  function diaSu(ctx, R, slot, cx, cy, Ro, kieu, lt, dur, tre, seed) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var vao = K.easeOut((lt - 0.2 - tre) / 1.1);
    var k = 0.94 + 0.06 * vao;
    var yy = cy - (1 - vao) * u * 2;
    var Ri = Ro * TRONG;
    S.quang(ctx, R, cx, yy + Ro * 0.08, Ro * 2.1, a);
    ctx.save();
    ctx.translate(cx, yy);
    ctx.scale(k, k);
    S.anh(ctx, R, slot, S.tron(0, 0, Ri), -Ri, -Ri, Ri * 2, Ri * 2, lt, dur, a);
    var v = vanhDia(R, Ro, kieu);
    ctx.globalAlpha = a;
    ctx.drawImage(v, -v.width / 2, -v.height / 2);
    ctx.globalAlpha = 1;
    S.vien(ctx, R, S.tron(0, 0, Ri), a, 0.45);
    var ve = K.easeInOut((lt - 1 - tre) / 1.1);
    for (var i = 0; i < 2; i++) {
      var g = K.hash(seed + i * 5.3) * TAU;
      duongVang(ctx, R, nutVanh(0, 0, Ro * 0.995, g, seed + i * 7), a, ve, 0, lt, seed + i);
    }
    ctx.restore();
  }

  /**
   * Một mảnh sứ vỡ: dời (tx, ty) + xoay `quay` quanh trọng tâm, mang theo hộp ảnh `hop` → ảnh không méo, không trượt.
   * `trangTri(ctx)` vẽ thêm trong hình cắt của mảnh (viền lam men…), cùng phép biến đổi.
   */
  function manh(ctx, R, slot, p, hop, tx, ty, quay, lt, dur, tre, trangTri) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var tt = trongTam(p);
    ctx.save();
    ctx.translate(tt[0] + tx, tt[1] + ty);
    ctx.rotate(quay);
    ctx.translate(-tt[0], -tt[1]);
    S.anh(ctx, R, slot, S.daGiac(p), hop.x, hop.y, hop.w, hop.h, lt, dur, a);
    if (trangTri) {
      ctx.save();
      ctx.beginPath();
      S.daGiac(p)(ctx);
      ctx.clip();
      ctx.globalAlpha = a;
      trangTri(ctx);
      ctx.restore();
    }
    S.vien(ctx, R, S.daGiac(p), a, 0.55);
    ctx.restore();
  }

  /** Quãng mảnh còn cách chỗ khớp: 1 lúc vào → 0 lúc hàn (ở 0,25 + tre + 1,5 giây). */
  function tach(lt, tre) {
    return 1 - K.easeInOut((lt - 0.25 - (tre || 0)) / 1.5);
  }

  /** Viền lam men chạy trong mép một hình chữ nhật (tấm sứ): chỉ đậm + chỉ mảnh + chấm thoi ở bốn góc. */
  function vienLamChuNhat(ctx, R, x, y, w, h) {
    var u = R.u;
    ctx.strokeStyle = LAM_DAM;
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.strokeRect(x + u * 1.1, y + u * 1.1, w - u * 2.2, h - u * 2.2);
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.strokeRect(x + u * 1.8, y + u * 1.8, w - u * 3.6, h - u * 3.6);
    ctx.fillStyle = LAM;
    [[x + u * 1.1, y + u * 1.1], [x + w - u * 1.1, y + u * 1.1], [x + u * 1.1, y + h - u * 1.1], [x + w - u * 1.1, y + h - u * 1.1]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0], c[1] - u * 0.9); ctx.lineTo(c[0] + u * 0.6, c[1]); ctx.lineTo(c[0], c[1] + u * 0.9); ctx.lineTo(c[0] - u * 0.6, c[1]);
      ctx.closePath();
      ctx.fill();
    });
  }

  /** Viền lam men chạy trong mép một bầu dục. */
  function vienLamBauDuc(ctx, R, cx, cy, rx, ry) {
    var u = R.u;
    ctx.strokeStyle = LAM_DAM;
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - u * 1.1, ry - u * 1.1, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - u * 1.8, ry - u * 1.8, 0, 0, TAU);
    ctx.stroke();
  }

  /**
   * Dáng bình mai trong hộp (x, y, w, h): miệng nhỏ, cổ ngắn, vai đầy, thân thon dần xuống chân. Trả đa giác + bảng nửa bề
   * ngang theo độ cao (để vẽ hoạ tiết bám dáng bình).
   */
  function dangBinh(x, y, w, h) {
    // [độ cao (phần h), nửa bề ngang (phần w)] — nội suy mượt bằng smooth giữa các mốc
    var M = [[0, 0.17], [0.025, 0.19], [0.045, 0.14], [0.11, 0.13], [0.2, 0.33], [0.33, 0.495], [0.45, 0.5], [0.62, 0.43], [0.82, 0.31], [0.94, 0.28], [0.955, 0.31], [1, 0.3]];
    function nua(t) {
      for (var i = 1; i < M.length; i++) {
        if (t <= M[i][0]) {
          var f = (t - M[i - 1][0]) / (M[i][0] - M[i - 1][0]);
          return M[i - 1][1] + (M[i][1] - M[i - 1][1]) * K.smooth(f);
        }
      }
      return M[M.length - 1][1];
    }
    var cx = x + w / 2;
    var phai = [];
    var n = 48;
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      phai.push(cx + nua(t) * w, y + t * h);
    }
    var trai = [];
    for (var j = phai.length - 2; j >= 0; j -= 2) trai.push(2 * cx - phai[j], phai[j + 1]);
    return { p: phai.concat(trai), nua: nua };
  }

  /** Dáng chén trà trong hộp (x, y, w, h): miệng cong nhẹ (mép sau vành), lòng chén tròn xuống tới đáy; chân đế vẽ riêng. */
  function dangChen(x, y, w, h) {
    var cx = x + w / 2;
    var p = [];
    var i;
    var n = 20;
    // miệng: cung bầu dục dẹt (nửa sau vành chén) từ trái sang phải
    for (i = 0; i <= n; i++) {
      var g = PI + i / n * PI;
      p.push(cx + Math.cos(g) * w / 2, y + h * 0.07 + Math.sin(g) * h * 0.07);
    }
    // thân: từ mép phải cong xuống đáy rồi lên mép trái (bậc ba)
    for (i = 1; i <= 24; i++) {
      var t = i / 24;
      var a = t * PI;                                             // 0 → π: phải → đáy → trái
      var rx = Math.cos(a);
      var dy = Math.sin(a);
      p.push(cx + rx * w / 2 * (1 - 0.18 * dy * dy), y + h * 0.07 + dy * h * 0.93);
    }
    return p;
  }

  /** Khói trà: ba sợi lượn bay lên từ (x, y), cao `cao`; nét lam xám mờ, chuyển động tính thẳng từ lt. */
  function khoiTra(ctx, R, x, y, cao, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.lineCap = 'round';
    for (var s = 0; s < 3; s++) {
      var dx = (s - 1) * u * 2.2;
      var pha = lt * 1.1 + s * 2 + seed;
      ctx.beginPath();
      for (var i = 0; i <= 18; i++) {
        var k = i / 18;
        var xx = x + dx + Math.sin(pha - k * 5) * u * (0.6 + 1.6 * k);
        var yy = y - k * cao;
        if (i) ctx.lineTo(xx, yy);
        else ctx.moveTo(xx, yy);
      }
      var gr = ctx.createLinearGradient(0, y, 0, y - cao);
      gr.addColorStop(0, 'rgba(90, 112, 160, 0)');
      gr.addColorStop(0.3, 'rgba(90, 112, 160, ' + (0.4 * alpha).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(90, 112, 160, 0)');
      ctx.strokeStyle = gr;
      ctx.lineWidth = Math.max(1, u * 0.28);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Tên đôi trên một THẺ SỨ: nền này dày hoạ tiết lam nên chữ xanh không đứng nổi một mình — đặt trên tấm sứ trắng bo tròn
   * viền chỉ lam kép + chỉ vàng. Cỡ chữ y như S.ten (cùng spec → R.text trả lại đúng lớp chữ đã đệm).
   */
  function tenSu(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 7;
    var h = cap.height + u * 2.6;
    ctx.save();
    ctx.globalAlpha = en;
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fillStyle = 'rgba(250, 251, 253, .94)';
    ctx.fill();
    ctx.strokeStyle = LAM_DAM;
    ctx.lineWidth = Math.max(1.5, u * 0.22);
    ctx.stroke();
    K.roundRectPath(ctx, x - w / 2 + u * 0.55, y - h / 2 + u * 0.55, w - u * 1.1, h - u * 1.1, h / 2 - u * 0.55);
    ctx.strokeStyle = 'rgba(' + VANG + ', .9)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    ctx.restore();
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* ĐĨA SỨ: ảnh là lòng một đĩa sứ lớn, vành cánh sen lam, hai vết hàn vàng trên vành; tên đôi bên dưới. */
    'dia-su': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var Ro = P ? W * 0.44 : H * 0.38;
      var cx = W / 2;
      var cy = P ? H * 0.42 : H * 0.44;
      diaSu(ctx, R, s.slots[0], cx, cy, Ro, 0, lt, dur, 0, s.slots[0].index * 3 + 1);
      tenSu(ctx, R, W / 2, P ? H * 0.75 : H * 0.925, lt, dur, 1.4);
    },

    /* BÌNH MAI: ảnh trong dáng bình mai; vòng mây như ý lam trên vai, cánh sen ở chân, hai vết hàn vàng chảy dọc thân. */
    'binh-mai': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var h = P ? H * 0.62 : H * 0.86;
      var w = h * (P ? 0.66 : 0.68);
      var x = W / 2 - w / 2;
      var y = P ? H * 0.11 : H * 0.07;
      var b = dangBinh(x, y, w, h);
      var a = S.hien(lt, dur);
      var cx = W / 2;
      S.quang(ctx, R, cx, y + h * 0.55, h * 0.95, a);
      S.anh(ctx, R, s.slots[0], S.daGiac(b.p), x, y, w, h, lt, dur, a);
      // hoạ tiết lam bám dáng bình (nằm trong hình cắt)
      ctx.save();
      ctx.beginPath();
      S.daGiac(b.p)(ctx);
      ctx.clip();
      ctx.globalAlpha = a;
      ctx.strokeStyle = LAM_DAM;
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      // miệng + cổ: hai vòng chỉ
      [0.03, 0.1].forEach(function (t) {
        var n = b.nua(t) * w;
        ctx.beginPath();
        ctx.ellipse(cx, y + t * h, n, n * 0.16, 0, 0, PI);
        ctx.stroke();
      });
      // vòng mây như ý trên vai: bốn thuỳ cong xuống
      var t0 = 0.125;
      var t1 = 0.2;
      ctx.lineWidth = Math.max(1, u * 0.18);
      ctx.fillStyle = 'rgba(43, 86, 173, .22)';
      ctx.beginPath();
      var nv = b.nua(t0) * w;
      ctx.moveTo(cx - nv * 1.6, y + t0 * h);
      for (var i = 0; i < 5; i++) {
        var xa = cx + (i - 2) * w * 0.17;
        ctx.quadraticCurveTo(xa - w * 0.05, y + t1 * h + h * 0.03, xa, y + t1 * h - h * 0.005);
        ctx.quadraticCurveTo(xa + w * 0.05, y + t1 * h + h * 0.03, xa + w * 0.085, y + t0 * h + h * 0.02);
      }
      ctx.lineTo(cx + nv * 3, y + t0 * h);
      ctx.lineTo(cx + nv * 3, y);
      ctx.lineTo(cx - nv * 3, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // chân: dải cánh sen
      ctx.fillStyle = 'rgba(43, 86, 173, .28)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      var yc = y + h * 0.955;
      var nc = b.nua(0.9) * w;
      for (var j = 0; j < 7; j++) {
        var xc = cx - nc + (j + 0.5) * nc * 2 / 7;
        ctx.beginPath();
        ctx.moveTo(xc - nc / 7 * 0.9, yc);
        ctx.quadraticCurveTo(xc - nc / 7 * 0.8, yc - h * 0.05, xc, yc - h * 0.07);
        ctx.quadraticCurveTo(xc + nc / 7 * 0.8, yc - h * 0.05, xc + nc / 7 * 0.9, yc);
        ctx.fill();
        ctx.stroke();
      }
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      ctx.beginPath();
      ctx.moveTo(cx - nc * 1.2, yc + u * 0.3);
      ctx.lineTo(cx + nc * 1.2, yc + u * 0.3);
      ctx.stroke();
      // vệt bóng men dọc thân trái
      var gb = ctx.createLinearGradient(x + w * 0.1, 0, x + w * 0.3, 0);
      gb.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gb.addColorStop(0.5, 'rgba(255, 255, 255, .22)');
      gb.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gb;
      ctx.fillRect(x + w * 0.1, y + h * 0.22, w * 0.2, h * 0.55);
      ctx.restore();
      S.vien(ctx, R, S.daGiac(b.p), S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.4), 1);
      // hai vết hàn vàng: một từ vai trái chảy xuống sát mép, một ngắn ở chân phải
      var ve = K.easeInOut((lt - 0.9) / 1.4);
      var nL = b.nua(0.3) * w;
      duongVang(ctx, R, nut(cx - nL, y + h * 0.3, cx - b.nua(0.66) * w * 0.62, y + h * 0.66, 8, 0.07, 41), a, ve, 0, lt, 2);
      duongVang(ctx, R, nut(cx + b.nua(0.97) * w, y + h * 0.97, cx + b.nua(0.8) * w * 0.55, y + h * 0.8, 5, 0.1, 57), a, K.easeInOut((lt - 1.4) / 1), 0, lt, 5);
    },

    /* HAI MẢNH: tấm sứ vỡ đôi theo đường răng cưa; hai nửa bay từ hai phía về khớp lại, vàng chảy dọc khe rồi loé. */
    'hai-manh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.86 : W * 0.8;
      var h = P ? H * 0.72 : H * 0.8;
      var x0 = W / 2 - w / 2;
      var y0 = H / 2 - h / 2;
      var x1 = x0 + w;
      var y1 = y0 + h;
      var seed = s.slots[0].index * 7 + 3;
      var c = P
        ? nut(x0, y0 + h * 0.53, x1, y0 + h * 0.47, 11, 0.035, seed)
        : nut(x0 + w * 0.53, y0, x0 + w * 0.47, y1, 11, 0.035, seed);
      var M = P
        ? [c.concat([x1, y0, x0, y0]), c.concat([x1, y1, x0, y1])]
        : [c.concat([x0, y1, x0, y0]), c.concat([x1, y1, x1, y0])];
      var b = tach(lt);
      S.quang(ctx, R, W / 2, H / 2 + u, Math.max(w, h) * 1.05, S.hien(lt, dur));
      M.forEach(function (p, i) {
        var hg = i ? 1 : -1;
        var hop = bao(p);
        var d = b * (P ? H : W) * 0.16;
        manh(ctx, R, s.slots[i], p, hop, P ? 0 : hg * d, P ? hg * d : 0, hg * b * 0.06, lt, dur, i * 0.1, function (g) {
          vienLamChuNhat(g, R, x0, y0, w, h);
        });
      });
      var tHan = 1.75;
      var loe = Math.max(0, 1 - Math.abs(lt - tHan - 0.15) / 0.5);
      duongVang(ctx, R, c, S.hien(lt, dur), K.easeOut((lt - tHan + 0.1) / 0.8), loe, lt, seed);
    },

    /* BA CHÉN: ba chén trà men lam, khói trà lượn; mỗi chén một vết hàn vàng từ miệng xuống. Khổ dọc một trên hai dưới. */
    'ba-chen': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.5, 0.66], [0.265, 0.9, 0.44], [0.735, 0.9, 0.44]]         // [cx, đáy chén (phần H), bề rộng (phần W)]
        : [[0.5, 0.82, 0.33], [0.18, 0.85, 0.28], [0.82, 0.85, 0.28]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        var h = w * 0.84;
        var chan = h * 0.09;                                            // chân đế cao
        var cx = c[0] * W;
        var y = c[1] * H - h - chan;
        var tre = i * 0.15;
        var a = S.hien(lt, dur, tre);
        var vao = K.easeOut((lt - 0.2 - tre) / 1.1);
        y -= (1 - vao) * u * 2.5;
        var p = dangChen(cx - w / 2, y, w, h);
        khoiTra(ctx, R, cx, y - u * 0.5, P ? H * 0.06 : H * 0.1, lt, a * K.smooth((lt - 1 - tre) / 1), slot.index);
        S.quang(ctx, R, cx, y + h * 0.6, w * 1.1, a);
        // chân đế: hình thang sứ trắng, chỉ lam
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#eef2f8';
        ctx.strokeStyle = LAM_DAM;
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.2, y + h - u * 0.5);
        ctx.lineTo(cx + w * 0.2, y + h - u * 0.5);
        ctx.lineTo(cx + w * 0.18, y + h + chan);
        ctx.lineTo(cx - w * 0.18, y + h + chan);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.19, y + h + chan * 0.45);
        ctx.lineTo(cx + w * 0.19, y + h + chan * 0.45);
        ctx.stroke();
        ctx.restore();
        S.anh(ctx, R, slot, S.daGiac(p), cx - w / 2, y, w, h, lt, dur, a);
        // dải lam dưới miệng chén (trong hình cắt)
        ctx.save();
        ctx.beginPath();
        S.daGiac(p)(ctx);
        ctx.clip();
        ctx.globalAlpha = a;
        ctx.strokeStyle = LAM_DAM;
        ctx.lineWidth = Math.max(1.5, u * 0.35);
        ctx.beginPath();
        ctx.ellipse(cx, y + h * 0.07, w / 2 - u * 0.6, h * 0.07, 0, 0, PI);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.ellipse(cx, y + h * 0.07 + u * 1.2, w / 2 - u * 0.9, h * 0.07, 0, 0, PI);
        ctx.stroke();
        ctx.restore();
        S.vien(ctx, R, S.daGiac(p), a * K.smooth((lt - 0.1 - tre) / 0.4), 0.8);
        // vết hàn vàng từ miệng chén xuống, lệch sang một bên (tránh mặt người ở giữa)
        var ben = i % 2 ? 1 : -1;
        var xn = cx + ben * w * 0.36;
        duongVang(ctx, R, nut(xn, y + h * 0.1, xn - ben * w * 0.08, y + h * 0.62, 7, 0.08, slot.index * 5 + 2), a,
          K.easeInOut((lt - 1.1 - tre) / 1.1), 0, lt, slot.index);
      });
    },

    /* BỐN MẢNH: đĩa bầu dục vỡ bốn mảnh từ một điểm lệch tâm; mảnh dạt ra rồi bay về khớp, vàng chảy dọc bốn khe. */
    'bon-manh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      var rx = P ? W * 0.44 : W * 0.37;
      var ry = P ? H * 0.37 : H * 0.44;
      var seed = s.slots[0].index * 11 + 5;
      var tam = [cx + rx * 0.06, cy - ry * 0.05];
      var goc = [-PI / 2 - 0.15, 0.08, PI / 2 + 0.12, PI - 0.06];
      var bien = goc.map(function (g) { return [cx + Math.cos(g) * rx, cy + Math.sin(g) * ry]; });
      var khe = bien.map(function (q, i) { return nut(tam[0], tam[1], q[0], q[1], 9, 0.045, seed + i * 13); });
      var b = tach(lt);
      S.quang(ctx, R, cx, cy + u, Math.max(rx, ry) * 2.1, S.hien(lt, dur));
      s.slots.forEach(function (slot, i) {
        var g0 = goc[i];
        var g1 = i < 3 ? goc[i + 1] : goc[0] + TAU;
        var p = khe[i].slice();
        var n = Math.ceil((g1 - g0) / 0.06);
        for (var j = 1; j < n; j++) {
          var g = g0 + (g1 - g0) * j / n;
          p.push(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry);
        }
        p = p.concat(dao(khe[(i + 1) % 4]).slice(0, -2));
        var gm = (g0 + g1) / 2;
        var d = b * u * 9;
        manh(ctx, R, slot, p, bao(p), Math.cos(gm) * d, Math.sin(gm) * d, (i % 2 ? 1 : -1) * b * 0.07, lt, dur, i * 0.08, function (gc) {
          vienLamBauDuc(gc, R, cx, cy, rx, ry);
        });
      });
      var tHan = 1.75;
      var loe = Math.max(0, 1 - Math.abs(lt - tHan - 0.15) / 0.5);
      var al = S.hien(lt, dur);
      khe.forEach(function (k, i) {
        duongVang(ctx, R, k, al, K.easeOut((lt - tHan + 0.1 - i * 0.08) / 0.8), loe, lt, seed + i);
      });
      ctx.save();
      S.hat(ctx, R, tam[0], tam[1], u * 1.4, al * loe, true);
      ctx.restore();
    },

    /* NĂM ĐĨA: năm đĩa sứ treo tường — đĩa lớn ở giữa, bốn đĩa nhỏ quanh, mỗi đĩa một kiểu vành, hạ xuống lần lượt. */
    'nam-dia': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.5, 0.36, 0], [0.27, 0.18, 0.205, 1], [0.73, 0.18, 0.205, 2], [0.27, 0.82, 0.205, 2], [0.73, 0.82, 0.205, 1]]   // [x, y, bán kính (phần W), kiểu vành]
        : [[0.5, 0.5, 0.215, 0], [0.17, 0.27, 0.118, 1], [0.83, 0.27, 0.118, 2], [0.17, 0.73, 0.118, 2], [0.83, 0.73, 0.118, 1]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var lac = Math.sin(lt * 0.7 + i * 1.9) * R.u * 0.25;              // đung đưa rất khẽ trên móc treo
        diaSu(ctx, R, slot, c[0] * W, c[1] * H + lac, c[2] * W, c[3], lt, dur, i ? 0.15 + i * 0.1 : 0, slot.index * 3 + 1);
      });
    },

    /* SÁU MẢNH: tấm sứ vỡ sáu mảnh theo lưới lệch (cạnh răng cưa dùng chung), mảnh xoay nhẹ bay về, mạng vàng loé lên. */
    'sau-manh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var w = P ? W * 0.86 : W * 0.84;
      var h = P ? H * 0.8 : H * 0.82;
      var x0 = W / 2 - w / 2;
      var y0 = H / 2 - h / 2;
      var seed = s.slots[0].index * 13 + 7;
      // đỉnh lưới: đỉnh trong lệch tự do, đỉnh biên chỉ trượt dọc biên, bốn góc giữ nguyên
      var dinh = [];
      var c;
      var r;
      for (r = 0; r <= hang; r++) {
        dinh.push([]);
        for (c = 0; c <= cot; c++) {
          var bienX = c === 0 || c === cot;
          var bienY = r === 0 || r === hang;
          var jx = bienX ? 0 : (K.hash(seed + r * 7 + c * 3.3) - 0.5) * 0.3 * w / cot;
          var jy = bienY ? 0 : (K.hash(seed + r * 5.1 + c * 9.7) - 0.5) * 0.3 * h / hang;
          dinh[r].push([x0 + c * w / cot + jx, y0 + r * h / hang + jy]);
        }
      }
      // cạnh: biên thẳng, cạnh trong răng cưa; cùng một cạnh sinh một lần → hai mảnh kề khớp khít
      function canh(a, b, trong, k) {
        return trong ? nut(a[0], a[1], b[0], b[1], 7, 0.05, seed + k) : [a[0], a[1], b[0], b[1]];
      }
      var ngang = [];
      var doc = [];
      var vang = [];
      for (r = 0; r <= hang; r++) {
        ngang.push([]);
        for (c = 0; c < cot; c++) {
          ngang[r].push(canh(dinh[r][c], dinh[r][c + 1], r > 0 && r < hang, r * 31 + c * 7));
          if (r > 0 && r < hang) vang.push(ngang[r][c]);
        }
      }
      for (r = 0; r < hang; r++) {
        doc.push([]);
        for (c = 0; c <= cot; c++) {
          doc[r].push(canh(dinh[r][c], dinh[r + 1][c], c > 0 && c < cot, 500 + r * 17 + c * 11));
          if (c > 0 && c < cot) vang.push(doc[r][c]);
        }
      }
      var b = tach(lt);
      S.quang(ctx, R, W / 2, H / 2 + u, Math.max(w, h) * 1.05, S.hien(lt, dur));
      s.slots.forEach(function (slot, i) {
        c = i % cot;
        r = Math.floor(i / cot);
        var p = ngang[r][c].slice(0, -2)
          .concat(doc[r][c + 1].slice(0, -2))
          .concat(dao(ngang[r + 1][c]).slice(0, -2))
          .concat(dao(doc[r][c]).slice(0, -2));
        var tt = trongTam(p);
        var dx = tt[0] - W / 2;
        var dy = tt[1] - H / 2;
        var L = Math.hypot(dx, dy) || 1;
        var d = b * u * 10;
        manh(ctx, R, slot, p, bao(p), dx / L * d, dy / L * d, (K.hash(seed + i) - 0.5) * 0.16 * b, lt, dur, i * 0.06, function (g) {
          vienLamChuNhat(g, R, x0, y0, w, h);
        });
      });
      var tHan = 1.75;
      var loe = Math.max(0, 1 - Math.abs(lt - tHan - 0.15) / 0.5);
      var al = S.hien(lt, dur);
      var ve = K.easeOut((lt - tHan + 0.1) / 0.9);
      vang.forEach(function (k, i) {
        duongVang(ctx, R, k, al, ve, loe, lt, seed + i * 3);
      });
    }
  };

  S.dinh('kintsugi', {
    effect: 'kintsugi',
    sang: true,
    mau: [VANG, LAM_BONG, KEM],
    nen: ['#f7f9fc', '#eef2f8', '#e4eaf4'],
    layouts: LAYOUTS,
    theme: {
      ink: '#16285a',
      inkSoft: '#2c4378',
      accent: '#c4963e',
      accentDeep: '#173483',
      line: '190, 150, 60',
      metal: [[0, '#2b56ad'], [0.42, '#16285a'], [0.7, '#2b56ad'], [1, '#173483']],
      shine: '255, 250, 235',
      textGlow: 'rgba(250, 251, 253, .95)',
      textHalo: 'rgba(246, 247, 250, .92)',
      paper: '#fbfcfe',
      paperStroke: 'rgba(23, 52, 131, .18)',
      printRadius: 0.5,
      blank: '#e6ecf5',
      blankLine: '43, 86, 173',
      blankText: '23, 52, 131',
      blankLabel: '44, 67, 120',
      shadow: 'rgba(20, 40, 90, .45)',
      shadowAlpha: 0.5,
      portraitShadowAlpha: 0.5,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '245, 247, 250',
      wash: '238, 242, 248'
    }
  });
})(window);
