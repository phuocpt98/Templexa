/*
 * Mẫu sinh nhật "Rạp xiếc tí hon" (sn-rap-xiec) — ý tưởng tự nghĩ, user đặt hàng 2026-10-02.
 *
 * Cặp với mẫu "Tiệc neon ánh sáng" làm cùng đợt: bên kia là tiệc đêm của người lớn, bên này là TIỆC TRẺ CON —
 * đứng trong một LỀU XIẾC, nhìn lên thấy mái sọc đỏ toả ra từ đỉnh, nhìn xuống thấy vòng diễn.
 *
 * Tám lớp hiệu ứng chồng lên nhau:
 *   1. MÁI LỀU sọc đỏ - kem toả ra từ chóp, mép dưới là diềm răng cưa;
 *   2. BÓNG ĐÈN TRÒN gắn kín diềm, chớp ĐUỔI NHAU thành một vòng chạy quanh mái;
 *   3. LÁ CỜ ĐUÔI NHEO trên chóp lều, phất theo gió;
 *   4. HAI DÂY CỜ TAM GIÁC ngũ sắc võng ngang, đung đưa lệch pha nhau;
 *   5. HAI CỘT SỌC đỏ - trắng dựng hai mép khung, có chỏm vàng;
 *   6. HAI ĐÈN RỌI quét qua quét lại, đọng thành vũng sáng trên vòng diễn;
 *   7. BÓNG BAY bay lên có dây lượn, thỉnh thoảng nảy nhẹ;
 *   8. SAO GIẤY và hoa giấy rơi lả tả.
 *
 * Chuyển cảnh: trống xiếc nổi lên — hai đèn rọi chụm vào giữa, pháo giấy bắn ra từ hai bên,
 * vòng bóng đèn chạy nhanh hẳn, lá cờ phất mạnh và bóng bay nảy lên một nhịp.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var ROLL = 3.2;       // hồi trống xiếc kéo 3,2 giây

  var RED = '#d8453f';
  var CREAM = '#fdf2dc';
  var GOLD = '#f3b63c';
  var TEAL = '#45b6ae';
  var BUNTING = ['#d8453f', '#f3b63c', '#45b6ae', '#fdf2dc', '#e8793c'];
  var BALLOON = ['#d8453f', '#f3b63c', '#45b6ae', '#e8793c', '#8f6fc4'];

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  function withAlpha(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* ── Mái lều ──────────────────────────────────────────────────────────────
     Mái là một NAN QUẠT toả ra từ chóp: mỗi nan một màu, xen kẽ đỏ - kem. Vẽ thành mấy vạch ngang thì
     ra cái rèm sọc, không ra mái lều — phải toả từ một điểm thì mới thấy được cái chóp. */
  function buildTent(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;
    var px = w * 0.5;
    var py = -h * 0.12;              // chóp lều nằm ngoài khung một chút
    var edge = s.canopyY;
    var reach = Math.hypot(w * 0.75, edge - py) * 1.25;

    g.save();
    g.beginPath();
    g.rect(0, 0, w, edge);
    g.clip();
    var nSeg = 26;
    for (i = 0; i < nSeg; i++) {
      var a0 = Math.PI * (0.06 + (i / nSeg) * 0.88);
      var a1 = Math.PI * (0.06 + ((i + 1) / nSeg) * 0.88);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px - Math.cos(a0) * reach, py + Math.sin(a0) * reach);
      g.lineTo(px - Math.cos(a1) * reach, py + Math.sin(a1) * reach);
      g.closePath();
      g.fillStyle = i % 2 ? CREAM : RED;
      g.fill();
    }
    // mái tối dần về hai bên cho có khối
    var shade = g.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, 'rgba(90, 36, 28, .3)');
    shade.addColorStop(0.5, 'rgba(90, 36, 28, 0)');
    shade.addColorStop(1, 'rgba(90, 36, 28, .3)');
    g.fillStyle = shade;
    g.fillRect(0, 0, w, edge);
    g.restore();

    /* Diềm răng cưa ở mép mái: dãy nửa hình tròn nối nhau. Nhớ vị trí từng đỉnh răng để lúc chạy
       gắn bóng đèn vào đúng chỗ. */
    s.bulbs = [];
    var sc = u * 2.4;
    var n = Math.max(6, Math.round(w / sc));
    sc = w / n;
    g.beginPath();
    g.moveTo(-2, edge - sc * 0.5);
    for (i = 0; i <= n; i++) {
      g.arc(i * sc + sc * 0.5, edge - sc * 0.5, sc * 0.5, Math.PI, 0, true);
    }
    g.lineTo(w + 2, edge - sc * 0.5);
    g.lineTo(w + 2, edge - sc * 1.9);
    g.lineTo(-2, edge - sc * 1.9);
    g.closePath();
    g.fillStyle = CREAM;
    g.fill();
    g.strokeStyle = RED;
    g.lineWidth = Math.max(1.5, u * 0.18);
    g.stroke();
    for (i = 0; i <= n; i++) {
      s.bulbs.push([i * sc, edge - sc * 0.46]);
    }

    // ── hai cột sọc hai mép khung ──
    var pw = u * 2.2;
    for (var side = 0; side < 2; side++) {
      var cx = side ? w - pw * 0.5 : pw * 0.5;
      var top = edge - sc * 1.4;
      g.save();
      g.beginPath();
      g.rect(cx - pw * 0.5, top, pw, h - top);
      g.clip();
      g.fillStyle = CREAM;
      g.fillRect(cx - pw * 0.5, top, pw, h - top);
      /* ⚠️ Phép xiên (1,0,-0.55,1,0,0) đẩy mỗi vạch sang trái 0,55 lần ĐỘ CAO của nó. Vạch chỉ rộng bằng
         thân cột thì xuống tới nửa dưới là trượt hẳn ra ngoài, cột hoá ra tấm ván kem trơn. Vẽ thật rộng
         rồi để clip() xén lại là xong. */
      g.fillStyle = RED;
      for (var b = -10; b < 80; b++) {
        g.save();
        g.translate(cx, top);
        g.transform(1, 0, -0.55, 1, 0, 0);
        g.fillRect(-pw * 12, b * u * 1.5, pw * 24, u * 0.75);
        g.restore();
      }
      g.restore();
      g.strokeStyle = 'rgba(120, 50, 36, .3)';
      g.lineWidth = Math.max(1, u * 0.08);
      g.strokeRect(cx - pw * 0.5, top, pw, h - top);
      // chỏm vàng trên đầu cột
      g.beginPath();
      g.arc(cx, top, pw * 0.42, 0, TAU);
      g.fillStyle = GOLD;
      g.fill();
    }
  }

  // ── Vòng diễn dưới sàn ──────────────────────────────────────────────────
  function buildRing(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    /* ⚠️ MÉP TRÊN của vòng diễn phải nằm đúng ở ringY. Lấy ringY làm TÂM hình bầu dục thì mép trên vọt lên
       cao hơn gần 10% chiều cao khung, cắt ngang đúng dòng ngày tháng. Đặt tâm xuống dưới một bán kính dọc
       là mép trên khớp ringY. */
    var rx = w * 0.62;
    var ry = (h - s.ringY) * 0.46;
    var cy = s.ringY + ry;

    // mùn cưa trong lòng vòng
    g.save();
    g.beginPath();
    g.ellipse(w * 0.5, cy, rx, ry, 0, 0, TAU);
    g.clip();
    var sand = g.createLinearGradient(0, s.ringY, 0, h);
    sand.addColorStop(0, '#e6cfa4');
    sand.addColorStop(1, '#d3b684');
    g.fillStyle = sand;
    g.fillRect(0, s.ringY - u, w, h - s.ringY + u * 2);
    g.globalAlpha = 0.35;
    g.fillStyle = '#c0a271';
    for (var k = 0; k < 220; k++) {
      g.fillRect(E.hash2(k, 3) * w, s.ringY + E.hash2(k, 5) * (h - s.ringY), u * 0.22, u * 0.1);
    }
    g.restore();

    // thành vòng: dải sọc đỏ - kem chạy quanh mép trên hình bầu dục
    g.save();
    g.lineWidth = u * 1.5;
    var segs = 44;
    for (var i = 0; i < segs; i++) {
      var a0 = Math.PI + (i / segs) * Math.PI;
      var a1 = Math.PI + ((i + 1) / segs) * Math.PI;
      g.beginPath();
      g.ellipse(w * 0.5, cy, rx, ry, 0, a0, a1);
      g.strokeStyle = i % 2 ? CREAM : RED;
      g.stroke();
    }
    g.restore();
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var g = s.baseCtx;

    // lòng lều: sáng ấm ở giữa, tối dần ra mép
    var air = g.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.72);
    air.addColorStop(0, '#fbf1da');
    air.addColorStop(0.5, '#f2ddb6');
    air.addColorStop(1, '#d9b98a');
    g.fillStyle = air;
    g.fillRect(0, 0, w, h);

    buildRing(s);
    buildTent(s);
  }

  E.define('sn-rap-xiec', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);

      /* ⚠️ Khối chữ nằm ở 28–58% chiều cao. Mái lều phải kết thúc TRÊN quãng đó và vòng diễn bắt đầu DƯỚI
         quãng đó, nếu không chữ đè lên sọc đỏ - kem, đọc rất mệt. */
      s.canopyY = Math.round(h * (P ? 0.2 : 0.22));
      /* Bản SLIDE ẢNH đặt dòng ngày tháng thấp hơn bản màn thông tin, nên vòng diễn phải lùi hẳn xuống
         82% chiều cao; để ở 76% là thành vòng sọc đỏ chạy ngang qua đúng dòng ngày. */
      s.ringY = Math.round(h * (P ? 0.84 : 0.82));

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      /* Quầng bóng đèn nướng sẵn MỘT LẦN thành ảnh. Diềm có hơn bốn chục bóng; tạo một radial gradient cho
         mỗi bóng ở mỗi khung thì riêng vòng đèn đã ngốn mấy mili-giây — chậm hơn cả phần còn lại cộng lại. */
      var gr = Math.max(4, Math.round(u * 0.42 * 5));
      s.bulbGlow = E.makeCanvas(gr * 2, gr * 2);
      var bgx = s.bulbGlow.getContext('2d');
      var bgg = bgx.createRadialGradient(gr, gr, 0, gr, gr, gr);
      bgg.addColorStop(0, 'rgba(255, 232, 160, .9)');
      bgg.addColorStop(0.3, 'rgba(255, 206, 110, .35)');
      bgg.addColorStop(1, 'rgba(255, 196, 90, 0)');
      bgx.fillStyle = bgg;
      bgx.fillRect(0, 0, gr * 2, gr * 2);

      // ── hai dây cờ tam giác ──
      s.flags = [];
      for (i = 0; i < 2; i++) {
        s.flags.push({
          y0: s.canopyY + u * (1.6 + i * 3.4),
          sag: u * (3.4 + i * 1.6),
          n: Math.max(7, Math.round((P ? 9 : 14) - i * 2)),
          sp: 0.7 + i * 0.3,
          ph: i * 1.7
        });
      }

      // ── hai đèn rọi ──
      s.spots = [];
      for (i = 0; i < 2; i++) {
        s.spots.push({
          x: i ? w * 0.94 : w * 0.06,
          y: s.canopyY + u * 0.5,
          mid: i ? 0.38 : 0.62,
          span: 0.46,
          sp: 0.3 + i * 0.09,
          ph: i * 2.1,
          tone: i ? '#fff0c4' : '#ffe6d2'
        });
      }

      // ── bóng bay ──
      s.balloons = [];
      var nb = Math.max(4, Math.round((P ? 7 : 10) * s.density));
      for (i = 0; i < nb; i++) {
        var edgeSide = s.rand();
        s.balloons.push({
          // dồn về hai mép để chừa khoảng giữa cho chữ
          x: edgeSide < 0.5 ? 0.04 + edgeSide * 0.44 : 0.52 + (edgeSide - 0.5) * 0.88,
          y: s.rand(),
          sp: 0.016 + s.rand() * 0.028,
          r: u * (1.5 + s.rand() * 1.1),
          sway: 0.4 + s.rand() * 1.2,
          ph: s.rand() * TAU,
          tone: BALLOON[Math.floor(s.rand() * BALLOON.length) % BALLOON.length]
        });
      }

      // ── sao giấy + hoa giấy ──
      s.confetti = [];
      var nc = Math.max(10, Math.round((P ? 26 : 36) * s.density));
      for (i = 0; i < nc; i++) {
        s.confetti.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.025 + s.rand() * 0.05,
          sz: u * (0.26 + s.rand() * 0.4),
          sway: 0.5 + s.rand() * 1.6,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 4.4,
          star: s.rand() < 0.4,
          tone: BUNTING[Math.floor(s.rand() * BUNTING.length) % BUNTING.length]
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i, j;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: hồi trống xiếc ──
      var roll = 0;
      var rollAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / ROLL;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.6)) * (1 - q);
          if (pulse > roll) {
            roll = pulse;
            rollAt = ev.drops[i];
          }
        }
      }
      roll *= s.burst;
      var since = t - rollAt;

      /* ── 6. hai đèn rọi quét ──
         Vẽ TRƯỚC mọi thứ treo trên cao để luồng sáng nằm sau dây cờ, đúng như đèn rọi chiếu từ trên nóc. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.spots.length; i++) {
        var sp = s.spots[i];
        // chuyển cảnh: hai đèn chụm hẳn vào giữa màn
        var aim = sp.mid + Math.sin(t * sp.sp + sp.ph) * sp.span * 0.5;
        aim = aim + (0.5 - aim) * easeOut4(roll * 1.4);
        var ex = aim * w;
        var ey = s.ringY + (h - s.ringY) * 0.45;
        ctx.globalAlpha = (0.26 + roll * 0.34) * (s.quiet ? 0.75 : 1);
        var lg = ctx.createLinearGradient(sp.x, sp.y, ex, ey);
        lg.addColorStop(0, withAlpha(sp.tone, 0.85));
        lg.addColorStop(0.55, withAlpha(sp.tone, 0.3));
        lg.addColorStop(1, withAlpha(sp.tone, 0.05));
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(sp.x - u * 0.9, sp.y);
        ctx.lineTo(sp.x + u * 0.9, sp.y);
        ctx.lineTo(ex + u * 7, ey);
        ctx.lineTo(ex - u * 7, ey);
        ctx.closePath();
        ctx.fill();
        // vũng sáng đọng trên vòng diễn
        ctx.globalAlpha = 0.3 + roll * 0.4;
        var pool = ctx.createRadialGradient(ex, ey, 0, ex, ey, u * 9);
        pool.addColorStop(0, withAlpha(sp.tone, 0.6));
        pool.addColorStop(1, withAlpha(sp.tone, 0));
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.ellipse(ex, ey, u * 9, u * 2.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── 7. bóng bay bay lên ──
      ctx.save();
      for (i = 0; i < s.balloons.length; i++) {
        var bl = s.balloons[i];
        var by = wrap(bl.y + t * bl.sp, 1.35) * 1.25 - 0.2;
        if (by < -0.2 || by > 1.2) continue;
        var bx = bl.x * w + Math.sin(t * bl.sway * 0.7 + bl.ph) * u * 2.2;
        var yy = (1 - by) * h + (roll > 0.02 ? -easeOut4(since / ROLL) * u * 3 * s.burst : 0);
        // dây bóng
        ctx.strokeStyle = 'rgba(120, 90, 60, .45)';
        ctx.lineWidth = Math.max(1, u * 0.06);
        ctx.beginPath();
        ctx.moveTo(bx, yy + bl.r * 1.25);
        ctx.quadraticCurveTo(bx + Math.sin(t * 1.4 + bl.ph) * u * 1.4, yy + bl.r * 3.4, bx, yy + bl.r * 5.4);
        ctx.stroke();
        // quả bóng + vệt sáng trên vỏ
        ctx.beginPath();
        ctx.ellipse(bx, yy, bl.r * 0.86, bl.r * 1.1, 0, 0, TAU);
        ctx.fillStyle = bl.tone;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bx - bl.r * 0.3, yy - bl.r * 0.38, bl.r * 0.22, bl.r * 0.34, -0.5, 0, TAU);
        ctx.fillStyle = 'rgba(255, 255, 255, .45)';
        ctx.fill();
        // núm thắt
        ctx.beginPath();
        ctx.moveTo(bx - bl.r * 0.16, yy + bl.r * 1.08);
        ctx.lineTo(bx + bl.r * 0.16, yy + bl.r * 1.08);
        ctx.lineTo(bx, yy + bl.r * 1.34);
        ctx.closePath();
        ctx.fillStyle = bl.tone;
        ctx.fill();
      }
      ctx.restore();

      /* ── 4. hai dây cờ tam giác ──
         Dây võng theo parabol, cả dây đung đưa quanh hai điểm treo; mỗi lá cờ lật nhẹ theo gió. */
      for (i = 0; i < s.flags.length; i++) {
        var fl = s.flags[i];
        var swing = Math.sin(t * fl.sp + fl.ph) * (0.012 + roll * 0.03);
        var yAt = function (k) {
          return fl.y0 + Math.sin(k * Math.PI) * fl.sag + Math.sin(k * Math.PI * 2 + t * fl.sp + fl.ph) * u * 0.4
            + swing * (k - 0.5) * h * 0.1;
        };
        ctx.save();
        ctx.strokeStyle = 'rgba(126, 72, 44, .55)';
        ctx.lineWidth = Math.max(1, u * 0.09);
        ctx.beginPath();
        for (var k2 = 0; k2 <= 1.0001; k2 += 0.025) {
          var xx = k2 * w;
          if (k2 === 0) ctx.moveTo(xx, yAt(k2));
          else ctx.lineTo(xx, yAt(k2));
        }
        ctx.stroke();
        for (j = 0; j < fl.n; j++) {
          var k3 = (j + 0.5) / fl.n;
          var fx = k3 * w;
          var fy = yAt(k3);
          var fw = u * 1.5;
          var fh = u * 2.3;
          var tilt = Math.sin(t * (1.6 + i * 0.4) + j * 0.8) * (0.08 + roll * 0.18);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(tilt);
          ctx.beginPath();
          ctx.moveTo(-fw * 0.5, 0);
          ctx.lineTo(fw * 0.5, 0);
          ctx.lineTo(0, fh);
          ctx.closePath();
          ctx.fillStyle = BUNTING[(j + i) % BUNTING.length];
          ctx.fill();
          ctx.strokeStyle = 'rgba(120, 60, 36, .22)';
          ctx.lineWidth = Math.max(1, u * 0.05);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      /* ── 2. bóng đèn tròn trên diềm, chớp ĐUỔI NHAU ──
         Vòng chạy đi một vòng mỗi 2,4 giây; lúc chuyển cảnh thì chạy nhanh gấp mấy lần. */
      var chase = wrap(t / 2.4 * (1 + roll * 4), 1);
      ctx.save();
      for (i = 0; i < s.bulbs.length; i++) {
        var bp = s.bulbs[i];
        var k4 = i / s.bulbs.length;
        var near = Math.max(0, 1 - Math.abs(((k4 - chase + 1.5) % 1) - 0.5) * 5);
        var lit = 0.45 + near * 0.55 + roll * 0.3;
        var r = u * 0.42;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = E.clamp01(lit) * 0.75;
        ctx.drawImage(s.bulbGlow, bp[0] - s.bulbGlow.width * 0.5, bp[1] - s.bulbGlow.height * 0.5);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(bp[0], bp[1], r, 0, TAU);
        ctx.fillStyle = 'rgba(255, 244, 206, ' + (0.6 + E.clamp01(lit) * 0.4).toFixed(3) + ')';
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 120, 50, .5)';
        ctx.lineWidth = Math.max(1, u * 0.05);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── 3. lá cờ đuôi nheo trên ĐẦU HAI CỘT ──
         Chóp lều nằm ngoài khung (nan quạt toả từ -12% chiều cao) nên cắm cờ ở chóp thì chỉ ló ra một mẩu
         đỏ ở mép trên, chẳng ai nhận ra là lá cờ. Cắm lên đầu hai cột — chỗ nhìn thấy được. */
      for (i = 0; i < 2; i++) {
        var fxp = i ? w - u * 1.1 : u * 1.1;
        var fyp = s.canopyY - u * 4.2;
        var dir = i ? -1 : 1;
        ctx.save();
        ctx.strokeStyle = '#8a5a34';
        ctx.lineWidth = Math.max(1.4, u * 0.16);
        ctx.beginPath();
        ctx.moveTo(fxp, fyp);
        ctx.lineTo(fxp, fyp + u * 3.4);
        ctx.stroke();
        var wave = 0.5 + roll * 1.8;
        var pw2 = u * 3.6;
        var ph2 = u * 1.3;
        ctx.fillStyle = i ? GOLD : RED;
        ctx.beginPath();
        ctx.moveTo(fxp, fyp + u * 0.3);
        for (var fi = 0; fi <= 10; fi++) {
          var fk = fi / 10;
          ctx.lineTo(fxp + dir * pw2 * fk, fyp + u * 0.3 + Math.sin(fk * 5 - t * 4 + i) * ph2 * 0.32 * wave * fk);
        }
        ctx.lineTo(fxp + dir * pw2 * 0.72, fyp + u * 0.3 + ph2 * 0.5);
        for (var fj = 10; fj >= 0; fj--) {
          var fk2 = fj / 10;
          ctx.lineTo(fxp + dir * pw2 * fk2, fyp + u * 0.3 + ph2 + Math.sin(fk2 * 5 - t * 4 + i) * ph2 * 0.32 * wave * fk2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ── 8. sao giấy + hoa giấy rơi ──
      ctx.save();
      for (i = 0; i < s.confetti.length; i++) {
        var cf = s.confetti[i];
        if (s.quiet && cf.x > 0.3 && cf.x < 0.7) continue;
        var cy2 = wrap(cf.y + t * cf.sp, 1.2) - 0.1;
        if (cy2 < -0.06 || cy2 > 1.06) continue;
        var drift = Math.sin(t * 1.1 * cf.sway + cf.ph) * 0.032 * cf.sway;
        var push = roll * easeOut4(since / ROLL) * 0.28 * (0.4 + cf.sway * 0.5);
        var cx2 = wrap(cf.x + drift + push, 1.15) * w;
        ctx.save();
        ctx.translate(cx2, cy2 * h);
        ctx.rotate(cf.ph + t * cf.spin);
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = cf.tone;
        if (cf.star) {
          ctx.beginPath();
          for (var si = 0; si < 10; si++) {
            var sa = -Math.PI / 2 + si * Math.PI / 5;
            var sr = si % 2 ? cf.sz * 0.42 : cf.sz;
            var spx = Math.cos(sa) * sr;
            var spy = Math.sin(sa) * sr;
            if (si === 0) ctx.moveTo(spx, spy);
            else ctx.lineTo(spx, spy);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.scale(Math.max(0.2, Math.abs(Math.cos(t * cf.spin * 0.8 + cf.ph))), 1);
          ctx.fillRect(-cf.sz * 0.4, -cf.sz * 0.8, cf.sz * 0.8, cf.sz * 1.6);
        }
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── pháo giấy bắn ra từ hai bên lúc chuyển cảnh ──
      if (roll > 0.01) {
        var burst = easeOut4(since / ROLL);
        ctx.save();
        for (i = 0; i < 44; i++) {
          var fromLeft = i % 2 === 0;
          var seed = i * 7.3;
          var ang = (fromLeft ? -0.55 : Math.PI + 0.55) + (E.hash2(i, 3) - 0.5) * 1.1;
          var dist = burst * w * (0.25 + E.hash2(i, 5) * 0.4);
          var ox = fromLeft ? -u : w + u;
          var oy = s.ringY - u * 2;
          var cxp = ox + Math.cos(ang) * dist;
          var cyp = oy + Math.sin(ang) * dist + burst * burst * h * 0.3;
          ctx.globalAlpha = (1 - burst) * 0.95 * s.burst;
          ctx.fillStyle = BUNTING[i % BUNTING.length];
          ctx.save();
          ctx.translate(cxp, cyp);
          ctx.rotate(seed + t * 6);
          ctx.fillRect(-u * 0.2, -u * 0.4, u * 0.4, u * 0.8);
          ctx.restore();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── viền tối rất nhẹ quanh khung cho chữ nâu nổi ──
      if (!s.vig) {
        s.vig = E.makeCanvas(w, h);
        var vg = s.vig.getContext('2d');
        var vgr = vg.createRadialGradient(w / 2, h * 0.44, Math.min(w, h) * 0.3, w / 2, h * 0.44, Math.max(w, h) * 0.76);
        vgr.addColorStop(0, 'rgba(96, 48, 24, 0)');
        vgr.addColorStop(1, 'rgba(96, 48, 24, .3)');
        vg.fillStyle = vgr;
        vg.fillRect(0, 0, w, h);
      }
      ctx.drawImage(s.vig, 0, 0);
    }
  });
})();
