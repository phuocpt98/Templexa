/*
 * Mẫu cưới "Bãi biển hoàng hôn" (bai-bien) — user đặt hàng 2026-10-07.
 *
 * Nét riêng: trời hoàng hôn tím → cam → vàng kim, MẶT TRỜI tròn đậu ngay chân trời và rọi một CỘT
 * SÁNG rung rinh chạy thẳng vào bờ; mặt biển là những hàng sóng bạc thưa dần về phía chân trời;
 * trước mặt là BÃI CÁT ƯỚT soi bóng cả bầu trời, mép sóng trắng tràn lên rồi rút xuống; hai mép
 * khung là tàu lá dừa nghiêng, trên trời có vài cánh chim.
 *
 * ⚠️ Kho đã có `bien-anh-kim` (biển hạt vàng lấp lánh, không bờ không trời). Mẫu này là BỜ BIỂN
 *    LÚC HOÀNG HÔN — có chân trời, có mặt trời, có bãi cát. Đừng trộn hai thứ vào nhau.
 * ⚠️ Mặt trời đặt LỆCH sang phải (0,68) chứ không giữa khung: chữ nằm giữa, để mặt trời ngay sau
 *    chữ là chói không đọc nổi.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var SONG = 4.2;          // một con sóng lớn tràn lên bờ rồi rút: 4,2 giây

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  /**
   * Tàu lá dừa: cuống cong rủ xuống, lá chét dài và NGẢ VỀ PHÍA NGỌN.
   *
   * ⚠️ Lượt đầu vẽ lá chét XOÈ NGANG vuông góc với cuống: ra cành thông chứ không ra tàu dừa.
   *    Lá dừa bao giờ cũng chếch về ngọn chừng 30–40°, mảnh và hơi cong.
   */
  function buildFrond(px, rand, lat) {
    var c = E.makeCanvas(px, px);
    var g = c.getContext('2d');
    var i;
    g.strokeStyle = '#000';
    g.lineCap = 'round';

    function tau(goc, dai, cong) {
      var pts = [];
      var n = 22;
      for (i = 0; i <= n; i++) {
        var k = i / n;
        var gg = goc + cong * k * k;
        pts.push([Math.cos(gg) * dai * k, Math.sin(gg) * dai * k]);
      }
      g.lineWidth = px * 0.014;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();

      for (i = 2; i < pts.length - 1; i++) {
        var k2 = i / n;
        var dx = pts[i][0] - pts[i - 1][0];
        var dy = pts[i][1] - pts[i - 1][1];
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len;
        var uy = dy / len;
        var nx = -uy;
        var ny = ux;
        // lá dài nhất ở khúc giữa tàu, ngắn hẳn ở gốc và ở ngọn
        var la = dai * 0.46 * Math.sin(Math.pow(k2, 0.75) * Math.PI) * (0.78 + rand() * 0.42);
        if (la <= 0) continue;
        for (var b = -1; b <= 1; b += 2) {
          // chếch về ngọn: trộn pháp tuyến với chính hướng cuống
          var ex = (nx * b * 0.74 + ux * 0.68);
          var ey = (ny * b * 0.74 + uy * 0.68);
          /* ⚠️ Kẻ bằng NÉT MẢNH thì ra cái lông chim / cành thông. Lá dừa là PHIẾN LÁ có bản:
             phải tô kín giữa hai đường cong, bản rộng ở gốc lá rồi thon dần ra mũi. */
          var ban = la * 0.085;
          g.fillStyle = '#000';
          g.beginPath();
          g.moveTo(pts[i][0] + nx * b * ban * 0.4, pts[i][1] + ny * b * ban * 0.4);
          g.quadraticCurveTo(
            pts[i][0] + ex * la * 0.5 + nx * b * ban * 1.5,
            pts[i][1] + ey * la * 0.5 + ny * b * ban * 1.5,
            pts[i][0] + ex * la, pts[i][1] + ey * la);
          g.quadraticCurveTo(
            pts[i][0] + ex * la * 0.52 - nx * b * ban * 0.2,
            pts[i][1] + ey * la * 0.52 - ny * b * ban * 0.2,
            pts[i][0] - nx * b * ban * 0.2, pts[i][1] - ny * b * ban * 0.2);
          g.closePath();
          g.fill();
        }
      }
    }

    g.save();
    g.translate(px * 0.03, px * 0.02);
    for (i = 0; i < 5; i++) tau(0.12 + i * 0.3, px * (0.76 + rand() * 0.22), 0.55 + rand() * 0.4);
    g.restore();

    if (lat < 0) {
      var c2 = E.makeCanvas(px, px);
      var g2 = c2.getContext('2d');
      g2.translate(px, 0);
      g2.scale(-1, 1);
      g2.drawImage(c, 0, 0);
      return c2;
    }
    return c;
  }

  E.define('bai-bien', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.ct = s.portrait ? 0.62 : 0.64;        // chân trời
      s.bo = s.portrait ? 0.83 : 0.82;        // mép nước gặp bãi cát
      s.mt = { x: s.portrait ? 0.68 : 0.68, r: Math.min(w, h) * 0.085 };

      var px = Math.round(Math.min(w, h) * 0.66);
      s.frondT = buildFrond(px, rand, 1);
      s.frondP = buildFrond(px, rand, -1);

      // hàng sóng: dày ở gần, thưa dần về chân trời
      var hang = [];
      var soHang = Math.round((s.portrait ? 26 : 34) * (0.5 + s.density * 0.5));
      for (i = 0; i < soHang; i++) {
        var k = (i + 0.5) / soHang;
        hang.push({
          k: Math.pow(k, 1.9),                 // 0 ở chân trời, 1 ở mép bờ
          pha: rand(),
          toc: 0.012 + rand() * 0.03,
          dai: 0.03 + rand() * 0.12,
          x: rand(),
          mo: 0.25 + rand() * 0.55
        });
      }
      s.hang = hang;

      // đốm sáng trên cột nắng
      var dom = [];
      for (i = 0; i < (s.portrait ? 40 : 56); i++) {
        dom.push({ k: rand(), lech: (rand() - 0.5), pha: rand() * TAU, sp: 0.6 + rand() * 1.8, co: 0.4 + rand() * 1.1 });
      }
      s.dom = dom;

      // chim
      var chim = [];
      for (i = 0; i < 5; i++) {
        chim.push({ x: rand(), y: 0.08 + rand() * 0.2, co: 0.6 + rand() * 0.8, toc: 0.004 + rand() * 0.008, pha: rand() * TAU });
      }
      s.chim = chim;

      // mây dải ngang
      var may = [];
      for (i = 0; i < (s.portrait ? 6 : 8); i++) {
        may.push({ y: 0.06 + rand() * 0.42, x: rand(), rong: 0.18 + rand() * 0.3, cao: 0.008 + rand() * 0.022, toc: 0.002 + rand() * 0.004, mo: 0.2 + rand() * 0.45 });
      }
      s.may = may;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var ct = h * s.ct;
      var bo = h * s.bo;

      // nhịp "con sóng lớn tràn lên bờ"
      var trao = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / SONG;
        /* ⚠️ `Math.pow(q, 0.62)` có ĐẠO HÀM VÔ HẠN ở q = 0: ngay khung hình đầu tiên sau mốc
           chuyển cảnh, `trao` đã vọt từ 0 lên 0,16 — mép sóng dịch một phát, nhìn ra GIẬT.
           Hàm trơn hai đầu (smoothstep) thì sóng dâng lên êm, mà cũng đúng thực tế hơn. */
        if (q >= 0 && q < 1) {
          var e = q * q * (3 - 2 * q);
          trao = Math.max(trao, Math.sin(e * Math.PI));
        }
      }

      // ── trời ──
      var troi = ctx.createLinearGradient(0, 0, 0, ct);
      troi.addColorStop(0, '#2a1140');
      troi.addColorStop(0.3, '#6b2050');
      troi.addColorStop(0.58, '#a93b45');
      troi.addColorStop(0.82, '#d9742f');
      troi.addColorStop(1, '#f0b76e');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, ct);

      // mây dải ngang bắt nắng
      ctx.save();
      for (i = 0; i < s.may.length; i++) {
        var m = s.may[i];
        var mx = wrap(m.x + t * m.toc) * 1.4 - 0.2;
        var my = m.y * ct;
        var mg = ctx.createLinearGradient(0, my - m.cao * h, 0, my + m.cao * h);
        var sang = 1 - m.y;            // mây thấp thì bắt nắng vàng hơn
        mg.addColorStop(0, 'rgba(60, 20, 46, 0)');
        mg.addColorStop(0.45, 'rgba(' + Math.round(120 + sang * 135) + ', ' + Math.round(60 + sang * 110) + ', ' + Math.round(90 + sang * 30) + ', ' + m.mo + ')');
        mg.addColorStop(1, 'rgba(60, 20, 46, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(mx * w, my, m.rong * w, m.cao * h, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── mặt trời + quầng ──
      var sx = s.mt.x * w;
      var sr = s.mt.r;
      var quang = ctx.createRadialGradient(sx, ct, sr * 0.4, sx, ct, sr * 7);
      quang.addColorStop(0, 'rgba(255, 226, 150, .46)');
      quang.addColorStop(0.3, 'rgba(255, 160, 90, .15)');
      quang.addColorStop(1, 'rgba(255, 120, 70, 0)');
      ctx.fillStyle = quang;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, ct);
      ctx.clip();
      var dia = ctx.createRadialGradient(sx, ct - sr * 0.1, 0, sx, ct - sr * 0.1, sr);
      dia.addColorStop(0, '#fff6d8');
      dia.addColorStop(0.65, '#ffd079');
      dia.addColorStop(1, '#ff9a4e');
      ctx.fillStyle = dia;
      ctx.beginPath();
      ctx.arc(sx, ct - sr * 0.1, sr, 0, TAU);
      ctx.fill();
      ctx.restore();

      // ── biển ──
      var bien = ctx.createLinearGradient(0, ct, 0, bo);
      bien.addColorStop(0, '#f0a05c');
      bien.addColorStop(0.12, '#8b4a62');
      bien.addColorStop(0.5, '#3c2550');
      bien.addColorStop(1, '#271a3e');
      ctx.fillStyle = bien;
      ctx.fillRect(0, ct, w, bo - ct);

      // cột nắng trên mặt biển
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, ct, w, bo - ct);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.dom.length; i++) {
        var d = s.dom[i];
        var dk = wrap(d.k + t * 0.03);
        var dy = ct + dk * (bo - ct);
        var rong = u * (0.6 + dk * 9);                       // loe dần về phía người xem
        var dx = sx + d.lech * rong * 2.4;
        var da = (0.1 + 0.28 * Math.abs(Math.sin(t * d.sp + d.pha))) * (1 - dk * 0.35) * (s.quiet ? 0.6 : 1);
        /* ⚠️ `fillRect` một màu ở cỡ này ra KHỐI CHỮ NHẬT nhìn như lỗi hiển thị. Ánh nắng trên
           mặt nước là vệt MẢNH và tan dần ở hai đầu. */
        var dw = rong * d.co;
        var dg = ctx.createLinearGradient(dx - dw / 2, 0, dx + dw / 2, 0);
        dg.addColorStop(0, 'rgba(255, 214, 140, 0)');
        dg.addColorStop(0.5, 'rgba(255, 224, 160, ' + clamp01(da) + ')');
        dg.addColorStop(1, 'rgba(255, 214, 140, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = dg;
        ctx.fillRect(dx - dw / 2, dy, dw, Math.max(1, u * 0.14 * (0.4 + dk)));
      }
      // hàng sóng bạc
      for (i = 0; i < s.hang.length; i++) {
        var hg = s.hang[i];
        var hy = ct + hg.k * (bo - ct);
        var hx = wrap(hg.x + t * hg.toc) * 1.3 - 0.15;
        var ha = hg.mo * (0.25 + hg.k * 0.75) * (s.quiet ? 0.55 : 1);
        var sg = ctx.createLinearGradient(hx * w, 0, (hx + hg.dai) * w, 0);
        sg.addColorStop(0, 'rgba(255, 196, 160, 0)');
        sg.addColorStop(0.5, 'rgba(255, 204, 172, ' + clamp01(ha * 0.5) + ')');
        sg.addColorStop(1, 'rgba(255, 196, 160, 0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = sg;
        ctx.lineWidth = Math.max(1, u * 0.1 * (0.4 + hg.k));
        ctx.beginPath();
        ctx.moveTo(hx * w, hy);
        ctx.lineTo((hx + hg.dai) * w, hy + u * 0.1 * Math.sin(t + i));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── bãi cát ướt: soi bóng trời ──
      var cat = ctx.createLinearGradient(0, bo, 0, h);
      cat.addColorStop(0, '#3f2838');
      cat.addColorStop(0.35, '#5a3a40');
      cat.addColorStop(1, '#271821');
      ctx.fillStyle = cat;
      ctx.fillRect(0, bo, w, h - bo);
      // bóng nắng hắt trên cát ướt
      var hat = ctx.createLinearGradient(0, bo, 0, h);
      hat.addColorStop(0, 'rgba(255, 196, 120, .4)');
      hat.addColorStop(0.5, 'rgba(255, 150, 96, .12)');
      hat.addColorStop(1, 'rgba(255, 150, 96, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var cot = ctx.createLinearGradient(sx - w * 0.3, 0, sx + w * 0.3, 0);
      cot.addColorStop(0, 'rgba(0, 0, 0, 0)');
      cot.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
      cot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      var tam = s.tam || (s.tam = E.makeCanvas(Math.round(w), Math.round(h)));
      var tg = tam.getContext('2d');
      tg.globalCompositeOperation = 'source-over';
      tg.clearRect(0, 0, w, h);
      tg.fillStyle = hat;
      tg.fillRect(0, bo, w, h - bo);
      tg.globalCompositeOperation = 'destination-in';
      tg.fillStyle = cot;
      tg.fillRect(0, bo, w, h - bo);
      ctx.drawImage(tam, 0, 0);
      ctx.restore();

      /* ── mép sóng tràn lên bờ ──
         Đường mép là một đường cong mềm chạy ngang, dâng lên theo nhịp `trao`. */
      var dang = bo + (h - bo) * (0.12 + trao * 0.4);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, dang);
      for (i = 0; i <= 24; i++) {
        var kx = i / 24;
        var yy = dang
          + Math.sin(kx * 5.1 + t * 0.6) * u * 1.1
          + Math.sin(kx * 11.3 - t * 0.9) * u * 0.5;
        ctx.lineTo(kx * w, yy);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      /* ⚠️ Lượt đầu tô bọt từ mép sóng xuống hết đáy khung: cả bãi cát trắng xoá như sương mù.
         Bọt chỉ đậm ở ĐÚNG MÉP rồi tan rất nhanh, dưới nữa phải thấy cát ướt. */
      var bot = ctx.createLinearGradient(0, dang - u * 1.6, 0, dang + (h - dang) * 0.5);
      bot.addColorStop(0, 'rgba(255, 248, 238, ' + (0.8 + trao * 0.18) + ')');
      bot.addColorStop(0.12, 'rgba(252, 232, 214, .45)');
      bot.addColorStop(0.45, 'rgba(246, 214, 192, .14)');
      bot.addColorStop(1, 'rgba(240, 206, 186, 0)');
      ctx.fillStyle = bot;
      ctx.fill();
      ctx.restore();

      // ── tàu lá dừa hai mép trên, đung đưa rất nhẹ ──
      var fw = s.frondT.width;
      var lay = Math.sin(t * 0.35) * 0.018;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(-fw * 0.1, -fw * 0.16);
      ctx.rotate(lay);
      ctx.drawImage(s.frondT, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(w + fw * 0.1, -fw * 0.16);
      ctx.rotate(-lay);
      ctx.drawImage(s.frondP, -fw, 0);
      ctx.restore();

      // ── chim ──
      ctx.save();
      ctx.strokeStyle = 'rgba(40, 18, 30, .5)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      for (i = 0; i < s.chim.length; i++) {
        var cm = s.chim[i];
        var cx = wrap(cm.x + t * cm.toc) * 1.2 - 0.1;
        var cy = cm.y * h + Math.sin(t * 0.5 + cm.pha) * u * 0.6;
        var cw2 = u * cm.co;
        var vay = Math.sin(t * 4 + cm.pha) * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx * w - cw2, cy + cw2 * (0.3 + vay));
        ctx.quadraticCurveTo(cx * w - cw2 * 0.3, cy - cw2 * 0.2, cx * w, cy);
        ctx.quadraticCurveTo(cx * w + cw2 * 0.3, cy - cw2 * 0.2, cx * w + cw2, cy + cw2 * (0.3 + vay));
        ctx.stroke();
      }
      ctx.restore();

      /* ── nệm tối ở dải giữa ──
         ⚠️ Số ngày cưới là chữ KEM SÁNG, mà dải chân trời hoàng hôn lại là chỗ SÁNG NHẤT khung:
            đo ra tương phản chỉ 1,6 (ngưỡng 4,5) — khách nhìn không ra số. Hạ chân trời xuống chưa
            đủ, phải dằn thêm một nệm tối ngay dải đặt chữ. Họ slide ảnh nhẹ tay hơn vì giữa khung
            là ảnh của khách. */
      var nem = ctx.createLinearGradient(0, h * 0.12, 0, h * 0.78);
      var dam = s.quiet ? 0.46 : 0.72;
      nem.addColorStop(0, 'rgba(28, 8, 22, 0)');
      nem.addColorStop(0.3, 'rgba(28, 8, 22, ' + dam * 0.8 + ')');
      nem.addColorStop(0.58, 'rgba(28, 8, 22, ' + dam + ')');
      nem.addColorStop(1, 'rgba(28, 8, 22, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, h * 0.12, w, h * 0.66);

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.2,
        w / 2, h * 0.46, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(36, 10, 26, .66)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
