/*
 * Mẫu cưới "Thác nước" (thac-nuoc) — user đặt hàng 2026-10-07.
 *
 * Nét riêng: hai VÁCH ĐÁ phủ rêu ôm hai mép khung, giữa là THÁC đổ trắng xoá thành nhiều dải nước
 * chảy xuống với tốc độ khác nhau; chân thác BỌT TUNG thành màn sương dâng lên, trong sương có một
 * vệt CẦU VỒNG rất mờ; dưới cùng là hồ nước xanh ngọc gợn sóng, mặt hồ hắt lại ánh sáng của thác.
 *
 * ⚠️ CHỮ NẰM GIỮA KHUNG. Thác đổ kín giữa là chữ không đọc nổi — đã vấp đúng kiểu này ở `den-troi`.
 *    Nên hai thác CHÍNH né hẳn sang hai bên dải giữa, giữa chỉ còn một thác XA rất mờ (bỏ trống hẳn
 *    cũng xấu — nhìn ra cái lỗ).
 * ⚠️ Dải nước vẽ bằng một hình dựng sẵn rồi `drawImage` nhiều lượt. Tạo gradient trong vòng lặp mỗi
 *    khung là tụt hẳn khung hình.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DANG = 3.2;          // một đợt nước mạnh kéo dài 3,2 giây

  var DA_TREN = '#071c20';
  var DA_DUOI = '#04141a';
  var HO = '#0d3a3c';
  var REU = '#2c5b43';

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function wrap(v) { return ((v % 1) + 1) % 1; }

  // ── Hình dựng sẵn ─────────────────────────────────────────────────────────

  /** Một DẢI NƯỚC: sáng ở lõi, tan dần ra hai mép và nhạt dần về hai đầu. */
  function buildStream(h) {
    var w = 18;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var doc = g.createLinearGradient(0, 0, 0, h);
    doc.addColorStop(0, 'rgba(226, 248, 250, 0)');
    doc.addColorStop(0.18, 'rgba(230, 250, 252, .75)');
    doc.addColorStop(0.6, 'rgba(255, 255, 255, .95)');
    doc.addColorStop(0.92, 'rgba(214, 242, 248, .45)');
    doc.addColorStop(1, 'rgba(214, 242, 248, 0)');
    g.fillStyle = doc;
    g.fillRect(0, 0, w, h);
    var ngang = g.createLinearGradient(0, 0, w, 0);
    ngang.addColorStop(0, 'rgba(0, 0, 0, 1)');
    ngang.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    ngang.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = ngang;
    g.fillRect(0, 0, w, h);
    return c;
  }

  /** Một cụm BỌT / sương: chấm tròn mềm. */
  function buildPuff(px) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var r = px / 2;
    var gg = g.createRadialGradient(r, r, 0, r, r, r);
    gg.addColorStop(0, 'rgba(255, 255, 255, .5)');
    gg.addColorStop(0.45, 'rgba(236, 252, 252, .22)');
    gg.addColorStop(1, 'rgba(226, 248, 250, 0)');
    g.fillStyle = gg;
    g.fillRect(0, 0, px, px);
    return c;
  }

  /**
   * VÁCH ĐÁ một bên: mép răng cưa quay vào giữa khung, mặt đá tối, trên có rêu.
   * `lat = -1` thì lật sang mép phải.
   */
  function buildCliff(w, h, rand, lat) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;

    // mép đá: đường gấp khúc chạy từ trên xuống dưới
    var mep = [];
    var n = 16;
    for (i = 0; i <= n; i++) {
      var k = i / n;
      var x = w * (0.52 + Math.sin(k * 5.2 + rand() * 0.2) * 0.2 + (rand() - 0.5) * 0.22);
      mep.push([x, k * h]);
    }
    g.beginPath();
    g.moveTo(0, 0);
    for (i = 0; i <= n; i++) g.lineTo(mep[i][0], mep[i][1]);
    g.lineTo(0, h);
    g.closePath();
    var da = g.createLinearGradient(0, 0, w, h);
    da.addColorStop(0, DA_TREN);
    da.addColorStop(0.55, '#09262b');
    da.addColorStop(1, DA_DUOI);
    g.fillStyle = da;
    g.fill();

    // vỉa đá: mấy vệt sáng tối chạy chéo cho mặt đá có khối
    g.save();
    g.clip();
    for (i = 0; i < 14; i++) {
      var vy = rand() * h;
      g.strokeStyle = rand() > 0.5 ? 'rgba(150, 200, 198, .07)' : 'rgba(0, 0, 0, .3)';
      g.lineWidth = h * (0.004 + rand() * 0.014);
      g.beginPath();
      g.moveTo(-w * 0.1, vy);
      g.lineTo(w * 0.8, vy + h * (rand() - 0.5) * 0.18);
      g.stroke();
    }
    /* ⚠️ Rêu phải là HẠT LI TI dày đặc. Lượt đầu vẽ bằng ellipse to bằng 4% bề ngang vách: ra một
       chùm bong bóng xanh chứ không ra rêu, mà mặt đá thì mất hẳn. */
    for (i = 0; i < 1400; i++) {
      var k2 = rand();
      var idx = Math.min(n, Math.floor(k2 * n));
      var mx = mep[idx][0];
      // bám sát mép đá (chỗ nước bắn tới), thưa dần vào trong
      var rx = mx - Math.pow(rand(), 1.8) * w * 0.42;
      var ry = k2 * h + (rand() - 0.5) * h * 0.05;
      var rr = w * (0.0015 + rand() * 0.007);
      g.fillStyle = 'rgba(' + (rand() > 0.65 ? '96, 146, 98' : '42, 88, 64') + ', ' + (0.1 + rand() * 0.32) + ')';
      g.beginPath();
      g.ellipse(rx, ry, rr * (1.2 + rand()), rr, rand() * TAU, 0, TAU);
      g.fill();
    }
    // khe nứt dọc trên mặt đá
    for (i = 0; i < 9; i++) {
      var nx0 = rand() * w * 0.75;
      var ny0 = rand() * h;
      g.strokeStyle = 'rgba(0, 0, 0, ' + (0.2 + rand() * 0.3) + ')';
      g.lineWidth = Math.max(1, w * 0.004);
      g.beginPath();
      g.moveTo(nx0, ny0);
      g.lineTo(nx0 + (rand() - 0.5) * w * 0.22, ny0 + h * (0.06 + rand() * 0.16));
      g.stroke();
    }
    g.restore();

    if (lat < 0) {
      var c2 = E.makeCanvas(w, h);
      var g2 = c2.getContext('2d');
      g2.translate(w, 0);
      g2.scale(-1, 1);
      g2.drawImage(c, 0, 0);
      return c2;
    }
    return c;
  }

  E.define('thac-nuoc', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var j;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.mucHo = s.portrait ? 0.8 : 0.76;          // mặt hồ nằm ở đâu
      s.cliffW = Math.round(w * (s.portrait ? 0.34 : 0.26));
      s.cliffT = buildCliff(s.cliffW, Math.round(h * s.mucHo), rand, 1);
      s.cliffP = buildCliff(s.cliffW, Math.round(h * s.mucHo), rand, -1);
      s.stream = buildStream(Math.round(h * 0.45));
      s.puff = buildPuff(Math.round(Math.min(w, h) * 0.22));

      /* Ba thác: hai thác CHÍNH né hẳn dải chữ ở giữa, một thác XA rất mờ ở giữa cho khỏi trống.
         `x` là tâm thác theo tỉ lệ bề ngang, `rong` là bề ngang thác. */
      var thac = [
        { x: s.portrait ? 0.2 : 0.235, rong: s.portrait ? 0.2 : 0.2, mo: 1, toc: 1, xa: 0 },
        { x: s.portrait ? 0.8 : 0.765, rong: s.portrait ? 0.19 : 0.19, mo: 0.92, toc: 1.14, xa: 0 },
        { x: 0.5, rong: s.portrait ? 0.2 : 0.26, mo: 0.2, toc: 0.72, xa: 1 }
      ];
      var dai = [];
      for (i = 0; i < thac.length; i++) {
        var th = thac[i];
        var soDai = Math.round((th.xa ? 10 : 22) * (0.45 + s.density * 0.55));
        for (j = 0; j < soDai; j++) {
          dai.push({
            thac: i,
            x: th.x + (rand() - 0.5) * th.rong,
            pha: rand(),
            toc: (0.26 + rand() * 0.5) * th.toc,
            rong: 0.5 + rand() * 1.5,
            cao: 0.6 + rand() * 0.75,
            mo: (0.25 + rand() * 0.6) * th.mo,
            xa: th.xa
          });
        }
      }
      s.thac = thac;
      s.dai = dai;

      // bọt chân thác
      var bot = [];
      var soBot = Math.round((s.portrait ? 24 : 34) * (0.45 + s.density * 0.55));
      for (i = 0; i < soBot; i++) {
        var tn = thac[i % 2];
        bot.push({
          x: tn.x + (rand() - 0.5) * tn.rong * 1.7,
          pha: rand(),
          toc: 0.07 + rand() * 0.14,
          co: 0.5 + rand() * 1.3,
          lech: (rand() - 0.5) * 0.09,
          mo: 0.3 + rand() * 0.6
        });
      }
      s.bot = bot;

      // gợn sóng mặt hồ
      var gon = [];
      for (i = 0; i < (s.portrait ? 9 : 13); i++) {
        gon.push({ y: rand(), x: rand(), rong: 0.1 + rand() * 0.3, sp: 0.3 + rand() * 0.7, pha: rand() * TAU });
      }
      s.gon = gon;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var mh = h * s.mucHo;

      // nhịp "một đợt nước mạnh" khi chuyển cảnh
      var manh = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / DANG;
        if (q >= 0 && q < 1) manh = Math.max(manh, Math.sin(q * Math.PI) * (1 - q * 0.35));
      }

      // ── nền hẻm núi ──
      var nen = ctx.createLinearGradient(0, 0, 0, h);
      nen.addColorStop(0, '#0a262c');
      nen.addColorStop(0.45, '#12403f');
      nen.addColorStop(s.mucHo, '#154a48');
      nen.addColorStop(1, HO);
      ctx.fillStyle = nen;
      ctx.fillRect(0, 0, w, h);

      // ── thác XA (mờ, ở giữa) vẽ trước để thác gần đè lên ──
      function veDai(xa) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var k = 0; k < s.dai.length; k++) {
          var d = s.dai[k];
          if (!!d.xa !== !!xa) continue;
          var p = wrap(d.pha + t * d.toc);
          var caoDai = h * 0.4 * d.cao;
          var y = -caoDai + p * (mh + caoDai);
          var a = d.mo * (0.6 + manh * 0.7) * (s.quiet ? 0.55 : 1);
          if (a <= 0.01) continue;
          ctx.globalAlpha = clamp01(a);
          var rw = u * d.rong * (1 + manh * 0.3);
          ctx.drawImage(s.stream, d.x * w - rw / 2, y, rw, caoDai);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      veDai(1);

      // ── vách đá hai bên ──
      ctx.drawImage(s.cliffT, 0, 0, s.cliffW, mh);
      ctx.drawImage(s.cliffP, w - s.cliffW, 0, s.cliffW, mh);

      // ── mảng nước nền của hai thác chính: để dải nước không trôi trên nền trống ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < 2; i++) {
        var th = s.thac[i];
        var tg = ctx.createLinearGradient(0, 0, 0, mh);
        var am = (0.1 + manh * 0.07) * (s.quiet ? 0.6 : 1);
        tg.addColorStop(0, 'rgba(210, 244, 248, ' + am * 0.4 + ')');
        tg.addColorStop(0.5, 'rgba(226, 250, 252, ' + am + ')');
        tg.addColorStop(1, 'rgba(226, 250, 252, ' + am * 0.5 + ')');
        ctx.fillStyle = tg;
        var tw = th.rong * w;
        /* ⚠️ `fillRect` một màu là lộ hai CẠNH THẲNG ĐỨNG của khối nước. Phải tan dần sang hai mép:
           cắt vào một gradient ngang rồi mới tô gradient dọc. */
        ctx.save();
        var tn = ctx.createLinearGradient(th.x * w - tw / 2, 0, th.x * w + tw / 2, 0);
        tn.addColorStop(0, 'rgba(0, 0, 0, 0)');
        tn.addColorStop(0.3, 'rgba(0, 0, 0, 1)');
        tn.addColorStop(0.7, 'rgba(0, 0, 0, 1)');
        tn.addColorStop(1, 'rgba(0, 0, 0, 0)');
        var tc = s.tam || (s.tam = E.makeCanvas(Math.round(w), Math.round(h)));
        var tgx = tc.getContext('2d');
        tgx.globalCompositeOperation = 'source-over';
        tgx.clearRect(0, 0, w, h);
        tgx.fillStyle = tg;
        tgx.fillRect(th.x * w - tw / 2, 0, tw, mh);
        tgx.globalCompositeOperation = 'destination-in';
        tgx.fillStyle = tn;
        tgx.fillRect(th.x * w - tw / 2, 0, tw, mh);
        ctx.drawImage(tc, 0, 0);
        ctx.restore();
      }
      ctx.restore();

      veDai(0);

      // ── bọt / sương chân thác ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.bot.length; i++) {
        var b = s.bot[i];
        var bp = wrap(b.pha + t * b.toc);
        var bx = (b.x + b.lech * bp) * w;
        var by = mh - bp * h * 0.22;
        var bs = s.puff.width * b.co * (0.6 + bp * 0.9) * (1 + manh * 0.25);
        var ba = b.mo * Math.sin(bp * Math.PI) * (0.6 + manh * 0.8) * (s.quiet ? 0.6 : 1);
        if (ba <= 0.01) continue;
        ctx.globalAlpha = clamp01(ba);
        ctx.drawImage(s.puff, bx - bs / 2, by - bs / 2, bs, bs);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── cầu vồng rất mờ trong màn sương ──
         Vẽ bằng cung tròn nhiều vòng sát nhau, mỗi vòng một màu — nhẹ hơn gradient hình nón. */
      /* ⚠️ Cầu vồng phải CHỈ THẤP THOÁNG trong màn sương. Lượt đầu để đậm 0,1 và bán kính 0,42
         cạnh ngắn: ra một cái cầu vồng đặc vắt ngang ĐÚNG CHỖ ĐẶT CHỮ. */
      var cvA = (0.035 + manh * 0.03) * (s.quiet ? 0.5 : 1);
      if (cvA > 0.01) {
        var cvx = w * 0.5;
        var cvy = mh + h * 0.055;
        var cvr = Math.min(w, h) * 0.24;
        var mau = ['255, 150, 130', '255, 206, 130', '240, 246, 150', '150, 230, 180', '150, 200, 245', '190, 170, 240'];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineWidth = Math.max(1, u * 0.5);
        for (i = 0; i < mau.length; i++) {
          ctx.strokeStyle = 'rgba(' + mau[i] + ', ' + cvA + ')';
          ctx.beginPath();
          ctx.arc(cvx, cvy, cvr + i * u * 0.42, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        }
        ctx.restore();
      }

      // ── mặt hồ ──
      var hoG = ctx.createLinearGradient(0, mh, 0, h);
      hoG.addColorStop(0, '#1d6b6b');
      hoG.addColorStop(0.4, '#135052');
      hoG.addColorStop(1, '#0a3236');
      ctx.fillStyle = hoG;
      ctx.fillRect(0, mh, w, h - mh);

      // ánh thác hắt xuống mặt hồ, rung nhẹ
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < 2; i++) {
        var th2 = s.thac[i];
        var hx = th2.x * w + Math.sin(t * 0.7 + i * 2) * u * 1.2;
        var hg = ctx.createLinearGradient(0, mh, 0, h);
        hg.addColorStop(0, 'rgba(200, 244, 246, ' + (0.16 + manh * 0.1) + ')');
        hg.addColorStop(1, 'rgba(200, 244, 246, 0)');
        var hw = th2.rong * w * (0.8 + 0.1 * Math.sin(t * 1.1 + i));
        // tan dần sang hai mép: vệt hắt trên mặt nước không có cạnh thẳng
        var hn = ctx.createLinearGradient(hx - hw / 2, 0, hx + hw / 2, 0);
        hn.addColorStop(0, 'rgba(200, 244, 246, 0)');
        hn.addColorStop(0.5, 'rgba(200, 244, 246, ' + (0.16 + manh * 0.1) + ')');
        hn.addColorStop(1, 'rgba(200, 244, 246, 0)');
        ctx.fillStyle = hn;
        ctx.fillRect(hx - hw / 2, mh, hw, (h - mh) * 0.8);
        void hg;
      }
      // gợn sóng: cung sáng mảnh trôi ngang
      for (i = 0; i < s.gon.length; i++) {
        var gn = s.gon[i];
        var gy = mh + gn.y * (h - mh);
        var gx = wrap(gn.x + t * gn.sp * 0.03) * w;
        ctx.globalAlpha = 0.07 + 0.05 * Math.sin(t * gn.sp + gn.pha);
        ctx.strokeStyle = 'rgba(190, 240, 240, 1)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.ellipse(gx, gy, gn.rong * w, u * 0.5, 0, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // mép nước ngay dưới chân thác cho đỡ cắt ngang gắt
      /* ⚠️ Mặt hồ tô bằng một hình chữ nhật nên chỗ giáp ranh là một ĐƯỜNG THẲNG cắt ngang cả
         khung. Phủ một dải sương DÀY lên đúng chỗ ấy thì đường cắt biến mất, mà cũng đúng thực tế:
         chân thác lúc nào cũng mù mịt hơi nước. */
      var mep = ctx.createLinearGradient(0, mh - h * 0.1, 0, mh + h * 0.09);
      mep.addColorStop(0, 'rgba(226, 250, 250, 0)');
      mep.addColorStop(0.5, 'rgba(238, 253, 253, ' + (0.3 + manh * 0.16) + ')');
      mep.addColorStop(1, 'rgba(226, 250, 250, 0)');
      ctx.fillStyle = mep;
      ctx.fillRect(0, mh - h * 0.1, w, h * 0.19);

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.2,
        w / 2, h * 0.48, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(2, 16, 18, .62)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      void REU;
    }
  });
})();
