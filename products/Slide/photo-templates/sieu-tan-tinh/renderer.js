/*
 * Mẫu slide ảnh cưới "Siêu Tân Tinh" (sieu-tan-tinh) — bản slide ảnh của màn thông tin cùng tên (user 2026-11-02: "4 mẫu slide ảnh
 * cưới chủ đề ngân hà, vũ trụ"). Nền + chuyển cảnh (ngôi sao co lại rồi nổ) là effect của màn thông tin.
 *
 * Bảy bố cục lấy VỤ NỔ SAO làm ý chính: ảnh là lõi sao, là mảnh vỡ bắn ra rồi ghép lại; tông chàm + hồng đào + vàng hồng.
 *   loi-sao     1 ảnh  ảnh tròn là lõi sao, sóng xung kích lan ra liên tục, tia sáng toả
 *   hai-nua     2 ảnh  hai nửa vòng tròn từ hai phía bay lại ghép thành một, khe sáng ở giữa
 *   sao-no      1 ảnh  ảnh trong khung ngôi sao tám cánh bung ra từ một điểm
 *   ba-manh     3 ảnh  ba mảnh vỡ sắc cạnh bắn ra từ tâm rồi dừng
 *   bon-vanh    4 ảnh  một vành tròn chia bốn, bốn phần tách nhẹ khỏi nhau
 *   nam-canh    5 ảnh  năm cánh nhọn quanh một lõi sáng
 *   sau-manh    6 ảnh  sáu mảnh tam giác ghép thành lục giác, tách ra khe sáng
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mảnh vỡ bay rồi dừng: vị trí = đích − hướng × quãng × (1 − easeOut), tính thẳng từ lt.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var HONG = '255, 170, 150';
  var VANG = '255, 214, 170';

  /** Sóng xung kích: vòng mảnh lan ra liên tục từ (cx, cy). */
  function songXung(ctx, R, cx, cy, r0, r1, lt, alpha, so) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var k = (lt * 0.28 + i / so) % 1;
      ctx.globalAlpha = alpha * 0.4 * Math.pow(1 - k, 1.6);
      ctx.strokeStyle = 'rgb(' + (i % 2 ? HONG : VANG) + ')';
      ctx.lineWidth = Math.max(1, R.u * (0.5 - k * 0.4));
      ctx.beginPath();
      ctx.arc(cx, cy, r0 + (r1 - r0) * k, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Tia sáng toả từ tâm, quay rất chậm. */
  function tia(ctx, R, cx, cy, r0, r1, lt, alpha, so) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var g = i / so * TAU + lt * 0.05;
      var dai = 0.6 + 0.4 * Math.sin(lt * 1.3 + i * 2.7);
      var x0 = cx + Math.cos(g) * r0;
      var y0 = cy + Math.sin(g) * r0;
      var x1 = cx + Math.cos(g) * (r0 + (r1 - r0) * dai);
      var y1 = cy + Math.sin(g) * (r0 + (r1 - r0) * dai);
      var gr = ctx.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(' + VANG + ', ' + (0.45 * alpha).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + HONG + ', 0)');
      ctx.strokeStyle = gr;
      ctx.lineWidth = Math.max(1, R.u * 0.3);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Quãng mảnh vỡ còn phải bay: 1 lúc vừa nổ → 0 khi đã dừng. */
  function bay(lt, tre) {
    return 1 - K.easeOut((lt - 0.3 - (tre || 0)) / 1.5);
  }

  /** Đốm vụn bắn ra theo hướng tâm, mờ dần. */
  function vun(ctx, R, cx, cy, rMax, lt, alpha, seed, so) {
    var k0 = (lt - 0.3) / 2.2;
    if (k0 <= 0 || k0 >= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var g = K.hash(seed + i * 1.9) * TAU;
      var v = 0.4 + K.hash(seed + i * 2.3) * 0.6;
      var d = rMax * v * K.easeOut(k0);
      S.hat(ctx, R, cx + Math.cos(g) * d, cy + Math.sin(g) * d, R.u * (0.3 + v * 0.5), alpha * (1 - k0), i % 6 === 0);
    }
    ctx.restore();
  }

  function sao8(cx, cy, r0, r1) {
    return function (g) {
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * TAU - Math.PI / 2;
        var r = i % 2 ? r0 : r1;
        if (i) g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.closePath();
    };
  }

  /** Cánh nhọn từ tâm ra: gốc rộng `goc`, dài từ r0 tới r1 theo hướng a. */
  function canh(cx, cy, a, r0, r1, rong) {
    return function (g) {
      var ca = Math.cos(a);
      var sa = Math.sin(a);
      var px = -sa;
      var py = ca;
      var xm = cx + ca * (r0 + (r1 - r0) * 0.55);
      var ym = cy + sa * (r0 + (r1 - r0) * 0.55);
      g.moveTo(cx + ca * r0, cy + sa * r0);
      g.quadraticCurveTo(xm + px * rong * 1.15, ym + py * rong * 1.15, cx + ca * r1, cy + sa * r1);
      g.quadraticCurveTo(xm - px * rong * 1.15, ym - py * rong * 1.15, cx + ca * r0, cy + sa * r0);
      g.closePath();
    };
  }

  var LAYOUTS = {
    /* LÕI SAO: ảnh tròn là lõi sao vừa nổ, sóng xung kích lan ra liên tục, tia sáng toả. */
    'loi-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.38 : 0.34);
      var cx = W / 2;
      var cy = H * (P ? 0.44 : 0.47);
      var no = K.easeOut((lt - 0.3) / 1.2);
      tia(ctx, R, cx, cy, r * 1.05, r * 1.9, lt, a, 28);
      songXung(ctx, R, cx, cy, r * 1.04, Math.max(W, H) * 0.75, lt, a, 4);
      vun(ctx, R, cx, cy, Math.max(W, H) * 0.6, lt, a, 3, 50);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r * Math.max(0.05, no)), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 1.2);
      S.ten(ctx, R, W / 2, H * (P ? 0.86 : 0.93), lt, dur, 1.4);
    },

    /* HAI NỬA: hai nửa vòng bay từ hai phía lại, ghép thành một vòng, khe sáng đứng ở giữa. */
    'hai-nua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = Math.min(W, H) * (P ? 0.42 : 0.4);
      var cx = W / 2;
      var cy = H / 2;
      var b = bay(lt);
      var khe = u * 0.8;
      s.slots.forEach(function (slot, i) {
        var ben = i ? 1 : -1;
        var a = S.hien(lt, dur, i * 0.1);
        var dx = ben * (khe + b * W * 0.5);
        var x = cx + dx;
        var hinh = P
          ? function (g) { g.arc(cx, cy + dx, r, ben > 0 ? 0 : Math.PI, ben > 0 ? Math.PI : TAU); g.closePath(); }
          : function (g) { g.arc(x, cy, r, ben > 0 ? -Math.PI / 2 : Math.PI / 2, ben > 0 ? Math.PI / 2 : Math.PI * 1.5); g.closePath(); };
        var bx = P ? cx - r : (ben > 0 ? x : x - r);
        var by = P ? (ben > 0 ? cy + dx : cy + dx - r) : cy - r;
        S.khung(ctx, R, slot, hinh, bx, by, P ? r * 2 : r, P ? r : r * 2, lt, dur, a, 1);
      });
      // khe sáng
      var ak = S.hien(lt, dur) * (1 - b);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ak;
      var gr = P ? ctx.createLinearGradient(cx - r, 0, cx + r, 0) : ctx.createLinearGradient(0, cy - r, 0, cy + r);
      gr.addColorStop(0, 'rgba(' + VANG + ', 0)');
      gr.addColorStop(0.5, 'rgba(255, 246, 236, .9)');
      gr.addColorStop(1, 'rgba(' + VANG + ', 0)');
      ctx.fillStyle = gr;
      if (P) ctx.fillRect(cx - r * 1.2, cy - u * 0.25, r * 2.4, u * 0.5);
      else ctx.fillRect(cx - u * 0.25, cy - r * 1.2, u * 0.5, r * 2.4);
      ctx.restore();
      S.saoVien(ctx, R, cx, cy, r * 1.12, r * 1.12, lt, 13, ak, 7);
    },

    /* SAO NỔ: khung ngôi sao tám cánh bung ra từ một điểm, cánh hơi nhọn dần. */
    'sao-no': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.46 : 0.45);
      var cx = W / 2;
      var cy = H / 2;
      var no = K.easeOut((lt - 0.3) / 1.4);
      var nhon = 0.74 + 0.04 * Math.sin(lt * 0.9);
      songXung(ctx, R, cx, cy, r, Math.max(W, H) * 0.8, lt, a, 3);
      vun(ctx, R, cx, cy, Math.max(W, H) * 0.6, lt, a, 9, 40);
      S.khung(ctx, R, s.slots[0], sao8(cx, cy, r * nhon * no, r * no), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 1);
    },

    /* BA MẢNH: ba mảnh vỡ sắc cạnh bắn ra từ tâm, dừng thành ba ảnh. */
    'ba-manh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      var M = P
        ? [[[0.08, 0.04], [0.92, 0.04], [0.86, 0.36], [0.12, 0.31]], [[0.1, 0.36], [0.84, 0.41], [0.9, 0.66], [0.06, 0.6]], [[0.08, 0.65], [0.9, 0.7], [0.94, 0.96], [0.04, 0.96]]]
        : [[[0.03, 0.08], [0.42, 0.06], [0.36, 0.94], [0.05, 0.9]], [[0.44, 0.04], [0.68, 0.1], [0.62, 0.95], [0.38, 0.92]], [[0.71, 0.08], [0.97, 0.12], [0.96, 0.94], [0.65, 0.9]]];
      vun(ctx, R, cx, cy, Math.max(W, H) * 0.6, lt, S.hien(lt, dur), 5, 40);
      s.slots.forEach(function (slot, i) {
        var m = M[i];
        var a = S.hien(lt, dur, i * 0.12);
        var b = bay(lt, i * 0.12);
        var mx = 0;
        var my = 0;
        m.forEach(function (p) { mx += p[0] / 4; my += p[1] / 4; });
        var dx = (cx - mx * W) * b;
        var dy = (cy - my * H) * b;
        var p = [];
        var x0 = 1e9;
        var y0 = 1e9;
        var x1 = -1e9;
        var y1 = -1e9;
        m.forEach(function (q) {
          var X = q[0] * W + dx;
          var Y = q[1] * H + dy;
          p.push(X, Y);
          x0 = Math.min(x0, X);
          y0 = Math.min(y0, Y);
          x1 = Math.max(x1, X);
          y1 = Math.max(y1, Y);
        });
        ctx.save();
        ctx.translate(mx * W + dx, my * H + dy);
        ctx.rotate(b * (i - 1) * 0.6);
        ctx.translate(-(mx * W + dx), -(my * H + dy));
        S.khung(ctx, R, slot, S.daGiac(p), x0, y0, x1 - x0, y1 - y0, lt, dur, a, 0.9);
        ctx.restore();
      });
      void u;
    },

    /* BỐN VÀNH: một vành tròn chia bốn phần, bốn phần tách nhẹ khỏi tâm; lõi sáng ở giữa. */
    'bon-vanh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r1 = Math.min(W, H) * (P ? 0.47 : 0.46);
      var r0 = r1 * 0.3;
      var cx = W / 2;
      var cy = H / 2;
      var b = bay(lt);
      var tach = u * 0.9 + b * r1 * 0.8;
      s.slots.forEach(function (slot, i) {
        var a0 = -Math.PI / 2 + i * Math.PI / 2 + 0.02;
        var a1 = a0 + Math.PI / 2 - 0.04;
        var am = (a0 + a1) / 2;
        var x = cx + Math.cos(am) * tach;
        var y = cy + Math.sin(am) * tach;
        S.khung(ctx, R, slot, S.quat(x, y, r0, r1, a0, a1), x + Math.min(0, Math.cos(am) > 0 ? 0 : -r1), y + (Math.sin(am) > 0 ? 0 : -r1), r1, r1, lt, dur, S.hien(lt, dur, i * 0.1), 0.9);
      });
      var al = S.hien(lt, dur);
      S.quang(ctx, R, cx, cy, r0 * 3, al);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, cx, cy, r0 * 0.45, al * (0.85 + 0.15 * Math.sin(lt * 2)), true);
      ctx.restore();
    },

    /* NĂM CÁNH: năm cánh nhọn toả quanh lõi sáng như ngôi sao vừa bung. */
    'nam-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H * 0.52;
      var R1 = Math.min(W, H) * (P ? 0.5 : 0.52);
      var n = s.slots.length;
      var quay = Math.sin(lt * 0.25) * 0.04;
      s.slots.forEach(function (slot, i) {
        var a = -Math.PI / 2 + i / n * TAU + quay;
        var b = bay(lt, i * 0.1);
        var r1 = R1 * (1 - b * 0.7);
        var r0 = R1 * 0.12;
        var rong = R1 * 0.36;
        var hcx = cx + Math.cos(a) * (r0 + r1) / 2;
        var hcy = cy + Math.sin(a) * (r0 + r1) / 2;
        var d = Math.max(r1 - r0, rong * 2.2);
        S.khung(ctx, R, slot, canh(cx, cy, a, r0, r1, rong), hcx - d / 2, hcy - d / 2, d, d, lt, dur, S.hien(lt, dur, i * 0.12), 0.8);
      });
      var al = S.hien(lt, dur);
      S.quang(ctx, R, cx, cy, R1 * 0.5, al);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, cx, cy, R1 * 0.06, al, true);
      ctx.restore();
    },

    /* SÁU MẢNH: lục giác lớn chia sáu tam giác quanh tâm, các mảnh tách ra để lộ khe sáng hình hoa. */
    'sau-manh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      var Rr = Math.min(W, H) * (P ? 0.48 : 0.45);
      var sx = P ? 1 : 1.42;                                       // khổ ngang kéo giãn bề ngang cho đỡ trống
      var b = bay(lt);
      s.slots.forEach(function (slot, i) {
        var a0 = -Math.PI / 2 + i * TAU / 6;
        var a1 = a0 + TAU / 6;
        var am = (a0 + a1) / 2;
        var t = u * 0.7 + b * Rr * 0.6;
        var ox = cx + Math.cos(am) * t * sx;
        var oy = cy + Math.sin(am) * t;
        var p = [ox, oy, ox + Math.cos(a0) * Rr * sx, oy + Math.sin(a0) * Rr, ox + Math.cos(a1) * Rr * sx, oy + Math.sin(a1) * Rr];
        var x0 = Math.min(p[0], p[2], p[4]);
        var y0 = Math.min(p[1], p[3], p[5]);
        S.khung(ctx, R, slot, S.daGiac(p), x0, y0, Math.max(p[0], p[2], p[4]) - x0, Math.max(p[1], p[3], p[5]) - y0, lt, dur, S.hien(lt, dur, i * 0.08), 0.8);
      });
      var al = S.hien(lt, dur);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, cx, cy, u * 2.4, al, true);
      ctx.restore();
    }
  };

  S.dinh('sieu-tan-tinh', {
    effect: 'sieu-tan-tinh',
    mau: [HONG, '200, 140, 230', '255, 240, 230'],
    nen: ['#150f3a', '#24123e', '#3a1438'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff5ef',
      inkSoft: '#f3d9d0',
      accent: '#ffb4a0',
      accentDeep: '#ffd6c8',
      line: '255, 196, 176',
      metal: [[0, '#fff8f0'], [0.32, '#ffd8c4'], [0.62, '#f2a090'], [1, '#fff0e6']],
      shine: '255, 236, 224',
      textGlow: 'rgba(255, 150, 140, .42)',
      textHalo: 'rgba(16, 6, 30, .92)',
      paper: '#24123e',
      paperStroke: 'rgba(255, 200, 180, .5)',
      printRadius: 0.7,
      blank: '#2a1646',
      blankLine: '255, 196, 176',
      blankText: '255, 240, 232',
      blankLabel: '240, 220, 214',
      shadow: 'rgba(8, 2, 16, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '10, 4, 20',
      wash: '24, 10, 40'
    }
  });
})(window);
