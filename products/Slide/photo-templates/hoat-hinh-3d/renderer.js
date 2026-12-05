/*
 * Mẫu slide ảnh "Nhân vật 3D" (hoat-hinh-3d) — sân khấu hoạt hình 3D tươi sáng.
 * Nền: phông trời pastel + sàn bóng có lưới phối cảnh, bóng bay tim / tròn bóng loáng bay lên, tim 3D xoay.
 * Cô dâu chú rể 3D kiểu tượng đất sét (khối cầu, con nhộng tô gradient) nhảy vào, nhún, vẫy tay ở cảnh mở đầu,
 * cảnh cô dâu chú rể và lời cảm ơn. Chữ tên nổi khối (T.textDepth).
 * Ảnh là các thẻ trong không gian 3D, chiếu phối cảnh thật: quay quanh trục dọc thì mỗi dải dọc của thẻ là một hình chữ
 * nhật → vẽ thẻ bằng các dải dọc, toạ độ ảnh nội suy theo không gian nên đúng phối cảnh; phản chiếu trên sàn bóng.
 * Bố cục ảnh riêng (khớp 'layouts' của hoat-hinh-3d trong lib/album.php):
 *   san-khau (1)    thẻ xoay từ cạnh ra trên bục tròn, đèn rọi từ trên
 *   ong-kinh (1)    thẻ bay từ xa tới sát màn hình rồi thành ảnh tràn màn hình
 *   the-bay (2)     hai thẻ lơ lửng xoay nghiêng, bóng đổ trên sàn
 *   lat-the (3)     lật thẻ kiểu coverflow: thẻ giữa nhìn thẳng, hai bên nghiêng, lần lượt chuyển tâm
 *   lap-phuong (4)  khối lập phương 4 mặt ảnh rơi xuống rồi xoay từng mặt
 *   vong-quay (5)   vòng quay 5 thẻ quay tròn quanh trục dọc
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var clamp = K.clamp;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;
  var hash = K.hash;

  var CAM = 2.4; // khoảng cách camera = CAM × bề rộng khung hình
  var BALLOONS = ['#ff6fa5', '#7c8cff', '#ffc94d', '#5fd0b3', '#c38bff', '#ff8f6b'];

  function easeOutBack(k) {
    k = clamp01(k) - 1;
    return 1 + 2.70158 * k * k * k + 1.70158 * k * k;
  }

  function horizon(R) {
    return R.H * (R.portrait ? 0.7 : 0.66);
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildStage(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var hz = horizon(R);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#a8d2ff');
    sky.addColorStop(0.6, '#d7d5ff');
    sky.addColorStop(1, '#f7e7ff');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, hz + 1);
    var glow = g.createRadialGradient(W / 2, hz * 0.62, 0, W / 2, hz * 0.62, Math.max(W, H) * 0.55);
    glow.addColorStop(0, 'rgba(255, 255, 255, .7)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, hz);
    var floor = g.createLinearGradient(0, hz, 0, H);
    floor.addColorStop(0, '#f8f0ff');
    floor.addColorStop(0.45, '#e6ddfb');
    floor.addColorStop(1, '#cbc2ef');
    g.fillStyle = floor;
    g.fillRect(0, hz, W, H - hz);
    g.strokeStyle = 'rgba(255, 255, 255, .6)';
    g.lineWidth = Math.max(1, u * 0.12);
    for (var i = -14; i <= 14; i++) {
      g.beginPath();
      g.moveTo(W / 2 + i * W * 0.02, hz);
      g.lineTo(W / 2 + i * W * 0.17, H);
      g.stroke();
    }
    for (var k = 1; k <= 9; k++) {
      var y = hz + (H - hz) * Math.pow(k / 9, 1.9);
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    var line = g.createLinearGradient(0, hz - u * 2, 0, hz + u * 2);
    line.addColorStop(0, 'rgba(255, 255, 255, 0)');
    line.addColorStop(0.5, 'rgba(255, 255, 255, .85)');
    line.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = line;
    g.fillRect(0, hz - u * 2, W, u * 4);
    return c;
  }

  function shade(hex, k) {
    var v = parseInt(hex.slice(1), 16);
    var f = function (x) { return Math.round(k > 1 ? x + (255 - x) * (k - 1) : x * k); };
    return 'rgb(' + f((v >> 16) & 255) + ',' + f((v >> 8) & 255) + ',' + f(v & 255) + ')';
  }

  /** Bóng bay bóng loáng (tròn hoặc trái tim), nút buộc ở đáy */
  function buildBalloon(size, color, heartShape) {
    var w = size;
    var h = Math.round(size * 1.25);
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var cx = w / 2;
    var cy = w * 0.52;
    var grad = g.createRadialGradient(cx - w * 0.16, cy - w * 0.18, w * 0.04, cx, cy, w * 0.52);
    grad.addColorStop(0, shade(color, 1.55));
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, shade(color, 0.62));
    g.fillStyle = grad;
    if (heartShape) {
      K.heartPath(g, cx, cy, w * 0.94, w * 0.86);
    } else {
      g.beginPath();
      g.ellipse(cx, cy, w * 0.42, w * 0.5, 0, 0, TAU);
    }
    g.fill();
    g.fillStyle = shade(color, 0.7);
    g.beginPath();
    g.moveTo(cx, cy + w * (heartShape ? 0.4 : 0.48));
    g.lineTo(cx - w * 0.06, cy + w * 0.6);
    g.lineTo(cx + w * 0.06, cy + w * 0.6);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .75)';
    g.beginPath();
    g.ellipse(cx - w * 0.17, cy - w * 0.22, w * 0.09, w * 0.05, -0.7, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .45)';
    g.beginPath();
    g.arc(cx - w * 0.06, cy - w * 0.32, w * 0.025, 0, TAU);
    g.fill();
    return c;
  }

  function buildCardBack() {
    var c = K.makeCanvas(320, 400);
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 320, 400);
    grad.addColorStop(0, '#d9d2ff');
    grad.addColorStop(1, '#b8adf5');
    K.roundRectPath(g, 0, 0, 320, 400, 18);
    g.fillStyle = grad;
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .5)';
    for (var y = 30; y < 400; y += 60) {
      for (var x = 30 + (y % 120 ? 30 : 0); x < 320; x += 60) {
        K.heartPath(g, x, y, 22, 20);
        g.fill();
      }
    }
    return c;
  }

  /** Mặt thẻ ảnh (viền trắng bo góc + bóng sáng) và bản lật ngược mờ dần (phản chiếu). Lưu đệm theo ảnh + tỉ lệ. */
  function cardTexture(R, slot, aspect) {
    var img = R.image(slot.file);
    var ready = img && (img.naturalWidth || img.width);
    var key = (ready ? slot.file : 'blank' + slot.index + (R.preview ? 'p' : '') + R.fonts.body) + '|' + aspect.toFixed(2);
    var cache = R.cards || (R.cards = { size: 0, map: {} });
    var hit = cache.map[key];
    if (hit && (!ready || hit.src === img)) return hit;
    if (cache.size > 60) {
      cache.map = {};
      cache.size = 0;
    }
    var tw = 480;
    var th = Math.round(clamp(tw / aspect, 240, 760));
    var c = K.makeCanvas(tw, th);
    var g = c.getContext('2d');
    var b = tw * 0.04;
    K.roundRectPath(g, 0, 0, tw, th, tw * 0.05);
    g.fillStyle = '#ffffff';
    g.fill();
    g.save();
    K.roundRectPath(g, b, b, tw - b * 2, th - b * 2, tw * 0.03);
    g.clip();
    if (ready) K.drawCover(g, img, b, b, tw - b * 2, th - b * 2);
    else K.drawBlank(g, Object.assign({}, R, { u: tw / 60 }), b, b, tw - b * 2, th - b * 2, slot);
    var gloss = g.createLinearGradient(0, 0, tw * 0.6, th * 0.6);
    gloss.addColorStop(0, 'rgba(255, 255, 255, .28)');
    gloss.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    g.fillStyle = gloss;
    g.fillRect(0, 0, tw, th);
    g.restore();
    var f = K.makeCanvas(tw, th);
    var fg = f.getContext('2d');
    fg.translate(0, th);
    fg.scale(1, -1);
    fg.drawImage(c, 0, 0);
    fg.setTransform(1, 0, 0, 1, 0, 0);
    fg.globalCompositeOperation = 'destination-in';
    var fade = fg.createLinearGradient(0, 0, 0, th * 0.6);
    fade.addColorStop(0, 'rgba(0, 0, 0, .4)');
    fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    fg.fillStyle = fade;
    fg.fillRect(0, 0, tw, th);
    hit = { front: c, flip: f, src: ready ? img : null };
    cache.map[key] = hit;
    cache.size++;
    return hit;
  }

  /**
   * Thẻ phẳng trong 3D. o: { tex, ox, oy (tâm chiếu trên màn hình), x, y, z (px; z > 0 gần camera), w, h, ry (xoay quanh
   * trục dọc), alpha, shade (0..1 tối thêm), reflect (phản chiếu dưới cạnh đáy) }. Chiếu: s = D / (D − z).
   */
  function card3d(ctx, R, o) {
    if (o.alpha <= 0.004) return;
    var D = R.W * CAM;
    var cos = Math.cos(o.ry);
    var sin = Math.sin(o.ry);
    var front = cos >= 0;
    var src = front ? o.tex.front : R.cardBack;
    var n = Math.abs(sin) < 0.015 ? 1 : Math.max(2, Math.min(36, Math.ceil((o.w * Math.abs(sin)) / 8)));
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var uu = -0.5 + i / n;
      var zz = Math.min(D * 0.98, o.z + uu * o.w * sin);
      var s = D / (D - zz);
      pts.push({ X: o.ox + (o.x + uu * o.w * cos) * s, s: s });
    }
    var sw = src.width;
    var sh = src.height;
    ctx.save();
    ctx.globalAlpha = clamp01(o.alpha);
    for (i = 0; i < n; i++) {
      var a = pts[i];
      var b = pts[i + 1];
      var sm = (a.s + b.s) / 2;
      var top = o.oy + (o.y - o.h / 2) * sm;
      var hh = o.h * sm;
      // mép dải làm tròn tới px nguyên → các dải khít nhau, không chồng (dải bán trong suốt chồng lên nhau thành vệt sọc)
      var x0 = Math.round(Math.min(a.X, b.X));
      var wx = Math.round(Math.max(a.X, b.X)) - x0;
      if (wx <= 0) continue;
      var su = front ? i / n : 1 - (i + 1) / n;
      ctx.drawImage(src, su * sw, 0, sw / n, sh, x0, top, wx, hh);
      if (o.reflect && front) ctx.drawImage(o.tex.flip, su * sw, 0, sw / n, sh * 0.6, x0, top + hh + R.u * 0.3, wx, hh * 0.6);
    }
    // tối dần khi nghiêng + vệt bóng loáng lướt theo góc xoay
    var sL = pts[0].s;
    var sR = pts[n].s;
    var quad = function () {
      ctx.beginPath();
      ctx.moveTo(pts[0].X, o.oy + (o.y - o.h / 2) * sL);
      ctx.lineTo(pts[n].X, o.oy + (o.y - o.h / 2) * sR);
      ctx.lineTo(pts[n].X, o.oy + (o.y + o.h / 2) * sR);
      ctx.lineTo(pts[0].X, o.oy + (o.y + o.h / 2) * sL);
      ctx.closePath();
    };
    var dark = clamp01((o.shade || 0) + (1 - Math.abs(cos)) * 0.3);
    if (dark > 0.01) {
      quad();
      ctx.fillStyle = 'rgba(45, 35, 100, ' + dark.toFixed(3) + ')';
      ctx.fill();
    }
    if (front && Math.abs(sin) > 0.05) {
      var left = Math.min(pts[0].X, pts[n].X);
      var right = Math.max(pts[0].X, pts[n].X);
      var hx = lerp(left, right, clamp01(0.5 - sin * 0.9));
      var sheen = ctx.createLinearGradient(hx - (right - left) * 0.25, 0, hx + (right - left) * 0.25, 0);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.3 * Math.abs(sin)).toFixed(3) + ')');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      quad();
      ctx.fillStyle = sheen;
      ctx.fill();
    }
    ctx.restore();
    return { left: Math.min(pts[0].X, pts[n].X), right: Math.max(pts[0].X, pts[n].X), bottom: o.oy + (o.y + o.h / 2) * Math.max(sL, sR), scale: (sL + sR) / 2 };
  }

  function floorShadow(ctx, R, x, y, w, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(R.softShadow, x - w / 2, y - w * 0.09, w, w * 0.18);
    ctx.restore();
  }

  function projScale(R, z) {
    var D = R.W * CAM;
    return D / (D - z);
  }

  // ── Nhân vật 3D ──────────────────────────────────────────────────────────
  function sphereGrad(ctx, cx, cy, r, light, mid, dark) {
    var g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.08, cx, cy, r * 1.05);
    g.addColorStop(0, light);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, dark);
    return g;
  }

  function ball(ctx, cx, cy, r, light, mid, dark) {
    ctx.fillStyle = sphereGrad(ctx, cx, cy, r, light, mid, dark);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
  }

  function limb(ctx, s, x, y, angle, len, thick, light, dark) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    var g = ctx.createLinearGradient(-thick / 2, 0, thick / 2, 0);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    K.roundRectPath(ctx, -thick / 2, -thick * 0.2, thick, len, thick / 2);
    ctx.fill();
    ball(ctx, 0, len, thick * 0.62, '#fff2e8', '#ffd7bf', '#e4a585');
    ctx.restore();
  }

  /**
   * Nhân vật đứng tại chân (x, y), s = bán kính đầu (cao ~3,9s).
   * o: { who, wall, seed, wave (0..1), hop (độ cao nhảy, đơn vị s), squash (0..1 nén khi tiếp đất), happy, alpha }
   */
  function toy(ctx, R, x, y, s, o) {
    var w = o.wall;
    var bride = o.who === 'bride';
    var alpha = o.alpha == null ? 1 : o.alpha;
    if (alpha <= 0.004) return;
    var hop = o.hop || 0;
    var squash = o.squash || 0;
    var breathe = Math.sin(w * 2.6 + o.seed) * 0.02;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    var lift = 1 - Math.min(0.6, hop * 0.25);
    ctx.globalAlpha = alpha * 0.55 * lift;
    ctx.drawImage(R.softShadow, -s * 1.4 * lift, -s * 0.3, s * 2.8 * lift, s * 0.6);
    ctx.globalAlpha = alpha;
    ctx.translate(0, -hop * s);
    ctx.scale(1 + squash * 0.14 - breathe * 0.5, 1 - squash * 0.16 + breathe);
    var waveA = -(2.55 + Math.sin(w * 8.5 + o.seed) * 0.35);
    if (bride) {
      // voan
      ctx.fillStyle = 'rgba(255, 255, 255, .6)';
      ctx.beginPath();
      ctx.moveTo(s * 0.5, -s * 3.6);
      ctx.quadraticCurveTo(s * 1.9, -s * 2.2, s * 1.35, -s * 0.1);
      ctx.lineTo(s * 0.2, -s * 0.3);
      ctx.quadraticCurveTo(s * 0.7, -s * 2.1, s * 0.15, -s * 3.4);
      ctx.fill();
      var dress = ctx.createRadialGradient(-s * 0.45, -s * 1.4, s * 0.1, 0, -s * 0.7, s * 1.7);
      dress.addColorStop(0, '#ffffff');
      dress.addColorStop(0.5, '#f5f1ff');
      dress.addColorStop(1, '#c9bfe8');
      ctx.fillStyle = dress;
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 1.8);
      ctx.lineTo(s * 0.42, -s * 1.8);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.9, s * 1.18, -s * 0.12);
      ctx.quadraticCurveTo(0, s * 0.18, -s * 1.18, -s * 0.12);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.9, -s * 0.42, -s * 1.8);
      ctx.fill();
      var sash = ctx.createLinearGradient(0, -s * 1.5, 0, -s * 1.28);
      sash.addColorStop(0, '#ff9cc4');
      sash.addColorStop(1, '#e2508c');
      ctx.fillStyle = sash;
      K.roundRectPath(ctx, -s * 0.5, -s * 1.5, s, s * 0.2, s * 0.1);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .9)';
      for (var sp = 0; sp < 6; sp++) {
        ctx.beginPath();
        ctx.arc(Math.sin(sp * 2.3) * s * 0.7, -s * (0.3 + (sp % 3) * 0.3), s * 0.04, 0, TAU);
        ctx.fill();
      }
      limb(ctx, s, -s * 0.48, -s * 1.7, o.wave ? -waveA * 0.95 : 0.6, s * 0.72, s * 0.24, '#ffe4d2', '#e9ab8b');
      limb(ctx, s, s * 0.48, -s * 1.7, o.wave ? waveA * o.wave : -0.6, s * 0.72, s * 0.24, '#ffe4d2', '#e9ab8b');
      if (!o.wave) {
        ball(ctx, -s * 0.16, -s * 1.08, s * 0.2, '#ffd0e4', '#ff6fa5', '#c63f78');
        ball(ctx, s * 0.18, -s * 1.1, s * 0.18, '#fff1c2', '#ffc94d', '#d99a1e');
        ball(ctx, 0, -s * 1.26, s * 0.19, '#ffe0ee', '#ff8fb8', '#d1558a');
      }
    } else {
      [-1, 1].forEach(function (side) {
        var lg = ctx.createLinearGradient(side * s * 0.26 - s * 0.17, 0, side * s * 0.26 + s * 0.17, 0);
        lg.addColorStop(0, '#4a5390');
        lg.addColorStop(1, '#1f2350');
        ctx.fillStyle = lg;
        K.roundRectPath(ctx, side * s * 0.26 - s * 0.17, -s * 0.85, s * 0.34, s * 0.85, s * 0.16);
        ctx.fill();
        ctx.fillStyle = sphereGrad(ctx, side * s * 0.28, -s * 0.06, s * 0.26, '#6a6a7a', '#25252e', '#0b0b10');
        ctx.beginPath();
        ctx.ellipse(side * s * 0.28, -s * 0.06, s * 0.26, s * 0.13, 0, 0, TAU);
        ctx.fill();
      });
      var suit = ctx.createLinearGradient(-s * 0.7, 0, s * 0.7, 0);
      suit.addColorStop(0, '#6c79cf');
      suit.addColorStop(0.5, '#3f4a98');
      suit.addColorStop(1, '#232a66');
      ctx.fillStyle = suit;
      K.roundRectPath(ctx, -s * 0.64, -s * 1.85, s * 1.28, s * 1.2, s * 0.42);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, -s * 1.85);
      ctx.lineTo(s * 0.24, -s * 1.85);
      ctx.lineTo(0, -s * 1.28);
      ctx.closePath();
      ctx.fill();
      ball(ctx, -s * 0.16, -s * 1.76, s * 0.12, '#ffd0e4', '#ff6fa5', '#c63f78');
      ball(ctx, s * 0.16, -s * 1.76, s * 0.12, '#ffd0e4', '#ff6fa5', '#c63f78');
      ball(ctx, 0, -s * 1.76, s * 0.07, '#ffe0ee', '#ff5c9d', '#b0306a');
      limb(ctx, s, -s * 0.62, -s * 1.72, 0.3, s * 0.8, s * 0.28, '#5d6ac0', '#262d6a');
      limb(ctx, s, s * 0.62, -s * 1.72, o.wave ? waveA * o.wave - (1 - o.wave) * 0.3 : -0.3, s * 0.8, s * 0.28, '#5d6ac0', '#262d6a');
    }
    // đầu
    ctx.save();
    ctx.translate(0, -s * 2.78);
    ctx.rotate(Math.sin(w * 1.5 + o.seed) * 0.06);
    if (bride) {
      ball(ctx, -s * 0.86, s * 0.45, s * 0.42, '#b07a5a', '#7b4a32', '#43261a');
      ball(ctx, s * 0.86, s * 0.45, s * 0.42, '#b07a5a', '#7b4a32', '#43261a');
      ball(ctx, s * 0.12, -s * 1.02, s * 0.44, '#b07a5a', '#7b4a32', '#43261a');
    }
    ball(ctx, -s * 0.98, s * 0.12, s * 0.2, '#fff0e4', '#ffd3bb', '#e3a385');
    ball(ctx, s * 0.98, s * 0.12, s * 0.2, '#fff0e4', '#ffd3bb', '#e3a385');
    ball(ctx, 0, 0, s, '#fff3ea', '#ffd9c3', '#eaa98a');
    // tóc
    var hair = ctx.createRadialGradient(-s * 0.3, -s * 0.8, s * 0.1, 0, -s * 0.3, s * 1.2);
    hair.addColorStop(0, bride ? '#a97152' : '#7a5642');
    hair.addColorStop(0.6, bride ? '#7b4a32' : '#4a3024');
    hair.addColorStop(1, bride ? '#4a2a1c' : '#241510');
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-s * 1.04, s * 0.1);
    ctx.arc(0, 0, s * 1.05, Math.PI * 1.03, Math.PI * 1.97);
    if (bride) {
      ctx.lineTo(s * 1.03, s * 0.16);
      ctx.quadraticCurveTo(s * 0.62, -s * 0.16, -s * 0.02, -s * 0.34);
      ctx.quadraticCurveTo(-s * 0.62, -s * 0.22, -s * 1.04, s * 0.1);
    } else {
      ctx.quadraticCurveTo(s * 0.9, -s * 0.25, s * 0.45, -s * 0.36);
      ctx.quadraticCurveTo(s * 0.1, -s * 0.18, -s * 0.2, -s * 0.42);
      ctx.quadraticCurveTo(-s * 0.7, -s * 0.2, -s * 1.04, s * 0.1);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .35)';
    ctx.lineWidth = s * 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.82, Math.PI * 1.22, Math.PI * 1.42);
    ctx.stroke();
    if (bride) {
      ball(ctx, -s * 0.62, -s * 0.7, s * 0.14, '#ffe0ee', '#ff8fb8', '#d1558a');
      ball(ctx, -s * 0.4, -s * 0.82, s * 0.11, '#fff1c2', '#ffc94d', '#d99a1e');
    }
    // mặt
    var blink = ((w + o.seed * 1.37) % 3.6) > 3.45;
    [-1, 1].forEach(function (side) {
      var ex = side * s * 0.36;
      var ey = s * 0.12;
      if (o.happy || blink) {
        ctx.strokeStyle = '#2b1a1a';
        ctx.lineWidth = s * 0.07;
        ctx.beginPath();
        if (o.happy) ctx.arc(ex, ey + s * 0.08, s * 0.15, Math.PI * 1.15, Math.PI * 1.85);
        else {
          ctx.moveTo(ex - s * 0.14, ey + s * 0.02);
          ctx.lineTo(ex + s * 0.14, ey + s * 0.02);
        }
        ctx.stroke();
        return;
      }
      var eg = ctx.createRadialGradient(ex, ey + s * 0.05, s * 0.02, ex, ey, s * 0.27);
      eg.addColorStop(0, '#6b3f2a');
      eg.addColorStop(0.5, '#2e1a14');
      eg.addColorStop(1, '#120a08');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(ex, ey, s * 0.19, s * 0.26, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - s * 0.06, ey - s * 0.1, s * 0.075, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + s * 0.07, ey + s * 0.09, s * 0.035, 0, TAU);
      ctx.fill();
      if (bride) {
        ctx.strokeStyle = '#2b1a1a';
        ctx.lineWidth = s * 0.04;
        ctx.beginPath();
        ctx.moveTo(ex + side * s * 0.14, ey - s * 0.2);
        ctx.lineTo(ex + side * s * 0.26, ey - s * 0.3);
        ctx.stroke();
      }
    });
    var blush = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.22);
    blush.addColorStop(0, 'rgba(255, 120, 150, .55)');
    blush.addColorStop(1, 'rgba(255, 120, 150, 0)');
    [-1, 1].forEach(function (side) {
      ctx.save();
      ctx.translate(side * s * 0.62, s * 0.42);
      ctx.scale(1, 0.6);
      ctx.fillStyle = blush;
      ctx.fillRect(-s * 0.22, -s * 0.22, s * 0.44, s * 0.44);
      ctx.restore();
    });
    ctx.fillStyle = '#efb294';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.3, s * 0.07, s * 0.05, 0, 0, TAU);
    ctx.fill();
    if (o.happy) {
      ctx.fillStyle = '#b8435a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.44);
      ctx.quadraticCurveTo(0, s * 0.72, s * 0.18, s * 0.44);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#9a3d4d';
      ctx.lineWidth = s * 0.06;
      ctx.beginPath();
      ctx.arc(0, s * 0.4, s * 0.14, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  /** Nhảy lò cò từ `from` tới `to` trong khoảng [start, start+dur]; trả { x, hop, squash, arrived } */
  function hopPath(lt, start, dur, from, to, hops) {
    var k = clamp01((lt - start) / dur);
    var phase = k * hops;
    var local = phase - Math.floor(phase);
    var hop = k < 1 ? Math.sin(local * Math.PI) * 1.1 : 0;
    var squash = k < 1 ? Math.max(0, 1 - Math.sin(local * Math.PI) * 5) * 0.8 : Math.max(0, 1 - (lt - start - dur) * 5) * 0.8;
    return { x: lerp(from, to, easeInOut(k)), hop: hop, squash: squash, arrived: k >= 1 };
  }

  function balloonOnString(ctx, R, x, y, size, color, heartShape, wall, seed, alpha) {
    if (alpha <= 0.004) return;
    var sprite = R.balloons[(heartShape ? 'h' : 'r') + color];
    var sw = Math.sin(wall * 1.3 + seed) * size * 0.08;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(90, 90, 140, .6)';
    ctx.lineWidth = Math.max(1, size * 0.02);
    ctx.beginPath();
    ctx.moveTo(x + sw, y + size * 0.56); // nút buộc của hình bóng nằm ở ~0,57 × size dưới tâm
    ctx.quadraticCurveTo(x - size * 0.15, y + size * 1.5, x + sw * 0.3, y + size * 2.3);
    ctx.stroke();
    ctx.drawImage(sprite, x + sw - size / 2, y - size * 0.55, size, size * 1.25);
    ctx.restore();
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  var LAYOUTS = {
    'san-khau': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var asp = K.aspectFor(slot.photo, 0.8);
      var box = K.fit(asp, W * (P ? 0.62 : 0.3), H * (P ? 0.44 : 0.58));
      var out = leave(lt, dur, 0.9);
      var pedY = H * (P ? 0.8 : 0.84);
      var pedR = W * (P ? 0.3 : 0.17);
      var ep = enter(lt, 0, 0.8) * out;
      // đèn rọi hình nón
      ctx.save();
      ctx.globalAlpha = ep * 0.55;
      var cone = ctx.createLinearGradient(0, 0, 0, pedY);
      cone.addColorStop(0, 'rgba(255, 255, 255, .0)');
      cone.addColorStop(1, 'rgba(255, 255, 255, .75)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(W / 2 - u * 2, 0);
      ctx.lineTo(W / 2 + u * 2, 0);
      ctx.lineTo(W / 2 + pedR * 1.05, pedY);
      ctx.lineTo(W / 2 - pedR * 1.05, pedY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // bục tròn
      ctx.save();
      ctx.globalAlpha = ep;
      var side = ctx.createLinearGradient(W / 2 - pedR, 0, W / 2 + pedR, 0);
      side.addColorStop(0, '#9c8ff0');
      side.addColorStop(0.45, '#d9d2ff');
      side.addColorStop(1, '#7e70d8');
      ctx.fillStyle = side;
      ctx.beginPath();
      ctx.ellipse(W / 2, pedY + u * 3.5, pedR, pedR * 0.22, 0, 0, Math.PI);
      ctx.lineTo(W / 2 - pedR, pedY);
      ctx.ellipse(W / 2, pedY, pedR, pedR * 0.22, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      var topG = ctx.createRadialGradient(W / 2 - pedR * 0.3, pedY - pedR * 0.08, 0, W / 2, pedY, pedR);
      topG.addColorStop(0, '#ffffff');
      topG.addColorStop(1, '#cfc6fb');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.ellipse(W / 2, pedY, pedR, pedR * 0.22, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      var k = (lt - 0.15) / 1.3;
      var ry = k <= 0 ? Math.PI / 2 : (1 - easeOutBack(k)) * (Math.PI / 2) + Math.sin(lt * 0.8) * 0.12 * clamp01(lt - 1.5);
      var tex = cardTexture(R, slot, asp);
      card3d(ctx, R, { tex: tex, ox: W / 2, oy: H / 2, x: 0, y: pedY - box.h / 2 - u * 0.4 - H / 2, z: 0, w: box.w, h: box.h, ry: ry, alpha: clamp01(k * 4) * out });
      for (var i = 0; i < 6; i++) {
        var tw = Math.max(0, Math.sin(lt * 3 + i * 1.7));
        var a = (i / 6) * TAU + lt * 0.3;
        ctx.globalAlpha = ep * tw;
        K.markShape(ctx, 'star', W / 2 + Math.cos(a) * (box.w * 0.7 + u * 4), pedY - box.h * 0.5 + Math.sin(a) * box.h * 0.55, u * (0.7 + tw * 0.8), '#ffffff');
      }
      ctx.globalAlpha = 1;
    },

    'ong-kinh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.0);
      var asp = K.aspectFor(slot.photo, 1.5);
      var box = K.fit(asp, W * (P ? 0.66 : 0.44), H * (P ? 0.5 : 0.6));
      var k = easeInOut(clamp01((lt - 0.1) / 1.6));
      var D = W * CAM;
      var cover = Math.max(W / box.w, H / box.h) * 1.15;
      var z = lerp(-W * 1.8, D - D / cover, k);
      if (k < 1) {
        card3d(ctx, R, { tex: cardTexture(R, slot, asp), ox: W / 2, oy: H / 2, x: 0, y: 0, z: z, w: box.w, h: box.h, ry: (1 - k) * 0.85, alpha: Math.min(1, lt * 3) * out });
      }
      var full = clamp01((k - 0.8) / 0.2);
      if (full > 0) {
        ctx.save();
        ctx.globalAlpha = full * out;
        if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.1));
        else K.drawBlank(ctx, R, 0, 0, W, H, slot);
        ctx.drawImage(R.vignette, 0, 0);
        ctx.restore();
      }
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.8, 1.2);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.4 : 5), gradient: true, maxWidth: W * 0.8 });
        K.put(ctx, cap, W / 2, H * (P ? 0.87 : 0.86), en * out, (1 - en) * u * 1.4);
      }
    },

    'the-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 0.9);
      var hz = horizon(R);
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var asp = K.aspectFor(slot.photo, 0.8);
        var box = K.fit(asp, W * (P ? 0.4 : 0.27), H * (P ? 0.34 : 0.56));
        var e = easeOut((lt - 0.1 - i * 0.3) / 1.3);
        var x = sign * W * (P ? 0.23 : 0.19);
        var y = H * (P ? 0.05 : -0.06) + Math.sin(lt * 1.6 + i * 1.7) * u * 1.6;
        var z = -u * 4 + Math.sin(lt * 0.9 + i) * u * 4 - (1 - e) * W * 1.4;
        var ry = sign * -0.32 + Math.sin(lt * 1.1 + i * 1.4) * 0.2;
        var sc = projScale(R, z);
        var alpha = Math.min(1, e * 1.5) * out;
        floorShadow(ctx, R, W / 2 + x * sc, hz + (H - hz) * (P ? 0.2 : 0.42), box.w * sc * 1.1, alpha * (0.55 - Math.sin(lt * 1.6 + i * 1.7) * 0.1));
        card3d(ctx, R, { tex: cardTexture(R, slot, asp), ox: W / 2, oy: H / 2, x: x, y: y, z: z, w: box.w, h: box.h, ry: ry, alpha: alpha });
      });
    },

    'lat-the': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 0.9);
      var cw = W * (P ? 0.52 : 0.25);
      var step = W * (P ? 0.3 : 0.2);
      var focus = lerp(0, n - 1, easeInOut(clamp01((lt - 1.2) / Math.max(1, dur - 2.8))));
      var slide = (1 - easeOut(lt / 1.2)) * W * 0.9;
      var hz = horizon(R);
      var items = s.slots.map(function (slot, i) {
        var d = i - focus;
        var asp = K.aspectFor(slot.photo, 0.8);
        var h = Math.min(cw / asp, H * (P ? 0.44 : 0.5));
        return { slot: slot, d: d, asp: asp, w: h * asp, h: h };
      });
      items.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
      items.forEach(function (it) {
        var ad = Math.abs(it.d);
        var x = clamp(it.d, -1, 1) * step + (it.d - clamp(it.d, -1, 1)) * step * 0.45 + slide;
        var z = -Math.min(1, ad) * W * 0.16 - Math.max(0, ad - 1) * W * 0.06 + (ad < 0.5 ? (0.5 - ad) * W * 0.06 : 0);
        var baseY = hz - H / 2 - it.h / 2 + H * 0.04;
        card3d(ctx, R, {
          tex: cardTexture(R, it.slot, it.asp), ox: W / 2, oy: H / 2, x: x, y: baseY, z: z, w: it.w, h: it.h,
          ry: clamp(it.d, -1, 1) * 0.95, shade: Math.min(1, ad) * 0.18, reflect: true, alpha: Math.min(1, lt * 2) * out
        });
      });
    },

    'lap-phuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 0.9);
      var L = P ? W * 0.5 : Math.min(W * 0.27, H * 0.46);
      var hz = horizon(R);
      // rơi xuống xong nghỉ 0,7 giây, mỗi mặt đứng yên 60% thời gian rồi mới quay (khung xem trước dừng ở ~2,7 giây
      // thì mặt ảnh đang nhìn thẳng, không dừng giữa lúc quay)
      var hold = (dur - 2) / n;
      var t = lt - 1.6;
      var seg = clamp(Math.floor(t / hold), 0, n - 1);
      var local = t - seg * hold;
      var turn = seg < n - 1 ? easeInOut(clamp01((local - hold * 0.6) / (hold * 0.4))) : 0;
      // nghiêng sẵn 0,42 rad: luôn thấy 2 mặt nên nhìn ra khối lập phương, không phải 1 tấm thẻ phẳng
      var phi = (t < 0 ? 0 : (seg + turn) * (Math.PI / 2)) + 0.42;
      var drop = (1 - easeOutBack(lt / 0.9)) * -H * 0.7;
      var baseY = hz - H / 2 - L / 2 + H * 0.03 + drop;
      var zc = -L / 2;
      var sc = projScale(R, zc);
      floorShadow(ctx, R, W / 2, hz + (H - hz) * 0.1, L * 1.9 * sc, clamp01(lt / 0.9) * out * 0.6);
      var faces = s.slots.map(function (slot, k) {
        var a = k * (Math.PI / 2) - phi;
        return { slot: slot, a: a, x: Math.sin(a) * (L / 2), z: zc + Math.cos(a) * (L / 2) };
      }).filter(function (f) { return Math.cos(f.a) > 0.06; });
      faces.sort(function (p, q) { return p.z - q.z; });
      faces.forEach(function (f) {
        card3d(ctx, R, { tex: cardTexture(R, f.slot, 1), ox: W / 2, oy: H / 2, x: f.x, y: baseY, z: f.z, w: L, h: L, ry: -f.a, reflect: drop > -u, alpha: clamp01(lt * 3) * out });
      });
    },

    'vong-quay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 0.9);
      var Rc = W * (P ? 0.32 : 0.26);
      var cw = W * (P ? 0.3 : 0.17);
      var hz = horizon(R);
      var spin = lt * 0.5 - (1 - easeOut(lt / 1.8)) * 2.4;
      var sc = projScale(R, -Rc);
      // bệ tròn dưới vòng quay
      ctx.save();
      ctx.globalAlpha = Math.min(1, lt * 2) * out * 0.8;
      var plate = ctx.createRadialGradient(W / 2, hz + H * 0.05, 0, W / 2, hz + H * 0.05, Rc * 1.3 * sc);
      plate.addColorStop(0, 'rgba(255, 255, 255, .85)');
      plate.addColorStop(1, 'rgba(200, 190, 245, 0)');
      ctx.fillStyle = plate;
      ctx.beginPath();
      ctx.ellipse(W / 2, hz + H * 0.05, Rc * 1.3 * sc, Rc * 0.3 * sc, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      var items = s.slots.map(function (slot, k) {
        var a = spin + (k / n) * TAU;
        var asp = K.aspectFor(slot.photo, 0.8);
        var h = Math.min(cw / asp, H * (P ? 0.3 : 0.44));
        return { slot: slot, a: a, asp: asp, w: h * asp, h: h, x: Math.sin(a) * Rc, z: -Rc + Math.cos(a) * Rc };
      });
      items.sort(function (p, q) { return p.z - q.z; });
      items.forEach(function (it) {
        if (Math.abs(Math.cos(it.a)) < 0.16) return; // thẻ đang quay ngang cạnh chỉ còn 1 vạch — bỏ qua
        var baseY = hz - H / 2 - it.h / 2 + H * 0.03;
        card3d(ctx, R, {
          tex: cardTexture(R, it.slot, it.asp), ox: W / 2, oy: H / 2, x: it.x, y: baseY, z: it.z, w: it.w, h: it.h, ry: -it.a,
          shade: (1 - (Math.cos(it.a) + 1) / 2) * 0.35, reflect: Math.cos(it.a) > 0,
          alpha: Math.min(1, lt * 2) * out * (Math.cos(it.a) > 0 ? 1 : 0.5) // mặt sau (phía xa) mờ đi, ảnh phía trước nổi rõ
        });
      });
    }
  };

  K.define('hoat-hinh-3d', {
    ink: '#2d3558',
    inkSoft: '#5a638e',
    accent: '#ff6fa5',
    accentDeep: '#4b42d6',
    line: '108, 99, 255',
    metal: [[0, '#ff8fc2'], [0.4, '#ea3b84'], [0.62, '#ff79b6'], [1, '#bf2e74']],
    shine: '255, 255, 255',
    textDepth: { color: '#a8306b', size: 0.055 },
    paper: '#ffffff',
    paperStroke: 'rgba(90, 100, 170, .18)',
    printRadius: 1.2,
    blank: '#e9eeff',
    blankLine: '108, 99, 255',
    blankText: '90, 90, 190',
    blankLabel: '110, 120, 160',
    shadow: 'rgba(60, 70, 140, .45)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.45,
    mark: 'heart',
    portrait: 'squircle',
    vignette: '236, 242, 255',
    wash: '242, 246, 255',
    layouts: LAYOUTS,

    setup: function (R) {
      R.balloons = {};
      BALLOONS.forEach(function (col) {
        R.balloons['h' + col] = buildBalloon(160, col, true);
        R.balloons['r' + col] = buildBalloon(160, col, false);
      });
      R.cardBack = buildCardBack();
      R.softShadow = K.radialSprite(128, [[0, 'rgba(70, 55, 140, .6)'], [0.55, 'rgba(70, 55, 140, .25)'], [1, 'rgba(70, 55, 140, 0)']]);
      R.bokeh = K.radialSprite(96, [[0, 'rgba(255, 255, 255, .55)'], [0.7, 'rgba(255, 255, 255, .25)'], [1, 'rgba(255, 255, 255, 0)']]);
    },

    layout: function (R) {
      R.stage = buildStage(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      ctx.drawImage(R.stage, 0, 0);
      for (var b = 0; b < 10; b++) {
        var bs = u * (3 + hash(b * 3.9) * 6);
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(wall * 0.6 + b);
        ctx.drawImage(R.bokeh, hash(b * 7.1) * W + Math.sin(wall * 0.2 + b) * u * 4 - bs, hash(b * 2.3) * H * 0.6 - bs, bs * 2, bs * 2);
      }
      ctx.globalAlpha = 1;
      // bóng bay bay lên
      var count = P ? 6 : 8;
      for (var i = 0; i < count; i++) {
        var speed = 0.018 + hash(i * 1.7) * 0.018;
        var k = (hash(i * 4.4) + wall * speed) % 1;
        var size = u * (4.2 + hash(i * 6.2) * 3) * (P ? 1.15 : 1);
        var x = W * (0.04 + hash(i * 2.9) * 0.92) + Math.sin(wall * 0.7 + i) * u * 2;
        var y = H * 1.1 - k * H * 1.45;
        var col = BALLOONS[i % BALLOONS.length];
        balloonOnString(ctx, R, x, y, size, col, i % 2 === 0, wall, i, 0.9 * Math.min(1, (1 - k) * 6));
      }
      // tim 3D xoay
      for (var h = 0; h < 5; h++) {
        var hx = W * (0.08 + hash(h * 5.3) * 0.84);
        var hy = H * (0.1 + hash(h * 8.1) * 0.45) + Math.sin(wall * 1.2 + h) * u * 1.5;
        var hs = u * (1.6 + hash(h * 3.3) * 1.4);
        var turn = Math.cos(wall * 1.4 + h * 1.9);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(turn < 0 ? Math.min(-0.14, turn) : Math.max(0.14, turn), 1); // không thành 1 vạch mảnh khi quay ngang
        ctx.globalAlpha = 0.75;
        var spr = R.balloons['h' + BALLOONS[h % 2 ? 0 : 4]];
        ctx.drawImage(spr, -hs, -hs * 1.1, hs * 2, hs * 2.5);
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
        var d = R.data || {};
        var cs = u * (P ? 3.9 : 4.1);
        var y = H * (P ? 0.955 : 0.94);
        var who = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
        var targets = P ? [W * 0.28, W * 0.72] : [W * 0.16, W * 0.84];
        var starts = [-W * 0.12, W * 1.12];
        who.forEach(function (name, i) {
          var p = hopPath(lt, 0.3 + i * 0.15, 1.4, starts[i], targets[i], 3);
          toy(ctx, R, p.x, y, cs, { who: name, wall: lt, seed: i * 2.1, hop: p.hop, squash: p.squash, wave: p.arrived ? 1 : 0, happy: p.arrived && lt < 3.2, alpha: out });
        });
      },
      couple: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = leave(lt, dur, 1.1);
        var rise = easeOutBack((lt - 1.4) / 0.9) * out;
        if (rise <= 0) return;
        var cs = u * (P ? 2.7 : 2.5);
        var y = H * (P ? 0.968 : 0.955) + (1 - Math.min(1, rise)) * cs * 5;
        var d = R.data || {};
        var who = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
        // dọc: cột trái dưới tên (khung ảnh cô dâu chiếm góc phải dưới)
        var cx = P ? W * 0.27 : W / 2;
        who.forEach(function (name, i) {
          toy(ctx, R, cx + (i ? 1 : -1) * cs * 1.3, y, cs, { who: name, wall: lt, seed: i * 2.1, happy: true });
        });
        balloonOnString(ctx, R, cx, y - cs * (P ? 6.2 : 7.2), cs * 2.3, '#ff6fa5', true, lt, 1, Math.min(1, rise));
      },
      thanks: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = leave(lt, dur, 1.3);
        var d = R.data || {};
        var cs = u * (P ? 3.8 : 3.9);
        var y = H * (P ? 0.955 : 0.94);
        var who = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
        var xs = P ? [W * 0.26, W * 0.74] : [W * 0.14, W * 0.86];
        who.forEach(function (name, i) {
          var e = easeOutBack((lt - 2.6 - i * 0.2) / 0.8);
          if (e <= 0) return;
          var jump = Math.max(0, Math.sin((lt - 3.4 - i * 0.3) * 4)) * clamp01((lt - 3.4) / 0.2);
          toy(ctx, R, xs[i], y, cs, { who: name, wall: lt, seed: i * 2.1, wave: 1, hop: jump * 0.8 + (1 - Math.min(1, e)) * 3, happy: true, alpha: Math.min(1, e) * out });
          balloonOnString(ctx, R, xs[i] + (i ? -1 : 1) * cs * 1.6, y - cs * (P ? 5.4 : 7.4), cs * 2, BALLOONS[i ? 1 : 0], i === 0, lt, i, Math.min(1, e) * out);
        });
      }
    }
  });
})(window);
