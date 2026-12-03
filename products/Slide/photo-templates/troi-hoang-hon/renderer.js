/*
 * Mẫu slide ảnh "Trời hoàng hôn" (user đặt hàng 2026-09-30) — lấy cảm hứng từ bầu trời trong phim hoạt hình
 * Nhật Bản: khoảnh khắc chạng vạng khi trời chuyển từ xanh thẫm qua tím, hồng rồi vàng cam sát chân trời.
 *
 * Những thứ làm nên cảnh đó, vẽ hết bằng code:
 *   - trời chuyển màu nhiều tầng + sao hiện dần lên phía trên;
 *   - mây khối lớn có VIỀN BẮT SÁNG ở mặt dưới (thân mây tím thẫm, rìa dưới vàng cam) — nét đặc trưng nhất;
 *   - quầng mặt trời sát chân trời + những dải nắng xiên;
 *   - sao chổi kéo đuôi dài bay ngang trời, thỉnh thoảng lại qua một lần;
 *   - chân trời là dãy đồi đen với vài đốm đèn nhà, cột điện và đàn chim bay.
 *
 * Bảy bố cục ảnh:
 *   khung-troi (1)   ảnh nổi giữa trời, quầng sáng mềm, có dải nắng phía sau
 *   cua-so (1)       vệt sáng quét ngang mở ra bức ảnh, kèm loé sáng ống kính
 *   hai-nua (2)      hai ảnh cách nhau bởi một khe sáng dọc
 *   ba-tang (3)      ba dải ảnh ngang xếp chồng theo lối điện ảnh
 *   chom-sao (4)     bốn ảnh tròn nối nhau bằng vệt sao
 *   dai-may (5)      năm ảnh trôi trên một dải mây
 *   ve-sao-choi (6)  sáu ảnh bám theo đường bay của sao chổi
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var hash = K.hash;
  var enter = K.enter;
  var leave = K.leave;
  var lerp = K.lerp;
  var clamp01 = K.clamp01;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;
  var smooth = K.smooth;

  // Các tầng màu của trời chạng vạng, từ đỉnh xuống chân trời
  var SKY = [
    [0, '#101a4d'], [0.2, '#2b2a78'], [0.38, '#5b3f92'],
    [0.54, '#9a5090'], [0.68, '#d96f84'], [0.8, '#f59a6a'], [0.9, '#ffc27a'], [1, '#ffe6ad']
  ];
  var SUN_X = 0.72;            // mặt trời lặn lệch phải

  /** Chân trời: khổ dọc phải hạ thấp, không thì nửa dưới khung chỉ còn một mảng đất đen */
  function skyTop(R) { return R.H * (R.portrait ? 0.83 : 0.74); }

  // ── Hình dựng sẵn ───────────────────────────────────────────────────────
  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var hy = skyTop(R);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, hy);
    SKY.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad;
    g.fillRect(0, 0, W, hy);

    // sao: dày ở trên, thưa dần khi xuống vùng trời còn sáng
    var stars = R.count(R.preview ? 260 : 520);
    for (var i = 0; i < stars; i++) {
      var k = Math.pow(hash(i * 5.3), 1.7);
      var sy = k * hy * 0.78;
      g.globalAlpha = (1 - k * 1.05) * (0.3 + 0.7 * hash(i * 7.9));
      if (g.globalAlpha <= 0.02) continue;
      g.fillStyle = hash(i * 11.3) < 0.2 ? '#ffe9c0' : '#ffffff';
      g.beginPath();
      g.arc(hash(i * 3.1) * W, sy, Math.max(0.5, R.u * 0.085 * (0.4 + hash(i * 9.1))), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    // quầng mặt trời sát chân trời
    var sx = W * SUN_X;
    var glow = K.radialSprite(512, [[0, 'rgba(255, 250, 226, .95)'], [0.1, 'rgba(255, 218, 146, .55)'],
      [0.3, 'rgba(255, 158, 104, .17)'], [1, 'rgba(255, 150, 110, 0)']]);
    var gw = Math.max(W, H) * 0.72;
    g.drawImage(glow, sx - gw / 2, hy - gw / 2, gw, gw);

    // vệt sáng trải ngang sát chân trời — thứ giữ cho đường chân trời không bị cụt
    var band = g.createLinearGradient(0, hy - H * 0.06, 0, hy);
    band.addColorStop(0, 'rgba(255, 190, 130, 0)');
    band.addColorStop(1, 'rgba(255, 224, 168, .5)');
    g.fillStyle = band;
    g.fillRect(0, hy - H * 0.06, W, H * 0.06);
    return c;
  }

  /**
   * Một khối mây. Dựng qua ba bước vì cái làm nên bầu trời trong phim là VIỀN DƯỚI BẮT SÁNG:
   *   1. vẽ mặt nạ dáng mây (nhiều bọng tròn nhiều tầng cho ra dáng mây tích);
   *   2. lấy riêng dải đáy bằng cách xoá phần mặt nạ đã dịch lên — phần còn lại chính là viền;
   *   3. tô thân mây bằng dải màu tím thẫm rồi dán viền vàng rực đè lên.
   * Bước 2 phải làm trên canvas RIÊNG, vì destination-out sẽ ăn luôn thứ đã vẽ trên cùng canvas.
   */
  function cloudMask(size, seed) {
    var h = Math.round(size * 0.5);
    var base = h * 0.78;                  // đáy mây; chừa phần dưới cho viền sáng và quầng hắt ra
    var c = K.makeCanvas(size, h);
    var g = c.getContext('2d');
    g.fillStyle = '#fff';

    /*
     * Dáng mây = một chuỗi bọng tròn bán kính to nhỏ khác nhau, tâm nằm trên một đường cong,
     * rồi lấp khoảng giữa bằng một mảng nối các TÂM xuống đáy. Nối qua tâm (không phải qua mép)
     * nên không sinh ra cột vuông — chỗ nào bọng to thì mây dày, bọng nhỏ thì mây mỏng dần.
     */
    var n = 13;
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var k = i / n;
      var taper = Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * k)), 0.7);   // thon dần về hai đầu
      var r = size * (0.028 + 0.105 * taper * (0.4 + hash(seed + i * 3.1) * 1.2));
      pts.push({
        x: size * (0.12 + 0.76 * k),
        y: base - r * 0.8 - size * 0.055 * taper * hash(seed + i * 7.3),
        r: r
      });
    }
    pts.forEach(function (pt) {
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r, 0, TAU);
      g.fill();
    });
    g.beginPath();
    g.moveTo(pts[0].x, base);
    pts.forEach(function (pt) { g.lineTo(pt.x, pt.y); });
    for (var j = pts.length - 1; j >= 0; j--) {
      g.lineTo(pts[j].x, base + size * 0.008 * Math.sin(j * 1.7 + seed));
    }
    g.closePath();
    g.fill();
    return c;
  }

  function buildCloud(size, seed) {
    var mask = cloudMask(size, seed);
    var w = mask.width;
    var h = mask.height;

    // dải đáy = mặt nạ trừ đi chính nó đã dịch lên trên
    var rim = K.makeCanvas(w, h);
    var rg = rim.getContext('2d');
    rg.drawImage(mask, 0, 0);
    rg.globalCompositeOperation = 'destination-out';
    rg.drawImage(mask, 0, -Math.max(2, size * 0.022));
    rg.globalCompositeOperation = 'source-in';
    var rgrad = rg.createLinearGradient(0, h * 0.55, 0, h);
    rgrad.addColorStop(0, '#ffb066');
    rgrad.addColorStop(0.5, '#ffd79a');
    rgrad.addColorStop(1, '#fff0cc');
    rg.fillStyle = rgrad;
    rg.fillRect(0, 0, w, h);

    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'source-in';
    var grad = g.createLinearGradient(0, h * 0.14, 0, h * 0.78);
    grad.addColorStop(0, '#2f2558');      // đỉnh tối hơn trời -> nổi khối
    grad.addColorStop(0.36, '#5c3a76');
    grad.addColorStop(0.66, '#a4527c');
    grad.addColorStop(0.86, '#e2865f');
    grad.addColorStop(1, '#ffc07f');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(rim, 0, 0);
    // quầng sáng nhẹ hắt ra từ mép dưới
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.35;
    g.drawImage(rim, 0, Math.max(1, size * 0.012));
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  /** Dãy đồi đen + đèn nhà + cột điện ở chân trời */
  function buildLand(R) {
    var W = R.W;
    var H = R.H;
    var hy = skyTop(R);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    // dãy đồi xa: nhạt hơn, nhô cao hơn -> tách được lớp gần với lớp xa
    g.fillStyle = 'rgba(62, 40, 78, .75)';
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(0, hy - H * 0.035);
    for (var fx = 0; fx <= W; fx += W / 40) {
      var fk = fx / W;
      g.lineTo(fx, hy - H * 0.035 - Math.sin(fk * 3.2 + 2.1) * H * 0.042 - Math.sin(fk * 7.7) * H * 0.016);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();

    var grad = g.createLinearGradient(0, hy - H * 0.05, 0, H);
    grad.addColorStop(0, '#463059');
    grad.addColorStop(0.45, '#2b1b3c');
    grad.addColorStop(1, '#170e26');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(0, hy);
    for (var x = 0; x <= W; x += W / 60) {
      var k = x / W;
      g.lineTo(x, hy - Math.sin(k * 4.1 + 0.6) * H * 0.028 - Math.sin(k * 11.3) * H * 0.012);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();

    // đèn nhà lác đác dưới chân đồi
    for (var i = 0; i < 46; i++) {
      g.globalAlpha = 0.35 + 0.65 * hash(i * 4.7);
      g.fillStyle = hash(i * 8.3) < 0.25 ? '#bfe0ff' : '#ffd08a';
      var lx = hash(i * 2.3) * W;
      var ly = hy + H * (0.012 + 0.16 * hash(i * 6.1));
      var r = Math.max(0.7, R.u * 0.1);
      g.fillRect(lx, ly, r * 1.6, r);
    }
    g.globalAlpha = 1;

    // ánh chiều hắt lên dải đất ngay dưới chân trời
    var wash = g.createLinearGradient(0, hy, 0, hy + H * 0.09);
    wash.addColorStop(0, 'rgba(255, 186, 126, .3)');
    wash.addColorStop(1, 'rgba(255, 170, 120, 0)');
    g.fillStyle = wash;
    g.fillRect(0, hy, W, H * 0.09);

    // vài mái nhà thấp nép dưới chân đồi
    for (var m = 0; m < 9; m++) {
      var mx = W * (0.05 + 0.9 * hash(m * 12.7));
      var mw = R.u * (1.6 + 1.8 * hash(m * 4.3));
      var mh = mw * 0.62;
      var my = hy + H * (0.015 + 0.05 * hash(m * 6.7));
      g.fillStyle = '#0e0818';
      g.beginPath();
      g.moveTo(mx - mw / 2, my);
      g.lineTo(mx, my - mh);
      g.lineTo(mx + mw / 2, my);
      g.closePath();
      g.fill();
      g.fillRect(mx - mw * 0.42, my, mw * 0.84, mh * 0.75);
    }

    // cột điện — nét quen thuộc của cảnh đồng quê Nhật
    [0.14, 0.31, 0.62, 0.86].forEach(function (px, i) {
      var x = W * px;
      var top = hy - H * (0.075 + 0.02 * hash(i * 3.7));
      g.strokeStyle = '#0d0716';
      g.lineWidth = Math.max(1.2, R.u * 0.13);
      g.beginPath();
      g.moveTo(x, hy + H * 0.02);
      g.lineTo(x, top);
      g.moveTo(x - R.u * 1.1, top + R.u * 0.5);
      g.lineTo(x + R.u * 1.1, top + R.u * 0.5);
      g.moveTo(x - R.u * 0.8, top + R.u * 1.4);
      g.lineTo(x + R.u * 0.8, top + R.u * 1.4);
      g.stroke();
    });
    // dây điện võng giữa các cột
    g.strokeStyle = 'rgba(13, 7, 22, .75)';
    g.lineWidth = Math.max(1, R.u * 0.07);
    [0.5, 1.4].forEach(function (dy) {
      g.beginPath();
      [[0.14, 0.31], [0.31, 0.62], [0.62, 0.86]].forEach(function (pair) {
        var x1 = W * pair[0];
        var x2 = W * pair[1];
        var y = hy - H * 0.075 + R.u * dy;
        g.moveTo(x1, y);
        g.quadraticCurveTo((x1 + x2) / 2, y + R.u * 2.2, x2, y);
      });
      g.stroke();
    });
    return c;
  }

  /**
   * Lớp dìm mềm ở giữa khung. Chữ của các cảnh dựng sẵn (tên cô dâu chú rể, nhà trai nhà gái…)
   * do bộ dựng đặt giữa khung, mà đúng chỗ đó lại hay có dải mây bắt sáng vàng chạy qua —
   * chữ vàng chồng lên mây vàng là mất hẳn nét. Dìm giữa, chừa rìa cho trời vẫn rực.
   */
  function buildDim(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.hypot(W, H) * 0.52);
    rad.addColorStop(0, 'rgba(26, 13, 46, .42)');
    rad.addColorStop(0.55, 'rgba(26, 13, 46, .24)');
    rad.addColorStop(1, 'rgba(26, 13, 46, 0)');
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Dải nắng xiên từ phía mặt trời */
  function sunRays(ctx, R, wall, alpha) {
    if (alpha <= 0.01) return;
    var W = R.W;
    var H = R.H;
    var sx = W * SUN_X;
    var sy = skyTop(R);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 - 0.62 + i * 0.2 + Math.sin(wall * 0.12 + i) * 0.02;
      var wide = R.u * (1.2 + 1.8 * hash(i * 3.3));
      var far = Math.max(W, H) * 1.15;
      var g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * far, sy + Math.sin(a) * far);
      g.addColorStop(0, 'rgba(255, 214, 148, ' + (0.11 * alpha * (0.45 + 0.55 * Math.sin(wall * 0.5 + i))).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(255, 196, 132, ' + (0.045 * alpha).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 180, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a - 0.008) * far - wide, sy + Math.sin(a - 0.008) * far);
      ctx.lineTo(sx + Math.cos(a + 0.008) * far + wide, sy + Math.sin(a + 0.008) * far);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /** Sao chổi: đầu sáng + đuôi dài, cứ mỗi CYCLE giây lại bay qua một lần */
  var CYCLE = 26;
  function comet(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var k = (wall % CYCLE) / CYCLE;
    if (k > 0.42) return;                       // phần lớn thời gian trời không có sao chổi
    var p = k / 0.42;
    var fade = Math.sin(p * Math.PI);
    var x = lerp(-W * 0.1, W * 1.1, p);
    var y = lerp(H * 0.08, H * 0.42, easeInOut(p));
    var len = u * 26;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // hai nhánh đuôi
    [[-0.055, 1], [0.045, 0.72]].forEach(function (fork) {
      var a = Math.atan2(y - H * 0.08, x + W * 0.1) + fork[0] + Math.PI;
      var g = ctx.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.addColorStop(0, 'rgba(210, 236, 255, ' + (0.85 * fade * fork[1]).toFixed(3) + ')');
      g.addColorStop(0.35, 'rgba(160, 200, 255, ' + (0.3 * fade * fork[1]).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(140, 180, 255, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = u * 0.5 * fork[1];
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    });
    var hw = u * 3.6 * fade;
    ctx.globalAlpha = fade;
    ctx.drawImage(R.spark, x - hw, y - hw, hw * 2, hw * 2);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Đàn chim nhỏ bay ngang */
  function birds(ctx, R, wall, alpha) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#1a1030';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.lineCap = 'round';
    for (var i = 0; i < 7; i++) {
      var sp = 0.5 + hash(i * 3.7) * 0.6;
      var x = ((wall * u * sp * 0.8 + hash(i * 5.3) * W * 1.4) % (W * 1.3)) - W * 0.15;
      var y = H * (0.2 + 0.3 * hash(i * 7.1)) + Math.sin(wall * 1.1 + i) * u * 0.8;
      var s = u * (0.5 + 0.4 * hash(i * 9.7));
      var flap = Math.sin(wall * 5 + i * 2.1) * 0.45;
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * flap);
      ctx.quadraticCurveTo(x - s * 0.35, y - s * 0.45, x, y);
      ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.45, x + s, y + s * flap);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Loé sáng ống kính: mấy vòng tròn nằm trên đường nối mặt trời qua tâm khung */
  function lensFlare(ctx, R, alpha, t) {
    if (alpha <= 0.01) return;
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var sx = W * SUN_X;
    var sy = skyTop(R);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [[0.35, 1.6, '255, 220, 160'], [0.62, 1, '180, 220, 255'], [0.85, 2.2, '255, 180, 190'], [1.18, 1.3, '200, 255, 220']]
      .forEach(function (f, i) {
        var x = lerp(sx, W - sx, f[0]);
        var y = lerp(sy, H - sy, f[0]);
        var r = u * f[1] * (1 + 0.1 * Math.sin(t * 1.4 + i));
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(' + f[2] + ', ' + (0.3 * alpha).toFixed(3) + ')');
        g.addColorStop(0.6, 'rgba(' + f[2] + ', ' + (0.1 * alpha).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + f[2] + ', 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      });
    ctx.restore();
  }

  /**
   * Chỗ đặt dòng tên. Chữ của mẫu này tô vàng, đặt trúng dải mây bắt sáng là coi như mất chữ,
   * nên luôn dìm xuống dưới chân trời — chỗ nền tối nhất khung.
   */
  function capY(R, wanted) {
    return Math.min(R.H - R.u * 2.6, Math.max(wanted, skyTop(R) + R.u * 3.4));
  }

  /** Ảnh trong khung bo góc, viền sáng mảnh + quầng sáng mềm phía sau */
  function skyPhoto(ctx, R, slot, x, y, w, h, kb, alpha, round) {
    if (alpha <= 0.004) return;
    var u = R.u;
    var r = round == null ? u * 1.4 : round;
    ctx.save();
    ctx.globalAlpha = alpha;
    var gw = Math.max(w, h) * 1.5;
    ctx.globalAlpha = alpha * 0.55;
    ctx.drawImage(R.glow, x + w / 2 - gw / 2, y + h / 2 - gw / 2, gw, gw);
    ctx.globalAlpha = alpha;
    ctx.save();
    K.roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    // ánh chiều hắt lên mặt ảnh
    var tint = ctx.createLinearGradient(x, y, x + w * 0.3, y + h);
    tint.addColorStop(0, 'rgba(90, 70, 150, .16)');
    tint.addColorStop(1, 'rgba(255, 180, 120, .14)');
    ctx.fillStyle = tint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 244, 220, .8)';
    ctx.lineWidth = Math.max(1.2, u * 0.16);
    K.roundRectPath(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* ẢNH NỔI GIỮA TRỜI, có dải nắng phía sau */
    'khung-troi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.85 : 1.5), W * (P ? 0.8 : 0.58), H * (P ? 0.52 : 0.62));
      var e = enter(lt, 0.1, 1.5);
      var out = leave(lt, dur, 1.1);
      var a = Math.min(1, e * 1.4) * out;
      var cx = W / 2;
      var cy = H * (P ? 0.4 : 0.41) - (1 - easeOut(e)) * u * 3;
      sunRays(ctx, R, lt, a * 0.8);
      skyPhoto(ctx, R, slot, cx - box.w / 2, cy - box.h / 2, box.w, box.h,
        K.kenBurns(slot.index, lt, dur, 0.09), a);
      lensFlare(ctx, R, a * 0.9, lt);
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.2, 1.2) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.2 : 3.8), gradient: true, maxWidth: W * 0.8 });
        // Đẩy hẳn xuống dưới chân trời: chữ vàng đặt trúng dải mây bắt sáng là mất nét
        K.put(ctx, cap, cx, capY(R, cy + box.h / 2 + u * 4.8), en, (1 - en) * u * 1.2);
      }
    },

    /* VỆT SÁNG QUÉT NGANG MỞ RA BỨC ẢNH */
    'cua-so': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.9 : 1.45), W * (P ? 0.78 : 0.56), H * (P ? 0.5 : 0.6));
      var out = leave(lt, dur, 1.1);
      var k = smooth(clamp01((lt - 0.15) / 1.5));
      var x = W / 2 - box.w / 2;
      var y = H * (P ? 0.42 : 0.44) - box.h / 2;
      if (out <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = out;
      // ảnh hiện ra theo bề ngang, mép sáng chạy theo
      ctx.save();
      K.roundRectPath(ctx, x, y, box.w * Math.max(0.001, k), box.h, u * 1.4);
      ctx.clip();
      skyPhoto(ctx, R, slot, x, y, box.w, box.h, K.kenBurns(slot.index + 1, lt, dur, 0.08), 1);
      ctx.restore();
      if (k < 1) {
        var ex = x + box.w * k;
        var g = ctx.createLinearGradient(ex - u * 3, 0, ex + u * 1.2, 0);
        g.addColorStop(0, 'rgba(255, 240, 200, 0)');
        g.addColorStop(0.7, 'rgba(255, 246, 220, .9)');
        g.addColorStop(1, 'rgba(255, 246, 220, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(ex - u * 3, y - u, u * 4.2, box.h + u * 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      lensFlare(ctx, R, out * (0.5 + 0.5 * (1 - k)), lt);
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.5, 1.1) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4 : 3.6), gradient: true, maxWidth: W * 0.78 });
        K.put(ctx, cap, W / 2, capY(R, y + box.h + u * 4.6), en, (1 - en) * u);
      }
    },

    /* HAI ẢNH CÁCH NHAU BỞI MỘT KHE SÁNG DỌC */
    'hai-nua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var gap = u * 2.4;
      var bw = P ? W * 0.78 : W * 0.4;
      var bh = P ? H * 0.3 : H * 0.58;
      var seam = enter(lt, 0.05, 0.8) * out;
      s.slots.forEach(function (slot, i) {
        var e = enter(lt, 0.25 + i * 0.18, 1.2);
        var a = Math.min(1, e * 1.4) * out;
        var dir = i ? 1 : -1;
        var cx = P ? W / 2 : W / 2 + dir * (bw / 2 + gap / 2);
        var cy = P ? H * 0.44 + dir * (bh / 2 + gap / 2) : H * 0.45;
        var slide = (1 - easeOut(e)) * u * 4 * dir;
        skyPhoto(ctx, R, slot, cx - bw / 2 + (P ? 0 : slide), cy - bh / 2 + (P ? slide : 0), bw, bh,
          K.kenBurns(slot.index + i, lt, dur, 0.07), a);
      });
      // khe sáng giữa hai ảnh
      if (seam > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = seam;
        var g;
        if (P) {
          g = ctx.createLinearGradient(0, H * 0.44 - gap, 0, H * 0.44 + gap);
          ctx.fillStyle = g;
        } else {
          g = ctx.createLinearGradient(W / 2 - gap, 0, W / 2 + gap, 0);
          ctx.fillStyle = g;
        }
        g.addColorStop(0, 'rgba(255, 230, 180, 0)');
        g.addColorStop(0.5, 'rgba(255, 246, 220, .85)');
        g.addColorStop(1, 'rgba(255, 230, 180, 0)');
        if (P) ctx.fillRect(W / 2 - bw / 2 - u, H * 0.44 - gap, bw + u * 2, gap * 2);
        else ctx.fillRect(W / 2 - gap, H * 0.45 - bh / 2 - u, gap * 2, bh + u * 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    },

    /* BA DẢI ẢNH NGANG XẾP CHỒNG */
    'ba-tang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var gap = u * 2.2;
      var bw = W * (P ? 0.8 : 0.52);
      var bh = (H * (P ? 0.66 : 0.68) - gap * 2) / 3;
      var y0 = H * (P ? 0.14 : 0.14);
      s.slots.forEach(function (slot, i) {
        var e = enter(lt, 0.1 + i * 0.18, 1.2);
        var a = Math.min(1, e * 1.4) * out;
        var dir = i % 2 ? 1 : -1;
        skyPhoto(ctx, R, slot, W / 2 - bw / 2 + (1 - easeOut(e)) * u * 5 * dir, y0 + i * (bh + gap), bw, bh,
          K.kenBurns(slot.index + i * 2, lt, dur, 0.06), a, u * 1);
      });
    },

    /* BỐN ẢNH TRÒN NỐI NHAU BẰNG VỆT SAO */
    'chom-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var rad = Math.min(W, H) * (P ? 0.15 : 0.155);
      var spots = P
        ? [[0.3, 0.24], [0.71, 0.42], [0.29, 0.62], [0.68, 0.79]]
        : [[0.19, 0.36], [0.41, 0.6], [0.63, 0.34], [0.85, 0.58]];
      var pts = spots.map(function (p) { return { x: W * p[0], y: H * p[1] }; });
      var line = enter(lt, 0.1, 1) * out;
      if (line > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = line * 0.7;
        ctx.strokeStyle = 'rgba(210, 232, 255, .9)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      s.slots.forEach(function (slot, i) {
        var p = pts[i] || pts[0];
        var e = enter(lt, 0.2 + i * 0.16, 1.1);
        var a = Math.min(1, e * 1.4) * out;
        var bob = Math.sin(lt * 1.1 + i * 1.6) * u * 0.7;
        var r = rad * lerp(0.84, 1, easeOut(e));
        ctx.save();
        ctx.globalAlpha = a;
        var gw = r * 3.4;
        ctx.globalAlpha = a * 0.5;
        ctx.drawImage(R.glow, p.x - gw / 2, p.y + bob - gw / 2, gw, gw);
        ctx.globalAlpha = a;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, r, 0, TAU);
        ctx.clip();
        var img = R.image(slot.file);
        if (img) K.drawCover(ctx, img, p.x - r, p.y + bob - r, r * 2, r * 2, K.kenBurns(slot.index + i * 3, lt, dur, 0.07));
        else K.drawBlank(ctx, R, p.x - r, p.y + bob - r, r * 2, r * 2, slot);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255, 244, 220, .85)';
        ctx.lineWidth = Math.max(1.2, u * 0.16);
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, r, 0, TAU);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      });
    },

    /* NĂM ẢNH TRÔI TRÊN MỘT DẢI MÂY */
    'dai-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var n = s.slots.length;
      var bw = P ? W * 0.25 : W * 0.155;
      var bh = bw * 1.05;
      s.slots.forEach(function (slot, i) {
        var k = n > 1 ? i / (n - 1) : 0.5;
        var e = enter(lt, 0.1 + i * 0.14, 1.15);
        var a = Math.min(1, e * 1.4) * out;
        var x = P ? W * (0.3 + 0.4 * (i % 2)) : W * (0.12 + 0.76 * k);
        var y = P ? H * (0.14 + 0.7 * k) : H * (0.43 + Math.sin(k * Math.PI) * -0.14);
        var bob = Math.sin(lt * 1.05 + i * 1.4) * u * 0.8;
        skyPhoto(ctx, R, slot, x - bw / 2, y + bob - bh / 2 + (1 - easeOut(e)) * u * 3, bw, bh,
          K.kenBurns(slot.index + i * 4, lt, dur, 0.06), a);
      });
    },

    /* SÁU ẢNH BÁM THEO ĐƯỜNG BAY CỦA SAO CHỔI */
    've-sao-choi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var n = s.slots.length;
      var bw = P ? W * 0.235 : W * 0.145;
      var bh = bw * 1.04;
      function at(k) {
        return P
          ? { x: W * (0.27 + 0.46 * Math.sin(k * 2.4)), y: H * (0.11 + 0.78 * k) }
          : { x: W * (0.09 + 0.82 * k), y: H * (0.26 + 0.38 * Math.sin(k * 2.9)) };
      }
      // vệt sao nối các ảnh
      var trail = enter(lt, 0.05, 1) * out;
      if (trail > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = trail * 0.6;
        ctx.strokeStyle = 'rgba(200, 228, 255, .85)';
        ctx.lineWidth = Math.max(1.2, u * 0.16);
        ctx.beginPath();
        for (var t = 0; t <= 1.0001; t += 0.02) {
          var p = at(t);
          t === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      s.slots.forEach(function (slot, i) {
        var k = n > 1 ? i / (n - 1) : 0.5;
        var p = at(k);
        var e = enter(lt, 0.12 + i * 0.12, 1.1);
        var a = Math.min(1, e * 1.4) * out;
        skyPhoto(ctx, R, slot, p.x - bw / 2, p.y - bh / 2 + (1 - easeOut(e)) * u * 3, bw, bh,
          K.kenBurns(slot.index + i * 5, lt, dur, 0.06), a, u * 1.1);
      });
    }
  };

  K.define('troi-hoang-hon', {
    ink: '#fff4e2',
    inkSoft: '#f3e2ef',
    accent: '#ffc98a',
    accentDeep: '#ffab6b',
    line: '255, 220, 190',
    metal: [[0, '#fff6e2'], [0.42, '#ffd9a4'], [0.62, '#fff6e2'], [1, '#ffbf8e']],
    shine: '255, 242, 220',
    textGlow: 'rgba(255, 178, 104, .75)',
    textHalo: 'rgba(22, 11, 42, .95)',
    // Chữ tên tô vàng, mà bộ dựng lại đặt nó ngay vùng chân trời — chỗ sáng nhất khung.
    // Viền tím thẫm là thứ duy nhất giữ cho tên đọc được dù rơi vào mây bắt sáng hay trời rực.
    textOutline: { color: 'rgba(26, 13, 48, .82)', width: 0.045 },
    paper: '#fff6e8',
    paperStroke: 'rgba(255, 244, 220, .5)',
    printRadius: 1.2,
    blank: '#2c2154',
    blankLine: '210, 190, 250',
    blankText: '240, 232, 255',
    blankLabel: '200, 186, 232',
    shadow: 'rgba(30, 16, 56, .55)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'star',
    portrait: 'circle',
    vignette: '20, 10, 44',
    wash: '28, 16, 56',

    layouts: LAYOUTS,

    setup: function (R) {
      R.spark = K.radialSprite(128, [[0, 'rgba(255, 255, 255, 1)'], [0.22, 'rgba(210, 236, 255, .8)'],
        [0.55, 'rgba(150, 200, 255, .25)'], [1, 'rgba(150, 200, 255, 0)']]);
      R.glow = K.radialSprite(256, [[0, 'rgba(255, 226, 180, .45)'], [0.42, 'rgba(255, 190, 150, .14)'],
        [1, 'rgba(255, 190, 150, 0)']]);
    },

    layout: function (R) {
      R.skyBg = buildSky(R);
      R.landBg = buildLand(R);
      // ba khối mây khác dáng nhau, dựng sẵn rồi dùng lại
      // bốn dáng mây dựng sẵn rồi dùng lại — vẽ từng bọng mỗi khung hình thì tốn CPU vô ích
      var big = Math.round(Math.max(R.W, R.H) * 0.62);
      R.clouds = [buildCloud(big, 11), buildCloud(Math.round(big * 0.8), 37),
                  buildCloud(big, 59), buildCloud(Math.round(big * 0.66), 83)];
      R.dim = buildDim(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.skyBg, 0, 0);
      sunRays(ctx, R, wall, 0.85);

      /*
       * Mây trôi. Xếp theo tầng cho ra chiều sâu: mây nhỏ mờ ở trên cao, mây to rõ nằm thấp
       * gần chân trời (đúng như nhìn thật — càng xa càng bé và càng bạc màu). Vị trí quấn vòng
       * theo bề ngang nên chiếu lặp bao lâu cũng liền mạch.
       */
      var band = R.count(R.preview ? 5 : 7);
      for (var i = 0; i < band; i++) {
        var img = R.clouds[i % R.clouds.length];
        var deep = hash(i * 9.3);                 // 0 = trên cao & xa, 1 = thấp & gần
        var sc = (0.24 + 0.48 * deep) * (0.72 + 0.5 * hash(i * 5.1));
        var cw = img.width * sc;
        var ch = img.height * sc;
        // Mây gần trôi nhanh hơn. Mỗi cảnh chỉ 6–9 giây nên phải đủ nhanh để người xem
        // nhận ra là mây đang trôi, chứ không phải một tấm nền đứng yên.
        var sp = 0.16 + deep * 0.62;
        var span = W + cw * 2;
        var x = ((wall * u * sp + hash(i * 7.7) * span) % span) - cw;
        var y = H * (0.1 + 0.55 * deep) - ch * 0.5;
        ctx.globalAlpha = 0.32 + 0.56 * deep;
        ctx.drawImage(img, x, y, cw, ch);
      }
      ctx.globalAlpha = 1;

      comet(ctx, R, wall);
      ctx.drawImage(R.landBg, 0, 0);
      birds(ctx, R, wall, 1);

      // sao lấp lánh thêm phía trên
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var tw = R.count(R.preview ? 10 : 20);
      for (var j = 0; j < tw; j++) {
        var k = Math.pow(Math.max(0, Math.sin(wall * (0.6 + hash(j * 2.1) * 1.2) + j * 2.7)), 14);
        if (k < 0.02) continue;
        var sz = u * (0.9 + 1.4 * hash(j * 8.3)) * k;
        ctx.globalAlpha = k * 0.9;
        ctx.drawImage(R.spark, hash(j * 3.3) * W - sz, Math.pow(hash(j * 5.9), 1.6) * H * 0.5 - sz, sz * 2, sz * 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      ctx.drawImage(R.dim, 0, 0);
    },

    frame: function (ctx, R, wall) {
      ctx.drawImage(R.vignette, 0, 0);
      lensFlare(ctx, R, 0.55 + 0.15 * Math.sin(wall * 0.6), wall);
    }
  });
})(window);
