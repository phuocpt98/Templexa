/*
 * Mẫu slide ảnh "Chibi đáng yêu" (chibi) — bầu trời màu kẹo ngọt, mây bông có mặt cười, kim tuyến rơi,
 * cô dâu chú rể chibi (vẽ bằng code) nhún nhảy, chớp mắt, vẫy tay ở cảnh mở đầu, cảnh cô dâu chú rể và lời cảm ơn.
 * Chữ tên viết tay có viền trắng kiểu sticker (T.textOutline). Chân dung: thẻ bo tròn kiểu sticker.
 * Bố cục ảnh riêng (khớp 'layouts' của chibi trong lib/album.php):
 *   nhan-dan (1)     sticker ảnh nảy bật lên, dán băng dính hai góc, sao lấp lánh
 *   chibi-man (1)    ảnh tràn khung bo tròn, cô dâu chú rể chibi ló lên từ góc dưới vẫy tay
 *   day-phoi (2)     hai ảnh polaroid kẹp trên dây phơi, đung đưa
 *   truyen-tranh (3) trang truyện tranh 3 ô viền đậm, nền chấm tram, ô ảnh bay vào
 *   bong-bong (4)    4 ảnh tròn trong bong bóng bay lên, nhấp nhô rồi vỡ
 *   so-tay (5)       trang sổ tay kẻ dòng, 5 ảnh dán băng dính lần lượt đặt lên, hình vẽ nguệch ngoạc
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

  var CANDY = ['#ff8fb8', '#8fdcc8', '#ffd36e', '#b9a4ff', '#8cc8ff', '#ffb38a'];
  var CH = {
    outline: '#5b4150',
    skin: '#ffe3d1',
    blush: 'rgba(255, 120, 150, .5)',
    groomHair: '#4a3024',
    brideHair: '#7b4a32',
    suit: '#3d4466',
    legs: '#2f3450',
    shirt: '#ffffff',
    tie: '#ff6f9c',
    dress: '#ffffff',
    dressShade: '#f3def0'
  };

  function easeOutBack(k) {
    k = clamp01(k) - 1;
    return 1 + 2.70158 * k * k * k + 1.70158 * k * k;
  }

  function sceneAt(R, t) {
    var tl = R.tl;
    if (!tl || !tl.scenes.length) return null;
    var i = tl.scenes.length - 1;
    while (i > 0 && t < tl.scenes[i].start) i--;
    return tl.scenes[i];
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#c9f1ea');
    sky.addColorStop(0.5, '#fde3ef');
    sky.addColorStop(1, '#fff1d8');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    // cầu vồng mờ
    var cx = W * 0.5;
    var cy = H * 1.05;
    var rr = Math.max(W, H) * 0.78;
    ['255, 143, 184', '255, 190, 120', '255, 225, 120', '140, 220, 190', '140, 195, 255', '185, 164, 255'].forEach(function (col, i) {
      g.strokeStyle = 'rgba(' + col + ', .16)';
      g.lineWidth = u * 1.6;
      g.beginPath();
      g.arc(cx, cy, rr - i * u * 1.6, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
    });
    // chấm bi
    var step = u * 7;
    g.fillStyle = 'rgba(255, 255, 255, .45)';
    for (var y = step / 2, row = 0; y < H; y += step, row++) {
      for (var x = (row % 2 ? step / 2 : 0); x < W + step; x += step) {
        g.beginPath();
        g.arc(x, y, u * 0.45, 0, TAU);
        g.fill();
      }
    }
    return c;
  }

  function buildCloud(w, face) {
    var h = Math.round(w * 0.56);
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var blobs = [[0.28, 0.62, 0.2], [0.46, 0.44, 0.26], [0.66, 0.5, 0.22], [0.8, 0.66, 0.15], [0.16, 0.72, 0.13], [0.52, 0.72, 0.2]];
    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.75, '#ffffff');
    grad.addColorStop(1, '#fbe1ee');
    g.fillStyle = grad;
    g.beginPath();
    blobs.forEach(function (b) {
      g.moveTo(b[0] * w + b[2] * w, b[1] * h);
      g.arc(b[0] * w, b[1] * h, b[2] * w, 0, TAU);
    });
    g.fill();
    if (face) {
      var fx = w * 0.5;
      var fy = h * 0.62;
      g.fillStyle = '#5b4150';
      g.beginPath();
      g.ellipse(fx - w * 0.06, fy, w * 0.014, w * 0.02, 0, 0, TAU);
      g.ellipse(fx + w * 0.06, fy, w * 0.014, w * 0.02, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255, 130, 160, .55)';
      g.beginPath();
      g.ellipse(fx - w * 0.11, fy + w * 0.03, w * 0.025, w * 0.014, 0, 0, TAU);
      g.ellipse(fx + w * 0.11, fy + w * 0.03, w * 0.025, w * 0.014, 0, 0, TAU);
      g.fill();
      g.strokeStyle = '#5b4150';
      g.lineWidth = w * 0.008;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(fx, fy + w * 0.02, w * 0.025, 0.2 * Math.PI, 0.8 * Math.PI);
      g.stroke();
    }
    return c;
  }

  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.5;
    g.strokeStyle = 'rgba(255, 255, 255, .95)';
    g.lineWidth = Math.max(2, u * 0.35);
    if (g.setLineDash) g.setLineDash([u * 1.2, u * 0.8]);
    K.roundRectPath(g, m, m, W - m * 2, H - m * 2, u * 3);
    g.stroke();
    if (g.setLineDash) g.setLineDash([]);
    [[m + u * 1.6, m + u * 1.6], [W - m - u * 1.6, m + u * 1.6], [m + u * 1.6, H - m - u * 1.6], [W - m - u * 1.6, H - m - u * 1.6]].forEach(function (p, i) {
      g.fillStyle = CANDY[i % 2 ? 0 : 1];
      K.heartPath(g, p[0], p[1], u * 2.2, u * 2);
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(1, u * 0.25);
      g.stroke();
    });
    return c;
  }

  /** Trang truyện tranh: nền chấm tram vàng nhạt */
  function buildHalftone(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = '#fff6c9';
    g.fillRect(0, 0, W, H);
    var step = u * 1.4;
    g.fillStyle = 'rgba(255, 170, 120, .35)';
    for (var y = 0; y < H + step; y += step) {
      for (var x = 0; x < W + step; x += step) {
        var d = Math.hypot(x - W * 0.3, y - H * 0.4) / Math.hypot(W, H);
        var r = u * 0.42 * clamp01(1 - d * 1.6);
        if (r < 0.3) continue;
        g.beginPath();
        g.arc(x + ((y / step) % 2) * step * 0.5, y, r, 0, TAU);
        g.fill();
      }
    }
    return c;
  }

  // ── Chibi ────────────────────────────────────────────────────────────────
  function capsule(ctx, x, y, w, h) {
    K.roundRectPath(ctx, x, y, w, h, Math.min(w, h) / 2);
  }

  function arm(ctx, s, side, angle, sleeve) {
    ctx.save();
    ctx.translate(side * s * 0.42, -s * 1.26);
    ctx.rotate(angle);
    ctx.fillStyle = sleeve;
    capsule(ctx, -s * 0.12, -s * 0.05, s * 0.24, s * 0.66);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CH.skin;
    ctx.beginPath();
    ctx.arc(0, s * 0.66, s * 0.14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function flower(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * TAU;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd36e';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.35, 0, TAU);
    ctx.fill();
  }

  /**
   * Nhân vật chibi đứng tại chân (x, y), s = bán kính đầu (cao ~3,3s).
   * o: { who: 'groom' | 'bride', wall, seed, wave (0..1 giơ tay vẫy), hop (0..1 nhảy), happy }
   */
  function chibi(ctx, x, y, s, o) {
    var w = o.wall;
    var bride = o.who === 'bride';
    var hop = (o.hop || 0) * s * 0.9;
    var bob = Math.abs(Math.sin(w * 3.2 + o.seed)) * s * 0.1 + hop;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(140, 80, 120, ' + (0.18 * (1 - (o.hop || 0) * 0.5)) + ')';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.95, s * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.translate(0, -bob);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.2, s * 0.07);
    ctx.strokeStyle = CH.outline;
    var waveAngle = -(2.5 + Math.sin(w * 9 + o.seed) * 0.35);
    if (bride) {
      // voan phía sau
      ctx.fillStyle = 'rgba(255, 255, 255, .72)';
      ctx.beginPath();
      ctx.moveTo(s * 0.35, -s * 3.15);
      ctx.quadraticCurveTo(s * 1.75, -s * 1.9, s * 1.25, -s * 0.15);
      ctx.lineTo(s * 0.1, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.55, -s * 1.8, s * 0.05, -s * 2.9);
      ctx.closePath();
      ctx.fill();
      var dg = ctx.createLinearGradient(-s, 0, s, 0);
      dg.addColorStop(0, CH.dressShade);
      dg.addColorStop(0.5, CH.dress);
      dg.addColorStop(1, CH.dressShade);
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 1.4);
      ctx.lineTo(s * 0.34, -s * 1.4);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.7, s * 1.02, -s * 0.08);
      ctx.quadraticCurveTo(0, s * 0.14, -s * 1.02, -s * 0.08);
      ctx.quadraticCurveTo(-s * 0.5, -s * 0.7, -s * 0.34, -s * 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CH.tie;
      ctx.fillRect(-s * 0.38, -s * 1.15, s * 0.76, s * 0.13);
      arm(ctx, s, -1, o.wave ? waveAngle * -1 : 0.55, CH.skin);
      arm(ctx, s, 1, o.wave ? waveAngle * o.wave : -0.55, CH.skin);
      if (!o.wave) {
        // bó hoa trước ngực
        flower(ctx, -s * 0.16, -s * 0.72, s * 0.2, '#ff8fb8');
        flower(ctx, s * 0.16, -s * 0.74, s * 0.18, '#ffb38a');
        flower(ctx, 0, -s * 0.9, s * 0.2, '#ff6f9c');
      }
    } else {
      ctx.fillStyle = CH.legs;
      capsule(ctx, -s * 0.38, -s * 0.55, s * 0.32, s * 0.58);
      ctx.fill();
      ctx.stroke();
      capsule(ctx, s * 0.06, -s * 0.55, s * 0.32, s * 0.58);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CH.suit;
      ctx.beginPath();
      ctx.moveTo(-s * 0.46, -s * 1.42);
      ctx.lineTo(s * 0.46, -s * 1.42);
      ctx.lineTo(s * 0.6, -s * 0.42);
      ctx.lineTo(-s * 0.6, -s * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CH.shirt;
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 1.42);
      ctx.lineTo(s * 0.2, -s * 1.42);
      ctx.lineTo(0, -s * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = CH.tie;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.33);
      ctx.lineTo(-s * 0.2, -s * 1.44);
      ctx.lineTo(-s * 0.2, -s * 1.22);
      ctx.closePath();
      ctx.moveTo(0, -s * 1.33);
      ctx.lineTo(s * 0.2, -s * 1.44);
      ctx.lineTo(s * 0.2, -s * 1.22);
      ctx.closePath();
      ctx.fill();
      arm(ctx, s, -1, 0.35, CH.suit);
      arm(ctx, s, 1, o.wave ? waveAngle * o.wave - (1 - o.wave) * 0.35 : -0.35, CH.suit);
    }
    // đầu
    ctx.save();
    ctx.translate(0, -s * 2.25);
    ctx.rotate(Math.sin(w * 1.7 + o.seed) * 0.07);
    if (bride) {
      ctx.fillStyle = CH.brideHair;
      ctx.beginPath();
      ctx.ellipse(-s * 0.84, s * 0.4, s * 0.3, s * 0.72, 0.12, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(s * 0.84, s * 0.4, s * 0.3, s * 0.72, -0.12, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.15, -s * 1.02, s * 0.38, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = CH.skin;
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bride ? CH.brideHair : CH.groomHair;
    ctx.beginPath();
    ctx.moveTo(-s * 1.05, s * 0.08);
    ctx.arc(0, 0, s * 1.05, Math.PI * 1.03, Math.PI * 1.97);
    if (bride) {
      ctx.lineTo(s * 1.03, s * 0.12);
      ctx.quadraticCurveTo(s * 0.65, -s * 0.18, -s * 0.05, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.62, -s * 0.2, -s * 1.05, s * 0.08);
    } else {
      [[0.99, 0.04], [0.64, -0.3], [0.42, -0.07], [0.13, -0.37], [-0.15, -0.1], [-0.45, -0.39], [-0.72, -0.07]].forEach(function (p) {
        ctx.lineTo(p[0] * s, p[1] * s);
      });
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (bride) flower(ctx, -s * 0.6, -s * 0.66, s * 0.22, '#ff8fb8');
    // mặt
    var blink = ((w + o.seed * 1.37) % 3.4) > 3.24;
    ctx.fillStyle = '#3a2a3a';
    [-1, 1].forEach(function (side) {
      var ex = side * s * 0.37;
      var ey = s * 0.14;
      if (blink || o.happy) {
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.2, s * 0.07);
        if (o.happy) ctx.arc(ex, ey + s * 0.05, s * 0.12, Math.PI * 1.1, Math.PI * 1.9);
        else {
          ctx.moveTo(ex - s * 0.12, ey);
          ctx.lineTo(ex + s * 0.12, ey);
        }
        ctx.stroke();
        return;
      }
      ctx.beginPath();
      ctx.ellipse(ex, ey, s * 0.13, s * 0.17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - s * 0.04, ey - s * 0.06, s * 0.05, 0, TAU);
      ctx.arc(ex + s * 0.05, ey + s * 0.06, s * 0.025, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3a2a3a';
    });
    ctx.fillStyle = CH.blush;
    ctx.beginPath();
    ctx.ellipse(-s * 0.64, s * 0.4, s * 0.17, s * 0.1, 0, 0, TAU);
    ctx.ellipse(s * 0.64, s * 0.4, s * 0.17, s * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath();
    if (o.happy) {
      ctx.fillStyle = '#ff7f9f';
      ctx.moveTo(-s * 0.14, s * 0.38);
      ctx.quadraticCurveTo(0, s * 0.62, s * 0.14, s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.arc(0, s * 0.36, s * 0.12, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  /** Cặp chibi: chú rể trái, cô dâu phải (đổi chỗ khi tên cô dâu đứng trước) */
  function couple(ctx, R, x, y, s, gap, o) {
    var d = R.data || {};
    var people = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
    people.forEach(function (who, i) {
      chibi(ctx, x + (i ? gap : -gap), y, s, { who: who, wall: o.wall, seed: i * 2.3, wave: o.wave ? (i ? o.wave : o.wave * 0.9) : 0, hop: o.hop ? o.hop * (i ? 1 : 0.8) : 0, happy: o.happy });
    });
  }

  function heart(ctx, x, y, size, color, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    K.heartPath(ctx, x, y, size, size * 0.92);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, size * 0.08);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, .7)';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.2, y - size * 0.18, size * 0.1, size * 0.06, -0.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Tim bay lên từ điểm (x, y) theo vòng lặp */
  function risingHearts(ctx, R, x, y, spread, lt, count, alpha) {
    var u = R.u;
    for (var i = 0; i < count; i++) {
      var k = ((lt * 0.45 + i / count) % 1);
      var hx = x + Math.sin(k * TAU + i * 1.7) * spread * 0.35 + (hash(i * 3.1) - 0.5) * spread;
      var hy = y - k * R.H * (R.portrait ? 0.1 : 0.22); // dọc: bay thấp, không lướt qua dòng tên phía trên
      heart(ctx, hx, hy, u * (1.4 + hash(i * 5.3) * 1.2) * (0.6 + k * 0.5), CANDY[i % 3 === 0 ? 0 : i % 3 === 1 ? 5 : 3], alpha * Math.min(1, k * 6) * (1 - k));
    }
  }

  function tape(ctx, x, y, w, h, rot, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.88;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#ffffff';
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * h * 0.9 - h * 0.25, -h / 2);
      ctx.lineTo(i * h * 0.9 + h * 0.25, -h / 2);
      ctx.lineTo(i * h * 0.9 - h * 0.05, h / 2);
      ctx.lineTo(i * h * 0.9 - h * 0.55, h / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function sparkle(ctx, x, y, r, color, alpha) {
    if (alpha <= 0.004) return;
    ctx.globalAlpha = alpha;
    K.markShape(ctx, 'star', x, y, r, color);
    ctx.globalAlpha = 1;
  }

  function photo(ctx, R, slot, x, y, w, h, kb) {
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  var LAYOUTS = {
    'nhan-dan': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.8 : 1.4), W * (P ? 0.78 : 0.5), H * (P ? 0.52 : 0.66));
      var k = (lt - 0.1) / 0.75;
      var pop = easeOutBack(k);
      var out = leave(lt, dur, 0.8);
      var rot = (hash(slot.index + 3) - 0.5) * 0.08;
      var cy = H * 0.5;
      K.drawPrint(ctx, R, {
        cx: W / 2, cy: cy, w: box.w, h: box.h, rot: rot + (1 - clamp01(k)) * 0.25, scale: lerp(0.3, 1, pop) * lerp(1, 1.08, 1 - out),
        alpha: Math.min(1, clamp01(k) * 3) * out, slot: slot, kb: K.kenBurns(slot.index, lt, dur, 0.08)
      });
      var et = enter(lt, 0.7, 0.5) * out;
      ctx.save();
      ctx.translate(W / 2, cy);
      ctx.rotate(rot);
      tape(ctx, -box.w / 2 + u * 1.5, -box.h / 2 - u * 0.5, u * 9, u * 2.6, -0.62, '#ffd36e', et);
      tape(ctx, box.w / 2 - u * 1.5, -box.h / 2 - u * 0.5, u * 9, u * 2.6, 0.62, '#8fdcc8', et);
      ctx.restore();
      for (var i = 0; i < 5; i++) {
        var a = hash(i * 7.3 + slot.index) * TAU;
        var tw = Math.max(0, Math.sin(lt * 4 + i * 1.9));
        sparkle(ctx, W / 2 + Math.cos(a) * (box.w / 2 + u * 5), cy + Math.sin(a) * (box.h / 2 + u * 4), u * (0.8 + tw * 0.9), i % 2 ? '#ffffff' : '#ffd36e', et * (0.4 + tw * 0.6));
      }
    },

    'chibi-man': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var m = u * 3.2;
      var k = (lt - 0.05) / 0.8;
      var pop = easeOutBack(k);
      var out = leave(lt, dur, 1.0);
      if (k <= 0) return;
      var sc = lerp(0.75, 1, pop);
      var fw = W - m * 2;
      var fh = H - m * 2;
      ctx.save();
      ctx.globalAlpha = Math.min(1, clamp01(k) * 3) * out;
      ctx.translate(W / 2, H / 2);
      ctx.scale(sc, sc);
      ctx.drawImage(R.shadow, -fw * 0.8, -fh * 0.8 + u, fw * 1.6, fh * 1.6);
      K.roundRectPath(ctx, -fw / 2 - u * 0.9, -fh / 2 - u * 0.9, fw + u * 1.8, fh + u * 1.8, u * 4);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      K.roundRectPath(ctx, -fw / 2, -fh / 2, fw, fh, u * 3.2);
      ctx.save();
      ctx.clip();
      photo(ctx, R, slot, -fw / 2, -fh / 2, fw, fh, K.kenBurns(slot.index + 5, lt, dur, 0.1));
      ctx.restore();
      ctx.restore();
      // cô dâu chú rể ló lên từ góc dưới
      var rise = easeOutBack((lt - 0.9) / 0.9) * out;
      if (rise > 0) {
        var cs = u * (P ? 5.4 : 5);
        var cx = W - m - cs * (P ? 3.4 : 3.6);
        couple(ctx, R, cx, H + cs * 1.5 - rise * cs * 1.6, cs, cs * 1.25, { wall: lt, wave: 1 });
        risingHearts(ctx, R, cx, H - cs * 2.4, cs * 3, lt, 5, rise);
      }
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.2, 1.2);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.2 : 4.8), gradient: true, maxWidth: W * 0.7 });
        K.put(ctx, cap, W / 2, H * (P ? 0.12 : 0.15), en * out, (1 - en) * -u * 1.4);
      }
    },

    'day-phoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 0.9);
      // ngang: 1 dây phơi 2 ảnh; dọc: mỗi ảnh 1 dây, so le trái / phải (không bỏ trống nửa dưới màn hình)
      var ropes = P && n > 1 ? s.slots.map(function (slot, i) { return H * (0.1 + i * 0.45); }) : [H * (P ? 0.2 : 0.17)];
      var sag = H * (P ? 0.03 : 0.08);
      var ex = enter(lt, 0, 0.9) * out;
      ctx.globalAlpha = ex;
      ctx.strokeStyle = '#8c6e8f';
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      ropes.forEach(function (y0) {
        ctx.beginPath();
        ctx.moveTo(W * 0.04, y0);
        ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W * 0.96, y0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      var along = function (x, y0) {
        var t = (x - W * 0.04) / (W * 0.92);
        return lerp(lerp(y0, y0 + sag * 2, t), lerp(y0 + sag * 2, y0, t), t);
      };
      s.slots.forEach(function (slot, i) {
        var px = n === 1 ? W / 2 : P ? W * (i ? 0.6 : 0.4) : W * (i ? 0.7 : 0.3);
        var py = along(px, ropes[Math.min(i, ropes.length - 1)]);
        var box = K.fit(K.aspectFor(slot.photo, P ? 1.1 : 0.85), W * (P ? 0.62 : 0.3), H * (P ? 0.32 : 0.54));
        var e = enter(lt, 0.2 + i * 0.35, 0.9);
        var drop = (1 - easeOutBack((lt - 0.2 - i * 0.35) / 0.9)) * -H * 0.35;
        var sw = Math.sin(lt * 2.4 + i * 1.3) * 0.08 * (0.35 + 0.65 * Math.exp(-lt * 0.5)) + (i ? -0.02 : 0.02);
        var b = Math.max(u * 0.45, Math.min(box.w, box.h) * 0.03);
        ctx.save();
        ctx.translate(px, py + Math.min(0, drop));
        ctx.rotate(sw);
        K.drawPrint(ctx, R, { cx: 0, cy: box.h / 2 + b * 2.4 + u * 0.4, w: box.w, h: box.h, alpha: Math.min(1, e * 1.5) * out, slot: slot, polaroid: true, kb: K.kenBurns(slot.index, lt, dur, 0.06) });
        // kẹp gỗ
        ctx.globalAlpha = Math.min(1, e * 1.5) * out;
        ctx.fillStyle = CANDY[(i + 1) % CANDY.length];
        ctx.strokeStyle = CH.outline;
        ctx.lineWidth = Math.max(1, u * 0.12);
        K.roundRectPath(ctx, -u * 0.8, -u * 1.4, u * 1.6, u * 3.6, u * 0.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    },

    'truyen-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 0.9);
      var m = u * (P ? 4.5 : 5);
      var gut = u * 1.6;
      var px = m;
      var py = m * (P ? 1.6 : 1.2);
      var pw = W - m * 2;
      var ph = H - py - m * (P ? 1.2 : 1);
      var ep = enter(lt, 0, 0.6) * out;
      // trang giấy chấm tram
      ctx.save();
      ctx.globalAlpha = ep;
      K.roundRectPath(ctx, px - u, py - u, pw + u * 2, ph + u * 2, u * 1.4);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      ctx.drawImage(R.halftone, 0, 0);
      ctx.restore();
      var panels = P
        ? [[px, py, pw, ph * 0.52], [px, py + ph * 0.52 + gut, pw / 2 - gut / 2, ph * 0.48 - gut], [px + pw / 2 + gut / 2, py + ph * 0.52 + gut, pw / 2 - gut / 2, ph * 0.48 - gut]]
        : [[px, py, pw * 0.56, ph], [px + pw * 0.56 + gut, py, pw * 0.44 - gut, ph / 2 - gut / 2], [px + pw * 0.56 + gut, py + ph / 2 + gut / 2, pw * 0.44 - gut, ph / 2 - gut / 2]];
      var from = [[-1, 0], [1, -1], [1, 1]];
      s.slots.forEach(function (slot, i) {
        var p = panels[i];
        var k = (lt - 0.15 - i * 0.3) / 0.7;
        var e = easeOutBack(k);
        if (k <= 0) return;
        var alpha = Math.min(1, clamp01(k) * 3) * out;
        var cx = p[0] + p[2] / 2 + (1 - clamp01(e)) * from[i][0] * W * 0.25;
        var cy = p[1] + p[3] / 2 + (1 - clamp01(e)) * from[i][1] * H * 0.2;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        ctx.rotate((i - 1) * 0.012);
        ctx.scale(lerp(1.15, 1, clamp01(e)), lerp(1.15, 1, clamp01(e)));
        ctx.beginPath();
        ctx.rect(-p[2] / 2, -p[3] / 2, p[2], p[3]);
        ctx.save();
        ctx.clip();
        photo(ctx, R, slot, -p[2] / 2, -p[3] / 2, p[2], p[3], K.kenBurns(slot.index, lt, dur, 0.07));
        ctx.restore();
        ctx.lineWidth = u * 0.55;
        ctx.strokeStyle = '#3d2a4a';
        ctx.strokeRect(-p[2] / 2, -p[3] / 2, p[2], p[3]);
        ctx.restore();
      });
      // ngôi sao "bùm" dán đè lên góc ô đầu, bật ra sau khi ô đầu bay vào
      var eb = easeOutBack((lt - 0.8) / 0.6) * out;
      if (eb > 0) {
        var bx = panels[0][0] + panels[0][2] - u * 3;
        var by = panels[0][1] + u * 3;
        ctx.save();
        ctx.globalAlpha = Math.min(1, eb);
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(lt * 2) * 0.12);
        ctx.scale(eb, eb);
        ctx.beginPath();
        for (var i = 0; i < 20; i++) {
          var rr = i % 2 ? u * 2.6 : u * 4.6;
          var a = (i / 20) * TAU;
          if (i) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.moveTo(rr, 0);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffd36e';
        ctx.fill();
        ctx.strokeStyle = '#3d2a4a';
        ctx.lineWidth = u * 0.35;
        ctx.lineJoin = 'round';
        ctx.stroke();
        K.heartPath(ctx, 0, u * 0.1, u * 2.6, u * 2.4);
        ctx.fillStyle = '#ff6f9c';
        ctx.fill();
        ctx.restore();
      }
    },

    'bong-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var spots = P ? [[0.3, 0.26, 0.22], [0.68, 0.43, 0.24], [0.32, 0.62, 0.22], [0.68, 0.8, 0.2]] : [[0.22, 0.42, 0.21], [0.47, 0.6, 0.25], [0.74, 0.4, 0.22], [0.86, 0.77, 0.15]];
      var base = P ? W : H;
      s.slots.forEach(function (slot, i) {
        var sp = spots[i % spots.length];
        var delay = 0.1 + i * 0.25;
        var rise = easeOut((lt - delay) / 1.4);
        if (rise <= 0) return;
        var r = base * sp[2];
        // vỡ ở cuối cảnh: phồng to và mờ nhanh
        var popK = clamp01((lt - (dur - 0.7 + i * 0.08)) / 0.35);
        var alpha = Math.min(1, rise * 2) * (1 - popK);
        var cx = W * sp[0] + Math.sin(lt * 1.3 + i * 2) * u * 1.2;
        var cy = H * sp[1] + (1 - rise) * H * 0.5 + Math.sin(lt * 1.9 + i) * u * 1.4;
        var rr = r * (1 + popK * 0.25);
        if (alpha > 0.004) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, TAU);
          ctx.save();
          ctx.clip();
          photo(ctx, R, slot, cx - rr, cy - rr, rr * 2, rr * 2, K.kenBurns(slot.index, lt, dur, 0.07));
          var rim = ctx.createRadialGradient(cx, cy, rr * 0.55, cx, cy, rr);
          rim.addColorStop(0, 'rgba(255, 255, 255, 0)');
          rim.addColorStop(0.8, 'rgba(210, 240, 255, .18)');
          rim.addColorStop(1, 'rgba(255, 220, 240, .65)');
          ctx.fillStyle = rim;
          ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
          ctx.restore();
          ctx.strokeStyle = 'rgba(255, 255, 255, .95)';
          ctx.lineWidth = Math.max(2, u * 0.4);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, .75)';
          ctx.beginPath();
          ctx.ellipse(cx - rr * 0.42, cy - rr * 0.48, rr * 0.2, rr * 0.09, -0.7, 0, TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx - rr * 0.18, cy - rr * 0.64, rr * 0.04, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        if (popK > 0 && popK < 1) {
          for (var k = 0; k < 8; k++) {
            var a = (k / 8) * TAU;
            sparkle(ctx, cx + Math.cos(a) * rr * (1 + popK * 0.35), cy + Math.sin(a) * rr * (1 + popK * 0.35), u * 0.9, CANDY[k % CANDY.length], 1 - popK);
          }
        }
      });
    },

    'so-tay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 0.9);
      var pw = W * (P ? 0.88 : 0.84);
      var ph = H * (P ? 0.82 : 0.78);
      var px = (W - pw) / 2;
      var py = (H - ph) / 2 + u;
      var ep = enter(lt, 0, 0.7) * out;
      ctx.save();
      ctx.globalAlpha = ep;
      ctx.translate(0, (1 - ep) * u * 4);
      ctx.drawImage(R.shadow, px - pw * 0.3, py - ph * 0.3 + u, pw * 1.6, ph * 1.6);
      K.roundRectPath(ctx, px, py, pw, ph, u * 1.6);
      ctx.fillStyle = '#fffdf6';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(140, 200, 255, .45)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      for (var ly = py + u * 5; ly < py + ph; ly += u * 3.2) {
        ctx.beginPath();
        ctx.moveTo(px, ly);
        ctx.lineTo(px + pw, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 130, 160, .5)';
      ctx.beginPath();
      ctx.moveTo(px + u * 7, py);
      ctx.lineTo(px + u * 7, py + ph);
      ctx.stroke();
      ctx.restore();
      // gáy lò xo
      ctx.strokeStyle = '#8c6e8f';
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      for (var sy = py + u * 3; sy < py + ph - u * 2; sy += u * 3.6) {
        ctx.beginPath();
        ctx.ellipse(px + u * 1.2, sy, u * 1.6, u * 0.8, 0, Math.PI * 0.5, Math.PI * 1.5, true);
        ctx.stroke();
      }
      // hình vẽ nguệch ngoạc
      ctx.strokeStyle = 'rgba(255, 111, 156, .7)';
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      ctx.beginPath();
      K.heartPath(ctx, px + pw - u * 7, py + ph - u * 6, u * 5, u * 4.6);
      ctx.stroke();
      ctx.restore();
      var spots = P
        ? [[0.35, 0.2, -0.07], [0.65, 0.35, 0.06], [0.35, 0.5, 0.05], [0.65, 0.65, -0.06], [0.42, 0.8, 0.06]]
        : [[0.28, 0.36, -0.08], [0.55, 0.3, 0.06], [0.8, 0.4, -0.05], [0.4, 0.7, 0.07], [0.68, 0.72, -0.06]];
      s.slots.forEach(function (slot, i) {
        var sp = spots[i % spots.length];
        var delay = 0.35 + i * 0.32;
        var k = (lt - delay) / 0.7;
        if (k <= 0) return;
        var e = easeOutBack(k);
        var b = K.fit(K.aspectFor(slot.photo, P ? 1 : 0.9), W * (P ? 0.46 : 0.19), H * (P ? 0.14 : 0.3));
        var alpha = Math.min(1, clamp01(k) * 3) * leave(lt, dur, 0.8, (s.slots.length - 1 - i) * 0.07);
        var cx = W * sp[0];
        var cy = H * sp[1];
        K.drawPrint(ctx, R, { cx: cx, cy: cy, w: b.w, h: b.h, rot: sp[2] + (1 - clamp01(k)) * 0.3, scale: lerp(1.35, 1, e), alpha: alpha, slot: slot, polaroid: true, kb: K.kenBurns(slot.index, lt, dur, 0.05) });
        if (k >= 1) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sp[2]);
          tape(ctx, 0, -b.h / 2 - u * 1.3, u * 7, u * 2.2, (i % 2 ? 0.08 : -0.1), CANDY[i % CANDY.length], alpha);
          ctx.restore();
        }
      });
    }
  };

  K.define('chibi', {
    ink: '#4b3a5e',
    inkSoft: '#7c6890',
    accent: '#ff7eb3',
    accentDeep: '#cf3576',
    line: '255, 126, 179',
    metal: [[0, '#ef3f82'], [0.45, '#ff6d9c'], [0.62, '#f58a63'], [1, '#d62e72']],
    shine: '255, 255, 255',
    textOutline: { color: '#ffffff', width: 0.08 },
    textGlow: 'rgba(214, 80, 140, .35)',
    bodyScale: 0.9,
    paper: '#ffffff',
    paperStroke: 'rgba(230, 120, 170, .28)',
    printRadius: 1.4,
    blank: '#fff1f6',
    blankLine: '255, 126, 179',
    blankText: '229, 82, 143',
    blankLabel: '160, 110, 150',
    shadow: 'rgba(200, 90, 150, .45)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.45,
    mark: 'heart',
    portrait: 'squircle',
    vignette: '255, 240, 246',
    wash: '255, 246, 250',
    layouts: LAYOUTS,

    portraitDecor: function (ctx, R, cx, cy, w, h, alpha) {
      var u = R.u;
      tape(ctx, cx - w * 0.36, cy - h / 2 + u * 0.4, u * 7, u * 2.2, -0.5, '#ffd36e', alpha);
      tape(ctx, cx + w * 0.36, cy + h / 2 - u * 0.4, u * 7, u * 2.2, -0.5, '#8fdcc8', alpha);
    },

    setup: function (R) {
      R.clouds = [buildCloud(420, true), buildCloud(360, false), buildCloud(300, true)];
    },

    layout: function (R) {
      R.sky = buildSky(R);
      R.frameImg = buildFrame(R);
      R.halftone = buildHalftone(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      ctx.drawImage(R.sky, 0, 0);
      // mây trôi ngang, quay vòng
      for (var i = 0; i < 4; i++) {
        var cl = R.clouds[i % R.clouds.length];
        // mây nhỏ trôi sát mép trên — không lấp dòng tiêu đề / tên ở giữa màn hình
        var cw = u * (P ? 20 : 15) * (0.75 + hash(i * 2.7) * 0.5);
        var ch = cw * cl.height / cl.width;
        var span = W + cw * 2;
        var x = ((hash(i * 5.1) * span + wall * u * (0.8 + hash(i) * 0.9)) % span) - cw;
        var y = H * (P ? 0.01 + hash(i * 3.3) * 0.06 : 0.005 + hash(i * 3.3) * 0.07) + Math.sin(wall * 0.7 + i) * u * 0.6;
        ctx.globalAlpha = 0.95;
        ctx.drawImage(cl, x, y, cw, ch);
      }
      ctx.globalAlpha = 1;
      // kim tuyến rơi, lật xoay
      for (var k = 0; k < 40; k++) {
        var speed = 0.03 + hash(k * 1.9) * 0.04;
        var yy = ((hash(k * 3.7) + wall * speed) % 1.1) * H - H * 0.05;
        var xx = hash(k * 6.1) * W + Math.sin(wall * 1.2 + k) * u * 2;
        var sz = u * (0.45 + hash(k * 8.3) * 0.5);
        ctx.save();
        ctx.translate(xx, yy);
        ctx.rotate(wall * (0.8 + hash(k) * 2) + k);
        ctx.scale(Math.cos(wall * 3 + k), 1);
        ctx.fillStyle = CANDY[k % CANDY.length];
        ctx.globalAlpha = 0.85;
        var shape = k % 3;
        if (shape === 0) ctx.fillRect(-sz, -sz * 0.5, sz * 2, sz);
        else if (shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.7, 0, TAU);
          ctx.fill();
        } else {
          K.heartPath(ctx, 0, 0, sz * 1.8, sz * 1.6);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },

    decorate: {
      opening: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = leave(lt, dur, 1.1);
        var rise = easeOutBack((lt - 0.4) / 0.9) * out;
        if (rise <= 0) return;
        var cs = u * (P ? 5.2 : 4.6);
        var y = H * (P ? 0.95 : 0.94) + (1 - Math.min(1, rise)) * cs * 4;
        var hop = Math.max(0, Math.sin((lt - 1.3) * 5)) * clamp01((lt - 1.3) / 0.3) * clamp01((2.6 - lt) / 0.3);
        if (P) couple(ctx, R, W / 2, y, cs, cs * 1.35, { wall: lt, wave: 1, hop: hop, happy: lt > 1.2 && lt < 2.8 });
        else {
          var d = R.data || {};
          chibi(ctx, W * 0.17, y, cs, { who: d.brideFirst ? 'bride' : 'groom', wall: lt, seed: 0, wave: 1, hop: hop, happy: lt > 1.2 && lt < 2.8 });
          chibi(ctx, W * 0.83, y, cs, { who: d.brideFirst ? 'groom' : 'bride', wall: lt, seed: 2.3, wave: 1, hop: hop, happy: lt > 1.2 && lt < 2.8 });
        }
        risingHearts(ctx, R, W / 2, H * (P ? 0.8 : 0.9), W * 0.4, lt, 6, Math.min(1, rise) * 0.9);
      },
      couple: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = leave(lt, dur, 1.1);
        var rise = easeOutBack((lt - 1.4) / 0.9) * out;
        if (rise <= 0) return;
        var cs = u * (P ? 3.2 : 2.9);
        var y = H * (P ? 0.965 : 0.95) + (1 - Math.min(1, rise)) * cs * 4;
        // dọc: cột trái dưới tên (khung ảnh cô dâu chiếm góc phải dưới)
        var cx = P ? W * 0.27 : W / 2;
        couple(ctx, R, cx, y, cs, cs * 1.05, { wall: lt, happy: true });
        heart(ctx, cx, y - cs * 3.9 - Math.abs(Math.sin(lt * 3)) * cs * 0.3, cs * 1.3, '#ff6f9c', Math.min(1, rise));
      },
      thanks: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = leave(lt, dur, 1.3);
        var rise = easeOutBack((lt - 2.8) / 0.9) * out;
        if (rise <= 0) return;
        var cs = u * (P ? 4.6 : 4.2);
        var y = H * (P ? 0.95 : 0.94) + (1 - Math.min(1, rise)) * cs * 4;
        var d = R.data || {};
        var left = P ? W * 0.3 : W * 0.15;
        var right = P ? W * 0.7 : W * 0.85;
        chibi(ctx, left, y, cs, { who: d.brideFirst ? 'bride' : 'groom', wall: lt, seed: 0, wave: 1, happy: true });
        chibi(ctx, right, y, cs, { who: d.brideFirst ? 'groom' : 'bride', wall: lt, seed: 2.3, wave: 1, happy: true });
        risingHearts(ctx, R, left, y - cs * 3.3, cs * 2, lt, 4, Math.min(1, rise));
        risingHearts(ctx, R, right, y - cs * 3.3, cs * 2, lt + 0.5, 4, Math.min(1, rise));
      }
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.frameImg, 0, 0);
    }
  });
})(window);
