/*
 * Khung chung cho hiệu ứng nền vẽ bằng Canvas 2D (mẫu sao-bang, chu-hy, rong-phuong).
 * Lo phần lặp lại giữa các mẫu: kích thước canvas theo màn (giới hạn số điểm ảnh), chế độ manual cho xuất video,
 * pause/resume, mốc chuyển cảnh (drop) và màn đen lúc mở màn. Mẫu chỉ việc khai báo:
 *
 *   SlideEffect2D.define('<id>', {
 *     dropDuration: 1.2,                  // giây; chữ cảnh mới hiện ở 72% quãng này (SlideScenes.TIMING.mountAtFall)
 *     cham: 1.5,                          // (tuỳ chọn) làm chậm chuyển cảnh: mẫu thấy mốc như thể thời gian sau mốc trôi
 *                                         // chậm đi chừng ấy lần. Nhớ nhân dropDuration theo, kẻo chữ hiện quá sớm.
 *     layout: function (s) {},            // gọi mỗi khi đổi kích thước. s = { w, h, u, portrait, rand, density }
 *                                         // -> dựng sẵn lớp tĩnh (canvas phụ), vị trí, danh sách hạt...
 *     draw: function (ctx, s, t, ev) {}   // vẽ khung hình tại t (giây). ev = { drops: [giây...], scenes: [mã cảnh...], detail: 0..1 }
 *   });
 *   drop(atTime, sceneId): sceneId ('names' | 'date' | 'family', có thể thiếu) đi song song với drops trong ev.scenes —
 *   mẫu cần biết cảnh nào vừa hiện (vd than-quang đặt hình ở phía đối diện chữ) thì đọc, mẫu khác bỏ qua.
 *   });
 *
 * Mọi chuyển động phải tính trực tiếp từ t (không cộng dồn theo từng khung) để video xuất ra giống hệt màn chiếu.
 * s.u cùng công thức với --u của show.css nên hình vẽ và chữ co giãn cùng nhau.
 */
