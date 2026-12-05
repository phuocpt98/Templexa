/*
 * Mẫu sinh nhật "Hội mê bia" (sn-me-bia) — user đặt hàng 2026-10-05: tiệc sinh nhật cho nhóm bạn mê bia.
 *
 * Cả màn là mặt bàn nhậu dưới ngọn đèn thả vàng ấm:
 *   - nền GỖ sẫm vân ngang, quầng đèn vàng rọi xuống;
 *   - dải BỌT BIA trắng kem tràn từ mép trên, mấy giọt bọt chảy xuống (như nhìn qua thành cốc đầy);
 *   - BONG BÓNG khí sủi lên liên tục, lắc nhẹ — thưa hẳn ở giữa để chừa chỗ cho chữ;
 *   - hai VẠI BIA đứng hai góc dưới, quai liền thân, bọt trào miệng vại;
 *   - NẮP CHAI rải rác trên bàn, lấp lánh ánh đèn.
 *
 * Chuyển cảnh: hai vại CỤNG NHAU — nghiêng vào giữa, bọt bắn tung, bong bóng bùng một đợt, đèn loé sáng.
 *
 * ⚠️ Giữa khung để TRỐNG cho chữ: bọt bám mép trên, vại bám hai góc dưới, bong bóng cố ý thưa ở giữa.
 *    Bật `quiet` (slide ảnh) thì bong bóng né hẳn vùng giữa.
 * ⚠️ Mặt gỗ dựng ĐÚNG BẰNG khung hình, KHÔNG lát lặp: lát lặp là lộ một đường ghép dọc chạy suốt màn
 *    (đã vấp ở lượt dựng đầu).
 * ⚠️ Quai vại phải vẽ TRƯỚC thân rồi để thân đè lên — vẽ sau là quai thành cái móc rời lửng lơ.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống màn chiếu.
 * ⚠️ Nền TỐI: chữ kem, điểm nhấn hổ phách. Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var CUNG = 2.4;        // một cú cụng ly kéo dài 2,4 giây
  var SUI = 9;           // một bong bóng đi hết chiều cao màn trong 9 giây

  var GO = '#38220f';
  var BIA = '#d98a22';
  var BIA_SANG = '#f3b74e';
  var BOT = '#fbf3df';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Mặt gỗ: nền nâu + vân ngang đậm nhạt + mấy đường ghép ván. Dựng ĐÚNG BẰNG khung hình. */
  function buildWood(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    g.fillStyle = GO;
    g.fillRect(0, 0, w, h);
    for (i = 0; i < 160; i++) {
      var y = rand() * h;
      var dai = w * (0.25 + rand() * 0.8);
      var x = rand() * w - dai * 0.3;
      var day = h * (0.003 + rand() * 0.011);
      g.fillStyle = 'rgba(' + (rand() > 0.5 ? '126, 80, 40' : '26, 15, 7') + ', ' + (0.08 + rand() * 0.18) + ')';
      g.beginPath();
      g.ellipse(x + dai / 2, y, dai / 2, day, 0, 0, TAU);
      g.fill();
    }
    g.strokeStyle = 'rgba(20, 11, 5, .45)';
    g.lineWidth = Math.max(1, h * 0.0035);
    for (i = 1; i < 5; i++) {
      var yy = (h / 5) * i + (rand() - 0.5) * h * 0.02;
      g.beginPath();
      g.moveTo(0, yy);
      g.lineTo(w, yy);
      g.stroke();
    }
    return c;
  }

  /** Vại bia: thân thuỷ tinh hơi loe, QUAI LIỀN THÂN, bia vàng, bọt trào miệng. */
  function buildMug(S) {
    var W = S * 1.9;
    var H = S * 2.25;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var bx = S * 0.12;
    var bw = S * 1.2;
    var by = S * 0.42;
    var bh = S * 1.66;
    var loe = S * 0.07;           // đáy hẹp hơn miệng một chút
    var i;

    function thanPath() {
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx + bw, by);
      g.lineTo(bx + bw - loe, by + bh);
      g.quadraticCurveTo(bx + bw / 2, by + bh + S * 0.09, bx + loe, by + bh);
      g.closePath();
    }

    // quai: vẽ TRƯỚC, thân đè lên nên nhìn như liền khối
    g.strokeStyle = 'rgba(222, 232, 238, .62)';
    g.lineWidth = S * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(bx + bw - S * 0.06, by + bh * 0.26);
    g.quadraticCurveTo(bx + bw + S * 0.52, by + bh * 0.46, bx + bw - S * 0.06, by + bh * 0.68);
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .22)';
    g.lineWidth = S * 0.07;
    g.beginPath();
    g.moveTo(bx + bw + S * 0.04, by + bh * 0.3);
    g.quadraticCurveTo(bx + bw + S * 0.38, by + bh * 0.46, bx + bw + S * 0.04, by + bh * 0.62);
    g.stroke();

    // bia trong thân
    var grad = g.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#b06411');
    grad.addColorStop(0.3, BIA_SANG);
    grad.addColorStop(0.62, BIA);
    grad.addColorStop(1, '#99550c');
    g.save();
    thanPath();
    g.clip();
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255, 244, 210, .55)';
    for (i = 0; i < 14; i++) {
      var r = S * (0.018 + (i % 4) * 0.011);
      g.beginPath();
      g.arc(bx + bw * (0.14 + ((i * 37) % 74) / 100), by + bh * (0.2 + ((i * 53) % 72) / 100), r, 0, TAU);
      g.fill();
    }
    g.restore();

    // bọt trào miệng vại: vòng tròn chồng nhau cho xốp
    g.fillStyle = BOT;
    g.beginPath();
    g.rect(bx - S * 0.06, by - S * 0.02, bw + S * 0.12, S * 0.2);
    g.fill();
    for (i = 0; i < 9; i++) {
      var fx = bx - S * 0.04 + (bw + S * 0.08) * (i / 8);
      var fr = S * (0.13 + ((i * 29) % 7) * 0.016);
      g.beginPath();
      g.arc(fx, by - S * 0.04 - ((i % 3) * S * 0.035), fr, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(206, 188, 150, .5)';
    for (i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(bx + bw * (0.16 + i * 0.17), by + S * 0.04, S * 0.05, 0, TAU);
      g.fill();
    }

    // thành thuỷ tinh + vệt sáng dọc
    g.strokeStyle = 'rgba(236, 244, 248, .5)';
    g.lineWidth = Math.max(1, S * 0.055);
    thanPath();
    g.stroke();
    g.fillStyle = 'rgba(255, 255, 255, .2)';
    g.fillRect(bx + bw * 0.14, by + bh * 0.12, S * 0.11, bh * 0.74);
    g.fillStyle = 'rgba(255, 255, 255, .1)';
    g.fillRect(bx + bw * 0.72, by + bh * 0.16, S * 0.07, bh * 0.66);
    return c;
  }

  /** Nắp chai bia: tròn, mép răng cưa, giữa trũng. */
  function buildCap(S, mau) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var r = S * 0.4;
    var i;
    g.fillStyle = 'rgba(0, 0, 0, .3)';
    g.beginPath();
    g.ellipse(S / 2, S * 0.56, r * 1.02, r * 0.95, 0, 0, TAU);
    g.fill();
    g.fillStyle = mau;
    g.beginPath();
    for (i = 0; i <= 44; i++) {
      var a = (i / 44) * TAU;
      var rr = r * (1 + (i % 2 === 0 ? 0.12 : 0));
      var x = S / 2 + Math.cos(a) * rr;
      var y = S / 2 + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(0, 0, 0, .25)';
    g.beginPath();
    g.arc(S / 2, S / 2, r * 0.7, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .34)';
    g.beginPath();
    g.ellipse(S * 0.4, S * 0.37, r * 0.3, r * 0.16, -0.7, 0, TAU);
    g.fill();
    return c;
  }

  /** Một hạt bọt bắn (lúc cụng ly). */
  function buildDrop(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.fillStyle = BOT;
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.4, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .75)';
    g.beginPath();
    g.arc(S * 0.4, S * 0.38, S * 0.14, 0, TAU);
    g.fill();
    return c;
  }

  E.define('sn-me-bia', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      // ⚠️ đúng bằng khung hình — lát lặp là lộ đường ghép dọc
      s.wood = buildWood(Math.round(w), Math.round(h), rand);
      s.mug = buildMug(Math.round(u * (s.portrait ? 7.6 : 8.4)));
      s.drop = buildDrop(Math.round(u * 1.2));
      s.caps = [buildCap(Math.round(u * 3), '#c7342e'), buildCap(Math.round(u * 3), '#e0a62a'),
        buildCap(Math.round(u * 3), '#2f7a56')];

      var n = Math.round((s.portrait ? 26 : 38) * s.density);
      var bb = [];
      for (i = 0; i < n; i++) {
        bb.push({
          x: rand(), pha: rand(), sp: 0.7 + rand() * 0.8,
          r: u * (0.18 + rand() * 0.38), lac: 0.6 + rand() * 1.6, g: rand() * TAU
        });
      }
      s.bubbles = bb;

      // nắp chai: thưa, nằm ở dải dưới, né hẳn chỗ hai vại
      var cap = [];
      var m = Math.round((s.portrait ? 4 : 6) * s.density);
      for (i = 0; i < m; i++) {
        cap.push({
          x: 0.3 + rand() * 0.4, y: 0.84 + rand() * 0.12,
          g: rand() * TAU, k: Math.floor(rand() * 3), s: 0.78 + rand() * 0.42
        });
      }
      s.capPos = cap;

      // dải bọt mép trên: bong bóng to nhỏ chồng nhau cho xốp
      var rang = [];
      var dem = Math.max(9, Math.round(w / (u * 2.6)));
      for (i = 0; i <= dem; i++) {
        rang.push({ x: i / dem, r: 0.75 + rand() * 0.95, lech: (rand() - 0.5) * 1.1, pha: rand() * TAU });
      }
      s.foam = rang;
      var giot = [];
      for (i = 0; i < (s.portrait ? 4 : 6); i++) {
        giot.push({ x: 0.07 + rand() * 0.86, dai: 0.6 + rand() * 1.5, r: 0.55 + rand() * 0.5, pha: rand() });
      }
      s.drips = giot;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.wood, 0, 0, w, h);

      // cú cụng ly — tính trước vì đèn cũng loé theo
      var cung = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / CUNG;
        if (q >= 0 && q < 1) cung = Math.max(cung, 1 - q);
      }

      // quầng đèn thả vàng ấm
      var sang = 0.5 + Math.sin(t * 0.7) * 0.04 + cung * 0.35;
      var den = ctx.createRadialGradient(w / 2, h * 0.1, 0, w / 2, h * 0.1, Math.max(w, h) * 0.95);
      den.addColorStop(0, 'rgba(255, 198, 108, ' + (0.36 * sang + 0.14) + ')');
      den.addColorStop(0.45, 'rgba(214, 136, 48, ' + (0.15 * sang) + ')');
      den.addColorStop(1, 'rgba(24, 12, 4, .5)');
      ctx.fillStyle = den;
      ctx.fillRect(0, 0, w, h);

      // ── dải bọt bia ở mép trên ──
      var day = h * (s.portrait ? 0.1 : 0.13);
      ctx.save();
      ctx.fillStyle = BOT;
      ctx.fillRect(0, 0, w, day * 0.52);
      for (i = 0; i < s.foam.length; i++) {
        var f = s.foam[i];
        var fr = u * f.r * (1 + Math.sin(t * 0.55 + f.pha) * 0.05);
        ctx.beginPath();
        ctx.arc(f.x * w, day * 0.52 + f.lech * u * 0.5, fr, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(208, 190, 152, .4)';
      for (i = 1; i < s.foam.length; i += 3) {
        var f2 = s.foam[i];
        ctx.beginPath();
        ctx.arc(f2.x * w, day * 0.4, u * f2.r * 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, .55)';
      for (i = 0; i < s.foam.length; i += 4) {
        var f3 = s.foam[i];
        ctx.beginPath();
        ctx.arc(f3.x * w - u * 0.3, day * 0.22, u * f3.r * 0.3, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // giọt bọt chảy xuống, đầu giọt tròn
      ctx.save();
      ctx.fillStyle = 'rgba(251, 243, 223, .92)';
      for (i = 0; i < s.drips.length; i++) {
        var dp = s.drips[i];
        var ph = wrap(t * 0.07 + dp.pha, 1);
        var dai = day * dp.dai * easeOut4(ph * 1.5);
        var dx = dp.x * w;
        var dy = day * 0.45;
        var rr = u * dp.r * 0.5;
        ctx.beginPath();
        ctx.moveTo(dx - rr * 0.75, dy);
        ctx.quadraticCurveTo(dx - rr, dy + dai * 0.7, dx - rr * 0.95, dy + dai);
        ctx.arc(dx, dy + dai, rr * 0.95, Math.PI, 0, true);
        ctx.quadraticCurveTo(dx + rr, dy + dai * 0.7, dx + rr * 0.75, dy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // ── bong bóng sủi lên ──
      ctx.save();
      for (i = 0; i < s.bubbles.length; i++) {
        var b = s.bubbles[i];
        var p = wrap(b.pha + (t * b.sp) / SUI, 1);
        var bx = b.x * w + Math.sin(t * b.lac + b.g) * u * 1.4;
        var by = h * (1.04 - p * 1.1);
        if (by < -u * 2) continue;
        var giua = bx > w * 0.16 && bx < w * 0.84 && by > h * 0.2 && by < h * 0.76;
        if (giua && (s.quiet || b.r > u * 0.32)) continue;
        var mo = (0.3 + (b.r / u) * 0.5) * (1 - Math.abs(p - 0.5) * 0.4) + cung * 0.3;
        ctx.globalAlpha = E.clamp01(mo);
        ctx.strokeStyle = 'rgba(255, 230, 176, .95)';
        ctx.lineWidth = Math.max(1, b.r * 0.28);
        ctx.beginPath();
        ctx.arc(bx, by, b.r * (1 + cung * 0.25), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 242, 210, .16)';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── nắp chai trên bàn ──
      for (i = 0; i < s.capPos.length; i++) {
        var cp = s.capPos[i];
        var img = s.caps[cp.k];
        var cs = img.width * cp.s;
        ctx.save();
        ctx.translate(cp.x * w, cp.y * h);
        ctx.rotate(cp.g + Math.sin(t * 0.3 + i) * 0.03);
        ctx.globalAlpha = 0.95;
        ctx.drawImage(img, -cs / 2, -cs / 2, cs, cs);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // ── hai vại bia, cụng nhau mỗi lần chuyển cảnh ──
      var mw = s.mug.width;
      var mh = s.mug.height;
      var nghieng = 0.05 + cung * 0.3;
      var xich = cung * u * 3.4;
      /* ⚠️ Chân vại phải nằm HẲN trong khung. Đặt sát mép (0.995) là đáy cong của vại bị
         cắt cụt — nhìn như vại chìm xuống bàn (đã vấp ở lượt dựng đầu). */
      var chan = h * 0.955;
      ctx.save();
      ctx.translate(w * (s.portrait ? 0.21 : 0.16) + xich, chan);
      ctx.rotate(nghieng);
      ctx.drawImage(s.mug, -mw / 2, -mh);
      ctx.restore();
      ctx.save();
      ctx.translate(w * (s.portrait ? 0.79 : 0.84) - xich, chan);
      ctx.scale(-1, 1);
      ctx.rotate(nghieng);
      ctx.drawImage(s.mug, -mw / 2, -mh);
      ctx.restore();

      // ── bọt bắn khi cụng ──
      if (cung > 0.02) {
        var nq = Math.round(28 * ev.detail);
        var ds = s.drop.width;
        ctx.save();
        for (i = 0; i < nq; i++) {
          var a = (i / nq) * TAU + cung * 1.2;
          var k = 1 - cung;
          var bay = easeOut4(k) * u * (6 + (i % 5) * 2.6);
          var px = w / 2 + Math.cos(a) * bay * 1.6;
          var py = h * 0.78 + Math.sin(a) * bay * 0.75 - easeOut4(k) * u * 3 + k * k * u * 9;
          ctx.globalAlpha = E.clamp01(cung * 1.2);
          ctx.drawImage(s.drop, px - ds / 2, py - ds / 2, ds, ds);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      // ── ánh lấp lánh trên mặt bàn ──
      var gn = Math.round((s.portrait ? 8 : 12) * ev.detail);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 216, 140, .55)';
      for (i = 0; i < gn; i++) {
        var hx = E.hash2(i, 3) * w;
        var hy = h * (0.7 + E.hash2(i, 9) * 0.28);
        var nhap = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7);
        var r2 = u * 0.2 * nhap;
        if (r2 < 0.4) continue;
        ctx.globalAlpha = 0.25 + nhap * 0.4;
        ctx.beginPath();
        ctx.arc(hx, hy, r2, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.26, w / 2, h * 0.45, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(18, 9, 3, .6)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
