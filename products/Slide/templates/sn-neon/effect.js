/*
 * Mẫu sinh nhật "Tiệc neon ánh sáng" (sn-neon) — ý tưởng tự nghĩ, user đặt hàng 2026-10-02
 * ("chủ đề 2 slide tự nghĩ cho tôi, cho tôi nhiều hiệu ứng đẹp").
 *
 * Hạng mục sinh nhật mới có hai mẫu, đều là kiểu sang trọng dịu dàng (đen-vàng, hồng-nhũ). Mẫu này cố ý
 * đi hẳn sang hướng khác: một SÀN TIỆC BAN ĐÊM, tối om, và mọi thứ sáng lên đều là ÁNH SÁNG.
 *
 * Bảy lớp hiệu ứng chồng lên nhau:
 *   1. QUẢ CẦU DISCO treo trên đỉnh, xoay chậm, mặt gương loé theo nhịp;
 *   2. ĐỐM SÁNG quả cầu hắt ra — mấy chục ô sáng xoay vòng quanh cả màn, mỗi ô một sắc neon;
 *   3. TIA LASER quét qua quét lại từ bốn góc trên, nhìn rõ nhờ lớp khói mờ;
 *   4. KHUNG ỐNG NEON bo quanh màn, thỉnh thoảng chập chờn như đèn neon thật;
 *   5. ĐÈN SÀN hắt ngược lên từ mép dưới, mỗi đèn một màu, thở theo nhịp;
 *   6. THANH EQUALIZER nảy theo nhạc ở mép dưới, có bóng soi xuống sàn bóng;
 *   7. HOA GIẤY neon rơi và khói mỏng trôi ngang.
 *
 * Chuyển cảnh: một nhịp STROBE loé trắng cả màn, laser quét nhanh một vòng, equalizer nảy kịch trần,
 * quả cầu disco bùng sáng và hoa giấy bung ra.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var BEAT = 3.2;       // nhịp strobe kéo 3,2 giây
  var BPM = 2.1;        // nhịp nhạc giả: 2,1 nhịp mỗi giây

  var NEON = ['#ff4fa3', '#35e8ff', '#a158ff', '#b6ff5a', '#ffc24a'];

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /** Nhịp nhạc giả: 0 ở giữa nhịp, 1 ngay lúc đập */
  function beat(t) {
    var k = wrap(t * BPM, 1);
    return Math.pow(1 - k, 2.2);
  }

  function withAlpha(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  // ── Quả cầu disco: mặt gương chia ô, nướng sẵn thành ảnh ─────────────────
  function buildBall(r) {
    var d = Math.round(r * 2);
    var c = E.makeCanvas(d, d);
    var g = c.getContext('2d');
    var cx = r;
    var cy = r;
    // thân cầu
    var sg = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    sg.addColorStop(0, '#b9c8e4');
    sg.addColorStop(0.45, '#5a6888');
    sg.addColorStop(1, '#161c30');
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fillStyle = sg;
    g.fill();
    // ô gương: các vòng vĩ tuyến chia theo kinh tuyến
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.clip();
    var rows = 9;
    for (var i = 0; i < rows; i++) {
      var v = -1 + (i + 0.5) / rows * 2;              // vĩ độ -1..1
      var ry = v * r;
      var rw = Math.sqrt(Math.max(0, 1 - v * v)) * r; // bán kính vòng tại vĩ độ ấy
      var cols = Math.max(4, Math.round(rows * 2 * Math.sqrt(Math.max(0.05, 1 - v * v))));
      for (var j = 0; j < cols; j++) {
        var u2 = (j + 0.5) / cols * 2 - 1;
        var px = u2 * rw;
        /* Ô gương phải TỐI là chính, chỉ dăm ô loé sáng — tô sáng đều hết thì quả cầu thành quả bóng gôn. */
        var sh = Math.max(0, 1 - Math.hypot(px / r + 0.3, v + 0.35));
        var hot = E.hash2(i * 37 + j, 5) < 0.14 ? 1 : 0;
        var lum = 0.1 + sh * 0.5 + hot * 0.45;
        var tint = E.hash2(i * 53 + j, 9);
        g.fillStyle = 'rgba(' + Math.round(60 + lum * 195 * (0.8 + tint * 0.3)) + ','
          + Math.round(70 + lum * 175) + ',' + Math.round(110 + lum * 145) + ',' + (0.65 + lum * 0.35) + ')';
        g.fillRect(cx + px - rw / cols * 0.9, cy + ry - r / rows * 0.9, (rw / cols) * 1.8, (r / rows) * 1.8);
      }
    }
    // lưới chỉ mờ giữa các ô
    g.strokeStyle = 'rgba(20, 28, 48, .45)';
    g.lineWidth = Math.max(1, r * 0.02);
    for (var k2 = 0; k2 <= rows; k2++) {
      var yy = -r + (k2 / rows) * 2 * r;
      g.beginPath();
      g.moveTo(cx - r, cy + yy);
      g.lineTo(cx + r, cy + yy);
      g.stroke();
    }
    g.restore();
    return c;
  }

  // ── Khung ống neon: bo góc, vẽ ba lượt (quầng rộng → lõi trắng) ──────────
  function neonRect(ctx, x, y, w, h, rad, color, alpha, u) {
    var path = function () {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.arcTo(x + w, y, x + w, y + rad, rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
      ctx.lineTo(x + rad, y + h);
      ctx.arcTo(x, y + h, x, y + h - rad, rad);
      ctx.lineTo(x, y + rad);
      ctx.arcTo(x, y, x + rad, y, rad);
      ctx.closePath();
    };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // quầng rộng
    ctx.globalAlpha = 0.16 * alpha;
    ctx.lineWidth = u * 1.5;
    ctx.strokeStyle = color;
    path();
    ctx.stroke();
    // thân ống
    ctx.globalAlpha = 0.5 * alpha;
    ctx.lineWidth = u * 0.46;
    path();
    ctx.stroke();
    // lõi trắng
    ctx.globalAlpha = 0.9 * alpha;
    ctx.lineWidth = u * 0.14;
    ctx.strokeStyle = '#ffffff';
    path();
    ctx.stroke();
    ctx.restore();
  }

  // ── Nền tĩnh: phòng tối + sàn bóng ───────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;

    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#07061a');
    bg.addColorStop(0.45, '#0e0a22');
    bg.addColorStop(0.72, '#130b26');
    bg.addColorStop(1, '#09061a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // sàn bóng: vạch chia nhẹ + quầng sáng hắt lên từ mép dưới
    g.save();
    g.globalAlpha = 0.16;
    g.strokeStyle = '#6b5aa8';
    g.lineWidth = 1;
    for (var i = 1; i < 7; i++) {
      var fy = s.floorY + (h - s.floorY) * Math.pow(i / 7, 1.6);
      g.beginPath();
      g.moveTo(0, fy);
      g.lineTo(w, fy);
      g.stroke();
    }
    g.restore();

    // mép sàn: một vạch sáng mảnh cho thấy chỗ tường gặp sàn
    var edge = g.createLinearGradient(0, s.floorY - u * 1.4, 0, s.floorY + u * 1.4);
    edge.addColorStop(0, 'rgba(120, 90, 200, 0)');
    edge.addColorStop(0.5, 'rgba(150, 120, 230, .22)');
    edge.addColorStop(1, 'rgba(120, 90, 200, 0)');
    g.fillStyle = edge;
    g.fillRect(0, s.floorY - u * 1.4, w, u * 2.8);
  }

  E.define('sn-neon', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);
      s.floorY = Math.round(h * (P ? 0.76 : 0.74));

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      // quả cầu disco treo giữa mép trên
      s.ballR = u * (P ? 3.4 : 3.8);
      s.ball = buildBall(s.ballR);
      s.ballX = Math.round(w * 0.5);
      s.ballY = Math.round(h * (P ? 0.1 : 0.12));

      /* ── Đốm sáng quả cầu hắt ra ──
         Mỗi đốm chạy trên một quỹ đạo elip quanh tâm quả cầu, lệch pha nhau; đốm nào ra xa thì mờ và to hơn,
         đúng kiểu vệt sáng chiếu lên tường. */
      s.dots = [];
      var nd = Math.max(24, Math.round((P ? 54 : 72) * s.density));
      for (i = 0; i < nd; i++) {
        s.dots.push({
          a: s.rand() * TAU,
          sp: (0.16 + s.rand() * 0.2) * (s.rand() < 0.5 ? 1 : -1),
          rx: 0.2 + s.rand() * 0.85,
          ry: 0.14 + s.rand() * 0.6,
          tilt: (s.rand() - 0.5) * 0.7,
          sz: u * (0.5 + s.rand() * 1.5),
          tone: NEON[Math.floor(s.rand() * NEON.length) % NEON.length],
          ph: s.rand() * TAU
        });
      }

      // ── tia laser từ bốn góc trên ──
      s.lasers = [];
      var nl = P ? 4 : 6;
      for (i = 0; i < nl; i++) {
        var fromLeft = i % 2 === 0;
        s.lasers.push({
          x: fromLeft ? w * (0.02 + (i / nl) * 0.14) : w * (0.98 - (i / nl) * 0.14),
          y: -h * 0.02,
          mid: fromLeft ? 0.62 : 0.38,
          span: 0.5 + E.hash2(i, 3) * 0.4,
          sp: 0.25 + E.hash2(i, 5) * 0.4,
          ph: E.hash2(i, 7) * TAU,
          tone: NEON[i % NEON.length],
          wide: u * (0.5 + E.hash2(i, 9) * 0.9)
        });
      }

      // ── đèn sàn hắt ngược lên ──
      s.pars = [];
      var np = P ? 4 : 6;
      for (i = 0; i < np; i++) {
        s.pars.push({
          x: (i + 0.5) / np,
          tone: NEON[(i + 2) % NEON.length],
          ph: E.hash2(i, 11) * TAU,
          sp: 0.6 + E.hash2(i, 13) * 0.8
        });
      }

      // ── thanh equalizer ──
      s.bars = P ? 18 : 28;

      // ── khói mỏng ──
      s.haze = [];
      for (i = 0; i < Math.max(3, Math.round(6 * s.density)); i++) {
        s.haze.push({
          x: s.rand(),
          y: 0.2 + s.rand() * 0.6,
          r: u * (10 + s.rand() * 12),
          sp: 0.004 + s.rand() * 0.01,
          a: 0.05 + s.rand() * 0.07
        });
      }

      // ── hoa giấy neon ──
      s.confetti = [];
      var nc = Math.max(10, Math.round((P ? 26 : 36) * s.density));
      for (i = 0; i < nc; i++) {
        s.confetti.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.03 + s.rand() * 0.055,
          w: u * (0.22 + s.rand() * 0.3),
          hh: u * (0.4 + s.rand() * 0.5),
          sway: 0.5 + s.rand() * 1.6,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 5,
          tone: NEON[Math.floor(s.rand() * NEON.length) % NEON.length]
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: strobe ──
      var flash = 0;
      var flashAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / BEAT;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.6)) * (1 - q);
          if (pulse > flash) {
            flash = pulse;
            flashAt = ev.drops[i];
          }
        }
      }
      flash *= s.burst;
      var bt = beat(t);
      var since = t - flashAt;

      // ── 7. khói mỏng (vẽ trước để laser ăn vào khói) ──
      ctx.save();
      for (i = 0; i < s.haze.length; i++) {
        var hz = s.haze[i];
        var hx = wrap(hz.x + t * hz.sp, 1.2) * (w + hz.r * 2) - hz.r;
        var hy = hz.y * h + Math.sin(t * 0.2 + i) * u * 2;
        var hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hz.r);
        hg.addColorStop(0, 'rgba(120, 110, 190, ' + hz.a.toFixed(3) + ')');
        hg.addColorStop(1, 'rgba(110, 100, 180, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(hx, hy, hz.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── 5. đèn sàn hắt ngược lên ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.pars.length; i++) {
        var pr = s.pars[i];
        var px = pr.x * w + Math.sin(t * pr.sp * 0.5 + pr.ph) * w * 0.04;
        var amp = (0.4 + 0.35 * Math.sin(t * pr.sp + pr.ph) + bt * 0.3) * (1 + flash * 1.2);
        ctx.globalAlpha = E.clamp01(amp) * 0.4;
        var pg = ctx.createLinearGradient(px, h, px, h - (h - s.floorY) * 3.2);
        pg.addColorStop(0, withAlpha(pr.tone, 0.85));
        pg.addColorStop(0.45, withAlpha(pr.tone, 0.22));
        pg.addColorStop(1, withAlpha(pr.tone, 0));
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(px - u * 1.4, h);
        ctx.lineTo(px + u * 1.4, h);
        ctx.lineTo(px + u * 9, h - (h - s.floorY) * 3.2);
        ctx.lineTo(px - u * 9, h - (h - s.floorY) * 3.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── 3. tia laser quét ──
         Mỗi tia là một tam giác hẹp từ điểm treo xuống sàn, đầu dưới quét qua lại. Lúc chuyển cảnh thì quét
         nhanh hẳn lên một vòng. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.lasers.length; i++) {
        var ls = s.lasers[i];
        var fast = flash > 0.02 ? 1 + easeOut4(since / BEAT) * 5 : 1;
        var aim = ls.mid + Math.sin(t * ls.sp * fast + ls.ph) * ls.span * 0.5;
        var ex = aim * w;
        var ey = s.floorY + (h - s.floorY) * 0.6;
        ctx.globalAlpha = (0.26 + bt * 0.16 + flash * 0.45) * (s.quiet ? 0.7 : 1);
        var lg = ctx.createLinearGradient(ls.x, ls.y, ex, ey);
        lg.addColorStop(0, withAlpha(ls.tone, 0.9));
        lg.addColorStop(0.5, withAlpha(ls.tone, 0.35));
        lg.addColorStop(1, withAlpha(ls.tone, 0.05));
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(ls.x - ls.wide * 0.25, ls.y);
        ctx.lineTo(ls.x + ls.wide * 0.25, ls.y);
        ctx.lineTo(ex + ls.wide * 2.4, ey);
        ctx.lineTo(ex - ls.wide * 2.4, ey);
        ctx.closePath();
        ctx.fill();
        // vệt sáng đọng lại trên sàn
        ctx.globalAlpha = (0.2 + flash * 0.5);
        var sp = ctx.createRadialGradient(ex, ey, 0, ex, ey, u * 6);
        sp.addColorStop(0, withAlpha(ls.tone, 0.5));
        sp.addColorStop(1, withAlpha(ls.tone, 0));
        ctx.fillStyle = sp;
        ctx.beginPath();
        ctx.ellipse(ex, ey, u * 6, u * 1.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── 2. đốm sáng quả cầu disco hắt ra ──
         ⚠️ Đốm phủ khắp màn nên phải HẠ ĐỘ SÁNG Ở DẢI GIỮA (28–58% chiều cao) — chỗ đặt chữ. Để nguyên
         thì chữ nằm trên một bãi đốm nhấp nháy, đọc rất mỏi. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.dots.length; i++) {
        var d = s.dots[i];
        var ang = d.a + t * d.sp;
        var dx = s.ballX + Math.cos(ang) * d.rx * w * 0.6 + Math.cos(ang * 0.5 + d.tilt) * u * 4;
        var dy = s.ballY + Math.sin(ang) * d.ry * h * 0.72 + h * 0.18;
        if (dy > h + u || dy < -u) continue;
        var mid = 1 - Math.max(0, 1 - Math.abs(dy / h - 0.43) / 0.2);   // 0 ở giữa màn, 1 ở ngoài
        var tw = 0.45 + 0.55 * Math.sin(t * 2.4 + d.ph);
        ctx.globalAlpha = (0.1 + 0.26 * tw + bt * 0.12 + flash * 0.4) * (0.35 + mid * 0.65);
        var dg = ctx.createRadialGradient(dx, dy, 0, dx, dy, d.sz * 2.6);
        dg.addColorStop(0, withAlpha(d.tone, 0.9));
        dg.addColorStop(0.4, withAlpha(d.tone, 0.3));
        dg.addColorStop(1, withAlpha(d.tone, 0));
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, d.sz * 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── 1. quả cầu disco + dây treo ──
      ctx.save();
      ctx.strokeStyle = 'rgba(160, 150, 200, .5)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.beginPath();
      ctx.moveTo(s.ballX, 0);
      ctx.lineTo(s.ballX, s.ballY - s.ballR);
      ctx.stroke();
      ctx.restore();
      // quầng quanh cầu
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.3 + bt * 0.25 + flash * 0.5;
      var bg2 = ctx.createRadialGradient(s.ballX, s.ballY, 0, s.ballX, s.ballY, s.ballR * 4.5);
      bg2.addColorStop(0, 'rgba(220, 230, 255, .7)');
      bg2.addColorStop(0.3, 'rgba(150, 170, 255, .2)');
      bg2.addColorStop(1, 'rgba(120, 140, 255, 0)');
      ctx.fillStyle = bg2;
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, s.ballR * 4.5, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
      // thân cầu, xoay bằng cách bóp bề ngang theo cos để trông như quay quanh trục dọc
      ctx.save();
      ctx.translate(s.ballX, s.ballY);
      var spin = Math.cos(t * 0.5);
      ctx.scale(0.72 + Math.abs(spin) * 0.28, 1);
      ctx.drawImage(s.ball, -s.ballR, -s.ballR);
      ctx.restore();

      // ── 6. thanh equalizer + bóng soi xuống sàn ──
      ctx.save();
      var ew = w / s.bars;
      /* Thanh nhạc phải nằm GỌN TRONG khung ống neon (khung bo cách mép 1,6u). Cho chạm đáy màn thì cạnh
         dưới của khung cắt ngang qua các thanh, nhìn rất rối. Và thấp thôi — cao quá thì chiếm mất chỗ chữ. */
      var baseY = h - u * 2.4;
      var maxH = (h - s.floorY) * 0.62;
      for (i = 0; i < s.bars; i++) {
        var k = i / s.bars;
        var lvl = 0.25 + 0.3 * Math.sin(t * 3.1 + i * 0.7) + 0.22 * Math.sin(t * 5.3 + i * 1.9)
          + bt * 0.35 + flash * 0.5;
        lvl = E.clamp01(lvl);
        var bh = maxH * lvl;
        var tone = NEON[i % NEON.length];
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        var bgr = ctx.createLinearGradient(0, baseY, 0, baseY - bh);
        bgr.addColorStop(0, withAlpha(tone, 0.95));
        bgr.addColorStop(1, withAlpha(tone, 0.25));
        ctx.fillStyle = bgr;
        ctx.fillRect(k * w + ew * 0.18, baseY - bh, ew * 0.64, bh);
        // bóng soi xuống sàn bóng
        ctx.globalAlpha = 0.22;
        var rfl = ctx.createLinearGradient(0, baseY, 0, baseY + bh * 0.5);
        rfl.addColorStop(0, withAlpha(tone, 0.5));
        rfl.addColorStop(1, withAlpha(tone, 0));
        ctx.fillStyle = rfl;
        ctx.fillRect(k * w + ew * 0.18, baseY, ew * 0.64, bh * 0.5);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── 4. khung ống neon bo quanh màn, thỉnh thoảng chập chờn ──
      var flick = 1;
      var fseed = Math.floor(t * 9);
      if (E.hash2(fseed, 3) < 0.05) flick = 0.25 + E.hash2(fseed, 5) * 0.4;
      var m = u * 1.6;
      neonRect(ctx, m, m, w - m * 2, h - m * 2, u * 3,
        NEON[Math.floor(wrap(t * 0.08, 1) * NEON.length) % NEON.length],
        (0.6 + bt * 0.3 + flash * 0.6) * flick, u);

      // ── 7. hoa giấy neon rơi ──
      ctx.save();
      for (i = 0; i < s.confetti.length; i++) {
        var cf = s.confetti[i];
        if (s.quiet && cf.x > 0.3 && cf.x < 0.7) continue;
        var cy2 = wrap(cf.y + t * cf.sp, 1.2) - 0.1;
        if (cy2 < -0.06 || cy2 > 1.06) continue;
        var drift = Math.sin(t * 1.1 * cf.sway + cf.ph) * 0.03 * cf.sway;
        var push = flash * easeOut4(since / BEAT) * 0.26 * (0.4 + cf.sway * 0.5);
        var cx2 = wrap(cf.x + drift + push, 1.15) * w;
        ctx.save();
        ctx.translate(cx2, cy2 * h);
        ctx.rotate(cf.ph + t * cf.spin);
        ctx.scale(Math.max(0.2, Math.abs(Math.cos(t * cf.spin * 0.8 + cf.ph))), 1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = cf.tone;
        ctx.fillRect(-cf.w * 0.5, -cf.hh * 0.5, cf.w, cf.hh);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── strobe: cả màn loé trắng một nhịp rất ngắn ──
      if (flash > 0.01) {
        var st = Math.max(0, 1 - since / 0.42);
        if (st > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = st * 0.5 * s.burst;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      }

      // ── viền tối quanh khung cho chữ nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.44, Math.min(w, h) * 0.18, w / 2, h * 0.44, Math.max(w, h) * 0.74);
        vgr.addColorStop(0, 'rgba(4, 2, 14, 0)');
        vgr.addColorStop(0.55, 'rgba(4, 2, 14, .2)');
        vgr.addColorStop(1, 'rgba(3, 1, 10, .72)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