(function (root) {
  'use strict';

  var MAX_PIXELS = 2400000; // màn 4K vẽ ở ~2K rồi phóng lên
  var INTRO = 2.2;          // giây hiện dần từ màn đen — khớp mẫu sao-roi và đoạn tối dần cuối video

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Số 0..1 cố định theo cặp (a, b) — cho sự kiện lặp theo chu kỳ, vd sao băng thứ b của rãnh a. */
  function hash2(a, b) {
    var h = Math.imul((a | 0) + 0x27d4eb2d, 374761393) ^ Math.imul((b | 0) + 0x165667b1, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(v) {
    v = clamp01(v);
    return v * v * (3 - 2 * v);
  }

  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  var sprites = {};
  /** Đốm sáng tròn (vẽ sẵn một lần, dùng lại bằng drawImage). stops = [[vị trí 0..1, màu], ...] */
  function glow(radius, stops) {
    var r = Math.max(2, Math.ceil(radius));
    var key = r + JSON.stringify(stops);
    if (!sprites[key]) {
      var c = makeCanvas(r * 2, r * 2);
      var x = c.getContext('2d');
      var g = x.createRadialGradient(r, r, 0, r, r, r);
      for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      x.fillStyle = g;
      x.fillRect(0, 0, r * 2, r * 2);
      sprites[key] = c;
    }
    return sprites[key];
  }

  function create(canvas, options, spec) {
    var ctx = canvas.getContext('2d', { alpha: !!options.alpha });   // alpha: lớp phủ trong suốt (slide ảnh Cá Voi: cá lướt ĐÈ lên ảnh)
    if (!ctx) return null;

    /* Bộ chỉnh hiệu ứng (gói trả phí — user đặt hàng 2026-10-01). Nơi gọi truyền options.fx;
       tốc độ / độ đậm / tông màu thì khung chung tự lo, mẫu không phải biết gì. */
    var FX_DEF = { speed: 1, density: 1, scene: 1, strength: 1, burst: 1, hue: 0 };
    function fxNum(id) {
      var v = options.fx ? Number(options.fx[id]) : NaN;
      return isFinite(v) ? v : FX_DEF[id];
    }
    var manual = !!options.manual;
    var scale = manual ? 1 : Math.min(root.devicePixelRatio || 1, 1.5);
    var detail = 1;
    var width = 0;
    var height = 0;
    var state = null;
    var drops = [];
    var dropScenes = [];
    /* Tổng số mốc đã thả từ đầu. Danh sách `drops` chỉ giữ 8 mốc gần nhất; mẫu nào CỘNG DỒN hiệu ứng theo từng mốc
       (vd bẻ cong đồng hồ: tw += TUA mỗi lần chuyển cảnh) phải biết số mốc đã rơi khỏi danh sách, không thì tới mốc
       thứ 9 đồng hồ của nó LÙI LẠI một quãng — sao giật ngược về chỗ cũ rồi chạy lại (user báo 2026-10-25). */
    var dropTotal = 0;
    var start = performance.now();
    var lastFrame = start;
    var frameTimes = [];
    var raf = 0;

    function resize() {
      var cssW = manual ? options.width : (canvas.clientWidth || root.innerWidth);
      var cssH = manual ? options.height : (canvas.clientHeight || root.innerHeight);
      var s = manual ? 1 : scale;
      if (!manual && cssW * cssH * s * s > MAX_PIXELS) s = Math.sqrt(MAX_PIXELS / (cssW * cssH));
      var w = Math.max(1, Math.round(cssW * s));
      var h = Math.max(1, Math.round(cssH * s));
      if (state && w === width && h === height) return;
      width = canvas.width = w;
      height = canvas.height = h;
      var portrait = h > w * 1.25;
      state = {
        w: w,
        /* Cỡ theo điểm ảnh CSS (ở bản manual là đúng cỡ khung dựng). Mẫu nào đo chữ ở DOM rồi vẽ
           lên canvas thì cần tỉ lệ w/cssW để đổi toạ độ, vì canvas thường to hơn khung. */
        cssW: cssW,
        cssH: cssH,
        h: h,
        portrait: portrait,
        u: portrait ? Math.min(w * 0.0145, h * 0.0115) : Math.min(w * 0.01, h * 0.0178),
        // Mật độ của nơi gọi (bản xem trước nhẹ bớt) NHÂN với mật độ khách tự đặt (gói trả phí)
        density: (options.density || 1) * fxNum('density'),
        // Mẫu nào có hiệu ứng lúc đổi cảnh thì nhân vào độ mạnh (s.burst)
        burst: fxNum('burst'),
        opts: options,   // tuỳ chọn riêng của nơi gọi (vd mẫu slide ảnh tắt bớt chi tiết của nền)
        /* Canvas của hiệu ứng + chế độ dựng tay + hệ số tốc độ (gói trả phí): mẫu tự lo lớp chữ (chuHien) cần
           biết canvas để chèn lớp phủ cạnh nó, và cần `speed` vì `t` truyền vào draw() đã nhân tốc độ còn
           đồng hồ của chuHien thì chưa. */
        canvas: canvas,
        manual: manual,
        speed: fxNum('speed'),
        rand: mulberry32(2712)
      };
      spec.layout(state);
    }

    function draw(t) {
      resize();
      var hue = fxNum('hue');
      var strength = fxNum('strength');
      ctx.save();
      // Xoay tông màu cho cả hiệu ứng; chỉ bọc quanh phần vẽ nền nên chữ (nằm ở DOM) không đổi màu theo
      if (hue) ctx.filter = 'hue-rotate(' + hue + 'deg)';
      var tt = t * fxNum('speed');
      var ds = drops;
      if (spec.cham && spec.cham !== 1) {
        // Làm chậm RIÊNG chuyển cảnh: dời mốc sao cho (t − mốc) mẫu nhìn thấy = (t − mốc thật) / cham. Nền lúc yên vẫn
        // chạy theo t như cũ. Mẫu viết sẵn theo nhịp 1.4 s thì chỉ cần khai cham + dropDuration = 1.4 × cham.
        ds = [];
        for (var i = 0; i < drops.length; i++) ds.push(tt - (tt - drops[i]) / spec.cham);
      }
      spec.draw(ctx, state, tt, { drops: ds, scenes: dropScenes, detail: detail, dropsGone: dropTotal - drops.length });
      ctx.restore();
      if (strength < 1 && options.bg) {
        // Hạ độ đậm bằng cách phủ lại chính màu nền của mẫu -> hiệu ứng dịu đi mà cảnh không bị xám
        ctx.save();
        ctx.globalAlpha = 1 - strength;
        ctx.fillStyle = options.bg;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      if (t < INTRO) {
        ctx.globalAlpha = smooth(1 - t / INTRO);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = now - lastFrame;
      lastFrame = now;
      adaptQuality(dt);
      draw((now - start) / 1000);
    }

    // Máy yếu (dưới ~38 khung/giây): bớt hạt trước, rồi mới hạ độ phân giải
    function adaptQuality(dt) {
      if (document.hidden || dt > 250) return;
      frameTimes.push(dt);
      if (frameTimes.length < 90) return;
      var sum = 0;
      for (var i = 0; i < frameTimes.length; i++) sum += frameTimes[i];
      frameTimes.length = 0;
      if (sum / 90 <= 26) return;
      if (detail > 0.55) detail *= 0.75;
      else if (scale > 0.5) scale = Math.max(0.5, scale * 0.8);
    }

    function drop(atTime, sceneId) {
      var t = typeof atTime === 'number' ? atTime : (performance.now() - start) / 1000;
      drops.push(t);
      dropScenes.push(sceneId || null);
      dropTotal++;
      if (drops.length > 8) {
        drops.shift();
        dropScenes.shift();
      }
      return spec.dropDuration * 1000;
    }

    resize();
    if (!manual) raf = requestAnimationFrame(frame);

    /* Đồng hồ của hiệu ứng (giây) — cùng mốc với `t` truyền vào draw(). Mấy móc dưới đây cần nó để
       hẹn giờ cho hạt, chứ không được tự đếm giờ riêng (lệch một nhịp là hạt và chữ không khớp). */
    function dongHo() {
      return (performance.now() - start) / 1000;
    }

    var api = {
      drop: drop,
      dropDuration: spec.dropDuration * 1000,
      render: draw,
      pause: function () {
        cancelAnimationFrame(raf);
        raf = 0;
      },
      resume: function () {
        if (manual || raf) return;
        lastFrame = performance.now();
        raf = requestAnimationFrame(frame);
      },
      destroy: function () {
        cancelAnimationFrame(raf);
        raf = 0;
        if (spec.dongLai) spec.dongLai(state);
      }
    };

    /* ── Móc TUỲ CHỌN: mẫu nào tự lo hiệu ứng CHỮ thì khai `chuHien` / `chuTan` trong spec ──────
       show.js gọi `chuHien(node)` ngay sau khi gắn cảnh mới vào màn, và `chuTan(node)` ngay trước
       khi cảnh cũ rời đi. Mẫu không khai thì không có hàm — show.js tự bỏ qua, nên 57 mẫu còn lại
       không đổi gì. (Dùng cho "Sao rơi V2": sao kết tụ thành chữ rồi tan rã.) */
    if (spec.chuHien) {
      api.chuHien = function (node, animate) { return spec.chuHien(state, node, dongHo(), animate); };
    }
    if (spec.chuTan) {
      api.chuTan = function (node) { return spec.chuTan(state, node, dongHo()); };
    }
    return api;
  }

  function define(id, spec) {
    var registry = root.SlideTemplates = root.SlideTemplates || {};
    var tpl = registry[id] = registry[id] || {};
    tpl.createEffect = function (canvas, options) {
      return create(canvas, options || {}, spec);
    };
  }

  root.SlideEffect2D = {
    define: define,
    mulberry32: mulberry32,
    hash2: hash2,
    clamp01: clamp01,
    smooth: smooth,
    lerp: lerp,
    makeCanvas: makeCanvas,
    glow: glow
  };
})(window);
