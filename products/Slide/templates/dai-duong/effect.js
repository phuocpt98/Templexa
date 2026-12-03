/*
 * Mẫu cưới "Đại dương" (dai-duong) — user đặt hàng 2026-10-07.
 *
 * Nét riêng: NHÌN TỪ DƯỚI MẶT NƯỚC lên. Mặt nước gợn sáng ở mép trên, từ đó buông xuống những CỘT
 * NẮNG rộng lay động; bọt khí nổi lên thành chuỗi; vài ĐÀN CÁ nhỏ lướt ngang; đáy khung là rặng
 * san hô và rong biển in bóng; khắp màn là bụi biển li ti trôi lững lờ.
 *
 * ⚠️ Khác hẳn `bai-bien` (trên mặt nước, hoàng hôn, có bờ) và `bien-anh-kim` (biển hạt vàng).
 *    Mẫu này ở DƯỚI NƯỚC — nếu thấy mình đang vẽ chân trời là đi nhầm mẫu.
 * ⚠️ Chữ nằm giữa khung: cột nắng né hai bên, đàn cá bơi ở nửa trên và sát đáy.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var LUOT = 3.6;          // một đàn cá lướt hết màn + loạt bọt: 3,6 giây

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrap(v) { return ((v % 1) + 1) % 1; }

  /** Một con cá nhìn nghiêng: thân thoi + đuôi chẻ. Vẽ bóng nên chỉ cần hình. */
  function buildFish(px) {
    var c = E.makeCanvas(px, Math.round(px * 0.5));
    var g = c.getContext('2d');
    var w = px;
    var h = px * 0.5;
    g.fillStyle = '#000';
    g.beginPath();
    g.moveTo(w * 0.98, h * 0.5);
    g.quadraticCurveTo(w * 0.6, h * 0.1, w * 0.3, h * 0.46);
    g.quadraticCurveTo(w * 0.6, h * 0.9, w * 0.98, h * 0.5);
    g.closePath();
    g.fill();
    // đuôi chẻ
    g.beginPath();
    g.moveTo(w * 0.32, h * 0.46);
    g.lineTo(w * 0.02, h * 0.14);
    g.lineTo(w * 0.14, h * 0.5);
    g.lineTo(w * 0.02, h * 0.86);
    g.closePath();
    g.fill();
    // vây lưng
    g.beginPath();
    g.moveTo(w * 0.62, h * 0.26);
    g.quadraticCurveTo(w * 0.52, h * 0.02, w * 0.4, h * 0.36);
    g.closePath();
    g.fill();
    return c;
  }

  /** Rặng san hô / rong biển in bóng ở đáy khung. */
  function buildReef(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var j;
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
    g.lineCap = 'round';

    // nền đáy lô nhô
    g.beginPath();
    g.moveTo(0, h);
    for (i = 0; i <= 30; i++) {
      var k = i / 30;
      g.lineTo(k * w, h * (0.62 + Math.sin(k * 7.3) * 0.12 + Math.sin(k * 19.1) * 0.05));
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();

    /* ⚠️ Rong biển kẻ bằng NÉT đều một bề ngang thì ra mấy cái QUE cắm xuống đáy. Rong là DẢI LÁ:
       bản rộng ở giữa, thon về hai đầu, và uốn lượn hẳn. Vẽ bằng hai đường cong rồi tô kín. */
    for (i = 0; i < 30; i++) {
      var rx = rand() * w;
      var cao = h * (0.34 + rand() * 0.72);
      var ban = h * (0.016 + rand() * 0.03);
      var cong = (rand() - 0.5) * h * 0.22;
      var tr = [];
      var du = [];
      for (j = 0; j <= 9; j++) {
        var kk = j / 9;
        var cx2 = rx + Math.sin(kk * 2.6 + rand() * 0.05) * cong * kk;
        var cy2 = h - cao * kk;
        var bb = ban * Math.sin(Math.pow(kk, 0.55) * Math.PI) + h * 0.002;
        tr.push([cx2 - bb, cy2]);
        du.push([cx2 + bb, cy2]);
      }
      g.beginPath();
      g.moveTo(tr[0][0], tr[0][1]);
      for (j = 1; j < tr.length; j++) g.lineTo(tr[j][0], tr[j][1]);
      for (j = du.length - 1; j >= 0; j--) g.lineTo(du[j][0], du[j][1]);
      g.closePath();
      g.fill();
    }

    // san hô cành: chạc ba, đầu cành tròn mập
    for (i = 0; i < 11; i++) {
      var cx = rand() * w;
      var ch = h * (0.24 + rand() * 0.4);
      g.lineWidth = h * 0.045;
      g.beginPath();
      g.moveTo(cx, h);
      g.lineTo(cx + (rand() - 0.5) * h * 0.06, h - ch);
      g.stroke();
      for (j = -1; j <= 1; j += 2) {
        g.lineWidth = h * 0.032;
        g.beginPath();
        g.moveTo(cx, h - ch * 0.5);
        g.quadraticCurveTo(cx + j * h * 0.11, h - ch * 0.78, cx + j * h * 0.15, h - ch * 1.12);
        g.stroke();
        g.lineWidth = h * 0.022;
        g.beginPath();
        g.moveTo(cx + j * h * 0.06, h - ch * 0.72);
        g.quadraticCurveTo(cx + j * h * 0.2, h - ch * 0.9, cx + j * h * 0.26, h - ch * 0.8);
        g.stroke();
      }
    }

    // san hô quạt: rẻ quạt nan mảnh, đứng rải rác
    for (i = 0; i < 5; i++) {
      var qx = rand() * w;
      var qr = h * (0.18 + rand() * 0.22);
      g.lineWidth = h * 0.009;
      for (j = 0; j < 11; j++) {
        var qg = -Math.PI / 2 + (j / 10 - 0.5) * 1.5;
        g.beginPath();
        g.moveTo(qx, h - h * 0.06);
        g.quadraticCurveTo(qx + Math.cos(qg) * qr * 0.5, h - h * 0.06 + Math.sin(qg) * qr * 0.5,
          qx + Math.cos(qg) * qr, h - h * 0.06 + Math.sin(qg) * qr);
        g.stroke();
      }
    }
    return c;
  }

  E.define('dai-duong', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var j;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.fish = buildFish(Math.round(Math.min(w, h) * 0.07));
      s.reefH = Math.round(h * 0.26);
      s.reef = buildReef(Math.round(w), s.reefH, rand);

      /* Cột nắng: né dải giữa (chữ nằm ở đó). Hai cột lớn hai bên + hai cột mảnh ngoài rìa. */
      s.cot = [
        { x: 0.17, rong: 0.1, nghieng: 0.16, mo: 0.5, sp: 0.21, pha: 0.0 },
        { x: 0.31, rong: 0.06, nghieng: 0.2, mo: 0.3, sp: 0.3, pha: 1.7 },
        { x: 0.7, rong: 0.085, nghieng: -0.17, mo: 0.44, sp: 0.25, pha: 3.1 },
        { x: 0.86, rong: 0.055, nghieng: -0.22, mo: 0.28, sp: 0.34, pha: 4.6 }
      ];

      // bọt khí: đi theo chuỗi, mỗi chuỗi một gốc
      var bot = [];
      var soChuoi = s.portrait ? 5 : 7;
      for (i = 0; i < soChuoi; i++) {
        var gx = 0.06 + rand() * 0.88;
        var soHat = Math.round((5 + rand() * 7) * (0.5 + s.density * 0.5));
        for (j = 0; j < soHat; j++) {
          bot.push({
            x: gx + (rand() - 0.5) * 0.03,
            pha: rand(),
            toc: 0.05 + rand() * 0.08,
            r: 0.12 + rand() * 0.4,
            bien: 0.004 + rand() * 0.012,
            mo: 0.25 + rand() * 0.5
          });
        }
      }
      s.bot = bot;

      // bụi biển
      var bui = [];
      var soBui = Math.round((s.portrait ? 60 : 90) * (0.4 + s.density * 0.6));
      for (i = 0; i < soBui; i++) {
        bui.push({ x: rand(), y: rand(), r: 0.06 + rand() * 0.22, sp: 0.004 + rand() * 0.012, pha: rand() * TAU, mo: 0.12 + rand() * 0.3 });
      }
      s.bui = bui;

      /* Đàn cá: mỗi đàn một "làn" riêng. Làn nằm ở nửa trên hoặc sát đáy để tránh dải chữ. */
      var dan = [];
      for (i = 0; i < 4; i++) {
        var tren = i < 2;
        dan.push({
          y: tren ? 0.12 + rand() * 0.2 : 0.74 + rand() * 0.14,
          toc: (0.045 + rand() * 0.05) * (rand() > 0.5 ? 1 : -1),
          pha: rand(),
          co: 0.7 + rand() * 0.8,
          so: Math.round((5 + rand() * 7) * (0.5 + s.density * 0.5)),
          tan: 0.03 + rand() * 0.05
        });
      }
      s.dan = dan;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var j;

      var luot = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / LUOT;
        if (q >= 0 && q < 1) luot = Math.max(luot, Math.sin(q * Math.PI));
      }

      // ── khối nước ──
      var nuoc = ctx.createLinearGradient(0, 0, 0, h);
      nuoc.addColorStop(0, '#2a7fa8');
      nuoc.addColorStop(0.16, '#1a5c86');
      nuoc.addColorStop(0.5, '#0c3660');
      nuoc.addColorStop(0.82, '#061f3e');
      nuoc.addColorStop(1, '#03122a');
      ctx.fillStyle = nuoc;
      ctx.fillRect(0, 0, w, h);

      /* ── mặt nước gợn ở mép trên ──
         Vẽ mấy đường cong sáng chồng nhau, mỗi đường một nhịp — ra vân nước lăn tăn. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var matH = h * 0.1;
      for (i = 0; i < 5; i++) {
        var a = (0.1 - i * 0.015) * (s.quiet ? 0.6 : 1);
        if (a <= 0.005) continue;
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(190, 240, 255, 1)';
        ctx.lineWidth = Math.max(1, u * (0.5 - i * 0.07));
        ctx.beginPath();
        for (j = 0; j <= 40; j++) {
          var kx = j / 40;
          var yy = matH * (0.25 + i * 0.16)
            + Math.sin(kx * (5 + i * 2.6) + t * (0.7 + i * 0.3)) * u * (1.3 - i * 0.14)
            + Math.sin(kx * (13 + i * 3) - t * (0.5 + i * 0.2)) * u * 0.5;
          if (j === 0) ctx.moveTo(kx * w, yy); else ctx.lineTo(kx * w, yy);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── cột nắng ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.cot.length; i++) {
        var c = s.cot[i];
        var lac = Math.sin(t * c.sp + c.pha) * 0.035;
        var x0 = (c.x + lac) * w;
        var x1 = (c.x + c.nghieng + lac * 2.2) * w;
        var rong = c.rong * w * (1 + 0.1 * Math.sin(t * c.sp * 1.7 + c.pha));
        var am = c.mo * (0.6 + 0.25 * Math.sin(t * 0.4 + c.pha)) * (s.quiet ? 0.5 : 1) * (1 + luot * 0.25);
        ctx.globalAlpha = clamp01(am);
        // dọc: sáng ở mặt nước, tắt dần xuống sâu
        var doc = ctx.createLinearGradient(0, 0, 0, h * 0.92);
        doc.addColorStop(0, 'rgba(178, 232, 255, .5)');
        doc.addColorStop(0.45, 'rgba(140, 206, 240, .18)');
        doc.addColorStop(1, 'rgba(120, 190, 230, 0)');
        ctx.fillStyle = doc;
        ctx.beginPath();
        ctx.moveTo(x0 - rong / 2, 0);
        ctx.lineTo(x0 + rong / 2, 0);
        ctx.lineTo(x1 + rong * 1.25, h * 0.92);
        ctx.lineTo(x1 - rong * 1.25, h * 0.92);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── bụi biển ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var by = wrap(b.y - t * b.sp) * h;
        var bx = (b.x + Math.sin(t * 0.2 + b.pha) * 0.006) * w;
        ctx.globalAlpha = b.mo * (0.5 + 0.5 * Math.sin(t * 0.8 + b.pha));
        ctx.fillStyle = 'rgba(206, 236, 252, 1)';
        ctx.beginPath();
        ctx.arc(bx, by, b.r * u, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── đàn cá ──
      ctx.save();
      ctx.globalAlpha = 0.5;
      for (i = 0; i < s.dan.length; i++) {
        var dn = s.dan[i];
        var goc = wrap(dn.pha + t * Math.abs(dn.toc) * (1 + luot * 0.5));
        var huong = dn.toc > 0 ? 1 : -1;
        for (j = 0; j < dn.so; j++) {
          var lech = j * dn.tan;
          var p = wrap(goc - lech) * 1.3 - 0.15;
          var fx = (huong > 0 ? p : 1 - p) * w;
          var fy = (dn.y + Math.sin(t * 0.9 + j * 0.7 + i) * 0.012 + (j % 3 - 1) * 0.016) * h;
          var fw = s.fish.width * dn.co * (0.78 + (j % 3) * 0.15);
          var fh = s.fish.height * dn.co * (0.78 + (j % 3) * 0.15);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.scale(huong, 1);
          ctx.rotate(Math.sin(t * 1.6 + j) * 0.09);
          ctx.drawImage(s.fish, -fw / 2, -fh / 2, fw, fh);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── bọt khí ──
      ctx.save();
      for (i = 0; i < s.bot.length; i++) {
        var bb = s.bot[i];
        var bp = wrap(bb.pha + t * bb.toc * (1 + luot * 0.4));
        var bxx = (bb.x + Math.sin(bp * TAU * 2.2 + bb.pha * 6) * bb.bien) * w;
        var byy = (1.04 - bp * 1.1) * h;
        var br = bb.r * u * (0.8 + bp * 0.5);
        var ba = bb.mo * Math.sin(bp * Math.PI) * (s.quiet ? 0.6 : 1);
        if (ba <= 0.01) continue;
        ctx.globalAlpha = clamp01(ba);
        ctx.strokeStyle = 'rgba(206, 242, 255, .85)';
        ctx.lineWidth = Math.max(1, br * 0.3);
        ctx.beginPath();
        ctx.arc(bxx, byy, br, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = 'rgba(226, 248, 255, .18)';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── rặng san hô đáy khung, lay rất nhẹ ──
      ctx.save();
      ctx.globalAlpha = 0.82;
      var nghieng = Math.sin(t * 0.3) * u * 0.5;
      ctx.drawImage(s.reef, nghieng * 0.4, h - s.reefH, w, s.reefH);
      ctx.restore();

      // ── tối bốn mép ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.2,
        w / 2, h * 0.48, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(1, 12, 28, .7)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
