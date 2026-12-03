/*
 * Mẫu slide ảnh "Thánh đường" (thanh-duong) — hôn lễ Công giáo trong nhà thờ lung linh ánh nến.
 * Nền: vòm cuốn gothic, cửa sổ hoa hồng kính màu phía trên, các dải sáng màu xuyên xuống, bụi sáng, hàng nến lung linh,
 * bồ câu trắng bay ngang ở cảnh mở đầu và lời cảm ơn. Chân dung cô dâu chú rể: ô cửa vòm nhọn viền kính màu.
 * Bố cục ảnh riêng (khớp 'layouts' của thanh-duong trong lib/album.php):
 *   cua-kinh (1)      ảnh trong ô cửa vòm nhọn viền kính ghép màu, sáng dần từ trên xuống
 *   anh-sang (1)      ảnh tràn màn hình lộ ra theo hình vòm nhọn lớn dần, có dải sáng chiếu xuống
 *   hai-cua (2)       hai ô cửa vòm nhọn cạnh nhau
 *   bo-ba (3)         tranh bộ ba kiểu bàn thờ: tấm giữa + hai cánh bên mở ra như cánh cửa
 *   gian-giua (4)     gian giữa thánh đường: thảm đỏ dẫn vào, 4 ảnh trên hai vách theo phối cảnh, máy quay tiến chậm
 *   hoa-hong(-5) (6/5) cửa sổ hoa hồng: các ảnh tròn viền kính màu xoay chậm quanh hoa hồng giữa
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

  var GLASS = ['#a01d35', '#1d4f9e', '#2a7d5f', '#d8962a', '#6b3fa0', '#c23b4f', '#2c69b8', '#e0b43c'];
  var GOLD = [[0, '#fff1c9'], [0.4, '#e0b866'], [0.62, '#fff0c2'], [1, '#b58637']];
  var VERSE = 'Điều gì Thiên Chúa đã kết hợp, loài người không được phân ly';
  var VERSE_REF = 'Mt 19,6';

  function goldGradient(g, x0, y0, x1, y1) {
    var grad = g.createLinearGradient(x0, y0, x1, y1);
    GOLD.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    return grad;
  }

  // ── Đường viền (không beginPath — ghép nhiều hình trong 1 path để tô evenodd) ──
  function lancetSub(g, cx, cy, w, h) {
    var x0 = cx - w / 2;
    var x1 = cx + w / 2;
    var y1 = cy + h / 2;
    var ys = cy - h / 2 + w * 0.866;
    g.moveTo(x0, y1);
    g.lineTo(x0, ys);
    g.arc(x1, ys, w, Math.PI, Math.PI * 4 / 3);
    g.arc(x0, ys, w, -Math.PI / 3, 0);
    g.lineTo(x1, y1);
    g.closePath();
  }

  function circleSub(g, cx, cy, w) {
    g.moveTo(cx + w / 2, cy);
    g.arc(cx, cy, w / 2, 0, TAU);
    g.closePath();
  }

  /** Cửa sổ vòm nhọn cao tối đa maxH, rộng tối đa maxW, tỉ lệ cao/rộng ratio */
  function lancetBox(maxW, maxH, ratio) {
    var w = Math.min(maxW, maxH / ratio);
    return { w: w, h: w * ratio };
  }

  function sceneAt(R, t) {
    var tl = R.tl;
    if (!tl || !tl.scenes.length) return null;
    var i = tl.scenes.length - 1;
    while (i > 0 && t < tl.scenes[i].start) i--;
    return tl.scenes[i];
  }

  // ── Hình vẽ sẵn ─────────────────────────────────────────────────────────
  /** Kính ghép màu lát gạch: mỗi ô vuông chia 2 tam giác màu, sáng ở giữa, chì đen viền */
  function buildGlassTile(size) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var n = 8;
    var cell = size / n;
    g.fillStyle = '#140f1c';
    g.fillRect(0, 0, size, size);
    for (var gy = 0; gy < n; gy++) {
      for (var gx = 0; gx < n; gx++) {
        var x = gx * cell;
        var y = gy * cell;
        var diag = hash(gx * 7.1 + gy * 3.3 + 1) < 0.5;
        var tris = diag
          ? [[[x, y], [x + cell, y], [x, y + cell]], [[x + cell, y], [x + cell, y + cell], [x, y + cell]]]
          : [[[x, y], [x + cell, y], [x + cell, y + cell]], [[x, y], [x + cell, y + cell], [x, y + cell]]];
        tris.forEach(function (p, k) {
          var col = GLASS[Math.floor(hash(gx * 13.7 + gy * 5.1 + k * 2.9) * GLASS.length)];
          var mx = (p[0][0] + p[1][0] + p[2][0]) / 3;
          var my = (p[0][1] + p[1][1] + p[2][1]) / 3;
          var rg = g.createRadialGradient(mx, my, 0, mx, my, cell * 0.7);
          rg.addColorStop(0, 'rgba(255, 244, 220, .85)');
          rg.addColorStop(0.25, col);
          rg.addColorStop(1, shade(col, 0.55));
          g.fillStyle = rg;
          g.beginPath();
          g.moveTo(p[0][0], p[0][1]);
          g.lineTo(p[1][0], p[1][1]);
          g.lineTo(p[2][0], p[2][1]);
          g.closePath();
          g.fill();
          g.strokeStyle = '#120d18';
          g.lineWidth = size * 0.012;
          g.stroke();
        });
      }
    }
    return c;
  }

  function shade(hex, k) {
    var v = parseInt(hex.slice(1), 16);
    return 'rgb(' + Math.round(((v >> 16) & 255) * k) + ',' + Math.round(((v >> 8) & 255) * k) + ',' + Math.round((v & 255) * k) + ')';
  }

  /** Cửa sổ hoa hồng bán kính r: vành đá, 12 cánh vòm nhọn, 6 vòng tròn, tâm hoa 4 cánh, chì viền */
  function buildRose(r) {
    var s = Math.ceil(r * 2 + 8);
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    var m = s / 2;
    g.fillStyle = '#231d36';
    g.beginPath();
    g.arc(m, m, r, 0, TAU);
    g.fill();
    var glassFill = function (x, y, rad, col) {
      var rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, 'rgba(255, 246, 225, .95)');
      rg.addColorStop(0.3, col);
      rg.addColorStop(1, shade(col, 0.5));
      return rg;
    };
    g.lineJoin = 'round';
    for (var i = 0; i < 12; i++) {
      g.save();
      g.translate(m, m);
      g.rotate((i / 12) * TAU);
      g.beginPath();
      lancetSub(g, 0, -r * 0.62, r * 0.25, r * 0.6);
      g.fillStyle = glassFill(0, -r * 0.6, r * 0.34, GLASS[i % GLASS.length]);
      g.fill();
      g.strokeStyle = '#120d18';
      g.lineWidth = r * 0.025;
      g.stroke();
      g.restore();
    }
    for (var j = 0; j < 6; j++) {
      var a = (j / 6) * TAU + TAU / 12;
      var x = m + Math.cos(a) * r * 0.27;
      var y = m + Math.sin(a) * r * 0.27;
      g.beginPath();
      g.arc(x, y, r * 0.1, 0, TAU);
      g.fillStyle = glassFill(x, y, r * 0.12, GLASS[(j * 3 + 1) % GLASS.length]);
      g.fill();
      g.strokeStyle = '#120d18';
      g.lineWidth = r * 0.02;
      g.stroke();
    }
    g.beginPath();
    for (var p = 0; p < 4; p++) {
      var pa = (p / 4) * TAU;
      g.moveTo(m + Math.cos(pa) * r * 0.13 + r * 0.075, m + Math.sin(pa) * r * 0.13);
      g.arc(m + Math.cos(pa) * r * 0.13, m + Math.sin(pa) * r * 0.13, r * 0.075, 0, TAU);
    }
    g.fillStyle = glassFill(m, m, r * 0.2, '#e0b43c');
    g.fill();
    g.strokeStyle = '#d9b36a';
    g.lineWidth = r * 0.018;
    [1, 0.4].forEach(function (k) {
      g.beginPath();
      g.arc(m, m, r * k - g.lineWidth, 0, TAU);
      g.stroke();
    });
    return c;
  }

  /** Dải sáng hình nêm: hẹp ở đỉnh, rộng và mờ dần xuống dưới */
  function buildRay(tint) {
    var w = 256;
    var h = 1024;
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    for (var k = 0; k < 4; k++) {
      var spread = 1 - k * 0.2;
      var grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(' + tint + ', .16)');
      grad.addColorStop(0.6, 'rgba(' + tint + ', .06)');
      grad.addColorStop(1, 'rgba(' + tint + ', 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(w / 2 - 6 * spread, 0);
      g.lineTo(w / 2 + 6 * spread, 0);
      g.lineTo(w / 2 + (w / 2) * spread, h);
      g.lineTo(w / 2 - (w / 2) * spread, h);
      g.closePath();
      g.fill();
    }
    return c;
  }

  function buildFlame(size) {
    var c = K.makeCanvas(size, size * 2);
    var g = c.getContext('2d');
    var cx = size / 2;
    var grad = g.createRadialGradient(cx, size * 1.3, 0, cx, size * 1.1, size * 0.9);
    grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
    grad.addColorStop(0.35, 'rgba(255, 214, 120, .95)');
    grad.addColorStop(0.75, 'rgba(255, 140, 50, .6)');
    grad.addColorStop(1, 'rgba(255, 110, 30, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx, size * 0.1);
    g.bezierCurveTo(cx + size * 0.45, size * 0.9, cx + size * 0.38, size * 1.85, cx, size * 1.9);
    g.bezierCurveTo(cx - size * 0.38, size * 1.85, cx - size * 0.45, size * 0.9, cx, size * 0.1);
    g.fill();
    return c;
  }

  /** Nền: tường tối, hàng vòm nhọn, gân vòm, ánh nến ấm dưới chân */
  function buildNave(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#15183a');
    bg.addColorStop(0.55, '#1c1a3a');
    bg.addColorStop(1, '#2b1d2f');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    var warm = g.createRadialGradient(W / 2, H * 1.08, 0, W / 2, H * 1.08, Math.max(W, H) * 0.75);
    warm.addColorStop(0, 'rgba(255, 170, 90, .22)');
    warm.addColorStop(1, 'rgba(255, 170, 90, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, W, H);
    var bays = P ? 3 : 5;
    var bw = W / bays;
    var col = bw * 0.13;
    var openH = H * (P ? 0.58 : 0.7);
    g.beginPath();
    g.rect(0, 0, W, H);
    for (var i = 0; i < bays; i++) {
      var ow = bw - col;
      lancetSub(g, i * bw + bw / 2, H - openH / 2, ow, openH);
    }
    // tường tối mờ dần lên phía trên (không có mép cắt ngang)
    var wallShade = g.createLinearGradient(0, 0, 0, H * 0.45);
    wallShade.addColorStop(0, 'rgba(7, 7, 20, 0)');
    wallShade.addColorStop(1, 'rgba(7, 7, 20, .55)');
    g.fillStyle = wallShade;
    g.fill('evenodd');
    g.strokeStyle = 'rgba(240, 190, 120, .09)';
    g.lineWidth = Math.max(1, u * 0.2);
    for (var j = 0; j < bays; j++) {
      g.beginPath();
      lancetSub(g, j * bw + bw / 2, H - openH / 2, bw - col, openH);
      g.stroke();
    }
    // gân vòm hội tụ về giữa phía trên
    g.strokeStyle = 'rgba(200, 180, 150, .07)';
    g.lineWidth = Math.max(1, u * 0.25);
    for (var k = 0; k <= bays; k++) {
      g.beginPath();
      g.moveTo(k * bw, H * 0.18);
      g.quadraticCurveTo(k * bw + (W / 2 - k * bw) * 0.3, -H * 0.05, W / 2, -H * 0.02);
      g.stroke();
    }
    var floor = g.createLinearGradient(0, H * 0.84, 0, H);
    floor.addColorStop(0, 'rgba(0, 0, 0, 0)');
    floor.addColorStop(1, 'rgba(0, 0, 0, .35)');
    g.fillStyle = floor;
    g.fillRect(0, H * 0.84, W, H * 0.16);
    return c;
  }

  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.6;
    g.strokeStyle = 'rgba(227, 189, 114, .55)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.strokeRect(m, m, W - m * 2, H - m * 2);
    g.strokeStyle = 'rgba(227, 189, 114, .3)';
    g.strokeRect(m + u * 0.55, m + u * 0.55, W - (m + u * 0.55) * 2, H - (m + u * 0.55) * 2);
    // bông hoa 4 thuỳ ở góc
    g.fillStyle = 'rgba(234, 200, 128, .8)';
    [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(function (p) {
      for (var i = 0; i < 4; i++) {
        var a = (i / 4) * TAU + TAU / 8;
        g.beginPath();
        g.arc(p[0] + Math.cos(a) * u * 0.55, p[1] + Math.sin(a) * u * 0.55, u * 0.42, 0, TAU);
        g.fill();
      }
    });
    // thánh giá nhỏ giữa cạnh dưới
    var cx = W / 2;
    var cy = H - m;
    g.fillStyle = '#e8c681';
    g.fillRect(cx - u * 0.18, cy - u * 1.9, u * 0.36, u * 2.8);
    g.fillRect(cx - u * 0.9, cy - u * 1.25, u * 1.8, u * 0.34);
    return c;
  }

  // ── Vẽ theo khung hình ──────────────────────────────────────────────────
  function patternFor(ctx, R) {
    if (R.patternCtx !== ctx) {
      R.patternCtx = ctx;
      R.pattern = ctx.createPattern(R.glassTile, 'repeat');
    }
    return R.pattern;
  }

  /** Viền kính ghép màu quanh 1 hình (sub: lancetSub | circleSub), dày band, phát sáng nhẹ phía sau */
  function glassFrame(ctx, R, sub, cx, cy, w, h, band, alpha) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    ctx.globalCompositeOperation = 'lighter';
    var gs = Math.max(w, h) * 1.9;
    ctx.drawImage(R.halo, cx - gs / 2, cy - gs / 2, gs, gs);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    sub(ctx, cx, cy, w + band * 2, h + band * 2);
    sub(ctx, cx, cy, w, h);
    ctx.fillStyle = patternFor(ctx, R);
    ctx.fill('evenodd');
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.strokeStyle = '#120d18';
    ctx.stroke();
    ctx.beginPath();
    sub(ctx, cx, cy, w + band * 2 + u * 0.5, h + band * 2 + u * 0.5);
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.strokeStyle = goldGradient(ctx, cx - w, cy - h, cx + w, cy + h);
    ctx.stroke();
    ctx.restore();
  }

  /** Ảnh cắt theo hình sub; reveal (0..1) = phần ảnh đã sáng lên tính từ đỉnh xuống */
  function photoIn(ctx, R, sub, slot, cx, cy, w, h, kb, alpha, reveal) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    sub(ctx, cx, cy, w, h);
    ctx.clip();
    if (reveal != null && reveal < 1) {
      ctx.beginPath();
      ctx.rect(cx - w, cy - h / 2 - 2, w * 2, h * reveal + 2);
      ctx.clip();
    }
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, cx - w / 2, cy - h / 2, w, h, kb);
    else K.drawBlank(ctx, R, cx - w / 2, cy - h / 2, w, h, slot);
    ctx.restore();
    if (reveal != null && reveal > 0 && reveal < 1) {
      ctx.save();
      ctx.globalAlpha = alpha * (1 - reveal);
      ctx.globalCompositeOperation = 'lighter';
      var lw = w * 1.4;
      ctx.drawImage(R.halo, cx - lw / 2, cy - h / 2 + h * reveal - lw * 0.12, lw, lw * 0.24);
      ctx.restore();
    }
  }

  function coverCrop(img, w, h) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var s = Math.max(w / iw, h / ih);
    var sw = Math.min(iw, w / s);
    var sh = Math.min(ih, h / s);
    return { sx: (iw - sw) / 2, sy: (ih - sh) / 2, sw: sw, sh: sh };
  }

  /**
   * Ảnh trên mặt phẳng phối cảnh (vách gian giữa): cạnh trái x=xL cao topL..botL, cạnh phải x=xR cao topR..botR.
   * Vẽ theo dải dọc, toạ độ ảnh nội suy đúng phối cảnh (tuyến tính theo 1/z ~ chiều cao cạnh).
   */
  function perspectivePanel(ctx, R, slot, xL, xR, topL, botL, topR, botR, alpha) {
    if (alpha <= 0.004) return;
    var u = R.u;
    var hL = botL - topL;
    var hR = botR - topR;
    ctx.save();
    ctx.globalAlpha = alpha;
    var img = smallCopy(R, slot.file, Math.max(hL, hR));
    if (img) {
      var crop = coverCrop(img, Math.abs(xR - xL) * 1.6, (hL + hR) / 2);
      // dải hẹp ~3,5px: mép nội dung ảnh (đường chân trời, dáng người) không bị bậc thang
      var n = Math.max(8, Math.min(120, Math.ceil(Math.abs(xR - xL) / 3.5)));
      for (var i = 0; i < n; i++) {
        var t0 = i / n;
        var t1 = (i + 1) / n;
        var s0 = (t0 * hR) / ((1 - t0) * hL + t0 * hR);
        var s1 = (t1 * hR) / ((1 - t1) * hL + t1 * hR);
        var xa = lerp(xL, xR, t0);
        var xb = lerp(xL, xR, t1);
        var tm = (t0 + t1) / 2;
        var top = lerp(topL, topR, tm);
        var bot = lerp(botL, botR, tm);
        var sx = xL < xR ? s0 : 1 - s1;
        var sw = Math.abs(s1 - s0);
        ctx.drawImage(img, crop.sx + sx * crop.sw, crop.sy, Math.max(1, sw * crop.sw), crop.sh, Math.min(xa, xb), top, Math.abs(xb - xa) + 0.8, bot - top);
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(xL, topL);
      ctx.lineTo(xR, topR);
      ctx.lineTo(xR, botR);
      ctx.lineTo(xL, botL);
      ctx.closePath();
      ctx.fillStyle = R.T.blank;
      ctx.fill();
      var bw = Math.abs(xR - xL) * 0.7;
      var bh = Math.min(hL, hR) * 0.6;
      K.drawBlank(ctx, R, (xL + xR) / 2 - bw / 2, (topL + botL + topR + botR) / 4 - bh / 2, bw, bh, slot);
    }
    // khung vàng + vòm nhọn phía trên theo cùng phối cảnh
    ctx.strokeStyle = goldGradient(ctx, xL, topL, xR, botR);
    ctx.lineWidth = Math.max(1.5, u * 0.35 * Math.max(hL, hR) / (H0(R)));
    ctx.beginPath();
    ctx.moveTo(xL, topL);
    ctx.lineTo(xR, topR);
    ctx.lineTo(xR, botR);
    ctx.lineTo(xL, botL);
    ctx.closePath();
    ctx.stroke();
    var apexX = (xL + xR) / 2;
    var apexY = Math.max(R.H * 0.05, Math.min(topL, topR) - Math.abs(xR - xL) * 0.32);
    // vòm nhọn phía trên ảnh: ô kính màu (không có khoảng tối trống)
    ctx.beginPath();
    ctx.moveTo(xL, topL);
    ctx.quadraticCurveTo(xL, lerp(topL, apexY, 0.6), apexX, apexY);
    ctx.quadraticCurveTo(xR, lerp(topR, apexY, 0.6), xR, topR);
    ctx.closePath();
    ctx.fillStyle = patternFor(ctx, R);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function H0(R) {
    return R.H * 0.7;
  }

  /**
   * Bản thu nhỏ của ảnh (cạnh dài ~ cỡ hiển thị lớn nhất, làm tròn lên bậc 256px) — vẽ theo dải dọc từ ảnh gốc 1920px
   * rất nặng khi canvas chạy phần mềm. Ảnh chưa tải xong thì trả null, lần sau tạo lại.
   */
  function smallCopy(R, file, size) {
    var img = R.image(file);
    if (!img) return null;
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;
    var target = Math.min(Math.max(iw, ih), Math.ceil((size * 1.4) / 256) * 256);
    var key = file + '@' + target;
    var cache = R.smallCache || (R.smallCache = {});
    var hit = cache[key];
    if (hit && hit.src === img) return hit.canvas;
    var k = target / Math.max(iw, ih);
    var c = K.makeCanvas(Math.max(1, Math.round(iw * k)), Math.max(1, Math.round(ih * k)));
    var g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    cache[key] = { src: img, canvas: c };
    return c;
  }

  function dove(ctx, x, y, s, flap, alpha, dir) {
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#fbf8f2';
    var wing = Math.sin(flap) * s * 0.9;
    // cánh xa
    ctx.fillStyle = '#d9d6de';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.5 - wing * 0.6, s * 0.55, -s * 0.35 - wing);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.1, s * 0.2, s * 0.02);
    ctx.fill();
    ctx.fillStyle = '#fbf8f2';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.42, s * 0.16, -0.12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.42, -s * 0.1, s * 0.1, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, 0);
    ctx.lineTo(-s * 0.7, -s * 0.12);
    ctx.lineTo(-s * 0.66, s * 0.12);
    ctx.closePath();
    ctx.fill();
    // cánh gần
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 0.02);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.6 - wing * 0.7, s * 0.35, -s * 0.5 - wing * 1.15);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.12, s * 0.15, s * 0.04);
    ctx.fill();
    ctx.fillStyle = '#e6a84a';
    ctx.beginPath();
    ctx.moveTo(s * 0.51, -s * 0.12);
    ctx.lineTo(s * 0.62, -s * 0.08);
    ctx.lineTo(s * 0.5, -s * 0.05);
    ctx.fill();
    ctx.restore();
  }

  /** Bồ câu bay ngang màn hình trong cảnh mở đầu / lời cảm ơn */
  function flock(ctx, R, lt) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    for (var i = 0; i < 3; i++) {
      var k = (lt - 0.6 - i * 0.45) / (P ? 5.2 : 6.5);
      if (k <= 0 || k >= 1) continue;
      var x = lerp(-W * 0.12, W * 1.12, k);
      var y = H * (P ? 0.26 + i * 0.035 : 0.2 + i * 0.05) + Math.sin(k * TAU * 1.5 + i) * u * 1.5 - k * u * 4;
      var a = Math.min(1, k * 8, (1 - k) * 8);
      dove(ctx, x, y, u * (P ? 3.2 : 2.8) * (1 - i * 0.15), lt * 10 + i * 1.7, a, 1);
    }
  }

  // ── Bố cục phần ảnh ────────────────────────────────────────────────────
  function rose(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var n = s.slots.length;
    var cx = W / 2;
    var cy = H * (P ? 0.53 : 0.565);
    var ring = Math.min(W, H) * (P ? 0.3 : 0.255);
    // bán kính ảnh tròn: các ô cạnh nhau cách nhau 2·ring·sin(π/n) — chừa khe cho viền kính
    var mr = Math.min(ring * Math.sin(Math.PI / n) * 0.76, ring * 0.42);
    var out = leave(lt, dur, 1.0);
    var spin = lt * 0.09;
    var ec = enter(lt, 0.1, 1.4) * out;
    // tia chì nối tâm với các ô ảnh + vành ngoài
    ctx.save();
    ctx.globalAlpha = ec * 0.7;
    ctx.strokeStyle = goldGradient(ctx, cx - ring, cy - ring, cx + ring, cy + ring);
    ctx.lineWidth = Math.max(1, u * 0.18);
    ctx.beginPath();
    ctx.arc(cx, cy, ring + mr + u * 2.2, 0, TAU);
    ctx.stroke();
    for (var i = 0; i < n; i++) {
      var a = spin + (i / n) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * ring * 0.34, cy + Math.sin(a) * ring * 0.34);
      ctx.lineTo(cx + Math.cos(a) * (ring - mr), cy + Math.sin(a) * (ring - mr));
      ctx.stroke();
    }
    ctx.restore();
    var core = ring * 0.62;
    ctx.save();
    ctx.globalAlpha = ec;
    ctx.translate(cx, cy);
    ctx.rotate(spin);
    ctx.drawImage(R.roseSmall, -core, -core, core * 2, core * 2);
    ctx.restore();
    s.slots.forEach(function (slot, j) {
      var a = spin + (j / n) * TAU - Math.PI / 2;
      var x = cx + Math.cos(a) * ring;
      var y = cy + Math.sin(a) * ring;
      var e = enter(lt, 0.35 + j * 0.22, 1.0);
      var alpha = Math.min(1, e * 1.4) * out;
      var d = mr * 2 * lerp(0.6, 1, easeOut((lt - 0.35 - j * 0.22) / 0.8));
      glassFrame(ctx, R, circleSub, x, y, d, d, u * 1.3, alpha);
      photoIn(ctx, R, circleSub, slot, x, y, d, d, K.kenBurns(slot.index, lt, dur, 0.06), alpha);
    });
  }

  var LAYOUTS = {
    'cua-kinh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = lancetBox(W * (P ? 0.6 : 0.3), H * (P ? 0.62 : 0.68), 1.62);
      var cy = H * (P ? 0.53 : 0.54);
      var out = leave(lt, dur, 1.0);
      var e = enter(lt, 0.1, 1.2);
      glassFrame(ctx, R, lancetSub, W / 2, cy, box.w, box.h, u * 2.4, Math.min(1, e * 1.5) * out);
      photoIn(ctx, R, lancetSub, slot, W / 2, cy, box.w, box.h, K.kenBurns(slot.index, lt, dur, 0.08), out, easeInOut((lt - 0.4) / 1.6));
    },

    'hai-cua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var box = lancetBox(W * (P ? 0.33 : 0.22), H * (P ? 0.5 : 0.66), P ? 1.9 : 1.7);
      var gap = u * (P ? 5 : 9);
      s.slots.forEach(function (slot, i) {
        var sign = n === 1 ? 0 : i ? 1 : -1;
        var cx = W / 2 + sign * (box.w / 2 + gap / 2);
        var cy = H * (P ? 0.53 : 0.54);
        var e = enter(lt, 0.15 + i * 0.35, 1.2);
        var out = leave(lt, dur, 0.9, (n - 1 - i) * 0.12);
        glassFrame(ctx, R, lancetSub, cx, cy, box.w, box.h, u * 2, Math.min(1, e * 1.5) * out);
        photoIn(ctx, R, lancetSub, slot, cx, cy, box.w, box.h, K.kenBurns(slot.index, lt, dur, 0.08), out, easeInOut((lt - 0.45 - i * 0.35) / 1.5));
      });
    },

    'bo-ba': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var main = s.slots[0];
      // dọc: tấm giữa hẹp + cao hơn để cả bộ ba (giữa + 2 cánh) lọt khung hình
      var cbox = lancetBox(W * (P ? 0.34 : 0.26), H * (P ? 0.5 : 0.7), P ? 2 : 1.6);
      var sbox = { w: cbox.w * 0.62, h: cbox.h * 0.74 };
      var cx = W / 2;
      var cy = H * (P ? 0.5 : 0.54);
      var base = cy + cbox.h / 2;
      var out = leave(lt, dur, 1.0);
      var band = u * 1.3;
      // bệ gỗ mạ vàng phía dưới
      var ep = enter(lt, 0, 1) * out;
      ctx.globalAlpha = ep;
      ctx.fillStyle = goldGradient(ctx, cx - cbox.w, base, cx + cbox.w, base + u * 3);
      var total = cbox.w + (sbox.w + band * 3) * 2 + band * 2;
      ctx.fillRect(cx - total / 2 - u, base + band, total + u * 2, u * 1.6);
      var em = enter(lt, 0.1, 1.2);
      goldPanel(ctx, R, cx, cy, cbox.w, cbox.h, band, main, K.kenBurns(main.index, lt, dur, 0.08), Math.min(1, em * 1.4) * out);
      s.slots.slice(1).forEach(function (slot, i) {
        var sign = i ? 1 : -1;
        var hinge = cx + sign * (cbox.w / 2 + band * 1.6);
        var open = easeInOut((lt - 0.7 - i * 0.2) / 1.4);
        if (open <= 0.01) return;
        var pcx = hinge + sign * (sbox.w / 2 + band * 1.2);
        var pcy = base - sbox.h / 2;
        ctx.save();
        // cánh xoay quanh bản lề: co giãn theo chiều ngang, hơi tối khi còn nghiêng
        ctx.translate(hinge, 0);
        ctx.scale(open, 1);
        ctx.translate(-hinge, 0);
        goldPanel(ctx, R, pcx, pcy, sbox.w, sbox.h, band, slot, K.kenBurns(slot.index, lt, dur, 0.06), out);
        if (open < 1) {
          ctx.globalAlpha = (1 - open) * 0.6 * out;
          ctx.fillStyle = '#0b0a18';
          ctx.fillRect(pcx - sbox.w / 2 - band * 2, pcy - sbox.h / 2 - band * 2, sbox.w + band * 4, sbox.h + band * 4);
        }
        ctx.restore();
      });
    },

    'gian-giua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.0);
      var vx = W / 2;
      var vy = H * (P ? 0.46 : 0.44);
      var zoom = lerp(0.96, 1.08, easeInOut(lt / dur));
      ctx.save();
      ctx.translate(vx, vy);
      ctx.scale(zoom, zoom);
      ctx.translate(-vx, -vy);
      // thảm đỏ dẫn tới bàn thờ
      var ec = enter(lt, 0, 1.2) * out;
      ctx.globalAlpha = ec;
      var carpet = ctx.createLinearGradient(0, vy, 0, H);
      carpet.addColorStop(0, '#4a0f1c');
      carpet.addColorStop(1, '#8e1a2c');
      ctx.fillStyle = carpet;
      ctx.beginPath();
      ctx.moveTo(vx - W * 0.015, vy + H * 0.02);
      ctx.lineTo(vx + W * 0.015, vy + H * 0.02);
      ctx.lineTo(vx + W * (P ? 0.26 : 0.17), H * 1.02);
      ctx.lineTo(vx - W * (P ? 0.26 : 0.17), H * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(227, 189, 114, .6)';
      ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.stroke();
      // bàn thờ sáng ở cuối gian
      ctx.globalCompositeOperation = 'lighter';
      var aw = u * 18;
      ctx.drawImage(R.halo, vx - aw / 2, vy - aw * 0.55, aw, aw);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#e8c681';
      ctx.fillRect(vx - u * 0.18, vy - u * 3.4, u * 0.36, u * 3.2);
      ctx.fillRect(vx - u * 1.0, vy - u * 2.6, u * 2.0, u * 0.34);
      ctx.restore();
      // 4 ảnh trên hai vách: [trái gần, phải gần, trái xa, phải xa]
      var near = P ? { outer: 0.03, inner: 0.3, top0: 0.18, bot0: 0.76, top1: 0.3, bot1: 0.62 } : { outer: 0.06, inner: 0.3, top0: 0.14, bot0: 0.84, top1: 0.28, bot1: 0.63 };
      var far = P ? { outer: 0.32, inner: 0.43, top0: 0.31, bot0: 0.61, top1: 0.37, bot1: 0.54 } : { outer: 0.32, inner: 0.42, top0: 0.29, bot0: 0.62, top1: 0.35, bot1: 0.54 };
      var order = [[near, -1], [near, 1], [far, -1], [far, 1]];
      ctx.save();
      ctx.translate(vx, vy);
      ctx.scale(zoom, zoom);
      ctx.translate(-vx, -vy);
      for (var i = s.slots.length - 1; i >= 0; i--) {
        var spec = order[i][0];
        var side = order[i][1];
        var e = enter(lt, 0.25 + i * 0.3, 1.1);
        var slide = (1 - e) * W * 0.04 * side;
        var xOuter = side < 0 ? W * spec.outer : W * (1 - spec.outer);
        var xInner = side < 0 ? W * spec.inner : W * (1 - spec.inner);
        perspectivePanel(ctx, R, s.slots[i], xOuter + slide, xInner + slide, H * spec.top0, H * spec.bot0, H * spec.top1, H * spec.bot1, Math.min(1, e * 1.4) * out);
      }
      ctx.restore();
    },

    'hoa-hong': rose,
    'hoa-hong-5': rose,

    'anh-sang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var img = R.image(slot.file);
      var out = leave(lt, dur, 1.1);
      var k = easeInOut(lt / 1.9);
      if (out <= 0.004) return;
      ctx.save();
      ctx.globalAlpha = out;
      ctx.beginPath();
      var aw = lerp(W * 0.12, Math.max(W, H) * 1.3, k);
      var ah = aw * 1.6;
      lancetSub(ctx, W / 2, H - ah / 2 + (1 - k) * H * 0.05, aw, ah);
      ctx.clip();
      if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.1));
      else K.drawBlank(ctx, R, 0, 0, W, H, slot);
      ctx.drawImage(R.vignette, 0, 0);
      // dải sáng thánh thiện chiếu chéo xuống
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 3; i++) {
        var a = 0.35 + 0.12 * Math.sin(lt * 0.6 + i * 2);
        ctx.globalAlpha = out * a;
        ctx.save();
        ctx.translate(W * (0.3 + i * 0.2), -H * 0.05);
        ctx.rotate(-0.25 + i * 0.12);
        ctx.drawImage(R.rays[0], -W * 0.18, 0, W * 0.36, H * 1.3);
        ctx.restore();
      }
      ctx.restore();
      if (k < 1) {
        ctx.save();
        ctx.globalAlpha = (1 - k) * out;
        ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
        ctx.lineWidth = u * 0.4;
        ctx.beginPath();
        lancetSub(ctx, W / 2, H - ah / 2 + (1 - k) * H * 0.05, aw, ah);
        ctx.stroke();
        ctx.restore();
      }
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.6, 1.4);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 6.2 : 5.8), gradient: true, maxWidth: W * 0.8 });
        K.put(ctx, cap, W / 2, H * (P ? 0.87 : 0.855), en * out, (1 - en) * u * 1.4);
      }
    }
  };

  /** Tấm tranh mạ vàng hình vòm nhọn (tranh bộ ba) */
  function goldPanel(ctx, R, cx, cy, w, h, band, slot, kb, alpha) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha * 0.65;
    ctx.drawImage(R.shadow, cx - w * 0.95, cy - h * 0.8 + h * 0.04, w * 1.9, h * 1.6);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    lancetSub(ctx, cx, cy, w + band * 2, h + band * 2);
    ctx.fillStyle = goldGradient(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 52, 14, .7)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.stroke();
    ctx.restore();
    photoIn(ctx, R, lancetSub, slot, cx, cy, w, h, kb, alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    lancetSub(ctx, cx, cy, w, h);
    ctx.strokeStyle = 'rgba(70, 44, 10, .8)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  K.define('thanh-duong', {
    ink: '#f6eddb',
    inkSoft: '#d2c5aa',
    accent: '#e3bd72',
    accentDeep: '#f0cf8a',
    line: '227, 189, 114',
    metal: [[0, '#fff3cf'], [0.45, '#e2bb6b'], [0.62, '#fff0c4'], [1, '#bf9142']],
    shine: '255, 246, 214',
    textGlow: 'rgba(8, 8, 26, .7)',
    textHalo: 'rgba(8, 8, 26, .85)',
    paper: '#f3ead6',
    paperStroke: 'rgba(227, 189, 114, .4)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.strokeStyle = 'rgba(190, 150, 70, .8)';
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
    },
    blank: '#28264a',
    blankLine: '227, 189, 114',
    blankText: '240, 224, 186',
    blankLabel: '205, 190, 155',
    shadow: 'rgba(0, 0, 12, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.6,
    mark: 'diamond',
    portrait: 'lancet',
    vignette: '14, 14, 34',
    wash: '20, 19, 42',
    layouts: LAYOUTS,

    portraitDecor: function (ctx, R, cx, cy, w, h, alpha) {
      var u = R.u;
      ctx.beginPath();
      lancetSub(ctx, cx, cy, w + u * 3.2, h + u * 3.2);
      lancetSub(ctx, cx, cy, w + u * 0.3, h + u * 0.3);
      ctx.fillStyle = patternFor(ctx, R);
      ctx.globalAlpha = alpha;
      ctx.fill('evenodd');
      ctx.strokeStyle = '#120d18';
      ctx.lineWidth = Math.max(1.5, u * 0.25);
      ctx.stroke();
      ctx.beginPath();
      lancetSub(ctx, cx, cy, w + u * 3.8, h + u * 3.8);
      ctx.strokeStyle = goldGradient(ctx, cx - w, cy - h, cx + w, cy + h);
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.stroke();
    },

    setup: function (R) {
      R.glassTile = buildGlassTile(384);
      R.rays = [buildRay('255, 236, 200'), buildRay('255, 190, 210'), buildRay('190, 210, 255')];
      R.flame = buildFlame(48);
      R.halo = K.radialSprite(256, [[0, 'rgba(255, 226, 170, .75)'], [0.35, 'rgba(255, 200, 130, .28)'], [1, 'rgba(255, 200, 130, 0)']]);
      R.mote = K.radialSprite(32, [[0, 'rgba(255, 240, 210, .9)'], [1, 'rgba(255, 240, 210, 0)']]);
      R.roseSmall = buildRose(256);
    },

    layout: function (R) {
      var P = R.portrait;
      R.nave = buildNave(R);
      R.frameImg = buildFrame(R);
      R.roseR = P ? R.W * 0.3 : R.H * 0.21;
      R.roseY = P ? R.H * 0.02 : -R.H * 0.02;
      R.rose = buildRose(R.roseR);
      R.patternCtx = null;
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      ctx.drawImage(R.nave, 0, 0);
      var rx = W / 2;
      var ry = R.roseY;
      // dải sáng màu từ cửa sổ hoa hồng
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 5; i++) {
        var a = (i - 2) * (P ? 0.2 : 0.26) + Math.sin(wall * 0.13 + i) * 0.03;
        ctx.globalAlpha = 0.5 + 0.35 * Math.sin(wall * 0.35 + i * 1.9);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(a);
        var len = Math.hypot(W, H);
        ctx.drawImage(R.rays[i % 3], -len * 0.14, R.roseR * 0.4, len * 0.28, len);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5 + 0.1 * Math.sin(wall * 0.8);
      var hs = R.roseR * 3.2;
      ctx.drawImage(R.halo, rx - hs / 2, ry - hs / 2, hs, hs);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(R.rose, rx - R.rose.width / 2, ry - R.rose.height / 2);
      // bụi sáng lơ lửng
      ctx.globalCompositeOperation = 'lighter';
      for (var d = 0; d < 36; d++) {
        var x = hash(d * 3.7) * W + Math.sin(wall * 0.2 + d) * u * 3;
        var y = ((hash(d * 5.3) - wall * (0.004 + hash(d * 2.2) * 0.008)) % 1 + 1) % 1 * H;
        var ms = u * (0.2 + hash(d * 7.7) * 0.35);
        ctx.globalAlpha = (0.25 + 0.35 * hash(d * 1.3)) * (0.6 + 0.4 * Math.sin(wall * 1.1 + d));
        ctx.drawImage(R.mote, x - ms, y - ms, ms * 2, ms * 2);
      }
      // hàng nến lung linh sát đáy
      var count = P ? 5 : 9;
      for (var c = 0; c < count; c++) {
        var cx = W * (0.07 + (0.86 * c) / (count - 1));
        if (!P && c === Math.floor(count / 2)) continue;
        // nến thấp: ngọn lửa nằm dưới dòng tên / câu Kinh Thánh ở cuối các cảnh
        var bh = u * (1.5 + hash(c * 2.9) * 1.6);
        var bw = u * 0.95;
        var base = H - u * 2.6;
        var fl = 1 + 0.12 * Math.sin(wall * 9 + c * 3.1) + 0.06 * Math.sin(wall * 23 + c);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.35 * fl;
        var gs = u * 9 * fl;
        ctx.drawImage(R.halo, cx - gs / 2, base - bh - u * 1.4 - gs / 2, gs, gs);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.95;
        var body = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
        body.addColorStop(0, '#b9ab8f');
        body.addColorStop(0.45, '#f6eedc');
        body.addColorStop(1, '#a3957a');
        ctx.fillStyle = body;
        ctx.fillRect(cx - bw / 2, base - bh, bw, bh);
        var fw = u * 0.9;
        var fh = u * 1.8 * fl;
        ctx.globalAlpha = 1;
        ctx.drawImage(R.flame, cx - fw / 2 + Math.sin(wall * 7 + c) * u * 0.08, base - bh - fh, fw, fh);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      var sc = sceneAt(R, t);
      if (sc && (sc.id === 'opening' || sc.id === 'thanks')) flock(ctx, R, t - sc.start);
    },

    decorate: {
      thanks: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var e = enter(lt, 3, 1.5) * leave(lt, dur, 1.3);
        if (e <= 0.004) return;
        var verse = R.text({ text: '“' + VERSE + '”', font: R.fonts.body, size: u * (P ? 1.9 : 1.75), italic: true, weight: 500, color: '#e8d9b8', maxWidth: W * 0.84 });
        var ref = R.text({ text: VERSE_REF, font: R.fonts.body, size: u * 1.3, weight: 600, spacing: 0.2, upper: true, color: '#e3bd72' });
        var y = H * (P ? 0.865 : 0.845);
        K.put(ctx, verse, W / 2, y, e, (1 - e) * u);
        K.put(ctx, ref, W / 2, y + verse.height / 2 + u * 2, e, (1 - e) * u);
      }
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.frameImg, 0, 0);
    }
  });
})(window);
