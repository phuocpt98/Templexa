/*
 * Mẫu slide ảnh "Lụa đỏ" (user đặt hàng 2026-09-30, kèm 3 ảnh mẫu).
 *
 * Ba thứ user yêu cầu, và chỗ làm từng thứ:
 *   1. Nền vải lụa đỏ          -> buildSilk(): nếp gấp dọc hai tần số + vệt sáng lụa chạy chậm.
 *   2. Chuyển cảnh TRƯỢT       -> slideIn(): ảnh cũ trượt hẳn ra khỏi khung theo hướng riêng của nó,
 *                                 ảnh mới trượt vào từ hướng khác. Bộ dựng chỉ vẽ MỘT cảnh mỗi khung hình,
 *                                 nên "nhường chỗ" phải làm bằng cách cảnh trước ra hết rồi cảnh sau vào —
 *                                 hai đoạn nối tiếp nhau nên mắt nhìn ra là một mạch.
 *   3. Vài trang có ảnh nền    -> photoBackdrop(): chính tấm ảnh trong khung được phóng to phủ cả màn,
 *      trùng với ảnh trong khung   hạ sáng và nhuộm đỏ, rồi khung ảnh đặt đè lên (đúng như ảnh mẫu 2 và 3).
 *
 * Bảy bố cục ảnh:
 *   man-lua (1)       ảnh nền trùng ảnh chính, khung ảnh thẳng giữa màn
 *   khung-nghieng (1) ảnh nền trùng ảnh chính, khung nghiêng lệch một bên, chừa chỗ cho chữ
 *   doi-lua (2)       một khung lớn + một khung nhỏ nghiêng, vào từ hai phía đối nhau
 *   ba-nep (3)        ba khung nghiêng so le
 *   bon-o (4)         lưới 2×2, vào xen kẽ trái phải
 *   nam-lua (5)       một khung lớn + bốn khung nhỏ quanh
 *   dai-sau (6)       dải 3×2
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

  var GOLD = '#e7c06a';

  // ── Nền vải ─────────────────────────────────────────────────────────────
  /**
   * Tấm nhung đỏ. Nếp gấp làm bằng MỘT dải màu ngang có hàng trăm điểm dừng:
   * mỗi điểm lấy độ sáng từ hai hàm sin chồng nhau (nếp lớn + nếp phụ), nên vải có nếp to
   * lẫn nếp nhỏ như vải thật, mà vẽ chỉ tốn một lần fill.
   */
  function buildSilk(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');

    // Nếp vải: mỗi điểm dừng lấy độ sáng từ hai hàm sin chồng nhau — nếp rủ lớn + nếp phụ chen giữa.
    var steps = 260;
    var folds = [];
    for (var i = 0; i <= steps; i++) {
      var k = i / steps;
      var big = Math.sin(k * TAU * 3.2 + 0.7);
      var small = Math.sin(k * TAU * 9.7 + 2.1) * 0.4;
      folds.push(clamp01((big + small + 1.4) / 2.8));
    }

    var grad = g.createLinearGradient(0, 0, W, 0);
    folds.forEach(function (fold, i) {
      var lit = Math.pow(fold, 1.5);
      grad.addColorStop(i / steps, 'rgb(' + Math.round(lerp(66, 226, lit)) + ', '
        + Math.round(lerp(4, 32, lit)) + ', ' + Math.round(lerp(13, 52, lit)) + ')');
    });
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    // Dải sáng rất mảnh ngay đỉnh mỗi nếp: đây mới là thứ làm vải đọc ra "lụa" chứ không phải giấy đỏ.
    var spec = g.createLinearGradient(0, 0, W, 0);
    folds.forEach(function (fold, i) {
      spec.addColorStop(i / steps, 'rgba(255, 138, 120, ' + (Math.pow(fold, 7) * 0.5).toFixed(3) + ')');
    });
    g.fillStyle = spec;
    g.fillRect(0, 0, W, H);

    // tối dần lên đỉnh và xuống đáy: rèm rủ nên hai đầu ít ánh sáng hơn khúc giữa
    var shade = g.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(24, 2, 8, .45)');
    shade.addColorStop(0.4, 'rgba(24, 2, 8, 0)');
    shade.addColorStop(0.74, 'rgba(24, 2, 8, .06)');
    shade.addColorStop(1, 'rgba(16, 1, 6, .48)');
    g.fillStyle = shade;
    g.fillRect(0, 0, W, H);

    // sợi vải: vệt dọc rất mảnh, chỉ để mặt vải không phẳng lì
    g.globalAlpha = 0.05;
    g.strokeStyle = '#ffd9b0';
    g.lineWidth = Math.max(1, R.u * 0.05);
    for (var v = 0; v < 140; v++) {
      var vx = hash(v * 3.7) * W;
      g.beginPath();
      g.moveTo(vx, 0);
      g.lineTo(vx + (hash(v * 5.1) - 0.5) * R.u * 2, H);
      g.stroke();
    }
    g.globalAlpha = 1;
    return c;
  }

  /** Quầng sáng vàng ấm ở giữa màn, để khung ảnh và chữ luôn có nền sáng hơn nền vải */
  function buildHalo(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var rad = g.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.hypot(W, H) * 0.52);
    rad.addColorStop(0, 'rgba(255, 146, 108, .13)');
    rad.addColorStop(0.45, 'rgba(255, 110, 80, .05)');
    rad.addColorStop(1, 'rgba(255, 100, 74, 0)');
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Vệt sáng lụa: một dải sáng nghiêng quét ngang tấm vải rồi quay lại */
  function silkSweep(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var k = (wall % 14) / 14;
    var x = lerp(-W * 0.4, W * 1.4, k);
    var wide = W * 0.3;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var g = ctx.createLinearGradient(x - wide, 0, x + wide, H);
    g.addColorStop(0, 'rgba(255, 170, 130, 0)');
    g.addColorStop(0.5, 'rgba(255, 186, 146, .1)');
    g.addColorStop(1, 'rgba(255, 170, 130, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /** Bụi vàng lơ lửng */
  function goldDust(ctx, R, wall) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var n = R.count(R.preview ? 26 : 46);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < n; i++) {
      var sp = 0.18 + hash(i * 3.1) * 0.4;
      var y = H - ((wall * u * sp + hash(i * 5.7) * H * 1.6) % (H * 1.35));
      var x = hash(i * 7.3) * W + Math.sin(wall * 0.5 + i * 1.7) * u * 2.2;
      var tw = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(wall * 0.8 + i * 2.3)), 2);
      var r = u * (0.16 + 0.32 * hash(i * 9.1)) * tw;
      ctx.globalAlpha = tw * 0.55;
      ctx.drawImage(R.spark, x - r * 3, y - r * 3, r * 6, r * 6);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Ảnh ─────────────────────────────────────────────────────────────────
  /**
   * Chính tấm ảnh trong khung, phóng to phủ cả màn làm nền (user: "khung ảnh và ảnh nền là ảnh giống nhau").
   * Phải hạ sáng và nhuộm đỏ, không thì khung ảnh trắng đặt lên trên sẽ chìm vào ảnh nền.
   */
  function photoBackdrop(ctx, R, slot, alpha, lt, dur) {
    if (alpha <= 0.01) return;
    var img = R.image(slot.file);
    if (!img) return;
    var W = R.W;
    var H = R.H;
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 3, lt, dur, 0.12));
    ctx.globalAlpha = alpha;
    var g = ctx.createLinearGradient(0, 0, W * 0.25, H);
    g.addColorStop(0, 'rgba(58, 4, 12, .34)');
    g.addColorStop(0.5, 'rgba(120, 10, 24, .2)');
    g.addColorStop(1, 'rgba(32, 2, 8, .46)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alpha;
    ctx.drawImage(R.silkEdge, 0, 0);
    // tối dần ra mép: khung ảnh trắng đặt giữa mới nổi lên khỏi ảnh nền
    var edge = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.22, W / 2, H * 0.46, Math.hypot(W, H) * 0.56);
    edge.addColorStop(0, 'rgba(30, 2, 8, 0)');
    edge.addColorStop(1, 'rgba(30, 2, 8, .6)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * Hai mép vải, cắt sẵn từ tấm nhung: đậm ở rìa, trong suốt dần vào giữa.
   * Dán đè lên ảnh nền để rèm đỏ vẫn hiện ra hai bên thay vì bị ảnh che sạch.
   */
  function buildSilkEdge(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.drawImage(R.silk, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    var m = g.createLinearGradient(0, 0, W, 0);
    m.addColorStop(0, 'rgba(0, 0, 0, 1)');
    m.addColorStop(0.24, 'rgba(0, 0, 0, .3)');
    m.addColorStop(0.4, 'rgba(0, 0, 0, 0)');
    m.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
    m.addColorStop(0.76, 'rgba(0, 0, 0, .3)');
    m.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.fillStyle = m;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /**
   * Độ dời và độ mờ của một khung ảnh trong lúc vào / ra.
   * dir < 0: vào từ mép trái rồi ra mép phải. dir > 0: ngược lại.
   * Đây là chỗ làm nên "ảnh cũ trượt đi nhường chỗ ảnh mới" — mỗi khung một hướng nên
   * khi đổi cảnh, cả bố cục tản ra rồi bố cục mới trượt vào chỗ trống.
   */
  function slideIn(R, lt, dur, delay, dirIn, dirOut) {
    // Vào nhanh hơn ra: chậm một nhịp là giữa hai cảnh lộ ra một khoảng màn trống không có ảnh nào.
    var e = enter(lt, delay, 0.72);
    var o = leave(lt, dur, 0.62);
    // Quãng trượt cố ý NGẮN HƠN nửa khung. Bộ dựng chỉ vẽ một cảnh mỗi khung hình, nên nếu ảnh cũ
    // trượt hẳn ra ngoài đúng lúc cảnh kết thúc thì tại điểm giao cả hai bố cục đều nằm ngoài khung
    // và màn trống mất một nhịp. Trượt ngắn + mờ dần thì lúc nào cũng còn ảnh trong khung.
    var span = R.W * 0.42;
    return {
      dx: (1 - e) * span * dirIn + (1 - o) * span * dirOut,
      dy: 0,
      a: Math.min(1, e * 1.9) * Math.min(1, o * 1.9)
    };
  }

  /** Hướng cả bố cục cũ trôi đi, luân phiên theo từng phần để hai phần liền nhau không trôi cùng chiều */
  function outDir(s) {
    return (s.slots[0] && s.slots[0].index % 2) ? -1 : 1;
  }

  /** Một khung ảnh kiểu ảnh in, có trượt */
  function frame(ctx, R, slot, cx, cy, w, h, opt) {
    var s = opt.s;
    if (s.a <= 0.01) return;
    K.drawPrint(ctx, R, {
      cx: cx + s.dx,
      cy: cy + s.dy,
      w: w,
      h: h,
      rot: opt.rot || 0,
      alpha: s.a,
      slot: slot,
      polaroid: opt.polaroid !== false,
      kb: opt.kb
    });
  }

  // ── Bố cục ──────────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* ẢNH NỀN TRÙNG ẢNH CHÍNH, KHUNG THẲNG GIỮA MÀN */
    'man-lua': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var fade = Math.min(1, enter(lt, 0, 1.1) * 1.5) * leave(lt, dur, 0.8);
      // phủ cả màn — không co giãn theo cỡ ảnh khách đặt. Kit cũ (Slide Studio đã cài) chưa có fullScreen thì vẽ thẳng.
      if (K.fullScreen) K.fullScreen(ctx, R, function () { photoBackdrop(ctx, R, slot, fade, lt, dur); });
      else photoBackdrop(ctx, R, slot, fade, lt, dur);
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.82 : 1.42), W * (P ? 0.78 : 0.44), H * (P ? 0.46 : 0.56));
      frame(ctx, R, slot, W / 2, H * (P ? 0.44 : 0.46), box.w, box.h, {
        s: slideIn(R, lt, dur, 0.02, 1, go),
        kb: K.kenBurns(slot.index, lt, dur, 0.07)
      });
    },

    /* ẢNH NỀN TRÙNG ẢNH CHÍNH, KHUNG NGHIÊNG LỆCH MỘT BÊN */
    'khung-nghieng': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var slot = s.slots[0];
      var fade = Math.min(1, enter(lt, 0, 1.1) * 1.5) * leave(lt, dur, 0.8);
      // phủ cả màn — không co giãn theo cỡ ảnh khách đặt. Kit cũ (Slide Studio đã cài) chưa có fullScreen thì vẽ thẳng.
      if (K.fullScreen) K.fullScreen(ctx, R, function () { photoBackdrop(ctx, R, slot, fade, lt, dur); });
      else photoBackdrop(ctx, R, slot, fade, lt, dur);
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.86 : 1.34), W * (P ? 0.72 : 0.34), H * (P ? 0.42 : 0.52));
      frame(ctx, R, slot, W * (P ? 0.54 : 0.68), H * (P ? 0.36 : 0.44), box.w, box.h, {
        s: slideIn(R, lt, dur, 0.02, 1, go),
        rot: 0.045 + Math.sin(lt * 0.7) * 0.006,
        kb: K.kenBurns(slot.index + 1, lt, dur, 0.06)
      });
    },

    /* MỘT KHUNG LỚN + MỘT KHUNG NHỎ NGHIÊNG, VÀO TỪ HAI PHÍA ĐỐI NHAU */
    'doi-lua': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var big = s.slots[0];
      var small = s.slots[1] || s.slots[0];
      var b = K.fit(K.aspectFor(big.photo, P ? 0.88 : 1.3), W * (P ? 0.64 : 0.36), H * (P ? 0.34 : 0.52));
      var m = K.fit(K.aspectFor(small.photo, P ? 0.9 : 1.2), W * (P ? 0.48 : 0.25), H * (P ? 0.26 : 0.36));
      frame(ctx, R, big, W * (P ? 0.44 : 0.36), H * (P ? 0.33 : 0.44), b.w, b.h, {
        s: slideIn(R, lt, dur, 0.02, -1, go),
        rot: -0.03,
        kb: K.kenBurns(big.index, lt, dur, 0.06)
      });
      frame(ctx, R, small, W * (P ? 0.6 : 0.72), H * (P ? 0.66 : 0.56), m.w, m.h, {
        s: slideIn(R, lt, dur, 0.16, 1, go),
        rot: 0.055,
        kb: K.kenBurns(small.index + 2, lt, dur, 0.06)
      });
    },

    /* BA KHUNG NGHIÊNG SO LE */
    'ba-nep': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      // Khung in cao hơn phần ảnh vì còn viền và đáy dày, nên ô phải để thấp hơn bề ngang
      var bw = W * (P ? 0.4 : 0.23);
      var bh = bw * (P ? 1 : 1.12);
      s.slots.forEach(function (slot, i) {
        var k = i / 2;
        var cx = P ? W * (i % 2 ? 0.66 : 0.34) : W * (0.22 + 0.28 * i);
        var cy = P ? H * (0.24 + 0.27 * i) : H * (0.42 + (i % 2 ? 0.1 : -0.06));
        frame(ctx, R, slot, cx, cy, bw, bh, {
          s: slideIn(R, lt, dur, 0.02 + i * 0.12, i % 2 ? 1 : -1, go),
          rot: (i - 1) * 0.06,
          kb: K.kenBurns(slot.index + i * 3, lt, dur, 0.05)
        });
      });
    },

    /* LƯỚI 2×2, VÀO XEN KẼ TRÁI PHẢI */
    'bon-o': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var bw = W * (P ? 0.34 : 0.2);
      var bh = bw * 0.92;
      s.slots.forEach(function (slot, i) {
        var col = i % 2;
        var row = i < 2 ? 0 : 1;
        frame(ctx, R, slot, W * (0.5 + (col ? 0.5 : -0.5) * (P ? 0.44 : 0.3)),
          H * (0.5 + (row ? 0.5 : -0.5) * (P ? 0.44 : 0.42)), bw, bh, {
            s: slideIn(R, lt, dur, 0.02 + i * 0.1, col ? 1 : -1, go),
            rot: (col ? 1 : -1) * 0.035,
            kb: K.kenBurns(slot.index + i * 4, lt, dur, 0.05)
          });
      });
    },

    /* MỘT KHUNG LỚN + BỐN KHUNG NHỎ QUANH */
    'nam-lua': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var big = s.slots[0];
      var b = K.fit(K.aspectFor(big.photo, P ? 0.94 : 1.32), W * (P ? 0.56 : 0.3), H * (P ? 0.3 : 0.44));
      frame(ctx, R, big, W / 2, H * (P ? 0.4 : 0.44), b.w, b.h, {
        s: slideIn(R, lt, dur, 0.02, -1, go),
        kb: K.kenBurns(big.index, lt, dur, 0.06)
      });
      var sw = W * (P ? 0.28 : 0.155);
      var sh = sw * 1.08;
      var spots = P
        ? [[0.24, 0.13], [0.76, 0.13], [0.24, 0.72], [0.76, 0.72]]
        : [[0.15, 0.24], [0.85, 0.24], [0.15, 0.7], [0.85, 0.7]];
      s.slots.slice(1).forEach(function (slot, i) {
        var p = spots[i] || spots[0];
        frame(ctx, R, slot, W * p[0], H * p[1], sw, sh, {
          s: slideIn(R, lt, dur, 0.14 + i * 0.09, p[0] > 0.5 ? 1 : -1, go),
          rot: (p[0] > 0.5 ? 1 : -1) * 0.055,
          kb: K.kenBurns(slot.index + i * 5, lt, dur, 0.05)
        });
      });
    },

    /* DẢI 3×2 */
    'dai-sau': function (ctx, R, s, lt, dur) {
      var go = outDir(s);
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var cols = P ? 2 : 3;
      var bw = W * (P ? 0.3 : 0.17);
      var bh = bw * 0.92;
      s.slots.forEach(function (slot, i) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var rows = Math.ceil(s.slots.length / cols);
        var cx = W * ((col + 0.5) / cols);
        var cy = H * (0.5 + ((row + 0.5) / rows - 0.5) * 0.8);
        frame(ctx, R, slot, cx, cy, bw, bh, {
          s: slideIn(R, lt, dur, 0.02 + i * 0.075, row % 2 ? 1 : -1, go),
          rot: ((col - (cols - 1) / 2) * 0.035),
          kb: K.kenBurns(slot.index + i * 6, lt, dur, 0.045)
        });
      });
    }
  };

  K.define('lua-do', {
    ink: '#fff2e2',
    inkSoft: '#ffdfb4',
    accent: GOLD,
    accentDeep: '#c79a44',
    line: '231, 192, 106',
    metal: [[0, '#fff4d2'], [0.38, '#e7c06a'], [0.56, '#fff8e4'], [0.78, '#d3a34c'], [1, '#f6dca0']],
    shine: '255, 236, 190',
    textGlow: 'rgba(120, 12, 24, .8)',
    textHalo: 'rgba(48, 2, 10, .92)',
    paper: '#fffaf1',
    paperStroke: 'rgba(231, 192, 106, .55)',
    printRadius: 0.35,
    blank: '#5d0a16',
    blankLine: '231, 192, 106',
    blankText: '255, 236, 210',
    blankLabel: '236, 190, 150',
    shadow: 'rgba(24, 1, 6, .72)',
    shadowAlpha: 0.42,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '36, 2, 10',
    wash: '52, 3, 12',

    /** Chỉ vàng mảnh viền trong khung ảnh — nét trang trí duy nhất, để khung không bị trơ */
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.save();
      ctx.strokeStyle = 'rgba(231, 192, 106, .75)';
      ctx.lineWidth = Math.max(1, R.u * 0.06);
      var m = b * 0.45;
      ctx.strokeRect(x + m, y + m, w - m * 2, h - m * 2);
      ctx.restore();
    },

    layouts: LAYOUTS,

    setup: function (R) {
      R.spark = K.radialSprite(96, [[0, 'rgba(255, 246, 216, 1)'], [0.25, 'rgba(231, 192, 106, .7)'],
        [0.6, 'rgba(210, 150, 70, .2)'], [1, 'rgba(210, 150, 70, 0)']]);
    },

    layout: function (R) {
      R.silk = buildSilk(R);
      R.silkEdge = buildSilkEdge(R);
      R.halo = buildHalo(R);
    },

    background: function (ctx, R, wall) {
      ctx.drawImage(R.silk, 0, 0);
      silkSweep(ctx, R, wall);
      ctx.drawImage(R.halo, 0, 0);
      goldDust(ctx, R, wall);
    },

    frame: function (ctx, R) {
      // Viền mờ của bộ dựng vốn đậm dần ở đáy; nền vải đã tối sẵn nên phải nhẹ tay
      ctx.globalAlpha = 0.5;
      ctx.drawImage(R.vignette, 0, 0);
      ctx.globalAlpha = 1;
    }
  });
})(window);
