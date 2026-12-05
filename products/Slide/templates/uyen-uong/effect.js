/*
 * Mẫu "Đôi uyên ương" — tông trắng sáng: trời trắng ngà có quầng nắng mềm, mặt hồ bạc ở nửa dưới với gợn sóng,
 * lá sen và hoa sen trắng, đôi uyên ương quay vào nhau bồng bềnh trên mặt nước (có bóng nước rung rinh),
 * cánh hoa trắng rơi và bụi sáng lấp lánh.
 * Mỗi lần đổi cảnh: một vòng sóng lan ra giữa hai con chim, cánh hoa bay lên và mặt hồ sáng bừng.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.4;
  var TAU = Math.PI * 2;

  function easeOut(k) {
    k = E.clamp01(k);
    return 1 - (1 - k) * (1 - k) * (1 - k);
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /** Trời trắng + quầng nắng + mặt hồ bạc phía dưới */
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var wy = s.waterY;
    var big = Math.max(w, h);
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var sky = x.createLinearGradient(0, 0, 0, wy);
    sky.addColorStop(0, '#eef2f7');
    sky.addColorStop(0.45, '#fbfaf7');
    sky.addColorStop(1, '#fdfcfa');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, wy);
    var sun = x.createRadialGradient(w * 0.5, wy * 0.28, 0, w * 0.5, wy * 0.28, big * 0.55);
    sun.addColorStop(0, 'rgba(255, 250, 238, 0.95)');
    sun.addColorStop(0.4, 'rgba(255, 246, 232, 0.35)');
    sun.addColorStop(1, 'rgba(255, 244, 228, 0)');
    x.fillStyle = sun;
    x.fillRect(0, 0, w, wy);
    // hồ: xanh bạc rất nhạt, sáng dần về phía chân trời
    var wat = x.createLinearGradient(0, wy, 0, h);
    wat.addColorStop(0, '#cddbe9');
    wat.addColorStop(0.35, '#dbe5ef');
    wat.addColorStop(1, '#eaf0f7');
    x.fillStyle = wat;
    x.fillRect(0, wy, w, h - wy);
    // dải sáng chân trời
    var hl = x.createLinearGradient(0, wy - s.u * 1.5, 0, wy + s.u * 3);
    hl.addColorStop(0, 'rgba(255, 252, 244, 0)');
    hl.addColorStop(0.45, 'rgba(255, 255, 252, 0.9)');
    hl.addColorStop(1, 'rgba(255, 255, 252, 0)');
    x.fillStyle = hl;
    x.fillRect(0, wy - s.u * 1.5, w, s.u * 4.5);
    // viền mờ quanh khung cho chữ nổi
    var vig = x.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.36, w / 2, h * 0.45, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0, 'rgba(150, 168, 190, 0)');
    vig.addColorStop(1, 'rgba(150, 168, 190, 0.22)');
    x.fillStyle = vig;
    x.fillRect(0, 0, w, h);
    return c;
  }

  /** Gợn sóng ngang trên mặt hồ (vẽ sẵn, mỗi khung trượt nhẹ) */
  function buildRipples(s) {
    var w = s.w;
    var fh = s.h - s.waterY;
    var u = s.u;
    var c = E.makeCanvas(w, fh);
    var x = c.getContext('2d');
    var rand = E.mulberry32(77);
    for (var i = 0; i < 46; i++) {
      var y = Math.pow(rand(), 0.7) * fh;
      var len = w * (0.06 + rand() * 0.2);
      var px = rand() * w;
      var a = 0.1 + 0.22 * (1 - y / fh);
      var g = x.createLinearGradient(px, 0, px + len, 0);
      g.addColorStop(0, 'rgba(255, 255, 255, 0)');
      g.addColorStop(0.5, 'rgba(255, 255, 255, ' + a.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      x.fillStyle = g;
      x.fillRect(px, y, len, Math.max(1, u * (0.08 + 0.12 * rand())));
      var g2 = x.createLinearGradient(px, 0, px + len, 0);
      g2.addColorStop(0, 'rgba(150, 174, 200, 0)');
      g2.addColorStop(0.5, 'rgba(150, 174, 200, ' + (a * 0.5).toFixed(3) + ')');
      g2.addColorStop(1, 'rgba(150, 174, 200, 0)');
      x.fillStyle = g2;
      x.fillRect(px, y + u * 0.2, len, Math.max(1, u * 0.07));
    }
    return c;
  }

  /** Cánh hoa trắng (rơi trên trời và trôi trên mặt nước) */
  function buildPetal() {
    var W = 64;
    var H = 42;
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    x.beginPath();
    x.moveTo(3, H / 2);
    x.bezierCurveTo(W * 0.28, -H * 0.06, W * 0.78, H * 0.04, W - 3, H * 0.46);
    x.bezierCurveTo(W * 0.76, H * 0.96, W * 0.28, H * 1.04, 3, H / 2);
    x.closePath();
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    g.addColorStop(0.6, 'rgba(250, 246, 242, 0.95)');
    g.addColorStop(1, 'rgba(232, 222, 214, 0.92)');
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = 'rgba(176, 186, 200, 0.45)';
    x.lineWidth = 1;
    x.stroke();
    x.beginPath();
    x.moveTo(8, H / 2);
    x.quadraticCurveTo(W * 0.5, H * 0.44, W - 8, H * 0.47);
    x.strokeStyle = 'rgba(214, 206, 200, 0.5)';
    x.stroke();
    return c;
  }

  /** Lá sen: đĩa tròn hơi khuyết, gân toả từ tâm */
  function buildPad(seed) {
    var S = 128;
    var m = S / 2;
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var rand = E.mulberry32(seed);
    x.beginPath();
    for (var i = 0; i <= 40; i++) {
      var a = (i / 40) * TAU;
      var notch = Math.abs(a - Math.PI) < 0.22 ? 0.55 : 1;
      var r = m * 0.92 * notch * (0.97 + 0.03 * Math.sin(a * 5 + seed));
      var px = m + Math.cos(a) * r;
      var py = m + Math.sin(a) * r * 0.42;
      if (i) x.lineTo(px, py);
      else x.moveTo(px, py);
    }
    x.closePath();
    var g = x.createLinearGradient(0, m * 0.6, 0, m * 1.4);
    g.addColorStop(0, 'rgba(226, 234, 226, 0.95)');
    g.addColorStop(1, 'rgba(196, 210, 202, 0.9)');
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = 'rgba(150, 170, 164, 0.6)';
    x.lineWidth = 1.2;
    x.stroke();
    x.beginPath();
    for (i = 0; i < 9; i++) {
      var av = (i / 9) * TAU;
      x.moveTo(m, m);
      x.lineTo(m + Math.cos(av) * m * 0.8, m + Math.sin(av) * m * 0.34);
    }
    x.strokeStyle = 'rgba(160, 178, 170, 0.45)';
    x.lineWidth = 0.9;
    x.stroke();
    return c;
  }

  /**
   * Uyên ương nhìn ngang, quay mặt sang +x, mặt nước ở y = 0 (đơn vị thiết kế của con chim; ảnh nướng phủ x -24..18,
   * y -20..3).
   * 2026-10-27 (user: "thiết kế đôi uyên ương đẹp hơn, chi tiết hơn"): vẽ lại theo đúng uyên ương thật, tô kiểu MÀU
   * NƯỚC NHẠT cho hợp tông trắng của mẫu.
   *   Trống: mỏ đỏ; VỆT MÀY TRẮNG hình lưỡi liềm từ mắt quét ra sau; mào dài ngả về sau (đỉnh xanh rêu, dưới nâu đồng);
   *          BỜM MÁ CAM toả xuống cổ; ngực tím mận có hai vạch trắng – đen; hông vàng bơ vân lông mảnh; đôi "CÁNH
   *          BUỒM" cam dựng trên lưng viền trắng; lưng nâu ô liu, lông cánh sọc đen trắng.
   *   Mái: đầu xám, VÀNH MẮT TRẮNG kéo thành vệt ra sau; mào nhỏ; họng nhạt; thân nâu xám lốm đốm sáng; bụng trắng.
   * ⚠️ Nét viền rất mảnh và nhạt (màu nâu xám, không phải đen) — viền đậm là ra tranh tô màu thiếu nhi.
   */
  var VIEN = 'rgba(92, 78, 72, 0.55)';

  function grad(c, x0, y0, x1, y1, stops) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function veVien(c, w) {
    c.strokeStyle = VIEN;
    c.lineWidth = w || 0.18;
    c.stroke();
  }

  /** Thân chung hai con (trống to hơn chút nhờ ds khi nướng) — bầu dục thuôn, ngực nhô trước, đuôi vểnh nhẹ. */
  function bodyPath(c) {
    c.beginPath();
    c.moveTo(-14.4, -3.6);
    c.bezierCurveTo(-12.6, -7.0, -6.0, -8.9, 0.2, -8.6);
    c.bezierCurveTo(5.0, -8.8, 9.0, -8.4, 10.2, -5.4);
    c.bezierCurveTo(11.0, -2.8, 10.3, 0.4, 7.8, 1.5);
    c.lineTo(-9.8, 1.7);
    c.bezierCurveTo(-13.4, 1.2, -15.0, -1.0, -14.4, -3.6);
    c.closePath();
  }

  function headPath(c) {
    // đầu thuôn về trước, trán dốc, gáy tròn
    c.beginPath();
    c.moveTo(6.4, -12.2);
    c.bezierCurveTo(6.2, -14.8, 8.0, -16.4, 10.2, -16.3);
    c.bezierCurveTo(12.0, -16.2, 12.9, -15.0, 12.6, -13.2);
    c.bezierCurveTo(12.4, -11.9, 11.2, -11.2, 9.6, -11.1);
    c.bezierCurveTo(8.0, -11.0, 6.6, -11.3, 6.4, -12.2);
    c.closePath();
  }

  /* ⚠️ Cổ phải NGẮN và DÀY — cổ mảnh dài trông như con ngỗng (đã vấp ở bản vẽ lại đầu tiên). */
  function neckPath(c) {
    c.beginPath();
    c.moveTo(3.2, -6.8);
    c.bezierCurveTo(4.4, -9.4, 5.4, -11.6, 6.6, -12.8);
    c.lineTo(11.8, -11.8);
    c.bezierCurveTo(11.4, -9.6, 10.6, -7.6, 9.8, -5.6);
    c.closePath();
  }

  function billPath(c, len) {
    c.beginPath();
    c.moveTo(12.3, -14.3);
    c.bezierCurveTo(13.6, -14.4, 14.8, -14.0, 12.3 + len, -13.2);
    c.bezierCurveTo(14.9, -12.6, 13.6, -12.4, 12.2, -12.6);
    c.closePath();
  }

  function eye(c, x, y) {
    c.beginPath();
    c.arc(x, y, 0.48, 0, TAU);
    c.fillStyle = '#2a2524';
    c.fill();
    c.beginPath();
    c.arc(x - 0.15, y - 0.17, 0.16, 0, TAU);
    c.fillStyle = 'rgba(255, 255, 255, 0.95)';
    c.fill();
  }

  /** Vân lông mảnh (gợn sóng ngang) trong vùng đang clip. */
  function vanLong(c, x0, x1, y0, y1, buoc, mau, w) {
    c.strokeStyle = mau;
    c.lineWidth = w;
    for (var y = y0; y <= y1; y += buoc) {
      c.beginPath();
      c.moveTo(x0, y);
      for (var x = x0; x <= x1; x += 0.8) c.lineTo(x, y + Math.sin(x * 2.4 + y * 3.1) * 0.12);
      c.stroke();
    }
  }

  /** "Cánh buồm" cam của con trống: quạt lông dựng đứng, viền trắng, có tia lông. */
  function sail(c, dx, dy, sc, toi) {
    c.save();
    c.translate(dx, dy);
    c.scale(sc, sc);
    c.beginPath();
    c.moveTo(-4.2, -7.2);
    c.bezierCurveTo(-4.6, -10.4, -5.8, -13.2, -8.0, -14.6);
    c.bezierCurveTo(-9.0, -14.2, -10.6, -12.4, -11.0, -10.6);
    c.bezierCurveTo(-11.2, -8.8, -10.8, -7.2, -10.2, -6.0);
    c.bezierCurveTo(-8.2, -6.6, -6.2, -7.0, -4.2, -7.2);
    c.closePath();
    c.fillStyle = grad(c, -8, -14.6, -7, -6, toi
      ? [[0, '#e9a36c'], [0.6, '#d9844e'], [1, '#c4733f']]
      : [[0, '#ffcf98'], [0.45, '#f7a868'], [1, '#e88a4c']]);
    c.fill();
    veVien(c, 0.18);
    // tia lông
    c.strokeStyle = toi ? 'rgba(150, 86, 46, 0.45)' : 'rgba(176, 98, 50, 0.45)';
    c.lineWidth = 0.12;
    for (var i = 0; i < 6; i++) {
      var k = i / 5;
      c.beginPath();
      c.moveTo(-4.6 - k * 5.4, -7.0 + k * 0.9);
      c.quadraticCurveTo(-6.2 - k * 3.4, -10.6 + k * 0.6, -8.0 - k * 2.4, -14.2 + k * 2.6);
      c.stroke();
    }
    // mép sau viền trắng + mép đen mảnh (đặc trưng cánh buồm uyên ương)
    c.beginPath();
    c.moveTo(-8.0, -14.6);
    c.bezierCurveTo(-9.0, -14.2, -10.6, -12.4, -11.0, -10.6);
    c.bezierCurveTo(-11.2, -8.8, -10.8, -7.2, -10.2, -6.0);
    c.strokeStyle = 'rgba(255, 252, 246, 0.95)';
    c.lineWidth = 0.42;
    c.stroke();
    c.strokeStyle = 'rgba(60, 46, 42, 0.55)';
    c.lineWidth = 0.12;
    c.stroke();
    c.restore();
  }

  function drawMale(c) {
    var i;
    // ── đuôi ──
    c.beginPath();
    c.moveTo(-12.8, -5.4);
    c.bezierCurveTo(-15.8, -6.6, -18.6, -7.4, -21.0, -7.8);
    c.bezierCurveTo(-18.2, -5.0, -15.6, -2.8, -12.6, -1.2);
    c.closePath();
    c.fillStyle = grad(c, -21, -7.8, -12.6, -1.2, [[0, '#7e7468'], [1, '#a59a8b']]);
    c.fill();
    veVien(c);

    // ── cánh buồm phía XA (sau thân, nhỏ và sẫm hơn) ──
    sail(c, 1.4, 0.5, 0.9, true);

    // ── cổ: bờm cam ──
    neckPath(c);
    c.fillStyle = grad(c, 5, -12, 10, -6, [[0, '#f6b778'], [1, '#e9955c']]);
    c.fill();   // ⚠️ không viền cổ: viền làm cổ thành một khối hộp tách rời đầu và thân

    // ── thân ──
    bodyPath(c);
    c.fillStyle = grad(c, 0, -9, 0, 1.8, [[0, '#f4dcae'], [0.55, '#ecc68c'], [1, '#e2b57a']]);
    c.fill();
    veVien(c, 0.2);
    c.save();
    bodyPath(c);
    c.clip();
    // vân lông mảnh trên hông vàng bơ
    vanLong(c, -12, 4, -5.2, 0.6, 0.62, 'rgba(160, 112, 62, 0.28)', 0.08);
    // lưng + cánh nâu ô liu phía trên
    c.beginPath();
    c.moveTo(4.4, -7.6);
    c.bezierCurveTo(-1.5, -9.4, -8.0, -9.0, -13.0, -6.2);
    c.lineTo(-13.4, -4.4);
    c.bezierCurveTo(-9.0, -4.2, -4.8, -4.8, -1.0, -5.6);
    c.bezierCurveTo(1.6, -6.1, 3.2, -6.6, 4.4, -7.6);
    c.closePath();
    c.fillStyle = grad(c, 0, -9.4, 0, -4.4, [[0, '#8d8172'], [1, '#a8998a']]);
    c.fill();
    // lông cánh sọc đen – trắng ở cuối lưng
    for (i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-6.0 - i * 1.5, -5.2 + i * 0.12);
      c.quadraticCurveTo(-8.6 - i * 1.4, -4.6 + i * 0.1, -11.4 - i * 0.9, -3.4 + i * 0.25);
      c.strokeStyle = i % 2 ? 'rgba(250, 248, 244, 0.95)' : 'rgba(54, 46, 44, 0.75)';
      c.lineWidth = 0.32;
      c.stroke();
    }
    // ngực tím mận phía trước
    c.beginPath();
    c.moveTo(3.4, -8.6);
    c.bezierCurveTo(5.4, -6.2, 5.6, -2.0, 4.6, 1.8);
    c.lineTo(12, 1.8);
    c.lineTo(12, -9);
    c.closePath();
    c.fillStyle = grad(c, 4, -8, 10, 1, [[0, '#9d6a80'], [0.6, '#b98598'], [1, '#c99aaa']]);
    c.fill();
    // hai vạch trắng + đen ngăn ngực với hông
    [[2.4, 'rgba(255, 253, 250, 0.98)', 0.5], [3.1, 'rgba(48, 40, 42, 0.8)', 0.22], [1.5, 'rgba(255, 253, 250, 0.95)', 0.42], [2.0, 'rgba(48, 40, 42, 0.7)', 0.18]]
      .forEach(function (v) {
        c.beginPath();
        c.moveTo(v[0] + 0.6, -7.8);
        c.bezierCurveTo(v[0] + 1.8, -5.4, v[0] + 1.8, -2.6, v[0] + 1.0, -0.2);
        c.strokeStyle = v[1];
        c.lineWidth = v[2];
        c.stroke();
      });
    // bụng trắng sát nước + bóng nước
    c.fillStyle = grad(c, 0, -2.2, 0, 1.8, [[0, 'rgba(255, 255, 255, 0)'], [0.55, 'rgba(250, 251, 253, 0.7)'], [1, 'rgba(176, 192, 212, 0.75)']]);
    c.fillRect(-16, -2.4, 30, 4.4);
    c.restore();

    // ── cánh buồm phía GẦN ──
    sail(c, 0, 0, 1, false);

    /* ── bờm má cam: CHÙM LÔNG NHỌN toả từ má xuống cổ, chìa ra ngoài viền cổ, dài ngắn so le ──
       (tô một mảng cam phẳng thì trông như cái khăn quàng) */
    for (i = 0; i < 16; i++) {
      var k = i / 15;
      var dai = 0.8 + 0.2 * Math.sin(i * 2.3);
      // gốc lông dọc theo má, ngọn toả ngược ra sau gáy thành hình quạt — chìa ra ngoài viền cổ
      var gx = 11.8 - k * 1.6;
      var gy = -12.9 + k * 1.4;
      var ex = gx - 4.2 * dai - 3.2;
      var ey = gy + (-0.6 + k * 4.4) * dai;
      c.beginPath();
      c.moveTo(gx, gy - 0.25);
      c.quadraticCurveTo((gx + ex) / 2 + 0.2, (gy + ey) / 2 - 0.7, ex, ey);
      c.quadraticCurveTo((gx + ex) / 2 + 0.7, (gy + ey) / 2 + 0.1, gx, gy + 0.45);
      c.closePath();
      c.fillStyle = i % 3 === 0 ? 'rgba(226, 118, 54, 0.9)' : i % 3 === 1 ? 'rgba(246, 160, 92, 0.92)' : 'rgba(252, 196, 140, 0.9)';
      c.fill();
    }

    // ── mào: lông dài ngả về sau (đỉnh xanh rêu ánh đồng, dưới nâu đồng) ──
    var crest = [[9.6, -16.0, 7.6, 0.2], [9.0, -15.6, 8.4, 0.9], [8.4, -15.0, 7.8, 1.6], [7.8, -14.2, 6.8, 2.2]];
    for (i = 0; i < crest.length; i++) {
      var cx0 = crest[i][0];
      var cy0 = crest[i][1];
      var len = crest[i][2];
      c.beginPath();
      c.moveTo(cx0 + 1.0, cy0 - 0.2);
      c.quadraticCurveTo(cx0 - len * 0.55, cy0 - 1.0, cx0 - len, cy0 + crest[i][3]);
      c.quadraticCurveTo(cx0 - len * 0.5, cy0 + 0.6, cx0 + 0.6, cy0 + 1.1);
      c.closePath();
      c.fillStyle = grad(c, cx0, cy0, cx0 - len, cy0 + 1, i < 2
        ? [[0, '#6f8a76'], [1, '#9cab8e']]
        : [[0, '#b77a4e'], [1, '#d6a476']]);
      c.fill();
      veVien(c, 0.12);
    }

    // ── đầu ──
    headPath(c);
    c.fillStyle = grad(c, 7, -16, 12, -11, [[0, '#7d9483'], [0.35, '#f3ead9'], [1, '#f6e2c4']]);
    c.fill();
    veVien(c, 0.2);
    c.save();
    headPath(c);
    c.clip();
    // đỉnh đầu xanh rêu
    c.beginPath();
    c.ellipse(9.6, -16.6, 3.8, 1.9, -0.15, 0, TAU);
    c.fillStyle = 'rgba(106, 134, 114, 0.9)';
    c.fill();
    // má cam nhạt dưới mắt
    c.beginPath();
    c.ellipse(10.6, -11.6, 2.4, 1.4, -0.2, 0, TAU);
    c.fillStyle = 'rgba(246, 170, 108, 0.75)';
    c.fill();
    c.restore();
    // VỆT MÀY TRẮNG hình lưỡi liềm: rộng ở sau mắt, thon nhọn ra gáy / mào
    c.beginPath();
    c.moveTo(11.6, -14.9);
    c.bezierCurveTo(10.4, -15.6, 8.4, -15.4, 6.4, -14.6);
    c.bezierCurveTo(4.8, -14.0, 3.6, -13.6, 2.4, -13.4);
    c.bezierCurveTo(4.6, -13.0, 7.2, -13.2, 9.0, -13.6);
    c.bezierCurveTo(10.2, -13.9, 11.0, -14.2, 11.6, -14.9);
    c.closePath();
    c.fillStyle = 'rgba(255, 254, 250, 0.98)';
    c.fill();
    c.strokeStyle = 'rgba(120, 104, 92, 0.35)';
    c.lineWidth = 0.1;
    c.stroke();

    // ── mỏ đỏ, đầu mỏ nhạt ──
    billPath(c, 3.0);
    c.fillStyle = grad(c, 12.2, -14.4, 15.3, -12.6, [[0, '#e0614f'], [0.75, '#d24d3e'], [1, '#f4d4c8']]);
    c.fill();
    veVien(c, 0.14);

    eye(c, 11.5, -14.0);
  }

  function drawFemale(c) {
    var i;
    // đuôi
    c.beginPath();
    c.moveTo(-12.8, -5.2);
    c.bezierCurveTo(-15.6, -6.2, -18.0, -6.8, -20.2, -7.0);
    c.bezierCurveTo(-17.6, -4.8, -15.2, -2.8, -12.6, -1.2);
    c.closePath();
    c.fillStyle = grad(c, -20, -7, -12.6, -1.2, [[0, '#8e877f'], [1, '#b4aca3']]);
    c.fill();
    veVien(c);

    // cổ
    neckPath(c);
    c.fillStyle = grad(c, 5, -12, 10, -6, [[0, '#bdb8b5'], [1, '#c9bfb4']]);
    c.fill();

    // thân nâu xám
    bodyPath(c);
    c.fillStyle = grad(c, 0, -9, 0, 1.8, [[0, '#b3a698'], [0.5, '#c2b5a6'], [1, '#d8cfc4']]);
    c.fill();
    veVien(c, 0.2);
    c.save();
    bodyPath(c);
    c.clip();
    // cánh sẫm hơn, mép có vệt lam lục (gương cánh) và viền trắng
    c.beginPath();
    c.moveTo(4.0, -7.6);
    c.bezierCurveTo(-1.6, -9.2, -8.0, -8.8, -13.0, -6.0);
    c.lineTo(-13.4, -4.4);
    c.bezierCurveTo(-9.0, -4.0, -4.6, -4.6, -0.8, -5.4);
    c.bezierCurveTo(1.6, -6.0, 3.0, -6.6, 4.0, -7.6);
    c.closePath();
    c.fillStyle = grad(c, 0, -9.2, 0, -4.4, [[0, '#8f8479'], [1, '#a49789']]);
    c.fill();
    c.beginPath();
    c.moveTo(-6.4, -4.8);
    c.quadraticCurveTo(-9.6, -4.4, -12.6, -4.6);
    c.strokeStyle = 'rgba(110, 150, 160, 0.75)';
    c.lineWidth = 0.4;
    c.stroke();
    c.beginPath();
    c.moveTo(-6.2, -4.3);
    c.quadraticCurveTo(-9.4, -3.9, -12.4, -4.0);
    c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    c.lineWidth = 0.22;
    c.stroke();
    // đốm sáng lốm đốm trên ngực + hông
    for (i = 0; i < 26; i++) {
      var hx = -9 + E.hash2(i, 5) * 17;
      var hy = -6.4 + E.hash2(i, 9) * 5.4;
      if (hx < -2 && hy < -4.6) continue;   // không rải lên cánh
      c.beginPath();
      c.ellipse(hx, hy, 0.42, 0.26, 0.3, 0, TAU);
      c.fillStyle = 'rgba(246, 240, 230, 0.75)';
      c.fill();
    }
    vanLong(c, -12, 4, -4.4, 0.6, 0.7, 'rgba(110, 96, 84, 0.18)', 0.08);
    c.fillStyle = grad(c, 0, -2.2, 0, 1.8, [[0, 'rgba(255, 255, 255, 0)'], [0.55, 'rgba(250, 251, 253, 0.75)'], [1, 'rgba(176, 192, 212, 0.75)']]);
    c.fillRect(-16, -2.4, 30, 4.4);
    c.restore();

    // mào nhỏ sau gáy
    [[8.6, -15.4, 4.0, 0.6], [8.0, -14.8, 4.4, 1.2]].forEach(function (cr) {
      c.beginPath();
      c.moveTo(cr[0] + 0.8, cr[1] - 0.2);
      c.quadraticCurveTo(cr[0] - cr[2] * 0.55, cr[1] - 0.6, cr[0] - cr[2], cr[1] + cr[3]);
      c.quadraticCurveTo(cr[0] - cr[2] * 0.5, cr[1] + 0.6, cr[0] + 0.5, cr[1] + 1.0);
      c.closePath();
      c.fillStyle = grad(c, cr[0], cr[1], cr[0] - cr[2], cr[1] + 1, [[0, '#a7a3a4'], [1, '#c6c1bd']]);
      c.fill();
      veVien(c, 0.12);
    });

    // đầu xám, họng nhạt
    headPath(c);
    c.fillStyle = grad(c, 7, -16, 11, -11, [[0, '#9f9b9d'], [0.6, '#b9b4b3'], [1, '#e9e3dc']]);
    c.fill();
    veVien(c, 0.2);
    // vành mắt trắng + vệt trắng kéo ra sau (đặc trưng con mái)
    c.beginPath();
    c.arc(11.3, -14.0, 0.95, 0, TAU);
    c.fillStyle = 'rgba(255, 255, 255, 0.98)';
    c.fill();
    c.beginPath();
    c.moveTo(10.6, -14.3);
    c.bezierCurveTo(9.4, -14.4, 8.2, -14.0, 7.0, -13.3);
    c.bezierCurveTo(8.4, -13.5, 9.6, -13.6, 10.6, -13.6);
    c.closePath();
    c.fill();

    // mỏ xám, gốc hồng, đầu nhạt
    billPath(c, 2.6);
    c.fillStyle = grad(c, 12.2, -14.4, 14.9, -12.6, [[0, '#c9a3a0'], [0.4, '#8f8a8c'], [1, '#e2dcd6']]);
    c.fill();
    veVien(c, 0.14);

    eye(c, 11.3, -14.0);
  }

  function drawDuck(c, male) {
    if (male) drawMale(c);
    else drawFemale(c);
  }
  /** Vẽ sẵn một con chim thành ảnh; trả về ảnh + vị trí mặt nước trong ảnh */
  function bakeDuck(ds, male) {
    var W = Math.ceil(42 * ds);
    var H = Math.ceil(23 * ds);
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    x.translate(24 * ds, 20 * ds);
    x.scale(ds, ds);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    drawDuck(x, male);
    // phần thân sát / dưới mặt nước mờ dần — chim NỔI trong nước chứ không đặt cái đáy phẳng lên mặt hồ
    x.globalCompositeOperation = 'destination-out';
    var chim = x.createLinearGradient(0, -0.6, 0, 2.2);
    chim.addColorStop(0, 'rgba(0, 0, 0, 0)');
    chim.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
    chim.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
    x.fillStyle = chim;
    x.fillRect(-24, -0.6, 42, 3.6);
    x.globalCompositeOperation = 'source-over';
    return { img: c, ox: 24 * ds, oy: 20 * ds };
  }

  /** Bóng nước: lật ngược phần thân trên mặt nước, ép dẹt và rung theo từng lát */
  function reflect(ctx, d, x, y, t, u, alpha) {
    var strips = 24;   // 12 lát thì bóng chim màu nhìn rõ từng bậc thang
    var srcH = d.oy;
    var dstH = srcH * 0.58;
    for (var i = 0; i < strips; i++) {
      var sy = d.oy - ((i + 1) / strips) * srcH;
      var off = Math.sin(i * 0.45 - t * 2.1) * u * 0.15 * (i / strips + 0.2);
      ctx.globalAlpha = alpha * (1 - i / strips);
      ctx.drawImage(d.img, 0, sy, d.img.width, srcH / strips,
        x - d.ox + off, y + (i / strips) * dstH, d.img.width, dstH / strips + 0.8);
    }
  }

  E.define('uyen-uong', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var rand = s.rand;
      var i;
      s.waterY = Math.round(h * (P ? 0.76 : 0.72));
      s.base = buildBase(s);
      s.ripples = buildRipples(s);
      s.petalImg = buildPetal();
      s.pads = [buildPad(3), buildPad(11), buildPad(23)];
      s.spark = E.glow(24, [[0, 'rgba(255, 255, 255, 1)'], [0.35, 'rgba(246, 250, 255, 0.55)'], [1, 'rgba(226, 238, 252, 0)']]);
      s.bloom = E.glow(192, [[0, 'rgba(255, 255, 255, 0.85)'], [0.4, 'rgba(255, 252, 245, 0.35)'], [1, 'rgba(255, 250, 240, 0)']]);

      var fh = h - s.waterY;
      s.male = bakeDuck(u * (P ? 0.6 : 0.7), true);
      s.female = bakeDuck(u * (P ? 0.5 : 0.58), false);
      s.maleAt = [w * (P ? 0.3 : 0.335), s.waterY + fh * 0.62];
      s.femaleAt = [w * (P ? 0.73 : 0.675), s.waterY + fh * 0.4];

      s.padList = [];
      for (i = 0; i < 6; i++) {
        s.padList.push({
          img: i % 3,
          x: w * (0.04 + rand() * 0.92),
          y: s.waterY + fh * (0.12 + rand() * 0.82),
          r: u * (4.5 + rand() * 6),
          ph: rand() * TAU
        });
      }
      s.petals = [];
      for (i = 0; i < 16; i++) {
        s.petals.push({ x: rand() * w, y: rand() * s.waterY, size: u * (1.1 + rand() * 1.3), v: u * (0.7 + rand() * 1.1), sway: u * (2.5 + rand() * 4), ph: rand() * TAU, spin: 0.3 + rand() * 0.8 });
      }
      s.floats = [];
      for (i = 0; i < 7; i++) {
        s.floats.push({ x: rand() * w, y: s.waterY + fh * (0.15 + rand() * 0.8), size: u * (1 + rand() * 1.1), v: u * (0.12 + rand() * 0.3), ph: rand() * TAU });
      }
      s.sparks = [];
      var n = Math.round(46 * Math.sqrt((w * h) / (1920 * 1080)));
      for (i = 0; i < n; i++) {
        s.sparks.push({ x: rand() * w, y: rand() * h, r: u * (0.16 + rand() * 0.42), sp: 0.6 + rand() * 1.8, ph: rand() * TAU });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var wy = s.waterY;
      var i;
      var k;
      ctx.drawImage(s.base, 0, 0);

      var waves = [];
      var glow = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / (DROP * 2.2);
        if (q >= 0 && q < 1) {
          waves.push(q);
          glow = Math.max(glow, Math.sin(Math.PI * Math.min(1, q * 2)) * (1 - q));
        }
      }

      // mặt hồ: gợn sóng trôi rất chậm
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.4);
      var rx = -((t * u * 0.25) % w);
      ctx.drawImage(s.ripples, rx, wy);
      ctx.drawImage(s.ripples, rx + w, wy);
      ctx.globalAlpha = 1;

      for (i = 0; i < s.padList.length; i++) {
        var pd = s.padList[i];
        var pr = pd.r * (1 + 0.03 * Math.sin(t * 0.8 + pd.ph));
        ctx.globalAlpha = 0.9;
        ctx.drawImage(s.pads[pd.img], pd.x - pr, pd.y - pr * 0.42 + Math.sin(t * 0.9 + pd.ph) * u * 0.25, pr * 2, pr * 0.84);
      }

      for (i = 0; i < s.floats.length; i++) {
        var fl = s.floats[i];
        ctx.globalAlpha = 0.85;
        ctx.save();
        ctx.translate(wrap(fl.x + t * fl.v, w + u * 6) - u * 3, fl.y + Math.sin(t * 1.1 + fl.ph) * u * 0.2);
        ctx.rotate(Math.sin(t * 0.6 + fl.ph) * 0.25);
        ctx.drawImage(s.petalImg, -fl.size, -fl.size * 0.33, fl.size * 2, fl.size * 0.66);
        ctx.restore();
      }

      // đôi uyên ương: bóng đổ trên mặt nước, bóng phản chiếu, rồi thân
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#7d93b0";
      [[s.maleAt, 7.6], [s.femaleAt, 6.2]].forEach(function (d) {
        ctx.beginPath();
        ctx.ellipse(d[0][0] - u * 0.6, d[0][1] + u * 0.4, u * d[1], u * 1.25, 0, 0, TAU);
        ctx.fill();
      });
      var bobM = Math.sin(t * 0.9) * u * 0.22;
      var bobF = Math.sin(t * 0.9 + 1.1) * u * 0.2;
      reflect(ctx, s.male, s.maleAt[0], s.maleAt[1] + bobM, t, u, 0.4);
      reflect(ctx, s.female, s.femaleAt[0], s.femaleAt[1] + bobF, t, u, 0.34);
      ctx.globalAlpha = 1;
      ctx.drawImage(s.male.img, s.maleAt[0] - s.male.ox, s.maleAt[1] + bobM - s.male.oy);
      ctx.save();
      ctx.translate(s.femaleAt[0], s.femaleAt[1] + bobF);
      ctx.scale(-1, 1);
      ctx.drawImage(s.female.img, -s.female.ox, -s.female.oy);
      ctx.restore();

      // vòng sóng quanh chân mỗi con
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      [[s.maleAt, 1], [s.femaleAt, 0.8]].forEach(function (d) {
        for (var r = 0; r < 2; r++) {
          var rp = wrap(t * 0.32 + r * 0.5, 1);
          ctx.globalAlpha = 0.3 * (1 - rp) * d[1];
          ctx.lineWidth = Math.max(1, u * 0.12);
          ctx.beginPath();
          ctx.ellipse(d[0][0], d[0][1], u * (2.5 + 10 * rp) * d[1], u * (0.6 + 2.6 * rp) * d[1], 0, 0, TAU);
          ctx.stroke();
        }
      });

      // sóng lan giữa hai con khi đổi cảnh
      var mid = [(s.maleAt[0] + s.femaleAt[0]) / 2, (s.maleAt[1] + s.femaleAt[1]) / 2];
      for (i = 0; i < waves.length; i++) {
        for (k = 0; k < 3; k++) {
          var wq = waves[i] - k * 0.13;
          if (wq <= 0) continue;
          ctx.globalAlpha = 0.4 * Math.pow(1 - waves[i], 1.4);
          ctx.lineWidth = Math.max(1, u * (0.16 - k * 0.03));
          ctx.beginPath();
          ctx.ellipse(mid[0], mid[1], easeOut(wq) * w * 0.5, easeOut(wq) * w * 0.13, 0, 0, TAU);
          ctx.stroke();
        }
      }

      // cánh hoa rơi trên trời
      for (i = 0; i < s.petals.length; i++) {
        var p = s.petals[i];
        ctx.save();
        ctx.translate(p.x + Math.sin(t * 0.5 + p.ph) * p.sway, wrap(p.y + t * p.v, wy + u * 4) - u * 2);
        ctx.rotate(t * p.spin + p.ph);
        ctx.scale(1, Math.cos(t * 1.3 + p.ph) * 0.6 + 0.4);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(s.petalImg, -p.size, -p.size * 0.33, p.size * 2, p.size * 0.66);
        ctx.restore();
      }

      // bụi sáng + quầng sáng lúc đổi cảnh
      ctx.globalCompositeOperation = 'lighter';
      var count = Math.round(s.sparks.length * ev.detail);
      for (i = 0; i < count; i++) {
        var sp = s.sparks[i];
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * sp.sp + sp.ph), 5) * (0.6 + glow);
        if (a < 0.04) continue;
        var ss = sp.r * 2.8;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(s.spark, sp.x - ss / 2, sp.y - ss / 2, ss, ss);
      }
      if (glow > 0.01) {
        var bs = Math.max(w, h) * 0.5;
        ctx.globalAlpha = 0.45 * glow;
        ctx.drawImage(s.bloom, mid[0] - bs / 2, mid[1] - bs * 0.62, bs, bs);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  });
})();
