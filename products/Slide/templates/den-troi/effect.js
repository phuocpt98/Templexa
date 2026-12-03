/*
 * Mẫu cưới "Đèn trời" (den-troi) — user đặt hàng 2026-10-06.
 *
 * Hàng trăm đèn lồng giấy vàng ấm được thả BAY LÊN trong màn đêm, bên dưới là mặt sông Hội An:
 *   - trời đêm xanh mực ngả ấm dần về phía chân trời (hắt từ đèn và phố);
 *   - ĐÈN TRỜI bay lên theo ba lớp xa gần: lớp xa nhỏ và mờ, lớp gần to rõ và lắc nhiều hơn;
 *   - mỗi chiếc có ngọn lửa nhỏ bên trong và một quầng sáng ấm toả ra;
 *   - chân trời là dãy MÁI NGÓI lô nhô có đèn lồng treo dọc hiên;
 *   - mặt sông phản chiếu thành những vệt vàng rung rinh, kèm vài chiếc đèn hoa đăng trôi.
 *
 * ⚠️ NGƯỢC CHIỀU với họ "sao rơi" là chủ ý: ở đây mọi thứ BAY LÊN. Đứng cạnh mấy mẫu sao rơi
 *    phải nhận ra ngay, đừng thêm thứ gì rơi xuống.
 * ⚠️ Giữa khung để TRỐNG cho chữ: đèn né dải giữa (lớp gần né hẳn), mái ngói bám chân trời.
 *    Bật `quiet` (slide ảnh) thì cả lớp xa cũng né.
 * ⚠️ Quầng sáng vẽ theo chế độ CỘNG SÁNG (`lighter`): phải `save/restore` quanh nó, để sót là
 *    mọi thứ vẽ sau đều sáng rực lên.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống màn chiếu.
 * ⚠️ Nền TỐI: chữ kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var THA = 2.6;         // một đợt thả đèn mới kéo dài 2,6 giây
  var LEN = 26;          // một chiếc đèn đi hết chiều cao màn trong 26 giây (chậm, thong thả)
  var DOT = 7.5;         // một ĐỢT THẢ lúc chuyển cảnh sống 7,5 giây rồi tan hết

  var TROI_TREN = '#070c1c';
  var TROI_DUOI = '#1b1626';
  var VANG = '255, 184, 77';
  var VANG_SANG = '#ffe0a6';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Chiếc đèn trời: thân giấy hình trống, miệng dưới hở, có ngọn lửa và quầng sáng. */
  function buildLantern(S) {
    var W = S * 2.4;
    var H = S * 2.8;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var ty = S * 0.62;          // đỉnh thân đèn
    var bh = S * 1.42;          // chiều cao thân
    var tw = S * 0.78;          // nửa bề ngang chỗ phình
    var i;

    // quầng sáng toả ra quanh đèn
    var quang = g.createRadialGradient(cx, ty + bh * 0.6, 0, cx, ty + bh * 0.6, S * 1.35);
    quang.addColorStop(0, 'rgba(' + VANG + ', .5)');
    quang.addColorStop(0.45, 'rgba(' + VANG + ', .18)');
    quang.addColorStop(1, 'rgba(' + VANG + ', 0)');
    g.fillStyle = quang;
    g.fillRect(0, 0, W, H);

    // thân giấy: trên khép, giữa phình, dưới hơi thóp
    var than = g.createLinearGradient(0, ty, 0, ty + bh);
    than.addColorStop(0, '#ffcf7a');
    than.addColorStop(0.45, '#ffb14a');
    than.addColorStop(1, '#ff8e2f');
    g.fillStyle = than;
    g.beginPath();
    g.moveTo(cx - tw * 0.52, ty);
    g.quadraticCurveTo(cx - tw * 1.05, ty + bh * 0.34, cx - tw * 0.86, ty + bh * 0.78);
    g.lineTo(cx - tw * 0.6, ty + bh);
    g.lineTo(cx + tw * 0.6, ty + bh);
    g.lineTo(cx + tw * 0.86, ty + bh * 0.78);
    g.quadraticCurveTo(cx + tw * 1.05, ty + bh * 0.34, cx + tw * 0.52, ty);
    g.closePath();
    g.fill();

    // nếp giấy dọc
    g.strokeStyle = 'rgba(190, 95, 20, .3)';
    g.lineWidth = Math.max(1, S * 0.03);
    for (i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(cx + i * tw * 0.3, ty + bh * 0.06);
      g.quadraticCurveTo(cx + i * tw * 0.42, ty + bh * 0.5, cx + i * tw * 0.33, ty + bh * 0.95);
      g.stroke();
    }
    // vành trên và vành dưới
    g.fillStyle = 'rgba(255, 236, 198, .75)';
    g.fillRect(cx - tw * 0.55, ty - S * 0.03, tw * 1.1, S * 0.06);
    g.fillStyle = 'rgba(210, 112, 30, .6)';
    g.fillRect(cx - tw * 0.62, ty + bh - S * 0.04, tw * 1.24, S * 0.07);

    // ngọn lửa trong lòng đèn
    var lua = g.createRadialGradient(cx, ty + bh * 0.88, 0, cx, ty + bh * 0.88, S * 0.34);
    lua.addColorStop(0, '#fffbe8');
    lua.addColorStop(0.4, 'rgba(255, 228, 150, .85)');
    lua.addColorStop(1, 'rgba(255, 170, 60, 0)');
    g.fillStyle = lua;
    g.beginPath();
    g.arc(cx, ty + bh * 0.88, S * 0.34, 0, TAU);
    g.fill();
    return c;
  }

  /** Dãy mái ngói lô nhô có đèn lồng treo dọc hiên. */
  function buildRoofs(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var x = -w * 0.04;
    while (x < w * 1.04) {
      var rong = w * (0.07 + rand() * 0.1);
      var cao = h * (0.42 + rand() * 0.34);
      var day = h;
      var dinh = day - cao;
      // thân nhà
      g.fillStyle = '#0b0a14';
      g.fillRect(x, dinh, rong, cao);
      // mái dốc nhô ra hai bên
      g.fillStyle = '#07060f';
      g.beginPath();
      g.moveTo(x - rong * 0.12, dinh);
      g.lineTo(x + rong * 0.5, dinh - h * 0.14);
      g.lineTo(x + rong * 1.12, dinh);
      g.closePath();
      g.fill();
      // đèn lồng treo dọc hiên
      var soDen = 1 + Math.floor(rand() * 3);
      for (i = 0; i < soDen; i++) {
        var lx = x + rong * (0.2 + i * 0.3);
        var ly = dinh + h * 0.08;
        g.fillStyle = 'rgba(255, 170, 70, .9)';
        g.beginPath();
        g.ellipse(lx, ly, h * 0.022, h * 0.03, 0, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255, 200, 120, .3)';
        g.beginPath();
        g.arc(lx, ly, h * 0.06, 0, TAU);
        g.fill();
      }
      x += rong * (1 + rand() * 0.14);
    }
    return c;
  }

  E.define('den-troi', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.chanTroi = s.portrait ? 0.76 : 0.74;
      s.roofs = buildRoofs(Math.round(w), Math.round(h * 0.18), rand);

      // ba lớp đèn theo chiều sâu: 0 = xa nhất
      s.lan = [buildLantern(Math.round(u * 1.5)), buildLantern(Math.round(u * 2.6)),
        buildLantern(Math.round(u * 4.2))];

      var soLop = [
        { n: Math.round(46 * s.density), lop: 0, mo: 0.5, lac: 1.1, toc: 0.55 },
        { n: Math.round(24 * s.density), lop: 1, mo: 0.78, lac: 1.8, toc: 0.8 },
        { n: Math.round(11 * s.density), lop: 2, mo: 1, lac: 2.6, toc: 1.1 }
      ];
      var ds = [];
      for (var k = 0; k < soLop.length; k++) {
        var L = soLop[k];
        for (i = 0; i < L.n; i++) {
          ds.push({
            lop: L.lop, mo: L.mo,
            x: rand(), pha: rand(), sp: L.toc * (0.8 + rand() * 0.45),
            bien: L.lac * (0.6 + rand() * 0.9), g: rand() * TAU,
            xoay: (rand() - 0.5) * 0.3
          });
        }
      }
      s.den = ds;

      // hoa đăng trôi trên mặt sông
      var hd = [];
      for (i = 0; i < (s.portrait ? 5 : 8); i++) {
        hd.push({ x: rand(), y: 0.8 + rand() * 0.17, pha: rand() * TAU, sp: 0.1 + rand() * 0.14 });
      }
      s.hoaDang = hd;

      // vệt phản chiếu trên mặt sông
      var vt = [];
      for (i = 0; i < (s.portrait ? 9 : 14); i++) {
        vt.push({ x: rand(), dai: 0.3 + rand() * 0.6, pha: rand() * TAU, sp: 0.5 + rand() });
      }
      s.vet = vt;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var ct = h * s.chanTroi;

      var tha = 0;
      var moc = -1;              // mốc chuyển cảnh GẦN NHẤT đã qua — đợt thả tính tuổi từ đây
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / THA;
        if (q >= 0 && q < 1) tha = Math.max(tha, 1 - q);
        if (ev.drops[i] <= t && ev.drops[i] > moc) moc = ev.drops[i];
      }
      var tuoi = moc < 0 ? -1 : t - moc;

      // ── trời đêm, ấm dần về phía chân trời ──
      var troi = ctx.createLinearGradient(0, 0, 0, h);
      troi.addColorStop(0, TROI_TREN);
      troi.addColorStop(0.46, '#0b1026');
      troi.addColorStop(s.chanTroi, TROI_DUOI);
      troi.addColorStop(1, '#070b18');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      // quầng ấm hắt lên từ phố
      var hat = ctx.createRadialGradient(w / 2, ct, 0, w / 2, ct, Math.max(w, h) * 0.62);
      hat.addColorStop(0, 'rgba(255, 160, 70, ' + (0.2 + tha * 0.12) + ')');
      hat.addColorStop(0.5, 'rgba(255, 140, 60, .06)');
      hat.addColorStop(1, 'rgba(255, 140, 60, 0)');
      ctx.fillStyle = hat;
      ctx.fillRect(0, 0, w, h);

      // ── mặt sông: tối hơn trời cho ra mặt nước, mép nước có một vệt sáng mảnh ──
      var nuoc = ctx.createLinearGradient(0, ct, 0, h);
      nuoc.addColorStop(0, 'rgba(6, 9, 20, .55)');
      nuoc.addColorStop(1, 'rgba(3, 5, 12, .92)');
      ctx.fillStyle = nuoc;
      ctx.fillRect(0, ct, w, h - ct);
      var mep = ctx.createLinearGradient(0, ct - h * 0.008, 0, ct + h * 0.022);
      mep.addColorStop(0, 'rgba(255, 190, 110, 0)');
      mep.addColorStop(0.45, 'rgba(255, 196, 120, .28)');
      mep.addColorStop(1, 'rgba(255, 190, 110, 0)');
      ctx.fillStyle = mep;
      ctx.fillRect(0, ct - h * 0.008, w, h * 0.03);

      // ── dãy mái ngói ──
      ctx.drawImage(s.roofs, 0, ct - s.roofs.height, w, s.roofs.height);

      // ── vệt vàng rung rinh trên mặt sông ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.vet.length; i++) {
        var v = s.vet[i];
        var vx = v.x * w + Math.sin(t * 0.4 + v.pha) * u * 0.6;
        var vh = (h - ct) * v.dai;
        var mo = 0.16 + 0.12 * Math.sin(t * v.sp + v.pha);
        var gv = ctx.createLinearGradient(0, ct, 0, ct + vh);
        gv.addColorStop(0, 'rgba(' + VANG + ', ' + (mo + 0.14) + ')');
        gv.addColorStop(1, 'rgba(' + VANG + ', 0)');
        ctx.fillStyle = gv;
        ctx.fillRect(vx - u * 0.42, ct, u * 0.84, vh);
      }
      ctx.restore();

      // ── hoa đăng trôi ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.hoaDang.length; i++) {
        var hd = s.hoaDang[i];
        var hx = wrap(hd.x + t * hd.sp * 0.012, 1) * w;
        var hy = h * hd.y + Math.sin(t * 0.7 + hd.pha) * u * 0.25;
        var r = u * 0.5;
        var gh = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 3.4);
        gh.addColorStop(0, 'rgba(255, 220, 150, .85)');
        gh.addColorStop(0.3, 'rgba(' + VANG + ', .4)');
        gh.addColorStop(1, 'rgba(' + VANG + ', 0)');
        ctx.fillStyle = gh;
        ctx.beginPath();
        ctx.arc(hx, hy, r * 3.4, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      /* ── ĐÈN TRỜI bay lên ──
         ⚠️ Nhịp bay phải chạy ĐỀU. Trước đây tôi nhân `t` với (1 + tha*0.5) để "đẩy nhanh một
         nhịp" lúc chuyển cảnh — `t` đã là vài chục giây nên hệ số vừa nhúc nhích là mọi chiếc đèn
         TELEPORT sang chỗ khác, nhìn giật nẩy (user báo 2026-10-06). Muốn nhấn nhịp thì đổi ĐỘ
         SÁNG (liên tục, vô hại) hoặc thêm một ĐỢT THẢ RIÊNG — xem phần dưới. */
      ctx.save();
      for (i = 0; i < s.den.length; i++) {
        var d = s.den[i];
        var img = s.lan[d.lop];
        var p = wrap(d.pha + (t * d.sp) / LEN, 1);
        var y = h * (1.1 - p * 1.3);
        if (y < -img.height || y > h + img.height) continue;
        var x = d.x * w + Math.sin(t * 0.3 * d.sp + d.g) * u * d.bien;
        // chừa dải giữa cho chữ: lớp gần né hẳn, lớp xa chỉ né khi là slide ảnh
        /* Chừa dải giữa cho chữ: lớp GẦN né hẳn, lớp XA chỉ còn rất mờ (để trời vẫn có đèn chứ
           không trống hoác). Slide ảnh (`quiet`) thì né sạch. */
        var giua = x > w * 0.17 && x < w * 0.83 && y > h * 0.24 && y < h * 0.74;
        if (giua && (d.lop >= 1 || s.quiet)) continue;
        var mo = d.mo * (1 - Math.max(0, (p - 0.78) / 0.22) * 0.9) * (0.85 + tha * 0.3);
        if (giua) mo *= 0.3;
        if (mo <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = E.clamp01(mo);
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 0.5 + d.g) * d.xoay);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── CHUYỂN CẢNH: một ĐỢT ĐÈN MỚI được thả, nối nhau từ trái sang phải ──
         Mỗi chiếc bừng lên một nhịp lúc châm lửa rồi từ từ rời bờ. Đợt này là MỘT ĐÀN RIÊNG, tính
         tuổi từ mốc chuyển cảnh, nên không đụng gì tới nhịp bay đều của đàn nền — không thể giật. */
      if (tuoi >= 0 && tuoi < DOT) {
        var soDot = s.portrait ? 7 : 11;
        ctx.save();
        for (i = 0; i < soDot; i++) {
          var tre = i * 0.17;                       // nối nhau từ trái sang phải
          var k = (tuoi - tre) / (DOT - tre);
          if (k < 0 || k > 1) continue;
          var img2 = s.lan[i % 2 === 0 ? 2 : 1];
          var dx = (0.06 + (i / (soDot - 1)) * 0.88) * w + Math.sin(tuoi * 0.9 + i) * u * 1.2;
          // rời bờ rồi bay lên, chậm dần như đèn thật
          var dy = h * (s.chanTroi - 0.02) - easeOut4(k) * h * 0.95;
          // vào mờ, ra mờ — hai đầu đều không được "bật/tắt" đột ngột
          var vao = E.clamp01(k / 0.12);
          var raa = E.clamp01((1 - k) / 0.22);
          var moDot = vao * raa;
          if (moDot <= 0.01) continue;
          // dải giữa vẫn phải đọc được chữ
          var giuaDot = dx > w * 0.17 && dx < w * 0.83 && dy > h * 0.24 && dy < h * 0.74;
          if (giuaDot) moDot *= s.quiet ? 0.18 : 0.45;
          ctx.save();
          ctx.globalAlpha = E.clamp01(moDot);
          ctx.translate(dx, dy);
          ctx.rotate(Math.sin(tuoi * 0.8 + i) * 0.12);
          ctx.drawImage(img2, -img2.width / 2, -img2.height / 2);
          // nhịp bừng lúc châm lửa
          var cham = E.clamp01(1 - k / 0.16);
          if (cham > 0.01) {
            ctx.globalCompositeOperation = 'lighter';
            var gc = ctx.createRadialGradient(0, 0, 0, 0, 0, img2.width * 0.75);
            gc.addColorStop(0, 'rgba(255, 228, 170, ' + (0.6 * cham) + ')');
            gc.addColorStop(1, 'rgba(255, 184, 77, 0)');
            ctx.fillStyle = gc;
            ctx.beginPath();
            ctx.arc(0, 0, img2.width * 0.75, 0, TAU);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.24, w / 2, h * 0.48, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(4, 6, 16, .66)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
