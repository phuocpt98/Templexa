/*
 * Mẫu slide ảnh "Trắng tinh khôi" (trang-tinh-khoi) — trắng tinh tối giản kiểu phòng tranh / tạp chí.
 * Khác mẫu "Tinh khôi" (nền ngà ấm, nắng, cánh hoa, ảnh in viền trắng xếp chồng): nền trắng tinh ánh xám lạnh, bóng
 * khung cửa sổ đổ nghiêng trôi rất chậm, cành hoa baby nét chì mảnh ở hai góc, lông vũ trắng rơi, bụi ngọc trai.
 * Ảnh không nghiêng, không viền dày: đặt thẳng hàng trên nền trắng với bóng đổ dài mềm, lộ dần như rèm kéo.
 * Bố cục ảnh riêng (khớp 'layouts' của trang-tinh-khoi trong lib/album.php):
 *   trien-lam (1)  tranh treo phòng triển lãm: ảnh có passe-partout trắng + thẻ chú thích tên, ngày
 *   phoi-sang (1)  ảnh tràn màn hình "rửa ảnh": trắng loá rồi hiện dần, viền trắng khép vào
 *   song-song (2)  hai ảnh đứng so le, lộ dần ngược chiều nhau, đường chỉ mảnh ở giữa
 *   tap-chi (3)    trang tạp chí: ảnh lớn + hai ảnh nhỏ, trượt vào theo lưới
 *   luoi (4)       lưới 2×2 khoảng trắng rộng, từng ô mở ra từ tâm
 *   bento (5)      một ảnh lớn + bốn ảnh nhỏ xếp lưới lệch
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var easeInOut = K.easeInOut;
  var hash = K.hash;

  var HAIR = 'rgba(40, 44, 52, .16)';

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildBase(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, W * 0.3, H);
    lin.addColorStop(0, '#ffffff');
    lin.addColorStop(1, '#f4f5f8');
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    var glow = g.createRadialGradient(W * 0.42, H * 0.4, 0, W * 0.42, H * 0.4, Math.max(W, H) * 0.7);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    // vân giấy mỹ thuật xám rất nhạt
    var tile = K.makeCanvas(160, 160);
    var tg = tile.getContext('2d');
    var img = tg.createImageData(160, 160);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = hash(i * 0.0173 + (i % 11) * 1.7);
      img.data[i] = 120 + v * 40;
      img.data[i + 1] = 124 + v * 40;
      img.data[i + 2] = 134 + v * 40;
      img.data[i + 3] = Math.round(v * 9);
    }
    tg.putImageData(img, 0, 0);
    g.fillStyle = g.createPattern(tile, 'repeat');
    g.fillRect(0, 0, W, H);
    drawSprig(g, R, W * 0.985, H * 0.02, Math.PI * 0.72, R.portrait ? 0.85 : 1, 3);
    drawSprig(g, R, W * 0.015, H * 0.985, -Math.PI * 0.28, R.portrait ? 0.85 : 1, 7);
    return c;
  }

  /** Cành hoa baby nét chì: thân cong, nhánh rẽ, chùm hoa li ti ở đầu nhánh */
  function drawSprig(g, R, x, y, ang, scale, seed) {
    var u = R.u * scale;
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(150, 156, 168, .55)';
    g.lineWidth = Math.max(1, u * 0.08);
    var tips = [];
    var stem = function (x0, y0, len, a, depth, s) {
      var x1 = x0 + Math.cos(a) * len;
      var y1 = y0 + Math.sin(a) * len;
      var bend = (hash(s * 3.7) - 0.5) * len * 0.3;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2 - Math.sin(a) * bend, (y0 + y1) / 2 + Math.cos(a) * bend, x1, y1);
      g.stroke();
      if (depth <= 0) {
        tips.push([x1, y1, s]);
        return;
      }
      var n = 2 + Math.floor(hash(s * 1.3) * 2);
      for (var i = 0; i < n; i++) {
        var k = (i + 1) / (n + 1);
        var bx = x0 + (x1 - x0) * (0.35 + k * 0.65);
        var by = y0 + (y1 - y0) * (0.35 + k * 0.65);
        stem(bx, by, len * (0.42 + hash(s + i * 2.1) * 0.2), a + (i % 2 ? 0.55 : -0.55) + (hash(s * 5 + i) - 0.5) * 0.3, depth - 1, s * 1.9 + i + 1);
      }
      tips.push([x1, y1, s]);
    };
    stem(0, 0, u * 16, 0, 2, seed);
    tips.forEach(function (tp) {
      for (var f = 0; f < 5; f++) {
        var fa = hash(tp[2] * 7.1 + f) * TAU;
        var fr = u * (0.3 + hash(tp[2] + f * 3.3) * 0.9);
        var fx = tp[0] + Math.cos(fa) * fr;
        var fy = tp[1] + Math.sin(fa) * fr;
        var size = u * (0.28 + hash(tp[2] * 2 + f) * 0.22);
        g.fillStyle = 'rgba(255, 255, 255, .95)';
        g.beginPath();
        g.arc(fx, fy, size, 0, TAU);
        g.fill();
        g.lineWidth = Math.max(0.8, u * 0.05);
        g.stroke();
      }
    });
    g.restore();
  }

  /** Bóng khung cửa sổ đổ nghiêng: các dải xám mờ song song (lát gạch theo chiều ngang) */
  function buildBlinds(R) {
    var W = R.W;
    var H = R.H;
    var span = Math.round(Math.max(W, H) * 0.5);
    var c = K.makeCanvas(W + span, H);
    var g = c.getContext('2d');
    g.transform(1, 0, -0.55, 1, H * 0.55, 0);
    var bands = [[0.08, 0.1], [0.24, 0.05], [0.5, 0.12], [0.7, 0.05]];
    for (var rep = -2; rep < Math.ceil((W + span + H) / span) + 2; rep++) {
      bands.forEach(function (b) {
        var x0 = (rep + b[0]) * span;
        var bw = b[1] * span;
        var grad = g.createLinearGradient(x0, 0, x0 + bw, 0);
        grad.addColorStop(0, 'rgba(110, 118, 136, 0)');
        grad.addColorStop(0.5, 'rgba(110, 118, 136, .055)');
        grad.addColorStop(1, 'rgba(110, 118, 136, 0)');
        g.fillStyle = grad;
        g.fillRect(x0, 0, bw, H);
      });
    }
    c.span = span;
    return c;
  }

  function buildFeather(size) {
    var w = Math.round(size * 0.36);
    var h = size;
    var c = K.makeCanvas(w + 8, h + 8);
    var g = c.getContext('2d');
    g.translate(4 + w / 2, 4);
    g.shadowColor = 'rgba(90, 98, 115, .25)';
    g.shadowBlur = 5;
    g.shadowOffsetY = 2;
    g.beginPath();
    g.moveTo(0, h * 0.02);
    g.bezierCurveTo(w * 0.62, h * 0.18, w * 0.5, h * 0.72, w * 0.06, h * 0.9);
    g.lineTo(-w * 0.04, h * 0.9);
    g.bezierCurveTo(-w * 0.5, h * 0.7, -w * 0.55, h * 0.22, 0, h * 0.02);
    g.closePath();
    g.fillStyle = '#ffffff';
    g.fill();
    g.shadowColor = 'rgba(0, 0, 0, 0)';
    g.strokeStyle = 'rgba(160, 166, 178, .5)';
    g.lineWidth = 1;
    g.stroke();
    for (var i = 1; i < 14; i++) {
      var k = i / 14;
      var yy = h * (0.05 + k * 0.8);
      var half = Math.sin(k * Math.PI) * w * 0.45;
      g.beginPath();
      g.moveTo(-half, yy + h * 0.05);
      g.quadraticCurveTo(-half * 0.3, yy + h * 0.01, 0, yy - h * 0.02);
      g.quadraticCurveTo(half * 0.3, yy + h * 0.01, half, yy + h * 0.05);
      g.strokeStyle = 'rgba(175, 180, 192, .35)';
      g.stroke();
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(w * 0.03, h * 0.5, 0, h);
    g.strokeStyle = 'rgba(150, 156, 170, .7)';
    g.lineWidth = 1.2;
    g.stroke();
    return c;
  }

  /** Khung chỉ mảnh kiểu phòng tranh: đường kẻ trong lề, hở ở giữa mỗi cạnh */
  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 2.2;
    g.strokeStyle = 'rgba(40, 44, 52, .2)';
    g.lineWidth = Math.max(1, u * 0.06);
    var gapX = Math.min(W * 0.18, u * 16);
    var gapY = Math.min(H * 0.18, u * 16);
    g.beginPath();
    g.moveTo(W / 2 - gapX, m);
    g.lineTo(m, m);
    g.lineTo(m, H / 2 - gapY);
    g.moveTo(m, H / 2 + gapY);
    g.lineTo(m, H - m);
    g.lineTo(W / 2 - gapX, H - m);
    g.moveTo(W / 2 + gapX, H - m);
    g.lineTo(W - m, H - m);
    g.lineTo(W - m, H / 2 + gapY);
    g.moveTo(W - m, H / 2 - gapY);
    g.lineTo(W - m, m);
    g.lineTo(W / 2 + gapX, m);
    g.stroke();
    return c;
  }

  // ── Khung ảnh ────────────────────────────────────────────────────────────
  /**
   * Ảnh đặt thẳng trên nền trắng, bóng đổ dài mềm, lộ dần như rèm kéo.
   * o: { cx, cy, w, h (phần ảnh), slot, kb, alpha, mat (lề trắng passe-partout, px), reveal 0..1, dir: up|down|left|right|center }
   */
  function plate(ctx, R, o) {
    var u = R.u;
    var mat = o.mat || 0;
    var fw = o.w + mat * 2;
    var fh = o.h + mat * 2;
    if (o.alpha <= 0.004) return { fw: fw, fh: fh };
    var x0 = o.cx - fw / 2;
    var y0 = o.cy - fh / 2;
    var k = o.reveal == null ? 1 : easeInOut(o.reveal);
    ctx.save();
    ctx.globalAlpha = clamp01(o.alpha) * 0.4 * (0.4 + 0.6 * k);
    ctx.drawImage(R.shadow, x0 - fw * 0.27, y0 - fh * 0.24 + fh * 0.06, fw * 1.54, fh * 1.54);
    ctx.globalAlpha = clamp01(o.alpha);
    if (mat) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, fw, fh);
      ctx.strokeStyle = 'rgba(40, 44, 52, .1)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x0, y0, fw, fh);
    }
    var ix = o.cx - o.w / 2;
    var iy = o.cy - o.h / 2;
    var cw = o.w;
    var ch = o.h;
    var cx0 = ix;
    var cy0 = iy;
    if (o.dir === 'up') {
      ch = o.h * k;
      cy0 = iy + o.h - ch;
    } else if (o.dir === 'down') {
      ch = o.h * k;
    } else if (o.dir === 'left') {
      cw = o.w * k;
      cx0 = ix + o.w - cw;
    } else if (o.dir === 'right') {
      cw = o.w * k;
    } else if (o.dir === 'center') {
      cw = o.w * k;
      ch = o.h * k;
      cx0 = o.cx - cw / 2;
      cy0 = o.cy - ch / 2;
    }
    if (k > 0.002) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx0, cy0, cw, ch);
      ctx.clip();
      var img = R.image(o.slot.file);
      if (img) K.drawCover(ctx, img, ix, iy, o.w, o.h, o.kb);
      else K.drawBlank(ctx, R, ix, iy, o.w, o.h, o.slot);
      ctx.restore();
      ctx.strokeStyle = HAIR;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(cx0, cy0, cw, ch);
    }
    ctx.restore();
    return { fw: fw, fh: fh };
  }

  function slotKb(slot, lt, dur, strength) {
    return K.kenBurns(slot.index, lt, dur, strength);
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  // Ảnh lộ xong trước mốc giữ hình của trang sửa (0.9 + 0.45 giây mỗi ảnh) để khách thấy trọn ảnh khi chọn ô.
  var LAYOUTS = {
    'trien-lam': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.8 : 1.3), W * (P ? 0.7 : 0.46), H * (P ? 0.5 : 0.56));
      var mat = Math.min(box.w, box.h) * 0.09;
      var out = leave(lt, dur, 1.0);
      var e = enter(lt, 0.1, 1.1);
      var cy = H * (P ? 0.44 : 0.455);
      var fr = plate(ctx, R, {
        cx: W / 2, cy: cy + (1 - e) * u * 2 - (1 - out) * u * 1.5, w: box.w, h: box.h, mat: mat, slot: slot,
        kb: slotKb(slot, lt, dur, 0.06), alpha: Math.min(1, e * 1.5) * out, reveal: (lt - 0.1) / 1.1, dir: 'up'
      });
      // thẻ chú thích như tranh trong bảo tàng: tên hai người + ngày cưới
      var ec = enter(lt, 0.9, 1.0) * out;
      var names = K.coupleNames(R.data);
      if (ec <= 0.004 || !names) return;
      var date = root.SlideWedding && root.SlideWedding.describeDate(R.data.date, false);
      var l1 = R.text({ text: names, font: R.fonts.body, size: u * 1.15, weight: 600, spacing: 0.22, upper: true, color: R.T.ink, maxWidth: fr.fw * 0.8 });
      var l2 = date ? R.text({ text: date.short, font: R.fonts.body, size: u * 1.05, weight: 400, spacing: 0.16, color: R.T.inkSoft }) : null;
      var cw = Math.max(l1.width, l2 ? l2.width : 0) + u * 3.2;
      var ch = u * (l2 ? 4.8 : 3);
      var cx = W / 2 + fr.fw / 2 - cw / 2;
      var top = cy + fr.fh / 2 + u * 2.2;
      ctx.globalAlpha = ec;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - cw / 2, top, cw, ch);
      ctx.strokeStyle = HAIR;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(cx - cw / 2, top, cw, ch);
      K.put(ctx, l1, cx, top + u * (l2 ? 1.65 : 1.5), ec);
      if (l2) K.put(ctx, l2, cx, top + u * 3.3, ec);
    },

    'phoi-sang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.1);
      if (out <= 0.004) return;
      var dev = easeInOut((lt - 0.05) / 1.25); // trắng loá -> ảnh hiện rõ như rửa ảnh
      var border = lerp(0, u * (P ? 3 : 3.4), easeInOut((lt - 0.7) / 1.6));
      ctx.save();
      ctx.globalAlpha = out;
      ctx.beginPath();
      ctx.rect(border, border, W - border * 2, H - border * 2);
      ctx.clip();
      if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.1));
      else K.drawBlank(ctx, R, 0, 0, W, H, slot);
      // chỉ làm trắng dần phần đáy cho tên dễ đọc — viền mờ trắng quanh cả ảnh của kit làm ảnh bạc màu
      if (!R.whiteFade || R.whiteFade.width !== W || R.whiteFade.height !== H) {
        R.whiteFade = K.makeCanvas(W, H);
        var fg = R.whiteFade.getContext('2d');
        var lin = fg.createLinearGradient(0, H * 0.66, 0, H);
        lin.addColorStop(0, 'rgba(255, 255, 255, 0)');
        lin.addColorStop(0.55, 'rgba(255, 255, 255, .72)');
        lin.addColorStop(1, 'rgba(255, 255, 255, .9)');
        fg.fillStyle = lin;
        fg.fillRect(0, H * 0.66, W, H * 0.34);
      }
      ctx.drawImage(R.whiteFade, 0, 0);
      if (dev < 1) {
        ctx.globalAlpha = out * (1 - dev);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
      if (border > 0.5) {
        ctx.globalAlpha = out;
        ctx.strokeStyle = HAIR;
        ctx.lineWidth = Math.max(1, u * 0.05);
        ctx.strokeRect(border, border, W - border * 2, H - border * 2);
      }
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.5, 1.4);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.6 : 5.2), gradient: true, maxWidth: W * 0.76 });
        K.put(ctx, cap, W / 2, H * (P ? 0.88 : 0.865), en * out, (1 - en) * u * 1.4);
      }
    },

    'song-song': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var e0 = enter(lt, 0.2, 1.0) * leave(lt, dur, 0.9);
      if (n > 1) {
        ctx.globalAlpha = e0;
        ctx.fillStyle = 'rgba(40, 44, 52, .22)';
        var thick = Math.max(1, u * 0.06);
        if (P) ctx.fillRect(W / 2 - W * 0.35 * e0, H / 2, W * 0.7 * e0, thick);
        else ctx.fillRect(W / 2, H / 2 - H * 0.36 * e0, thick, H * 0.72 * e0);
      }
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var b = K.fit(K.aspectFor(slot.photo, P ? 1.35 : 0.75), W * (P ? 0.7 : 0.34), H * (P ? 0.36 : 0.68));
        var cx = P ? W / 2 + sign * u * 5 : W / 2 + sign * (b.w / 2 + u * 3.5);
        var cy = P ? H / 2 + sign * (b.h / 2 + u * 3) : H / 2 + sign * u * 3.5;
        var delay = 0.15 + i * 0.3;
        var e = enter(lt, delay, 1.0);
        plate(ctx, R, {
          cx: cx, cy: cy, w: b.w, h: b.h, slot: slot, kb: slotKb(slot, lt, dur, 0.07),
          alpha: Math.min(1, e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.12), reveal: (lt - delay) / 1.1,
          dir: P ? (i ? 'right' : 'left') : (i ? 'up' : 'down')
        });
      });
    },

    'tap-chi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * 2.4;
      var cw = W * (P ? 0.82 : 0.78);
      var ch = H * (P ? 0.72 : 0.7);
      var x0 = W / 2 - cw / 2;
      var y0 = H / 2 - ch / 2;
      var cells = P
        ? [[x0, y0, cw, ch * 0.58], [x0, y0 + ch * 0.58 + gap, (cw - gap) / 2, ch * 0.42 - gap], [x0 + (cw + gap) / 2, y0 + ch * 0.58 + gap, (cw - gap) / 2, ch * 0.42 - gap]]
        : [[x0, y0, cw * 0.6, ch], [x0 + cw * 0.6 + gap, y0, cw * 0.4 - gap, (ch - gap) / 2], [x0 + cw * 0.6 + gap, y0 + (ch + gap) / 2, cw * 0.4 - gap, (ch - gap) / 2]];
      var dirs = P ? ['down', 'right', 'left'] : ['right', 'down', 'up'];
      var n = s.slots.length;
      s.slots.forEach(function (slot, i) {
        var c = cells[i];
        var delay = 0.15 + i * 0.35;
        var e = enter(lt, delay, 0.9);
        plate(ctx, R, {
          cx: c[0] + c[2] / 2, cy: c[1] + c[3] / 2, w: c[2], h: c[3], slot: slot, kb: slotKb(slot, lt, dur, 0.07),
          alpha: Math.min(1, e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.1), reveal: (lt - delay) / 1.3, dir: dirs[i]
        });
      });
      // dòng chữ nhỏ + đường kẻ kiểu trang tạp chí
      var ep = enter(lt, 1.2, 1) * leave(lt, dur, 0.8);
      var names = K.coupleNames(R.data);
      if (!names || ep <= 0.004) return;
      var lbl = R.text({ text: names, font: R.fonts.body, size: u * 1.05, weight: 600, spacing: 0.3, upper: true, color: R.T.inkSoft, maxWidth: cw * 0.6 });
      var ly = y0 + ch + u * 2.4;
      K.put(ctx, lbl, x0 + lbl.width / 2, ly, ep);
      ctx.globalAlpha = ep;
      ctx.fillStyle = HAIR;
      ctx.fillRect(x0 + lbl.width + u * 1.6, ly, (cw - lbl.width - u * 1.6) * enter(lt, 1.3, 1.2), Math.max(1, u * 0.05));
    },

    luoi: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * (P ? 3 : 3.6);
      var th = P ? W * 0.456 : H * 0.36;
      var tw = P ? W * 0.38 : th * 1.25;
      var n = s.slots.length;
      s.slots.forEach(function (slot, i) {
        var cx = W / 2 + (i % 2 ? 1 : -1) * (tw / 2 + gap / 2);
        var cy = H / 2 + (i < 2 ? -1 : 1) * (th / 2 + gap / 2);
        var delay = 0.15 + i * 0.28;
        var e = enter(lt, delay, 0.9);
        plate(ctx, R, {
          cx: cx, cy: cy + (1 - e) * u * 1.5, w: tw, h: th, slot: slot, kb: slotKb(slot, lt, dur, 0.06),
          alpha: Math.min(1, e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.08), reveal: (lt - delay) / 1.2, dir: 'center'
        });
      });
    },

    bento: function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * 2.2;
      var cw = W * (P ? 0.84 : 0.8);
      var ch = H * (P ? 0.74 : 0.72);
      var x0 = W / 2 - cw / 2;
      var y0 = H / 2 - ch / 2;
      var cells;
      if (P) {
        var bigH = ch * 0.5;
        var sw = (cw - gap) / 2;
        var sh = (ch - bigH - gap * 2) / 2;
        cells = [[x0, y0, cw, bigH], [x0, y0 + bigH + gap, sw, sh], [x0 + sw + gap, y0 + bigH + gap, sw, sh], [x0, y0 + bigH + sh + gap * 2, sw, sh], [x0 + sw + gap, y0 + bigH + sh + gap * 2, sw, sh]];
      } else {
        var bigW = cw * 0.5;
        var sw2 = (cw - bigW - gap * 2) / 2;
        var sh2 = (ch - gap) / 2;
        cells = [[x0, y0, bigW, ch], [x0 + bigW + gap, y0, sw2, sh2], [x0 + bigW + sw2 + gap * 2, y0, sw2, sh2], [x0 + bigW + gap, y0 + sh2 + gap, sw2, sh2], [x0 + bigW + sw2 + gap * 2, y0 + sh2 + gap, sw2, sh2]];
      }
      var dirs = ['up', 'down', 'right', 'left', 'up'];
      var n = s.slots.length;
      s.slots.forEach(function (slot, i) {
        var c = cells[i];
        var delay = i ? 0.5 + i * 0.25 : 0.15;
        var e = enter(lt, delay, 0.9);
        plate(ctx, R, {
          cx: c[0] + c[2] / 2, cy: c[1] + c[3] / 2, w: c[2], h: c[3], slot: slot, kb: slotKb(slot, lt, dur, i ? 0.05 : 0.08),
          alpha: Math.min(1, e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.08), reveal: (lt - delay) / 1.2, dir: dirs[i]
        });
      });
    }
  };

  K.define('trang-tinh-khoi', {
    ink: '#2e3036',
    inkSoft: '#676b74',
    accent: '#9ea3ad',
    accentDeep: '#6f747e',
    line: '150, 155, 166',
    metal: [[0, '#2f3238'], [0.45, '#5d616a'], [0.62, '#8c9099'], [1, '#383b42']],
    shine: '255, 255, 255',
    textGlow: 'rgba(255, 255, 255, .9)',
    bodyScale: 0.92,
    paper: '#ffffff',
    paperStroke: 'rgba(40, 44, 52, .12)',
    blank: '#f1f2f5',
    blankLine: '150, 155, 166',
    blankText: '120, 125, 136',
    blankLabel: '128, 132, 142',
    shadow: 'rgba(40, 46, 62, .34)',
    shadowAlpha: 0.34,
    portraitShadowAlpha: 0.3,
    mark: 'diamond',
    portrait: 'rect',
    vignette: '255, 255, 255',
    wash: '255, 255, 255',
    layouts: LAYOUTS,

    // đường chỉ mảnh bên trong viền trắng của khung chân dung (kiểu passe-partout)
    portraitDecor: function (ctx, R, cx, cy, w, h) {
      var u = R.u;
      var b = Math.max(u * 0.5, w * 0.035);
      ctx.strokeStyle = HAIR;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(cx - w / 2 + b, cy - h / 2 + b, w - b * 2, h - b * 2);
    },

    setup: function (R) {
      R.feather = buildFeather(160);
      R.pearl = K.radialSprite(32, [[0, 'rgba(176, 182, 196, .95)'], [0.4, 'rgba(190, 196, 208, .5)'], [1, 'rgba(190, 196, 208, 0)']]);
    },

    layout: function (R) {
      R.base = buildBase(R);
      R.blinds = buildBlinds(R);
      R.frameImg = buildFrame(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.base, 0, 0);
      // bóng khung cửa sổ trôi rất chậm, đậm nhạt như mây bay qua
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(wall * 0.11);
      ctx.drawImage(R.blinds, -((wall * u * 0.6) % R.blinds.span), 0);
      for (var i = 0; i < 26; i++) {
        var y = H * (1.05 - ((hash(i * 3.3) + wall * (0.006 + hash(i * 1.7) * 0.01)) % 1.1));
        var x = hash(i * 4.3) * W + Math.sin(wall * 0.3 + i) * u * 1.5;
        var ds = u * (0.2 + hash(i * 9.1) * 0.35);
        ctx.globalAlpha = 0.35 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(wall * (0.8 + hash(i)) + i * 2), 3);
        ctx.drawImage(R.pearl, x - ds, y - ds, ds * 2, ds * 2);
      }
      // lông vũ trắng rơi chậm, lắc lư
      var ratio = R.feather.width / R.feather.height;
      for (var f = 0; f < 4; f++) {
        var fall = (hash(f * 5.1) + wall * (0.012 + hash(f * 2.9) * 0.008)) % 1.2;
        var fs = u * (5 + hash(f * 3.1) * 3);
        ctx.save();
        ctx.translate(W * (0.08 + hash(f * 7.7) * 0.84) + Math.sin(wall * 0.5 + f * 1.3) * u * 5, H * (fall - 0.1));
        ctx.rotate(Math.sin(wall * 0.45 + f) * 0.6 + (hash(f) - 0.5));
        ctx.globalAlpha = 0.92;
        ctx.drawImage(R.feather, -fs * ratio / 2, -fs / 2, fs * ratio, fs);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.frameImg, 0, 0);
    }
  });
})(window);
