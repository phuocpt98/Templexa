/*
 * Mẫu sinh nhật "Rừng xanh nhiệt đới" (sn-rung-xanh) — dựng 2026-10-07.
 *
 * Nét riêng: TÁN LÁ NHIỆT ĐỚI in bóng ôm kín bốn mép khung (lá xẻ monstera, tàu lá chuối, lá cọ),
 * nắng lọt qua tán thành những CỘT SÁNG chéo có đốm lốm đốm; đom đóm bay lơ lửng; vài con BƯỚM
 * chao ngang; dưới cùng là lớp bụi rừng mờ. Chuyển cảnh: cả tán lá lay một nhịp, nắng bừng lên và
 * một đàn bướm bay qua.
 *
 * ⚠️ Kho sinh nhật đã có `sn-doc-than` (sa mạc, xương rồng). Mẫu này là RỪNG ẨM: xanh đậm, lá to
 *    bản, có nắng xuyên tán — khác hẳn bảng màu và mô-típ. Đừng trộn hai cái.
 * ⚠️ Chữ nằm GIỮA khung: lá chỉ bám bốn mép, cột nắng né dải giữa.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ sáng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var LAY = 3.4;           // một nhịp lá lay + nắng bừng: 3,4 giây

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  // ── Lá ────────────────────────────────────────────────────────────────────

  /** Lá monstera: hình tim có các KHE XẺ ăn từ mép vào gần gân chính. */
  function laMonstera(g, r, rand) {
    g.beginPath();
    g.moveTo(0, r * 0.08);
    g.bezierCurveTo(r * 0.72, -r * 0.3, r * 0.82, -r * 0.95, 0, -r * 1.15);
    g.bezierCurveTo(-r * 0.82, -r * 0.95, -r * 0.72, -r * 0.3, 0, r * 0.08);
    g.closePath();
    g.fill();
    // khe xẻ: khoét từ mép hướng vào tâm
    g.save();
    g.globalCompositeOperation = 'destination-out';
    for (var b = -1; b <= 1; b += 2) {
      for (var i = 0; i < 4; i++) {
        var k = 0.16 + i * 0.22;
        var y = -r * (0.12 + k * 0.95);
        var dai = r * (0.46 + rand() * 0.22) * (1 - i * 0.1);
        g.save();
        g.translate(b * r * 0.78, y);
        g.rotate(b * (0.35 + i * 0.12));
        g.beginPath();
        g.ellipse(0, 0, dai, r * (0.055 + rand() * 0.03), 0, 0, TAU);
        g.fill();
        g.restore();
      }
    }
    g.restore();
  }

  /** Tàu lá chuối: phiến dài, mép rách thành những dải ngang. */
  function laChuoi(g, r, rand) {
    g.beginPath();
    g.moveTo(0, r * 0.1);
    g.quadraticCurveTo(r * 0.34, -r * 0.6, 0, -r * 1.3);
    g.quadraticCurveTo(-r * 0.34, -r * 0.6, 0, r * 0.1);
    g.closePath();
    g.fill();
    g.save();
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < 9; i++) {
      var y = -r * (0.14 + i * 0.13);
      var b = i % 2 ? 1 : -1;
      g.save();
      g.translate(0, y);
      g.rotate(b * 0.22);
      g.beginPath();
      g.ellipse(b * r * 0.2, 0, r * (0.2 + rand() * 0.14), r * 0.022, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    g.restore();
  }

  /** Lá cọ: nan toả hình quạt từ một gốc. */
  function laCo(g, r, rand) {
    var n = 9;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.75;
      var dai = r * (0.8 + rand() * 0.42);
      var ban = r * 0.17;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a) * dai * 0.5 - Math.sin(a) * ban,
        Math.sin(a) * dai * 0.5 + Math.cos(a) * ban,
        Math.cos(a) * dai, Math.sin(a) * dai);
      g.quadraticCurveTo(Math.cos(a) * dai * 0.5 + Math.sin(a) * ban,
        Math.sin(a) * dai * 0.5 - Math.cos(a) * ban, 0, 0);
      g.closePath();
      g.fill();
    }
  }

  /**
   * Một CỤM LÁ ở góc khung: vài tàu lá xoè ra từ một gốc nằm NGOÀI mép.
   *
   * ⚠️ Khe xẻ của lá monstera / lá chuối khoét bằng `destination-out`. Vẽ thẳng mọi lá vào CHUNG
   *    một canvas thì khe của lá sau KHOÉT LUÔN mấy lá vẽ trước — cả cụm ra một đống mảnh vỡ
   *    nhọn hoắt chứ không ra tán lá. Mỗi lá phải cắt trên CANVAS RIÊNG rồi mới dán vào cụm.
   */
  function buildLa(r, rand, mau) {
    var w = Math.ceil(r * 2.4);
    var h = Math.ceil(r * 3);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.translate(w / 2, h * 0.92);
    g.fillStyle = mau;
    var kieu = rand();
    if (kieu < 0.5) laMonstera(g, r, rand);
    else if (kieu < 0.86) laChuoi(g, r, rand);
    else laCo(g, r, rand);
    return { canvas: c, w: w, h: h, goc: h * 0.92 };
  }

  /** Hoa nhiệt đới: năm cánh tròn quanh nhuỵ — chấm màu ấm cho tán lá đỡ một màu xanh. */
  function hoa(g, r, mau, nhuy) {
    var i;
    g.fillStyle = mau;
    for (i = 0; i < 5; i++) {
      var a = i * TAU / 5;
      g.save();
      g.translate(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, r * 0.56, r * 0.42, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    g.fillStyle = nhuy;
    g.beginPath();
    g.arc(0, 0, r * 0.26, 0, TAU);
    g.fill();
  }

  function buildCum(px, rand, mau, hoaMau) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var i;
    for (i = 0; i < 8; i++) {
      var a = -Math.PI / 2 + (rand() - 0.5) * 2.2;
      var r = px * (0.26 + rand() * 0.24);
      var la = buildLa(r, rand, mau[Math.floor(rand() * mau.length)]);
      g.save();
      g.translate(px * 0.5 + Math.cos(a) * px * 0.12, px * 0.92 + Math.sin(a) * px * 0.12);
      g.rotate(a + Math.PI / 2);
      g.drawImage(la.canvas, -la.w / 2, -la.goc);
      g.restore();
    }
    // vài bông hoa nép trong tán
    if (hoaMau) {
      /* ⚠️ Hoa phải NHỎ và NÉP TRONG TÁN. Lượt đầu để bán kính 3,5–6,5% cạnh sprite và rải rộng:
         ra mấy bông to đùng nổi lềnh bềnh ngoài tán, nhìn như dán sticker lên ảnh. */
      for (i = 0; i < 2; i++) {
        var ha = -Math.PI / 2 + (rand() - 0.5) * 1.4;
        var hr = px * (0.2 + rand() * 0.2);
        g.save();
        g.translate(px * 0.5 + Math.cos(ha) * hr, px * 0.92 + Math.sin(ha) * hr);
        g.rotate(rand() * TAU);
        hoa(g, px * (0.012 + rand() * 0.011), hoaMau[Math.floor(rand() * hoaMau.length)], '#f7e07a');
        g.restore();
      }
    }
    return c;
  }

  /** Bướm: hai cánh, vẽ theo độ xoè `xoe` (0 = cụp, 1 = xoè hết). */
  function veBuom(ctx, x, y, co, xoe, mau, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.fillStyle = mau;
    for (var b = -1; b <= 1; b += 2) {
      ctx.save();
      ctx.scale(b * (0.25 + xoe * 0.75), 1);
      ctx.beginPath();
      ctx.ellipse(co * 0.5, -co * 0.22, co * 0.52, co * 0.3, -0.35, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(co * 0.42, co * 0.26, co * 0.38, co * 0.24, 0.42, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(28, 20, 10, .85)';
    ctx.beginPath();
    ctx.ellipse(0, 0, co * 0.07, co * 0.34, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  E.define('sn-rung-xanh', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      // ba tông lá: lớp xa nhạt, lớp gần đậm
      var xa = ['#1e4a2b', '#245733', '#1a4026'];
      var gan = ['#0c2416', '#10301c', '#092012'];
      var px = Math.round(Math.max(w, h) * 0.52);
      s.cumXa = [buildCum(px, rand, xa), buildCum(px, rand, xa)];
      var hoaMau = ['#e2574c', '#f2954a', '#e86f9a', '#f0c252'];
      s.cumGan = [buildCum(px, rand, gan, hoaMau), buildCum(px, rand, gan, hoaMau),
        buildCum(px, rand, gan, hoaMau), buildCum(px, rand, gan, hoaMau)];

      /* Cột nắng: NÉ dải giữa (chữ nằm ở đó) — hai cột bên trái, hai cột bên phải. */
      s.nang = [
        { x: 0.16, nghieng: 0.3, rong: 0.1, mo: 0.5, sp: 0.22, pha: 0 },
        { x: 0.3, nghieng: 0.26, rong: 0.055, mo: 0.3, sp: 0.31, pha: 1.9 },
        { x: 0.72, nghieng: 0.22, rong: 0.08, mo: 0.42, sp: 0.26, pha: 3.4 },
        { x: 0.88, nghieng: 0.2, rong: 0.05, mo: 0.26, sp: 0.35, pha: 5.1 }
      ];

      // đom đóm
      var dom = [];
      var soDom = Math.round((s.portrait ? 26 : 38) * (0.45 + s.density * 0.55));
      for (i = 0; i < soDom; i++) {
        dom.push({
          x: rand(), y: rand(), r: 0.12 + rand() * 0.3,
          sp: 0.25 + rand() * 0.9, pha: rand() * TAU,
          bienX: 0.01 + rand() * 0.035, bienY: 0.008 + rand() * 0.03,
          mo: 0.3 + rand() * 0.6
        });
      }
      s.dom = dom;

      /* Bướm: đàn NỀN bay đều + một đàn RIÊNG chỉ xuất hiện lúc chuyển cảnh.
         ⚠️ Đàn riêng tính tuổi TỪ MỐC CHUYỂN CẢNH, không đụng vào pha của đàn nền — bẫy đã vấp ở
            den-troi / phao-hoa. */
      var mauBuom = ['#f2b544', '#f0776a', '#efd97a', '#c9e49a', '#f2a6c0'];
      var buom = [];
      for (i = 0; i < (s.portrait ? 4 : 6); i++) {
        buom.push({
          y: 0.1 + rand() * 0.8, pha: rand(), toc: 0.025 + rand() * 0.035,
          co: 0.7 + rand() * 0.7, vay: 5 + rand() * 4,
          mau: mauBuom[Math.floor(rand() * mauBuom.length)],
          huong: rand() > 0.5 ? 1 : -1, luon: 0.02 + rand() * 0.05
        });
      }
      s.buom = buom;
      var dan = [];
      for (i = 0; i < 7; i++) {
        dan.push({
          y: 0.16 + rand() * 0.68, tre: i * 0.06 + rand() * 0.04,
          co: 0.6 + rand() * 0.5, vay: 6 + rand() * 4,
          mau: mauBuom[Math.floor(rand() * mauBuom.length)], luon: 0.03 + rand() * 0.05
        });
      }
      s.danBuom = dan;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      var lay = 0;
      var moc = -99;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / LAY;
        if (q >= 0 && q < 1) { lay = Math.max(lay, Math.sin(q * Math.PI)); }
        if (ev.drops[i] <= t && ev.drops[i] > moc) moc = ev.drops[i];
      }

      // ── nền rừng ──
      var nen = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.1,
        w * 0.5, h * 0.42, Math.max(w, h) * 0.78);
      nen.addColorStop(0, '#2b5c38');
      nen.addColorStop(0.45, '#17391f');
      nen.addColorStop(1, '#071a10');
      ctx.fillStyle = nen;
      ctx.fillRect(0, 0, w, h);

      // ── lớp lá XA (nhạt, nằm sau nắng) ──
      var pxX = s.cumXa[0].width;
      var layNhe = Math.sin(t * 0.3) * 0.016 + lay * 0.03;
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(-pxX * 0.1, -pxX * 0.26);
      ctx.rotate(layNhe * 0.6);
      ctx.drawImage(s.cumXa[0], 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(w + pxX * 0.1, -pxX * 0.26);
      ctx.scale(-1, 1);
      ctx.rotate(-layNhe * 0.6);
      ctx.drawImage(s.cumXa[1], 0, 0);
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── cột nắng xuyên tán ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.nang.length; i++) {
        var n = s.nang[i];
        var lac = Math.sin(t * n.sp + n.pha) * 0.03;
        var x0 = (n.x + lac) * w;
        var x1 = (n.x + n.nghieng + lac * 2) * w;
        var rong = n.rong * w;
        var am = n.mo * (0.55 + 0.25 * Math.sin(t * 0.45 + n.pha)) * (s.quiet ? 0.45 : 1) * (1 + lay * 0.5);
        ctx.globalAlpha = clamp01(am);
        var doc = ctx.createLinearGradient(0, 0, 0, h);
        doc.addColorStop(0, 'rgba(255, 238, 176, .55)');
        doc.addColorStop(0.45, 'rgba(222, 226, 150, .16)');
        doc.addColorStop(1, 'rgba(200, 220, 140, 0)');
        ctx.fillStyle = doc;
        ctx.beginPath();
        ctx.moveTo(x0 - rong / 2, 0);
        ctx.lineTo(x0 + rong / 2, 0);
        ctx.lineTo(x1 + rong * 1.3, h);
        ctx.lineTo(x1 - rong * 1.3, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── đom đóm ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.dom.length; i++) {
        var d = s.dom[i];
        var dx = (d.x + Math.sin(t * d.sp * 0.6 + d.pha) * d.bienX) * w;
        var dy = (d.y + Math.cos(t * d.sp * 0.45 + d.pha * 1.7) * d.bienY) * h;
        var sang = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * d.sp * 2 + d.pha), 3);
        ctx.globalAlpha = clamp01(d.mo * sang * (s.quiet ? 0.6 : 1));
        var r = d.r * u * (0.7 + sang * 0.6);
        var gg = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * 5);
        gg.addColorStop(0, 'rgba(255, 244, 176, .95)');
        gg.addColorStop(0.3, 'rgba(240, 226, 120, .3)');
        gg.addColorStop(1, 'rgba(220, 220, 100, 0)');
        ctx.fillStyle = gg;
        ctx.fillRect(dx - r * 5, dy - r * 5, r * 10, r * 10);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── bướm: đàn nền ──
      for (i = 0; i < s.buom.length; i++) {
        var b = s.buom[i];
        var p = wrap(b.pha + t * b.toc);
        var bx = (b.huong > 0 ? p : 1 - p) * (w * 1.2) - w * 0.1;
        var by = (b.y + Math.sin(p * TAU * 1.8 + b.pha * 5) * b.luon) * h;
        var xoe = 0.5 + 0.5 * Math.sin(t * b.vay + b.pha * 3);
        veBuom(ctx, bx, by, u * 2.4 * b.co, xoe, b.mau, (s.quiet ? 0.5 : 0.85));
      }

      /* ── bướm: đàn RIÊNG của nhịp chuyển cảnh ──
         Tuổi tính từ mốc chuyển cảnh nên đàn nền ở trên không hề bị đụng tới. */
      var tuoi = t - moc;
      if (tuoi >= 0 && tuoi < 4.2) {
        for (i = 0; i < s.danBuom.length; i++) {
          var dn = s.danBuom[i];
          var k = (tuoi - dn.tre) / 3.4;
          if (k < 0 || k > 1) continue;
          var ex = k * (w * 1.25) - w * 0.12;
          var ey = (dn.y + Math.sin(k * TAU * 1.5 + i) * dn.luon) * h;
          var ea = Math.sin(clamp01(k) * Math.PI) * (s.quiet ? 0.5 : 0.9);
          veBuom(ctx, ex, ey, u * 2.2 * dn.co, 0.5 + 0.5 * Math.sin(t * dn.vay + i), dn.mau, ea);
        }
      }

      // ── lớp lá GẦN (đậm, bám sát bốn mép) ──
      var pxG = s.cumGan[0].width;
      var goc = [
        { x: -pxG * 0.14, y: -pxG * 0.2, sx: 1, r: 1 },
        { x: w + pxG * 0.14, y: -pxG * 0.22, sx: -1, r: -1 },
        { x: -pxG * 0.1, y: h + pxG * 0.2, sx: 1, r: -1 },
        { x: w + pxG * 0.1, y: h + pxG * 0.22, sx: -1, r: 1 }
      ];
      for (i = 0; i < 4; i++) {
        var gc = goc[i];
        ctx.save();
        ctx.translate(gc.x, gc.y);
        ctx.scale(gc.sx, i < 2 ? 1 : -1);
        ctx.rotate(gc.r * (layNhe + Math.sin(t * 0.24 + i * 1.3) * 0.012));
        ctx.drawImage(s.cumGan[i], 0, 0);
        ctx.restore();
      }

      // ── bụi rừng mờ dưới đáy ──
      var bui = ctx.createLinearGradient(0, h * 0.62, 0, h);
      bui.addColorStop(0, 'rgba(12, 36, 22, 0)');
      bui.addColorStop(1, 'rgba(6, 20, 12, .66)');
      ctx.fillStyle = bui;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2,
        w / 2, h * 0.45, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(3, 14, 8, .6)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
