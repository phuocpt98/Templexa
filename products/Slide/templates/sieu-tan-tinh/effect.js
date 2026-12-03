/*
 * Mẫu cưới "Siêu Tân Tinh" (sieu-tan-tinh) — user đặt 2026-10-27: "3 mẫu slide thông tin cưới liên quan tới sao lấp
 * lánh, thiên hà…, hiệu ứng chuyển cảnh đẹp mắt, tone màu tự chọn".
 *
 * Tông: trời CHÀM ĐÊM + tinh vân HỒNG ĐÀO + ánh VÀNG HỒNG. Sao lấp lánh bốn cánh màu vàng hồng.
 *
 * CHUYỂN CẢNH = MỘT NGÔI SAO BÙNG NỔ ở giữa khung:
 *   1. co lại (0 → CO giây): một điểm sáng tụ lại giữa khung, quầng co dần, sáng dần;
 *   2. nổ: loé trắng hồng cả khung, SÓNG XUNG KÍCH hình vòng lan ra tới bốn góc, MẢNH VỠ bắn ra theo hướng tâm;
 *   3. tàn tích: một VÒNG TINH VÂN nhiều màu nở chậm rồi tan trong vài giây — mỗi lần chuyển cảnh để lại một vòng.
 * Chữ cảnh mới gắn vào ở 72% DROP — ngay sau tiếng nổ, lúc loé sáng đang tắt.
 *
 * ⚠️ `ev.drops` là MẢNG các mốc. Mỗi mốc tự vẽ phần của nó (vòng tàn tích của lần nổ trước vẫn tan tiếp khi lần sau
 *    nổ) — không lấy "mốc gần nhất" rồi vẽ lại từ đầu, kẻo vòng cũ biến mất trong một khung.
 * ⚠️ Mọi thứ của một lần nổ phải LÊN TỪ 0 bằng đường cong trơn (smooth) — bật thẳng lên 1 là giật (xem sao-luon).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.0;
  var CO = 0.55;        // giây ngôi sao co lại trước khi nổ
  var SONG = 2.6;       // sóng xung kích lan hết khung trong chừng ấy giây
  var VO = 3.2;         // mảnh vỡ bay trong chừng ấy giây
  var TAN = 8;          // vòng tàn tích sống chừng ấy giây

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 3);
  }

  /** Một tầng sao: lõi đúng một điểm ảnh đặc, độ sáng luỹ thừa 4 (xem dai-ngan-ha — sao thật hầu hết rất mờ). */
  function buildStars(W, H, rand, so, sangMax, chiLayDiem) {
    var c = chiLayDiem ? null : E.makeCanvas(W, H);
    var g = c ? c.getContext('2d') : null;
    var ds = [];
    for (var i = 0; i < so; i++) {
      var x = Math.floor(rand() * W);
      var y = Math.floor(rand() * H);
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.05 + m * 1.15) * sangMax);
      var am = rand();
      // đa số trắng ấm, một ít hồng đào, rất ít vàng
      var mau = am < 0.18 ? '255, 214, 200' : am > 0.9 ? '255, 230, 180' : '255, 248, 244';
      if (chiLayDiem) {
        ds.push({ x: x, y: y, a: a, mau: mau, r: m > 0.75 ? 0.6 + (m - 0.75) * 4 : 0, pha: rand() * TAU, sp: 0.4 + rand() * 1.3 });
        continue;
      }
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      g.fillRect(x, y, 1, 1);
    }
    return chiLayDiem ? ds : c;
  }

  /* ── Nhiễu fbm (value noise nhiều tầng) cho TINH VÂN ──
     ⚠️ Lần đầu dựng tinh vân bằng mấy chục đốm tròn chồng lên nhau: ra một chùm CỤC TRÒN như bụi dính ống kính, không ra
     mây. Mây thật là nhiễu nhiều tầng tần số (to + vừa + nhỏ) cắt ngưỡng — mép rách, có sợi, có lỗ hổng tự nhiên.
     Dùng hàm băm E.hash2 (không dùng sin(x*12.98…) — phóng to nổi vân ngang, xem dai-ngan-ha). */
  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 5; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /**
   * Tinh vân: dựng ở ĐỘ PHÂN GIẢI THẤP rồi phóng to (mép tự mềm). `dam` = các đám mây [x, y, bán kính] (0..1 theo khung)
   * — chừa giữa khung cho chữ. `bang` = dải màu theo mật độ: [[ngưỡng, r, g, b], ...] từ loãng tới đặc.
   */
  function buildNebula(NW, NH, seed, dam, bang, dam_do) {
    NW = Math.max(1, Math.round(NW) || 1);
    NH = Math.max(1, Math.round(NH) || 1);
    var c = E.makeCanvas(NW, NH);
    var g = c.getContext('2d');
    var img = g.createImageData(NW, NH);
    var d = img.data;
    var ar = NW / NH;
    for (var j = 0; j < NH; j++) {
      var v = j / (NH - 1);
      for (var i = 0; i < NW; i++) {
        var u = i / (NW - 1);
        var m = 0;
        for (var k = 0; k < dam.length; k++) {
          var dx = (u - dam[k][0]) * ar;
          var dy = v - dam[k][1];
          m = Math.max(m, Math.exp(-(dx * dx + dy * dy) / (dam[k][2] * dam[k][2])));
        }
        if (m < 0.02) continue;
        var n = fbm(u * 3.2 * ar, v * 3.2, seed);
        var n2 = fbm(u * 6 * ar + 9, v * 6 + 4, seed + 50);
        var dens = Math.max(0, Math.min(1, (n * 0.75 + m * 0.55 - 0.48) / 0.4));
        // sợi bụi tối cắt qua thân mây
        dens *= 1 - 0.7 * Math.max(0, Math.min(1, (n2 - 0.56) / 0.14));
        if (dens <= 0) continue;
        // màu theo mật độ (loãng -> đặc), pha thêm theo n2 cho có vân màu
        var kk = Math.min(bang.length - 1.001, (dens * 0.8 + n2 * 0.35) * (bang.length - 1));
        var b0 = bang[Math.floor(kk)];
        var b1 = bang[Math.floor(kk) + 1];
        var f = kk - Math.floor(kk);
        var p = (j * NW + i) * 4;
        d[p] = b0[0] + (b1[0] - b0[0]) * f;
        d[p + 1] = b0[1] + (b1[1] - b0[1]) * f;
        d[p + 2] = b0[2] + (b1[2] - b0[2]) * f;
        d[p + 3] = Math.min(1, dens * dens * dam_do) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Vòng tàn tích sau vụ nổ: vành nhiều đốm màu (hồng, cam đào, tím, vàng) có sợi, lòng vòng gần trong suốt. */
  function buildShell(N, rand) {
    var c = E.makeCanvas(N, N);
    var g = c.getContext('2d');
    var mau = ['255, 140, 150', '255, 190, 140', '200, 120, 255', '255, 226, 160', '255, 110, 190'];
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 220; i++) {
      var a = rand() * TAU;
      var rr = N * (0.36 + (rand() + rand() - 1) * 0.05);
      var x = N / 2 + Math.cos(a) * rr;
      var y = N / 2 + Math.sin(a) * rr;
      var r = N * (0.015 + rand() * 0.045);
      var m = mau[i % mau.length];
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(' + m + ', ' + (0.12 + rand() * 0.2).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + m + ', 0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // sợi tơ hướng tâm mảnh
    g.lineCap = 'round';
    for (var j = 0; j < 90; j++) {
      var b = rand() * TAU;
      var r0 = N * (0.28 + rand() * 0.06);
      var r1 = r0 + N * (0.06 + rand() * 0.1);
      g.strokeStyle = 'rgba(' + mau[j % mau.length] + ', ' + (0.08 + rand() * 0.14).toFixed(3) + ')';
      g.lineWidth = N * (0.002 + rand() * 0.004);
      g.beginPath();
      g.moveTo(N / 2 + Math.cos(b) * r0, N / 2 + Math.sin(b) * r0);
      g.lineTo(N / 2 + Math.cos(b + 0.03) * r1, N / 2 + Math.sin(b + 0.03) * r1);
      g.stroke();
    }
    return c;
  }

  /** Sao lấp lánh bốn cánh (vàng hồng), dựng sẵn. */
  function buildFlare(R, mau) {
    R = Math.max(2, Math.round(R) || 2);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, .95)');
    q.addColorStop(0.16, 'rgba(' + mau + ', .5)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 250, 240, .85)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.045, R - d[1] * R - d[0] * R * 0.045,
        d[0] * R * 2 + d[1] * R * 0.09, d[1] * R * 2 + d[0] * R * 0.09);
    });
    return c;
  }

  function veTang(ctx, anh, w, h, dx, dy, alpha) {
    var ox = wrap(dx, w);
    var oy = wrap(dy, h);
    ctx.globalAlpha = alpha;
    ctx.drawImage(anh, ox - w, oy - h, w, h);
    ctx.drawImage(anh, ox, oy - h, w, h);
    ctx.drawImage(anh, ox - w, oy, w, h);
    ctx.drawImage(anh, ox, oy, w, h);
    ctx.globalAlpha = 1;
  }

  /** Một lần nổ (q = giây kể từ mốc, đã ≥ 0). Vẽ cộng sáng. `seed` xoay vòng tàn tích cho mỗi lần một khác. */
  function veVuNo(ctx, s, q, seed, manh) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var cx = w / 2;
    var cy = h * 0.5;
    var maxR = Math.hypot(w, h) * 0.53;
    var i;

    // 1. co lại: quầng co dần, lõi sáng dần — rồi tắt nhanh ngay sau tiếng nổ
    if (q < CO + 0.5) {
      var kc = E.smooth(q / CO);
      var tat = 1 - E.smooth((q - CO) / 0.3);
      // quầng co dần (nhạt) + ngôi sao bốn cánh ở giữa loé to dần, rung nhẹ trước khi nổ
      var rq = u * (16 - 12 * kc);
      ctx.globalAlpha = Math.min(1, kc * tat * 0.35 * manh);
      ctx.drawImage(s.spLoi, cx - rq, cy - rq, rq * 2, rq * 2);
      // ⚠️ rung chậm thôi: 7 Hz (sin(q*46)) ở 30 hình/giây đọc ra NHẤP NHÁY, đo được nhọn 2,42× sát ngưỡng giật
      var rung = 1 + 0.07 * Math.sin(q * 22) * kc;
      var rl = u * (1.4 + 3.2 * kc * kc) * rung;
      ctx.globalAlpha = Math.min(1, kc * tat * manh);
      ctx.drawImage(s.flare, cx - rl * 2, cy - rl * 2, rl * 4, rl * 4);
    }

    // 2a. loé sáng cả khung
    var loe = E.smooth((q - CO + 0.06) / 0.12) * (1 - E.smooth((q - CO - 0.06) / 1.0));
    if (loe > 0.005) {
      var rf = u * 40 * (0.55 + 0.45 * E.smooth((q - CO) / 0.4));
      ctx.globalAlpha = Math.min(1, loe * 0.75 * manh);
      ctx.drawImage(s.spLoi, cx - rf, cy - rf, rf * 2, rf * 2);
      ctx.globalAlpha = loe * 0.16 * manh;
      ctx.fillStyle = '#ffb59a';
      ctx.fillRect(0, 0, w, h);
    }

    // 2b. sóng xung kích: một vòng sáng lan ra, mỏng và nhạt dần
    var ks = (q - CO) / SONG;
    if (ks > 0 && ks < 1) {
      var R = easeOut(ks) * maxR;
      var as = E.smooth(ks / 0.04) * Math.pow(1 - ks, 1.3) * manh;
      ctx.lineCap = 'round';
      [[u * (5.5 - 3.5 * ks), 0.12, '255, 140, 150'], [u * (2.2 - 1.2 * ks), 0.3, '255, 196, 160'],
        [Math.max(1, u * (0.5 - 0.25 * ks)), 0.85, '255, 244, 228']].forEach(function (l) {
        ctx.globalAlpha = Math.min(1, as);
        ctx.strokeStyle = 'rgba(' + l[2] + ', ' + l[1] + ')';
        ctx.lineWidth = Math.max(0.5, l[0]);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0.5, R), 0, TAU);
        ctx.stroke();
      });
    }

    // 2c. mảnh vỡ bắn ra theo hướng tâm: vệt ngắn, dài theo tốc độ (đạo hàm của easeOut)
    var kv = (q - CO) / VO;
    if (kv > 0 && kv < 1) {
      var di = easeOut(kv);
      var toc = 3 * Math.pow(1 - kv, 2);                // đạo hàm easeOut: nhanh lúc đầu, chậm dần
      var av = E.smooth(kv / 0.03) * Math.pow(1 - kv, 1.4) * manh;
      ctx.lineCap = 'round';
      for (i = 0; i < s.manhVo.length; i++) {
        var m = s.manhVo[i];
        var r1 = m.v * di * maxR;
        // đuôi ngắn, chỉ dài chút lúc mới bắn ra — vệt dài trông y như sao kéo vệt của mẫu "Du Hành Ánh Sao"
        var dai = Math.min(r1, u * (0.15 + toc * 0.7 * m.v));
        var ca = Math.cos(m.a);
        var sa = Math.sin(m.a);
        ctx.globalAlpha = Math.min(1, av * m.sang);
        ctx.strokeStyle = m.mau;
        ctx.lineWidth = m.day * u;
        ctx.beginPath();
        ctx.moveTo(cx + ca * (r1 - dai), cy + sa * (r1 - dai));
        ctx.lineTo(cx + ca * r1, cy + sa * r1);
        ctx.stroke();
        // đầu mảnh vỡ là một chấm sáng lấp lánh
        var nh = 0.55 + 0.45 * Math.sin(q * (9 + m.v * 7) + m.a * 5);
        var rb = u * (0.35 + m.day * 2.2) * nh;
        ctx.globalAlpha = Math.min(1, av * m.sang * nh);
        ctx.drawImage(s.spManh, cx + ca * r1 - rb, cy + sa * r1 - rb, rb * 2, rb * 2);
      }
    }

    // 3. vòng tàn tích: nở chậm, xoay rất chậm, rồi tan
    var kt = (q - CO) / TAN;
    if (kt > 0 && kt < 1) {
      var no = (0.18 + 0.82 * easeOut(Math.min(1, kt * 1.5))) * maxR * 1.35;
      var at = E.smooth(kt / 0.06) * (1 - E.smooth((kt - 0.35) / 0.65)) * 0.55 * manh;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(seed * 1.7 + q * 0.025);
      ctx.scale(1, 0.92);
      ctx.globalAlpha = Math.min(1, at);
      ctx.drawImage(s.shell, -no, -no, no * 2, no * 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  E.define('sieu-tan-tinh', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;

      // ── nền NƯỚNG MỘT LẦN: trời chàm + tinh vân + tầng sao xa (đứng yên) ──
      var nen = E.makeCanvas(W, H);
      var g = nen.getContext('2d');
      var troi = g.createLinearGradient(0, 0, W * 0.4, H);
      troi.addColorStop(0, '#0b0a20');
      troi.addColorStop(0.55, '#140d29');
      troi.addColorStop(1, '#0a0716');
      g.fillStyle = troi;
      g.fillRect(0, 0, W, H);
      var NW = 260;
      var NH = Math.max(40, Math.round(NW * h / w));
      // tinh vân hồng đào: một đám lớn góc trên phải, một đám góc dưới trái, một làn mỏng vắt ngang phía trên
      /* ⚠️ Bảng màu KHÔNG có sắc gần trắng: mây đặc mà trắng hồng thì qua lớp nệm tối ra MÂY GIÔNG XÁM, không ra tinh
         vân. Thêm một lớp quầng NHOÈ dưới lớp nét (nướng một lần) cho mây tự phát sáng. */
      var may = buildNebula(NW, NH, 11, [[0.86, 0.12, 0.42], [0.1, 0.9, 0.4], [0.45, -0.05, 0.22]],
        [[120, 50, 180], [200, 80, 190], [255, 105, 160], [255, 145, 140], [255, 185, 165]], 0.55);
      var mh = E.makeCanvas(W, H);
      var gm = mh.getContext('2d');
      gm.globalCompositeOperation = 'lighter';
      gm.filter = 'blur(' + Math.max(4, Math.round(W / 70)) + 'px)';   // trình duyệt không có filter thì chỉ mất lớp nhoè
      gm.globalAlpha = 0.9;
      gm.drawImage(may, 0, 0, W, H);
      gm.filter = 'none';
      gm.globalAlpha = 0.7;
      gm.drawImage(may, 0, 0, W, H);
      s.mayHong = mh;
      g.drawImage(buildStars(W, H, rand, Math.round(4200 * day), 0.5), 0, 0);
      s.nen = nen;
      // tầng sao giữa trôi rất chậm (blit, không làm tròn — nhoè nửa điểm ảnh không ai thấy)
      s.tangGiua = buildStars(W, H, rand, Math.round(1600 * day), 0.8);
      // tầng sao sáng: đứng yên, vẽ từng ngôi cho lấp lánh
      s.saoSang = buildStars(W, H, rand, Math.round(260 * day), 1, true);

      s.flare = buildFlare(Math.max(14, Math.round(s.u * 2)), '255, 196, 170');
      s.spManh = E.glow(Math.max(4, Math.round(s.u * 0.5)), [[0, 'rgba(255, 246, 236, 1)'], [0.35, 'rgba(255, 190, 160, .45)'], [1, 'rgba(255, 150, 160, 0)']]);
      s.spLoi = E.glow(Math.max(24, Math.round(s.u * 8)), [[0, 'rgba(255, 252, 246, 1)'], [0.12, 'rgba(255, 220, 200, .75)'],
        [0.4, 'rgba(255, 150, 150, .22)'], [1, 'rgba(255, 120, 150, 0)']]);
      s.shell = buildShell(Math.min(512, Math.max(256, Math.round(Math.max(w, h) / 3))), rand);

      // sao lấp lánh bốn cánh, nhịp so le
      var nhay = [];
      for (i = 0; i < (s.portrait ? 14 : 22); i++) {
        nhay.push({ x: rand(), y: rand(), pha: rand() * TAU, sp: 0.35 + rand() * 0.9, r: 0.45 + rand() * 0.8 });
      }
      s.nhay = nhay;

      // mảnh vỡ của mỗi vụ nổ (dùng chung cho mọi lần, xoay theo seed khi vẽ thì phức tạp — giữ nguyên, đủ đẹp)
      var mv = [];
      var mau = ['rgba(255, 236, 220, 1)', 'rgba(255, 170, 150, 1)', 'rgba(255, 214, 150, 1)', 'rgba(220, 160, 255, 1)'];
      var soMv = Math.round(170 * Math.min(1.4, s.density));
      for (i = 0; i < soMv; i++) {
        mv.push({ a: rand() * TAU, v: 0.25 + Math.pow(rand(), 0.6) * 0.85, sang: 0.35 + rand() * 0.65,
          day: 0.08 + rand() * 0.18, mau: mau[i % mau.length] });
      }
      s.manhVo = mv;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      ctx.drawImage(s.nen, 0, 0);

      // tinh vân thở chậm, trôi rất nhẹ
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.13);
      var dx = Math.sin(t * 0.021) * u * 1.2;
      var dy = Math.cos(t * 0.017) * u * 0.8;
      ctx.drawImage(s.mayHong, -w * 0.03 + dx, -h * 0.03 + dy, w * 1.06, h * 1.06);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      veTang(ctx, s.tangGiua, w, h, -t * u * 0.12, t * u * 0.03, 1);

      // sao sáng lấp lánh (đứng yên nên toạ độ nguyên, không có chuyện cả tầng bước một điểm ảnh)
      for (i = 0; i < s.saoSang.length; i++) {
        var n = s.saoSang[i];
        var a = n.a * (0.6 + 0.4 * Math.sin(t * n.sp + n.pha));
        if (n.r > 0) {
          ctx.fillStyle = 'rgba(' + n.mau + ', ' + (a * 0.18).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(n.x + 0.5, n.y + 0.5, n.r * 1.8, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(' + n.mau + ', ' + a.toFixed(3) + ')';
        ctx.fillRect(n.x, n.y, 1, 1);
      }

      // sao bốn cánh lấp lánh
      var Rf = s.flare.width / 2;
      for (i = 0; i < s.nhay.length; i++) {
        var f = s.nhay[i];
        var k = 0.5 + 0.5 * Math.sin(t * f.sp + f.pha);
        k = k * k * k;
        var sc = f.r * (0.35 + k * 0.75);
        ctx.globalAlpha = 0.1 + k * 0.85;
        ctx.drawImage(s.flare, f.x * w - Rf * sc, f.y * h - Rf * sc, Rf * 2 * sc, Rf * 2 * sc);
      }
      ctx.globalAlpha = 1;

      // ── các vụ nổ (mỗi mốc tự vẽ phần mình; mốc quá cũ thì đã tan hết) ──
      var drops = ev && ev.drops ? ev.drops : [];
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q < 0 || q > CO + TAN + 0.5) continue;
        veVuNo(ctx, s, q, (ev.dropsGone || 0) + i, s.burst);
      }
      ctx.restore();

      // ── nệm tối giữa khung (chữ sáng phải đọc được) + tối bốn góc ──
      var nem = ctx.createRadialGradient(w * 0.5, h * 0.52, 0, w * 0.5, h * 0.52, Math.max(w, h) * 0.38);
      nem.addColorStop(0, 'rgba(10, 6, 22, .42)');
      nem.addColorStop(0.6, 'rgba(10, 6, 22, .18)');
      nem.addColorStop(1, 'rgba(10, 6, 22, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(6, 4, 14, 0)');
      vig.addColorStop(1, 'rgba(6, 4, 14, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
