/*
 * Mẫu sinh nhật "Tiệm bánh ngọt" (sn-tiem-banh) — dựng 2026-10-07.
 *
 * Nét riêng: nền GIẤY GÓI BÁNH kem sữa có chấm bi mờ và bụi bột mì; mép trên là DẢI KEM BẮT BÔNG
 * hồng sữa, viền dưới lượn sóng và nhỏ xuống mấy giọt kem; khắp khung là MƯA CỐM NGŨ SẮC (sprinkles)
 * vừa rơi vừa xoay; đáy khung là hàng BÁNH CUPCAKE cắm nến, ngọn nến lung linh.
 * Chuyển cảnh: cốm rơi dày lên một đợt, dải kem rung nhẹ và nến bừng sáng.
 *
 * ⚠️ NỀN SÁNG. Chữ là hồng mận đậm, nệm quanh chữ phải SÁNG. Chép bảng màu từ mẫu nền tối sang là
 *    chữ trắng trên giấy trắng, mất sạch.
 * ⚠️ Chữ nằm giữa khung: kem bám mép TRÊN, bánh bám mép DƯỚI, cốm rơi thưa hẳn ở dải giữa.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var MUA = 3.6;           // một đợt cốm rơi dày: 3,6 giây

  var COM = ['#f06292', '#f7d36b', '#8fd6c0', '#8ab6f0', '#f2a65a', '#c79bf0', '#ffffff'];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  /** Giấy gói bánh: kem sữa, chấm bi mờ so le, bụi bột mì. */
  function buildPaper(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;

    var nen = g.createLinearGradient(0, 0, w * 0.3, h);
    nen.addColorStop(0, '#fffaf4');
    nen.addColorStop(0.45, '#fdf1e6');
    nen.addColorStop(1, '#f9e4e0');
    g.fillStyle = nen;
    g.fillRect(0, 0, w, h);

    // chấm bi so le, rất mờ
    var buoc = Math.max(18, Math.round(Math.min(w, h) / 16));
    g.fillStyle = 'rgba(232, 160, 182, .13)';
    for (var y = 0; y < h + buoc; y += buoc) {
      for (var x = 0; x < w + buoc; x += buoc) {
        var xx = x + (Math.round(y / buoc) % 2 ? buoc / 2 : 0);
        g.beginPath();
        g.arc(xx, y, buoc * 0.085, 0, TAU);
        g.fill();
      }
    }

    // bụi bột mì
    for (i = 0; i < 1500; i++) {
      g.fillStyle = 'rgba(255, 255, 255, ' + (0.1 + rand() * 0.35) + ')';
      var r = Math.min(w, h) * (0.0008 + rand() * 0.0022);
      g.beginPath();
      g.arc(rand() * w, rand() * h, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Một cái cupcake: đế giấy xếp nếp + ụ kem xoắn + nến. Trả sprite (nến vẽ riêng mỗi khung). */
  function buildCupcake(px, rand, mauKem) {
    var c = E.makeCanvas(px, px * 1.15);
    var g = c.getContext('2d');
    var w = px;
    var h = px * 1.15;
    var i;

    // đế giấy: hình thang có nếp gấp dọc
    var deY = h * 0.52;
    g.fillStyle = '#e8a0a6';
    g.beginPath();
    g.moveTo(w * 0.16, deY);
    g.lineTo(w * 0.84, deY);
    g.lineTo(w * 0.73, h * 0.98);
    g.lineTo(w * 0.27, h * 0.98);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(190, 110, 120, .5)';
    g.lineWidth = Math.max(1, px * 0.012);
    for (i = 1; i < 7; i++) {
      var k = i / 7;
      g.beginPath();
      g.moveTo(w * (0.16 + k * 0.68), deY);
      g.lineTo(w * (0.27 + k * 0.46), h * 0.98);
      g.stroke();
    }

    // ụ kem: ba vòng xoắn chồng lên nhau, nhỏ dần
    var vong = [[0.5, 0.5, 0.33], [0.5, 0.36, 0.26], [0.5, 0.24, 0.18]];
    for (i = 0; i < vong.length; i++) {
      var v = vong[i];
      var gg = g.createRadialGradient(w * (v[0] - 0.08), h * (v[1] - 0.05), 0,
        w * v[0], h * v[1], w * v[2]);
      gg.addColorStop(0, '#ffffff');
      gg.addColorStop(0.55, mauKem);
      gg.addColorStop(1, mauKem);
      g.fillStyle = gg;
      g.beginPath();
      g.ellipse(w * v[0], h * v[1], w * v[2], w * v[2] * 0.72, 0, 0, TAU);
      g.fill();
    }
    // hạt cốm rắc trên kem
    for (i = 0; i < 9; i++) {
      g.save();
      g.translate(w * (0.3 + rand() * 0.4), h * (0.2 + rand() * 0.3));
      g.rotate(rand() * TAU);
      g.fillStyle = COM[Math.floor(rand() * COM.length)];
      g.fillRect(-px * 0.022, -px * 0.008, px * 0.044, px * 0.016);
      g.restore();
    }
    // thân nến (ngọn lửa vẽ mỗi khung cho nó lung linh)
    g.fillStyle = '#fff3d6';
    g.fillRect(w * 0.47, h * 0.02, w * 0.06, h * 0.2);
    g.fillStyle = 'rgba(232, 160, 182, .75)';
    for (i = 0; i < 3; i++) g.fillRect(w * 0.47, h * (0.05 + i * 0.05), w * 0.06, h * 0.022);
    return { canvas: c, w: w, h: h, nenX: w * 0.5, nenY: h * 0.02 };
  }

  E.define('sn-tiem-banh', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.giay = buildPaper(Math.round(w), Math.round(h), rand);

      // hàng cupcake dưới đáy
      var kem = ['#f9c5d6', '#fbd9a8', '#c9ecd9', '#f6c7ef'];
      var soBanh = s.portrait ? 3 : 5;
      var px = Math.round(w / (soBanh + 1.4));
      s.banh = [];
      for (i = 0; i < soBanh; i++) {
        s.banh.push({
          sp: buildCupcake(px, rand, kem[i % kem.length]),
          x: (i + 0.85) / (soBanh + 0.7),
          nhun: rand() * TAU
        });
      }

      /* Mưa cốm. `giua` = hệ số thưa ở dải giữa (chữ nằm đó).
         Mỗi hạt tính pha riêng nên không cộng dồn theo khung. */
      var com = [];
      var soCom = Math.round((s.portrait ? 60 : 90) * (0.45 + s.density * 0.55));
      for (i = 0; i < soCom; i++) {
        var x = rand();
        com.push({
          x: x, pha: rand(), toc: 0.05 + rand() * 0.1,
          goc: rand() * TAU, xoay: (rand() - 0.5) * 3.4,
          dai: 0.5 + rand() * 0.7, mau: COM[Math.floor(rand() * COM.length)],
          lac: 0.01 + rand() * 0.03,
          // thưa hẳn ở dải giữa khung
          giua: Math.abs(x - 0.5) < 0.2 ? 0.3 : 1
        });
      }
      s.com = com;

      // đợt cốm riêng của nhịp chuyển cảnh
      var dot = [];
      for (i = 0; i < Math.round(36 * (0.45 + s.density * 0.55)); i++) {
        dot.push({
          x: rand(), tre: rand() * 0.5, toc: 0.3 + rand() * 0.35,
          goc: rand() * TAU, xoay: (rand() - 0.5) * 5,
          dai: 0.5 + rand() * 0.8, mau: COM[Math.floor(rand() * COM.length)],
          lac: 0.015 + rand() * 0.04
        });
      }
      s.dotCom = dot;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      var mua = 0;
      var moc = -99;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / MUA;
        if (q >= 0 && q < 1) mua = Math.max(mua, Math.sin(q * Math.PI));
        if (ev.drops[i] <= t && ev.drops[i] > moc) moc = ev.drops[i];
      }

      // ── giấy gói ──
      ctx.drawImage(s.giay, 0, 0, w, h);

      /* ── dải kem bắt bông ở mép trên ──
         Viền dưới lượn sóng + mấy giọt kem nhỏ xuống. Rung rất nhẹ theo `t` và mạnh hơn khi chuyển cảnh. */
      var day = h * (s.portrait ? 0.11 : 0.13);
      var rung = Math.sin(t * 1.1) * u * 0.12 + mua * u * 0.3;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, day);
      /* ⚠️ Lấy 24 điểm mẫu trên cả bề ngang khung là mỗi đoạn dài hơn 50px — mép kem ra ĐƯỜNG GÃY
         KHÚC, nhìn thành dãy núi chứ không thành kem chảy. Phải lấy dày (160 điểm) và giọt kem
         dùng luỹ thừa THẤP cho bầu tròn, không nhọn hoắt. */
      var N = 160;
      for (i = N; i >= 0; i--) {
        var kx = i / N;
        var song = Math.sin(kx * 11.4 + 0.4) * day * 0.1 + Math.sin(kx * 26 - 1.1) * day * 0.035;
        // giọt kem: vài chỗ thõng hẳn xuống, bầu tròn
        var giot = Math.pow(Math.max(0, Math.sin(kx * 7.3 + 2.1)), 5) * day * 0.62
          + Math.pow(Math.max(0, Math.sin(kx * 16.1 - 0.7)), 7) * day * 0.3;
        ctx.lineTo(kx * w, day + song + giot + rung);
      }
      ctx.closePath();
      var kg = ctx.createLinearGradient(0, 0, 0, day * 1.7);
      kg.addColorStop(0, '#fbd3e0');
      kg.addColorStop(0.45, '#f6b3c9');
      kg.addColorStop(1, '#eb98b4');
      ctx.fillStyle = kg;
      ctx.fill();
      // vệt bóng trắng chạy dọc mép kem
      ctx.save();
      ctx.clip();
      var bong = ctx.createLinearGradient(0, 0, 0, day);
      bong.addColorStop(0, 'rgba(255, 255, 255, .5)');
      bong.addColorStop(0.5, 'rgba(255, 255, 255, .08)');
      bong.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bong;
      ctx.fillRect(0, 0, w, day);
      ctx.restore();
      ctx.restore();

      // ── mưa cốm ──
      function veCom(x, y, goc, dai, mau, alpha) {
        if (alpha <= 0.02) return;
        ctx.save();
        ctx.globalAlpha = clamp01(alpha);
        ctx.translate(x, y);
        ctx.rotate(goc);
        ctx.fillStyle = mau;
        var L = u * 0.62 * dai;
        var D = u * 0.2 * dai;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-L / 2, -D / 2, L, D, D / 2);
        else ctx.rect(-L / 2, -D / 2, L, D);
        ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      for (i = 0; i < s.com.length; i++) {
        var c = s.com[i];
        var p = wrap(c.pha + t * c.toc);
        var cx = (c.x + Math.sin(p * TAU * 1.3 + c.pha * 7) * c.lac) * w;
        var cy = (p * 1.16 - 0.1) * h;
        veCom(cx, cy, c.goc + t * c.xoay, c.dai, c.mau,
          c.giua * (s.quiet ? 0.42 : 0.9) * Math.min(1, Math.sin(p * Math.PI) * 2.6));
      }

      /* Đợt cốm RIÊNG của nhịp chuyển cảnh — tính tuổi từ mốc, không đụng vào pha của mưa nền. */
      var tuoi = t - moc;
      if (tuoi >= 0 && tuoi < 5) {
        for (i = 0; i < s.dotCom.length; i++) {
          var d = s.dotCom[i];
          var k = (tuoi - d.tre) * d.toc;
          if (k < 0 || k > 1.1) continue;
          var dx = (d.x + Math.sin(k * TAU * 1.2 + i) * d.lac) * w;
          var dy = (k * 1.16 - 0.1) * h;
          veCom(dx, dy, d.goc + tuoi * d.xoay, d.dai, d.mau,
            (s.quiet ? 0.45 : 0.95) * Math.min(1, Math.sin(clamp01(k) * Math.PI) * 2.6));
        }
      }

      // ── hàng cupcake dưới đáy ──
      for (i = 0; i < s.banh.length; i++) {
        var b = s.banh[i];
        var sp = b.sp;
        var bx = b.x * w - sp.w / 2;
        /* ⚠️ Đặt sát mép dưới là ĐÁY BÁNH bị cắt cụt, nhìn như bánh chìm xuống nền
           (bẫy đã vấp ở sn-doc-than). Chừa hẳn một khoảng. */
        var by = h - sp.h * 1.02 + Math.sin(t * 0.8 + b.nhun) * u * 0.18;
        ctx.save();
        ctx.globalAlpha = s.quiet ? 0.5 : 0.95;
        ctx.drawImage(sp.canvas, bx, by);
        ctx.restore();

        // ngọn nến: lung linh, bừng lên lúc chuyển cảnh
        var nx = bx + sp.nenX;
        var ny = by + sp.nenY;
        var lac = Math.sin(t * 6.3 + i * 1.7) * u * 0.07;
        var cao = u * (0.62 + 0.12 * Math.sin(t * 7.1 + i)) * (1 + mua * 0.5);
        ctx.save();
        ctx.globalAlpha = (s.quiet ? 0.6 : 1);
        var lg = ctx.createRadialGradient(nx + lac, ny - cao * 0.45, 0, nx + lac, ny - cao * 0.45, cao * 2.4);
        lg.addColorStop(0, 'rgba(255, 246, 204, .95)');
        lg.addColorStop(0.3, 'rgba(255, 210, 110, .45)');
        lg.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(nx + lac, ny - cao * 0.45, cao * 2.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffd36b';
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.quadraticCurveTo(nx + lac + cao * 0.42, ny - cao * 0.5, nx + lac, ny - cao);
        ctx.quadraticCurveTo(nx + lac - cao * 0.42, ny - cao * 0.5, nx, ny);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      /* ── quầng sáng giữa khung ──
         ⚠️ Nền SÁNG nên lớp này LÀM SÁNG THÊM cho chữ hồng đậm nổi lên, không phải phủ tối. */
      var quang = ctx.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.08,
        w / 2, h * 0.46, Math.max(w, h) * 0.6);
      quang.addColorStop(0, 'rgba(255, 253, 249, .6)');
      quang.addColorStop(0.55, 'rgba(255, 250, 244, .22)');
      quang.addColorStop(1, 'rgba(255, 248, 240, 0)');
      ctx.fillStyle = quang;
      ctx.fillRect(0, 0, w, h);

      // bốn mép ngả hồng cho khung có chiều sâu (nền sáng: phủ HỒNG, đừng phủ đen)
      var mep = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.3,
        w / 2, h * 0.5, Math.max(w, h) * 0.76);
      mep.addColorStop(0, 'rgba(226, 150, 176, 0)');
      mep.addColorStop(1, 'rgba(226, 150, 176, .28)');
      ctx.fillStyle = mep;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
