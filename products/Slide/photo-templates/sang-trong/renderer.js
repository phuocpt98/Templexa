/*
 * Mẫu slide ảnh "Luxury – Sang trọng" (sang-trong) — đen huyền và vàng kim phong cách Art Deco.
 * Nền: đá cẩm thạch đen vân vàng, quạt tia nắng Art Deco toả từ đáy, bokeh champagne, kim tuyến vàng rơi, sao kim cương
 * lấp lánh; khung viền vàng đôi cắt bậc ở góc, quạt Deco giữa cạnh trên / dưới, vệt sáng chạy dọc khung.
 * Ảnh trong khung vàng: nét vàng chạy quanh khung trước rồi ảnh mới hiện, vệt sáng kim cương lướt qua mặt ảnh.
 * Bố cục ảnh riêng (khớp 'layouts' của sang-trong trong lib/album.php):
 *   khung-vang (1)   một ảnh trong khung vàng cắt bậc góc, nét vàng chạy quanh rồi ảnh hiện
 *   kim-cuong (1)    ảnh tràn màn hình mở ra từ ô kim cương viền vàng
 *   cua-deco (2)     hai khung vòm bậc thang Art Deco dâng lên, quạt tia vàng phía sau
 *   bo-ba (3)        bộ ba: ảnh giữa cao, hai ảnh bên mở ra như cánh cửa
 *   kim-cuong-4 (4)  bốn ảnh hình thoi xếp thành viên kim cương lớn
 *   trung-bay (5)    tủ trưng bày: ảnh lớn giữa + bốn ảnh nhỏ ở góc, nối bằng nét vàng Deco
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;
  var hash = K.hash;

  var GOLD = [[0, '#8a6424'], [0.3, '#d9b86e'], [0.5, '#fbe9b4'], [0.7, '#c4953d'], [1, '#86621f']];

  function gold(g, x0, y0, x1, y1) {
    var grad = g.createLinearGradient(x0, y0, x1, y1);
    GOLD.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    return grad;
  }

  function easeOutBack(k) {
    k = clamp01(k) - 1;
    return 1 + 2.7 * k * k * k + 1.7 * k * k;
  }

  // ── Hình khối Art Deco ──────────────────────────────────────────────────
  /** Chữ nhật cắt bậc ở 4 góc */
  function stepRectPath(ctx, cx, cy, w, h, st) {
    var hw = w / 2;
    var hh = h / 2;
    var s = st;
    var m = st / 2;
    var pts = [
      [-hw + s, -hh], [hw - s, -hh], [hw - s, -hh + m], [hw - m, -hh + m], [hw - m, -hh + s], [hw, -hh + s],
      [hw, hh - s], [hw - m, hh - s], [hw - m, hh - m], [hw - s, hh - m], [hw - s, hh],
      [-hw + s, hh], [-hw + s, hh - m], [-hw + m, hh - m], [-hw + m, hh - s], [-hw, hh - s],
      [-hw, -hh + s], [-hw + m, -hh + s], [-hw + m, -hh + m], [-hw + s, -hh + m]
    ];
    ctx.beginPath();
    pts.forEach(function (p, i) {
      if (i) ctx.lineTo(cx + p[0], cy + p[1]);
      else ctx.moveTo(cx + p[0], cy + p[1]);
    });
    ctx.closePath();
  }

  /** Vòm Art Deco: thân chữ nhật, vai cắt bậc, đỉnh cung tròn */
  function decoArchPath(ctx, cx, cy, w, h) {
    var hw = w / 2;
    var st = w * 0.1;
    var ri = hw - st * 1.2;
    var top = cy - h / 2;
    var bottom = cy + h / 2;
    var yc = top + ri;
    ctx.beginPath();
    ctx.moveTo(cx - hw, bottom);
    ctx.lineTo(cx - hw, yc + st);
    ctx.lineTo(cx - hw + st * 0.6, yc + st);
    ctx.lineTo(cx - hw + st * 0.6, yc);
    ctx.lineTo(cx - ri, yc);
    ctx.arc(cx, yc, ri, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + hw - st * 0.6, yc);
    ctx.lineTo(cx + hw - st * 0.6, yc + st);
    ctx.lineTo(cx + hw, yc + st);
    ctx.lineTo(cx + hw, bottom);
    ctx.closePath();
  }

  function diamondPath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2);
    ctx.lineTo(cx - w / 2, cy);
    ctx.closePath();
  }

  function stepPath(ctx, cx, cy, w, h) {
    stepRectPath(ctx, cx, cy, w, h, Math.min(w, h) * 0.07);
  }

  var PATHS = { step: stepPath, arch: decoArchPath, diamond: diamondPath };

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildBase(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var big = Math.max(W, H);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, W * 0.4, H);
    lin.addColorStop(0, '#0b0a0e');
    lin.addColorStop(0.5, '#141118');
    lin.addColorStop(1, '#09080b');
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    var warm = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, big * 0.6);
    warm.addColorStop(0, 'rgba(120, 90, 40, .22)');
    warm.addColorStop(1, 'rgba(120, 90, 40, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, W, H);
    // vân cẩm thạch đen: nét rộng xám rất mờ + chỉ vàng mảnh
    g.lineCap = 'round';
    for (var i = 0; i < 9; i++) {
      var x = hash(i * 3.7 + 0.2) * W * 1.2 - W * 0.1;
      var y = hash(i * 6.1 + 0.9) * H;
      var len = (0.5 + hash(i * 2.9) * 0.5) * big;
      var ang = -0.4 + hash(i * 8.3) * 0.8;
      var ex = x + Math.cos(ang) * len;
      var ey = y + Math.sin(ang) * len;
      var bend = (hash(i * 5.3) - 0.5) * len * 0.4;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (ex - x) * 0.33 - Math.sin(ang) * bend, y + (ey - y) * 0.33 + Math.cos(ang) * bend, x + (ex - x) * 0.66 + Math.sin(ang) * bend * 0.6, y + (ey - y) * 0.66 - Math.cos(ang) * bend * 0.6, ex, ey);
      g.strokeStyle = 'rgba(200, 190, 170, .018)';
      g.lineWidth = u * (1.2 + hash(i + 0.7) * 1.6);
      g.stroke();
      g.strokeStyle = 'rgba(214, 176, 100, .13)';
      g.lineWidth = Math.max(1, u * 0.07);
      g.stroke();
    }
    // quạt tia nắng Art Deco toả từ giữa cạnh dưới
    var ox = W / 2;
    var oy = H * 1.02;
    g.lineWidth = Math.max(1, u * 0.08);
    for (var k = 0; k < 36; k++) {
      var a = Math.PI + ((k + 0.5) / 36) * Math.PI;
      g.strokeStyle = 'rgba(216, 178, 106, ' + (k % 3 ? 0.045 : 0.085) + ')';
      g.beginPath();
      g.moveTo(ox + Math.cos(a) * big * 0.12, oy + Math.sin(a) * big * 0.12);
      g.lineTo(ox + Math.cos(a) * big * 1.2, oy + Math.sin(a) * big * 1.2);
      g.stroke();
    }
    for (var r = 1; r <= 4; r++) {
      g.strokeStyle = 'rgba(216, 178, 106, .06)';
      g.beginPath();
      g.arc(ox, oy, big * 0.14 * r, Math.PI, TAU);
      g.stroke();
    }
    var vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, .6)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Khung viền vàng đôi cắt bậc góc + quạt Deco nhỏ giữa cạnh trên và dưới */
  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.6;
    g.strokeStyle = gold(g, 0, 0, W, H);
    g.lineWidth = Math.max(1.5, u * 0.18);
    stepRectPath(g, W / 2, H / 2, W - m * 2, H - m * 2, u * 3.2);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.07);
    stepRectPath(g, W / 2, H / 2, W - (m + u * 0.8) * 2, H - (m + u * 0.8) * 2, u * 2.2);
    g.stroke();
    [[W / 2, m, 1], [W / 2, H - m, -1]].forEach(function (f) {
      g.save();
      g.translate(f[0], f[1]);
      g.scale(1, f[2]);
      g.fillStyle = '#0c0b0f';
      g.beginPath();
      g.arc(0, 0, u * 3.4, 0, Math.PI);
      g.fill();
      g.strokeStyle = gold(g, -u * 3, 0, u * 3, 0);
      g.fillStyle = g.strokeStyle;
      g.lineWidth = Math.max(1, u * 0.08);
      g.beginPath();
      for (var k = 0; k <= 8; k++) {
        var a = (k / 8) * Math.PI;
        g.moveTo(Math.cos(a) * u * 1, Math.sin(a) * u * 1);
        g.lineTo(Math.cos(a) * u * 3.1, Math.sin(a) * u * 3.1);
      }
      g.stroke();
      g.lineWidth = Math.max(1, u * 0.14);
      g.beginPath();
      g.arc(0, 0, u * 3.3, 0, Math.PI);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 0.8, 0, Math.PI);
      g.fill();
      g.restore();
    });
    return c;
  }

  function buildStar(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var core = g.createRadialGradient(m, m, 0, m, m, m * 0.5);
    core.addColorStop(0, 'rgba(255, 252, 240, 1)');
    core.addColorStop(0.4, 'rgba(250, 220, 150, .65)');
    core.addColorStop(1, 'rgba(240, 200, 120, 0)');
    g.fillStyle = core;
    g.fillRect(0, 0, size, size);
    g.fillStyle = 'rgba(255, 240, 200, .95)';
    [[1, 0.07], [0.07, 1]].forEach(function (s) {
      g.beginPath();
      g.moveTo(m - m * s[0], m);
      g.lineTo(m, m - m * s[1]);
      g.lineTo(m + m * s[0], m);
      g.lineTo(m, m + m * s[1]);
      g.closePath();
      g.fill();
    });
    return c;
  }

  // ── Khung ảnh vàng ───────────────────────────────────────────────────────
  /**
   * o: { cx, cy, w, h (phần ảnh), shape: step | arch | diamond, slot, kb, alpha, trace (0..1 nét vàng chạy quanh khung —
   * ảnh hiện dần sau khi nét chạy được 1/3), glare (0..1 vệt sáng lướt qua), scale, sx (co ngang khi mở như cánh cửa) }
   */
  function decoFrame(ctx, R, o) {
    var u = R.u;
    var path = PATHS[o.shape] || stepPath;
    var band = Math.max(u * 0.45, Math.min(o.w, o.h) * 0.022);
    var pad = (band * 2.6) * (o.shape === 'diamond' ? 1.45 : 1);
    var ow = o.w + pad * 2;
    var oh = o.h + pad * 2;
    if (o.alpha <= 0.004) return { ow: ow, oh: oh };
    var tr = o.trace == null ? 1 : clamp01(o.trace);
    var fade = easeInOut((tr - 0.3) / 0.7);
    ctx.save();
    ctx.translate(o.cx, o.cy);
    if (o.scale != null && o.scale !== 1) ctx.scale(o.scale, o.scale);
    if (o.sx != null && o.sx !== 1) ctx.scale(Math.max(0.002, o.sx), 1);
    ctx.globalAlpha = clamp01(o.alpha) * 0.75 * fade;
    ctx.drawImage(R.shadow, -ow * 0.8, -oh * 0.8 + oh * 0.05, ow * 1.6, oh * 1.6);
    if (fade > 0.002) {
      ctx.globalAlpha = clamp01(o.alpha) * fade;
      path(ctx, 0, 0, o.w, o.h);
      ctx.save();
      ctx.clip();
      var img = R.image(o.slot.file);
      if (img) K.drawCover(ctx, img, -o.w / 2, -o.h / 2, o.w, o.h, o.kb);
      else K.drawBlank(ctx, R, -o.w / 2, -o.h / 2, o.w, o.h, o.slot);
      if (o.glare > 0 && o.glare < 1) {
        var gx = lerp(-o.w, o.w, easeInOut(o.glare));
        var gl = ctx.createLinearGradient(gx - o.w * 0.18, 0, gx + o.w * 0.18, 0);
        gl.addColorStop(0, 'rgba(255, 240, 200, 0)');
        gl.addColorStop(0.5, 'rgba(255, 244, 214, .38)');
        gl.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.transform(1, 0, -0.35, 1, 0, 0);
        ctx.fillStyle = gl;
        ctx.fillRect(-o.w * 1.5, -o.h / 2, o.w * 3, o.h);
      }
      ctx.restore();
    }
    // nét vàng: viền dày ngoài + chỉ mảnh sát ảnh, chạy dần theo chu vi
    ctx.globalAlpha = clamp01(o.alpha);
    var dashed = tr < 1 && ctx.setLineDash;
    ctx.strokeStyle = gold(ctx, -ow / 2, -oh / 2, ow / 2, oh / 2);
    ctx.lineWidth = band;
    if (dashed) ctx.setLineDash([(ow + oh) * 2.3 * tr, (ow + oh) * 2.3]);
    path(ctx, 0, 0, ow - band, oh - band);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, u * 0.07);
    if (dashed) ctx.setLineDash([(o.w + o.h) * 2.3 * tr, (o.w + o.h) * 2.3]);
    path(ctx, 0, 0, o.w + band * 1.4, o.h + band * 1.4);
    ctx.stroke();
    if (dashed) ctx.setLineDash([]);
    ctx.restore();
    return { ow: ow, oh: oh };
  }

  function slotKb(slot, lt, dur, strength) {
    return K.kenBurns(slot.index, lt, dur, strength);
  }

  /** Sao kim cương lấp lánh (cộng sáng) */
  function sparkle(ctx, R, x, y, size, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp01(alpha);
    ctx.drawImage(R.star, x - size, y - size, size * 2, size * 2);
    ctx.restore();
  }

  /** Huy hiệu Art Deco: quạt tia vàng nửa tròn, vòng đồng tâm, viên kim cương giữa, nét ngang bậc hai bên */
  function emblem(ctx, R, cx, cy, r, alpha) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.strokeStyle = gold(ctx, cx - r, cy - r, cx + r, cy);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.beginPath();
    for (var k = 0; k <= 12; k++) {
      var a = Math.PI + (k / 12) * Math.PI;
      ctx.moveTo(cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36);
      ctx.lineTo(cx + Math.cos(a) * r * (k % 2 ? 0.8 : 0.96), cy + Math.sin(a) * r * (k % 2 ? 0.8 : 0.96));
    }
    ctx.stroke();
    ctx.lineWidth = Math.max(1.2, u * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, TAU);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.3, Math.PI, TAU);
    ctx.stroke();
    diamondPath(ctx, cx, cy - r * 0.02, r * 0.34, r * 0.5);
    ctx.fill();
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(cx + side * r * 1.1, cy);
      ctx.lineTo(cx + side * r * 2.6, cy);
      ctx.lineTo(cx + side * r * 2.6, cy - r * 0.16);
      ctx.lineTo(cx + side * r * 3.4, cy - r * 0.16);
      ctx.stroke();
    });
    ctx.restore();
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  // Nét vàng chạy xong + ảnh hiện trọn trước mốc giữ hình của trang sửa (0.9 + 0.45 giây mỗi ảnh).
  var LAYOUTS = {
    'khung-vang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.8 : 1.35), W * (P ? 0.7 : 0.5), H * (P ? 0.52 : 0.62));
      var out = leave(lt, dur, 1.0);
      var cy = H * (P ? 0.47 : 0.5) - (1 - out) * u * 1.5;
      ctx.globalAlpha = enter(lt, 0.2, 1.2) * out * 0.8;
      var gs = Math.max(box.w, box.h) * 2.1;
      ctx.drawImage(R.halo, W / 2 - gs / 2, cy - gs / 2, gs, gs);
      var fr = decoFrame(ctx, R, {
        cx: W / 2, cy: cy, w: box.w, h: box.h, shape: 'step', slot: slot, kb: slotKb(slot, lt, dur, 0.07), alpha: out,
        trace: (lt - 0.1) / 1.0, glare: (lt - 1.6) / 1.6, scale: lerp(0.96, 1, enter(lt, 0.1, 1.4))
      });
      var es = enter(lt, 1.0, 0.6) * out;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c, i) {
        var tw = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(lt * 2.2 + i * 1.7), 3);
        sparkle(ctx, R, W / 2 + c[0] * fr.ow / 2, cy + c[1] * fr.oh / 2, u * 2.2 * tw, es * tw);
      });
    },

    'kim-cuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.1);
      if (out <= 0.004) return;
      var k = easeInOut((lt - 0.05) / 1.2);
      var d = lerp(Math.min(W, H) * 0.12, (W + H) * 1.02, k);
      ctx.save();
      ctx.globalAlpha = out;
      diamondPath(ctx, W / 2, H / 2, d, d);
      ctx.clip();
      if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.1));
      else K.drawBlank(ctx, R, 0, 0, W, H, slot);
      ctx.drawImage(R.vignette, 0, 0);
      ctx.restore();
      if (k < 1) {
        ctx.globalAlpha = out * (1 - k * 0.5);
        ctx.strokeStyle = gold(ctx, W / 2 - d / 2, H / 2 - d / 2, W / 2 + d / 2, H / 2 + d / 2);
        ctx.lineWidth = u * 0.4;
        diamondPath(ctx, W / 2, H / 2, d, d);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, u * 0.08);
        diamondPath(ctx, W / 2, H / 2, d + u * 2.2, d + u * 2.2);
        ctx.stroke();
        sparkle(ctx, R, W / 2, H / 2 - d / 2, u * 3, 1 - k);
      }
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.4, 1.4);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.6 : 5.2), gradient: true, maxWidth: W * 0.76 });
        K.put(ctx, cap, W / 2, H * (P ? 0.88 : 0.865), en * out, (1 - en) * u * 1.4);
      }
    },

    'cua-deco': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var aw = P ? W * 0.36 : W * 0.24;
      var ah = P ? H * 0.44 : H * 0.64;
      var gap = u * (P ? 4 : 7);
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var cx = W / 2 + sign * (aw / 2 + gap / 2 + u * 1.4);
        var cy = H * (P ? 0.5 : 0.53);
        var delay = 0.1 + i * 0.3;
        var e = enter(lt, delay, 1.1);
        var out = leave(lt, dur, 0.9, (n - 1 - i) * 0.12);
        // quạt tia vàng phía sau vòm
        ctx.save();
        ctx.globalAlpha = e * out * 0.55;
        ctx.translate(cx, cy - ah * 0.18);
        ctx.strokeStyle = 'rgba(232, 196, 120, .5)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.beginPath();
        for (var k = 0; k < 19; k++) {
          var a = Math.PI + (k / 18) * Math.PI;
          var reach = aw * (0.9 + 0.12 * Math.sin(lt * 1.6 + k * 0.9)) * e;
          ctx.moveTo(Math.cos(a) * aw * 0.52, Math.sin(a) * aw * 0.52);
          ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
        }
        ctx.stroke();
        ctx.restore();
        decoFrame(ctx, R, {
          cx: cx, cy: cy + (1 - e) * u * 6, w: aw, h: ah, shape: 'arch', slot: slot, kb: slotKb(slot, lt, dur, 0.07),
          alpha: Math.min(1, e * 1.6) * out, trace: (lt - delay) / 1.2, glare: (lt - 1.9 - i * 0.3) / 1.5
        });
      });
    },

    'bo-ba': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var main = s.slots[0];
      var mw = P ? W * 0.5 : W * 0.26;
      var mh = P ? H * 0.38 : H * 0.62;
      var sw = P ? W * 0.36 : W * 0.19;
      var sh = P ? H * 0.24 : H * 0.46;
      var pad = Math.max(u * 0.45, Math.min(sw, sh) * 0.022) * 2.6;
      s.slots.slice(1).forEach(function (slot, i) {
        var sign = i ? 1 : -1;
        var delay = 0.6 + i * 0.3;
        var open = easeOut((lt - delay) / 0.9);
        var ow = sw + pad * 2;
        // mở như cánh cửa: mép phía ảnh giữa đứng yên, bề ngang giãn dần
        var hinge = P ? W / 2 + sign * u * 2.2 : W / 2 + sign * (mw / 2 + pad + u * 3.4);
        decoFrame(ctx, R, {
          cx: hinge + sign * (ow / 2) * open, cy: H * (P ? 0.72 : 0.53), w: sw, h: sh, shape: 'step', slot: slot,
          kb: slotKb(slot, lt, dur, 0.06), alpha: Math.min(1, open * 3) * leave(lt, dur, 0.9, 0.12), sx: open,
          trace: (lt - delay) / 1.1
        });
      });
      var em = enter(lt, 0.1, 1.2);
      decoFrame(ctx, R, {
        cx: W / 2, cy: H * (P ? 0.35 : 0.5) + (1 - em) * u * 3, w: mw, h: mh, shape: 'step', slot: main,
        kb: slotKb(main, lt, dur, 0.08), alpha: leave(lt, dur, 1.0), trace: (lt - 0.1) / 1.1, glare: (lt - 2.4) / 1.6
      });
    },

    'kim-cuong-4': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var d = P ? W * 0.4 : H * 0.33; // chừa quạt Deco giữa cạnh trên / dưới của khung viền
      var off = d / 2 + u * 1.4;
      var spots = [[0, -off], [off, 0], [0, off], [-off, 0]];
      var out = leave(lt, dur, 1.0);
      var n = s.slots.length;
      s.slots.forEach(function (slot, i) {
        var delay = 0.15 + i * 0.28;
        var k = (lt - delay) / 0.8;
        decoFrame(ctx, R, {
          cx: W / 2 + spots[i][0], cy: H / 2 + spots[i][1], w: d, h: d, shape: 'diamond', slot: slot,
          kb: slotKb(slot, lt, dur, 0.06), alpha: Math.min(1, clamp01(k) * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.08),
          scale: lerp(0.5, 1, easeOutBack(k)), trace: (lt - delay) / 1.0, glare: (lt - 2.6 - i * 0.2) / 1.2
        });
      });
      var tw = 0.5 + 0.5 * Math.sin(lt * 2.4);
      sparkle(ctx, R, W / 2, H / 2, u * (2.4 + tw * 1.2), enter(lt, 1.2, 0.8) * out * (0.6 + 0.4 * tw));
    },

    'trung-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var big = s.slots[0];
      var bb = K.fit(K.aspectFor(big.photo, P ? 0.9 : 1.1), W * (P ? 0.56 : 0.34), H * (P ? 0.34 : 0.56));
      var bcx = W / 2;
      var bcy = H * (P ? 0.3 : 0.5);
      var spots = P ? [[0.28, 0.63], [0.72, 0.63], [0.28, 0.83], [0.72, 0.83]] : [[0.19, 0.29], [0.81, 0.29], [0.19, 0.71], [0.81, 0.71]];
      var sw = P ? W * 0.34 : W * 0.16;
      var sh = P ? H * 0.15 : H * 0.28;
      var n = s.slots.length;
      // nét vàng nối các ảnh nhỏ với ảnh lớn (nằm dưới khung ảnh), điểm giữa có hạt kim cương
      var el = enter(lt, 0.5, 1.4) * leave(lt, dur, 0.9);
      if (el > 0.004) {
        ctx.save();
        ctx.globalAlpha = el * 0.85;
        ctx.strokeStyle = 'rgba(216, 178, 106, .8)';
        ctx.fillStyle = '#e3c27d';
        ctx.lineWidth = Math.max(1, u * 0.1);
        s.slots.slice(1).forEach(function (slot, i) {
          var sx = W * spots[i][0];
          var sy = H * spots[i][1];
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(lerp(sx, bcx, el), lerp(sy, bcy, el));
          ctx.stroke();
          diamondPath(ctx, lerp(sx, bcx, 0.5), lerp(sy, bcy, 0.5), u * 0.9 * el, u * 1.3 * el);
          ctx.fill();
        });
        ctx.restore();
      }
      s.slots.slice(1).forEach(function (slot, i) {
        var delay = 0.6 + i * 0.3;
        var e = enter(lt, delay, 1.0);
        var b = K.fit(K.aspectFor(slot.photo, P ? 1.3 : 1), sw, sh);
        decoFrame(ctx, R, {
          cx: W * spots[i][0], cy: H * spots[i][1] + (1 - e) * u * 3, w: b.w, h: b.h, shape: 'step', slot: slot,
          kb: slotKb(slot, lt, dur, 0.06), alpha: Math.min(1, e * 1.5) * leave(lt, dur, 0.9, (n - 1 - i) * 0.08), trace: (lt - delay) / 1.0
        });
      });
      var eb = enter(lt, 0.15, 1.2);
      decoFrame(ctx, R, {
        cx: bcx, cy: bcy + (1 - eb) * u * 3, w: bb.w, h: bb.h, shape: 'step', slot: big, kb: slotKb(big, lt, dur, 0.09),
        alpha: leave(lt, dur, 1.0), trace: (lt - 0.15) / 1.1, glare: (lt - 3.2) / 1.6, scale: lerp(0.94, 1, eb)
      });
    }
  };

  K.define('sang-trong', {
    ink: '#f1e7cf',
    inkSoft: '#cbb994',
    accent: '#d8b26a',
    accentDeep: '#e0bd76',
    line: '216, 178, 106',
    metal: [[0, '#9a7430'], [0.35, '#e8cb86'], [0.52, '#fff0c2'], [0.72, '#c99a42'], [1, '#98712c']],
    shine: '255, 248, 222',
    textGlow: 'rgba(0, 0, 0, .85)',
    textHalo: 'rgba(0, 0, 0, .7)',
    paper: '#0e0d11',
    paperStroke: 'rgba(216, 178, 106, .75)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.strokeStyle = 'rgba(226, 190, 118, .85)';
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
    },
    blank: '#1b1920',
    blankLine: '216, 178, 106',
    blankText: '222, 190, 125',
    blankLabel: '205, 186, 150',
    shadow: 'rgba(0, 0, 0, .85)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.6,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '7, 6, 9',
    wash: '10, 9, 12',
    layouts: LAYOUTS,

    // viền vàng dày quanh vòm chân dung + huy hiệu quạt Deco trên đỉnh
    portraitDecor: function (ctx, R, cx, cy, w, h) {
      var u = R.u;
      ctx.strokeStyle = gold(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      ctx.lineWidth = Math.max(2, u * 0.35);
      K.archPath(ctx, cx, cy, w + u * 0.2, h + u * 0.2);
      ctx.stroke();
      emblem(ctx, R, cx, cy - h / 2 - u * 1.2, w * 0.14, 1);
    },

    setup: function (R) {
      R.star = buildStar(64);
      R.glitter = K.radialSprite(32, [[0, 'rgba(255, 228, 160, 1)'], [0.4, 'rgba(230, 190, 110, .55)'], [1, 'rgba(230, 190, 110, 0)']]);
      R.bokeh = K.radialSprite(96, [[0, 'rgba(255, 216, 150, .1)'], [0.72, 'rgba(255, 214, 140, .18)'], [0.9, 'rgba(255, 220, 150, .3)'], [1, 'rgba(255, 220, 150, 0)']]);
      R.halo = K.radialSprite(256, [[0, 'rgba(216, 178, 106, .32)'], [0.5, 'rgba(216, 178, 106, .1)'], [1, 'rgba(216, 178, 106, 0)']]);
    },

    layout: function (R) {
      R.base = buildBase(R);
      R.frameImg = buildFrame(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.base, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      // bokeh champagne bay lên chậm
      for (var i = 0; i < 14; i++) {
        var br = u * (1.4 + hash(i * 2.3) * 3.2);
        var by = H * (1.1 - ((hash(i * 5.9) + wall * (0.004 + hash(i * 1.1) * 0.006)) % 1.2));
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(wall * 0.4 + i * 1.3);
        ctx.drawImage(R.bokeh, hash(i * 7.3) * W + Math.sin(wall * 0.2 + i) * u * 3 - br, by - br, br * 2, br * 2);
      }
      // kim tuyến vàng rơi, loé lên khi xoay mặt
      for (var d = 0; d < 44; d++) {
        var y = ((hash(d * 3.1) + wall * (0.015 + hash(d * 1.9) * 0.02)) % 1.1) * H - H * 0.05;
        var x = hash(d * 4.7) * W + Math.sin(wall * 0.6 + d) * u * 1.4;
        var ds = u * (0.2 + hash(d * 8.3) * 0.35);
        ctx.globalAlpha = 0.8 * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(wall * (2 + hash(d) * 3) + d), 4));
        ctx.drawImage(R.glitter, x - ds, y - ds, ds * 2, ds * 2);
      }
      for (var k = 0; k < 10; k++) {
        var tw = Math.pow(Math.max(0, Math.sin(wall * (0.7 + hash(k * 2.2)) + k * 2.9)), 12);
        if (tw < 0.03) continue;
        var ss = u * (1.8 + hash(k * 3.3) * 1.6) * tw;
        ctx.globalAlpha = tw;
        ctx.drawImage(R.star, W * (0.06 + hash(k * 6.1) * 0.88) - ss, H * (0.06 + hash(k * 7.3) * 0.88) - ss, ss * 2, ss * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    },

    decorate: {
      opening: function (ctx, R, s, lt, dur) {
        var P = R.portrait;
        emblem(ctx, R, R.W / 2, R.H * (P ? 0.24 : 0.16), R.u * (P ? 3.4 : 2.8), enter(lt, 0.9, 1.4) * leave(lt, dur, 1.1));
      },
      thanks: function (ctx, R, s, lt, dur) {
        var P = R.portrait;
        emblem(ctx, R, R.W / 2, R.H * (P ? 0.25 : 0.19), R.u * (P ? 3.2 : 2.6), enter(lt, 0.5, 1.4) * leave(lt, dur, 1.3));
      }
    },

    frame: function (ctx, R, wall) {
      ctx.drawImage(R.frameImg, 0, 0);
      // đốm sáng chạy dọc cạnh trên và cạnh dưới của khung vàng
      var u = R.u;
      var k = (wall * 0.07) % 1;
      var a = 0.85 * Math.sin(Math.PI * k);
      sparkle(ctx, R, lerp(u * 5, R.W - u * 5, k), u * 1.6, u * 1.7, a);
      sparkle(ctx, R, lerp(R.W - u * 5, u * 5, k), R.H - u * 1.6, u * 1.7, a);
    }
  });
})(window);
