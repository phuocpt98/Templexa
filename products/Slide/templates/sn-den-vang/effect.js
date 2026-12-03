/*
 * Mẫu sinh nhật "Đen & Vàng kim sang trọng" — mẫu mở đầu hạng mục SINH NHẬT (user đặt hàng 2026-10-02).
 *
 * Nền đen tuyền, mọi thứ trang trí đều là vàng ánh kim:
 *   - khung viền vàng đôi có hoa văn bốn góc, vệt sáng kim loại chạy quanh khung;
 *   - hai chùm BÓNG BAY vàng / đen / vàng trong suốt rắc kim tuyến, lơ lửng đung đưa, có dây cong mềm;
 *   - dải RUY BĂNG kim tuyến thả từ mép trên xuống, uốn lượn như lá kim loại;
 *   - hàng NẾN dưới chân khung, ngọn lửa lay và hắt quầng ấm;
 *   - bụi vàng bay lên, đốm sáng lấp lánh rải rác.
 *
 * Chuyển cảnh: pháo giấy vàng bung ra từ giữa màn, bóng bay dập dềnh mạnh một nhịp, nến bùng lên và cả khung viền
 * loé sáng chạy một vòng.
 *
 * ⚠️ Giữa khung phải để TRỐNG cho chữ: bóng bay nằm hai mép, ruy băng bám mép trên, nến bám mép dưới.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra giống màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;       // quãng chuyển cảnh của khung chung (chữ cảnh mới hiện ở 72% quãng này)
  var POP = 3.0;        // pháo giấy bung trong 3 giây rồi rơi hết
  var SWEEP = 11;       // cứ 11 giây vệt sáng kim loại chạy quanh khung một vòng

  var GOLD = ['#f7e3a1', '#e8c86a', '#c9a23c', '#a8801f'];
  var GOLD_LINE = 'rgba(226, 194, 112, ';
  var DARK = '#0b0a09';

  function withAlpha(c, a) {
    var p = c.slice(c.indexOf('(') + 1, c.lastIndexOf(')')).split(',');
    return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')';
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /**
   * Quả bóng bay. kind 0 = vàng ánh kim, 1 = đen bóng có vệt kim, 2 = trong suốt rắc kim tuyến vàng.
   * Vẽ sẵn kèm nút thắt; dây do draw() vẽ để còn đung đưa theo bóng.
   */
  function buildBalloon(S, kind, seed) {
    var W = S * 1.5;
    var H = S * 2.15;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var cx = W / 2;
    var cy = S * 0.95;
    var rx = S * 0.68;
    var ry = S * 0.88;

    function path() {
      g.beginPath();
      g.moveTo(cx, cy + ry);                                   // đáy, chỗ nút thắt
      g.bezierCurveTo(cx - rx * 0.6, cy + ry * 0.82, cx - rx, cy + ry * 0.16, cx - rx, cy - ry * 0.16);
      g.bezierCurveTo(cx - rx, cy - ry * 0.76, cx - rx * 0.56, cy - ry, cx, cy - ry);   // vai trái tròn
      g.bezierCurveTo(cx + rx * 0.56, cy - ry, cx + rx, cy - ry * 0.76, cx + rx, cy - ry * 0.16);
      g.bezierCurveTo(cx + rx, cy + ry * 0.16, cx + rx * 0.6, cy + ry * 0.82, cx, cy + ry);
      g.closePath();
    }

    function body(fill) {
      path();
      g.fillStyle = fill;
      g.fill();
    }

    if (kind === 1) {
      var blk = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      blk.addColorStop(0, '#3a3530');
      blk.addColorStop(0.45, '#15130f');
      blk.addColorStop(1, '#070605');
      body(blk);
      // vệt kim loại hắt chéo
      g.save();
      g.globalCompositeOperation = 'lighter';
      var sh = g.createLinearGradient(cx - rx * 0.6, cy - ry, cx + rx * 0.2, cy + ry * 0.4);
      sh.addColorStop(0, 'rgba(232, 200, 118, 0)');
      sh.addColorStop(0.5, 'rgba(232, 200, 118, .32)');
      sh.addColorStop(1, 'rgba(232, 200, 118, 0)');
      g.fillStyle = sh;
      g.fillRect(0, 0, W, H);
      g.restore();
    } else if (kind === 2) {
      body('rgba(248, 232, 184, .18)');
      g.save();
      path();
      g.clip();
      for (var k = 0; k < 26; k++) {
        g.save();
        g.translate(cx + (rand() - 0.5) * rx * 1.7, cy + (rand() - 0.5) * ry * 1.7);
        g.rotate(rand() * TAU);
        g.fillStyle = GOLD[(rand() * GOLD.length) | 0];
        g.fillRect(-S * 0.05, -S * 0.018, S * 0.1, S * 0.036);
        g.restore();
      }
      g.restore();
      g.strokeStyle = 'rgba(240, 220, 170, .5)';
      g.lineWidth = Math.max(1, S * 0.02);
      path();
      g.stroke();
    } else {
      var gl = g.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.8, cy + ry);
      gl.addColorStop(0, '#fdf1c8');
      gl.addColorStop(0.32, '#e8c86a');
      gl.addColorStop(0.62, '#b98f2c');
      gl.addColorStop(1, '#f2dc98');
      body(gl);
    }

    // bóng loáng trên mặt bóng
    g.save();
    g.globalCompositeOperation = 'lighter';
    var hi = g.createRadialGradient(cx - rx * 0.34, cy - ry * 0.42, 0, cx - rx * 0.34, cy - ry * 0.42, rx * 0.6);
    hi.addColorStop(0, 'rgba(255, 252, 236, .55)');
    hi.addColorStop(1, 'rgba(255, 252, 236, 0)');
    g.fillStyle = hi;
    g.beginPath();
    g.arc(cx - rx * 0.34, cy - ry * 0.42, rx * 0.6, 0, TAU);
    g.fill();
    g.restore();

    // nút thắt
    g.fillStyle = kind === 1 ? '#1c1915' : '#c9a23c';
    g.beginPath();
    g.moveTo(cx - S * 0.09, cy + ry);
    g.lineTo(cx + S * 0.09, cy + ry);
    g.lineTo(cx, cy + ry + S * 0.14);
    g.closePath();
    g.fill();
    return { img: c, knot: [cx, cy + ry + S * 0.13] };
  }

  /** Dải ruy băng kim tuyến: một dải uốn sóng, mặt sáng mặt tối xen kẽ như lá kim loại xoắn. */
  function buildStreamer(W, H, seed) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rand = E.mulberry32(seed);
    var segs = 16;
    var amp = W * 0.3;
    var ph = rand() * TAU;
    for (var i = 0; i < segs; i++) {
      var y0 = (H * i) / segs;
      var y1 = (H * (i + 1)) / segs;
      var x0 = W / 2 + Math.sin(ph + i * 0.72) * amp;
      var x1 = W / 2 + Math.sin(ph + (i + 1) * 0.72) * amp;
      var wid = W * 0.17 * (0.45 + 0.55 * Math.abs(Math.cos(ph + i * 0.72)));
      // mặt dải: ngửa ra thì sáng, nghiêng đi thì tối
      var lit = Math.abs(Math.cos(ph + i * 0.72));
      g.fillStyle = lit > 0.5 ? GOLD[1] : GOLD[3];
      g.beginPath();
      g.moveTo(x0 - wid / 2, y0);
      g.lineTo(x0 + wid / 2, y0);
      g.lineTo(x1 + wid / 2, y1);
      g.lineTo(x1 - wid / 2, y1);
      g.closePath();
      g.fill();
      if (lit > 0.78) {
        g.fillStyle = 'rgba(255, 248, 214, .55)';
        g.fillRect(Math.min(x0, x1) - wid * 0.18, y0, wid * 0.36, y1 - y0);
      }
    }
    return c;
  }

  /** Cây nến: thân nến ngà có vân, bấc đen. Ngọn lửa vẽ lúc chạy cho lay động. */
  function buildCandle(S) {
    var W = S * 0.9;
    var H = S * 2.6;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var body = g.createLinearGradient(0, 0, W, 0);
    body.addColorStop(0, '#8e7c58');
    body.addColorStop(0.35, '#f3e6c6');
    body.addColorStop(0.7, '#d8c69c');
    body.addColorStop(1, '#7d6c4a');
    g.fillStyle = body;
    g.fillRect(W * 0.22, H * 0.18, W * 0.56, H * 0.82);
    // miệng nến chảy sáp
    g.fillStyle = '#fbf2dc';
    g.beginPath();
    g.ellipse(W / 2, H * 0.185, W * 0.28, W * 0.1, 0, 0, TAU);
    g.fill();
    // bấc
    g.strokeStyle = '#2a241a';
    g.lineWidth = Math.max(1, W * 0.07);
    g.beginPath();
    g.moveTo(W / 2, H * 0.18);
    g.lineTo(W / 2, H * 0.1);
    g.stroke();
    return c;
  }

  /** Hoa văn góc khung: ba nét cong vàng lồng nhau. */
  function buildCorner(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.strokeStyle = GOLD[1];
    g.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      g.lineWidth = Math.max(1, S * (0.05 - i * 0.012));
      g.globalAlpha = 1 - i * 0.26;
      g.beginPath();
      g.moveTo(S * (0.08 + i * 0.1), S * 0.96);
      g.quadraticCurveTo(S * (0.1 + i * 0.1), S * (0.3 - i * 0.05), S * 0.96, S * (0.08 + i * 0.1));
      g.stroke();
    }
    g.globalAlpha = 1;
    // viên kim cương nhỏ ở giữa hoa văn
    g.fillStyle = '#fdf1c8';
    g.save();
    g.translate(S * 0.42, S * 0.42);
    g.rotate(Math.PI / 4);
    g.fillRect(-S * 0.055, -S * 0.055, S * 0.11, S * 0.11);
    g.restore();
    return c;
  }

  /** Mảnh pháo giấy: dải nhỏ hai màu, lúc bay sẽ bị bóp ngang theo cos(spin) để thành lật mặt. */
  function buildConfetti(S, color) {
    var c = E.makeCanvas(S * 1.6, S * 0.7);
    var g = c.getContext('2d');
    g.fillStyle = color;
    g.fillRect(0, 0, S * 1.6, S * 0.7);
    g.fillStyle = 'rgba(255, 252, 232, .45)';
    g.fillRect(0, 0, S * 1.6, S * 0.22);
    return c;
  }

  // ── Nền tĩnh ──────────────────────────────────────────────────────────────

  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = DARK;
    g.fillRect(0, 0, w, h);
    // quầng ấm dưới chân khung (phía hàng nến) cho nền đỡ phẳng
    var warm = g.createRadialGradient(w / 2, h * 1.02, 0, w / 2, h * 1.02, Math.max(w, h) * 0.75);
    warm.addColorStop(0, 'rgba(146, 108, 36, .45)');
    warm.addColorStop(0.45, 'rgba(92, 68, 22, .16)');
    warm.addColorStop(1, 'rgba(60, 44, 14, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, h);
    // ánh sáng mờ sau vùng chữ
    var mid = g.createRadialGradient(w / 2, h * 0.46, 0, w / 2, h * 0.46, Math.min(w, h) * 0.62);
    mid.addColorStop(0, 'rgba(120, 96, 44, .2)');
    mid.addColorStop(1, 'rgba(120, 96, 44, 0)');
    g.fillStyle = mid;
    g.fillRect(0, 0, w, h);
    return c;
  }

  // ── Khai báo mẫu ──────────────────────────────────────────────────────────

  E.define('sn-den-vang', {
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
      s.margin = u * (P ? 2 : 2.4);
      s.corner = buildCorner(Math.round(u * (P ? 6 : 7)));
      s.glow = E.glow(128, [
        [0, 'rgba(255, 226, 150, .9)'],
        [0.3, 'rgba(240, 196, 96, .35)'],
        [1, 'rgba(220, 170, 70, 0)']
      ]);
      s.spark = E.glow(24, [[0, 'rgba(255, 250, 226, 1)'], [0.35, 'rgba(246, 220, 150, .5)'], [1, 'rgba(230, 190, 110, 0)']]);

      /* Hai CHÙM bóng bay bám hai mép, chừa trống giữa khung cho chữ.
         Mỗi quả có gốc dây riêng dưới đáy khung nên cả chùm toả lên như cầm trong tay. */
      s.balloons = [];
      var per = P ? 4 : 5;
      [-1, 1].forEach(function (side, si) {
        var rootX = w * (side < 0 ? (P ? 0.1 : 0.12) : (P ? 0.9 : 0.88));
        for (var k = 0; k < per; k++) {
          var S = u * (P ? 3.2 : 3.8) * (0.72 + rand() * 0.5);
          var b = buildBalloon(S, k % 3, 400 + si * 31 + k * 7);
          s.balloons.push({
            img: b.img,
            knot: b.knot,
            w: b.img.width,
            h: b.img.height,
            rootX: rootX,
            rootY: h * 1.02,
            x: rootX + (rand() - 0.5) * w * (P ? 0.16 : 0.14) + side * w * 0.02 * k,
            y: h * (0.12 + rand() * 0.42),
            sway: u * (1 + rand() * 2.4),
            sp: 0.22 + rand() * 0.3,
            ph: rand() * TAU,
            tilt: (rand() - 0.5) * 0.3
          });
        }
      });

      // Ruy băng kim tuyến thả từ mép trên
      s.streamers = [];
      var sn = P ? 5 : 8;
      for (i = 0; i < sn; i++) {
        var sw = u * (2 + rand() * 2.4);
        var sh = h * (0.16 + rand() * 0.26);
        s.streamers.push({
          img: buildStreamer(Math.round(sw), Math.round(sh), 700 + i * 17),
          w: sw,
          h: sh,
          x: w * (0.04 + (i / Math.max(1, sn - 1)) * 0.92) + (rand() - 0.5) * u * 3,
          sway: u * (0.6 + rand() * 1.4),
          sp: 0.3 + rand() * 0.4,
          ph: rand() * TAU
        });
      }

      // Hàng nến dưới chân khung
      s.candleImg = buildCandle(u * (P ? 2.1 : 2.4));
      s.candles = [];
      var cn = P ? 4 : 6;
      for (i = 0; i < cn; i++) {
        var k2 = cn === 1 ? 0.5 : i / (cn - 1);
        s.candles.push({
          x: w * (0.08 + k2 * 0.84),
          y: h * (P ? 0.985 : 0.98) - u * (i % 2 ? 0 : 0.5),
          sc: 0.8 + ((i * 7) % 5) * 0.08,
          ph: (i * 1.7) % TAU
        });
      }

      // Bụi vàng bay lên + đốm lấp lánh
      var dn = Math.round((P ? 34 : 46) * s.density);
      s.dust = [];
      for (i = 0; i < dn; i++) {
        s.dust.push({
          x0: rand(),
          y0: rand(),
          r: u * (0.08 + rand() * 0.2),
          sp: u * (0.5 + rand() * 1.6),
          drift: u * (1 + rand() * 3),
          dsp: 0.2 + rand() * 0.5,
          ph: rand() * TAU
        });
      }
      var tn = Math.round((P ? 16 : 24) * s.density);
      s.twinkle = [];
      for (i = 0; i < tn; i++) {
        s.twinkle.push({ x: rand(), y: rand(), r: u * (0.12 + rand() * 0.3), sp: 0.8 + rand() * 2, ph: rand() * TAU });
      }

      // Pháo giấy: hai sắc vàng + trắng ngà
      s.confetti = ['#f3d87c', '#c9a23c', '#fdf4dc', '#e8c86a'].map(function (col) {
        return buildConfetti(u * 0.7, col);
      });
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

      // ── ruy băng kim tuyến thả từ mép trên ──
      for (i = 0; i < s.streamers.length; i++) {
        var st = s.streamers[i];
        var sx = st.x + Math.sin(t * st.sp + st.ph) * st.sway * (1 + pulse * 1.6);
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(st.img, sx - st.w / 2, -u * 0.5, st.w, st.h);
        ctx.restore();
      }

      // ── bóng bay: dây cong rồi tới quả ──
      ctx.save();
      ctx.strokeStyle = 'rgba(214, 184, 110, .5)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      for (i = 0; i < s.balloons.length; i++) {
        var b = s.balloons[i];
        var dx = Math.sin(t * b.sp + b.ph) * b.sway * (1 + pulse * 2);
        var dy = Math.sin(t * b.sp * 0.7 + b.ph * 1.3) * b.sway * 0.6 * (1 + pulse * 1.5);
        var bx = b.x + dx;
        var by = b.y + dy;
        var kx = bx - b.w / 2 + b.knot[0];
        var ky = by - b.h / 2 + b.knot[1];
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.quadraticCurveTo(kx + dx * 2.4, (ky + b.rootY) / 2, b.rootX, b.rootY);
        ctx.stroke();
      }
      for (i = 0; i < s.balloons.length; i++) {
        var b2 = s.balloons[i];
        var dx2 = Math.sin(t * b2.sp + b2.ph) * b2.sway * (1 + pulse * 2);
        var dy2 = Math.sin(t * b2.sp * 0.7 + b2.ph * 1.3) * b2.sway * 0.6 * (1 + pulse * 1.5);
        ctx.save();
        ctx.translate(b2.x + dx2, b2.y + dy2);
        ctx.rotate(b2.tilt + Math.sin(t * b2.sp * 0.9 + b2.ph) * 0.09 * (1 + pulse * 2));
        ctx.drawImage(b2.img, -b2.w / 2, -b2.h / 2, b2.w, b2.h);
        ctx.restore();
      }
      ctx.restore();

      // ── hàng nến: ngọn lửa lay + quầng ấm ──
      var cw = s.candleImg.width;
      var ch = s.candleImg.height;
      for (i = 0; i < s.candles.length; i++) {
        var cd = s.candles[i];
        var cs = cd.sc;
        var bx2 = cd.x;
        var topY = cd.y - ch * cs + ch * cs * 0.1;
        ctx.drawImage(s.candleImg, bx2 - (cw * cs) / 2, cd.y - ch * cs, cw * cs, ch * cs);
        // ngọn lửa: hai lớp, lay theo nhịp riêng; đổi cảnh thì bùng lên
        var flick = 0.78 + 0.22 * Math.sin(t * (6 + i) + cd.ph) + pulse * 0.6;
        var lean = Math.sin(t * (3.2 + i * 0.4) + cd.ph) * u * 0.12;
        var fh = u * 0.85 * cs * flick;
        var fw = u * 0.34 * cs;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var gz = fh * 9;
        ctx.globalAlpha = 0.5 * flick;
        ctx.drawImage(s.glow, bx2 - gz / 2, topY - gz / 2, gz, gz);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(255, 186, 72, .9)';
        ctx.beginPath();
        ctx.moveTo(bx2, topY - fh);
        ctx.quadraticCurveTo(bx2 + fw, topY - fh * 0.3, bx2 + lean, topY);
        ctx.quadraticCurveTo(bx2 - fw, topY - fh * 0.3, bx2, topY - fh);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 246, 206, .95)';
        ctx.beginPath();
        ctx.moveTo(bx2, topY - fh * 0.62);
        ctx.quadraticCurveTo(bx2 + fw * 0.45, topY - fh * 0.2, bx2 + lean * 0.6, topY - fh * 0.02);
        ctx.quadraticCurveTo(bx2 - fw * 0.45, topY - fh * 0.2, bx2, topY - fh * 0.62);
        ctx.fill();
        ctx.restore();
      }

      // ── bụi vàng bay lên ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.dust.length; i++) {
        var d = s.dust[i];
        var dy3 = wrap(d.y0 * h - t * d.sp, h + u * 4) - u * 2;
        var dx3 = wrap(d.x0 * w + Math.sin(t * d.dsp + d.ph) * d.drift, w + u * 4) - u * 2;
        ctx.globalAlpha = (0.25 + 0.4 * Math.sin(t * 1.4 + d.ph)) * (0.7 + pulse * 0.5);
        ctx.drawImage(s.spark, dx3 - d.r * 4, dy3 - d.r * 4, d.r * 8, d.r * 8);
      }
      // đốm lấp lánh cố định
      var tw = Math.round(s.twinkle.length * ev.detail);
      for (i = 0; i < tw; i++) {
        var tk = s.twinkle[i];
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * tk.sp + tk.ph), 4) * (0.7 + pulse * 0.5);
        if (a < 0.05) continue;
        ctx.globalAlpha = a;
        var tz = tk.r * 7;
        ctx.drawImage(s.spark, tk.x * w - tz / 2, tk.y * h - tz / 2, tz, tz);
      }
      ctx.restore();

      // ── pháo giấy bung ra giữa màn lúc đổi cảnh ──
      for (i = 0; i < pops.length; i++) {
        var pp = pops[i];
        var n = Math.round(70 * ev.detail * s.density);
        var g2 = u * 16;                      // gia tốc rơi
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
          var spin = tt * (3 + hz * 6) + hz2 * 9;
          var flip = Math.cos(spin);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(spin * 0.35);
          ctx.globalAlpha = Math.min(1, (1 - pp.q) * 1.8) * s.burst;
          var cwid = sz * 1.6 * Math.max(0.1, Math.abs(flip));
          ctx.drawImage(s.confetti[(hz * s.confetti.length) | 0], -cwid / 2, -sz * 0.35, cwid, sz * 0.7);
          ctx.restore();
        }
        ctx.restore();
      }

      // ── khung viền vàng + vệt sáng kim loại chạy quanh ──
      var m = s.margin;
      var m2 = m + u * 0.55;
      ctx.save();
      ctx.strokeStyle = GOLD_LINE + (0.62 + pulse * 0.38).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = Math.max(1, u * 0.06);
      ctx.strokeRect(m2, m2, w - m2 * 2, h - m2 * 2);
      ctx.restore();

      /* Vệt sáng chạy MỘT VÒNG quanh khung: quy chu vi về một tham số 0..1 rồi suy ra toạ độ,
         nhờ vậy vệt chạy liền mạch qua cả bốn góc chứ không nhảy. */
      var peri = 2 * (w - m * 2) + 2 * (h - m * 2);
      var head = wrap(t / SWEEP, 1) * peri;
      var tail = u * 14 * (1 + pulse);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var q2 = 0; q2 < 26; q2++) {
        var at = head - (q2 / 26) * tail;
        var pt = framePoint(m, w - m, m, h - m, wrap(at, peri));
        var fa = (1 - q2 / 26) * (0.5 + pulse * 0.5);
        var fz = u * (1.6 - (q2 / 26) * 0.9);
        ctx.globalAlpha = fa;
        ctx.drawImage(s.glow, pt[0] - fz * 2, pt[1] - fz * 2, fz * 4, fz * 4);
      }
      ctx.restore();

      // hoa văn bốn góc
      var cs2 = s.corner.width;
      [[m, m, 0], [w - m, m, 1], [w - m, h - m, 2], [m, h - m, 3]].forEach(function (p) {
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate((p[2] * Math.PI) / 2);
        ctx.globalAlpha = 0.85 + pulse * 0.15;
        ctx.drawImage(s.corner, 0, 0, cs2, cs2);
        ctx.restore();
      });
    }
  });

  /** Điểm trên chu vi hình chữ nhật ở quãng đường `at` (đi theo chiều kim đồng hồ từ góc trên trái). */
  function framePoint(x0, x1, y0, y1, at) {
    var bw = x1 - x0;
    var bh = y1 - y0;
    if (at < bw) return [x0 + at, y0];
    at -= bw;
    if (at < bh) return [x1, y0 + at];
    at -= bh;
    if (at < bw) return [x1 - at, y1];
    at -= bw;
    return [x0, y1 - at];
  }
})();
