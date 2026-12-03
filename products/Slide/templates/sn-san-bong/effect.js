/*
 * Mẫu sinh nhật "Sân bóng" (sn-san-bong) — dựng 2026-10-07.
 *
 * Nét riêng: mặt CỎ SÂN VẬN ĐỘNG nhìn chếch, có VỆT CẮT CỎ sáng tối xen kẽ thưa dần về phía xa;
 * vạch vôi trắng và vòng tròn giữa sân; phía trên là KHÁN ĐÀI tối lấp loáng ĐỐM FLASH máy ảnh;
 * bốn giàn ĐÈN PHA hắt quầng sáng xuống sân. Chuyển cảnh: khán đài đốt PHÁO SÁNG và flash nổ dồn.
 *
 * ⚠️ Kho sinh nhật chưa có mẫu THỂ THAO nào — đây là chỗ trống. Đừng biến nó thành mẫu "neon tiệc"
 *    (đã có `sn-neon`): chất ở đây là CỎ + VẠCH VÔI + ĐÈN PHA, không phải laser với cầu disco.
 * ⚠️ Chữ nằm giữa khung: vòng tròn giữa sân đặt THẤP hẳn, khán đài bám mép trên.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var PHAO = 4.4;          // một đợt pháo sáng khán đài: 4,4 giây

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /**
   * Mặt cỏ có vệt cắt: dải ngang sáng tối xen kẽ, DÀY DẦN về phía người xem.
   * ⚠️ Chia đều nhau là mất hết chiều sâu — sân nhìn ra tấm vải kẻ sọc. Khoảng cách phải
   *    giãn theo luỹ thừa thì mới ra phối cảnh.
   */
  function buildPitch(w, h, ct, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var san = h - ct;

    var nen = g.createLinearGradient(0, ct, 0, h);
    nen.addColorStop(0, '#1d6b32');
    nen.addColorStop(0.45, '#17602b');
    nen.addColorStop(1, '#0d3d1b');
    g.fillStyle = nen;
    g.fillRect(0, ct, w, san);

    var n = 11;
    for (i = 0; i < n; i++) {
      var k0 = Math.pow(i / n, 1.7);
      var k1 = Math.pow((i + 1) / n, 1.7);
      if (i % 2 === 0) continue;
      g.fillStyle = 'rgba(255, 255, 255, .085)';
      g.fillRect(0, ct + k0 * san, w, (k1 - k0) * san);
    }

    // sợi cỏ li ti cho mặt sân đỡ phẳng lì
    for (i = 0; i < 4200; i++) {
      var y = ct + Math.pow(rand(), 0.6) * san;
      var dai = (y - ct) / san * h * 0.012 + 1;
      g.strokeStyle = 'rgba(' + (rand() > 0.5 ? '120, 200, 130' : '8, 46, 20') + ', ' + (0.04 + rand() * 0.09) + ')';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(rand() * w, y);
      g.lineTo(rand() * w + (rand() - 0.5) * 2, y - dai);
      g.stroke();
    }
    return c;
  }

  /** Khán đài: khối tối lô nhô, trong có hàng ghế mờ. */
  function buildStand(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var nen = g.createLinearGradient(0, 0, 0, h);
    nen.addColorStop(0, '#07130c');
    nen.addColorStop(0.6, '#0c1f14');
    nen.addColorStop(1, '#122c1b');
    g.fillStyle = nen;
    g.fillRect(0, 0, w, h);
    // hàng ghế: vạch ngang mờ, dày dần xuống dưới
    for (i = 0; i < 16; i++) {
      var k = Math.pow(i / 16, 1.4);
      g.fillStyle = 'rgba(150, 190, 160, ' + (0.03 + k * 0.08) + ')';
      g.fillRect(0, k * h, w, Math.max(1, h * 0.012));
    }
    // khán giả: chấm tối li ti
    for (i = 0; i < 2000; i++) {
      g.fillStyle = 'rgba(0, 0, 0, ' + (0.1 + rand() * 0.3) + ')';
      var r = h * (0.006 + rand() * 0.016);
      g.beginPath();
      g.arc(rand() * w, rand() * h, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  E.define('sn-san-bong', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.ct = s.portrait ? 0.34 : 0.3;          // mép khán đài gặp sân
      s.pitch = buildPitch(Math.round(w), Math.round(h), Math.round(h * s.ct), rand);
      s.standH = Math.round(h * s.ct);
      s.stand = buildStand(Math.round(w), s.standH, rand);

      // đèn pha: hai giàn mỗi bên mép trên
      s.den = [{ x: 0.12 }, { x: 0.34 }, { x: 0.66 }, { x: 0.88 }];

      // flash máy ảnh trên khán đài
      var flash = [];
      var soFlash = Math.round((s.portrait ? 34 : 50) * (0.45 + s.density * 0.55));
      for (i = 0; i < soFlash; i++) {
        flash.push({ x: rand(), y: rand(), chu: 1.6 + rand() * 5.4, pha: rand(), co: 0.5 + rand() * 1.1 });
      }
      s.flash = flash;

      // pháo sáng: vài vị trí trên khán đài, chỉ cháy lúc chuyển cảnh
      var phao = [];
      for (i = 0; i < 5; i++) {
        phao.push({ x: 0.08 + rand() * 0.84, y: 0.2 + rand() * 0.6, tre: rand() * 0.35, mau: rand() > 0.5 ? '255, 110, 60' : '255, 190, 70' });
      }
      s.phao = phao;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var ct = h * s.ct;

      var chay = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / PHAO;
        if (q >= 0 && q < 1) chay = Math.max(chay, Math.sin(q * Math.PI));
      }

      // ── trời đêm sau khán đài ──
      var troi = ctx.createLinearGradient(0, 0, 0, ct);
      troi.addColorStop(0, '#040d08');
      troi.addColorStop(1, '#0a1c11');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, ct);

      // ── khán đài ──
      ctx.drawImage(s.stand, 0, 0, w, s.standH);

      // ── flash máy ảnh ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.flash.length; i++) {
        var f = s.flash[i];
        var p = ((t / f.chu + f.pha) % 1 + 1) % 1;
        // chỉ loé trong 7% đầu mỗi chu kì -> nhấp nháy rời rạc đúng kiểu máy ảnh
        if (p > 0.07) continue;
        var a = (1 - p / 0.07) * (s.quiet ? 0.5 : 1) * (1 + chay * 0.8);
        var fx = f.x * w;
        var fy = f.y * ct;
        var r = u * f.co * (1 + chay * 0.4);
        ctx.globalAlpha = clamp01(a);
        var gg = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * 3);
        gg.addColorStop(0, 'rgba(255, 255, 250, .95)');
        gg.addColorStop(0.35, 'rgba(226, 240, 255, .35)');
        gg.addColorStop(1, 'rgba(200, 226, 255, 0)');
        ctx.fillStyle = gg;
        ctx.fillRect(fx - r * 3, fy - r * 3, r * 6, r * 6);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── pháo sáng khán đài ──
      if (chay > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < s.phao.length; i++) {
          var ph = s.phao[i];
          var k = clamp01((chay - ph.tre) / (1 - ph.tre));
          if (k <= 0.01) continue;
          var px = ph.x * w;
          var py = ph.y * ct;
          var pr = u * 9 * k;
          ctx.globalAlpha = k * (s.quiet ? 0.5 : 0.9);
          var pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
          pg.addColorStop(0, 'rgba(' + ph.mau + ', .9)');
          pg.addColorStop(0.3, 'rgba(' + ph.mau + ', .34)');
          pg.addColorStop(1, 'rgba(' + ph.mau + ', 0)');
          ctx.fillStyle = pg;
          ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      // ── mặt cỏ ──
      ctx.drawImage(s.pitch, 0, 0, w, h);

      /* ── vạch vôi ──
         Vòng tròn giữa sân đặt THẤP hẳn (0,76h) để không vướng chữ ở giữa khung. */
      ctx.save();
      ctx.strokeStyle = 'rgba(238, 248, 236, .5)';
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      // đường biên ngang (gần chân khán đài) — hơi cong theo phối cảnh
      ctx.beginPath();
      ctx.moveTo(0, ct + h * 0.055);
      ctx.quadraticCurveTo(w / 2, ct + h * 0.03, w, ct + h * 0.055);
      ctx.stroke();
      // vòng tròn giữa sân, bẹt theo phối cảnh
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.78, w * (s.portrait ? 0.42 : 0.26), h * 0.1, 0, 0, TAU);
      ctx.stroke();
      // chấm phạt đền giữa vòng tròn
      ctx.fillStyle = 'rgba(238, 248, 236, .5)';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.78, Math.max(2, u * 0.26), 0, TAU);
      ctx.fill();
      // hai vạch dọc chạy về phía xa
      ctx.lineWidth = Math.max(1, u * 0.16);
      ctx.globalAlpha = 0.6;
      for (i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * w * 0.46, h);
        ctx.lineTo(w / 2 + i * w * 0.2, ct + h * 0.06);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── quầng đèn pha hắt xuống sân ──
         Vẽ CỘNG SÁNG, nên phải bọc save/restore — để sót là mọi thứ vẽ sau đều sáng rực. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.den.length; i++) {
        var d = s.den[i];
        var dx = d.x * w;
        var nhay = 0.82 + 0.06 * Math.sin(t * 0.7 + i * 1.9) + chay * 0.25;
        var am = (s.quiet ? 0.4 : 0.85) * nhay;
        ctx.globalAlpha = clamp01(am);
        var cone = ctx.createLinearGradient(0, 0, 0, h);
        cone.addColorStop(0, 'rgba(255, 250, 220, .3)');
        cone.addColorStop(0.42, 'rgba(230, 245, 210, .1)');
        cone.addColorStop(1, 'rgba(200, 236, 190, 0)');
        ctx.fillStyle = cone;
        var loe = w * 0.2;
        ctx.beginPath();
        ctx.moveTo(dx - w * 0.035, 0);
        ctx.lineTo(dx + w * 0.035, 0);
        ctx.lineTo(dx + loe, h);
        ctx.lineTo(dx - loe, h);
        ctx.closePath();
        ctx.fill();
        // bóng đèn: một chấm sáng gắt ở mép trên
        var bg = ctx.createRadialGradient(dx, 0, 0, dx, 0, u * 6);
        bg.addColorStop(0, 'rgba(255, 252, 230, .95)');
        bg.addColorStop(0.3, 'rgba(255, 246, 200, .35)');
        bg.addColorStop(1, 'rgba(255, 240, 180, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(dx - u * 6, -u * 6, u * 12, u * 12);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.18,
        w / 2, h * 0.46, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(2, 12, 7, .72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
