/*
 * Mẫu slide ảnh "Hoàng gia" (hoang-gia) — tông trắng ngọc trai kiểu cung điện.
 * Nền: đá cẩm thạch, quầng đèn chùm, lấp lánh pha lê, bụi vàng; rèm lụa hai bên (vén mở ở cảnh đầu) + rèm rủ phía trên;
 * khung chỉ vàng có hoa văn góc. Chân dung cô dâu chú rể: huy chương bầu dục viền vàng + vương miện.
 * Bố cục ảnh riêng (khớp 'layouts' của hoang-gia trong lib/album.php):
 *   chan-dung (1)  tranh treo khung vàng, rơi xuống rồi đung đưa trên dây
 *   man-nhung (1)  ảnh tràn màn hình, rèm lụa vén sang hai bên
 *   guong-doi (2)  hai gương vòm khung vàng, vệt sáng lướt qua mặt gương
 *   phong-tranh (3) tranh lớn giữa + 2 huy chương bầu dục hai bên, nối bằng dây xích vàng
 *   huy-chuong (4) 4 huy chương bật ra quanh vương miện, vòng vàng loé sáng chạy quanh
 *   sanh-lon (5)   sảnh trưng bày: 1 tranh lớn + 4 tranh nhỏ lần lượt treo lên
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

  var GOLD = [[0, '#7a561b'], [0.26, '#c99f4f'], [0.5, '#f3e0a6'], [0.72, '#b5893a'], [1, '#86621f']];
  var CURTAIN_OPEN = 2.4; // giây: rèm vén xong ở cảnh mở đầu

  function goldGradient(g, x0, y0, x1, y1) {
    var grad = g.createLinearGradient(x0, y0, x1, y1);
    GOLD.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    return grad;
  }

  function easeOutBack(k) {
    k = clamp01(k) - 1;
    return 1 + 2.7 * k * k * k + 1.7 * k * k;
  }

  function rectPath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.rect(cx - w / 2, cy - h / 2, w, h);
  }

  function initials(d) {
    var pick = function (name) {
      var words = String(name || '').trim().split(/\s+/);
      return (words[words.length - 1] || '').charAt(0).toLocaleUpperCase('vi');
    };
    var a = pick(d.brideFirst ? d.bride : d.groom);
    var b = pick(d.brideFirst ? d.groom : d.bride);
    return a && b ? a + '&' + b : a || b;
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  function buildMarble(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#fdfbf6');
    base.addColorStop(0.55, '#f7f2e9');
    base.addColorStop(1, '#ece4d4');
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    // vân đá: ít đường, cong mềm một nhịp (bezier), vẽ 2 lượt — lượt rộng rất nhạt + lượt mảnh
    g.lineCap = 'round';
    for (var i = 0; i < 11; i++) {
      var x = hash(i * 3.1 + 0.5) * W * 1.2 - W * 0.1;
      var y = hash(i * 5.7 + 0.2) * H;
      var len = (0.45 + hash(i * 2.3 + 1) * 0.5) * Math.max(W, H);
      var ang = -0.35 + hash(i * 7.9 + 2) * 0.7;
      var ex = x + Math.cos(ang) * len;
      var ey = y + Math.sin(ang) * len;
      var bend = (hash(i * 4.7) - 0.5) * len * 0.35;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (ex - x) * 0.33 - Math.sin(ang) * bend, y + (ey - y) * 0.33 + Math.cos(ang) * bend, x + (ex - x) * 0.66 + Math.sin(ang) * bend * 0.6, y + (ey - y) * 0.66 - Math.cos(ang) * bend * 0.6, ex, ey);
      g.strokeStyle = 'rgba(170, 155, 132, .045)';
      g.lineWidth = u * (1.4 + hash(i + 0.3) * 1.8);
      g.stroke();
      g.strokeStyle = 'rgba(150, 134, 110, .09)';
      g.lineWidth = Math.max(1, u * 0.08);
      g.stroke();
    }
    // quầng sáng đèn chùm phía trên + tối nhẹ ở hai góc dưới
    var glow = g.createRadialGradient(W / 2, -H * 0.1, 0, W / 2, -H * 0.1, Math.max(W, H) * 0.85);
    glow.addColorStop(0, 'rgba(255, 250, 236, .95)');
    glow.addColorStop(0.45, 'rgba(255, 248, 230, .35)');
    glow.addColorStop(1, 'rgba(255, 248, 230, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    var vig = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.4, W / 2, H * 0.45, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(120, 96, 60, 0)');
    vig.addColorStop(1, 'rgba(120, 96, 60, .16)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Tấm rèm lụa trái (mép trong ở bên phải) — nếp gấp bằng các sọc sáng tối */
  function buildCurtain(R) {
    var pw = Math.ceil(R.W / 2) + 2;
    var H = R.H;
    var c = K.makeCanvas(pw, H);
    var g = c.getContext('2d');
    var light = [253, 250, 243];
    var dark = [212, 200, 180];
    for (var x = 0; x < pw; x += 2) {
      var k = x / pw;
      var v = clamp01(0.52 + 0.3 * Math.sin(k * TAU * 6.5) + 0.14 * Math.sin(k * TAU * 14 + 1.1));
      g.fillStyle = 'rgb(' + Math.round(lerp(dark[0], light[0], v)) + ',' + Math.round(lerp(dark[1], light[1], v)) + ',' + Math.round(lerp(dark[2], light[2], v)) + ')';
      g.fillRect(x, 0, 2, H);
    }
    var vg = g.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(255, 253, 246, .3)');
    vg.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(110, 90, 60, .18)');
    g.fillStyle = vg;
    g.fillRect(0, 0, pw, H);
    var tw = Math.max(3, R.u * 0.6);
    g.fillStyle = goldGradient(g, 0, 0, 0, H);
    g.fillRect(pw - tw, 0, tw, H);
    return c;
  }

  /** Rèm rủ phía trên: các vòng lụa võng xuống, viền tua vàng, thanh treo vàng */
  function buildValance(R) {
    var W = R.W;
    var u = R.u;
    var P = R.portrait;
    var vh = Math.round(R.H * (P ? 0.055 : 0.075));
    var c = K.makeCanvas(W, Math.ceil(vh + u * 4));
    var g = c.getContext('2d');
    var swags = P ? 3 : 5;
    var sw = W / swags;
    for (var i = 0; i < swags; i++) {
      var x0 = i * sw;
      var x1 = x0 + sw;
      g.beginPath();
      g.moveTo(x0, 0);
      g.lineTo(x1, 0);
      g.lineTo(x1, vh * 0.28);
      g.bezierCurveTo(x1 - sw * 0.16, vh * 0.98, x0 + sw * 0.16, vh * 0.98, x0, vh * 0.28);
      g.closePath();
      var silk = g.createLinearGradient(0, 0, 0, vh);
      silk.addColorStop(0, '#fbf8f1');
      silk.addColorStop(0.7, '#eee5d4');
      silk.addColorStop(1, '#ddd0b9');
      g.fillStyle = silk;
      g.fill();
      g.strokeStyle = 'rgba(160, 140, 110, .22)';
      g.lineWidth = Math.max(1, u * 0.1);
      for (var f = 1; f <= 3; f++) {
        var k = f / 4;
        g.beginPath();
        g.moveTo(x1, vh * 0.28 * k);
        g.bezierCurveTo(x1 - sw * 0.16, vh * 0.98 * k, x0 + sw * 0.16, vh * 0.98 * k, x0, vh * 0.28 * k);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x1, vh * 0.28);
      g.bezierCurveTo(x1 - sw * 0.16, vh * 0.98, x0 + sw * 0.16, vh * 0.98, x0, vh * 0.28);
      g.strokeStyle = goldGradient(g, x0, 0, x1, 0);
      g.lineWidth = Math.max(2, u * 0.4);
      g.stroke();
    }
    // tua vàng ở các điểm treo
    for (var j = 0; j <= swags; j++) {
      var tx = j * sw;
      g.fillStyle = goldGradient(g, tx - u, 0, tx + u, 0);
      g.beginPath();
      g.arc(tx, vh * 0.3, u * 0.55, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(tx - u * 0.45, vh * 0.34);
      g.quadraticCurveTo(tx, vh * 0.34 + u * 3.6, tx + u * 0.45, vh * 0.34);
      g.fill();
    }
    g.fillStyle = goldGradient(g, 0, 0, 0, u * 0.7);
    g.fillRect(0, 0, W, Math.max(2, u * 0.55));
    return c;
  }

  function buildCrown(size) {
    var w = size;
    var h = Math.round(size * 0.72);
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var pts = [[0.13, 0.9], [0.06, 0.36], [0.27, 0.58], [0.3, 0.25], [0.42, 0.53], [0.5, 0.14], [0.58, 0.53], [0.7, 0.25], [0.73, 0.58], [0.94, 0.36], [0.87, 0.9]];
    g.beginPath();
    pts.forEach(function (p, i) {
      if (i) g.lineTo(p[0] * w, p[1] * h);
      else g.moveTo(p[0] * w, p[1] * h);
    });
    g.closePath();
    g.fillStyle = goldGradient(g, 0, 0, w, h);
    g.fill();
    g.lineWidth = w * 0.018;
    g.strokeStyle = '#6f4e17';
    g.lineJoin = 'round';
    g.stroke();
    g.fillStyle = goldGradient(g, 0, h * 0.7, 0, h * 0.9);
    g.fillRect(w * 0.12, h * 0.72, w * 0.76, h * 0.17);
    g.strokeRect(w * 0.12, h * 0.72, w * 0.76, h * 0.17);
    var pearl = function (x, y, r, tint) {
      var pg = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.6, tint);
      pg.addColorStop(1, '#8f7c62');
      g.fillStyle = pg;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    };
    [[0.06, 0.36], [0.3, 0.25], [0.5, 0.14], [0.7, 0.25], [0.94, 0.36]].forEach(function (p) { pearl(p[0] * w, p[1] * h, w * 0.045, '#efe6d6'); });
    pearl(w * 0.5, h * 0.805, w * 0.05, '#b8324a');
    pearl(w * 0.3, h * 0.805, w * 0.035, '#efe6d6');
    pearl(w * 0.7, h * 0.805, w * 0.035, '#efe6d6');
    return c;
  }

  function buildGlint(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var m = size / 2;
    var core = g.createRadialGradient(m, m, 0, m, m, m * 0.5);
    core.addColorStop(0, 'rgba(255, 255, 250, 1)');
    core.addColorStop(0.4, 'rgba(240, 214, 150, .7)');
    core.addColorStop(1, 'rgba(230, 200, 130, 0)');
    g.fillStyle = core;
    g.fillRect(0, 0, size, size);
    g.fillStyle = 'rgba(214, 176, 92, .9)';
    [[1, 0.09], [0.09, 1]].forEach(function (s) {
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

  /** Hoa văn góc kiểu baroque (vẽ trong góc phần tư +x +y) */
  function cornerScroll(g, u) {
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, u * 0.16);
    g.beginPath();
    g.moveTo(0, u * 9);
    g.bezierCurveTo(0, u * 3, u * 3, 0, u * 9, 0);
    g.stroke();
    g.beginPath();
    g.arc(u * 2.6, u * 2.6, u * 1.2, Math.PI * 0.15, Math.PI * 1.85);
    g.stroke();
    g.beginPath();
    g.moveTo(u * 9, 0);
    g.bezierCurveTo(u * 11, u * 0.1, u * 11.8, u * 1.4, u * 10.6, u * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(0, u * 9);
    g.bezierCurveTo(u * 0.1, u * 11, u * 1.4, u * 11.8, u * 2, u * 10.6);
    g.stroke();
    [[4.4, 1.7, 0.36], [1.7, 4.4, 0.36], [6.6, 1.1, 0.24], [1.1, 6.6, 0.24]].forEach(function (d) {
      g.beginPath();
      g.arc(u * d[0], u * d[1], u * d[2], 0, TAU);
      g.fill();
    });
  }

  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.6;
    var gold = goldGradient(g, 0, 0, W, H);
    g.strokeStyle = gold;
    g.fillStyle = gold;
    g.lineWidth = Math.max(1.5, u * 0.22);
    g.strokeRect(m, m, W - m * 2, H - m * 2);
    g.lineWidth = Math.max(1, u * 0.08);
    g.strokeRect(m + u * 0.6, m + u * 0.6, W - (m + u * 0.6) * 2, H - (m + u * 0.6) * 2);
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (k) {
      g.save();
      g.translate(k[0], k[1]);
      g.scale(k[2], k[3]);
      cornerScroll(g, u);
      g.restore();
    });
    return c;
  }

  // ── Vẽ theo khung hình ──────────────────────────────────────────────────
  function drawCurtains(ctx, R, open, sway) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var k = easeInOut(clamp01(open));
    var cw = lerp(W / 2 + u * 0.6, W * (P ? 0.075 : 0.07), k) + Math.sin(sway) * u * 0.25;
    var pw = R.curtain.width;
    // mở càng rộng rèm càng dồn nếp (thu nguồn tối đa ~3 lần để nếp không bị răng cưa)
    var src = lerp(pw, pw * 0.36, k);
    for (var side = 0; side < 2; side++) {
      ctx.save();
      if (side) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      var shade = ctx.createLinearGradient(cw, 0, cw + u * 3.2, 0);
      shade.addColorStop(0, 'rgba(90, 66, 30, .18)');
      shade.addColorStop(1, 'rgba(90, 66, 30, 0)');
      ctx.fillStyle = shade;
      ctx.fillRect(cw, 0, u * 3.2, H);
      ctx.drawImage(R.curtain, pw - src, 0, src, H, 0, 0, cw, H);
      if (k > 0.55) {
        // dây vén rèm: sợi dây vàng võng ngang tấm rèm, tua rủ ở mép trong
        ctx.globalAlpha = clamp01((k - 0.55) / 0.45);
        var ty = H * 0.6;
        ctx.strokeStyle = goldGradient(ctx, 0, ty - u, 0, ty + u * 2);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2, u * 0.5);
        ctx.beginPath();
        ctx.moveTo(-u, ty - u * 0.6);
        ctx.quadraticCurveTo(cw * 0.5, ty + u * 1.8, cw + u * 0.2, ty + u * 0.2);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.strokeStyle = 'rgba(255, 244, 208, .7)';
        ctx.stroke();
        ctx.fillStyle = goldGradient(ctx, cw - u, ty, cw + u, ty + u * 6);
        ctx.beginPath();
        ctx.arc(cw + u * 0.2, ty + u * 0.5, u * 0.7, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cw - u * 0.45, ty + u * 1.1);
        ctx.lineTo(cw + u * 0.85, ty + u * 1.1);
        ctx.lineTo(cw + u * 1.1, ty + u * 5.4);
        ctx.lineTo(cw - u * 0.7, ty + u * 5.4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /** Hạt ngọc vàng quanh một ellipse */
  function beads(ctx, cx, cy, rx, ry, count, r, color) {
    ctx.fillStyle = color;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * TAU;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, 0, TAU);
      ctx.fill();
    }
  }

  function laurel(ctx, cx, cy, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = goldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
    [[1, 1], [-1, 1]].forEach(function (side) {
      for (var i = 0; i < 9; i++) {
        var a = Math.PI / 2 - side[0] * (0.25 + i * 0.26);
        var x = cx + Math.cos(a) * r;
        var y = cy + Math.sin(a) * r;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + (side[0] > 0 ? Math.PI : 0) + (i % 2 ? 0.5 : -0.5) * side[0]);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.13, r * 0.05, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    });
    ctx.restore();
  }

  /** Huy hiệu: vòng nguyệt quế + vòng vàng đôi + vương miện (+ chữ cái đầu tên hai người) */
  function crest(ctx, R, cx, cy, r, alpha, withInitials) {
    if (alpha <= 0.004) return;
    ctx.save();
    laurel(ctx, cx, cy, r * 1.14, alpha);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = goldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, r * 0.025);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.84, 0, TAU);
    ctx.stroke();
    var cw = r * 1.2;
    ctx.drawImage(R.crown, cx - cw / 2, cy - r - cw * 0.6, cw, cw * 0.72);
    if (withInitials) {
      var ini = initials(R.data);
      if (ini) K.put(ctx, R.text({ text: ini, font: R.fonts.name, size: r * 0.78, gradient: true, maxWidth: r * 1.5 }), cx, cy + r * 0.04, alpha);
    }
    ctx.restore();
  }

  /**
   * Khung tranh mạ vàng quanh phần ảnh w×h. o: { cx, cy, w, h, shape: rect | arch | oval, slot, kb, alpha, rot, scale,
   * glare (0..1 vệt sáng lướt qua mặt ảnh), pivotY (xoay quanh điểm treo phía trên) }
   */
  function gilded(ctx, R, o) {
    var u = R.u;
    var path = o.shape === 'arch' ? K.archPath : o.shape === 'oval' ? K.ellipsePath : rectPath;
    var band = Math.max(u * 0.9, Math.min(o.w, o.h) * 0.055);
    var mat = o.shape === 'oval' ? band * 0.35 : Math.max(u * 0.45, Math.min(o.w, o.h) * 0.032);
    var ow = o.w + (band + mat) * 2;
    var oh = o.h + (band + mat) * 2;
    if (o.alpha <= 0.004) return { ow: ow, oh: oh };
    ctx.save();
    ctx.translate(o.cx, o.cy);
    if (o.rot) ctx.rotate(o.rot);
    if (o.scale != null && o.scale !== 1) ctx.scale(o.scale, o.scale);
    // bóng tròn (huy chương) đậm ở giữa hơn bóng vuông → nhạt + gọn hơn, không thành vệt xám lớn
    if (o.shape === 'oval') {
      ctx.globalAlpha = clamp01(o.alpha) * 0.3;
      ctx.drawImage(R.roundShadow, -ow * 0.66, -oh * 0.66 + oh * 0.05, ow * 1.32, oh * 1.32);
    } else {
      ctx.globalAlpha = clamp01(o.alpha) * 0.5;
      ctx.drawImage(R.shadow, -ow * 0.8, -oh * 0.8 + oh * 0.045, ow * 1.6, oh * 1.6);
    }
    ctx.globalAlpha = clamp01(o.alpha);
    path(ctx, 0, 0, ow, oh);
    ctx.fillStyle = goldGradient(ctx, -ow / 2, -oh / 2, ow / 2, oh / 2);
    ctx.fill();
    // gờ nổi: chỉ sáng phía ngoài, chỉ tối ở mép trong của viền vàng
    ctx.lineWidth = Math.max(1, band * 0.16);
    ctx.strokeStyle = 'rgba(255, 246, 214, .7)';
    path(ctx, 0, 0, ow - band * 0.3, oh - band * 0.3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(92, 64, 20, .5)';
    path(ctx, 0, 0, o.w + mat * 2 + band * 0.25, o.h + mat * 2 + band * 0.25);
    ctx.stroke();
    path(ctx, 0, 0, o.w + mat * 2, o.h + mat * 2);
    ctx.fillStyle = '#fbf7ee';
    ctx.fill();
    path(ctx, 0, 0, o.w, o.h);
    ctx.save();
    ctx.clip();
    var img = R.image(o.slot.file);
    if (img) K.drawCover(ctx, img, -o.w / 2, -o.h / 2, o.w, o.h, o.kb);
    else K.drawBlank(ctx, R, -o.w / 2, -o.h / 2, o.w, o.h, o.slot);
    if (o.glare > 0 && o.glare < 1) {
      var gx = lerp(-o.w * 1.1, o.w * 1.1, easeInOut(o.glare));
      var gl = ctx.createLinearGradient(gx - o.w * 0.22, 0, gx + o.w * 0.22, 0);
      gl.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gl.addColorStop(0.5, 'rgba(255, 253, 244, .42)');
      gl.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.transform(1, 0, -0.3, 1, 0, 0);
      ctx.fillStyle = gl;
      ctx.fillRect(-o.w * 1.5, -o.h / 2, o.w * 3, o.h);
    }
    ctx.restore();
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.strokeStyle = goldGradient(ctx, -o.w / 2, -o.h / 2, o.w / 2, o.h / 2);
    path(ctx, 0, 0, o.w + u * 0.2, o.h + u * 0.2);
    ctx.stroke();
    if (o.shape === 'rect') {
      // hoa gỗ chạm ở 4 góc khung
      ctx.fillStyle = '#f6e6b4';
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
        var x = s[0] * (ow / 2 - band / 2);
        var y = s[1] * (oh / 2 - band / 2);
        ctx.beginPath();
        ctx.arc(x, y, band * 0.28, 0, TAU);
        ctx.fill();
      });
    }
    ctx.restore();
    return { ow: ow, oh: oh };
  }

  /** Dao động tắt dần của tranh treo sau khi rơi xuống */
  function swing(lt, start, amp) {
    var k = lt - start;
    return k > 0 ? amp * Math.exp(-2.3 * k) * Math.sin(k * 5.4) : 0;
  }

  function slotKb(slot, lt, dur, strength) {
    return K.kenBurns(slot.index, lt, dur, strength);
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  var LAYOUTS = {
    'chan-dung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, 0.78), W * (P ? 0.64 : 0.36), H * (P ? 0.5 : 0.58));
      var e = enter(lt, 0.1, 1.3);
      var out = leave(lt, dur, 1.0);
      var hookY = H * (P ? 0.12 : 0.15);
      var cy = H * (P ? 0.47 : 0.5);
      var drop = (1 - easeOut((lt - 0.1) / 1.1)) * -H * 0.3;
      var alpha = Math.min(1, e * 1.4) * out;
      ctx.globalAlpha = e * out * 0.85;
      var gw = Math.max(box.w, box.h) * 2.3;
      ctx.drawImage(R.spot, W / 2 - gw / 2, cy - gw / 2, gw, gw);
      ctx.save();
      ctx.translate(W / 2, hookY);
      ctx.rotate(swing(lt, 1.1, 0.05));
      var fy = cy + drop - hookY;
      var top = fy - box.h / 2 - u * 2.4;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = goldGradient(ctx, -u * 6, 0, u * 6, top);
      ctx.lineWidth = Math.max(1.5, u * 0.18);
      ctx.beginPath();
      ctx.moveTo(-box.w * 0.3, top + u);
      ctx.lineTo(0, 0);
      ctx.lineTo(box.w * 0.3, top + u);
      ctx.stroke();
      ctx.fillStyle = goldGradient(ctx, -u, -u, u, u);
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.6, 0, TAU);
      ctx.fill();
      var fr = gilded(ctx, R, { cx: 0, cy: fy, w: box.w, h: box.h, shape: 'rect', slot: slot, kb: slotKb(slot, lt, dur, 0.08), alpha: alpha });
      // bảng tên đồng dưới tranh
      var names = K.coupleNames(R.data);
      if (names) {
        var ep = enter(lt, 1.3, 1.1) * out;
        var label = R.text({ text: names, font: R.fonts.body, size: u * 1.2, weight: 600, spacing: 0.16, upper: true, color: '#4f3a12', maxWidth: box.w * 0.9 });
        var pw = label.width + u * 4;
        var ph = label.height + u * 1.8;
        var py = fy + fr.oh / 2 + u * 2.6;
        ctx.globalAlpha = ep;
        K.roundRectPath(ctx, -pw / 2, py - ph / 2, pw, ph, u * 0.5);
        ctx.fillStyle = goldGradient(ctx, -pw / 2, py - ph / 2, pw / 2, py + ph / 2);
        ctx.fill();
        K.put(ctx, label, 0, py, ep);
      }
      ctx.restore();
    },

    'man-nhung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.1);
      if (out <= 0.004) return;
      ctx.save();
      ctx.globalAlpha = out;
      if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.1));
      else K.drawBlank(ctx, R, 0, 0, W, H, slot);
      ctx.drawImage(R.vignette, 0, 0);
      drawCurtains(ctx, R, clamp01((lt - 0.25) / 2.1), lt * 0.8);
      ctx.drawImage(R.valance, 0, 0);
      ctx.restore();
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.8, 1.4);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.4 : 5), gradient: true, maxWidth: W * 0.72 });
        K.put(ctx, cap, W / 2, H * (P ? 0.88 : 0.865), en * out, (1 - en) * u * 1.4);
      }
    },

    'guong-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var mw = W * (P ? 0.35 : 0.22);
      var mh = H * (P ? 0.46 : 0.62);
      var gap = u * (P ? 5.5 : 9);
      // đèn tường giữa hai gương
      var es = enter(lt, 0.4, 1.4) * leave(lt, dur, 0.9);
      ctx.globalAlpha = es * (0.75 + 0.08 * Math.sin(lt * 3));
      var sg = u * 16;
      ctx.drawImage(R.spot, W / 2 - sg / 2, H * 0.36 - sg / 2, sg, sg);
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var e = enter(lt, 0.15 + i * 0.3, 1.3);
        var out = leave(lt, dur, 0.9, (n - 1 - i) * 0.12);
        gilded(ctx, R, {
          cx: W / 2 + sign * (mw / 2 + gap / 2 + u * 1.6), cy: H * 0.52 + (1 - e) * u * 3, w: mw, h: mh, shape: 'arch',
          slot: slot, kb: slotKb(slot, lt, dur, 0.08), alpha: Math.min(1, e * 1.3) * out, scale: lerp(0.95, 1, e),
          glare: (lt - 1.5 - i * 0.3) / 1.7
        });
      });
    },

    'phong-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var main = s.slots[0];
      var sides = s.slots.slice(1);
      var mb = K.fit(K.aspectFor(main.photo, 0.8), W * (P ? 0.62 : 0.32), H * (P ? 0.36 : 0.56));
      var mcx = W / 2;
      var mcy = H * (P ? 0.35 : 0.5);
      var ow = P ? W * 0.3 : H * 0.25;
      var oh = ow * 1.28;
      var spots = P ? [[0.28, 0.74], [0.72, 0.74]] : [[0.19, 0.54], [0.81, 0.54]];
      var ec = enter(lt, 0.9, 1.2) * leave(lt, dur, 0.9);
      // dây xích vàng nối huy chương với tranh giữa
      if (ec > 0.01) {
        ctx.save();
        ctx.globalAlpha = ec * 0.8;
        ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
        ctx.lineWidth = Math.max(1, u * 0.16);
        if (ctx.setLineDash) ctx.setLineDash([u * 0.5, u * 0.45]);
        sides.forEach(function (slot, i) {
          var sx = W * spots[i][0];
          var sy = H * spots[i][1] - oh / 2 - u * 1.4;
          var tx = mcx + (i ? 1 : -1) * mb.w * 0.36;
          // ngang: xích vắt từ đỉnh huy chương lên đỉnh tranh; dọc (huy chương nằm dưới): nối vào cạnh dưới tranh
          var ty = P ? mcy + mb.h / 2 + u * 2 : mcy - mb.h / 2 - u * 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo((sx + tx) / 2, P ? (sy + ty) / 2 : Math.min(sy, ty) - u * 6, tx, ty);
          ctx.stroke();
        });
        ctx.restore();
      }
      sides.forEach(function (slot, i) {
        var sign = i ? 1 : -1;
        var e = enter(lt, 0.2 + i * 0.25, 1.3);
        var out = leave(lt, dur, 0.9, 0.12);
        gilded(ctx, R, {
          cx: W * spots[i][0] + (1 - e) * sign * u * 10, cy: H * spots[i][1], w: ow, h: oh, shape: 'oval',
          slot: slot, kb: slotKb(slot, lt, dur, 0.07), alpha: Math.min(1, e * 1.4) * out
        });
      });
      var em = enter(lt, 0.55, 1.3);
      gilded(ctx, R, {
        cx: mcx, cy: mcy + (1 - em) * u * 3, w: mb.w, h: mb.h, shape: 'rect', slot: main,
        kb: slotKb(main, lt, dur, 0.09), alpha: Math.min(1, em * 1.4) * leave(lt, dur, 1.0), scale: lerp(0.9, 1, em)
      });
    },

    'huy-chuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var spots = P ? [[0.3, 0.3], [0.7, 0.3], [0.3, 0.69], [0.7, 0.69]] : [[0.3, 0.29], [0.7, 0.29], [0.3, 0.72], [0.7, 0.72]];
      var mw = P ? W * 0.32 : H * 0.25;
      var mh = mw * 1.25;
      var out = leave(lt, dur, 1.0);
      crest(ctx, R, W / 2, H * 0.505, u * (P ? 4.6 : 4), enter(lt, 0.2, 1.2) * out, true);
      s.slots.forEach(function (slot, i) {
        var delay = 0.35 + i * 0.28;
        var k = (lt - delay) / 0.9;
        var e = clamp01(k);
        var cx = W * spots[i][0];
        var cy = H * spots[i][1];
        var fr = gilded(ctx, R, {
          cx: cx, cy: cy, w: mw, h: mh, shape: 'oval', slot: slot, kb: slotKb(slot, lt, dur, 0.07),
          alpha: Math.min(1, e * 2) * out, scale: lerp(0.4, 1, easeOutBack(k))
        });
        if (e > 0 && fr) {
          ctx.globalAlpha = Math.min(1, e * 2) * out;
          beads(ctx, cx, cy, fr.ow / 2 + u * 0.9, fr.oh / 2 + u * 0.9, 40, u * 0.2, '#cfae62');
          // vệt loé sáng chạy quanh vòng vàng
          var a = lt * 1.6 + i * 1.7;
          ctx.strokeStyle = 'rgba(255, 250, 226, .9)';
          ctx.lineWidth = Math.max(1.5, u * 0.35);
          ctx.beginPath();
          ctx.ellipse(cx, cy, fr.ow / 2 - u * 0.4, fr.oh / 2 - u * 0.4, 0, a, a + 0.55);
          ctx.stroke();
        }
      });
    },

    'sanh-lon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var big = s.slots[0];
      var small = s.slots.slice(1);
      var spots = P ? [[0.29, 0.64], [0.71, 0.64], [0.29, 0.85], [0.71, 0.85]] : [[0.19, 0.3], [0.81, 0.3], [0.19, 0.71], [0.81, 0.71]];
      var sw = P ? W * 0.34 : W * 0.16;
      var sh = P ? H * 0.15 : H * 0.28;
      var out = leave(lt, dur, 1.0);
      small.forEach(function (slot, i) {
        var delay = 0.7 + i * 0.3;
        var e = enter(lt, delay, 1.0);
        var b = K.fit(K.aspectFor(slot.photo, P ? 1.3 : 1), sw, sh);
        gilded(ctx, R, {
          cx: W * spots[i][0], cy: H * spots[i][1] - (1 - e) * u * 7, w: b.w, h: b.h, shape: 'rect', slot: slot,
          kb: slotKb(slot, lt, dur, 0.06), alpha: Math.min(1, e * 1.5) * out, rot: swing(lt, delay + 0.6, 0.04)
        });
      });
      var bb = K.fit(K.aspectFor(big.photo, P ? 1.1 : 0.8), W * (P ? 0.62 : 0.32), H * (P ? 0.36 : 0.62));
      var eb = enter(lt, 0.15, 1.3);
      gilded(ctx, R, {
        cx: W / 2, cy: H * (P ? 0.3 : 0.5) + (1 - eb) * u * 4, w: bb.w, h: bb.h, shape: 'rect', slot: big,
        kb: slotKb(big, lt, dur, 0.09), alpha: Math.min(1, eb * 1.4) * out, scale: lerp(0.92, 1, eb)
      });
    }
  };

  K.define('hoang-gia', {
    ink: '#3b3022',
    inkSoft: '#7a6951',
    accent: '#b08a45',
    accentDeep: '#8a6526',
    line: '176, 138, 69',
    metal: [[0, '#6f4f17'], [0.42, '#b3873a'], [0.6, '#dcbc72'], [1, '#7f5c1e']],
    shine: '255, 250, 230',
    textGlow: 'rgba(255, 252, 240, .9)',
    bodyScale: 0.9,
    paper: '#fffdf8',
    paperStroke: 'rgba(140, 105, 40, .28)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.strokeStyle = 'rgba(184, 142, 62, .75)';
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
    },
    blank: '#f1ebe0',
    blankLine: '176, 138, 69',
    blankText: '150, 115, 55',
    blankLabel: '140, 118, 88',
    shadow: 'rgba(90, 70, 35, .5)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'oval',
    vignette: '250, 246, 238',
    wash: '251, 248, 241',
    layouts: LAYOUTS,

    portraitDecor: function (ctx, R, cx, cy, w, h) {
      var u = R.u;
      ctx.strokeStyle = goldGradient(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      ctx.lineWidth = Math.max(2, u * 0.5);
      K.ellipsePath(ctx, cx, cy, w + u * 0.25, h + u * 0.25);
      ctx.stroke();
      beads(ctx, cx, cy, w / 2 + u * 1.5, h / 2 + u * 1.5, 44, u * 0.22, '#cfae62');
      var cw = w * 0.36;
      ctx.drawImage(R.crown, cx - cw / 2, cy - h / 2 - cw * 0.66, cw, cw * 0.72);
    },

    setup: function (R) {
      R.crown = buildCrown(256);
      R.glint = buildGlint(64);
      R.dust = K.radialSprite(32, [[0, 'rgba(224, 186, 104, 1)'], [0.45, 'rgba(210, 170, 90, .5)'], [1, 'rgba(210, 170, 90, 0)']]);
      R.spot = K.radialSprite(512, [[0, 'rgba(255, 246, 220, .95)'], [0.5, 'rgba(255, 241, 208, .38)'], [1, 'rgba(255, 241, 208, 0)']]);
    },

    layout: function (R) {
      R.marble = buildMarble(R);
      R.curtain = buildCurtain(R);
      R.valance = buildValance(R);
      R.frameImg = buildFrame(R);
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.marble, 0, 0);
      // pha lê đèn chùm loé sáng
      for (var i = 0; i < 20; i++) {
        var tw = Math.pow(Math.max(0, Math.sin(wall * (0.9 + hash(i * 1.9) * 1.4) + i * 2.3)), 14);
        if (tw < 0.03) continue;
        var gs = u * (1.6 + hash(i * 4.1) * 1.8) * tw;
        ctx.globalAlpha = tw * 0.9;
        ctx.drawImage(R.glint, W * (0.08 + hash(i * 2.1) * 0.84) - gs, H * (0.1 + hash(i * 6.4) * 0.42) - gs, gs * 2, gs * 2);
      }
      // bụi vàng rơi chậm
      for (var d = 0; d < 34; d++) {
        var speed = 0.012 + hash(d * 1.7) * 0.02;
        var y = ((hash(d * 3.3) + wall * speed) % 1.1) * H - H * 0.05;
        var x = hash(d * 4.3) * W + Math.sin(wall * 0.5 + d) * u * 1.6;
        var ds = u * (0.25 + hash(d * 9.1) * 0.45);
        ctx.globalAlpha = 0.3 + hash(d * 5.2) * 0.4;
        ctx.drawImage(R.dust, x - ds, y - ds, ds * 2, ds * 2);
      }
      ctx.globalAlpha = 1;
      // rèm: khép kín đầu cảnh mở đầu rồi vén dần sang hai bên
      var open = 1;
      var tl = R.tl;
      if (tl && tl.scenes.length) {
        var k = tl.scenes.length - 1;
        while (k > 0 && t < tl.scenes[k].start) k--;
        if (tl.scenes[k].id === 'opening') open = clamp01((t - tl.scenes[k].start - 0.3) / CURTAIN_OPEN);
      }
      drawCurtains(ctx, R, open, wall * 0.7);
      ctx.drawImage(R.valance, 0, 0);
    },

    decorate: {
      opening: function (ctx, R, s, lt, dur) {
        var P = R.portrait;
        crest(ctx, R, R.W / 2, R.H * (P ? 0.19 : 0.125), R.u * (P ? 4.8 : 3.6), enter(lt, 0.9, 1.5) * leave(lt, dur, 1.1), true);
      },
      thanks: function (ctx, R, s, lt, dur) {
        var P = R.portrait;
        crest(ctx, R, R.W / 2, R.H * (P ? 0.21 : 0.15), R.u * (P ? 4.2 : 3.4), enter(lt, 0.5, 1.4) * leave(lt, dur, 1.3), true);
      }
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.frameImg, 0, 0);
    }
  });
})(window);
