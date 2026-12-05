/*
 * Mẫu sinh nhật "Hồng & Vàng ánh nhũ" — mẫu thứ hai của hạng mục SINH NHẬT (user đặt hàng 2026-10-02).
 *
 * Cố ý NGƯỢC hẳn mẫu "Đen & Vàng kim": nền sáng, mọi thứ BAY LÊN thay vì lơ lửng, nhịp vui tươi chứ không tĩnh.
 *   - nền hồng phấn chuyển hồng đào, quầng nắng ấm ở giữa;
 *   - BÓNG BAY hồng / nhũ vàng / trắng kem bay lên từ đáy khung, đuôi dây lượn sóng;
 *   - BÁNH KEM nhiều tầng ở chân khung, cắm nến lung linh;
 *   - hoa giấy và cánh hoa rơi xoay tít;
 *   - BONG BÓNG xà phòng ánh cầu vồng trôi lên, méo nhẹ như bong bóng thật;
 *   - vệt nhũ vàng lấp lánh rải khắp màn, dải ánh nhũ quét chéo rất chậm.
 *
 * Chuyển cảnh: pháo giấy hồng - nhũ bung ra, nến trên bánh bùng lên và một vòng ánh nhũ lan toả từ giữa màn.
 *
 * ⚠️ Giữa khung để TRỐNG cho chữ: bánh kem bám đáy, bóng bay men theo hai mép, bong bóng cố ý thưa ở giữa.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra giống màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var POP = 3.0;        // pháo giấy bung trong 3 giây
  var RISE = 15;        // một quả bóng bay hết chiều cao màn trong 15 giây

  var PINKS = ['#f6a8c0', '#ef8aae', '#f7c3d4', '#e4749e', '#fbd9e4'];
  var NHU = ['#f0cf86', '#e3b55c', '#f8e6ba'];
  var CREAM = '#fff4ea';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Quả bóng bay tròn, đỉnh tròn thuôn xuống nút thắt. kind 0 = hồng, 1 = nhũ vàng, 2 = trắng kem. */
  function buildBalloon(S, kind) {
    var W = S * 1.5;
    var H = S * 2.1;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var cy = S * 0.95;
    var rx = S * 0.68;
    var ry = S * 0.86;

    function path() {
      g.beginPath();
      g.moveTo(cx, cy + ry);
      g.bezierCurveTo(cx - rx * 0.6, cy + ry * 0.82, cx - rx, cy + ry * 0.16, cx - rx, cy - ry * 0.16);
      g.bezierCurveTo(cx - rx, cy - ry * 0.76, cx - rx * 0.56, cy - ry, cx, cy - ry);
      g.bezierCurveTo(cx + rx * 0.56, cy - ry, cx + rx, cy - ry * 0.76, cx + rx, cy - ry * 0.16);
      g.bezierCurveTo(cx + rx, cy + ry * 0.16, cx + rx * 0.6, cy + ry * 0.82, cx, cy + ry);
      g.closePath();
    }

    var grad = g.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.7, cy + ry);
    if (kind === 1) {
      grad.addColorStop(0, '#fdf0cc');
      grad.addColorStop(0.35, '#f0cf86');
      grad.addColorStop(0.68, '#d2a24c');
      grad.addColorStop(1, '#f8e6ba');
    } else if (kind === 2) {
      grad.addColorStop(0, '#fffaf5');
      grad.addColorStop(0.5, '#ffeadf');
      grad.addColorStop(1, '#f6cfc0');
    } else {
      grad.addColorStop(0, '#fcd4e1');
      grad.addColorStop(0.38, '#f08fb2');
      grad.addColorStop(0.72, '#dd6690');
      grad.addColorStop(1, '#f8b9cd');
    }
    path();
    g.fillStyle = grad;
    g.fill();

    // bóng loáng
    g.save();
    g.globalCompositeOperation = 'lighter';
    var hi = g.createRadialGradient(cx - rx * 0.34, cy - ry * 0.44, 0, cx - rx * 0.34, cy - ry * 0.44, rx * 0.62);
    hi.addColorStop(0, 'rgba(255, 255, 255, .72)');
    hi.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = hi;
    g.beginPath();
    g.arc(cx - rx * 0.34, cy - ry * 0.44, rx * 0.62, 0, TAU);
    g.fill();
    g.restore();

    // nút thắt
    g.fillStyle = kind === 1 ? '#c99a3e' : (kind === 2 ? '#e8bfae' : '#d9638d');
    g.beginPath();
    g.moveTo(cx - S * 0.09, cy + ry);
    g.lineTo(cx + S * 0.09, cy + ry);
    g.lineTo(cx, cy + ry + S * 0.14);
    g.closePath();
    g.fill();
    return { img: c, knot: [cx, cy + ry + S * 0.13] };
  }

  /** Bánh kem ba tầng: kem trắng, viền hồng, chấm nhũ; nến cắm trên cùng do draw() thắp. */
  function buildCake(S) {
    var W = S * 3.4;
    var H = S * 2.8;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var base = H;
    var tiers = [
      { w: S * 3.0, h: S * 0.9 },
      { w: S * 2.2, h: S * 0.78 },
      { w: S * 1.5, h: S * 0.66 }
    ];
    var y = base;
    for (var i = 0; i < tiers.length; i++) {
      var tr = tiers[i];
      var body = g.createLinearGradient(cx - tr.w / 2, 0, cx + tr.w / 2, 0);
      body.addColorStop(0, '#f3c7b6');
      body.addColorStop(0.3, '#fff6ee');
      body.addColorStop(0.72, '#ffeadf');
      body.addColorStop(1, '#eab8a4');
      g.fillStyle = body;
      g.beginPath();
      g.moveTo(cx - tr.w / 2, y);
      g.lineTo(cx - tr.w / 2, y - tr.h + S * 0.1);
      g.quadraticCurveTo(cx, y - tr.h - S * 0.08, cx + tr.w / 2, y - tr.h + S * 0.1);
      g.lineTo(cx + tr.w / 2, y);
      g.closePath();
      g.fill();
      // kem chảy viền trên
      g.fillStyle = PINKS[2];
      for (var d = 0; d <= 10; d++) {
        var dx = cx - tr.w / 2 + (tr.w * d) / 10;
        var dh = S * (0.12 + ((d * 7) % 5) * 0.035);
        g.beginPath();
        g.arc(dx, y - tr.h + S * 0.12, S * 0.13, 0, TAU);
        g.fill();
        g.fillRect(dx - S * 0.13, y - tr.h + S * 0.12, S * 0.26, dh);
      }
      // chấm nhũ vàng trên thân
      for (var k = 0; k < 7; k++) {
        g.fillStyle = NHU[k % NHU.length];
        g.beginPath();
        g.arc(cx - tr.w * 0.4 + (tr.w * 0.8 * k) / 6, y - tr.h * 0.45, S * 0.06, 0, TAU);
        g.fill();
      }
      y -= tr.h;
    }
    return { img: c, top: [cx, y + S * 0.08] };
  }

  /** Cánh hoa: hình giọt cong, có gân mảnh. */
  function buildPetal(S, color) {
    var c = E.makeCanvas(S * 1.6, S * 1.1);
    var g = c.getContext('2d');
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(S * 0.06, S * 0.55);
    g.bezierCurveTo(S * 0.4, S * 0.02, S * 1.2, S * 0.08, S * 1.54, S * 0.5);
    g.bezierCurveTo(S * 1.2, S * 1.02, S * 0.4, S * 1.08, S * 0.06, S * 0.55);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(190, 90, 125, .3)';
    g.lineWidth = Math.max(0.8, S * 0.04);
    g.beginPath();
    g.moveTo(S * 0.12, S * 0.55);
    g.quadraticCurveTo(S * 0.8, S * 0.42, S * 1.48, S * 0.5);
    g.stroke();
    return c;
  }

  /** Mảnh pháo giấy / hoa giấy. */
  function buildConfetti(S, color) {
    var c = E.makeCanvas(S * 1.6, S * 0.7);
    var g = c.getContext('2d');
    g.fillStyle = color;
    g.fillRect(0, 0, S * 1.6, S * 0.7);
    g.fillStyle = 'rgba(255, 255, 255, .45)';
    g.fillRect(0, 0, S * 1.6, S * 0.22);
    return c;
  }

  /** Bong bóng xà phòng: vành mỏng ánh cầu vồng + hai đốm sáng. */
  function buildBubble(S) {
    var c = E.makeCanvas(S * 2, S * 2);
    var g = c.getContext('2d');
    var r = S * 0.92;
    var ring = g.createRadialGradient(S, S, r * 0.62, S, S, r);
    ring.addColorStop(0, 'rgba(255, 255, 255, 0)');
    ring.addColorStop(0.55, 'rgba(255, 214, 236, .22)');
    ring.addColorStop(0.78, 'rgba(198, 232, 255, .34)');
    ring.addColorStop(0.92, 'rgba(255, 246, 198, .4)');
    ring.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = ring;
    g.beginPath();
    g.arc(S, S, r, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .8)';
    g.beginPath();
    g.ellipse(S - r * 0.36, S - r * 0.42, r * 0.17, r * 0.11, -0.6, 0, TAU);
    g.fill();
    g.globalAlpha = 0.45;
    g.beginPath();
    g.arc(S + r * 0.42, S + r * 0.3, r * 0.07, 0, TAU);
    g.fill();
    return c;
  }

  // ── Nền tĩnh ──────────────────────────────────────────────────────────────

  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, w * 0.35, h);
    sky.addColorStop(0, '#fde9f1');
    sky.addColorStop(0.42, '#fcdfe8');
    sky.addColorStop(0.72, '#fbd2d8');
    sky.addColorStop(1, '#f7c3c6');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    // quầng nắng ấm giữa khung — chỗ đặt chữ phải sáng và sạch
    var warm = g.createRadialGradient(w / 2, h * 0.44, 0, w / 2, h * 0.44, Math.max(w, h) * 0.62);
    warm.addColorStop(0, 'rgba(255, 250, 236, .88)');
    warm.addColorStop(0.42, 'rgba(255, 244, 224, .42)');
    warm.addColorStop(1, 'rgba(255, 238, 212, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, h);
    // ánh nhũ hắt từ góc trên phải
    var sheen = g.createLinearGradient(w, 0, w * 0.3, h * 0.7);
    sheen.addColorStop(0, 'rgba(255, 228, 170, .3)');
    sheen.addColorStop(1, 'rgba(255, 228, 170, 0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, h);
    return c;
  }

  // ── Khai báo mẫu ──────────────────────────────────────────────────────────

  E.define('sn-hong-nhu', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.base = buildBase(s);
      s.glow = E.glow(128, [
        [0, 'rgba(255, 232, 170, .95)'],
        [0.3, 'rgba(255, 198, 120, .4)'],
        [1, 'rgba(255, 180, 110, 0)']
      ]);
      s.spark = E.glow(24, [[0, 'rgba(255, 252, 240, 1)'], [0.35, 'rgba(250, 226, 162, .55)'], [1, 'rgba(244, 206, 130, 0)']]);
      s.ringGlow = E.glow(256, [
        [0, 'rgba(255, 236, 190, 0)'],
        [0.72, 'rgba(255, 228, 168, .32)'],
        [0.9, 'rgba(255, 214, 234, .4)'],
        [1, 'rgba(255, 214, 234, 0)']
      ]);

      /* Bóng bay BAY LÊN: mỗi quả một làn riêng, men theo hai mép để chừa giữa khung cho chữ.
         Vị trí tính từ t nên tua hay lặp lại vẫn ra đúng một cảnh. */
      // ⚠️ buildBalloon trả về { img, knot } — phải lấy .img, đưa cả object cho drawImage là lỗi
      //    "The provided value is not of type ... HTMLCanvasElement". Mẫu này vẽ dây riêng nên không cần knot.
      s.balloonImgs = [0, 1, 2].map(function (k) { return buildBalloon(u * (P ? 3.4 : 3.9), k).img; });
      s.balloons = [];
      var bn = Math.round((P ? 7 : 9) * s.density);
      for (i = 0; i < bn; i++) {
        var side = i % 2 ? 1 : -1;
        var lane = rand();
        s.balloons.push({
          img: i % 3,
          // 0,04..0,3 bên trái và 0,7..0,96 bên phải -> giữa khung trống
          x: side < 0 ? w * (0.04 + lane * 0.26) : w * (0.7 + lane * 0.26),
          off: rand(),
          cyc: RISE * (0.8 + rand() * 0.6),
          sc: 0.68 + rand() * 0.6,
          sway: u * (1.4 + rand() * 3),
          sp: 0.3 + rand() * 0.45,
          ph: rand() * TAU
        });
      }

      // Bánh kem ở chân khung
      var cake = buildCake(u * (P ? 4.2 : 4.8));
      s.cake = cake.img;
      s.cakeW = cake.img.width;
      s.cakeH = cake.img.height;
      s.cakeX = w * 0.5;
      s.cakeY = h * (P ? 1.0 : 1.005);
      // ba cây nến trên tầng trên cùng
      s.cakeTop = [s.cakeX + (cake.top[0] - s.cakeW / 2), s.cakeY - s.cakeH + cake.top[1]];
      s.candles = [-1, 0, 1].map(function (k) {
        return { dx: k * u * 1.5, h: u * (2.1 + (k === 0 ? 0.5 : 0)), ph: (k + 1) * 1.3 };
      });

      // Hoa giấy + cánh hoa rơi
      s.petals = [PINKS[0], PINKS[2], PINKS[4], CREAM].map(function (col) { return buildPetal(u * 1.25, col); });
      s.confetti = PINKS.concat(NHU, [CREAM]).map(function (col) { return buildConfetti(u * 0.7, col); });
      var fn = Math.round((P ? 34 : 46) * s.density);
      s.falling = [];
      for (i = 0; i < fn; i++) {
        var depth = rand();
        s.falling.push({
          petal: rand() < 0.55,
          img: (rand() * 4) | 0,
          x0: rand(),
          y0: rand(),
          size: u * (0.95 + depth * 1.9),
          fall: u * (2 + depth * 3.4),
          drift: u * (1.6 + rand() * 3.4),
          dsp: 0.3 + rand() * 0.5,
          spin: 0.7 + rand() * 2,
          tilt: rand() * TAU,
          alpha: 0.55 + depth * 0.45,
          depth: depth
        });
      }

      // Bong bóng xà phòng trôi lên
      s.bubble = buildBubble(u * 2.6);
      var pn = Math.round((P ? 10 : 14) * s.density);
      s.bubbles = [];
      for (i = 0; i < pn; i++) {
        s.bubbles.push({
          x0: rand(),
          off: rand(),
          cyc: 11 + rand() * 9,
          sc: 0.35 + rand() * 0.9,
          sway: u * (1.6 + rand() * 4),
          sp: 0.25 + rand() * 0.5,
          ph: rand() * TAU
        });
      }

      // Vệt nhũ lấp lánh rải khắp màn
      var tn = Math.round((P ? 30 : 42) * s.density);
      s.glint = [];
      for (i = 0; i < tn; i++) {
        s.glint.push({ x: rand(), y: rand(), r: u * (0.1 + rand() * 0.3), sp: 0.9 + rand() * 2.4, ph: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── mốc chuyển cảnh ──
      var pops = [];
      var pulse = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / POP;
        if (q >= 0 && q < 1) {
          pops.push({ q: q, seed: Math.round(ev.drops[i] * 7) });
          pulse = Math.max(pulse, Math.sin(Math.PI * Math.min(1, q * 3.2)) * (1 - q));
        }
      }
      pulse *= s.burst;

      // ── dải ánh nhũ quét chéo rất chậm ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var sweep = wrap(t / 17, 1) * (w + h) * 1.4 - h * 0.7;
      var sg = ctx.createLinearGradient(sweep - u * 10, 0, sweep + u * 10, h);
      sg.addColorStop(0, 'rgba(255, 236, 184, 0)');
      sg.addColorStop(0.5, 'rgba(255, 238, 190, ' + (0.16 + pulse * 0.2).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(255, 236, 184, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // ── bong bóng xà phòng trôi lên ──
      var bz = s.bubble.width;
      for (i = 0; i < s.bubbles.length; i++) {
        var bb = s.bubbles[i];
        var k = wrap(t / bb.cyc + bb.off, 1);
        var by = h * 1.08 - k * h * 1.2;
        var bx = bb.x0 * w + Math.sin(t * bb.sp + bb.ph) * bb.sway;
        var bs = bz * bb.sc;
        // méo nhẹ như bong bóng thật
        var sx = 1 + 0.07 * Math.sin(t * 1.9 + bb.ph);
        ctx.save();
        ctx.globalAlpha = Math.sin(Math.PI * E.clamp01(k)) * 1.15;
        ctx.translate(bx, by);
        ctx.scale(sx, 2 - sx);
        ctx.drawImage(s.bubble, -bs / 2, -bs / 2, bs, bs);
        ctx.restore();
      }

      // ── bóng bay lên, dây lượn sóng phía sau ──
      for (i = 0; i < s.balloons.length; i++) {
        var b = s.balloons[i];
        var kk = wrap(t / b.cyc + b.off, 1);
        var img = s.balloonImgs[b.img];
        var bw = img.width * b.sc;
        var bh = img.height * b.sc;
        var byy = h * 1.12 - kk * h * 1.3;
        var bxx = b.x + Math.sin(t * b.sp + b.ph) * b.sway * (1 + pulse * 1.6);
        if (byy < -bh) continue;
        // dây: đường cong lượn kéo xuống dưới quả bóng
        ctx.save();
        ctx.strokeStyle = 'rgba(214, 140, 170, .45)';
        ctx.lineWidth = Math.max(1, u * 0.06);
        ctx.beginPath();
        ctx.moveTo(bxx, byy + bh * 0.46);
        for (var q2 = 1; q2 <= 6; q2++) {
          var ky = byy + bh * 0.46 + (u * 1.7 * q2);
          ctx.lineTo(bxx + Math.sin(t * 1.6 + b.ph + q2 * 0.8) * u * 0.55 * q2 * 0.4, ky);
        }
        ctx.stroke();
        ctx.globalAlpha = Math.min(1, (1 - kk) * 4);
        ctx.translate(bxx, byy);
        ctx.rotate(Math.sin(t * b.sp * 0.8 + b.ph) * 0.1);
        ctx.drawImage(img, -bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }

      // ── bánh kem + nến ──
      ctx.drawImage(s.cake, s.cakeX - s.cakeW / 2, s.cakeY - s.cakeH, s.cakeW, s.cakeH);
      for (i = 0; i < s.candles.length; i++) {
        var cd = s.candles[i];
        var cxp = s.cakeTop[0] + cd.dx;
        var cyp = s.cakeTop[1];
        // thân nến
        ctx.fillStyle = i % 2 ? '#f49ab8' : '#fff3e6';
        ctx.fillRect(cxp - u * 0.13, cyp - cd.h, u * 0.26, cd.h);
        ctx.fillStyle = 'rgba(190, 120, 150, .5)';
        ctx.fillRect(cxp - u * 0.13, cyp - cd.h * 0.62, u * 0.26, u * 0.1);
        // ngọn lửa
        var flick = 0.78 + 0.22 * Math.sin(t * (7 + i * 1.6) + cd.ph) + pulse * 0.7;
        var lean = Math.sin(t * (3.4 + i) + cd.ph) * u * 0.1;
        var topY = cyp - cd.h;
        var fh = u * 0.72 * flick;
        var fw = u * 0.28;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Ba cây nến sát nhau: quầng to quá là chồng lên nhau thành một vệt trắng, không còn thấy ngọn lửa
        var gz = fh * 5.5;
        ctx.globalAlpha = 0.38 * flick;
        ctx.drawImage(s.glow, cxp - gz / 2, topY - gz / 2, gz, gz);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(255, 176, 70, .92)';
        ctx.beginPath();
        ctx.moveTo(cxp, topY - fh);
        ctx.quadraticCurveTo(cxp + fw, topY - fh * 0.3, cxp + lean, topY);
        ctx.quadraticCurveTo(cxp - fw, topY - fh * 0.3, cxp, topY - fh);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 250, 220, .95)';
        ctx.beginPath();
        ctx.moveTo(cxp, topY - fh * 0.6);
        ctx.quadraticCurveTo(cxp + fw * 0.45, topY - fh * 0.18, cxp + lean * 0.6, topY - fh * 0.02);
        ctx.quadraticCurveTo(cxp - fw * 0.45, topY - fh * 0.18, cxp, topY - fh * 0.6);
        ctx.fill();
        ctx.restore();
      }

      // ── hoa giấy + cánh hoa rơi ──
      var windX = 0;
      for (i = 0; i < pops.length; i++) {
        windX += Math.sin(Math.PI * Math.min(1, pops[i].q * 1.3)) * u * 14 * s.burst;
      }
      ctx.save();
      for (i = 0; i < s.falling.length; i++) {
        var f = s.falling[i];
        var fy = wrap(f.y0 * (h + u * 8) + t * f.fall, h + u * 10) - u * 5;
        var fx = wrap(f.x0 * w + Math.sin(t * f.dsp + f.tilt) * f.drift + windX, w + u * 10) - u * 5;
        if (s.quiet && f.depth > 0.45 && fx > w * 0.2 && fx < w * 0.8 && fy > h * 0.18 && fy < h * 0.74) continue;
        var spin = t * f.spin + f.tilt;
        var flip = Math.cos(spin);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(spin * 0.5) * 0.9);
        ctx.globalAlpha = f.alpha * (0.45 + 0.55 * Math.abs(flip));
        var img2 = f.petal ? s.petals[f.img] : s.confetti[f.img % s.confetti.length];
        var iw = f.size * (f.petal ? 1.6 : 1.6) * Math.max(0.12, Math.abs(flip));
        var ih = f.size * (f.petal ? 1.1 : 0.7);
        ctx.drawImage(img2, -iw / 2, -ih / 2, iw, ih);
        ctx.restore();
      }
      ctx.restore();

      // ── vệt nhũ lấp lánh ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var gn = Math.round(s.glint.length * ev.detail);
      for (i = 0; i < gn; i++) {
        var gl = s.glint[i];
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * gl.sp + gl.ph), 4) * (0.8 + pulse * 0.4);
        if (a < 0.05) continue;
        ctx.globalAlpha = a;
        var gz2 = gl.r * 8;
        ctx.drawImage(s.spark, gl.x * w - gz2 / 2, gl.y * h - gz2 / 2, gz2, gz2);
      }
      ctx.restore();

      // ── chuyển cảnh: vòng ánh nhũ lan ra + pháo giấy bung ──
      for (i = 0; i < pops.length; i++) {
        var pp = pops[i];
        var rq = easeOut4(pp.q * 1.4);
        var rz = rq * Math.max(w, h) * 1.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - rq) * 0.75 * s.burst;
        ctx.drawImage(s.ringGlow, w / 2 - rz / 2, h * 0.46 - rz / 2, rz, rz);
        ctx.restore();

        var n = Math.round(70 * ev.detail * s.density);
        var g2 = u * 16;
        ctx.save();
        for (var k3 = 0; k3 < n; k3++) {
          var hz = E.hash2(pp.seed, k3);
          var hz2 = E.hash2(pp.seed + 13, k3);
          var ang = hz * TAU;
          var spd = u * (12 + hz2 * 26);
          var tt = pp.q * POP;
          var px = w / 2 + Math.cos(ang) * spd * tt;
          var py = h * 0.46 + Math.sin(ang) * spd * tt + 0.5 * g2 * tt * tt;
          if (py > h + u * 2) continue;
          var sz = u * (0.5 + hz2 * 0.7);
          var spin2 = tt * (3 + hz * 6) + hz2 * 9;
          var flip2 = Math.cos(spin2);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(spin2 * 0.35);
          ctx.globalAlpha = Math.min(1, (1 - pp.q) * 1.8) * s.burst;
          var cwid = sz * 1.6 * Math.max(0.1, Math.abs(flip2));
          ctx.drawImage(s.confetti[(hz * s.confetti.length) | 0], -cwid / 2, -sz * 0.35, cwid, sz * 0.7);
          ctx.restore();
        }
        ctx.restore();
      }

      // ── viền trong mờ cho khung gọn lại ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.26, w / 2, h * 0.46, Math.max(w, h) * 0.74);
        vgr.addColorStop(0, 'rgba(216, 128, 158, 0)');
        vgr.addColorStop(0.68, 'rgba(216, 128, 158, .1)');
        vgr.addColorStop(1, 'rgba(198, 104, 136, .32)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
