/*
 * Mẫu cưới "Du Hành Ánh Sao" (du-hanh-sao) — user đặt 2026-10-27: "3 mẫu slide thông tin cưới liên quan tới sao lấp
 * lánh, thiên hà…, hiệu ứng chuyển cảnh đẹp mắt, tone màu tự chọn".
 *
 * Tông: nửa đêm XANH THẪM + ánh BĂNG BẠC + chút TÍM OẢI HƯƠNG.
 *
 * Nền: TRƯỜNG SAO 3 CHIỀU — mỗi ngôi có toạ độ (x, y, z), chiếu phối cảnh lên màn; cả trường trôi rất chậm về phía
 * người xem (sao xa ở giữa, tới gần thì dạt ra mép, to và sáng dần). Thêm một tầng sao xa đứng yên + tinh vân mờ làm
 * "đáy" trời, và sao bốn cánh lấp lánh.
 *
 * CHUYỂN CẢNH = NHẢY SIÊU TỐC: tốc độ bay vọt lên rồi hạ dần — sao kéo thành VỆT DÀI toả ra từ tâm, một luồng sáng
 * xanh băng như đường hầm, cả trường sao xoay nhẹ; hạ tốc xong là tới một khoảng trời mới.
 * Cách làm: BẺ CONG ĐỒNG HỒ đường bay. `di` (quãng đã bay) = t*TOC + WARP*smooth(q) cho mỗi mốc; độ dài vệt sao lấy từ
 * TỐC ĐỘ TỨC THỜI (đạo hàm của `di`) nên vệt dài ra / ngắn lại trơn tru, không giật.
 * ⚠️ `di` chỉ TĂNG. Mốc đã rơi khỏi danh sách 8 mốc vẫn phải cộng trọn WARP (ev.dropsGone), kẻo sao giật lùi.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var NHAY = 2.8;      // một cú nhảy siêu tốc kéo dài chừng ấy giây
  var WARP = 22;       // quãng bay thêm trong một cú nhảy (đơn vị của `di`)
  var TOC = 1.5;       // tốc độ trôi thường
  var SAU = 0.045;     // `di` tăng 1 thì độ sâu z giảm chừng ấy
  var ZN = 0.06;       // gần nhất (z nhỏ hơn là đã bay qua người xem)
  var VET = 0.13;      // vệt sao = quãng sâu đi được trong chừng ấy giây

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /** Tầng sao xa đứng yên: lõi đúng một điểm ảnh đặc, độ sáng luỹ thừa 4. */
  function buildStars(W, H, rand, so, sangMax) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    for (var i = 0; i < so; i++) {
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.05 + m * 1.1) * sangMax);
      var am = rand();
      var mau = am < 0.25 ? '196, 220, 255' : am > 0.9 ? '214, 200, 255' : '244, 248, 255';
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(rand() * H), 1, 1);
    }
    return c;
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

  function buildFlare(R) {
    R = Math.max(2, Math.round(R) || 2);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, .95)');
    q.addColorStop(0.16, 'rgba(196, 222, 255, .5)');
    q.addColorStop(1, 'rgba(170, 200, 255, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(236, 244, 255, .85)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.045, R - d[1] * R - d[0] * R * 0.045,
        d[0] * R * 2 + d[1] * R * 0.09, d[1] * R * 2 + d[0] * R * 0.09);
    });
    return c;
  }

  // Ba sắc vệt sao: trắng băng, xanh băng, tím oải hương
  var MAU = ['236, 244, 255', '150, 196, 255', '196, 168, 255'];
  /* Số bậc độ sáng — gom vệt cùng màu + cùng bậc + cùng bề dày thành MỘT đường vẽ. Ít bậc quá thì mỗi ngôi sáng lên
     theo từng nấc thấy được khi bay lại gần. */
  var MUC = 10;

  E.define('du-hanh-sao', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;

      var nen = E.makeCanvas(W, H);
      var g = nen.getContext('2d');
      var troi = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
      troi.addColorStop(0, '#0b1430');
      troi.addColorStop(0.6, '#070c22');
      troi.addColorStop(1, '#03050f');
      g.fillStyle = troi;
      g.fillRect(0, 0, W, H);
      var NW = 240;
      var NH = Math.max(40, Math.round(NW * h / w));
      g.globalCompositeOperation = 'lighter';
      g.drawImage(buildNebula(NW, NH, 23, [[0.88, 0.1, 0.4], [0.08, 0.92, 0.38], [0.05, 0.08, 0.22]],
        [[40, 60, 140], [70, 110, 220], [120, 170, 255], [170, 150, 255], [220, 236, 255]], 0.75), 0, 0, W, H);
      g.drawImage(buildStars(W, H, rand, Math.round(3600 * day), 0.55), 0, 0);
      s.nen = nen;

      /* Trường sao 3 chiều. x, y rải trong một hình chữ nhật RỘNG hơn khung (theo tỉ lệ khung) để lúc tới gần vẫn còn
         sao ở mép. ⚠️ Bỏ những ngôi rơi quá sát trục giữa: chúng đứng gần như yên một chỗ ngay giữa khung — đúng chỗ
         chữ — và lúc nhảy siêu tốc thì thành một chấm sáng trơ giữa tên cô dâu chú rể. */
      var ar = w / h;
      var sao = [];
      var so = Math.round(1900 * day);
      while (sao.length < so) {
        var x = (rand() * 2 - 1) * Math.max(1, ar) * 1.1;
        var y = (rand() * 2 - 1) * Math.max(1, 1 / ar) * 1.1;
        if (x * x + y * y < 0.012) continue;
        sao.push({ x: x, y: y, z0: rand(), mau: rand() < 0.62 ? 0 : (rand() < 0.65 ? 1 : 2), m: 0.45 + rand() * 0.55 });
      }
      s.sao = sao;
      s.F = Math.min(w, h) * 0.5;       // tiêu cự: ngôi ở z = 1, x = 1 nằm cách tâm nửa cạnh ngắn
      s.xo = [];                          // bộ đệm toạ độ vệt theo nhóm (dùng lại mỗi khung, khỏi cấp phát)
      for (i = 0; i < MAU.length * MUC * 2; i++) s.xo.push([]);

      s.flare = buildFlare(Math.max(14, Math.round(s.u * 2)));
      s.spHam = E.glow(Math.max(32, Math.round(Math.max(w, h) * 0.2)), [[0, 'rgba(170, 214, 255, .75)'],
        [0.22, 'rgba(90, 150, 255, .4)'], [0.55, 'rgba(110, 100, 255, .12)'], [1, 'rgba(110, 100, 255, 0)']]);

      var nhay = [];
      for (i = 0; i < (s.portrait ? 14 : 22); i++) {
        nhay.push({ x: rand(), y: rand(), pha: rand() * TAU, sp: 0.35 + rand() * 0.9, r: 0.45 + rand() * 0.75 });
      }
      s.nhay = nhay;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var cx = w / 2;
      var cy = h / 2;

      /* ── BẺ CONG ĐỒNG HỒ: quãng đã bay `di` và tốc độ tức thời `v` ──
         smooth(q) có đạo hàm 6q(1-q): bằng 0 ở hai đầu → tốc độ dâng lên rồi hạ xuống trơn, vệt sao không giật. */
      var drops = ev && ev.drops ? ev.drops : [];
      var di = t * TOC + WARP * (ev.dropsGone || 0);
      var v = TOC;
      var vut = 0;     // 0..1: đang siêu tốc tới đâu (cho luồng sáng đường hầm)
      for (i = 0; i < drops.length; i++) {
        var q = (t - drops[i]) / NHAY;
        if (q <= 0) continue;
        var qc = Math.min(1, q);
        di += WARP * E.smooth(qc);
        if (q < 1) {
          var dv = WARP * 6 * qc * (1 - qc) / NHAY;
          v += dv * s.burst;
          vut = Math.max(vut, 4 * qc * (1 - qc));
        }
      }
      // xoay nhẹ cả trường sao theo quãng bay (luôn cùng chiều — không lắc qua lại)
      var xoay = di * 0.006;
      var cr = Math.cos(xoay);
      var sr = Math.sin(xoay);

      ctx.drawImage(s.nen, 0, 0);

      // luồng sáng đường hầm khi siêu tốc
      if (vut > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var rh = Math.max(w, h) * (0.35 + 0.35 * vut);
        ctx.globalAlpha = Math.min(1, vut * 0.55 * s.burst);
        ctx.drawImage(s.spHam, cx - rh, cy - rh, rh * 2, rh * 2);
        ctx.restore();
      }

      /* ── TRƯỜNG SAO 3 CHIỀU ──
         z = ZN + (1-ZN) * wrap(z0 - di*SAU, 1). Chiếu: X = x/z * F. Vệt sao nối vị trí hiện tại với vị trí "lùi lại"
         một quãng sâu v*SAU*VET — tốc độ thường thì vệt ngắn hơn một điểm ảnh (thành chấm), siêu tốc thì kéo dài.
         Gom vệt theo (màu, bậc sáng, bề dày) rồi mỗi nhóm một lần stroke — vài chục lượt vẽ thay vì cả nghìn. */
      var nhom = s.xo;
      for (i = 0; i < nhom.length; i++) nhom[i].length = 0;
      var F = s.F;
      var lui = v * SAU * VET;
      for (i = 0; i < s.sao.length; i++) {
        var p = s.sao[i];
        var z = ZN + (1 - ZN) * wrap(p.z0 - di * SAU, 1);
        var z2 = Math.min(1.6, z + lui);
        var x = p.x * cr - p.y * sr;
        var y = p.x * sr + p.y * cr;
        var X = cx + x / z * F;
        var Y = cy + y / z * F;
        if (X < -u * 4 || X > w + u * 4 || Y < -u * 4 || Y > h + u * 4) continue;
        // hiện dần ở xa (không bật ra từ hư không) và tắt dần ở sát người xem (không mất cái rụp khi bọc vòng)
        var a = p.m * E.smooth((1 - z) / 0.2) * E.smooth((z - ZN) / 0.04) * (0.42 + 0.58 * Math.pow(1 - z, 1.1));
        if (a < 0.03) continue;
        var bac = Math.min(MUC - 1, Math.floor(a * MUC));
        var to = z < 0.32 ? 1 : 0;
        var k = (p.mau * MUC + bac) * 2 + to;
        nhom[k].push(X, Y, cx + x / z2 * F, cy + y / z2 * F);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (var mi = 0; mi < MAU.length; mi++) {
        for (var b = 0; b < MUC; b++) {
          for (var d = 0; d < 2; d++) {
            var ds = nhom[(mi * MUC + b) * 2 + d];
            if (!ds.length) continue;
            ctx.strokeStyle = 'rgba(' + MAU[mi] + ', ' + ((b + 0.5) / MUC).toFixed(3) + ')';
            ctx.lineWidth = d ? Math.max(1.4, u * 0.17) : Math.max(1, u * 0.085);
            ctx.beginPath();
            for (var j = 0; j < ds.length; j += 4) {
              ctx.moveTo(ds[j], ds[j + 1]);
              // vệt quá ngắn: kéo đủ 0,01 để nắp tròn vẽ ra một chấm
              ctx.lineTo(ds[j + 2] + 0.01, ds[j + 3]);
            }
            ctx.stroke();
          }
        }
      }

      // sao bốn cánh lấp lánh (đứng yên ở "đáy" trời — mờ đi khi đang siêu tốc)
      var Rf = s.flare.width / 2;
      for (i = 0; i < s.nhay.length; i++) {
        var f = s.nhay[i];
        var kk = 0.5 + 0.5 * Math.sin(t * f.sp + f.pha);
        kk = kk * kk * kk;
        var sc = f.r * (0.35 + kk * 0.75);
        ctx.globalAlpha = (0.1 + kk * 0.85) * (1 - vut * 0.6);
        ctx.drawImage(s.flare, f.x * w - Rf * sc, f.y * h - Rf * sc, Rf * 2 * sc, Rf * 2 * sc);
      }
      ctx.restore();

      // ── nệm tối giữa khung (sao lao ra từ tâm — chữ nằm đúng chỗ ấy) + tối bốn góc ──
      var nem = ctx.createRadialGradient(cx, h * 0.52, 0, cx, h * 0.52, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(3, 6, 18, .5)');
      nem.addColorStop(0.6, 'rgba(3, 6, 18, .2)');
      nem.addColorStop(1, 'rgba(3, 6, 18, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(2, 3, 10, 0)');
      vig.addColorStop(1, 'rgba(2, 3, 10, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
