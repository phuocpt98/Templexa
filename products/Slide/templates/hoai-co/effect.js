/*
 * Mẫu cưới "Hoài cổ" (hoai-co) — user đặt hàng 2026-10-07.
 *
 * Nét riêng: GIẤY ẢNH CŨ Ố VÀNG — nền kem ngà, thớ giấy, mấy vết ố nâu (foxing), bốn mép sạm lại;
 * trên đó là HẠT PHIM và VỆT XƯỚC DỌC trôi qua như đang chiếu máy phim, cả khung hơi RUNG và độ
 * sáng chập chờn rất nhẹ; bốn góc là hoa văn ren phai màu nâu đỏ; giữa khung là quầng sáng ấm của
 * bóng đèn máy chiếu.
 *
 * ⚠️ ĐÂY LÀ MẪU NỀN SÁNG DUY NHẤT trong đợt này. Chữ phải TỐI (nâu mực), nệm quanh chữ phải SÁNG.
 *    Chép màu từ mấy mẫu nền tối sang là chữ trắng trên giấy trắng, mất sạch.
 * ⚠️ Khung RUNG lúc chuyển cảnh phải XUẤT PHÁT TỪ 0 rồi tắt dần. Nhảy một phát sang vị trí khác
 *    là đúng kiểu "giật" mà user đã báo ở `den-troi` / `phao-hoa`.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var NHAY = 2.2;          // khung phim rung + một vệt xước chạy qua: 2,2 giây

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  /** Giấy ảnh cũ: nền kem, thớ giấy, vết ố nâu, bốn mép sạm. */
  function buildPaper(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;

    var nen = g.createLinearGradient(0, 0, w * 0.4, h);
    nen.addColorStop(0, '#f7eedb');
    nen.addColorStop(0.45, '#f2e5cc');
    nen.addColorStop(1, '#e8d8ba');
    g.fillStyle = nen;
    g.fillRect(0, 0, w, h);

    // loang màu: mảng ngà đậm nhạt
    for (i = 0; i < 34; i++) {
      var bx = rand() * w;
      var by = rand() * h;
      var br = Math.min(w, h) * (0.1 + rand() * 0.3);
      var gg = g.createRadialGradient(bx, by, 0, bx, by, br);
      var dam = rand() > 0.5;
      gg.addColorStop(0, 'rgba(' + (dam ? '168, 134, 86' : '255, 250, 232') + ', ' + (0.05 + rand() * 0.1) + ')');
      gg.addColorStop(1, 'rgba(168, 134, 86, 0)');
      g.fillStyle = gg;
      g.fillRect(bx - br, by - br, br * 2, br * 2);
    }

    // vết ố nâu (foxing): chấm nhỏ mép răng cưa
    for (i = 0; i < 180; i++) {
      var ox = rand() * w;
      var oy = rand() * h;
      var or2 = Math.min(w, h) * (0.002 + rand() * 0.011);
      g.fillStyle = 'rgba(' + (rand() > 0.6 ? '140, 94, 48' : '176, 132, 76') + ', ' + (0.06 + rand() * 0.18) + ')';
      g.beginPath();
      g.ellipse(ox, oy, or2 * (1 + rand()), or2, rand() * TAU, 0, TAU);
      g.fill();
    }

    // thớ giấy: sợi ngắn nghiêng
    for (i = 0; i < 1600; i++) {
      var sx = rand() * w;
      var sy = rand() * h;
      var dai = Math.min(w, h) * (0.004 + rand() * 0.014);
      var goc = (rand() - 0.5) * 0.9;
      g.strokeStyle = 'rgba(' + (rand() > 0.5 ? '255, 252, 240' : '150, 124, 86') + ', ' + (0.04 + rand() * 0.08) + ')';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(goc) * dai, sy + Math.sin(goc) * dai);
      g.stroke();
    }

    // bốn mép sạm lại như ảnh để lâu
    var mep = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
    mep.addColorStop(0, 'rgba(120, 84, 44, 0)');
    mep.addColorStop(0.72, 'rgba(120, 84, 44, .14)');
    mep.addColorStop(1, 'rgba(96, 62, 30, .4)');
    g.fillStyle = mep;
    g.fillRect(0, 0, w, h);
    return c;
  }

  /** Hoa văn ren một góc: mấy vòng cung cánh hoa, nét mảnh, màu nâu phai. */
  function buildLace(px, rand) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var i;
    var j;
    g.strokeStyle = 'rgba(132, 92, 48, .5)';
    g.lineCap = 'round';

    // ba vòng cung đồng tâm từ góc
    for (i = 0; i < 3; i++) {
      var r = px * (0.42 + i * 0.2);
      g.lineWidth = px * (0.006 - i * 0.0012);
      g.beginPath();
      g.arc(0, 0, r, 0.06, Math.PI / 2 - 0.06);
      g.stroke();
      // cánh hoa treo trên vòng cung
      var so = 7 + i * 3;
      for (j = 0; j < so; j++) {
        var a = 0.12 + (j / (so - 1)) * (Math.PI / 2 - 0.24);
        var px2 = Math.cos(a) * r;
        var py2 = Math.sin(a) * r;
        var cr = px * (0.028 - i * 0.006) * (0.75 + rand() * 0.5);
        g.lineWidth = px * 0.004;
        g.beginPath();
        g.ellipse(px2, py2, cr * 1.5, cr, a, 0, TAU);
        g.stroke();
        if (i === 0) {
          g.beginPath();
          g.moveTo(px2, py2);
          g.lineTo(Math.cos(a) * (r - px * 0.07), Math.sin(a) * (r - px * 0.07));
          g.stroke();
        }
      }
    }
    // nhành lá nhỏ ở sát góc
    g.lineWidth = px * 0.005;
    for (i = 0; i < 5; i++) {
      var ga = 0.2 + i * 0.26;
      g.beginPath();
      g.moveTo(px * 0.04, px * 0.04);
      g.quadraticCurveTo(Math.cos(ga) * px * 0.2, Math.sin(ga) * px * 0.2,
        Math.cos(ga) * px * 0.34, Math.sin(ga) * px * 0.34);
      g.stroke();
    }
    return c;
  }

  /** Một lớp hạt phim. Dựng sẵn vài lớp rồi đổi lớp theo khung — rẻ hơn tính từng điểm ảnh. */
  function buildGrain(px, rand) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var img = g.createImageData(px, px);
    var d = img.data;
    for (var i = 0; i < px * px; i++) {
      var v = rand();
      var o = i * 4;
      d[o] = d[o + 1] = d[o + 2] = v > 0.5 ? 255 : 0;
      d[o + 3] = Math.round(Math.abs(v - 0.5) * 2 * 56);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  E.define('hoai-co', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.giay = buildPaper(Math.round(w), Math.round(h), rand);
      s.ren = buildLace(Math.round(Math.min(w, h) * 0.42), rand);
      s.hat = [];
      for (i = 0; i < 4; i++) s.hat.push(buildGrain(192, rand));

      // vệt xước dọc: mỗi vệt sống một quãng rồi biến, vị trí tính thẳng từ t
      var xuoc = [];
      for (i = 0; i < 9; i++) {
        xuoc.push({ x: rand(), chu: 2 + rand() * 7, pha: rand(), dam: 0.1 + rand() * 0.3, tren: rand() * 0.5, cao: 0.3 + rand() * 0.7 });
      }
      s.xuoc = xuoc;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      var nhay = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / NHAY;
        if (q >= 0 && q < 1) nhay = Math.max(nhay, 1 - q);
      }

      /* Khung RUNG như phim nhựa chạy lệch lỗ răng.
         ⚠️ Biên độ xuất phát từ 0 (nhân với sin) rồi tắt dần — không nhảy một phát. */
      var rung = nhay > 0 ? Math.sin((1 - nhay) * Math.PI * 7) * nhay * nhay * u * 0.9 : 0;
      // chập chờn độ sáng của bóng đèn máy chiếu
      var chop = 1 + Math.sin(t * 7.3) * 0.012 + Math.sin(t * 17.1) * 0.008 + nhay * 0.05;

      ctx.save();
      ctx.translate(0, rung);

      // ── giấy ──
      ctx.drawImage(s.giay, 0, -u * 1.2, w, h + u * 2.4);

      // ── quầng sáng máy chiếu ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var den = ctx.createRadialGradient(w / 2, h * 0.46, 0, w / 2, h * 0.46, Math.max(w, h) * 0.62);
      den.addColorStop(0, 'rgba(255, 244, 214, ' + (0.26 * chop) + ')');
      den.addColorStop(0.5, 'rgba(255, 234, 192, ' + (0.1 * chop) + ')');
      den.addColorStop(1, 'rgba(255, 228, 180, 0)');
      ctx.fillStyle = den;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // ── hoa văn ren bốn góc ──
      var rp = s.ren.width;
      var moRen = (s.quiet ? 0.4 : 0.72);
      for (i = 0; i < 4; i++) {
        ctx.save();
        ctx.globalAlpha = moRen;
        ctx.translate(i % 2 ? w : 0, i < 2 ? 0 : h);
        ctx.scale(i % 2 ? -1 : 1, i < 2 ? 1 : -1);
        ctx.translate(-rp * 0.08, -rp * 0.08);
        ctx.drawImage(s.ren, 0, 0);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // ── vệt xước dọc ──
      ctx.save();
      for (i = 0; i < s.xuoc.length; i++) {
        var x = s.xuoc[i];
        var song = wrap(t / x.chu + x.pha);
        // chỉ hiện trong 35% đầu của mỗi chu kì, mờ dần
        if (song > 0.35) continue;
        var a = x.dam * (1 - song / 0.35) * (0.6 + nhay * 0.8);
        if (a <= 0.01) continue;
        var vx = (x.x + Math.sin(t * 0.7 + i) * 0.004) * w;
        ctx.globalAlpha = clamp01(a);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 252, 240, .9)' : 'rgba(120, 82, 42, .75)';
        ctx.lineWidth = Math.max(1, u * (0.05 + (i % 3) * 0.04));
        ctx.beginPath();
        ctx.moveTo(vx, x.tren * h);
        ctx.lineTo(vx + u * 0.3 * Math.sin(t + i), (x.tren + x.cao) * h);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── hạt phim ──
      /* ⚠️ `%` của JS giữ DẤU của số bị chia. Lúc mở màn trang chiếu có gọi với `t` ÂM,
         `Math.floor(t * 14) % 4` ra -1 → `s.hat[-1]` là undefined → nổ ngay ở `lop.width`.
         Bản ảnh thẻ đi qua TRANG CHIẾU THẬT nên bắt được, chứ chụp nhánh canvas không thấy. */
      var soLop = s.hat.length;
      var lop = s.hat[((Math.floor(t * 14) % soLop) + soLop) % soLop];
      ctx.save();
      ctx.globalAlpha = (s.quiet ? 0.3 : 0.45) * (0.8 + nhay * 0.5);
      var hp = lop.width;
      for (var gy = 0; gy < h; gy += hp) {
        for (var gx = 0; gx < w; gx += hp) ctx.drawImage(lop, gx, gy);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      ctx.restore();

      /* ── mép sạm ngoài cùng ──
         ⚠️ Nền SÁNG nên lớp này là NÂU, không phải đen — phủ đen lên giấy ngà ra màu xám chết. */
      var vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.26,
        w / 2, h * 0.48, Math.max(w, h) * 0.76);
      vig.addColorStop(0, 'rgba(96, 62, 30, 0)');
      vig.addColorStop(1, 'rgba(84, 54, 24, .38)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
