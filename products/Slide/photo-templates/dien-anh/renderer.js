/*
 * Mẫu slide ảnh "Cinematic – Điện ảnh" (dien-anh) — như một thước phim cưới màn ảnh rộng.
 * Nền tối tông teal & orange, bokeh đèn thành phố, vệt loé ống kính anamorphic xanh lam, vệt lộ sáng cam ở mép khung,
 * bụi bay và HẠT PHIM (hạt phim nằm ở cuối lớp nền, dưới ảnh — phủ lên trên thì ảnh cưới mất nét, user yêu cầu
 * 2026-09-20); lớp trên cùng: vết xước + chớp sáng theo nhịp 24 hình/giây, viền tối và hai dải đen letterbox
 * (khép kín rồi mở ra ở cảnh đầu, khép một nhịp ở mỗi nhát cắt sang phần ảnh mới). Chữ phụ đề nằm trong dải đen dưới.
 * Bố cục ảnh riêng (khớp 'layouts' của dien-anh trong lib/album.php):
 *   canh-rong (1)   cảnh toàn màn ảnh rộng, máy quay đẩy chậm, tên hiện như phụ đề
 *   may-quay (1)    khung ngắm máy quay: lấy nét dần, góc ngắm, chấm REC nhấp nháy, mã thời gian chạy
 *   chia-khung (2)  chia đôi màn hình, hai cảnh trượt ngược chiều
 *   cuon-phim (3)   dải phim 35mm có lỗ răng cưa trôi qua, số khung in trên mép phim
 *   to-phim (4)     tờ phim in thử 2×2 như bàn dựng: số khung, vòng bút đỏ khoanh cảnh chọn
 *   da-khung (5)    năm dải hình dọc, lần lượt từng cảnh mở rộng như dựng phim nhiều khung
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
  var smooth = K.smooth;
  var hash = K.hash;
  var FILM_FPS = 24;
  // Nhát cắt mở màn như màn hình thông tin “Cinematic” (lần thả đầu ở giây 2 — SlideScenes.TIMING.introMs; nhát cắt dài
  // DROP × 1,6 = 1,92 giây như templates/dien-anh/effect.js): letterbox khép một nhịp, chớp sáng ấm, vệt lộ sáng lớn quét
  // ngang + loé anamorphic chạy ngược chiều qua giữa màn. Trước đây cảnh đầu chỉ có letterbox mở ra, thiếu nhát cắt này
  var OPEN_CUT = 2;
  var OPEN_SWEEP = 1.92;

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildBase(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var big = Math.max(W, H);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, W * 0.4, H);
    lin.addColorStop(0, '#07161a');
    lin.addColorStop(0.5, '#0b0e11');
    lin.addColorStop(1, '#170e09');
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    [[0.2, 0.2, 0.7, '38, 104, 118', 0.3], [0.86, 0.9, 0.6, '168, 88, 32', 0.26]].forEach(function (b) {
      var r = g.createRadialGradient(W * b[0], H * b[1], 0, W * b[0], H * b[1], big * b[2]);
      r.addColorStop(0, 'rgba(' + b[3] + ', ' + b[4] + ')');
      r.addColorStop(1, 'rgba(' + b[3] + ', 0)');
      g.fillStyle = r;
      g.fillRect(0, 0, W, H);
    });
    for (var i = 0; i < 40; i++) {
      var bx = hash(i * 3.3 + 0.1) * W;
      var by = H * (R.portrait ? 0.72 + hash(i * 5.1) * 0.22 : 0.62 + hash(i * 5.1) * 0.3);
      var br = u * (1.2 + hash(i * 7.9) * 3.8);
      var col = hash(i * 2.2) < 0.62 ? '255, 172, 92' : '112, 200, 222';
      var a = 0.04 + hash(i * 9.4) * 0.1;
      var rg = g.createRadialGradient(bx, by, 0, bx, by, br);
      rg.addColorStop(0, 'rgba(' + col + ', ' + (a * 0.6).toFixed(3) + ')');
      rg.addColorStop(0.8, 'rgba(' + col + ', ' + a.toFixed(3) + ')');
      rg.addColorStop(0.94, 'rgba(' + col + ', ' + (a * 0.5).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(' + col + ', 0)');
      g.fillStyle = rg;
      g.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    return c;
  }

  function buildStreak() {
    var c = K.makeCanvas(1024, 64);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, 1024, 0);
    lin.addColorStop(0, 'rgba(90, 170, 255, 0)');
    lin.addColorStop(0.4, 'rgba(110, 190, 255, .5)');
    lin.addColorStop(0.5, 'rgba(225, 242, 255, 1)');
    lin.addColorStop(0.6, 'rgba(110, 190, 255, .5)');
    lin.addColorStop(1, 'rgba(90, 170, 255, 0)');
    g.fillStyle = lin;
    g.fillRect(0, 0, 1024, 64);
    g.globalCompositeOperation = 'destination-in';
    var v = g.createLinearGradient(0, 0, 0, 64);
    v.addColorStop(0, 'rgba(0, 0, 0, 0)');
    v.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
    v.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = v;
    g.fillRect(0, 0, 1024, 64);
    return c;
  }

  /** Hạt phim sáng / tối rải ngẫu nhiên, lát gạch được */
  function buildGrain(seed) {
    var S = 256;
    var c = K.makeCanvas(S, S);
    var g = c.getContext('2d');
    var img = g.createImageData(S, S);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = hash(i * 0.0071 + seed * 13.7);
      var level = v > 0.5 ? 255 : 0;
      img.data[i] = level;
      img.data[i + 1] = level;
      img.data[i + 2] = level;
      img.data[i + 3] = Math.round(Math.pow(Math.abs(v - 0.5) * 2, 2) * 30);
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function buildVignette(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    rad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    rad.addColorStop(0.7, 'rgba(0, 0, 0, .3)');
    rad.addColorStop(1, 'rgba(0, 0, 0, .66)');
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Loé ống kính tại (x, y): vệt ngang + lõi sáng + bóng ma dọc đường qua tâm màn (vẽ ở chế độ cộng sáng) */
  function flare(ctx, R, x, y, k, len) {
    if (k <= 0.01) return;
    var u = R.u;
    var L = R.W * len;
    ctx.globalAlpha = Math.min(1, k);
    ctx.drawImage(R.streak, x - L / 2, y - u * 0.7, L, u * 1.4);
    ctx.globalAlpha = Math.min(1, k * 0.35);
    ctx.drawImage(R.streak, x - L * 0.35, y - u * 3, L * 0.7, u * 6);
    var cs = u * 7;
    ctx.globalAlpha = Math.min(1, k);
    ctx.drawImage(R.core, x - cs / 2, y - cs / 2, cs, cs);
    var gx = R.W / 2 - x;
    var gy = R.H / 2 - y;
    [[1.35, 2.2, 0.5], [1.7, 4.2, 0.35], [2.15, 3, 0.45], [2.5, 1.4, 0.6]].forEach(function (gh, i) {
      var r = u * gh[1];
      ctx.globalAlpha = Math.min(1, k * gh[2]);
      ctx.drawImage(i % 2 ? R.ghostWarm : R.ghost, x + gx * gh[0] - r, y + gy * gh[0] - r, r * 2, r * 2);
    });
  }

  // Bản thu nhỏ của ảnh để giả mất nét (phóng lên là nhoè) — giữ theo từng ảnh
  var smallCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function smallOf(img) {
    var hit = smallCache && smallCache.get(img);
    if (hit) return hit;
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var mid = K.makeCanvas(Math.max(8, iw / 4), Math.max(8, ih / 4));
    mid.getContext('2d').drawImage(img, 0, 0, mid.width, mid.height);
    var c = K.makeCanvas(Math.max(6, iw / 22), Math.max(6, ih / 22));
    c.getContext('2d').drawImage(mid, 0, 0, c.width, c.height);
    if (smallCache) smallCache.set(img, c);
    return c;
  }

  /**
   * Khung hình phim: ảnh chữ nhật sắc cạnh, bóng tối, phủ tông teal & orange.
   * o: { x, y, w, h, slot, kb, alpha, blur (0..1 mất nét), edge (viền đen mảnh, mặc định có) }
   */
  function shot(ctx, R, o) {
    if (o.alpha <= 0.004 || o.w <= 1 || o.h <= 1) return;
    var u = R.u;
    var img = R.image(o.slot.file);
    ctx.save();
    ctx.globalAlpha = clamp01(o.alpha) * 0.75;
    ctx.drawImage(R.shadow, o.x - o.w * 0.3, o.y - o.h * 0.3 + o.h * 0.04, o.w * 1.6, o.h * 1.6);
    ctx.globalAlpha = clamp01(o.alpha);
    ctx.beginPath();
    ctx.rect(o.x, o.y, o.w, o.h);
    ctx.clip();
    if (img) {
      var b = clamp01(o.blur || 0);
      if (b < 0.999) K.drawCover(ctx, img, o.x, o.y, o.w, o.h, o.kb);
      if (b > 0.001) {
        ctx.globalAlpha = clamp01(o.alpha) * b;
        K.drawCover(ctx, smallOf(img), o.x, o.y, o.w, o.h, o.kb);
      }
      ctx.globalAlpha = clamp01(o.alpha) * 0.5;
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = R.grade;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.globalCompositeOperation = 'source-over';
    } else {
      K.drawBlank(ctx, R, o.x, o.y, o.w, o.h, o.slot);
    }
    ctx.restore();
    if (o.edge !== false) {
      ctx.save();
      ctx.globalAlpha = clamp01(o.alpha) * 0.7;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.strokeRect(o.x, o.y, o.w, o.h);
      ctx.restore();
    }
  }

  /** Chữ phụ đề nằm trong dải đen dưới — lớp khung (frame) vẽ sau cùng nên đặt vào R.subtitle */
  function subtitle(R, text, alpha) {
    if (!text || alpha <= 0.004) return;
    R.subtitle = { text: text, alpha: alpha };
  }

  function slotKb(slot, lt, dur, strength) {
    return K.kenBurns(slot.index, lt, dur, strength);
  }

  /** Vùng hình giữa hai dải letterbox */
  function picture(R) {
    return { x: 0, y: R.bar, w: R.W, h: R.H - R.bar * 2 };
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  // Mọi ảnh hiện trọn trước mốc giữ hình của trang sửa (0.9 + 0.45 giây mỗi ảnh).
  var LAYOUTS = {
    'canh-rong': function (ctx, R, s, lt, dur) {
      var slot = s.slots[0];
      var out = leave(lt, dur, 0.9);
      shot(ctx, R, { x: 0, y: 0, w: R.W, h: R.H, slot: slot, kb: K.kenBurns(slot.index + 3, lt, dur, 0.14), alpha: smooth(lt / 0.8) * out, edge: false });
      subtitle(R, K.coupleNames(R.data), enter(lt, 1.1, 0.9) * out);
    },

    'may-quay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var u = R.u;
      var slot = s.slots[0];
      var out = leave(lt, dur, 0.9);
      var focus = easeInOut((lt - 0.2) / 1.0);
      var kb = K.kenBurns(slot.index + 7, lt, dur, 0.06);
      kb.zoom *= lerp(1.1, 1, focus);
      shot(ctx, R, { x: 0, y: 0, w: W, h: R.H, slot: slot, kb: kb, blur: 1 - focus, alpha: smooth(lt / 0.5) * out, edge: false });
      // khung ngắm: góc ngắm, ô lấy nét giữa, REC, mã thời gian
      var pic = picture(R);
      var mx = u * 5;
      var top = pic.y + u * 3;
      var bottom = pic.y + pic.h - u * 3;
      var a = smooth(lt / 0.6) * out * 0.92;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, u * 0.2);
      var arm = u * 4;
      [[mx, top, 1, 1], [W - mx, top, -1, 1], [mx, bottom, 1, -1], [W - mx, bottom, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0], c[1] + c[3] * arm);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0] + c[2] * arm, c[1]);
        ctx.stroke();
      });
      var cy = pic.y + pic.h / 2;
      var fb = u * (3.2 + (1 - focus) * 1.5);
      ctx.strokeStyle = focus >= 1 && lt < 2.2 ? 'rgba(130, 255, 170, .95)' : 'rgba(255, 255, 255, .85)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + c[0] * fb, cy + c[1] * (fb - u * 1.2));
        ctx.lineTo(W / 2 + c[0] * fb, cy + c[1] * fb);
        ctx.lineTo(W / 2 + c[0] * (fb - u * 1.2), cy + c[1] * fb);
        ctx.stroke();
      });
      if (Math.sin(lt * Math.PI * 2) > -0.2) {
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(mx + u * 2.2, top + u * 2.6, u * 0.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      var small = function (text, x, y, align) {
        var layer = R.text({ text: text, font: R.fonts.body, size: u * 1.25, weight: 500, spacing: 0.14, color: '#ffffff' });
        K.put(ctx, layer, x + (align === 'left' ? layer.width / 2 : align === 'right' ? -layer.width / 2 : 0), y, a);
      };
      var clock = (s.start || 0) + lt;
      var tc = pad2(Math.floor(clock / 3600)) + ':' + pad2(Math.floor(clock / 60) % 60) + ':' + pad2(Math.floor(clock) % 60) + ':' + pad2(Math.floor(clock * FILM_FPS) % FILM_FPS);
      small('REC', mx + u * 3.4, top + u * 2.6, 'left');
      small(tc, W - mx - u * 1.2, top + u * 2.6, 'right');
      small('24 FPS', mx + u * 1.2, bottom - u * 2.4, 'left');
      small('4K', W - mx - u * 1.2, bottom - u * 2.4, 'right');
      subtitle(R, K.coupleNames(R.data), enter(lt, 1.4, 0.9) * out);
    },

    'chia-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var u = R.u;
      var P = R.portrait;
      var pic = picture(R);
      var n = s.slots.length;
      var gap = u * 0.8;
      s.slots.forEach(function (slot, i) {
        var e = easeOut((lt - i * 0.2) / 1.0);
        var sign = i ? 1 : -1;
        var r;
        if (n === 1) r = { x: 0, y: pic.y, w: W, h: pic.h };
        else if (P) r = { x: sign * (1 - e) * W, y: pic.y + i * ((pic.h - gap) / 2 + gap), w: W, h: (pic.h - gap) / 2 };
        else r = { x: i * ((W - gap) / 2 + gap), y: pic.y + sign * (1 - e) * pic.h, w: (W - gap) / 2, h: pic.h };
        shot(ctx, R, {
          x: r.x, y: r.y, w: r.w, h: r.h, slot: slot, alpha: clamp01(e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.1), edge: false,
          kb: { zoom: 1.1, px: sign * lerp(-0.8, 0.8, clamp01(lt / dur)), py: 0 }
        });
      });
    },

    'cuon-phim': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var fh = P ? W * 0.56 / 1.5 : H * 0.33;
      var fw = fh * 1.5;
      var gap = u * 1.4;
      // màn dọc: dải phim dựng đứng, khung hình vẫn nằm ngang; dải rộng hơn để số khung nằm giữa ảnh và lỗ răng cưa
      var band = P ? fw + u * 10 : fh + u * 7;
      var out = leave(lt, dur, 0.9);
      var slide = (1 - easeOut(lt / 1.1)) * (P ? H : W);
      var drift = lerp(u * 5, -u * 5, clamp01(lt / dur));
      var weave = (hash(Math.floor(lt * FILM_FPS) * 1.7) - 0.5) * u * 0.18;
      var span = n * (P ? fh : fw) + (n - 1) * gap;
      ctx.save();
      ctx.globalAlpha = out;
      ctx.translate(P ? W / 2 + weave : W / 2 + slide + drift, P ? H / 2 + slide + drift : H / 2 + weave);
      if (P) ctx.rotate(Math.PI / 2);
      // đế phim + lỗ răng cưa sáng như đặt trên hộp đèn
      var len = (P ? H : W) * 1.6;
      ctx.fillStyle = '#16110c';
      ctx.fillRect(-len / 2, -band / 2, len, band);
      ctx.fillStyle = 'rgba(236, 226, 206, .9)';
      var hole = u * 1.1;
      for (var k = -Math.ceil(len / (hole * 2.4) / 2); k <= Math.ceil(len / (hole * 2.4) / 2); k++) {
        var hx = k * hole * 2.4;
        K.roundRectPath(ctx, hx - hole * 0.5, -band / 2 + u * 0.9, hole, hole * 1.4, hole * 0.25);
        ctx.fill();
        K.roundRectPath(ctx, hx - hole * 0.5, band / 2 - u * 0.9 - hole * 1.4, hole, hole * 1.4, hole * 0.25);
        ctx.fill();
      }
      ctx.restore();
      var along = P ? fh : fw;
      s.slots.forEach(function (slot, i) {
        var c = -span / 2 + along / 2 + i * (along + gap);
        var cx = P ? W / 2 + weave : W / 2 + c + slide + drift;
        var cy = P ? H / 2 + c + slide + drift : H / 2 + weave;
        var w = fw;
        var h = fh;
        shot(ctx, R, { x: cx - w / 2, y: cy - h / 2, w: w, h: h, slot: slot, kb: slotKb(slot, lt, dur, 0.05), alpha: enter(lt, 0.2 + i * 0.25, 0.6) * out });
        var num = R.text({ text: (slot.index + 12) + 'A  ▸', font: R.fonts.body, size: u * 1, weight: 500, spacing: 0.1, color: '#e79b3c' });
        var nx = P ? cx + w / 2 + u * 1.3 : cx - w / 2 + u * 3;
        var ny = P ? cy - h / 2 + u * 3 : cy + h / 2 + u * 2.6;
        ctx.save();
        ctx.translate(nx, ny);
        if (P) ctx.rotate(Math.PI / 2);
        K.put(ctx, num, 0, 0, out * 0.9);
        ctx.restore();
      });
    },

    'to-phim': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var fw = P ? W * 0.4 : H * 0.375;
      var fh = fw / 1.5;
      var gap = u * 3;
      var label = u * 2;
      var sw = fw * 2 + gap * 3;
      var sh = fh * 2 + gap * 3 + label * 2;
      var out = leave(lt, dur, 0.9);
      var e = easeOut(lt / 0.9);
      ctx.save();
      ctx.translate(W / 2, H / 2 + (1 - e) * u * 10);
      ctx.rotate(-0.018 + (1 - e) * 0.05);
      ctx.globalAlpha = out * clamp01(e * 2);
      ctx.drawImage(R.shadow, -sw * 0.8, -sh * 0.8 + sh * 0.04, sw * 1.6, sh * 1.6);
      ctx.fillStyle = '#ece6d9';
      ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      var cells = [];
      s.slots.forEach(function (slot, i) {
        var col = i % 2;
        var row = Math.floor(i / 2);
        var x = -sw / 2 + gap + col * (fw + gap);
        var y = -sh / 2 + gap + row * (fh + gap + label);
        // khung phim đen có lỗ răng cưa quanh ảnh
        ctx.globalAlpha = out * clamp01(e * 2);
        ctx.fillStyle = '#121212';
        ctx.fillRect(x - u * 0.4, y - u * 1.3, fw + u * 0.8, fh + u * 2.6);
        ctx.fillStyle = '#ece6d9';
        for (var k = 0; k < 9; k++) {
          var hx = x + (k + 0.5) * (fw / 9) - u * 0.25;
          ctx.fillRect(hx, y - u * 1.05, u * 0.5, u * 0.6);
          ctx.fillRect(hx, y + fh + u * 0.45, u * 0.5, u * 0.6);
        }
        shot(ctx, R, { x: x, y: y, w: fw, h: fh, slot: slot, kb: slotKb(slot, lt, dur, 0.04), alpha: enter(lt, 0.3 + i * 0.25, 0.5) * out, edge: false });
        var num = R.text({ text: String(slot.index + 14), font: R.fonts.body, size: u * 1.2, weight: 500, spacing: 0.1, color: '#3b342a' });
        K.put(ctx, num, x + num.width / 2, y + fh + u * 2.5, out);
        cells.push([x, y]);
      });
      // vòng bút sáp đỏ khoanh cảnh được chọn
      var pick = cells[Math.floor(hash(s.slots[0].index * 3.1 + 0.4) * cells.length)];
      var draw = clamp01((lt - 1.5) / 1.0);
      if (pick && draw > 0) {
        ctx.globalAlpha = out * 0.85;
        ctx.strokeStyle = '#d8262b';
        ctx.lineCap = 'round';
        ctx.lineWidth = u * 0.32;
        var rx = fw * 0.6;
        var ry = fh * 0.66;
        var a0 = -2.2;
        ctx.beginPath();
        ctx.ellipse(pick[0] + fw / 2, pick[1] + fh / 2, rx, ry, -0.06, a0, a0 + TAU * 1.08 * easeInOut(draw));
        ctx.stroke();
      }
      ctx.restore();
    },

    'da-khung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var u = R.u;
      var P = R.portrait;
      var pic = picture(R);
      var n = s.slots.length;
      var gap = u * 0.5;
      // từng khung lần lượt mở rộng: giữ lâu, chuyển nhanh
      var step = Math.max(0.8, (dur - 1.8) / n);
      var q = Math.max(0, (lt - 0.9) / step);
      var k = Math.min(n - 1, Math.floor(q));
      var focus = Math.min(n - 1, k + easeInOut((q - k - 0.6) / 0.4));
      var weights = s.slots.map(function (slot, i) { return 1 + 2.4 * Math.max(0, 1 - Math.abs(i - focus)); });
      var total = weights.reduce(function (a, b) { return a + b; }, 0);
      var room = (P ? pic.h : W) - gap * (n - 1);
      var pos = 0;
      s.slots.forEach(function (slot, i) {
        var size = (room * weights[i]) / total;
        var e = easeOut((lt - i * 0.12) / 0.8);
        var r = P
          ? { x: (1 - e) * (i % 2 ? W : -W), y: pic.y + pos, w: W, h: size }
          : { x: pos, y: pic.y + (1 - e) * (i % 2 ? pic.h : -pic.h), w: size, h: pic.h };
        pos += size + gap;
        shot(ctx, R, {
          x: r.x, y: r.y, w: r.w, h: r.h, slot: slot, edge: false, alpha: clamp01(e * 2) * leave(lt, dur, 0.9, (n - 1 - i) * 0.06),
          kb: { zoom: 1.06, px: (i % 2 ? 1 : -1) * lerp(-0.6, 0.6, clamp01(lt / dur)), py: 0 }
        });
        var dim = 1 - (weights[i] - 1) / 2.4;
        if (dim > 0.02) {
          ctx.globalAlpha = 0.38 * dim * leave(lt, dur, 0.9);
          ctx.fillStyle = '#000';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.globalAlpha = 1;
        }
      });
    }
  };

  K.define('dien-anh', {
    ink: '#f3ede4',
    inkSoft: '#cfc3b2',
    accent: '#e0b67c',
    accentDeep: '#e6c08a',
    line: '224, 190, 140',
    metal: [[0, '#d9cbb6'], [0.45, '#fff8ee'], [0.6, '#f4e6d2'], [1, '#c9b59a']],
    shine: '255, 236, 210',
    textGlow: 'rgba(0, 0, 0, .85)',
    textHalo: 'rgba(0, 0, 0, .7)',
    paper: '#101214',
    paperStroke: 'rgba(0, 0, 0, .8)',
    blank: '#1a1d21',
    blankLine: '224, 190, 140',
    blankText: '226, 200, 160',
    blankLabel: '200, 188, 170',
    shadow: 'rgba(0, 0, 0, .85)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.6,
    mark: 'diamond',
    portrait: 'rect',
    vignette: '6, 7, 9',
    wash: '8, 9, 11',
    layouts: LAYOUTS,

    // lỗ răng cưa phim chạy dọc mép trên / dưới khung chân dung
    portraitDecor: function (ctx, R, cx, cy, w, h) {
      var u = R.u;
      var n = Math.max(6, Math.round(w / (u * 2.2)));
      ctx.fillStyle = 'rgba(236, 226, 206, .75)';
      for (var k = 0; k < n; k++) {
        var x = cx - w / 2 + ((k + 0.5) * w) / n - u * 0.35;
        ctx.fillRect(x, cy - h / 2 - u * 1.55, u * 0.7, u * 0.5);
        ctx.fillRect(x, cy + h / 2 + u * 1.05, u * 0.7, u * 0.5);
      }
    },

    setup: function (R) {
      R.streak = buildStreak();
      R.core = K.radialSprite(128, [[0, 'rgba(236, 248, 255, 1)'], [0.25, 'rgba(150, 205, 255, .6)'], [1, 'rgba(80, 150, 255, 0)']]);
      R.ghost = K.radialSprite(96, [[0, 'rgba(110, 220, 210, 0)'], [0.66, 'rgba(110, 220, 210, .16)'], [0.9, 'rgba(140, 232, 222, .34)'], [1, 'rgba(140, 232, 222, 0)']]);
      R.ghostWarm = K.radialSprite(96, [[0, 'rgba(255, 170, 90, .14)'], [0.8, 'rgba(255, 170, 90, .22)'], [1, 'rgba(255, 170, 90, 0)']]);
      R.leak = K.radialSprite(256, [[0, 'rgba(255, 158, 70, .9)'], [0.35, 'rgba(255, 98, 40, .5)'], [0.7, 'rgba(200, 40, 20, .18)'], [1, 'rgba(160, 20, 10, 0)']]);
      R.mote = K.radialSprite(32, [[0, 'rgba(255, 242, 218, 1)'], [0.35, 'rgba(255, 226, 190, .55)'], [1, 'rgba(255, 220, 180, 0)']]);
      R.grainTiles = [buildGrain(1), buildGrain(2), buildGrain(3)];
    },

    layout: function (R) {
      R.base = buildBase(R);
      R.vignetteImg = buildVignette(R);
      // dải đen letterbox: màn ngang cắt về tỉ lệ 2.2:1, màn dọc chừa dải mỏng
      R.bar = R.portrait ? R.H * 0.05 : Math.max(0, (R.H - R.W / 2.2) / 2);
      R.grain = null;
      R.gradeCtx = null;
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var big = Math.max(W, H);
      var i;
      R.subtitle = null;
      // tông teal & orange phủ lên ảnh (soft-light): bóng tối ngả xanh lam, vùng sáng ngả cam
      if (R.gradeCtx !== ctx) {
        var gr = ctx.createLinearGradient(0, H, W, 0);
        gr.addColorStop(0, 'rgb(20, 110, 120)');
        gr.addColorStop(0.5, 'rgb(128, 128, 128)');
        gr.addColorStop(1, 'rgb(235, 140, 60)');
        R.grade = gr;
        R.gradeCtx = ctx;
      }
      // letterbox khép kín đầu cảnh mở đầu rồi mở ra; mỗi nhát cắt sang cảnh mới khép một nhịp + chớp sáng
      R.barOpen = 1;
      R.cut = 0;
      R.flash = 0;
      R.openCut = -1;
      var tl = R.tl;
      if (tl && tl.scenes.length) {
        var k = tl.scenes.length - 1;
        while (k > 0 && t < tl.scenes[k].start) k--;
        var lt = t - tl.scenes[k].start;
        if (tl.scenes[k].id === 'opening') {
          R.barOpen = smooth((lt - 0.2) / 1.6);
          var oc = lt - OPEN_CUT;
          if (oc >= 0 && oc < OPEN_SWEEP) R.openCut = oc / OPEN_SWEEP;
          if (oc >= 0 && oc < 0.7) {
            R.cut = Math.pow(Math.sin((Math.PI * oc) / 0.7), 2);
            R.flash = Math.exp(-Math.pow((oc - 0.14) / 0.07, 2));
          }
        } else if (k > 0 && lt < 0.7) {
          R.cut = Math.pow(Math.sin((Math.PI * lt) / 0.7), 2);
          R.flash = Math.exp(-Math.pow((lt - 0.08) / 0.06, 2));
        }
      }

      ctx.drawImage(R.base, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      [[-0.06, 0.3, 0.42, 0.07, 0.4, 0.26], [1.05, 0.12, 0.34, 0.05, 2.1, 0.2], [0.9, 1.05, 0.38, 0.06, 4.2, 0.22]].forEach(function (lk) {
        var lr = big * lk[2];
        ctx.globalAlpha = lk[5] * (0.55 + 0.45 * Math.sin(wall * lk[3] * 2.3 + lk[4]));
        ctx.drawImage(R.leak, W * (lk[0] + 0.03 * Math.sin(wall * lk[3] + lk[4])) - lr, H * (lk[1] + 0.05 * Math.cos(wall * lk[3] * 0.8 + lk[4])) - lr, lr * 2, lr * 2);
      });
      [[R.portrait ? 0.18 : 0.26, 0.018, 0.1, 0.5, R.portrait ? 1.6 : 1.1], [R.portrait ? 0.84 : 0.79, -0.012, 0.62, 0.38, R.portrait ? 1.2 : 0.8]].forEach(function (f) {
        var fx = (wrap(f[2] + wall * f[1], 1.4) - 0.2) * W;
        var edge = smooth(Math.min(fx / (W * 0.15) + 1.3, (W - fx) / (W * 0.15) + 1.3));
        flare(ctx, R, fx, H * f[0] + Math.sin(wall * 0.3 + f[2] * 9) * u, f[3] * edge * (0.7 + 0.3 * Math.sin(wall * 0.9 + f[2] * 7)), f[4]);
      });
      if (R.openCut >= 0) {
        // nhát cắt mở màn: vệt lộ sáng quét từ phải sang trái, loé anamorphic chạy ngược lại (như effect.js lần thả đầu)
        var sweep = Math.sin(Math.PI * R.openCut);
        var sr = big * 0.55;
        ctx.globalAlpha = 0.75 * sweep;
        ctx.drawImage(R.leak, W / 2 - lerp(-0.85, 0.85, easeOut(R.openCut)) * W - sr, H * 0.5 - sr, sr * 2, sr * 2);
        flare(ctx, R, W / 2 + lerp(-0.6, 0.6, easeOut(R.openCut)) * W, H * 0.45, 1.1 * sweep, 1.4);
      }
      for (i = 0; i < 30; i++) {
        var ms = u * (0.15 + hash(i * 8.1) * 0.3);
        ctx.globalAlpha = 0.25 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(wall * (0.6 + hash(i) * 1.4) + i * 2.1), 3);
        ctx.drawImage(R.mote, hash(i * 3.7) * W + Math.sin(wall * 0.2 + i) * u * 4 - ms, wrap(hash(i * 5.3) * H - wall * u * (0.3 + hash(i * 1.9) * 0.6), H) - ms, ms * 2, ms * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // Hạt phim: vẽ Ở CUỐI LỚP NỀN (trước khi kit vẽ ảnh và chữ) nên chỉ làm nhám phần nền, còn ảnh cưới
      // vẫn nét nguyên. Vẫn đổi ô nhiễu theo nhịp 24 hình/giây như cũ.
      var frameNo = Math.floor(wall * FILM_FPS);
      if (!R.grain || R.grainCtx !== ctx) {
        R.grain = R.grainTiles.map(function (tile) { return ctx.createPattern(tile, 'repeat'); });
        R.grainCtx = ctx;
      }
      ctx.save();
      ctx.translate(-Math.floor(hash(frameNo * 1.31 + 0.2) * 256), -Math.floor(hash(frameNo * 2.77 + 0.5) * 256));
      ctx.fillStyle = R.grain[wrap(frameNo, 3)];
      ctx.fillRect(0, 0, R.W + 256, R.H + 256);
      ctx.restore();
    },

    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var frameNo = Math.floor(wall * FILM_FPS);
      // vết xước, chớp sáng — đổi theo nhịp 24 hình/giây. Hạt phim KHÔNG vẽ ở đây: xem grain() trong background,
      // nếu phủ lên trên thì ảnh cưới mất nét (user yêu cầu 2026-09-20 để ảnh nằm trên lớp nhiễu).
      if (hash(frameNo * 0.91 + 3) < 0.3) {
        ctx.globalAlpha = 0.05 + 0.07 * hash(frameNo * 1.7);
        ctx.fillStyle = 'rgb(232, 222, 204)';
        ctx.fillRect(hash(frameNo * 2.3 + 1) * W, 0, Math.max(1, u * 0.08), H);
      }
      ctx.globalAlpha = 0.05 * hash(frameNo * 3.9 + 7);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      if (R.flash > 0.01) {
        ctx.globalAlpha = 0.18 * R.flash;
        ctx.fillStyle = 'rgb(255, 222, 184)';
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(R.vignetteImg, 0, 0);
      var bar = lerp(H / 2, R.bar, R.barOpen == null ? 1 : R.barOpen) + (R.cut || 0) * H * 0.03;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, Math.ceil(bar));
      ctx.fillRect(0, Math.floor(H - bar), W, Math.ceil(bar));
      if (R.subtitle) {
        var sub = R.text({ text: R.subtitle.text, font: R.fonts.body, size: u * (R.portrait ? 1.9 : 1.7), weight: 400, spacing: 0.08, color: '#f6efe4', maxWidth: W * 0.8 });
        K.put(ctx, sub, W / 2, H - R.bar / 2, R.subtitle.alpha);
      }
    }
  });
})(window);
