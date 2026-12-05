/*
 * Mẫu "Biển ánh kim" — nền nâu đen ấm, phía dưới là BIỂN HẠT VÀNG gợn sóng trải tới chân trời (phối cảnh 3D), giữa chân
 * trời là cột sáng vàng rực, những vệt sáng mảnh + chuỗi hạt chấm bay lên như mưa ánh sáng ngược, đốm bokeh và hạt sáng
 * bay lên từ mặt biển.
 * Mở màn: chân trời sáng lan từ giữa ra hai bên, biển hạt hiện dần từ tâm, cột sáng dâng lên, vệt sáng bắt đầu bay.
 * Mỗi lần đổi cảnh — NHẸ NHÀNG, MƯỢT MÀ (user yêu cầu 2026-09-22, bản đầu là loé gắt + sóng xung kích + đài phun bắn vọt):
 * chân trời sáng dần lên rồi dịu xuống, một gợn sóng êm lan tròn trên mặt biển hạt (bắt đầu + kết thúc từ từ, lan về phía
 * người xem), cột sáng nở nhẹ, hạt sáng dâng lên chậm rãi từ chân trời (lần lượt, đung đưa, mờ vào mờ ra), mưa ánh sáng
 * nhanh lên một chút rồi chậm lại. Không có gì bật / loé đột ngột.
 * Biển hạt (~34.000 hạt ở 1080p) vẽ thẳng vào bộ đệm điểm ảnh (ImageData) rồi putImageData một lần + bloom thu nhỏ — vẽ từng hạt
 * bằng drawImage / fillRect sẽ quá nặng (bài học mẫu dem-day-sao).
 * Chữ giữa màn, lệch lên 4u (template.css) — vệt sáng / bokeh sau chữ dịu đi (textMask).
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.6;     // giây; chữ cảnh mới hiện ở 72% quãng này
  var TAU = Math.PI * 2;
  var ZFAR = 26;      // độ sâu hàng hạt xa nhất (hàng gần nhất Z = 1 ở đáy màn)
  var RIPPLE = 5;     // giây gợn sóng lan hết mặt biển (chậm, êm)
  var RISE = 4.4;     // giây hạt sáng dâng lên từ chân trời
  var BOOST = 0.6;    // vệt sáng đi thêm quãng tương đương 0,6 giây mỗi lần đổi cảnh (nhanh lên nhẹ rồi chậm lại)

  function easeOut(k) {
    k = E.clamp01(k);
    return 1 - (1 - k) * (1 - k) * (1 - k);
  }

  function geom(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = { cx: w / 2, horizon: h * (s.portrait ? 0.79 : 0.8) };
    g.D = h - g.horizon;               // px: hàng hạt Z = 1 nằm ở đáy màn
    g.seaTop = Math.max(0, Math.floor(g.horizon - u * 5));
    g.seaH = h - g.seaTop;
    if (s.portrait) {
      g.tx = w / 2;
      g.ty = h / 2 - u * 3;
      g.trx = w * 0.6;
      g.tRy = h * 0.2;
    } else {
      g.tx = w / 2;
      g.ty = h * 0.43;
      g.trx = w * 0.36;
      g.tRy = h * 0.3;
    }
    return g;
  }

  /** 1 ở giữa vùng chữ, 0 ngoài vùng */
  function textMask(g, x, y) {
    var dx = (x - g.tx) / g.trx;
    var dy = (y - g.ty) / g.tRy;
    var d = dx * dx + dy * dy;
    return d >= 1 ? 0 : 1 - d;
  }

  function buildBase(s, g) {
    var w = s.w;
    var h = s.h;
    var H0 = g.horizon;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var sky = x.createLinearGradient(0, 0, 0, H0);
    sky.addColorStop(0, '#040302');
    sky.addColorStop(0.55, '#0f0a04');
    sky.addColorStop(1, '#2c1c07');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, H0);
    var sea = x.createLinearGradient(0, H0, 0, h);
    sea.addColorStop(0, '#1e1405');
    sea.addColorStop(1, '#070401');
    x.fillStyle = sea;
    x.fillRect(0, H0, w, h - H0);
    var r = x.createRadialGradient(g.cx, H0, 0, g.cx, H0, Math.max(w, h) * 0.6);
    r.addColorStop(0, 'rgba(190, 124, 34, 0.38)');
    r.addColorStop(0.35, 'rgba(130, 82, 20, 0.16)');
    r.addColorStop(1, 'rgba(90, 56, 14, 0)');
    x.fillStyle = r;
    x.fillRect(0, 0, w, h);
    var vig = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    x.fillStyle = vig;
    x.fillRect(0, 0, w, h);
    return c;
  }

  /** Cột sáng giữa chân trời: nhiều chùm dọc mềm mép, sáng dần về phía chân trời */
  function buildColumn(s, g, rand) {
    var W = Math.round(s.w * (s.portrait ? 0.7 : 0.42));
    var H = Math.round(g.horizon);
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    x.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 14; k++) {
      var spread = k < 4 ? 0.05 : 0.2;
      var bx = W / 2 + (rand() - 0.5) * W * spread * 2;
      var bw = W * (k < 4 ? 0.04 + rand() * 0.05 : 0.008 + rand() * 0.03);
      var a = k < 4 ? 0.3 + rand() * 0.2 : 0.12 + rand() * 0.2;
      var gr = x.createLinearGradient(bx - bw, 0, bx + bw, 0);
      gr.addColorStop(0, 'rgba(255, 190, 80, 0)');
      gr.addColorStop(0.5, 'rgba(255, 214, 130, ' + a + ')');
      gr.addColorStop(1, 'rgba(255, 190, 80, 0)');
      x.fillStyle = gr;
      x.fillRect(bx - bw, 0, bw * 2, H);
    }
    // sáng dần về phía chân trời, tắt hẳn ở trên (không đè vùng chữ)
    x.globalCompositeOperation = 'destination-in';
    var v = x.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(0, 0, 0, 0)');
    v.addColorStop(0.45, 'rgba(0, 0, 0, 0.12)');
    v.addColorStop(0.85, 'rgba(0, 0, 0, 0.7)');
    v.addColorStop(1, 'rgba(0, 0, 0, 1)');
    x.fillStyle = v;
    x.fillRect(0, 0, W, H);
    return c;
  }

  /** Vệt sáng thuôn ngang (anamorphic) */
  function buildStreakH() {
    var c = E.makeCanvas(256, 24);
    var x = c.getContext('2d');
    var along = x.createLinearGradient(0, 0, 256, 0);
    along.addColorStop(0, 'rgba(255, 200, 110, 0)');
    along.addColorStop(0.5, 'rgba(255, 246, 220, 1)');
    along.addColorStop(1, 'rgba(255, 200, 110, 0)');
    x.fillStyle = along;
    x.fillRect(0, 0, 256, 24);
    x.globalCompositeOperation = 'destination-in';
    var across = x.createLinearGradient(0, 0, 0, 24);
    across.addColorStop(0, 'rgba(0, 0, 0, 0)');
    across.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
    across.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.fillStyle = across;
    x.fillRect(0, 0, 256, 24);
    return c;
  }

  /** Vệt sáng dọc bay lên: đầu sáng ở trên, đuôi mờ dần xuống dưới; dotted = chuỗi hạt chấm */
  function buildRain(dotted) {
    var c = E.makeCanvas(4, 160);
    var x = c.getContext('2d');
    if (dotted) {
      for (var y = 2; y < 160; y += 7) {
        x.globalAlpha = Math.pow(1 - y / 160, 1.4);
        x.fillStyle = y < 12 ? '#fff3cf' : '#ffcf6e';
        x.fillRect(1, y, 2, 2);
      }
      return c;
    }
    var g = x.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, 'rgba(255, 246, 214, 1)');
    g.addColorStop(0.08, 'rgba(255, 214, 120, 0.9)');
    g.addColorStop(1, 'rgba(255, 180, 70, 0)');
    x.fillStyle = g;
    x.fillRect(1, 0, 2, 160);
    return c;
  }

  /** Đốm sáng bokeh: chấm sáng đặc có quầng mềm (như ảnh mẫu, không phải vòng rỗng) */
  function buildBokeh() {
    var S = 64;
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(255, 250, 230, 1)');
    g.addColorStop(0.3, 'rgba(255, 228, 160, 0.85)');
    g.addColorStop(0.55, 'rgba(255, 200, 110, 0.3)');
    g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    x.fillStyle = g;
    x.fillRect(0, 0, S, S);
    return c;
  }

  /** Quãng đường thêm của vệt sáng sau các lần đổi cảnh: tăng tốc rồi chậm dần (tích phân của xung giảm dần).
   *  Phần thêm của mỗi lần tự trả dần về 0 trong 6–16 giây sau (vệt sáng chỉ chậm đi ~14%, không thấy) — khung chung chỉ
   *  giữ 8 lần đổi cảnh gần nhất, lần cũ bị bỏ mà còn góp quãng đường thì mọi vệt sáng giật ngược một đoạn. */
  function boostDist(t, drops) {
    var e = 0;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt > 0 && dt < 16) e += BOOST * (1 - Math.exp(-dt / 1.2)) * (1 - E.smooth((dt - 6) / 10));
    }
    return e;
  }

  // ── Biển hạt vàng: vẽ thẳng vào bộ đệm điểm ảnh ─────────────────────────────────────────────────────

  function drawSea(ctx, s, g, t, reveal, flare, drops) {
    var w = s.w;
    var u = s.u;
    var buf = s.seaBuf;
    buf.fill(0);
    var top = g.seaTop;
    var SH = g.seaH;
    var D = g.D;
    var H0 = g.horizon;
    var cx = g.cx;
    var Aw = D * 0.13;
    var rips = [];
    for (var i = 0; i < drops.length; i++) {
      var p = (t - drops[i]) / RIPPLE;
      if (p > 0 && p < 1) rips.push(1 + E.smooth(p) * 32, E.smooth(p / 0.2) * Math.pow(1 - p, 1.6));
    }
    var nr = rips.length;
    var revealW = reveal * w * 0.62;
    var soft = u * 10;
    var glowW = w * 0.22;
    var pts = s.seaPts;
    var n = pts.length / 5;
    for (i = 0; i < n; i++) {
      var o = i * 5;
      var X = pts[o];
      var Z = pts[o + 1];
      var wv = Math.sin(X * 0.9 + Z * 0.45 - t * 0.9) * 0.55 + Math.sin(X * 0.33 - Z * 0.8 + t * 0.6) * 0.45;
      var y = wv * Aw;
      // đỉnh sóng sáng rõ, đáy sóng tối -> thấy từng đụn sóng như trong ảnh mẫu
      var crest = wv * 0.5 + 0.5;
      var lum = pts[o + 2] * (0.55 + 0.45 * Math.sin(t * pts[o + 4] + pts[o + 3])) * (0.3 + 1.5 * crest * crest);
      for (var r = 0; r < nr; r += 2) {
        var dz = (Z - 13) * 0.9;
        var dd = Math.sqrt(X * X + dz * dz) - rips[r];
        var e = Math.exp(-dd * dd / 10) * rips[r + 1];
        y += e * Aw * 1.9;
        lum += e * 1.1;
      }
      var sx = cx + X * D / Z;
      if (sx < 0 || sx >= w - 1) continue;
      var sy = H0 + (D - y) / Z;
      var py = (sy - top) | 0;
      if (py < 0 || py >= SH - 1) continue;
      var rv = revealW - Math.abs(sx - cx);
      if (rv <= 0) continue;
      if (rv < soft) lum *= rv / soft;
      var dx = (sx - cx) / glowW;
      lum *= 0.65 + (1 + flare) * Math.exp(-dx * dx) * (1.25 - 0.9 * (sy - H0) / D);
      if (lum < 0.03) continue;
      var v = lum * 255;
      var idx = (py * w + (sx | 0)) * 4;
      var hot = lum > 1 ? (lum - 1) * 160 : 0; // rất sáng -> ngả trắng
      buf[idx] += v;
      buf[idx + 1] += v * 0.76 + hot;
      buf[idx + 2] += v * 0.34 + hot;
      buf[idx + 3] = 255;
      if (Z < 2.6) {
        // hàng gần: hạt to 2×2
        var j = idx + 4;
        buf[j] += v * 0.8;
        buf[j + 1] += v * 0.6 + hot;
        buf[j + 2] += v * 0.27 + hot;
        buf[j + 3] = 255;
        j = idx + w * 4;
        buf[j] += v * 0.8;
        buf[j + 1] += v * 0.6 + hot;
        buf[j + 2] += v * 0.27 + hot;
        buf[j + 3] = 255;
      }
    }
    s.seaCtx.putImageData(s.seaImg, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1;
    ctx.drawImage(s.seaCanvas, 0, top);
    // bloom rẻ: thu nhỏ 1/4 rồi phóng lại -> quầng sáng quanh chỗ hạt dày
    var sm = s.seaSmall;
    s.seaSmallCtx.clearRect(0, 0, sm.width, sm.height);
    s.seaSmallCtx.drawImage(s.seaCanvas, 0, 0, sm.width, sm.height);
    ctx.globalAlpha = 1;
    ctx.drawImage(sm, 0, top, w, SH);
    ctx.globalAlpha = 1;
  }

  // ── Các lớp khác ─────────────────────────────────────────────────────────────────────────────────────

  function drawColumn(ctx, s, g, t, k, surge) {
    if (k <= 0) return;
    var col = s.column;
    var sc = 1 + 0.3 * surge;
    var cw = col.width * sc;
    var ch = col.height * k;
    ctx.globalAlpha = Math.min(1, (0.75 + 0.15 * Math.sin(t * 0.8) + 0.4 * surge) * k);
    ctx.drawImage(col, 0, col.height - ch, col.width, ch, g.cx - cw / 2, g.horizon - ch, cw, ch);
  }

  function drawHorizon(ctx, s, g, t, k, swell) {
    if (k <= 0) return;
    var u = s.u;
    var w = s.w;
    var H0 = g.horizon;
    var half = k * w * 0.62;
    // dải sáng mềm + vạch sáng mảnh (đậm ở giữa)
    ctx.globalAlpha = Math.min(1, 0.55 * k + 0.3 * swell);
    ctx.drawImage(s.streakH, g.cx - half, H0 - u * 3.5, half * 2, u * 7);
    ctx.globalAlpha = Math.min(1, 0.95 * k);
    ctx.drawImage(s.streakH, g.cx - half * 0.9, H0 - u * 0.6, half * 1.8, u * 1.2);
    // lõi sáng giữa chân trời, sáng dần lên khi đổi cảnh
    var r = u * (10 + 1.2 * Math.sin(t * 1.1)) * (1 + 0.6 * swell);
    ctx.globalAlpha = Math.min(1, (0.7 + 0.35 * swell) * k);
    ctx.drawImage(s.glow, g.cx - r * 2.4, H0 - r * 0.5, r * 4.8, r);
    ctx.drawImage(s.glow, g.cx - r * 0.7, H0 - r * 0.35, r * 1.4, r * 0.7);
    // dải sáng ngang mềm lan ra khi đổi cảnh
    if (swell > 0.02) {
      ctx.globalAlpha = Math.min(1, 0.4 * swell);
      ctx.drawImage(s.streakH, g.cx - w * 0.7, H0 - u * 1.2, w * 1.4, u * 2.4);
      ctx.globalAlpha = Math.min(1, 0.22 * swell);
      ctx.drawImage(s.glow, g.cx - w * 0.3, H0 - s.h * 0.1, w * 0.6, s.h * 0.2);
    }
  }

  /** Vệt sáng mảnh + chuỗi hạt chấm bay lên (tăng tốc khi đổi cảnh) */
  function drawRain(ctx, s, g, t, k, extra, detail) {
    if (k <= 0) return;
    var H0 = g.horizon;
    var n = Math.round(s.rain.length * detail);
    for (var i = 0; i < n; i++) {
      var r = s.rain[i];
      var span = H0 + r.L;
      var head = H0 - ((r.y0 + r.v * (t + extra)) % span);
      var a = r.a * k * E.smooth((H0 - head) / (s.u * 6)) * E.smooth((head + r.L * 0.5) / (s.h * 0.2));
      a *= 1 - 0.6 * textMask(g, r.x, head + r.L * 0.3);
      if (a < 0.02) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(r.dotted ? s.rainDot : s.rainLine, r.x - r.wd / 2, head, r.wd, Math.min(r.L, H0 - head));
    }
  }

  function drawBokeh(ctx, s, g, t, k) {
    if (k <= 0) return;
    var H0 = g.horizon;
    for (var i = 0; i < s.bokeh.length; i++) {
      var b = s.bokeh[i];
      var span = H0 + b.r * 4;
      var y = H0 + b.r - ((b.y0 + t * b.v) % span);
      var x = b.x + Math.sin(t * 0.3 + b.ph) * b.sway;
      var a = b.a * k * (0.65 + 0.35 * Math.sin(t * 0.9 + b.ph)) * E.smooth((H0 - y) / (s.u * 8));
      a *= 1 - 0.55 * textMask(g, x, y);
      if (a < 0.02) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(s.bokehImg, x - b.r, y - b.r, b.r * 2, b.r * 2);
    }
  }

  /** Hạt sáng bay lên từ mặt biển rồi tắt dần */
  function drawRisers(ctx, s, g, t, k) {
    if (k <= 0) return;
    var u = s.u;
    for (var i = 0; i < s.risers.length; i++) {
      var p = s.risers[i];
      var age = (t + p.ph * p.life) % p.life;
      var q = age / p.life;
      var x = p.x + Math.sin(age * 1.3 + p.ph * 9) * u * 0.8;
      var y = p.y0 - p.v * age;
      var a = Math.sin(Math.PI * q) * k * p.a;
      if (a < 0.02) continue;
      var sz = p.sz * (1 - q * 0.4);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(s.spark, x - sz, y - sz, sz * 2, sz * 2);
    }
  }

  /** Mỗi lần đổi cảnh: hạt sáng dâng lên chậm rãi từ quanh tâm chân trời — ra lần lượt trong ~1 giây, bay lên đều rồi
   *  chậm dần, đung đưa nhẹ, mờ vào rồi mờ ra (không bắn vọt, không rơi) */
  function drawRise(ctx, s, g, t, drops) {
    var u = s.u;
    var w = s.w;
    var H0 = g.horizon;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt <= 0 || dt > RISE + 1.2) continue;
      var seed = Math.round(drops[i] * 100);
      var n = s.portrait ? 50 : 70;
      for (var k = 0; k < n; k++) {
        var age = dt - 1.1 * E.hash2(seed, k);
        if (age <= 0) continue;
        var life = RISE * (0.6 + 0.4 * E.hash2(seed + 1, k));
        if (age > life) continue;
        var q = age / life;
        var spread = (E.hash2(seed + 2, k) - 0.5) * 2;
        var x = g.cx + spread * Math.abs(spread) * w * 0.18 + Math.sin(age * 1.1 + k) * u * 1.3;
        var vy = u * (5 + 10 * E.hash2(seed + 3, k));
        var y = H0 - u * 0.5 - vy * age * (1 - 0.3 * q);
        var a = Math.pow(Math.sin(Math.PI * q), 1.3) * (0.75 + 0.25 * Math.sin(age * 3 + k));
        var sz = u * (0.3 + 0.45 * E.hash2(seed + 4, k));
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(s.spark, x - sz, y - sz, sz * 2, sz * 2);
      }
    }
  }

  E.define('bien-anh-kim', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var g = s.g = geom(s);
      var dens = s.density || 1;
      var i;
      s.base = buildBase(s, g);
      s.column = buildColumn(s, g, rand);
      s.streakH = buildStreakH();
      s.rainLine = buildRain(false);
      s.rainDot = buildRain(true);
      s.bokehImg = buildBokeh();
      s.glow = E.glow(96, [[0, 'rgba(255, 246, 220, 1)'], [0.25, 'rgba(255, 210, 120, 0.55)'], [1, 'rgba(240, 170, 60, 0)']]);
      s.spark = E.glow(16, [[0, 'rgba(255, 252, 236, 1)'], [0.3, 'rgba(255, 222, 140, 0.8)'], [1, 'rgba(255, 180, 60, 0)']]);

      // biển hạt: bộ đệm điểm ảnh + bản thu nhỏ cho bloom
      s.seaCanvas = E.makeCanvas(w, g.seaH);
      s.seaCtx = s.seaCanvas.getContext('2d');
      s.seaImg = s.seaCtx.createImageData(w, g.seaH);
      s.seaBuf = s.seaImg.data;
      s.seaSmall = E.makeCanvas(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(g.seaH / 4)));
      s.seaSmallCtx = s.seaSmall.getContext('2d');
      var rows = s.portrait ? 84 : 90;
      var perRow = Math.max(40, Math.round(w / (s.portrait ? 4.2 : 5) * dens));
      var list = [];
      for (var r = 0; r < rows; r++) {
        var v = 1 - Math.pow(1 - (r + rand()) / rows, 1.35); // 0 gần (đáy) .. 1 xa (chân trời), dày về phía chân trời
        var Z = 1 / (1 - v * (1 - 1 / ZFAR));
        var halfX = (w / 2) / g.D * Z * 1.08;
        for (var k = 0; k < perRow; k++) {
          var b = rand();
          list.push((-1 + 2 * (k + rand()) / perRow) * halfX, Z, 0.25 + 0.75 * b * b, rand() * TAU, 0.8 + 2.6 * rand());
        }
      }
      s.seaPts = new Float32Array(list);

      s.rain = [];
      var nRain = Math.round((s.portrait ? 100 : 150) * dens);
      for (i = 0; i < nRain; i++) {
        var L = u * (3 + 34 * Math.pow(rand(), 2));
        // dày hơn quanh cột sáng giữa như ảnh mẫu
        var rx = rand() < 0.55 ? g.cx + (rand() - 0.5) * w * 0.5 : rand() * w;
        s.rain.push({
          x: rx,
          L: L,
          v: u * (2 + 9 * rand()),
          a: 0.3 + 0.7 * rand(),
          y0: rand() * (g.horizon + L),
          dotted: rand() < 0.35,
          wd: Math.max(1, u * (rand() < 0.2 ? 0.14 : 0.08))
        });
      }
      s.bokeh = [];
      for (i = 0; i < Math.round((s.portrait ? 50 : 70) * dens); i++) {
        var br = u * (0.3 + 1.3 * Math.pow(rand(), 3));
        s.bokeh.push({ x: rand() * w, y0: rand() * g.horizon, r: br, v: u * (0.3 + 1.1 * rand()), sway: u * (0.5 + 2 * rand()), ph: rand() * TAU, a: 0.35 + 0.6 * (1 - br / (u * 1.6)) });
      }
      s.risers = [];
      for (i = 0; i < Math.round((s.portrait ? 110 : 150) * dens); i++) {
        var life = 2 + 3 * rand();
        s.risers.push({
          x: g.cx + (rand() - 0.5) * w * (0.2 + 0.9 * rand()),
          y0: g.horizon + g.D * 0.35 * Math.pow(rand(), 2),
          v: u * (2.5 + 7 * rand()),
          life: life,
          ph: rand(),
          a: 0.35 + 0.65 * rand(),
          sz: u * (0.2 + 0.45 * rand())
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var g = s.g;
      var drops = ev.drops;
      var swell = 0;
      var surge = 0;
      for (var i = 0; i < drops.length; i++) {
        var dt = t - drops[i];
        if (dt < 0 || dt > 4) continue;
        // sáng dần lên (~0,8 giây) rồi dịu xuống, không có đỉnh gắt
        swell = Math.max(swell, 0.6 * Math.exp(-Math.pow((dt - 0.8) / 0.8, 2)));
        surge = Math.max(surge, 0.8 * Math.exp(-Math.pow((dt - 1) / 1, 2)));
      }
      var lineK = easeOut((t - 0.1) / 1.2);
      var seaK = easeOut((t - 0.3) / 1.7);
      var colK = easeOut((t - 0.6) / 1.4);
      var fx = E.smooth((t - 0.6) / 1.6);

      ctx.drawImage(s.base, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      drawColumn(ctx, s, g, t, colK, surge);
      drawRain(ctx, s, g, t, fx, boostDist(t, drops), ev.detail);
      drawBokeh(ctx, s, g, t, fx);
      drawSea(ctx, s, g, t, seaK, swell, drops);
      ctx.globalCompositeOperation = 'lighter';
      drawHorizon(ctx, s, g, t, lineK, swell);
      drawRisers(ctx, s, g, t, fx);
      drawRise(ctx, s, g, t, drops);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  });
})();
