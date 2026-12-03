/*
 * Mẫu slide ảnh cưới "Đồng Oải Hương" (oai-huong) — bản slide ảnh của màn thông tin cùng tên. Nền (đồng oải hương chạng vạng,
 * nhà đá, đom đóm) + chuyển cảnh (đàn bướm tím bay lên phủ kín trời) là effect của màn thông tin.
 *
 * Bảy bố cục lấy PROVENCE làm ý chính: bướm tím, bó hoa, cửa sổ nhà đá, chai tinh dầu, túi thơm, luống hoa; tông tím oải hương
 * + kem + vàng đom đóm. Nền chạng vạng tối vừa → viền phát quang (không dùng chế độ `sang`).
 *   canh-buom      1 ảnh  ảnh nằm trong đôi cánh bướm tím, cánh vỗ chậm, đom đóm bay quanh
 *   cua-so         2 ảnh  hai ô cửa vòm nhà đá Provence, cánh cửa chớp mở hé, bồn hoa oải hương dưới bậu
 *   bo-hoa         1 ảnh  ảnh bầu dục là bó hoa: nhành oải hương toả quanh, cuống túm lại buộc nơ ruy băng
 *   chai-tinh-dau  3 ảnh  ba chai tinh dầu thuỷ tinh, ảnh là lòng chai, nút bần + thẻ giấy kraft treo cổ chai
 *   tui-thom       4 ảnh  bốn túi thơm vải lanh treo trên dây gai, đung đưa
 *   luong-hoa      5 ảnh  năm ô vòm xếp hai tầng như luống hoa, hàng oải hương lay theo gió ở chân mỗi ô
 *   dan-buom       6 ảnh  sáu cánh bướm mang ảnh, mỗi con vỗ cánh, nghiêng một chút
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Cánh bướm vỗ = co bề ngang của HÌNH CẮT, ảnh vẫn phủ hộp bao cố định (không bóp méo ảnh).
 * ⚠️ Khe giữa hai cánh trên/dưới để nông (−0,5 / +0,46 đơn vị): khe sâu cắt ngang mặt người ở giữa ảnh.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var TIM = '206, 176, 255';
  var TIM_DAM = '150, 104, 226';
  var KEM = '250, 240, 255';
  var VANG = '255, 214, 150';

  /* ── Hình cánh bướm ─────────────────────────────────────────────────────
     Nửa phải theo đơn vị s (x sang phải, y xuống), từ khe trên đi vòng cánh trên → eo → cánh dưới → khe dưới. Nửa trái = lật x.
     Hộp bao ≈ x ±1,05 · y −0,95 … +0,8. */
  var CANH = [
    [0, -0.5],
    [0.22, -0.98, 0.8, -1.02, 1.0, -0.72],
    [1.14, -0.5, 0.92, -0.12, 0.48, -0.04],
    [0.9, 0.06, 0.94, 0.56, 0.62, 0.74],
    [0.4, 0.88, 0.1, 0.7, 0, 0.46]
  ];

  /** Đường cắt hình bướm tâm (cx, cy), cỡ s, cánh co ngang theo `vo` (1 = xoè hết). MỘT đường viền liền: nửa phải đi xuôi,
      nửa trái đi ngược về chỗ bắt đầu — viền không có vạch dọc giữa hai cánh (vạch ấy cắt ngang mặt người). */
  function buom(cx, cy, s, vo) {
    return function (g) {
      var k = s * vo;
      var n = CANH.length;
      g.moveTo(cx, cy + CANH[0][1] * s);
      for (var i = 1; i < n; i++) {
        var c = CANH[i];
        g.bezierCurveTo(cx + c[0] * k, cy + c[1] * s, cx + c[2] * k, cy + c[3] * s, cx + c[4] * k, cy + c[5] * s);
      }
      for (var j = n - 1; j >= 1; j--) {
        var d = CANH[j];
        var p = CANH[j - 1];
        var px = p.length > 2 ? p[4] : p[0];
        var py = p.length > 2 ? p[5] : p[1];
        g.bezierCurveTo(cx - d[2] * k, cy + d[3] * s, cx - d[0] * k, cy + d[1] * s, cx - px * k, cy + py * s);
      }
      g.closePath();
    };
  }

  /** Nhịp vỗ cánh: 1 → ~0,86, chậm, lệch pha theo `pha`. */
  function vo(lt, pha, nhanh) {
    return 0.93 + 0.07 * Math.cos(lt * (nhanh || 1.7) + pha);
  }

  /** Thân bướm: đầu + râu phía trên khe trên, bụng dưới khe dưới — không đè lên giữa ảnh. */
  function thanBuom(ctx, R, cx, cy, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(' + TIM + ', .9)';
    ctx.lineWidth = Math.max(1, s * 0.012);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.02, cy - s * 0.6);
    ctx.quadraticCurveTo(cx - s * 0.06, cy - s * 0.9, cx - s * 0.22, cy - s * 1.0);
    ctx.moveTo(cx + s * 0.02, cy - s * 0.6);
    ctx.quadraticCurveTo(cx + s * 0.06, cy - s * 0.9, cx + s * 0.22, cy - s * 1.0);
    ctx.stroke();
    ctx.fillStyle = 'rgb(58, 34, 92)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 0.57, s * 0.045, s * 0.055, 0, 0, TAU);
    ctx.moveTo(cx + s * 0.04, cy + s * 0.6);           // ⚠️ thiếu moveTo thì ellipse thứ hai nối một vạch dọc qua giữa ảnh
    ctx.ellipse(cx, cy + s * 0.6, s * 0.04, s * 0.15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + TIM + ', .7)';
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    S.hat(ctx, R, cx - s * 0.22, cy - s * 1.0, s * 0.035, alpha, false);
    S.hat(ctx, R, cx + s * 0.22, cy - s * 1.0, s * 0.035, alpha, false);
    ctx.restore();
  }

  /** Bướm có ảnh: quầng + ảnh trong cánh + viền + thân + đốm sáng mép cánh. */
  function buomAnh(ctx, R, slot, cx, cy, s, lt, dur, alpha, pha, day) {
    if (alpha <= 0.01) return;
    var v = vo(lt, pha);
    S.khung(ctx, R, slot, buom(cx, cy, s, v), cx - s * 1.05, cy - s * 0.95, s * 2.1, s * 1.78, lt, dur, alpha, day);
    thanBuom(ctx, R, cx, cy, s, alpha);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var DOM = [[0.9, -0.74], [0.98, -0.5], [0.66, 0.68], [0.82, 0.42]];
    DOM.forEach(function (d, i) {
      var nh = 0.5 + 0.5 * Math.sin(lt * 2.2 + i * 1.9 + pha);
      [1, -1].forEach(function (b) {
        S.hat(ctx, R, cx + d[0] * s * v * b, cy + d[1] * s, s * (0.03 + 0.03 * nh), alpha * (0.5 + 0.5 * nh), i === 0);
      });
    });
    ctx.restore();
  }

  /** Bướm trang trí (không ảnh): cánh tím mờ cộng sáng, bay lượn theo vòng số 8 quanh (cx, cy). */
  function buomBay(ctx, R, cx, cy, s, lt, alpha, pha) {
    if (alpha <= 0.01) return;
    var x = cx + Math.sin(lt * 0.5 + pha) * s * 3;
    var y = cy + Math.sin(lt * 1.0 + pha) * s * 1.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.cos(lt * 0.5 + pha) * 0.35);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = 'rgba(' + TIM + ', .55)';
    ctx.strokeStyle = 'rgba(' + KEM + ', .8)';
    ctx.lineWidth = Math.max(1, s * 0.05);
    ctx.beginPath();
    buom(0, 0, s, 0.55 + 0.45 * Math.abs(Math.cos(lt * 6 + pha)))(ctx);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Đom đóm vàng ấm: trôi lững lờ trong hộp (x, y, w, h), nhấp nháy. */
  function domDom(ctx, R, x, y, w, h, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var hx = K.hash(seed + i * 2.3);
      var hy = K.hash(seed + i * 4.1);
      var px = x + w * hx + Math.sin(lt * (0.3 + hy * 0.4) + i) * R.u * 2.4;
      var py = y + h * hy + Math.cos(lt * (0.25 + hx * 0.3) + i * 1.7) * R.u * 1.6;
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.1 + hx) + i * 2.9), 2);
      var r = R.u * (0.5 + 0.7 * nh);
      ctx.globalAlpha = alpha * (0.2 + 0.8 * nh);
      ctx.drawImage(R.dd, px - r, py - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  /** Một nhành oải hương gốc ở (x, y), dài `dai`, nghiêng `goc` (0 = thẳng đứng), trên ma trận gốc `m` (getTransform của
      người gọi — đặt lại mỗi nhành rẻ hơn save/restore). Sprite vẽ sẵn ở setup. */
  function nhanh(ctx, R, m, x, y, dai, goc) {
    ctx.setTransform(m);
    ctx.translate(x, y);
    ctx.rotate(goc);
    ctx.drawImage(R.nhanh, -dai * 0.11, -dai, dai * 0.22, dai);
  }

  /** Hàng oải hương: `so` nhành từ x0 tới x1 ở chân y, lay theo sóng gió chạy ngang (pha theo x). */
  function hangHoa(ctx, R, x0, x1, y, dai, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    var m = ctx.getTransform();
    for (var i = 0; i < so; i++) {
      var k = (i + 0.5) / so;
      var x = x0 + (x1 - x0) * k + (K.hash(seed + i) - 0.5) * (x1 - x0) / so;
      var d = dai * (0.75 + 0.4 * K.hash(seed + i * 1.7));
      var g = (K.hash(seed + i * 2.9) - 0.5) * 0.35 + Math.sin(lt * 1.3 - x / (R.u * 18)) * 0.07;
      nhanh(ctx, R, m, x, y, d, g);
    }
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  /** Ô cửa vòm (bán kính vòm = nửa bề rộng). */
  function vom(x, y, w, h) {
    var r = w / 2;
    return function (g) {
      g.moveTo(x, y + h);
      g.lineTo(x, y + r);
      g.arc(x + r, y + r, r, Math.PI, 0);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  /** Viên đá xây quanh cửa vòm: cuốn vòm 9 viên + đá góc so le hai bên. */
  function daXay(ctx, R, x, y, w, h, alpha) {
    var r = w / 2;
    var d = w * 0.09;
    var cx = x + r;
    var cy = y + r;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgb(118, 100, 120)';
    ctx.strokeStyle = 'rgba(40, 24, 52, .9)';
    ctx.lineWidth = Math.max(1, R.u * 0.12);
    ctx.beginPath();
    for (var i = 0; i < 9; i++) {
      var a0 = Math.PI + i / 9 * Math.PI + 0.012;
      var a1 = Math.PI + (i + 1) / 9 * Math.PI - 0.012;
      var r1 = r + d * (i % 2 ? 1 : 1.2);
      ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
      ctx.arc(cx, cy, r1, a0, a1);
      ctx.arc(cx, cy, r, a1, a0, true);
      ctx.closePath();
    }
    var n = Math.max(3, Math.round((h - r) / (d * 2.2)));
    var bh = (h - r) / n;
    for (var j = 0; j < n; j++) {
      var bw = d * (j % 2 ? 1.1 : 1.6);
      var yy = cy + j * bh + bh * 0.04;
      ctx.rect(x - bw, yy, bw, bh * 0.92);
      ctx.rect(x + w, yy, bw, bh * 0.92);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Cánh cửa chớp mở hé hai bên ô cửa (hình thang = cánh cửa xoay ra ngoài), có nan ngang. */
  function cuaChop(ctx, R, x, y, w, h, lt, alpha, pha) {
    var r = w / 2;
    var y0 = y + r * 0.55;
    var y1 = y + h;
    [-1, 1].forEach(function (b) {
      var mo = 0.5 + 0.06 * Math.sin(lt * 0.7 + pha + b);
      var pw = w / 2 * mo;
      var xb = b < 0 ? x - w * 0.11 : x + w + w * 0.11;   // bản lề ngoài mép đá
      var xn = xb + b * pw;
      var co = (y1 - y0) * 0.05;                           // mép ngoài ngắn lại: cánh xoay ra phía người xem
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgb(104, 112, 176)';
      ctx.strokeStyle = 'rgba(24, 18, 48, .9)';
      ctx.lineWidth = Math.max(1, R.u * 0.14);
      ctx.beginPath();
      ctx.moveTo(xb, y0);
      ctx.lineTo(xn, y0 - co);
      ctx.lineTo(xn, y1 + co);
      ctx.lineTo(xb, y1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(30, 26, 70, .55)';
      ctx.lineWidth = Math.max(1, R.u * 0.1);
      ctx.beginPath();
      var nan = 16;
      for (var i = 1; i < nan; i++) {
        var k = i / nan;
        ctx.moveTo(xb + b * pw * 0.12, y0 + (y1 - y0) * k);
        ctx.lineTo(xn - b * pw * 0.12, y0 - co + (y1 - y0 + co * 2) * k);
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  /** Bồn hoa gỗ dưới bậu cửa, oải hương mọc lên trùm chân ô cửa. */
  function bonHoa(ctx, R, x, y, w, lt, alpha, seed) {
    var bh = w * 0.11;
    hangHoa(ctx, R, x + w * 0.02, x + w * 0.98, y + bh * 0.4, w * 0.32, lt, alpha, 20, seed);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgb(140, 120, 132)';                 // bậu đá
    ctx.fillRect(x - w * 0.16, y - bh * 0.12, w * 1.32, bh * 0.28);
    var gr = ctx.createLinearGradient(0, y, 0, y + bh);
    gr.addColorStop(0, 'rgb(122, 82, 62)');
    gr.addColorStop(1, 'rgb(72, 44, 40)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - w * 0.06, y + bh * 0.16, w * 1.12, bh);
    ctx.strokeStyle = 'rgba(30, 16, 20, .8)';
    ctx.lineWidth = Math.max(1, R.u * 0.12);
    ctx.strokeRect(x - w * 0.06, y + bh * 0.16, w * 1.12, bh);
    ctx.restore();
  }

  /** Thân chai tinh dầu: vai bo tròn, đáy bo nhẹ. Hộp (x, y, w, h) là THÂN chai (cổ + nút nằm trên y). */
  function chai(x, y, w, h) {
    return function (g) {
      g.moveTo(x + w * 0.36, y);
      g.lineTo(x + w * 0.64, y);
      g.quadraticCurveTo(x + w, y, x + w, y + w * 0.34);
      g.lineTo(x + w, y + h - w * 0.12);
      g.quadraticCurveTo(x + w, y + h, x + w * 0.88, y + h);
      g.lineTo(x + w * 0.12, y + h);
      g.quadraticCurveTo(x, y + h, x, y + h - w * 0.12);
      g.lineTo(x, y + w * 0.34);
      g.quadraticCurveTo(x, y, x + w * 0.36, y);
      g.closePath();
    };
  }

  /** Cổ chai + nút bần + vệt sáng thuỷ tinh + thẻ kraft treo dây + hai nhành hoa giắt cổ chai. */
  function phuKienChai(ctx, R, hinh, x, y, w, h, lt, alpha, pha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    // vệt sáng thuỷ tinh (trong hình chai)
    ctx.save();
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var gr = ctx.createLinearGradient(x + w * 0.06, 0, x + w * 0.2, 0);
    gr.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gr.addColorStop(0.5, 'rgba(255, 255, 255, .22)');
    gr.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x + w * 0.06, y + w * 0.2, w * 0.14, h * 0.7);
    // đáy chai đọng tinh dầu tím: dải mờ dần lên (mép cứng trông như vết cắt ngang ảnh)
    var dg = ctx.createLinearGradient(0, y + h * 0.72, 0, y + h);
    dg.addColorStop(0, 'rgba(' + TIM_DAM + ', 0)');
    dg.addColorStop(1, 'rgba(' + TIM_DAM + ', .3)');
    ctx.fillStyle = dg;
    ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    ctx.restore();
    // cổ chai thuỷ tinh
    ctx.fillStyle = 'rgba(' + TIM + ', .35)';
    ctx.strokeStyle = 'rgba(' + KEM + ', .7)';
    ctx.lineWidth = Math.max(1, R.u * 0.12);
    ctx.fillRect(x + w * 0.37, y - w * 0.15, w * 0.26, w * 0.17);
    ctx.strokeRect(x + w * 0.37, y - w * 0.15, w * 0.26, w * 0.17);
    // nút bần
    var ng = ctx.createLinearGradient(x + w * 0.33, 0, x + w * 0.67, 0);
    ng.addColorStop(0, 'rgb(150, 104, 70)');
    ng.addColorStop(0.45, 'rgb(206, 160, 112)');
    ng.addColorStop(1, 'rgb(120, 80, 56)');
    ctx.fillStyle = ng;
    K.roundRectPath(ctx, x + w * 0.34, y - w * 0.33, w * 0.32, w * 0.2, w * 0.04);
    ctx.fill();
    // dây + thẻ kraft lắc nhẹ
    var gx = x + w * 0.62;
    var gy = y - w * 0.07;
    var lac = Math.sin(lt * 1.1 + pha) * 0.06;
    var tx = gx + w * 0.3;
    var ty = gy + w * 0.2;
    ctx.strokeStyle = 'rgba(236, 216, 190, .85)';
    ctx.lineWidth = Math.max(1, R.u * 0.1);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + w * 0.2, gy + w * 0.02, tx, ty);
    ctx.stroke();
    ctx.translate(tx, ty);
    ctx.rotate(0.35 + lac);
    var tw = w * 0.24;
    var th = w * 0.15;
    ctx.fillStyle = 'rgb(214, 182, 140)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tw * 0.25, -th / 2);
    ctx.lineTo(tw, -th / 2);
    ctx.lineTo(tw, th / 2);
    ctx.lineTo(tw * 0.25, th / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgb(130, 80, 150)';
    K.heartPath(ctx, tw * 0.62, 0, th * 0.55, th * 0.5);
    ctx.fill();
    ctx.restore();
    // hai nhành hoa giắt cổ chai
    ctx.save();
    ctx.globalAlpha = alpha;
    var m = ctx.getTransform();
    nhanh(ctx, R, m, x + w * 0.42, y + w * 0.02, w * 0.46, -0.42 + Math.sin(lt * 1.2 + pha) * 0.04);
    nhanh(ctx, R, m, x + w * 0.45, y + w * 0.02, w * 0.38, -0.2 + Math.sin(lt * 1.2 + pha + 1) * 0.04);
    ctx.restore();
  }

  /** Thân túi thơm: cổ túm ở trên (rộng 0,6) loe dần ra, đáy bo. Hộp (x, y, w, h); y là chỗ buộc. */
  function tui(x, y, w, h) {
    var r = w * 0.14;
    return function (g) {
      g.moveTo(x + w * 0.2, y);
      g.bezierCurveTo(x + w * 0.04, y + h * 0.08, x, y + h * 0.2, x, y + h * 0.34);
      g.lineTo(x, y + h - r);
      g.quadraticCurveTo(x, y + h, x + r, y + h);
      g.lineTo(x + w - r, y + h);
      g.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
      g.lineTo(x + w, y + h * 0.34);
      g.bezierCurveTo(x + w, y + h * 0.2, x + w * 0.96, y + h * 0.08, x + w * 0.8, y);
      g.closePath();
    };
  }

  /** Bèo vải trên miệng túi + nơ ruy băng tím ở chỗ buộc. */
  function beoTui(ctx, R, x, y, w, alpha, sau) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (sau) {
      // bèo vải (vẽ TRƯỚC ảnh, nằm sau chỗ buộc)
      ctx.fillStyle = 'rgb(214, 198, 232)';
      ctx.strokeStyle = 'rgba(80, 56, 110, .7)';
      ctx.lineWidth = Math.max(1, R.u * 0.1);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.22, y + w * 0.02);
      for (var i = 0; i <= 4; i++) {
        var px = x + w * (0.12 + i * 0.19);
        ctx.quadraticCurveTo(px - w * 0.1, y - w * 0.22, px, y - w * 0.16);
      }
      ctx.lineTo(x + w * 0.78, y + w * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // nơ
      ctx.fillStyle = 'rgb(128, 82, 180)';
      ctx.strokeStyle = 'rgba(' + KEM + ', .6)';
      ctx.lineWidth = Math.max(1, R.u * 0.08);
      var cx = x + w / 2;
      var n = w * 0.13;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.bezierCurveTo(cx - n * 1.6, y - n * 0.9, cx - n * 1.8, y + n * 0.8, cx, y);
      ctx.bezierCurveTo(cx + n * 1.6, y - n * 0.9, cx + n * 1.8, y + n * 0.8, cx, y);
      ctx.moveTo(cx - n * 0.1, y);
      ctx.lineTo(cx - n * 0.7, y + n * 1.6);
      ctx.lineTo(cx - n * 0.35, y + n * 1.45);
      ctx.lineTo(cx, y);
      ctx.lineTo(cx + n * 0.4, y + n * 1.5);
      ctx.lineTo(cx + n * 0.75, y + n * 1.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgb(96, 58, 140)';
      ctx.beginPath();
      ctx.arc(cx, y, n * 0.28, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Dây gai võng từ (x0, y0) tới (x1, y1), võng sâu `vong`; trả hàm cho y tại x. */
  function dayGai(ctx, R, x0, y0, x1, y1, vong, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(226, 204, 176, .85)';
    ctx.lineWidth = Math.max(1, R.u * 0.16);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + vong * 2, x1, y1);
    ctx.stroke();
    ctx.restore();
    return function (x) {
      var k = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * k + vong * 4 * k * (1 - k);
    };
  }

  /* Chỗ đặt cho các bố cục nhiều ảnh, [x, y, w, h] theo phần bề ngang / bề cao màn. */
  var CHAI = {
    ngang: [[0.4, 0.2, 0.2, 0.6], [0.16, 0.31, 0.18, 0.54], [0.66, 0.31, 0.18, 0.54]],
    doc: [[0.29, 0.15, 0.42, 0.34], [0.09, 0.575, 0.36, 0.3], [0.55, 0.575, 0.36, 0.3]]
  };
  var LUONG = {
    ngang: [[0.27, 0.05, 0.2, 0.38], [0.53, 0.05, 0.2, 0.38], [0.07, 0.49, 0.24, 0.42], [0.38, 0.49, 0.24, 0.42], [0.69, 0.49, 0.24, 0.42]],
    doc: [[0.24, 0.035, 0.52, 0.29], [0.06, 0.365, 0.42, 0.27], [0.52, 0.365, 0.42, 0.27], [0.06, 0.675, 0.42, 0.27], [0.52, 0.675, 0.42, 0.27]]
  };
  var DAN = {
    ngang: [[0.18, 0.27], [0.5, 0.31], [0.82, 0.27], [0.18, 0.73], [0.5, 0.77], [0.82, 0.73]],
    doc: [[0.27, 0.17], [0.73, 0.2], [0.27, 0.5], [0.73, 0.53], [0.27, 0.83], [0.73, 0.86]]
  };

  var LAYOUTS = {
    /* CÁNH BƯỚM: ảnh nằm trong đôi cánh bướm tím lớn, cánh vỗ chậm, đom đóm bay quanh, tên đôi ở dưới. */
    'canh-buom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var sz = P ? W * 0.42 : H * 0.4;
      var cx = W / 2;
      var cy = (P ? H * 0.43 : H * 0.49) + Math.sin(lt * 0.6) * R.u * 0.5;
      domDom(ctx, R, 0, H * 0.1, W, H * 0.8, lt, a, 22, 7);
      buomAnh(ctx, R, s.slots[0], cx, cy, sz, lt, dur, a, 0, 1.2);
      S.saoVien(ctx, R, cx, cy, sz * 1.25, sz * 1.05, lt, 11, a, 6);
      S.ten(ctx, R, W / 2, H * (P ? 0.84 : 0.93), lt, dur, 1.4);
    },

    /* CỬA SỔ: hai ô cửa vòm nhà đá Provence, cánh chớp xanh oải hương mở hé, bồn hoa dưới bậu. */
    'cua-so': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var CHO = P ? [[0.5, 0.075], [0.5, 0.53]] : [[0.3, 0.09], [0.7, 0.09]];
      var w = P ? W * 0.44 : W * 0.21;
      var h = P ? H * 0.32 : H * 0.62;
      s.slots.forEach(function (slot, i) {
        var x = CHO[i][0] * W - w / 2;
        var y = CHO[i][1] * H;
        var a = S.hien(lt, dur, i * 0.15);
        if (a <= 0.01) return;
        cuaChop(ctx, R, x, y, w, h, lt, a, i * 2);
        daXay(ctx, R, x, y, w, h, a);
        S.khung(ctx, R, slot, vom(x, y, w, h), x, y, w, h, lt, dur, a, 0.8);
        bonHoa(ctx, R, x, y + h, w, lt, a, 20 + i * 9);
      });
      domDom(ctx, R, 0, H * 0.2, W, H * 0.7, lt, S.hien(lt, dur), 12, 3);
    },

    /* BÓ HOA: ảnh bầu dục là bông hoa của bó, nhành oải hương toả quanh mép trên, cuống túm lại buộc nơ ruy băng. */
    'bo-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var ry = P ? W * 0.43 : H * 0.27;
      var rx = ry * 0.84;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.42;
      var ty = cy + ry * 1.32;                      // chỗ buộc nơ
      if (a <= 0.01) return;
      // cuống: từ đáy bầu dục túm về chỗ buộc rồi xoè xuống
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgb(112, 140, 104)';
      ctx.lineWidth = Math.max(1, u * 0.24);
      ctx.beginPath();
      for (var i = 0; i < 15; i++) {
        var k = i / 14 - 0.5;
        ctx.moveTo(cx + k * rx * 1.3, cy + ry * 0.7);
        ctx.quadraticCurveTo(cx + k * rx * 0.3, ty - ry * 0.1, cx + k * u * 0.8, ty);
        ctx.lineTo(cx + k * rx * 0.55, ty + ry * 0.5 - Math.abs(k) * ry * 0.1);
      }
      ctx.stroke();
      ctx.restore();
      // nhành hoa toả quanh nửa trên mép bầu dục (nằm sau ảnh)
      ctx.save();
      ctx.globalAlpha = a;
      var m = ctx.getTransform();
      var so = 46;
      for (var j = 0; j < so; j++) {
        // nhành cắm quanh mép bầu dục, hướng XOÈ RA TỪ CHỖ BUỘC (như cầm cả bó trong tay) chứ không toả từ tâm — toả từ tâm
        // trông thành mặt trời gai. Hai lớp so le: lớp lẻ ngắn hơn, cắm sâu hơn → bó dày.
        var g = Math.PI * 0.8 + j / (so - 1) * Math.PI * 1.4;
        var neo = j % 2 ? 0.8 : 0.9;
        var nx = cx + Math.cos(g) * rx * neo;
        var ny = cy + Math.sin(g) * ry * neo;
        var huong = Math.atan2(ny - ty, nx - cx);
        var lech = (K.hash(j * 3.3) - 0.5) * 0.22;
        var d = ry * (0.32 + 0.16 * K.hash(j * 1.9)) * (j % 2 ? 0.78 : 1) * 0.85;
        var lay = Math.sin(lt * 1.2 + j * 0.6) * 0.05;
        nhanh(ctx, R, m, nx, ny, d * 1.3, huong + Math.PI / 2 + lech + lay);
      }
      ctx.restore();
      S.khung(ctx, R, s.slots[0], function (g2) { g2.ellipse(cx, cy, rx, ry, 0, 0, TAU); }, cx - rx, cy - ry, rx * 2, ry * 2, lt, dur, a, 1.1);
      // nơ ruy băng kem tím
      var n = rx * 0.32;
      var phap = Math.sin(lt * 1.3) * 0.06;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgb(226, 206, 246)';
      ctx.strokeStyle = 'rgba(110, 70, 160, .9)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.bezierCurveTo(cx - n * 1.3, ty - n * 0.9, cx - n * 1.5, ty + n * 0.5, cx, ty);
      ctx.bezierCurveTo(cx + n * 1.3, ty - n * 0.9, cx + n * 1.5, ty + n * 0.5, cx, ty);
      ctx.moveTo(cx - n * 0.05, ty);
      ctx.quadraticCurveTo(cx - n * (0.5 + phap), ty + n * 0.9, cx - n * (0.45 - phap), ty + n * 1.7);
      ctx.lineTo(cx - n * 0.2, ty + n * 1.55);
      ctx.lineTo(cx, ty);
      ctx.quadraticCurveTo(cx + n * (0.5 + phap), ty + n * 0.9, cx + n * (0.55 + phap), ty + n * 1.65);
      ctx.lineTo(cx + n * 0.3, ty + n * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgb(150, 108, 200)';
      ctx.beginPath();
      ctx.ellipse(cx, ty, n * 0.2, n * 0.16, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // hai con bướm bay lượn hai bên bó hoa
      var bs = P ? W * 0.045 : H * 0.045;
      buomBay(ctx, R, cx - rx * (P ? 1.25 : 1.9), cy - ry * 0.2, bs, lt, a, 0);
      buomBay(ctx, R, cx + rx * (P ? 1.25 : 1.9), cy + ry * 0.35, bs * 0.8, lt, a, 2.4);
      domDom(ctx, R, 0, H * 0.1, W, H * 0.8, lt, a, 14, 17);
    },

    /* CHAI TINH DẦU: ba chai thuỷ tinh, ảnh là lòng chai, nút bần + thẻ kraft treo cổ, chai giữa cao hơn. */
    'chai-tinh-dau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var bang = CHAI[R.portrait ? 'doc' : 'ngang'];
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var x = c[0] * W;
        var w = c[2] * W;
        var h = c[3] * H;
        var y = c[1] * H + Math.sin(lt * 0.6 + i * 2) * R.u * 0.35;
        var a = S.hien(lt, dur, i * 0.14);
        var hinh = chai(x, y, w, h);
        S.khung(ctx, R, slot, hinh, x, y, w, h, lt, dur, a, 0.9);
        phuKienChai(ctx, R, hinh, x, y, w, h, lt, a, i * 1.7);
      });
      domDom(ctx, R, 0, H * 0.1, W, H * 0.85, lt, S.hien(lt, dur), 14, 29);
    },

    /* TÚI THƠM: bốn túi vải lanh treo trên dây gai, buộc nơ tím, đung đưa lệch nhịp. */
    'tui-thom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var w = P ? W * 0.38 : W * 0.18;
      var h = P ? H * 0.29 : H * 0.54;
      // dây gai: khổ ngang 1 sợi, khổ dọc 2 sợi
      var day = P
        ? [dayGai(ctx, R, W * 0.03, H * 0.05, W * 0.97, H * 0.05, H * 0.012, a0), dayGai(ctx, R, W * 0.03, H * 0.5, W * 0.97, H * 0.5, H * 0.012, a0)]
        : [dayGai(ctx, R, W * 0.02, H * 0.07, W * 0.98, H * 0.07, H * 0.025, a0)];
      var CHO = P ? [[0.27, 0, 0.055], [0.73, 0, 0.08], [0.27, 1, 0.06], [0.73, 1, 0.045]]
        : [[0.14, 0, 0.12], [0.38, 0, 0.19], [0.62, 0, 0.14], [0.86, 0, 0.2]];
      s.slots.forEach(function (slot, i) {
        var c = CHO[i];
        var hx = c[0] * W;
        var hy = day[c[1]](hx);
        var ty = hy + c[2] * H;                    // chỗ buộc
        var x = hx - w / 2;
        var a = S.hien(lt, dur, i * 0.12);
        if (a <= 0.01) return;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(Math.sin(lt * 1.05 + i * 1.4) * 0.035);
        ctx.translate(-hx, -hy);
        // dây treo + nút thắt
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(226, 204, 176, .85)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx, ty - w * 0.14);
        ctx.stroke();
        ctx.fillStyle = 'rgb(226, 204, 176)';
        ctx.beginPath();
        ctx.arc(hx, hy, u * 0.35, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        beoTui(ctx, R, x, ty, w, a, true);
        S.khung(ctx, R, slot, tui(x, ty, w, h), x, ty, w, h, lt, dur, a, 0.8);
        beoTui(ctx, R, x, ty, w, a, false);
        ctx.restore();
      });
      domDom(ctx, R, 0, H * 0.15, W, H * 0.8, lt, a0, 12, 41);
    },

    /* LUỐNG HOA: năm ô vòm xếp hai tầng (khổ dọc ba tầng), chân mỗi ô là một hàng oải hương lay theo gió. */
    'luong-hoa': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var bang = LUONG[R.portrait ? 'doc' : 'ngang'];
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var x = c[0] * W;
        var y = c[1] * H;
        var w = c[2] * W;
        var h = c[3] * H;
        var a = S.hien(lt, dur, i * 0.12);
        if (a <= 0.01) return;
        // gò đất tối dưới chân ô
        ctx.save();
        ctx.globalAlpha = a * 0.7;
        ctx.fillStyle = 'rgb(40, 22, 60)';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h, w * 0.6, w * 0.07, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
        S.khung(ctx, R, slot, vom(x, y, w, h), x, y, w, h, lt, dur, a, 0.8);
        hangHoa(ctx, R, x - w * 0.06, x + w * 1.06, y + h + w * 0.04, w * 0.3, lt, a, 30, 60 + i * 13);
      });
      domDom(ctx, R, 0, H * 0.1, W, H * 0.85, lt, S.hien(lt, dur), 12, 53);
    },

    /* ĐÀN BƯỚM: sáu con bướm mang ảnh, vỗ cánh lệch nhịp, nghiêng nhẹ, lượn chậm tại chỗ. */
    'dan-buom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bang = DAN[P ? 'doc' : 'ngang'];
      var sz = P ? W * 0.205 : H * 0.215;
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var cx = c[0] * W + Math.sin(lt * 0.4 + i * 1.3) * R.u * 0.6;
        var cy = c[1] * H + Math.cos(lt * 0.5 + i * 2.1) * R.u * 0.5;
        var a = S.hien(lt, dur, i * 0.1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((K.hash(slot.index * 3.1) - 0.5) * 0.22 + Math.sin(lt * 0.5 + i) * 0.03);
        buomAnh(ctx, R, slot, 0, 0, sz, lt, dur, a, i * 1.1, 0.7);
        ctx.restore();
      });
      domDom(ctx, R, 0, 0, W, H, lt, S.hien(lt, dur), 14, 71);
    }
  };

  S.dinh('oai-huong', {
    effect: 'oai-huong',
    mau: [TIM, TIM_DAM, KEM],
    nen: ['#160d33', '#36205e', '#7d4580'],
    setup: function (R) {
      // đom đóm vàng ấm
      R.dd = K.radialSprite(32, [[0, 'rgba(255, 250, 220, 1)'], [0.2, 'rgba(' + VANG + ', .8)'], [0.5, 'rgba(255, 180, 90, .18)'], [1, 'rgba(255, 180, 90, 0)']]);
      // nhành oải hương: cọng xanh xám + chùm nụ tím nhạt dần lên ngọn (vẽ một lần, 48 × 240)
      var c = K.makeCanvas(48, 240);
      var g = c.getContext('2d');
      g.strokeStyle = 'rgb(116, 146, 112)';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(24, 240);
      g.lineTo(24, 40);
      g.stroke();
      for (var j = 0; j < 18; j++) {
        var k = j / 17;
        var y = 150 - j * 8;
        var sz = 9 * (1 - k * 0.6);
        var r = Math.round(118 + 90 * k);
        var gg = Math.round(78 + 90 * k);
        g.fillStyle = 'rgb(' + r + ', ' + gg + ', ' + Math.round(196 + 50 * k) + ')';
        g.beginPath();
        g.ellipse(24 - sz * 0.55, y, sz * 0.62, sz, -0.35, 0, TAU);
        g.ellipse(24 + sz * 0.55, y - 3, sz * 0.62, sz, 0.35, 0, TAU);
        g.fill();
      }
      R.nhanh = c;
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fbf6ff',
      inkSoft: '#e4d8f0',
      accent: '#d8b8ff',
      accentDeep: '#efdcff',
      line: '214, 188, 255',
      metal: [[0, '#fdf8ff'], [0.32, '#e6d0ff'], [0.62, '#b98ee8'], [1, '#f6ecff']],
      shine: '246, 236, 255',
      textGlow: 'rgba(200, 160, 255, .42)',
      textHalo: 'rgba(14, 8, 26, .92)',
      paper: '#2a1a4a',
      paperStroke: 'rgba(214, 188, 255, .5)',
      printRadius: 0.7,
      blank: '#2e1e50',
      blankLine: '214, 188, 255',
      blankText: '246, 238, 255',
      blankLabel: '228, 216, 240',
      shadow: 'rgba(8, 4, 18, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '10, 6, 22',
      wash: '22, 13, 44'
    }
  });
})(window);
