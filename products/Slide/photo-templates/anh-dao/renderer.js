/*
 * Mẫu slide ảnh cưới "Hoa Anh Đào" (anh-dao) — bản slide ảnh của màn thông tin cùng tên (đợt 10 mẫu slide ảnh "hiệu ứng đẹp"
 * 2026-11-03). Nền + chuyển cảnh (bông hoa khổng lồ nở kín màn rồi cánh văng đi) là effect của màn thông tin; phần này chỉ vẽ ảnh.
 *
 * Bảy bố cục lấy HOA ANH ĐÀO + KHU VƯỜN NHẬT ĐÊM làm ý chính, tông chàm tím + hồng anh đào phát quang:
 *   hoa-no      1 ảnh  ảnh nằm trong một bông anh đào 5 cánh lớn, bông xoắn nở ra rồi xoay rất chậm
 *   cua-tron    1 ảnh  ô cửa tròn kiểu Nhật (marumado) viền gỗ, cành anh đào chìa qua mép cửa, tên đôi bên dưới
 *   doi-canh    2 ảnh  hai cánh hoa khổng lồ (có khía ở đầu cánh) đung đưa như đang rơi
 *   den-long    3 ảnh  ba đèn lồng giấy treo trên cành, ảnh là thân đèn, đèn đánh đu nhẹ
 *   binh-phong  4 ảnh  bình phong gấp bốn tấm sơn mài viền vàng, mở ra từ giữa
 *   nam-canh    5 ảnh  một bông hoa khổng lồ, mỗi cánh một ảnh, nhị vàng ở tâm
 *   canh-hoa    6 ảnh  cành anh đào uốn lượn, sáu bông hoa trên cành, mỗi bông một ảnh
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Khung nghiêng/đánh đu: chỉ XOAY ĐƯỜNG CẮT (hàm xoay), ảnh vẽ thẳng đứng — mặt người không bị nghiêng.
 * ⚠️ Cành hoa vẽ sẵn MỘT lần vào canvas riêng theo khổ (nhanh()), mỗi khung chỉ drawImage (có thể xoay rất nhẹ).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var HONG = '255, 158, 196';
  var HONG_DAM = '232, 104, 160';
  var TRANG = '255, 236, 244';
  var GO = '#1f1117';

  /** Xoay đường cắt quanh (px, py) góc a — đường đã dựng không đổi khi trả lại ma trận, nên ảnh vẫn vẽ thẳng. */
  function xoay(hinh, px, py, a) {
    return function (g) {
      g.save();
      g.translate(px, py);
      g.rotate(a);
      g.translate(-px, -py);
      hinh(g);
      g.restore();
    };
  }

  /** Bông anh đào 5 cánh tâm (cx, cy), bán kính r, góc xoay goc; `sau` = bán kính khe giữa hai cánh (phần r). */
  function hoa5(cx, cy, r, goc, sau) {
    var rv = r * (sau || 0.6);
    function p(g, rr, a, cach) { g[cach](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    return function (g) {
      var a0 = goc - Math.PI / 2;
      p(g, rv, a0 - 0.6283, 'moveTo');
      for (var i = 0; i < 5; i++) {
        var a = a0 + i * TAU / 5;
        var C = function (rr, aa) { return [cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr]; };
        var c1 = C(r * 0.84, a - 0.6);
        var c2 = C(r * 1.03, a - 0.4);
        var l1 = C(r, a - 0.13);
        var q1 = C(r, a - 0.045);
        var n = C(r * 0.87, a);
        var q2 = C(r, a + 0.045);
        var l2 = C(r, a + 0.13);
        var c3 = C(r * 1.03, a + 0.4);
        var c4 = C(r * 0.84, a + 0.6);
        var v = C(rv, a + 0.6283);
        g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], l1[0], l1[1]);
        g.quadraticCurveTo(q1[0], q1[1], n[0], n[1]);
        g.quadraticCurveTo(q2[0], q2[1], l2[0], l2[1]);
        g.bezierCurveTo(c3[0], c3[1], c4[0], c4[1], v[0], v[1]);
      }
      g.closePath();
    };
  }

  /**
   * Một cánh hoa: gốc (bx, by), hướng ngọn a, dài L, bề ngang ~0,86·wd, đầu cánh có khía. `T` (tuỳ chọn) kéo giãn toạ độ.
   * Trả { hinh, x, y, w, h } — hộp bao để drawCover ảnh phủ kín.
   */
  function canhHoa(bx, by, L, wd, a, T) {
    var ca = Math.cos(a);
    var sa = Math.sin(a);
    var D = [
      [0, 0], [0.18, 0.42], [0.62, 0.62], [0.97, 0.2], [1.0, 0.06], [0.86, 0], [1.0, -0.06], [0.97, -0.2],
      [0.62, -0.62], [0.18, -0.42]
    ].map(function (q) {
      var u = q[0] * L;
      var v = q[1] * wd;
      var x = bx + ca * u - sa * v;
      var y = by + sa * u + ca * v;
      return T ? T(x, y) : [x, y];
    });
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    D.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    return {
      hinh: function (g) {
        g.moveTo(D[0][0], D[0][1]);
        g.bezierCurveTo(D[1][0], D[1][1], D[2][0], D[2][1], D[3][0], D[3][1]);
        g.quadraticCurveTo(D[4][0], D[4][1], D[5][0], D[5][1]);
        g.quadraticCurveTo(D[6][0], D[6][1], D[7][0], D[7][1]);
        g.bezierCurveTo(D[8][0], D[8][1], D[9][0], D[9][1], D[0][0], D[0][1]);
        g.closePath();
      },
      x: x0, y: y0, w: x1 - x0, h: y1 - y0
    };
  }

  /* ── Hình vẽ sẵn: bông hoa nhỏ, nụ, cánh rơi ── */

  function veBong(sz, mau) {
    var c = K.makeCanvas(sz, sz);
    var g = c.getContext('2d');
    var r = sz * 0.46;
    g.beginPath();
    hoa5(sz / 2, sz / 2, r, 0, 0.5)(g);
    var gr = g.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, r);
    gr.addColorStop(0, mau[0]);
    gr.addColorStop(0.3, mau[1]);
    gr.addColorStop(0.75, mau[2]);
    gr.addColorStop(1, mau[3]);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = 'rgba(200, 90, 130, .35)';
    g.lineWidth = sz * 0.012;
    g.stroke();
    // nhị: mười sợi mảnh đầu phấn vàng
    g.lineWidth = sz * 0.012;
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * TAU + 0.3;
      var d = r * (0.3 + 0.08 * (i % 3));
      g.strokeStyle = 'rgba(236, 150, 178, .9)';
      g.beginPath();
      g.moveTo(sz / 2, sz / 2);
      g.lineTo(sz / 2 + Math.cos(a) * d, sz / 2 + Math.sin(a) * d);
      g.stroke();
      g.fillStyle = '#ffe3a0';
      g.beginPath();
      g.arc(sz / 2 + Math.cos(a) * d, sz / 2 + Math.sin(a) * d, sz * 0.022, 0, TAU);
      g.fill();
    }
    return c;
  }

  function veNu(sz) {
    var c = K.makeCanvas(sz, sz);
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, sz * 0.15, 0, sz * 0.85);
    gr.addColorStop(0, '#ffc6d8');
    gr.addColorStop(1, '#c9406e');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(sz / 2, sz * 0.45, sz * 0.24, sz * 0.32, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#3a1a20';
    g.beginPath();
    g.ellipse(sz / 2, sz * 0.8, sz * 0.12, sz * 0.08, 0, 0, TAU);
    g.fill();
    return c;
  }

  function veCanhRoi(sz) {
    var c = K.makeCanvas(sz, sz);
    var g = c.getContext('2d');
    var ch = canhHoa(sz / 2, sz * 0.96, sz * 0.9, sz * 0.7, -Math.PI / 2);
    g.beginPath();
    ch.hinh(g);
    var gr = g.createLinearGradient(0, sz, 0, 0);
    gr.addColorStop(0, 'rgba(232, 118, 156, 1)');
    gr.addColorStop(1, 'rgba(255, 232, 240, 1)');
    g.fillStyle = gr;
    g.fill();
    return c;
  }

  /* ── Cành anh đào vẽ sẵn ── */

  /** Lấy mẫu đường cong Catmull-Rom qua các điểm (đơn vị điểm ảnh), `buoc` mẫu mỗi đoạn. */
  function duongCong(pts, buoc) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < buoc; j++) {
        var t = j / buoc;
        var t2 = t * t;
        var t3 = t2 * t;
        out.push([0, 1].map(function (k) {
          return 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        }));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  /** Một chùm hoa quanh (x, y): quầng hồng phía sau + `so` bông + vài nụ. */
  function chumHoa(g, R, x, y, rr, so, seed) {
    var u = R.u;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5;
    g.drawImage(R.quangHong, x - rr * 2.6, y - rr * 2.6, rr * 5.2, rr * 5.2);
    g.restore();
    for (var i = 0; i < so; i++) {
      var h1 = K.hash(seed + i * 1.7);
      var h2 = K.hash(seed + i * 3.3);
      var d = rr * Math.sqrt(h1);
      var a = h2 * TAU;
      var sz = u * (1.5 + 1.1 * K.hash(seed + i * 5.1));
      var sp = i % 7 === 6 ? R.nu : R.bong[i % 3];
      if (sp === R.nu) sz *= 0.55;
      g.save();
      g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d);
      g.rotate(h1 * TAU);
      g.drawImage(sp, -sz / 2, -sz / 2, sz, sz);
      g.restore();
    }
  }

  /**
   * Cành anh đào qua các điểm `pts` (điểm ảnh), gốc dày w0, thon dần; nhánh con + chùm hoa rải theo `seed`.
   * Vẽ sẵn vào canvas cỡ khung, giữ trong R.bo theo `khoa`. Trả { c, mau } — mau = các điểm mẫu của sống cành.
   */
  function nhanh(R, khoa, pts, w0, seed, dayHoa) {
    var bo = R.bo;
    khoa += '|' + R.W + 'x' + R.H;                                  // đổi khổ là dựng lại
    if (bo[khoa]) return bo[khoa];
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var u = R.u;
    var mau = duongCong(pts, 18);
    var n = mau.length;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    var chum = [];
    // nhánh con trước (nằm dưới sống cành)
    for (var j = 6; j < n - 4; j += 5) {
      if (K.hash(seed + j * 1.31) > 0.62) continue;
      var k = j / n;
      var p = mau[j];
      var q = mau[Math.min(n - 1, j + 1)];
      var huong = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var ben = K.hash(seed + j * 2.7) < 0.5 ? -1 : 1;
      var a = huong + ben * (0.55 + 0.6 * K.hash(seed + j * 3.9));
      var dai = w0 * (3.5 + 4 * K.hash(seed + j * 4.3)) * (1 - 0.45 * k);
      var ex = p[0] + Math.cos(a) * dai;
      var ey = p[1] + Math.sin(a) * dai;
      var mx = p[0] + Math.cos(a - ben * 0.35) * dai * 0.55;
      var my = p[1] + Math.sin(a - ben * 0.35) * dai * 0.55;
      g.strokeStyle = GO;
      g.lineWidth = Math.max(1.2, w0 * (1 - 0.7 * k) * 0.42);
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.quadraticCurveTo(mx, my, ex, ey);
      g.stroke();
      chum.push([ex, ey, u * (1.8 + 1.2 * K.hash(seed + j)), 5 + Math.floor(K.hash(seed + j * 6.1) * 4), seed + j * 11]);
      chum.push([mx, my, u * 1.2, 2, seed + j * 13]);
    }
    // sống cành: từng đoạn, bề dày thon dần + vệt sáng mảnh
    for (var i = 0; i < n - 1; i++) {
      var kk = i / (n - 1);
      var w = w0 * (1 - 0.72 * kk) * (0.92 + 0.12 * Math.sin(i * 0.9));
      g.strokeStyle = GO;
      g.lineWidth = Math.max(1.5, w);
      g.beginPath();
      g.moveTo(mau[i][0], mau[i][1]);
      g.lineTo(mau[i + 1][0], mau[i + 1][1]);
      g.stroke();
    }
    g.strokeStyle = 'rgba(132, 86, 104, .45)';
    for (i = 0; i < n - 1; i++) {
      kk = i / (n - 1);
      g.lineWidth = Math.max(1, w0 * (1 - 0.72 * kk) * 0.22);
      g.beginPath();
      g.moveTo(mau[i][0], mau[i][1] - w0 * (1 - 0.72 * kk) * 0.22);
      g.lineTo(mau[i + 1][0], mau[i + 1][1] - w0 * (1 - 0.72 * kk) * 0.22);
      g.stroke();
    }
    // chùm hoa dọc sống cành
    for (j = 4; j < n; j += 7) {
      if (K.hash(seed + j * 7.7) < (dayHoa || 0.55)) chum.push([mau[j][0], mau[j][1], u * 1.6, 3 + Math.floor(K.hash(seed + j * 8.3) * 3), seed + j * 17]);
    }
    chum.push([mau[n - 1][0], mau[n - 1][1], u * 2, 6, seed + 999]);
    chum.forEach(function (ch) { chumHoa(g, R, ch[0], ch[1], ch[2], ch[3], ch[4]); });
    if (Object.keys(bo).length > 8) { R.bo = bo = {}; }
    bo[khoa] = { c: c, mau: mau };
    return bo[khoa];
  }

  /** Vẽ cành đã dựng, đung đưa rất nhẹ quanh gốc (px, py). */
  function veNhanh(ctx, nh, px, py, goc, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py);
    ctx.rotate(goc);
    ctx.translate(-px, -py);
    ctx.drawImage(nh.c, 0, 0);
    ctx.restore();
  }

  /** y của sống cành tại hoành độ x (tra điểm mẫu gần nhất). */
  function yCanh(nh, x) {
    var best = nh.mau[0];
    nh.mau.forEach(function (p) { if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p; });
    return best[1];
  }

  /** Cánh hoa rơi phía trước ảnh: rơi chậm, đưa ngang theo gió, xoay + lật (co bề ngang theo cos). */
  function mua(ctx, R, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var m = u * 4;
    for (var i = 0; i < so; i++) {
      var h1 = K.hash(seed + i * 1.37);
      var h2 = K.hash(seed + i * 2.11);
      var h3 = K.hash(seed + i * 3.73);
      var v = 0.035 + 0.05 * h2;
      var y = (((h1 + lt * v) % 1) * (H + m * 2)) - m;
      var x = ((h3 * (W + m * 2) + lt * u * (1.5 + h2 * 2) + Math.sin(lt * 0.7 + i * 1.9) * u * 3) % (W + m * 2)) - m;
      var sz = u * (1 + 1.3 * K.hash(seed + i * 4.9));
      var g = lt * (0.4 + h2 * 0.8) + i;
      var lat = Math.cos(lt * (0.9 + h3 * 1.4) + i * 2.3);
      var c = Math.cos(g) * sz / 64;
      var s = Math.sin(g) * sz / 64;
      ctx.globalAlpha = alpha * (0.55 + 0.4 * h2);
      ctx.setTransform(c * lat, s * lat, -s, c, x, y);
      ctx.drawImage(R.canhRoi, -32, -32);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }

  /** Đốm sáng hồng lơ lửng (đom đóm phấn hoa) quanh tâm (cx, cy). */
  function phan(ctx, R, cx, cy, rx, ry, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var g = K.hash(seed + i * 2.9) * TAU + lt * 0.08 * (i % 2 ? 1 : -1);
      var d = 0.75 + 0.35 * K.hash(seed + i * 4.1);
      var nh = 0.5 + 0.5 * Math.sin(lt * (1 + K.hash(seed + i) * 1.4) + i * 1.7);
      S.hat(ctx, R, cx + Math.cos(g) * rx * d, cy + Math.sin(g) * ry * d - lt * R.u * 0.3 * K.hash(seed + i * 6.7), R.u * (0.3 + 0.5 * nh), alpha * (0.3 + 0.6 * nh), i % 5 === 0);
    }
    ctx.restore();
  }

  /** Quầng ấm cam hồng (đèn lồng). */
  function quangAm(ctx, R, cx, cy, d, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.drawImage(R.quangAm, cx - d, cy - d, d * 2, d * 2);
    ctx.restore();
  }

  /** Thân đèn lồng giấy: bầu dục dẹt hai đầu (miệng đèn rộng 0,6 bề ngang). */
  function thanDen(cx, cy, w, h) {
    var x0 = cx - w / 2;
    var x1 = cx + w / 2;
    var y0 = cy - h / 2;
    var y1 = cy + h / 2;
    var m = w * 0.3;
    return function (g) {
      g.moveTo(cx - m, y0);
      g.bezierCurveTo(x0 - w * 0.02, y0 + h * 0.02, x0, cy - h * 0.28, x0, cy);
      g.bezierCurveTo(x0, cy + h * 0.28, x0 - w * 0.02, y1 - h * 0.02, cx - m, y1);
      g.lineTo(cx + m, y1);
      g.bezierCurveTo(x1 + w * 0.02, y1 - h * 0.02, x1, cy + h * 0.28, x1, cy);
      g.bezierCurveTo(x1, cy - h * 0.28, x1 + w * 0.02, y0 + h * 0.02, cx + m, y0);
      g.closePath();
    };
  }

  /** Một chiếc đèn lồng: dây treo từ (hx, hy), thân là ảnh, chóp + đáy gỗ, tua đỏ; cả đèn đánh đu góc `goc` quanh chỗ treo. */
  function denLong(ctx, R, slot, hx, hy, cy, w, h, goc, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var cx = hx;
    var y0 = cy - h / 2;
    var y1 = cy + h / 2;
    var nap = h * 0.045;
    // tâm đèn sau khi đu (để đặt hộp ảnh + quầng)
    var dx = Math.sin(goc) * (cy - hy);
    var dy = (Math.cos(goc) - 1) * (cy - hy);
    quangAm(ctx, R, cx + dx, cy + dy, Math.max(w, h) * 0.95, a * 0.55);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(hx, hy);
    ctx.rotate(goc);
    ctx.translate(-hx, -hy);
    // dây treo
    ctx.strokeStyle = 'rgba(' + TRANG + ', .55)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(cx, y0 - nap);
    ctx.stroke();
    ctx.restore();
    var hinh = xoay(thanDen(cx, cy, w, h), hx, hy, goc);
    S.anh(ctx, R, slot, hinh, cx + dx - w * 0.53, cy + dy - h * 0.53, w * 1.06, h * 1.06, lt, dur, a);
    S.vien(ctx, R, hinh, a * 0.8, 0.8);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(hx, hy);
    ctx.rotate(goc);
    ctx.translate(-hx, -hy);
    // nan tre mờ trên giấy (cung cong theo thân đèn)
    ctx.strokeStyle = 'rgba(255, 228, 210, .16)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    for (var k = 1; k < 7; k++) {
      var yy = y0 + h * k / 7;
      var bung = Math.sin(k / 7 * Math.PI);
      var half = w * (0.3 + 0.2 * bung);
      ctx.beginPath();
      ctx.moveTo(cx - half, yy);
      ctx.quadraticCurveTo(cx, yy + h * 0.025, cx + half, yy);
      ctx.stroke();
    }
    // chóp + đáy gỗ sơn
    [[y0 - nap, w * 0.64], [y1, w * 0.64]].forEach(function (p) {
      K.roundRectPath(ctx, cx - p[1] / 2, p[0], p[1], nap, nap * 0.35);
      ctx.fillStyle = '#2a1218';
      ctx.fill();
      ctx.strokeStyle = 'rgba(236, 190, 140, .75)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
    });
    // tua đỏ hồng
    ctx.strokeStyle = 'rgba(214, 70, 104, .85)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    var tua = h * 0.12;
    for (k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * u * 0.25, y1 + nap);
      ctx.lineTo(cx + k * u * 0.45 + Math.sin(lt * 1.3 + k) * u * 0.2, y1 + nap + tua);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* Sáu bông trên cành (khổ ngang): [x theo W, y theo H, bán kính theo cạnh ngắn]; khổ dọc đổi x ↔ y. Đã kiểm không chồng nhau. */
  var SAU = [[0.128, 0.66, 0.188], [0.277, 0.34, 0.19], [0.426, 0.66, 0.19], [0.575, 0.34, 0.19], [0.724, 0.66, 0.19], [0.872, 0.34, 0.188]];

  var LAYOUTS = {
    /* HOA NỞ: ảnh trong một bông anh đào 5 cánh lớn — bông xoắn nở từ nụ ra rồi xoay rất chậm, phấn hồng lơ lửng quanh. */
    'hoa-no': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.47 : 0.46);
      var cx = W / 2;
      var cy = H * (P ? 0.43 : 0.5);
      var no = K.easeOut((lt - 0.25) / 1.4);
      var goc = -(1 - no) * 0.8 + Math.sin(lt * 0.22) * 0.05;
      phan(ctx, R, cx, cy, r * 1.25, r * 1.1, lt, a, 26, 7);
      S.khung(ctx, R, s.slots[0], hoa5(cx, cy, r * (0.12 + 0.88 * no), goc, 0.6), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 1.2);
      mua(ctx, R, lt, a * 0.9, 14, 3);
      if (P) S.ten(ctx, R, W / 2, H * 0.79, lt, dur, 1.4);
    },

    /* CỬA TRÒN: ô cửa tròn kiểu Nhật viền gỗ sơn, cành anh đào chìa qua mép cửa từ góc trên, tên đôi bên dưới. */
    'cua-tron': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.42 : H * 0.38;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.45;
      var mo = K.easeOut((lt - 0.3) / 1.2);
      S.quang(ctx, R, cx, cy, r * 2.4, a * 0.6);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, r * (0.6 + 0.4 * mo)), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      // khung gỗ: vành sơn đen + chỉ vàng hồng hai bên, phát quang hồng mảnh
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineWidth = u * 1.5;
      ctx.strokeStyle = '#1c0d12';
      ctx.beginPath();
      ctx.arc(cx, cy, r + u * 0.7, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.strokeStyle = 'rgba(236, 186, 150, .8)';
      [r - u * 0.05, r + u * 1.45].forEach(function (rr) {
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, TAU);
        ctx.stroke();
      });
      ctx.restore();
      S.vien(ctx, R, S.tron(cx, cy, r + u * 1.55), a * 0.7, 0.8);
      // cành từ góc trên trái + một nhánh nhỏ từ góc dưới phải
      var c1 = nhanh(R, 'ct1', P
        ? [[-W * 0.04, H * 0.13], [W * 0.14, H * 0.17], [W * 0.26, H * 0.2], [W * 0.38, H * 0.2]]
        : [[-W * 0.03, H * 0.07], [W * 0.14, H * 0.14], [W * 0.28, H * 0.17], [W * 0.4, H * 0.13]], u * 1.6, 11, 0.7);
      var c2 = nhanh(R, 'ct2', P
        ? [[W * 1.04, H * 0.66], [W * 0.86, H * 0.64], [W * 0.74, H * 0.6]]
        : [[W * 1.03, H * 0.95], [W * 0.84, H * 0.86], [W * 0.73, H * 0.8]], u * 1.2, 23, 0.7);
      var en = K.enter(lt, 0.2, 1);
      veNhanh(ctx, c1, -W * 0.03, H * 0.1, Math.sin(lt * 0.6) * 0.006, a * en);
      veNhanh(ctx, c2, W * 1.03, H * 0.9, Math.sin(lt * 0.5 + 1) * 0.006, a * en);
      mua(ctx, R, lt, a * 0.85, 10, 5);
      S.ten(ctx, R, W / 2, P ? H * 0.74 : H * 0.925, lt, dur, 1.3);
    },

    /* ĐÔI CÁNH: hai cánh hoa khổng lồ, đầu cánh có khía, đung đưa như đang rơi; khổ dọc xếp so le trên dưới. */
    'doi-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var L = P ? H * 0.45 : H * 0.86;
      var wd = L * (P ? 0.72 : 0.74);
      var DAT = P
        ? [[W * 0.4, H * 0.49, -0.06], [W * 0.6, H * 0.97, 0.06]]
        : [[W * 0.3, H * 0.955, -0.13], [W * 0.7, H * 0.955, 0.13]];
      phan(ctx, R, W / 2, H / 2, W * 0.45, H * 0.45, lt, S.hien(lt, dur), 22, 9);
      s.slots.forEach(function (slot, i) {
        var d = DAT[i];
        var a = S.hien(lt, dur, i * 0.2);
        var roi = 1 - K.easeOut((lt - 0.2 - i * 0.2) / 1.5);         // rơi xuống chỗ rồi lắc lư
        var goc = -Math.PI / 2 + d[2] + Math.sin(lt * 0.55 + i * 1.6) * 0.035 + roi * (i ? 0.3 : -0.3);
        var ch = canhHoa(d[0], d[1] - roi * H * 0.25 + Math.sin(lt * 0.8 + i) * R.u * 0.4, L, wd, goc);
        S.khung(ctx, R, slot, ch.hinh, ch.x, ch.y, ch.w, ch.h, lt, dur, a, 1);
      });
      mua(ctx, R, lt, S.hien(lt, dur) * 0.85, 12, 8);
    },

    /* ĐÈN LỒNG: ba đèn lồng giấy treo trên cành anh đào, ảnh là thân đèn, mỗi đèn đánh đu lệch nhịp. */
    'den-long': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var c = nhanh(R, 'dl', P
        ? [[-W * 0.04, H * 0.05], [W * 0.3, H * 0.03], [W * 0.7, H * 0.045], [W * 1.04, H * 0.025]]
        : [[-W * 0.03, H * 0.11], [W * 0.25, H * 0.065], [W * 0.55, H * 0.09], [W * 0.8, H * 0.055], [W * 1.03, H * 0.09]], u * 1.7, 31, 0.6);
      veNhanh(ctx, c, W * 0.5, -H * 0.4, Math.sin(lt * 0.5) * 0.003, a0 * K.enter(lt, 0.1, 0.8));
      var h = P ? H * 0.265 : H * 0.6;
      var w = h * 0.78;
      // [x tâm, y tâm, y chỗ treo (null = sống cành)]
      var D = P
        ? [[W * 0.29, H * 0.2, null], [W * 0.71, H * 0.47, null], [W * 0.29, H * 0.755, 'duoi0']]
        : [[W * 0.2, H * 0.52, null], [W * 0.5, H * 0.56, null], [W * 0.8, H * 0.5, null]];
      var day0 = 0;
      s.slots.forEach(function (slot, i) {
        var d = D[i];
        var hy = d[2] === 'duoi0' ? day0 : yCanh(c, d[0]) + u * 0.3;
        var goc = Math.sin(lt * (0.85 + i * 0.13) + i * 2.1) * 0.035;
        var a = S.hien(lt, dur, i * 0.15);
        var rot = (1 - K.easeOut((lt - 0.2 - i * 0.15) / 1.3)) * 0.25 * (i % 2 ? 1 : -1);   // đèn đu mạnh lúc vừa treo
        denLong(ctx, R, slot, d[0], hy, d[1], w, h, goc + rot, lt, dur, a);
        if (i === 0) day0 = d[1] + h / 2 + h * 0.17;
      });
      mua(ctx, R, lt, a0 * 0.8, 12, 13);
    },

    /* BÌNH PHONG: bình phong gấp bốn tấm sơn mài viền vàng mở ra từ giữa; tấm hướng ra trước cao hơn tấm khuất (gấp khúc). */
    'binh-phong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var mo = K.easeOut((lt - 0.25) / 1.5);
      var gap = 1.2 - 0.82 * mo;                                       // góc gấp: 1,2 rad (gần khép) → 0,38 rad
      var hang = P ? [[0, 2, H * 0.27], [2, 4, H * 0.73]] : [[0, 4, H * 0.5]];
      var pw = P ? W * 0.44 : W * 0.215;
      var ph = P ? H * 0.4 : H * 0.76;
      var a0 = S.hien(lt, dur);
      hang.forEach(function (hg) {
        var n = hg[1] - hg[0];
        var cy = hg[2];
        var bw = pw * Math.cos(gap);
        var x = W / 2 - bw * n / 2;
        // bóng đổ dưới chân bình phong
        ctx.save();
        ctx.globalAlpha = a0 * 0.5;
        ctx.fillStyle = 'rgba(8, 2, 12, .7)';
        ctx.beginPath();
        ctx.ellipse(W / 2, cy + ph / 2 + u * 0.8, bw * n * 0.55, u * 1.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
        for (var j = 0; j < n; j++) {
          var i = hg[0] + j;
          var slot = s.slots[i];
          if (!slot) continue;
          var a = S.hien(lt, dur, j * 0.1);
          // bản lề chẵn ở gần (cao ph), lẻ ở xa (thấp hơn theo góc gấp)
          var hTrai = ph * (j % 2 ? 1 - 0.07 * Math.sin(gap) : 1);
          var hPhai = ph * (j % 2 ? 1 : 1 - 0.07 * Math.sin(gap));
          var xl = x + bw * j;
          var xr = xl + bw;
          var p = [xl, cy - hTrai / 2, xr, cy - hPhai / 2, xr, cy + hPhai / 2, xl, cy + hTrai / 2];
          var hinh = S.daGiac(p);
          S.khung(ctx, R, slot, hinh, xl, cy - ph / 2, bw, ph, lt, dur, a, 0.7);
          ctx.save();
          ctx.globalAlpha = a;
          // tấm quay đi tối hơn một chút cho ra nếp gấp
          if (j % 2) {
            ctx.beginPath();
            hinh(ctx);
            ctx.fillStyle = 'rgba(20, 6, 18, ' + (0.08 + 0.25 * Math.sin(gap)).toFixed(3) + ')';
            ctx.fill();
          }
          // khung sơn mài đen + chỉ vàng
          ctx.lineJoin = 'round';
          ctx.beginPath();
          hinh(ctx);
          ctx.lineWidth = u * 0.9;
          ctx.strokeStyle = '#170a0e';
          ctx.stroke();
          ctx.lineWidth = Math.max(1, u * 0.14);
          ctx.strokeStyle = 'rgba(232, 188, 128, .9)';
          ctx.stroke();
          ctx.restore();
        }
      });
      mua(ctx, R, lt, a0 * 0.85, 14, 17);
    },

    /* NĂM CÁNH: một bông hoa khổng lồ, mỗi cánh một ảnh; cánh nở dần từ tâm, nhị vàng phát sáng ở giữa. */
    'nam-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H * (P ? 0.5 : 0.53);
      var Rr = P ? W * 0.47 : H * 0.47;
      var sx = P ? 1 : 1.42;
      var sy = P ? 1.48 : 1;
      function T(x, y) { return [cx + (x - cx) * sx, cy + (y - cy) * sy]; }
      var quay = Math.sin(lt * 0.2) * 0.03;
      var a0 = S.hien(lt, dur);
      phan(ctx, R, cx, cy, Rr * sx * 1.05, Rr * sy * 1.05, lt, a0, 20, 21);
      s.slots.forEach(function (slot, i) {
        var g = -Math.PI / 2 + i * TAU / 5 + quay;
        var no = K.easeOut((lt - 0.25 - i * 0.12) / 1.3);
        var L = Rr * 0.9 * (0.35 + 0.65 * no);
        var ch = canhHoa(cx + Math.cos(g) * Rr * 0.1, cy + Math.sin(g) * Rr * 0.1, L, Rr * 0.66, g, T);
        S.khung(ctx, R, slot, ch.hinh, ch.x, ch.y, ch.w, ch.h, lt, dur, S.hien(lt, dur, i * 0.12), 0.8);
      });
      // nhị: lõi hồng đậm + sợi nhị đầu phấn vàng toả ra
      var al = a0 * K.enter(lt, 0.6, 0.8);
      if (al > 0.01) {
        var rn = Rr * 0.13;
        S.quang(ctx, R, cx, cy, rn * 4, al);
        ctx.save();
        ctx.globalAlpha = al;
        var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rn);
        gr.addColorStop(0, '#a8285e');
        gr.addColorStop(0.7, '#e86a98');
        gr.addColorStop(1, 'rgba(255, 190, 214, 0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(cx, cy, rn, 0, TAU);
        ctx.fill();
        ctx.lineWidth = Math.max(1, u * 0.12);
        for (var k = 0; k < 14; k++) {
          var g2 = k / 14 * TAU + 0.2 + Math.sin(lt * 0.7 + k) * 0.04;
          var d = rn * (1.3 + 0.35 * K.hash(k * 3.1));
          var x2 = cx + Math.cos(g2) * d * sx;
          var y2 = cy + Math.sin(g2) * d * sy;
          ctx.strokeStyle = 'rgba(255, 196, 214, .85)';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.fillStyle = '#ffe3a0';
          ctx.beginPath();
          ctx.arc(x2, y2, u * 0.32, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      mua(ctx, R, lt, a0 * 0.8, 10, 19);
    },

    /* CÀNH HOA: một cành anh đào uốn lượn qua khung, sáu bông hoa trên cành, mỗi bông một ảnh; bông nở lần lượt dọc cành. */
    'canh-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ngan = Math.min(W, H);
      var a0 = S.hien(lt, dur);
      var pts = SAU.map(function (c) { return P ? [c[1] * W, c[0] * H] : [c[0] * W, c[1] * H]; });
      var dau = P ? [W * 0.75, -H * 0.03] : [-W * 0.03, H * 0.8];
      var cuoi = P ? [W * 0.2, H * 1.03] : [W * 1.03, H * 0.18];
      var c = nhanh(R, 'ch', [dau].concat(pts, [cuoi]), u * 1.9, 41, 0.75);
      veNhanh(ctx, c, dau[0], dau[1], 0, a0 * K.enter(lt, 0.1, 0.8));
      s.slots.forEach(function (slot, i) {
        var q = SAU[i];
        var x = pts[i][0] + Math.sin(lt * 0.5 + i * 1.7) * u * 0.35;
        var y = pts[i][1] + Math.cos(lt * 0.45 + i) * u * 0.35;
        var r = q[2] * ngan;
        var no = K.easeOut((lt - 0.25 - i * 0.12) / 1.2);
        var goc = -(1 - no) * 0.7 + (i % 2 ? 0.25 : -0.1) + Math.sin(lt * 0.18 + i) * 0.04;
        var a = S.hien(lt, dur, i * 0.12);
        S.khung(ctx, R, slot, hoa5(x, y, r * (0.15 + 0.85 * no), goc, 0.74), x - r, y - r, r * 2, r * 2, lt, dur, a, 0.8);
      });
      mua(ctx, R, lt, a0 * 0.8, 12, 29);
    }
  };

  S.dinh('anh-dao', {
    effect: 'anh-dao',
    mau: [HONG, HONG_DAM, TRANG],
    nen: ['#07061a', '#1a1236', '#2a1640'],
    setup: function (R) {
      R.bo = {};
      R.bong = [
        veBong(96, ['#c9406e', '#ec8fae', '#ffd2df', '#fff1f5']),
        veBong(96, ['#b8355f', '#e57a9c', '#ffbfd1', '#ffe2ea']),
        veBong(96, ['#d65c86', '#f6b3c7', '#ffe6ee', '#ffffff'])
      ];
      R.nu = veNu(48);
      R.canhRoi = veCanhRoi(64);
      R.quangHong = K.radialSprite(64, [[0, 'rgba(255, 150, 196, .5)'], [0.5, 'rgba(240, 120, 180, .14)'], [1, 'rgba(240, 120, 180, 0)']]);
      R.quangAm = K.radialSprite(128, [[0, 'rgba(255, 196, 140, .55)'], [0.35, 'rgba(255, 140, 120, .2)'], [1, 'rgba(255, 120, 140, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fff4f8',
      inkSoft: '#f6d6e2',
      accent: '#ffb0cc',
      accentDeep: '#ffd2e0',
      line: '255, 186, 210',
      metal: [[0, '#fff6fa'], [0.32, '#ffd2e0'], [0.62, '#f08cb0'], [1, '#fff0f5']],
      shine: '255, 236, 244',
      textGlow: 'rgba(255, 140, 190, .42)',
      textHalo: 'rgba(14, 8, 30, .92)',
      paper: '#2a1640',
      paperStroke: 'rgba(255, 190, 214, .5)',
      printRadius: 0.7,
      blank: '#2a1a44',
      blankLine: '255, 186, 210',
      blankText: '255, 236, 244',
      blankLabel: '240, 214, 226',
      shadow: 'rgba(8, 4, 18, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '8, 4, 20',
      wash: '20, 12, 40'
    }
  });
})(window);
