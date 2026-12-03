/*
 * Mẫu slide ảnh cưới "Ngàn Hạc Giấy" (hac-giay) — bản slide ảnh của màn thông tin cùng tên (đợt "hiệu ứng đẹp" 2026-11-03).
 * Nền (trời rạng đông, rèm hạc giấy 3D, bụi nắng) + chuyển cảnh (cả khung trời gấp origami thành con hạc bay đi) là effect
 * của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy GIẤY GẤP làm ý chính: ảnh in trên giấy kem có lề, nếp gấp sáng tối, hạc giấy màu phấn (trắng ngà, hồng đào,
 * vàng nhạt, bạc hà, hồng phấn) bay quanh:
 *   than-hac    1 ảnh  một con hạc giấy lớn dang cánh, ảnh nằm trong thân lục giác, cánh vỗ chậm
 *   to-giay     1 ảnh  ảnh in trên tờ giấy lớn, góc trên phải tự gập xuống, nếp gấp chéo mờ, hai hạc nhỏ bay quanh
 *   thiep-gap   2 ảnh  tấm thiệp gấp đôi mở ra, mỗi vạt một ảnh (khổ dọc mở theo chiều đứng)
 *   ba-to       3 ảnh  ba tờ giấy xoè nghiêng nhẹ, mỗi tờ gấp một góc, hạc con đậu trên mép
 *   quat-giay   4 ảnh  quạt giấy xếp xoè ra, bốn nan quạt là bốn ảnh (khổ dọc: quạt xoè sang phải)
 *   hop-giay    5 ảnh  hộp giấy masu mở bung bốn vách: ảnh giữa là đáy hộp, bốn vách là bốn ảnh
 *   rem-hac     6 ảnh  rèm hạc: các dây treo thẻ ảnh, hạc con + hạt cườm xâu giữa, dây đung đưa
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Nền là trời rạng đông còn khá tối ở nửa trên (chữ màn thông tin màu kem) → mẫu NỀN TỐI: không khai `sang`, viền phát
 *    quang nhẹ màu đào. Giấy là mặt đặc màu kem nên vẫn đọc rõ trên cả phần trời vàng nhạt sát chân trời.
 * ⚠️ Vạt giấy đang gập / vách hộp đang mở: ảnh drawCover vào hộp bao CUỐI CÙNG rồi chỉ cắt theo hình vạt hiện tại — ảnh không co
 *    giãn theo vạt. Quạt / thẻ xoay: xoay cả ngữ cảnh (ảnh xoay theo) với góc nhỏ, không xoay riêng khung.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var DAO = '255, 206, 186';
  var HONG = '246, 160, 186';
  var NGA = '255, 248, 236';
  // màu giấy hạc (lấy từ màn thông tin)
  var GIAY = [[252, 246, 232], [250, 200, 182], [250, 230, 168], [188, 232, 212], [246, 192, 210]];

  function rgb(c, k, al) {
    return 'rgba(' + Math.round(c[0] * k) + ', ' + Math.round(c[1] * k) + ', ' + Math.round(c[2] * k) + ', ' + (al === undefined ? 1 : al) + ')';
  }

  function tamGiac(ctx, p, mau) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    ctx.fillStyle = mau;
    ctx.fill();
  }

  /* ── Hạc giấy ─────────────────────────────────────────────────────────── */

  /**
   * Hạc giấy nhỏ nhìn nghiêng ở (x, y), cỡ s (≈ nửa sải thân), đầu hướng phải khi huong = 1. vo ∈ [−1, 1]: cánh lên / xuống.
   * Mỗi mặt một sắc (cánh gần sáng nhất, mặt dưới thân tối) — đọc thành nếp gấp giấy.
   */
  function hacNho(ctx, x, y, s, vo, mau, huong, alpha) {
    if (alpha <= 0.01) return;
    var f = huong * s;
    function p(a) {
      var o = [];
      for (var i = 0; i < a.length; i += 2) o.push(x + a[i] * f, y + a[i + 1] * s);
      return o;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    tamGiac(ctx, p([-0.1, -0.04, 0.2, -0.04, -0.06, -0.08 - 0.82 * vo]), rgb(mau, 0.72));
    tamGiac(ctx, p([-0.25, 0.02, -0.86, -0.4, -0.04, 0.08]), rgb(mau, 0.86));
    tamGiac(ctx, p([0.2, 0.02, 0.78, -0.46, 0.05, 0.08]), rgb(mau, 0.86));
    tamGiac(ctx, p([0.78, -0.46, 0.98, -0.36, 0.72, -0.38]), rgb(mau, 0.78));
    tamGiac(ctx, p([-0.36, 0.02, 0, -0.1, 0.36, 0.02]), rgb(mau, 0.97));
    tamGiac(ctx, p([-0.36, 0.02, 0.36, 0.02, 0, 0.2]), rgb(mau, 0.8));
    tamGiac(ctx, p([-0.18, 0, 0.24, 0, 0.04, -0.95 * vo]), rgb(mau, 1));
    tamGiac(ctx, p([-0.18, 0, 0.04, 0, 0.04, -0.95 * vo]), rgb(mau, 0.9));
    ctx.restore();
  }

  /** Hạc bay theo hình số 8 dẹt quanh (cx, cy), biên độ (ax, ay) — vị trí + vỗ cánh tính thẳng từ lt. */
  function hacBay(ctx, R, cx, cy, ax, ay, s, lt, alpha, seed) {
    var g = lt * 0.32 + seed * 2.1;
    var x = cx + Math.sin(g) * ax;
    var y = cy + Math.sin(g * 2) * ay;
    var huong = Math.cos(g) >= 0 ? 1 : -1;
    hacNho(ctx, x, y, s, Math.sin(lt * 4.2 + seed), GIAY[seed % 5], huong, alpha);
  }

  /** Thân hạc lớn (lục giác) — tâm (cx, cy), cỡ S, nửa cao hh (theo S). */
  function thanHinh(cx, cy, S0, hh) {
    return S.daGiac([cx - S0 * 0.5, cy, cx - S0 * 0.2, cy - S0 * hh, cx + S0 * 0.2, cy - S0 * hh,
      cx + S0 * 0.5, cy, cx + S0 * 0.2, cy + S0 * hh, cx - S0 * 0.2, cy + S0 * hh]);
  }

  /* ── Giấy ─────────────────────────────────────────────────────────────── */

  /** Bóng giấy đổ mềm xuống nền (2 lớp chữ nhật lệch, không shadowBlur). */
  function bongGiay(ctx, R, ve, alpha) {
    ctx.save();
    ctx.fillStyle = 'rgba(40, 20, 50, ' + (0.16 * alpha).toFixed(3) + ')';
    for (var i = 1; i <= 2; i++) {
      ctx.save();
      ctx.translate(R.u * 0.5 * i, R.u * 0.8 * i);
      ctx.beginPath();
      ve(ctx);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /** Mặt giấy kem có thớ: tô hình `ve`, gradient nhẹ chéo. */
  function matGiay(ctx, ve, x, y, w, h, alpha, toi) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ve(ctx);
    var gr = ctx.createLinearGradient(x, y, x + w, y + h);
    var k = toi || 1;
    gr.addColorStop(0, rgb([255, 251, 244], k));
    gr.addColorStop(1, rgb([240, 226, 212], k));
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Thẻ giấy chữ nhật (x, y, w, h) có lề `le`, ảnh in bên trong. Vẽ: bóng → giấy → ảnh → viền sáng mảnh.
   */
  function theGiay(ctx, R, slot, x, y, w, h, le, lt, dur, alpha) {
    if (alpha <= 0.01) return;
    var ve = function (g) { g.rect(x, y, w, h); };
    bongGiay(ctx, R, ve, alpha);
    matGiay(ctx, ve, x, y, w, h, alpha);
    var hinh = function (g) { g.rect(x + le, y + le, w - le * 2, h - le * 2); };
    S.anh(ctx, R, slot, hinh, x + le, y + le, w - le * 2, h - le * 2, lt, dur, alpha);
    S.vien(ctx, R, ve, alpha * 0.6, 0.5);
  }

  /**
   * Góc giấy gập: góc C của tờ giấy gập theo nếp nối A–B (A, B trên hai cạnh kề C). k: 0 phẳng → 1 gập hẳn (góc nằm đè lên
   * mặt giấy, lộ mặt lưng). Trả về vạt [A, B, C'] với C' = M + (C − M)·cos(πk), M = chân đường cao từ C xuống AB.
   */
  function gocGap(A, B, C, k) {
    var dx = B[0] - A[0];
    var dy = B[1] - A[1];
    var t = ((C[0] - A[0]) * dx + (C[1] - A[1]) * dy) / (dx * dx + dy * dy);
    var M = [A[0] + dx * t, A[1] + dy * t];
    var c = Math.cos(Math.PI * k);
    return [A[0], A[1], B[0], B[1], M[0] + (C[0] - M[0]) * c, M[1] + (C[1] - M[1]) * c];
  }

  /**
   * Tờ giấy (x, y, w, h) lề `le`, có ảnh, góc `goc` (0 trên trái, 1 trên phải, 2 dưới phải, 3 dưới trái) gập vào theo k.
   * nep: vẽ nếp gấp chéo mờ (tờ giấy đã từng gấp origami rồi mở ra).
   */
  function toGap(ctx, R, slot, x, y, w, h, le, goc, k, lt, dur, alpha, nep) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var c = Math.min(w, h) * 0.2;
    var G = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    var C = G[goc];
    var A = G[(goc + 3) % 4];
    var B = G[(goc + 1) % 4];
    // hai điểm nếp trên hai cạnh kề góc
    var la = Math.hypot(A[0] - C[0], A[1] - C[1]);
    var lb = Math.hypot(B[0] - C[0], B[1] - C[1]);
    var Pa = [C[0] + (A[0] - C[0]) * c / la, C[1] + (A[1] - C[1]) * c / la];
    var Pb = [C[0] + (B[0] - C[0]) * c / lb, C[1] + (B[1] - C[1]) * c / lb];
    var cat = k > 0.02;
    var giay = function (g) {
      for (var i = 0; i < 4; i++) {
        var q = (goc + 1 + i) % 4;
        if (q === goc && cat) {
          g.lineTo(Pa[0], Pa[1]);
        } else if (i === 0) {
          if (cat) g.moveTo(Pb[0], Pb[1]);
          else g.moveTo(G[goc][0], G[goc][1]);
          g.lineTo(G[q][0], G[q][1]);
        } else g.lineTo(G[q][0], G[q][1]);
      }
      g.closePath();
    };
    bongGiay(ctx, R, giay, alpha);
    matGiay(ctx, giay, x, y, w, h, alpha);
    var hinh = function (g) {
      g.rect(x + le, y + le, w - le * 2, h - le * 2);
    };
    // ảnh cắt theo cả lề lẫn phần giấy còn lại (góc đã gập thì khuyết)
    ctx.save();
    ctx.beginPath();
    giay(ctx);
    ctx.clip();
    S.anh(ctx, R, slot, hinh, x + le, y + le, w - le * 2, h - le * 2, lt, dur, alpha);
    // nếp gấp chéo + nếp giữa: vệt sáng / tối mảnh
    if (nep) {
      ctx.globalAlpha = alpha * 0.5;
      ctx.lineWidth = Math.max(1, u * 0.12);
      [[x, y, x + w, y + h], [x + w, y, x, y + h], [x + w / 2, y, x + w / 2, y + h], [x, y + h / 2, x + w, y + h / 2]].forEach(function (l, i) {
        ctx.strokeStyle = i % 2 ? 'rgba(255, 255, 255, .5)' : 'rgba(60, 30, 50, .35)';
        ctx.beginPath();
        ctx.moveTo(l[0], l[1]);
        ctx.lineTo(l[2], l[3]);
        ctx.stroke();
      });
    }
    ctx.restore();
    S.vien(ctx, R, giay, alpha * 0.6, 0.5);
    if (cat) {
      var v = gocGap(Pa, Pb, C, k);
      // bóng vạt đổ lên mặt giấy
      ctx.save();
      ctx.globalAlpha = alpha * 0.25 * Math.min(1, k * 2);
      tamGiac(ctx, [v[0], v[1], v[2], v[3], v[4] + u * 0.5, v[5] + u * 0.8], 'rgb(60, 30, 50)');
      ctx.globalAlpha = alpha;
      // mặt lưng giấy (k > 0.5) sáng hơn, mặt đang dựng (k ≈ 0.5) tối nhất
      var sang = 0.82 + 0.16 * Math.abs(Math.cos(Math.PI * k));
      tamGiac(ctx, v, rgb(k > 0.5 ? [250, 228, 214] : [240, 226, 212], sang));
      ctx.strokeStyle = 'rgba(255, 255, 255, .7)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** Điểm trong tứ giác q = [trên-trong, dưới-trong, dưới-ngoài, trên-ngoài]: a theo trong → ngoài, b theo trên → dưới. */
  function diem(q, a, b) {
    var tx = q[0] + (q[6] - q[0]) * a;
    var ty = q[1] + (q[7] - q[1]) * a;
    var bx = q[2] + (q[4] - q[2]) * a;
    var by = q[3] + (q[5] - q[3]) * a;
    return [tx + (bx - tx) * b, ty + (by - ty) * b];
  }

  function tuGiac(q, a0, a1, b0, b1) {
    var p = [diem(q, a0, b0), diem(q, a0, b1), diem(q, a1, b1), diem(q, a1, b0)];
    return S.daGiac([p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]]);
  }

  /** Bao của tứ giác q: [x, y, w, h]. */
  function bao(q) {
    var x0 = Math.min(q[0], q[2], q[4], q[6]);
    var y0 = Math.min(q[1], q[3], q[5], q[7]);
    return [x0, y0, Math.max(q[0], q[2], q[4], q[6]) - x0, Math.max(q[1], q[3], q[5], q[7]) - y0];
  }

  /** Hạt cườm vàng trên dây. */
  function cuom(ctx, R, x, y, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f2c46a';
    ctx.beginPath();
    ctx.arc(x, y, R.u * 0.45, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 250, 230, .9)';
    ctx.beginPath();
    ctx.arc(x - R.u * 0.15, y - R.u * 0.15, R.u * 0.15, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function soi(ctx, R, x0, y0, x1, y1, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255, 236, 214, .75)';
    ctx.lineWidth = Math.max(1, R.u * 0.1);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Tên đôi trên nền mờ: nửa dưới trời rạng đông sáng màu đào, chữ kem đọc không rõ → lót một vệt bầu dục tím than mờ, hiện
   * cùng nhịp với chữ.
   */
  function tenNen(ctx, R, x, y, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      ctx.save();
      ctx.globalAlpha = en;
      ctx.drawImage(R.mo, x - R.W * 0.34, y - R.u * 6, R.W * 0.68, R.u * 12);
      ctx.restore();
    }
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  /** Chỗ đặt thẻ của rèm hạc: [x theo W, y tâm theo H] cho từng ô, theo khổ. */
  var REM = {
    ngang: { w: 0.235, h: 0.34, cot: [0.2, 0.5, 0.8], hang: [0.27, 0.71] },
    doc: { w: 0.4, h: 0.2, cot: [0.27, 0.73], hang: [0.2, 0.5, 0.8] }
  };

  var LAYOUTS = {
    /* THÂN HẠC: một con hạc giấy lớn dang cánh, ảnh nằm trong thân lục giác; cánh vỗ chậm, cổ và đuôi vươn hai bên. */
    'than-hac': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var hh = P ? 0.42 : 0.33;
      var co = P ? 0.72 : 0.98;                               // cổ / đuôi vươn tới ±co·S0
      var S0 = P ? W * 0.86 / (co * 2 + 0.16) : Math.min(H * 0.78 / (hh * 2 + 0.78), W * 0.8 / (co * 2));
      var cx = W / 2;
      var cy = P ? H * 0.5 : H * 0.06 + S0 * (hh + 0.78);
      var vao = K.easeOut((lt - 0.2) / 1.4);
      var fl = (0.55 + 0.45 * vao) * (0.93 + 0.07 * Math.sin(lt * 1.5));   // cánh dựng dần lên rồi vỗ nhẹ
      var M = GIAY[s.slots[0].index % 5];
      function X(v) { return cx + v * S0; }
      function Y(v) { return cy + v * S0; }
      ctx.save();
      ctx.globalAlpha = a;
      // hạc nhìn nghiêng: cổ (phải) + đầu gập, đuôi (trái) — hai mũi nhọn vút chéo lên, mọc từ hai cạnh dưới của thân
      tamGiac(ctx, [X(0.5), Y(0), X(0.2), Y(hh), X(co), Y(-0.72)], rgb(M, 0.84));
      tamGiac(ctx, [X(0.42), Y(0.03), X(0.3), Y(hh * 0.6), X(co), Y(-0.72)], rgb(M, 0.94));
      tamGiac(ctx, [X(co), Y(-0.72), X(co + 0.16), Y(-0.6), X(co - 0.04), Y(-0.62)], rgb(M, 0.72));
      tamGiac(ctx, [X(-0.5), Y(0), X(-0.2), Y(hh), X(-co), Y(-0.6)], rgb(M, 0.78));
      tamGiac(ctx, [X(-0.42), Y(0.03), X(-0.3), Y(hh * 0.6), X(-co), Y(-0.6)], rgb(M, 0.88));
      // cặp cánh dựng từ cạnh trên của thân: cánh xa (tối, lệch phải) rồi cánh gần có nếp giữa; đỉnh cánh vỗ theo fl
      tamGiac(ctx, [X(-0.1), Y(-hh), X(0.5), Y(0), X(0.08), Y(-hh - 0.74 * fl)], rgb(M, 0.68));
      tamGiac(ctx, [X(-0.5), Y(0), X(-0.2), Y(-hh), X(0.2), Y(-hh), X(-0.36), Y(-hh - 0.82 * fl)], rgb(M, 1));
      tamGiac(ctx, [X(0.2), Y(-hh), X(-0.04), Y(-hh), X(-0.36), Y(-hh - 0.82 * fl)], rgb(M, 0.84));
      ctx.restore();
      var hinh = thanHinh(cx, cy, S0, hh);
      S.khung(ctx, R, s.slots[0], hinh, cx - S0 * 0.5, cy - S0 * hh, S0, S0 * hh * 2, lt, dur, a, 1);
      // nếp gấp dọc giữa thân mờ — thân vẫn đọc là giấy
      ctx.save();
      ctx.globalAlpha = a * 0.35;
      ctx.strokeStyle = 'rgb(' + NGA + ')';
      ctx.lineWidth = Math.max(1, R.u * 0.1);
      ctx.beginPath();
      ctx.moveTo(X(0), Y(-hh));
      ctx.lineTo(X(0), Y(hh));
      ctx.stroke();
      ctx.restore();
      if (P) hacBay(ctx, R, W * 0.5, H * 0.06, W * 0.3, H * 0.012, R.u * 2.4, lt, a, 1);
      else {
        hacBay(ctx, R, W * 0.12, H * 0.32, W * 0.04, H * 0.14, R.u * 2.4, lt, a, 1);
        hacBay(ctx, R, W * 0.88, H * 0.4, W * 0.04, H * 0.14, R.u * 2, lt + 3, a, 3);
      }
      tenNen(ctx, R, W / 2, P ? H * 0.74 : H * 0.93, lt, dur, 1.4);
    },

    /* TỜ GIẤY: ảnh in trên tờ giấy lớn còn hằn nếp gấp chéo; góc trên phải tự gập xuống, hai hạc nhỏ bay quanh. */
    'to-giay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.84 : H * 0.94;
      var h = P ? w * 1.18 : H * 0.72;
      var x = W / 2 - w / 2;
      var y = P ? H * 0.17 : H * 0.07;
      var k = K.easeInOut((lt - 0.8) / 1.3);
      S.quang(ctx, R, W / 2, y + h / 2, Math.max(w, h) * 1.2, a * 0.6);
      toGap(ctx, R, s.slots[0], x, y, w, h, u * 1.6, 1, k, lt, dur, a, true);
      hacBay(ctx, R, P ? W * 0.5 : W * 0.15, P ? H * 0.09 : H * 0.42, P ? W * 0.32 : W * 0.06, P ? H * 0.02 : H * 0.18, u * 2.6, lt, a, 2);
      hacBay(ctx, R, P ? W * 0.5 : W * 0.85, P ? H * 0.82 : H * 0.5, P ? W * 0.3 : W * 0.06, P ? H * 0.015 : H * 0.18, u * 2.2, lt + 3, a, 4);
      tenNen(ctx, R, W / 2, P ? y + h + u * 5.5 : H * 0.925, lt, dur, 1.6);
    },

    /* THIỆP GẤP: tấm thiệp gấp đôi mở ra như cuốn sách, hai vạt là hai ảnh; mép ngoài gần mắt nên cao hơn gáy một chút. */
    'thiep-gap': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var mo = K.easeOut((lt - 0.2) / 1.6);
      var dai = P ? H * 0.4 : W * 0.4;                         // bề dài một vạt (vuông góc gáy)
      var gay = P ? W * 0.84 : H * 0.72;                       // bề dài gáy
      var hien = dai * (0.25 + 0.75 * mo);                     // vạt chiếu xuống màn: thiệp đang mở thì ngắn hơn
      var lo = gay * 0.035 * (0.3 + 0.7 * mo);                 // mép ngoài loe ra
      var cx = W / 2;
      var cy = H / 2;
      s.slots.forEach(function (slot, i) {
        var b = i ? 1 : -1;
        var a = S.hien(lt, dur, i * 0.12);
        // q = [gáy đầu, gáy cuối, mép ngoài cuối, mép ngoài đầu]
        var q = P
          ? [cx - gay / 2, cy, cx + gay / 2, cy, cx + gay / 2 + lo, cy + b * hien, cx - gay / 2 - lo, cy + b * hien]
          : [cx, cy - gay / 2, cx, cy + gay / 2, cx + b * hien, cy + gay / 2 + lo, cx + b * hien, cy - gay / 2 - lo];
        // hộp bao cuối (thiệp mở hẳn) — ảnh không co giãn theo vạt
        var qc = P
          ? [cx - gay / 2, cy, cx + gay / 2, cy, cx + gay / 2, cy + b * dai, cx - gay / 2, cy + b * dai]
          : [cx, cy - gay / 2, cx, cy + gay / 2, cx + b * dai, cy + gay / 2, cx + b * dai, cy - gay / 2];
        var ve = S.daGiac(q);
        bongGiay(ctx, R, ve, a);
        matGiay(ctx, ve, 0, cy - gay / 2, W, gay, a, 0.88 + 0.12 * mo);
        var le = u * 1.4 / dai;
        var lg = u * 1.4 / gay;
        var hinh = P
          ? tuGiac([q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]], lg, 1 - lg, le * dai / hien, 1 - le * dai / hien)
          : tuGiac([q[0], q[1], q[6], q[7], q[4], q[5], q[2], q[3]], le * dai / hien, 1 - le * dai / hien, lg, 1 - lg);
        var bb = bao(qc);
        var l2 = u * 1.4;
        S.anh(ctx, R, slot, hinh, bb[0] + l2, bb[1] + l2, bb[2] - l2 * 2, bb[3] - l2 * 2, lt, dur, a);
        // bóng gáy: tối dần về phía gáy
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ve(ctx);
        ctx.clip();
        var gr = P ? ctx.createLinearGradient(0, cy, 0, cy + b * hien * 0.3) : ctx.createLinearGradient(cx, 0, cx + b * hien * 0.3, 0);
        gr.addColorStop(0, 'rgba(70, 36, 60, ' + (0.32 - 0.12 * mo).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(70, 36, 60, 0)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        S.vien(ctx, R, ve, a * 0.6, 0.5);
      });
      var a0 = S.hien(lt, dur);
      hacBay(ctx, R, P ? W * 0.5 : W * 0.5, P ? H * 0.06 : H * 0.05, W * 0.18, H * 0.012, u * 2.2, lt, a0, 3);
    },

    /* BA TỜ: ba tờ giấy xoè nghiêng nhẹ như bộ bưu thiếp, mỗi tờ gập một góc, hạc con đậu trên mép. */
    'ba-to': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var CHO = P
        ? [[0.41, 0.19, -0.035, 1], [0.59, 0.5, 0.03, 3], [0.41, 0.81, -0.025, 2]]
        : [[0.2, 0.53, -0.04, 0], [0.5, 0.47, 0.012, 2], [0.8, 0.53, 0.04, 1]];
      var w = P ? W * 0.66 : W * 0.265;
      var h = P ? H * 0.255 : H * 0.66;
      s.slots.forEach(function (slot, i) {
        var c = CHO[i];
        var a = S.hien(lt, dur, i * 0.15);
        var cx = c[0] * W;
        var cy = c[1] * H + Math.sin(lt * 0.7 + i * 2) * u * 0.3;
        var k = 0.72 * K.easeInOut((lt - 0.7 - i * 0.3) / 1.1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c[2] + Math.sin(lt * 0.5 + i) * 0.004);
        toGap(ctx, R, slot, -w / 2, -h / 2, w, h, u * 1.3, c[3], k, lt, dur, a, false);
        // hạc con đậu trên mép trên, nhún nhẹ
        hacNho(ctx, (i % 2 ? -0.28 : 0.28) * w, -h / 2 - u * 0.6, u * 2.2, 0.35 + 0.1 * Math.sin(lt * 1.6 + i), GIAY[(slot.index + i) % 5], i % 2 ? 1 : -1, a);
        ctx.restore();
      });
    },

    /* QUẠT GIẤY: quạt xếp xoè dần ra, bốn nan là bốn ảnh, mỗi nan hai nếp sáng tối; nan tre + đinh tán ở gốc. */
    'quat-giay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var mo = K.easeOut((lt - 0.2) / 1.8);
      var px = P ? W * 0.06 : W / 2;
      var py = P ? H * 0.5 : H * 0.93;
      var r1 = P ? W * 0.86 : H * 0.85;
      var r0 = r1 * 0.3;
      var giua = P ? 0 : -Math.PI / 2;
      var nua = (P ? 1.08 : 1.3) * (0.2 + 0.8 * mo);           // nửa góc xoè
      var buoc = nua * 2 / n;
      var a0 = S.hien(lt, dur);
      // nan tre dưới phần giấy
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.strokeStyle = '#b98a5a';
      ctx.lineWidth = Math.max(1, u * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var j = 0; j <= n * 2; j++) {
        var g = giua - nua + j * buoc / 2;
        ctx.moveTo(px + Math.cos(g) * u, py + Math.sin(g) * u);
        ctx.lineTo(px + Math.cos(g) * (r0 + u), py + Math.sin(g) * (r0 + u));
      }
      ctx.stroke();
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var g0 = giua - nua + i * buoc + 0.008;
        var g1 = g0 + buoc - 0.016;
        var a = S.hien(lt, dur, i * 0.1);
        var hinh = S.quat(px, py, r0, r1, g0, g1);
        // hộp bao của nan
        var xs = [Math.cos(g0) * r0, Math.cos(g1) * r0, Math.cos(g0) * r1, Math.cos(g1) * r1];
        var ys = [Math.sin(g0) * r0, Math.sin(g1) * r0, Math.sin(g0) * r1, Math.sin(g1) * r1];
        var gm = (g0 + g1) / 2;
        xs.push(Math.cos(gm) * r1);
        ys.push(Math.sin(gm) * r1);
        var x0 = px + Math.min.apply(null, xs);
        var y0 = py + Math.min.apply(null, ys);
        var bw = px + Math.max.apply(null, xs) - x0;
        var bh = py + Math.max.apply(null, ys) - y0;
        S.khung(ctx, R, slot, hinh, x0, y0, bw, bh, lt, dur, a, 0.6);
        // hai nếp quạt: nửa sau tối hơn
        ctx.save();
        ctx.globalAlpha = a * 0.16;
        ctx.beginPath();
        S.quat(px, py, r0, r1, gm, g1)(ctx);
        ctx.fillStyle = 'rgb(60, 30, 60)';
        ctx.fill();
        ctx.globalAlpha = a * 0.5;
        ctx.strokeStyle = 'rgba(255, 246, 236, .7)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(gm) * r0, py + Math.sin(gm) * r0);
        ctx.lineTo(px + Math.cos(gm) * r1, py + Math.sin(gm) * r1);
        ctx.stroke();
        ctx.restore();
      });
      // viền giấy mép ngoài + đinh tán gốc
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.fillStyle = '#e6c27a';
      ctx.beginPath();
      ctx.arc(px, py, u * 1.1, 0, TAU);
      ctx.fill();
      ctx.restore();
      hacBay(ctx, R, P ? W * 0.82 : W * 0.88, P ? H * 0.08 : H * 0.2, P ? W * 0.08 : W * 0.05, H * 0.02, u * 2.4, lt, a0, 2);
      if (!P) hacBay(ctx, R, W * 0.12, H * 0.24, W * 0.05, H * 0.02, u * 2, lt + 2, a0, 3);
    },

    /* HỘP GIẤY: hộp masu mở bung bốn vách — đáy hộp là ảnh giữa, bốn vách nằm xuống thành bốn ảnh hình thang. */
    'hop-giay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var sd = P ? W * 0.42 : H * 0.42;                        // cạnh đáy
      var dd = P ? H * 0.24 : H * 0.235;                       // vách trên / dưới dài
      var dn = P ? W * 0.245 : H * 0.54;                       // vách trái / phải dài
      var cx = W / 2;
      var cy = H / 2;
      var khe = u * 0.5;
      var x0 = cx - sd / 2;
      var y0 = cy - sd / 2;
      // đáy
      var a = S.hien(lt, dur);
      theGiay(ctx, R, s.slots[0], x0, y0, sd, sd, u * 1.2, lt, dur, a);
      // bốn vách: [hướng x, hướng y, dài]
      var VACH = [[0, -1, dd], [1, 0, dn], [0, 1, dd], [-1, 0, dn]];
      s.slots.slice(1).forEach(function (slot, i) {
        var v = VACH[i];
        var av = S.hien(lt, dur, 0.15 + i * 0.12);
        var mo = K.easeOut((lt - 0.4 - i * 0.18) / 1.2);
        var L = v[2];
        var Lh = L * (0.12 + 0.88 * mo);                        // vách đang dựng thì chiếu ngắn
        var thu = sd * 0.1;                                    // mép ngoài vách thu vào (vách hộp vát)
        var q;
        var qc;
        if (v[0] === 0) {
          var ey = v[1] < 0 ? y0 - khe : y0 + sd + khe;
          q = [x0, ey, x0 + sd, ey, x0 + sd - thu, ey + v[1] * Lh, x0 + thu, ey + v[1] * Lh];
          qc = [x0, ey, x0 + sd, ey, x0 + sd - thu, ey + v[1] * L, x0 + thu, ey + v[1] * L];
        } else {
          var ex = v[0] < 0 ? x0 - khe : x0 + sd + khe;
          q = [ex, y0, ex, y0 + sd, ex + v[0] * Lh, y0 + sd - thu, ex + v[0] * Lh, y0 + thu];
          qc = [ex, y0, ex, y0 + sd, ex + v[0] * L, y0 + sd - thu, ex + v[0] * L, y0 + thu];
        }
        var ve = S.daGiac(q);
        bongGiay(ctx, R, ve, av);
        matGiay(ctx, ve, 0, 0, W, H, av, 0.86 + 0.14 * mo);
        var bb = bao(qc);
        var le = u * 1.2;
        // ảnh: hình thang lùi vào một lề; hộp bao là vách lúc nằm hẳn
        var p = q.slice();
        var inner = v[0] === 0
          ? [p[0] + le, p[1] + v[1] * le, p[2] - le, p[3] + v[1] * le, p[4] - le * 0.6, p[5] - v[1] * le, p[6] + le * 0.6, p[7] - v[1] * le]
          : [p[0] + v[0] * le, p[1] + le, p[2] + v[0] * le, p[3] - le, p[4] - v[0] * le, p[5] - le * 0.6, p[6] - v[0] * le, p[7] + le * 0.6];
        if (Lh > le * 2.5) S.anh(ctx, R, slot, S.daGiac(inner), bb[0] + le, bb[1] + le, bb[2] - le * 2, bb[3] - le * 2, lt, dur, av);
        // vách còn dựng thì phủ tối theo độ dựng
        if (mo < 1) {
          ctx.save();
          ctx.globalAlpha = av * 0.35 * (1 - mo);
          ctx.beginPath();
          ve(ctx);
          ctx.fillStyle = 'rgb(70, 36, 60)';
          ctx.fill();
          ctx.restore();
        }
        S.vien(ctx, R, ve, av * 0.6, 0.5);
      });
      hacBay(ctx, R, P ? W * 0.5 : W * 0.13, P ? H * 0.1 : H * 0.5, P ? W * 0.3 : W * 0.05, P ? H * 0.015 : H * 0.2, u * 2.4, lt, a, 1);
      hacBay(ctx, R, P ? W * 0.5 : W * 0.87, P ? H * 0.9 : H * 0.5, P ? W * 0.3 : W * 0.05, P ? H * 0.015 : H * 0.2, u * 2.1, lt + 4, a, 4);
    },

    /* RÈM HẠC: các dây treo thả từ mép trên, mỗi dây xâu thẻ ảnh, giữa các thẻ là hạc con + hạt cườm; dây đung đưa nhẹ. */
    'rem-hac': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var B = P ? REM.doc : REM.ngang;
      var w = B.w * W;
      var h = B.h * H;
      var soHang = B.hang.length;
      B.cot.forEach(function (cxk, c) {
        var sx = cxk * W;
        var goc = Math.sin(lt * 0.6 + c * 1.9) * 0.008;
        var a0 = S.hien(lt, dur, c * 0.1);
        ctx.save();
        ctx.translate(sx, 0);
        ctx.rotate(goc);
        ctx.translate(-sx, 0);
        soi(ctx, R, sx, 0, sx, B.hang[soHang - 1] * H + h / 2 + u * 6, a0);
        for (var r = 0; r < soHang; r++) {
          var slot = s.slots[r * B.cot.length + c];
          if (!slot) continue;
          var cy = B.hang[r] * H;
          var a = S.hien(lt, dur, c * 0.1 + r * 0.15);
          // hạc con + hạt cườm phía trên thẻ
          var yh = r ? (B.hang[r - 1] * H + h / 2 + cy - h / 2) / 2 : Math.max(u * 3, cy - h / 2 - u * 4);
          cuom(ctx, R, sx, yh - u * 2.4, a);
          hacNho(ctx, sx, yh, u * 2.1, 0.5 * Math.sin(lt * 1.1 + c + r * 2), GIAY[(c * 2 + r) % 5], (c + r) % 2 ? 1 : -1, a);
          cuom(ctx, R, sx, yh + u * 1.6, a);
          // thẻ ảnh hơi xoay quanh dây (lệch nhẹ), không lật
          ctx.save();
          ctx.translate(sx, cy - h / 2);
          ctx.rotate(Math.sin(lt * 0.8 + c + r) * 0.01);
          theGiay(ctx, R, slot, -w / 2, 0, w, h, u * 1.1, lt, dur, a);
          ctx.restore();
        }
        // tua dưới cùng
        var yb = B.hang[soHang - 1] * H + h / 2 + u * 3;
        hacNho(ctx, sx, Math.min(H - u * 3, yb + u * 1.5), u * 1.6, 0.4, GIAY[(c + 3) % 5], c % 2 ? -1 : 1, a0);
        ctx.restore();
      });
    }
  };

  S.dinh('hac-giay', {
    effect: 'hac-giay',
    mau: [DAO, HONG, NGA],
    nen: ['#2a2148', '#6a3e6e', '#e8a890'],
    setup: function (R) {
      R.mo = K.radialSprite(128, [[0, 'rgba(40, 22, 60, .78)'], [0.55, 'rgba(40, 22, 60, .42)'], [1, 'rgba(40, 22, 60, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fffaf4',
      inkSoft: '#f2e0d4',
      accent: '#ffc8b0',
      accentDeep: '#ffd2b8',
      line: '255, 214, 190',
      metal: [[0, '#fffdf8'], [0.36, '#fff0e2'], [0.66, '#ffc6b2'], [1, '#fffaf2']],
      shine: '255, 240, 228',
      textGlow: 'rgba(246, 160, 186, .42)',
      textHalo: 'rgba(36, 22, 54, .9)',
      paper: '#fbf3e8',
      paperStroke: 'rgba(255, 214, 190, .6)',
      printRadius: 0.3,
      blank: '#3a2c54',
      blankLine: '255, 214, 190',
      blankText: '255, 244, 236',
      blankLabel: '242, 224, 214',
      shadow: 'rgba(30, 16, 40, .7)',
      shadowAlpha: 0.5,
      portraitShadowAlpha: 0.5,
      mark: 'heart',
      portrait: 'arch',
      vignette: '24, 14, 40',
      wash: '40, 26, 60'
    }
  });
})(window);
