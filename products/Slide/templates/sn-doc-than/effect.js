/*
 * Mẫu sinh nhật "Hội độc thân vui tính" (sn-doc-than) — user đặt hàng 2026-10-05: mừng sinh nhật
 * người "ế lâu năm", nên đùa vui chứ KHÔNG được mỉa mai.
 *
 * Cả màn là một chiều sa mạc hồng đào — sống như XƯƠNG RỒNG, một mình vẫn nở hoa:
 *   - nền kem đào chuyển hồng cát, mặt trời tròn nhạt treo cao;
 *   - đồi cát thoai thoải ở chân màn;
 *   - mấy chậu XƯƠNG RỒNG đất nung hai mép dưới, cây to nhất ĐỘI NÓN SINH NHẬT và nở hoa hồng;
 *   - một quả BÓNG BAY buộc dây vào cây xương rồng, và một quả nữa đã bay mất hút trên cao
 *     (đùa nhẹ: "người kia chưa tới") — bay lên chứ không rơi xuống, nhịp phải vui;
 *   - tim nét mảnh và hoa giấy lững lờ bay lên.
 *
 * Chuyển cảnh: xương rồng bật thêm một bông hoa, hoa giấy bung ra, quả bóng nảy lên một nhịp.
 *
 * ⚠️ Vui chứ KHÔNG mỉa: không có tim vỡ, không gạch chéo, không chữ chê. Cái hài nằm ở hình
 *    (xương rồng đội nón, bóng bay lạc) để lời chúc của khách tự quyết giọng điệu.
 * ⚠️ Giữa khung để TRỐNG cho chữ: xương rồng bám hai mép dưới, mặt trời treo cao, hoa giấy thưa
 *    ở giữa. Bật `quiet` (slide ảnh) thì hoa giấy né hẳn vùng giữa.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống màn chiếu.
 * ⚠️ Nền SÁNG: chữ nâu đất, nệm quanh chữ phải SÁNG — ngược hẳn mẫu "Hội mê bia" cùng đợt.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var NO = 2.6;          // một nhịp "nở hoa" kéo dài 2,6 giây
  var LEN = 17;          // một mẩu hoa giấy đi hết chiều cao màn trong 17 giây

  var KEM = '#fdeedd';
  var CAT = '#f4c9a4';
  var CAT_SAU = '#e9b184';
  var XANH = '#6aa06b';
  var XANH_SAU = '#4d7d51';
  var DAT = '#c9714a';
  var HOA = '#f2748f';
  var NAU = '#7a4a31';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Chậu đất nung + cây xương rồng. kieu 0 = cây cột có hai tay, 1 = cây tròn mập, 2 = cây cao gầy. */
  function buildCactus(S, kieu, coNon) {
    var W = S * 2.2;
    /* ⚠️ Canvas phải CAO HƠN cây: nón sinh nhật đội trên ngọn, tính thiếu là nó rơi vào toạ độ ÂM
       rồi bị cắt mất sạch mà chẳng báo gì (đã vấp ở lượt dựng đầu). */
    var H = S * 3.7;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var chauY = H - S * 0.92;
    // ngọn cây theo TỪNG KIỂU — đừng đoán một con số chung
    var ngonY = chauY - S * (kieu === 1 ? 1.25 : kieu === 2 ? 1.85 : 1.65);
    var i;

    function than(x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x - w / 2, y + h);
      g.lineTo(x - w / 2, y + r);
      g.quadraticCurveTo(x - w / 2, y, x, y);
      g.quadraticCurveTo(x + w / 2, y, x + w / 2, y + r);
      g.lineTo(x + w / 2, y + h);
      g.closePath();
      g.fill();
    }

    g.fillStyle = XANH;
    if (kieu === 1) {
      than(cx, chauY - S * 1.25, S * 1.15, S * 1.3, S * 0.56);
    } else if (kieu === 2) {
      than(cx, chauY - S * 1.85, S * 0.6, S * 1.9, S * 0.3);
    } else {
      than(cx, chauY - S * 1.65, S * 0.72, S * 1.7, S * 0.36);
      // hai tay
      g.save();
      g.translate(cx - S * 0.36, chauY - S * 0.95);
      g.rotate(-0.1);
      than(0, 0, S * 0.42, S * 0.5, S * 0.21);
      g.restore();
      than(cx - S * 0.56, chauY - S * 1.15, S * 0.42, S * 0.62, S * 0.21);
      than(cx + S * 0.56, chauY - S * 1.35, S * 0.42, S * 0.82, S * 0.21);
      g.fillStyle = XANH;
      g.fillRect(cx - S * 0.56, chauY - S * 0.62, S * 1.12, S * 0.18);
    }

    // sống gân dọc cho ra dáng xương rồng
    g.strokeStyle = 'rgba(42, 86, 48, .3)';
    g.lineWidth = Math.max(1, S * 0.035);
    for (i = -1; i <= 1; i++) {
      g.beginPath();
      g.moveTo(cx + i * S * 0.2, chauY - S * (kieu === 2 ? 1.75 : 1.5));
      g.lineTo(cx + i * S * 0.2, chauY - S * 0.1);
      g.stroke();
    }
    // gai
    g.strokeStyle = 'rgba(250, 244, 230, .75)';
    g.lineWidth = Math.max(1, S * 0.03);
    for (i = 0; i < 14; i++) {
      var gx = cx + (((i * 37) % 60) / 100 - 0.3) * S;
      var gy = chauY - S * (0.2 + ((i * 53) % 130) / 100);
      g.beginPath();
      g.moveTo(gx - S * 0.05, gy);
      g.lineTo(gx + S * 0.05, gy);
      g.stroke();
    }

    // chậu đất nung
    g.fillStyle = DAT;
    g.beginPath();
    g.moveTo(cx - S * 0.78, chauY);
    g.lineTo(cx + S * 0.78, chauY);
    g.lineTo(cx + S * 0.6, chauY + S * 0.86);
    g.lineTo(cx - S * 0.6, chauY + S * 0.86);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(0, 0, 0, .14)';
    g.fillRect(cx - S * 0.78, chauY, S * 1.56, S * 0.2);
    g.fillStyle = 'rgba(255, 255, 255, .18)';
    g.fillRect(cx - S * 0.62, chauY + S * 0.26, S * 0.18, S * 0.5);

    // nón sinh nhật đội trên ngọn
    if (coNon) {
      var ny = ngonY + S * 0.12;
      g.fillStyle = HOA;
      g.beginPath();
      g.moveTo(cx, ny - S * 0.78);
      g.lineTo(cx + S * 0.4, ny);
      g.lineTo(cx - S * 0.4, ny);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(255, 255, 255, .6)';
      for (i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(cx - S * 0.18 + i * S * 0.18, ny - S * 0.18 - i * S * 0.12, S * 0.055, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#fbe16a';
      g.beginPath();
      g.arc(cx, ny - S * 0.84, S * 0.1, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Bông hoa xương rồng năm cánh. */
  function buildFlower(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var i;
    g.fillStyle = HOA;
    for (i = 0; i < 5; i++) {
      g.save();
      g.translate(S / 2, S / 2);
      g.rotate((i / 5) * TAU);
      g.beginPath();
      g.ellipse(0, -S * 0.26, S * 0.15, S * 0.24, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#fbe16a';
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.13, 0, TAU);
    g.fill();
    return c;
  }

  /** Quả bóng bay có dây. */
  function buildBalloon(S, mau) {
    var W = S * 1.3;
    var H = S * 2.6;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var cx = W / 2;
    var cy = S * 0.82;
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(cx, cy + S * 0.86);
    g.bezierCurveTo(cx - S * 0.62, cy + S * 0.4, cx - S * 0.6, cy - S * 0.78, cx, cy - S * 0.78);
    g.bezierCurveTo(cx + S * 0.6, cy - S * 0.78, cx + S * 0.62, cy + S * 0.4, cx, cy + S * 0.86);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .42)';
    g.beginPath();
    g.ellipse(cx - S * 0.2, cy - S * 0.28, S * 0.13, S * 0.22, -0.4, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(122, 74, 49, .5)';
    g.lineWidth = Math.max(1, S * 0.035);
    g.beginPath();
    g.moveTo(cx, cy + S * 0.86);
    g.quadraticCurveTo(cx + S * 0.22, cy + S * 1.3, cx - S * 0.08, H - S * 0.06);
    g.stroke();
    return c;
  }

  /** Mẩu hoa giấy. */
  function buildConfetti(S, mau) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.fillStyle = mau;
    g.fillRect(S * 0.28, S * 0.06, S * 0.44, S * 0.88);
    return c;
  }

  /** Trái tim nét mảnh (chỉ nét, không tô — nhẹ nhàng, không "nặng tình"). */
  function buildHeart(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var cx = S / 2;
    var cy = S * 0.54;
    var w = S * 0.68;
    var h = S * 0.62;
    g.strokeStyle = 'rgba(242, 116, 143, .85)';
    g.lineWidth = Math.max(1, S * 0.08);
    g.beginPath();
    g.moveTo(cx, cy + h * 0.42);
    g.bezierCurveTo(cx - w * 0.72, cy - h * 0.12, cx - w * 0.3, cy - h * 0.66, cx, cy - h * 0.24);
    g.bezierCurveTo(cx + w * 0.3, cy - h * 0.66, cx + w * 0.72, cy - h * 0.12, cx, cy + h * 0.42);
    g.closePath();
    g.stroke();
    return c;
  }

  E.define('sn-doc-than', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      var S = Math.round(u * (s.portrait ? 5.8 : 6.6));
      s.cactus = [buildCactus(S, 0, true), buildCactus(Math.round(S * 0.78), 1, false),
        buildCactus(Math.round(S * 0.86), 2, false)];
      s.flower = buildFlower(Math.round(u * 1.5));
      s.balloon = buildBalloon(Math.round(u * 2.6), HOA);
      s.balloonXa = buildBalloon(Math.round(u * 1.1), '#8fb8e8');
      s.heart = buildHeart(Math.round(u * 2));
      s.confetti = [buildConfetti(Math.round(u * 0.9), HOA), buildConfetti(Math.round(u * 0.9), '#fbe16a'),
        buildConfetti(Math.round(u * 0.9), '#8fb8e8'), buildConfetti(Math.round(u * 0.9), XANH)];

      // chỗ đứng của mấy chậu xương rồng — bám hai mép dưới, chừa giữa cho chữ
      s.chau = s.portrait
        ? [{ x: 0.17, k: 0, s: 1 }, { x: 0.84, k: 2, s: 0.92 }, { x: 0.36, k: 1, s: 0.72 }]
        : [{ x: 0.12, k: 0, s: 1 }, { x: 0.88, k: 2, s: 0.95 }, { x: 0.23, k: 1, s: 0.74 },
          { x: 0.78, k: 1, s: 0.66 }];

      // hoa trên ngọn: mỗi chậu vài bông, nở thêm lúc chuyển cảnh
      var hoa = [];
      for (i = 0; i < s.chau.length * 2; i++) {
        hoa.push({ c: i % s.chau.length, dx: (rand() - 0.5) * 0.9, dy: rand() * 0.5, pha: rand() });
      }
      s.hoa = hoa;

      var n = Math.round((s.portrait ? 16 : 24) * s.density);
      var cf = [];
      for (i = 0; i < n; i++) {
        cf.push({
          x: rand(), pha: rand(), sp: 0.6 + rand() * 0.9, k: Math.floor(rand() * 4),
          xoay: (rand() - 0.5) * 3, lac: 0.5 + rand() * 1.4, g: rand() * TAU
        });
      }
      s.cfPos = cf;

      var tim = [];
      for (i = 0; i < (s.portrait ? 4 : 6); i++) {
        tim.push({ x: 0.06 + rand() * 0.88, pha: rand(), sp: 0.4 + rand() * 0.5, lac: 0.4 + rand() });
      }
      s.timPos = tim;

      // đồi cát
      s.doi = [];
      for (i = 0; i < 3; i++) {
        s.doi.push({ y: 0.74 + i * 0.07, bien: 0.03 + rand() * 0.03, pha: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      // nhịp "nở hoa" lúc chuyển cảnh
      var no = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / NO;
        if (q >= 0 && q < 1) no = Math.max(no, 1 - q);
      }

      // ── trời sa mạc ──
      var troi = ctx.createLinearGradient(0, 0, 0, h);
      troi.addColorStop(0, '#f8c9a6');
      troi.addColorStop(0.44, KEM);
      troi.addColorStop(1, '#efbb92');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      // mặt trời tròn nhạt treo cao
      var sx = w * (s.portrait ? 0.5 : 0.5);
      var sy = h * (s.portrait ? 0.16 : 0.17);
      var sr = Math.min(w, h) * (s.portrait ? 0.2 : 0.19);
      var quang = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 2.1);
      quang.addColorStop(0, 'rgba(255, 214, 170, .55)');
      quang.addColorStop(1, 'rgba(255, 214, 170, 0)');
      ctx.fillStyle = quang;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255, 232, 198, .72)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();

      // ── đồi cát ──
      for (i = 0; i < s.doi.length; i++) {
        var d = s.doi[i];
        ctx.fillStyle = i === s.doi.length - 1 ? CAT_SAU : 'rgba(233, 177, 132, ' + (0.4 + i * 0.2) + ')';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * d.y);
        for (var x = 0; x <= w; x += w / 24) {
          ctx.lineTo(x, h * (d.y + Math.sin(x / w * 3.2 + d.pha) * d.bien));
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }

      // ── hoa giấy lững lờ bay lên ──
      ctx.save();
      for (i = 0; i < s.cfPos.length; i++) {
        var cf = s.cfPos[i];
        var p = wrap(cf.pha + (t * cf.sp) / LEN, 1);
        var cx2 = cf.x * w + Math.sin(t * cf.lac + cf.g) * u * 2.2;
        var cy2 = h * (1.05 - p * 1.12);
        var giua = cx2 > w * 0.18 && cx2 < w * 0.82 && cy2 > h * 0.2 && cy2 < h * 0.74;
        if (giua && s.quiet) continue;
        var img = s.confetti[cf.k];
        var cs = img.width * (1 + no * 0.4);
        ctx.save();
        ctx.translate(cx2, cy2);
        ctx.rotate(t * cf.xoay + cf.g);
        ctx.globalAlpha = (giua ? 0.4 : 0.85) * (1 - Math.abs(p - 0.5) * 0.5) + no * 0.2;
        ctx.drawImage(img, -cs / 2, -cs / 2, cs, cs);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── tim nét mảnh bay lên ──
      ctx.save();
      var hs = s.heart.width;
      for (i = 0; i < s.timPos.length; i++) {
        var tm = s.timPos[i];
        var p2 = wrap(tm.pha + (t * tm.sp) / LEN, 1);
        var hx = tm.x * w + Math.sin(t * tm.lac + i) * u * 3;
        var hy = h * (1.02 - p2 * 1.1);
        if (hx > w * 0.2 && hx < w * 0.8 && hy > h * 0.22 && hy < h * 0.72) continue;
        ctx.globalAlpha = 0.5 * (1 - Math.abs(p2 - 0.5) * 0.8);
        ctx.drawImage(s.heart, hx - hs / 2, hy - hs / 2);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── quả bóng đã bay mất hút trên cao (đùa nhẹ) ──
      var bxa = s.balloonXa;
      var pxa = wrap(t / 55, 1);
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.translate(w * (0.72 + Math.sin(t * 0.09) * 0.03), h * (0.42 - pxa * 0.3));
      ctx.rotate(Math.sin(t * 0.3) * 0.12);
      ctx.drawImage(bxa, -bxa.width / 2, -bxa.height / 2);
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── mấy chậu xương rồng ──
      var chanY = h * 0.985;
      for (i = 0; i < s.chau.length; i++) {
        var ch = s.chau[i];
        var img2 = s.cactus[ch.k];
        var cw = img2.width * ch.s;
        var chh = img2.height * ch.s;
        ctx.save();
        ctx.translate(ch.x * w, chanY);
        ctx.rotate(Math.sin(t * 0.5 + i) * 0.012);
        ctx.drawImage(img2, -cw / 2, -chh, cw, chh);
        ctx.restore();
      }

      // hoa nở trên ngọn — nhịp chuyển cảnh thì bung to ra
      var fs = s.flower.width;
      for (i = 0; i < s.hoa.length; i++) {
        var f = s.hoa[i];
        var ch2 = s.chau[f.c];
        if (!ch2) continue;
        var img3 = s.cactus[ch2.k];
        var chh2 = img3.height * ch2.s;
        var fx = ch2.x * w + f.dx * u * 3.4;
        var fy = chanY - chh2 * (0.62 + f.dy * 0.3);
        var nhip = 0.75 + Math.sin(t * 0.8 + f.pha * TAU) * 0.08 + no * 0.5;
        var ss = fs * nhip * ch2.s;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(f.pha * TAU);
        ctx.globalAlpha = E.clamp01(0.8 + no * 0.2);
        ctx.drawImage(s.flower, -ss / 2, -ss / 2, ss, ss);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // ── quả bóng buộc vào cây xương rồng to nhất ──
      var b = s.balloon;
      var cTo = s.chau[0];
      var nay = easeOut4(1 - no) * (no > 0 ? 1 : 0);
      ctx.save();
      ctx.translate(cTo.x * w + u * 3.4 + Math.sin(t * 0.6) * u * 0.5,
        chanY - s.cactus[cTo.k].height * cTo.s - u * (2.4 + nay * 1.6) + Math.sin(t * 0.9) * u * 0.4);
      ctx.rotate(Math.sin(t * 0.7) * 0.1);
      ctx.drawImage(b, -b.width / 2, -b.height * 0.42);
      ctx.restore();

      // ── nắng rọi rất nhẹ cho chữ giữa màn tách khỏi nền ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.2, w / 2, h * 0.46, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(255, 248, 238, .3)');
      vig.addColorStop(0.6, 'rgba(255, 244, 230, .08)');
      vig.addColorStop(1, 'rgba(214, 142, 100, .3)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
