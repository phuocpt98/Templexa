/*
 * Mẫu slide ảnh cưới "Thiên Hà Ngọc Bích" (thien-ha-ngoc) — bản slide ảnh của màn thông tin cùng tên (user 2026-11-02: "4 mẫu
 * slide ảnh cưới chủ đề ngân hà, vũ trụ"). Nền + chuyển cảnh (thiên hà xoay nhanh) là effect của màn thông tin.
 *
 * Bảy bố cục lấy THIÊN HÀ XOẮN ỐC làm ý chính: ảnh tròn nằm trên tay xoắn sao, cỡ lớn dần từ lõi ra; tông lục thẫm + ngọc + vàng.
 *   loi-ha      1 ảnh  ảnh là lõi thiên hà, hai tay sao cuộn quanh
 *   sao-doi     2 ảnh  hai ảnh như sao đôi, đung đưa quanh tâm chung, nối bằng dải sáng
 *   dia-nghieng 1 ảnh  ảnh tròn, vành sao nghiêng bay vòng ra SAU rồi ra TRƯỚC ảnh
 *   tay-ba / tay-bon / tay-nam / tay-sau   3–6 ảnh tròn dọc hai tay xoắn, lõi vàng ở giữa (chỗ đặt theo bảng CHO)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Tay xoắn KHÔNG quay vi sai (bài học màn thông tin: cuộn chặt thành thanh chữ S) — cả khối quay đều, rất chậm.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var NGOC = '120, 230, 196';
  var VANG = '240, 208, 140';

  /**
   * Tay sao xoắn logarit quanh (cx, cy): `so` hạt mỗi tay, `tay` tay, góc quay `goc`, bề dẹt `dep`.
   * Vẽ sẵn MỘT lần thành ảnh tròn rồi mỗi khung chỉ xoay + ép dẹt ảnh đó (như thiên hà ở màn thông tin): vẽ lại hàng trăm hạt mỗi
   * khung làm cứ nửa giây lại có một khung chậm 50–60 ms. Xoay trong mặt phẳng rồi mới ép dẹt = đúng phép chiếu đĩa nghiêng.
   */
  function tayXoan(ctx, R, cx, cy, rMax, goc, tay, so, alpha, dep, seed) {
    var khoa = [Math.round(rMax), tay, so, seed].join('|');
    var bo = R.tayCache || (R.tayCache = {});
    var c = bo[khoa];
    if (!c) {
      if (Object.keys(bo).length > 12) bo = R.tayCache = {};
      var D = Math.ceil(rMax * 2.1);
      c = bo[khoa] = K.makeCanvas(D, D);
      var g = c.getContext('2d');
      g.globalCompositeOperation = 'lighter';
      for (var a = 0; a < tay; a++) {
        for (var i = 0; i < so; i++) {
          var k = i / so;
          var h1 = K.hash(seed + a * 97 + i * 1.3);
          var r = rMax * (0.08 + 0.92 * k);
          var th = a * TAU / tay + Math.log(r / (rMax * 0.08)) * 2.1 + (h1 - 0.5) * 0.35;
          var nh = 0.5 + 0.5 * Math.sin(i * 1.7 + a);
          S.hat(g, R, D / 2 + Math.cos(th) * r, D / 2 + Math.sin(th) * r, R.u * (0.25 + 0.6 * h1) * (1.2 - k * 0.5), (0.35 + 0.6 * nh) * (1 - k * 0.6), i % 11 === 0);
        }
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(1, dep);
    ctx.rotate(goc);
    ctx.drawImage(c, -c.width / 2, -c.height / 2);
    ctx.restore();
  }

  function loiVang(ctx, R, cx, cy, d, alpha) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.drawImage(R.loi, cx - d, cy - d, d * 2, d * 2);
    ctx.restore();
  }

  /* Chỗ đặt ảnh theo số ảnh: [x theo bề ngang, y theo bề cao, bán kính theo cạnh ngắn] ở khổ ngang, xếp dọc theo hai tay xoắn từ lõi
     ra. Đã kiểm không chồng nhau. Khổ dọc dùng bảng chuyển vị (đổi x ↔ y). */
  var CHO = {
    3: [[0.5, 0.47, 0.25], [0.19, 0.62, 0.19], [0.81, 0.36, 0.19]],
    4: [[0.38, 0.42, 0.2], [0.64, 0.6, 0.2], [0.14, 0.7, 0.16], [0.87, 0.3, 0.16]],
    5: [[0.5, 0.5, 0.2], [0.25, 0.3, 0.16], [0.75, 0.7, 0.16], [0.1, 0.68, 0.13], [0.9, 0.32, 0.13]],
    6: [[0.38, 0.38, 0.17], [0.62, 0.62, 0.17], [0.16, 0.6, 0.15], [0.84, 0.4, 0.15], [0.1, 0.24, 0.11], [0.9, 0.76, 0.11]]
  };

  /** n ảnh tròn trên tay xoắn, lớn ở gần lõi, nhỏ dần ra rìa; tay sao + lõi vàng quay chậm phía sau. */
  function tayAnh(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var P = R.portrait;
    var n = s.slots.length;
    var cx = W / 2;
    var cy = H / 2;
    var ngan = Math.min(W, H);
    var goc = lt * 0.035 - 0.6;
    var a0 = S.hien(lt, dur);
    tayXoan(ctx, R, cx, cy, Math.max(W, H) * 0.55, goc, 2, 70, a0 * 0.8, P ? 1.4 : 0.62, 5);
    loiVang(ctx, R, cx, cy, ngan * 0.15, a0);
    var bang = CHO[Math.max(3, Math.min(6, n))];
    s.slots.forEach(function (slot, i) {
      var c = bang[i] || bang[0];
      var x = (P ? c[1] : c[0]) * W + Math.sin(lt * 0.4 + i * 1.7) * R.u * 0.4;
      var y = (P ? c[0] : c[1]) * H + Math.cos(lt * 0.35 + i) * R.u * 0.4;
      var r = c[2] * ngan;
      var a = S.hien(lt, dur, i * 0.14);
      S.khung(ctx, R, slot, S.tron(x, y, r), x - r, y - r, r * 2, r * 2, lt, dur, a, 0.8);
      S.saoVien(ctx, R, x, y, r * 1.08, r * 1.08, lt, slot.index * 5, a, 3);
    });
  }

  var LAYOUTS = {
    /* LÕI HÀ: ảnh là lõi thiên hà, hai tay sao cuộn quanh, quay rất chậm. */
    'loi-ha': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = Math.min(W, H) * (P ? 0.34 : 0.32);
      var cx = W / 2;
      var cy = H * (P ? 0.45 : 0.47);
      tayXoan(ctx, R, cx, cy, Math.max(W, H) * 0.62, lt * 0.04, 2, 110, a, P ? 1.35 : 0.58, 11);
      loiVang(ctx, R, cx, cy, r * 1.9, a * 0.8);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 1.2);
      S.ten(ctx, R, W / 2, H * (P ? 0.87 : 0.93), lt, dur, 1.4);
    },

    /* SAO ĐÔI: hai ảnh tròn như hai ngôi sao đôi, đung đưa quanh tâm chung, nối bằng dải sáng. */
    'sao-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = Math.min(W, H) * (P ? 0.3 : 0.31);
      var cx = W / 2;
      var cy = H / 2;
      var g = Math.sin(lt * 0.3) * 0.12 + (P ? Math.PI / 2 : 0);
      var d = P ? H * 0.23 : W * 0.21;
      var tam = [-1, 1].map(function (b) { return [cx + Math.cos(g) * d * b, cy + Math.sin(g) * d * b]; });
      var a = S.hien(lt, dur);
      // dải sáng nối hai sao
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i <= 24; i++) {
        var k = i / 24;
        var x = tam[0][0] + (tam[1][0] - tam[0][0]) * k;
        var y = tam[0][1] + (tam[1][1] - tam[0][1]) * k + Math.sin(k * Math.PI * 2 + lt) * u * 1.2;
        S.hat(ctx, R, x, y, u * (0.4 + 0.4 * Math.sin(lt * 3 + i)), a * 0.7, i % 6 === 0);
      }
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var c = tam[i];
        S.khung(ctx, R, slot, S.tron(c[0], c[1], r), c[0] - r, c[1] - r, r * 2, r * 2, lt, dur, S.hien(lt, dur, i * 0.2), 1);
        tayXoan(ctx, R, c[0], c[1], r * 1.6, lt * 0.06 + i * 2, 2, 22, a * 0.7, 1, 30 + i);
      });
    },

    /* ĐĨA NGHIÊNG: ảnh tròn giữa khung, một vành sao nghiêng bay vòng ra SAU rồi ra TRƯỚC ảnh như đĩa thiên hà. */
    'dia-nghieng': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = Math.min(W, H) * (P ? 0.33 : 0.31);
      var cx = W / 2;
      var cy = H / 2;
      var a = S.hien(lt, dur);
      var Rx = r * (P ? 1.4 : 1.9);
      var Ry = r * 0.36;
      var ng = -0.24;
      function vanh(truoc) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < 160; i++) {
          var g = i / 160 * TAU + lt * 0.18;
          var z = Math.sin(g);
          if ((z >= 0) !== truoc) continue;
          var lech = (K.hash(i * 3.1) - 0.5) * 0.16;
          var x = Math.cos(g) * Rx * (1 + lech);
          var y = Math.sin(g) * Ry * (1 + lech);
          var nh = 0.5 + 0.5 * Math.sin(lt * 2 + i * 1.3);
          S.hat(ctx, R, cx + x * Math.cos(ng) - y * Math.sin(ng), cy + x * Math.sin(ng) + y * Math.cos(ng),
            u * (0.3 + 0.5 * nh) * (0.75 + 0.35 * z), a * (0.4 + 0.5 * nh) * (truoc ? 1 : 0.6), i % 13 === 0);
        }
        ctx.restore();
      }
      vanh(false);
      S.khung(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a, 1.1);
      vanh(true);
    },

    'tay-ba': tayAnh,
    'tay-bon': tayAnh,
    'tay-nam': tayAnh,
    'tay-sau': tayAnh
  };

  S.dinh('thien-ha-ngoc', {
    effect: 'thien-ha-ngoc',
    mau: [NGOC, VANG, '236, 255, 244'],
    nen: ['#04140f', '#062018', '#0a1a14'],
    setup: function (R) {
      R.loi = K.radialSprite(128, [[0, 'rgba(255, 244, 210, .85)'], [0.18, 'rgba(240, 208, 140, .45)'], [0.5, 'rgba(120, 220, 180, .12)'], [1, 'rgba(80, 200, 160, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#fbf6e6',
      inkSoft: '#d8eadf',
      accent: '#ecc888',
      accentDeep: '#ffe2a8',
      line: '236, 204, 136',
      metal: [[0, '#fffbe8'], [0.32, '#f2dca0'], [0.62, '#9ee6c8'], [1, '#fff6dc']],
      shine: '246, 240, 210',
      textGlow: 'rgba(120, 220, 180, .42)',
      textHalo: 'rgba(2, 14, 10, .92)',
      paper: '#0a2a20',
      paperStroke: 'rgba(236, 204, 136, .5)',
      printRadius: 0.7,
      blank: '#0e2e24',
      blankLine: '200, 236, 210',
      blankText: '246, 250, 236',
      blankLabel: '220, 236, 226',
      shadow: 'rgba(0, 8, 6, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '2, 10, 8',
      wash: '6, 22, 18'
    }
  });
})(window);
