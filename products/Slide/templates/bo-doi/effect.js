/*
 * Mẫu cưới "Màu quân phục" (bo-doi) — user đặt hàng 2026-10-07 ("phong cách Bộ Đội").
 *
 * Nét riêng: nền VẢI BẠT quân phục dệt thớ nổi, loang màu nguỵ trang xanh rêu – ô liu – nâu đất;
 * giữa khung là NGÔI SAO VÀNG NĂM CÁNH chìm sau chữ như huy hiệu dập nổi trên vải; trên và dưới
 * là hai đường CHỈ KHÂU chạy ngang; khắp mặt vải có bóng lá rung rinh như nắng lọt qua tán cây,
 * và một vệt nắng quét rất chậm.
 *
 * ⚠️ PHẢI TRANG TRỌNG. Đám cưới chú rể bộ đội là chuyện rất thật và rất được trân trọng ở Việt Nam
 *    — không đưa vào thứ gì bông đùa (mũ lệch, súng, hình vẽ hoạt hình). Cái "chất lính" nằm ở
 *    CHẤT LIỆU (vải bạt, chỉ khâu, màu nguỵ trang) và ở NGÔI SAO, không nằm ở đạo cụ.
 * ⚠️ Ngôi sao để RẤT CHÌM: chữ nằm đè lên đó. Đậm lên là chữ không đọc nổi.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ kem sáng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var LOE = 2.8;           // ngôi sao loé lên khi chuyển cảnh: 2,8 giây

  var CAMO = [
    [46, 58, 36],          // ô liu sẫm
    [62, 76, 44],          // xanh rêu
    [84, 92, 58],          // ô liu nhạt
    [70, 60, 40],          // nâu đất
    [34, 42, 28]           // bóng tối
  ];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  /**
   * Mặt vải bạt: mảng nguỵ trang loang + THỚ DỆT (sợi ngang sợi dọc).
   * ⚠️ Dựng đúng bằng khung hình rồi mới phóng — lát lặp là lộ đường ghép.
   */
  function buildCanvas(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;

    g.fillStyle = 'rgb(' + CAMO[0].join(',') + ')';
    g.fillRect(0, 0, w, h);

    // mảng nguỵ trang: đốm lớn mép mềm, chồng lên nhau
    for (i = 0; i < 46; i++) {
      var m = CAMO[1 + Math.floor(rand() * 4)];
      var bx = rand() * w;
      var by = rand() * h;
      var br = Math.min(w, h) * (0.08 + rand() * 0.26);
      var gg = g.createRadialGradient(bx, by, 0, bx, by, br);
      gg.addColorStop(0, 'rgba(' + m.join(',') + ', ' + (0.4 + rand() * 0.4) + ')');
      gg.addColorStop(0.6, 'rgba(' + m.join(',') + ', ' + (0.18 + rand() * 0.2) + ')');
      gg.addColorStop(1, 'rgba(' + m.join(',') + ', 0)');
      g.fillStyle = gg;
      g.save();
      g.translate(bx, by);
      g.scale(1 + rand() * 1.2, 0.5 + rand() * 0.8);
      g.beginPath();
      g.arc(0, 0, br, 0, TAU);
      g.fill();
      g.restore();
    }

    /* Thớ dệt: sợi ngang + sợi dọc rất mảnh, sáng tối so le.
       ⚠️ Vẽ ở ĐỘ PHÂN GIẢI THẬT (không phóng) thì thớ mới ra sợi chứ không ra sọc to. */
    var buoc = Math.max(2, Math.round(Math.min(w, h) / 420));
    g.globalAlpha = 1;
    for (i = 0; i < h; i += buoc * 2) {
      g.fillStyle = 'rgba(255, 255, 255, .022)';
      g.fillRect(0, i, w, buoc);
      g.fillStyle = 'rgba(0, 0, 0, .05)';
      g.fillRect(0, i + buoc, w, buoc);
    }
    for (i = 0; i < w; i += buoc * 2) {
      g.fillStyle = 'rgba(255, 255, 255, .018)';
      g.fillRect(i, 0, buoc, h);
      g.fillStyle = 'rgba(0, 0, 0, .04)';
      g.fillRect(i + buoc, 0, buoc, h);
    }

    // xơ vải: hạt li ti cho mặt vải đỡ nhẵn
    for (i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(' + (rand() > 0.5 ? '255, 255, 240' : '0, 0, 0') + ', ' + (0.02 + rand() * 0.06) + ')';
      g.fillRect(rand() * w, rand() * h, buoc, buoc);
    }
    return c;
  }

  /** Ngôi sao năm cánh, mỗi cánh chẻ đôi sáng–tối như huy hiệu dập nổi. */
  function buildStar(px) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var r = px * 0.48;
    var ri = r * 0.382;                 // bán kính trong của sao năm cánh
    var cx = px / 2;
    var cy = px / 2;
    var i;
    var dinh = [];
    var lom = [];
    for (i = 0; i < 5; i++) {
      var a1 = -Math.PI / 2 + i * TAU / 5;
      var a2 = a1 + TAU / 10;
      dinh.push([cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]);
      lom.push([cx + Math.cos(a2) * ri, cy + Math.sin(a2) * ri]);
    }
    // mỗi cánh = hai tam giác (nửa sáng, nửa tối) -> khối nổi
    for (i = 0; i < 5; i++) {
      var d = dinh[i];
      var l1 = lom[(i + 4) % 5];
      var l2 = lom[i];
      g.fillStyle = '#f2cf63';
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(l1[0], l1[1]);
      g.lineTo(d[0], d[1]);
      g.closePath();
      g.fill();
      g.fillStyle = '#b48a26';
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(d[0], d[1]);
      g.lineTo(l2[0], l2[1]);
      g.closePath();
      g.fill();
    }
    return c;
  }

  /** Bóng lá: tán lá in bóng, dùng để rọi vệt nắng lốm đốm lên mặt vải. */
  function buildLeaves(px, rand) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    g.fillStyle = '#000';
    for (var i = 0; i < 150; i++) {
      var x = rand() * px;
      var y = rand() * px;
      var r = px * (0.02 + rand() * 0.07);
      g.save();
      g.translate(x, y);
      g.rotate(rand() * TAU);
      g.beginPath();
      g.ellipse(0, 0, r, r * (0.3 + rand() * 0.35), 0, 0, TAU);
      g.fill();
      g.restore();
    }
    return c;
  }

  E.define('bo-doi', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.vai = buildCanvas(Math.round(w), Math.round(h), rand);
      s.sao = buildStar(Math.round(Math.min(w, h) * (s.portrait ? 0.78 : 0.68)));
      s.la = buildLeaves(Math.round(Math.max(w, h) * 0.8), rand);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      var loe = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / LOE;
        if (q >= 0 && q < 1) loe = Math.max(loe, Math.sin(q * Math.PI));
      }

      // ── mặt vải ──
      ctx.drawImage(s.vai, 0, 0, w, h);

      /* ── ngôi sao chìm sau chữ ──
         ⚠️ Rất nhạt. Họ slide ảnh (quiet) để ảnh ở giữa nên còn phải nhạt hơn nữa. */
      var sp = s.sao.width;
      var moSao = (s.quiet ? 0.06 : 0.13) * (1 + loe * 0.9);
      ctx.save();
      ctx.globalAlpha = moSao;
      ctx.drawImage(s.sao, w / 2 - sp / 2, h / 2 - sp / 2 - h * 0.02, sp, sp);
      ctx.restore();

      // ── bóng lá rung rinh: hai lớp trôi ngược nhau nên bóng cứ đổi hình ──
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      var lp = s.la.width;
      for (i = 0; i < 2; i++) {
        var huong = i ? -1 : 1;
        var ox = Math.sin(t * 0.06 * huong + i * 2.1) * u * 3.4;
        var oy = Math.cos(t * 0.045 * huong + i) * u * 2.2;
        ctx.globalAlpha = 0.11 - i * 0.03;
        ctx.drawImage(s.la, w / 2 - lp / 2 + ox, h / 2 - lp / 2 + oy, lp, lp);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── vệt nắng quét chậm ──
      var qp = wrap(t * 0.035);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(w * (qp * 1.7 - 0.35), h / 2);
      ctx.rotate(-0.42);
      var nang = ctx.createLinearGradient(-w * 0.2, 0, w * 0.2, 0);
      nang.addColorStop(0, 'rgba(250, 236, 180, 0)');
      nang.addColorStop(0.5, 'rgba(250, 238, 188, ' + (0.05 + loe * 0.04) + ')');
      nang.addColorStop(1, 'rgba(250, 236, 180, 0)');
      ctx.fillStyle = nang;
      ctx.fillRect(-w * 0.2, -h, w * 0.4, h * 2);
      ctx.restore();

      /* ── hai đường chỉ khâu ngang ──
         Mũi chỉ nhỏ, hơi lệch nhau như khâu tay. */
      function chiKhau(y) {
        var mui = Math.max(3, u * 0.9);
        var ho = mui * 0.75;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, u * 0.16);
        for (var x = -mui; x < w + mui; x += mui + ho) {
          var dy = Math.sin(x * 0.04) * u * 0.08;
          ctx.strokeStyle = 'rgba(14, 20, 12, .5)';
          ctx.beginPath();
          ctx.moveTo(x, y + dy + u * 0.12);
          ctx.lineTo(x + mui, y + dy + u * 0.12);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(214, 200, 150, .4)';
          ctx.beginPath();
          ctx.moveTo(x, y + dy);
          ctx.lineTo(x + mui, y + dy);
          ctx.stroke();
        }
        ctx.restore();
      }
      chiKhau(h * (s.portrait ? 0.075 : 0.085));
      chiKhau(h * (s.portrait ? 0.925 : 0.915));

      // ── tối bốn mép ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.2,
        w / 2, h * 0.48, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(8, 14, 7, .74)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
