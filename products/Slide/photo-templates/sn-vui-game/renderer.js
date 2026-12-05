/*
 * Mẫu slide ảnh sinh nhật "Thẻ nhân vật game" — phong cách HÀI HƯỚC, user đặt hàng 2026-10-02.
 *
 * Màn hình CHIA LÀM HAI KHU (đúng yêu cầu của user):
 *   - Khu ẢNH: ô chân dung nhân vật, viền neon bậc thang kiểu pixel, có vệt quét màn hình chạy qua.
 *   - Khu THÔNG TIN: bảng chỉ số — tên, CẤP ĐỘ (chính là số tuổi), ngày giờ, địa điểm, lời chúc.
 * Khổ ngang thì ảnh trái / bảng phải; khổ dọc thì ảnh trên / bảng dưới.
 *
 * Trò vui nằm ở bộ áo: thanh máu đầy dần, tim pixel, đồng xu xoay, con trỏ nhấp nháy, và mỗi lần
 * sang cảnh mới thì "LEVEL UP!" nảy lên kèm pháo điểm số.
 *
 * ⚠️ Nền TỐI: chữ sáng, textHalo là nệm TỐI.
 * ⚠️ Mọi cảnh chữ của bộ khung được gọi lại qua K.inZone trong khu thông tin — đừng sửa toạ độ ở đây,
 *    hãy sửa cỡ khu, cảnh gốc tự co theo.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var easeOut = K.easeOut;
  var enter = K.enter;
  var leave = K.leave;
  var hash = K.hash;

  var NIGHT = '#141033';
  var CYAN = '#45e0ff';
  var PINK = '#ff4fa3';
  var GOLD = '#ffd645';
  var MINT = '#6ee787';
  var FILL = 1.18;   // he so noi rong san khau anh (xem canh segment)

  /* ── Hai khu của màn hình ──────────────────────────────────────────────────
     ⚠️ `portrait` của MỖI KHU tính theo khổ CỦA CHÍNH KHU ĐÓ, không theo khổ màn hình: khu ảnh ở
     màn dọc là một ô NẰM NGANG (rộng hơn cao) nên bố cục "Ảnh cặp" phải xếp cạnh nhau; cứ để
     portrait của màn hình thì nó xếp chồng rồi tràn xuống dưới đáy ô. */
  function zonesOf(R) {
    var W = R.W;
    var H = R.H;
    var z = R.portrait
      ? {
        photo: { x: W * 0.06, y: H * 0.075, w: W * 0.88, h: H * 0.45 },
        info: { x: W * 0.06, y: H * 0.56, w: W * 0.88, h: H * 0.375, u: 0.86 }
      }
      : {
        photo: { x: W * 0.04, y: H * 0.1, w: W * 0.54, h: H * 0.8 },
        info: { x: W * 0.615, y: H * 0.1, w: W * 0.345, h: H * 0.8, u: 0.72 }
      };
    z.photo.portrait = z.photo.h > z.photo.w * 1.1;
    z.info.portrait = z.info.h > z.info.w * 1.1;
    return z;
  }

  /** Khung bậc thang kiểu pixel: mỗi góc bị "cắn" một miếng vuông */
  function pixelPath(ctx, x, y, w, h, c) {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w - c, y + c);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x + c, y + h - c);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.lineTo(x + c, y + c);
    ctx.closePath();
  }

  /** Trái tim pixel (thanh mạng sống) */
  function pixelHeart(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    var p = s / 5;
    [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
     [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [2, 4]]
      .forEach(function (c) { ctx.fillRect(x + c[0] * p, y + c[1] * p, p + 0.5, p + 0.5); });
  }

  /** Cảnh đang chiếu + đã chạy bao lâu — nền cần biết để loé theo nhịp chuyển cảnh */
  function sceneNow(R, t) {
    var sc = R.tl && R.tl.scenes;
    if (!sc || !sc.length) return null;
    var i = sc.length - 1;
    while (i > 0 && t < sc[i].start) i--;
    return { i: i, s: sc[i], lt: t - sc[i].start };
  }

  /** Mọi ô ảnh khách đã xếp — khu ảnh của các cảnh CHỮ lấy ở đây ra một tấm */
  function slotsOf(R) {
    var out = [];
    var sc = (R.tl && R.tl.scenes) || [];
    for (var i = 0; i < sc.length; i++) {
      if (sc[i].id === 'segment' && sc[i].slots) out = out.concat(sc[i].slots);
    }
    return out;
  }

  function pickSlot(R, seed) {
    var all = slotsOf(R);
    if (!all.length) return { index: 0, file: '', label: 'Ảnh 1' };
    return all[Math.abs(seed) % all.length];
  }

  K.define('sn-vui-game', {
    ink: '#eaf4ff',
    inkSoft: '#9fb4e0',
    accent: CYAN,
    accentDeep: GOLD,
    line: '69, 224, 255',
    metal: [[0, '#ffffff'], [0.35, CYAN], [0.68, '#2f8fd8'], [1, '#bff3ff']],
    shine: '220, 250, 255',
    textGlow: 'rgba(69, 224, 255, .6)',
    textOutline: { color: '#0b0a22', width: 0.05 },
    // Nền TỐI -> nệm sau chữ thường cũng TỐI
    textHalo: 'rgba(10, 8, 28, .92)',
    paper: '#0b0a22',
    paperStroke: 'rgba(69, 224, 255, .85)',
    printRadius: 0.2,
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      // Bốn dấu ngoặc góc kiểu khung ngắm của game
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = Math.max(1.5, u * 0.16);
      ctx.lineCap = 'square';
      var L = Math.min(w, h) * 0.13;
      [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + c[2] * L, c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0], c[1] + c[3] * L);
        ctx.stroke();
      });
      ctx.restore();
    },
    blank: '#191545',
    blankLine: '69, 224, 255',
    blankText: '234, 244, 255',
    blankLabel: '159, 180, 224',
    shadow: 'rgba(4, 3, 16, .85)',
    shadowAlpha: 0.65,
    portraitShadowAlpha: 0.6,
    mark: 'star',
    portrait: 'circle',
    vignette: '4, 3, 16',
    wash: '20, 16, 51',

    layout: function (R) {
      R.z = zonesOf(R);
      R.glow = K.radialSprite(64, [[0, 'rgba(180, 250, 255, .95)'], [0.4, 'rgba(69, 224, 255, .4)'], [1, 'rgba(69, 224, 255, 0)']]);
      // Pháo điểm số: những mảnh vuông nhỏ bắn lên mỗi lần sang cảnh
      R.sparks = [];
      var n = R.count(34);
      for (var i = 0; i < n; i++) {
        R.sparks.push({
          a: hash(i * 2.3) * TAU, sp: 0.55 + hash(i * 4.1) * 0.9,
          sz: 0.35 + hash(i * 6.7) * 0.5, spin: (hash(i * 8.9) - 0.5) * 7,
          col: [CYAN, PINK, GOLD, MINT][Math.floor(hash(i * 12.1) * 4)]
        });
      }
      // Bụi sao nền
      R.dust = [];
      var m = R.count(60);
      for (var j = 0; j < m; j++) {
        R.dust.push({ x: hash(j * 3.7), y: hash(j * 5.3), s: 0.12 + hash(j * 7.1) * 0.3, tw: hash(j * 9.7) * TAU });
      }
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var z = R.z;
      R.wallNow = wall;
      var cur = sceneNow(R, t);
      var pop = cur ? Math.pow(1 - clamp01(cur.lt / 1.0), 2) * R.burst : 0;
      R.sceneIdx = cur ? cur.i : 0;
      R.pop = pop;

      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, W, H);

      // Hào quang tím hồng ở đáy màn
      var warm = ctx.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, Math.max(W, H) * 0.8);
      warm.addColorStop(0, 'rgba(120, 44, 140, .55)');
      warm.addColorStop(1, 'rgba(20, 16, 51, 0)');
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, W, H);

      // ── Lưới neon chạy về xa ──
      var hz = H * 0.62;
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = 'rgba(255, 79, 163, .55)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      for (var i = -9; i <= 9; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + i * u * 1.6, hz);
        ctx.lineTo(W / 2 + i * u * 16, H + u * 2);
        ctx.stroke();
      }
      // vạch ngang dồn lại càng về xa càng sát — chạy về phía người xem
      for (var k = 0; k < 13; k++) {
        var q = ((k + (wall * 0.22) % 1) / 13);
        var yy = hz + (H - hz) * q * q * 1.08;
        if (yy > H + u) continue;
        ctx.globalAlpha = 0.14 + q * 0.4;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(W, yy);
        ctx.stroke();
      }
      ctx.restore();

      // ── Bụi sao ──
      ctx.save();
      ctx.fillStyle = '#dff6ff';
      R.dust.forEach(function (d) {
        var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(wall * 1.6 + d.tw));
        ctx.globalAlpha = a * 0.75;
        ctx.fillRect(d.x * W, ((d.y + wall * 0.004) % 1) * hz, u * d.s, u * d.s);
      });
      ctx.restore();

      // ── Hai khu: nền bảng ──
      [[z.photo, 'rgba(10, 8, 34, .82)', CYAN], [z.info, 'rgba(10, 8, 34, .88)', PINK]].forEach(function (p) {
        var zz = p[0];
        var c = Math.max(4, u * 1.1);
        ctx.save();
        pixelPath(ctx, zz.x, zz.y, zz.w, zz.h, c);
        ctx.fillStyle = p[1];
        ctx.fill();
        ctx.shadowColor = p[2];
        ctx.shadowBlur = u * (1.6 + pop * 2.4);
        ctx.strokeStyle = p[2];
        ctx.lineWidth = Math.max(1.5, u * 0.22);
        ctx.stroke();
        ctx.stroke();
        ctx.restore();
      });

      // Vệt quét màn hình chạy dọc khu ảnh
      ctx.save();
      pixelPath(ctx, z.photo.x, z.photo.y, z.photo.w, z.photo.h, Math.max(4, u * 1.1));
      ctx.clip();
      var sy = z.photo.y + ((wall * 0.18) % 1) * z.photo.h;
      var sw = ctx.createLinearGradient(0, sy - u * 3, 0, sy + u * 3);
      sw.addColorStop(0, 'rgba(69, 224, 255, 0)');
      sw.addColorStop(0.5, 'rgba(160, 245, 255, .16)');
      sw.addColorStop(1, 'rgba(69, 224, 255, 0)');
      ctx.fillStyle = sw;
      ctx.fillRect(z.photo.x, sy - u * 3, z.photo.w, u * 6);
      ctx.restore();
    },

    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var z = R.z;
      var P = R.portrait;
      var pop = R.pop || 0;

      // ── Thanh trên: PLAYER 1 + tim pixel + đồng xu ──
      ctx.save();
      ctx.font = K.fontOf({ font: R.fonts.ui, weight: 700 }, u * 1.45);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = GOLD;
      var ty = P ? u * 2.6 : u * 3.4;
      ctx.fillText('PLAYER 1', u * 2.6, ty);
      for (var i = 0; i < 3; i++) {
        pixelHeart(ctx, u * (9.6 + i * 2.2), ty - u * 0.85, u * 1.7,
                   i < 2 || (wall % 1.2) < 0.75 ? PINK : 'rgba(255, 79, 163, .3)');
      }
      // đồng xu xoay ở góc phải
      var cw = Math.abs(Math.cos(wall * 2.2));
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.ellipse(W - u * 3.4, ty, u * 0.95 * (0.25 + 0.75 * cw), u * 0.95, 0, 0, TAU);
      ctx.fill();
      ctx.textAlign = 'right';
      ctx.fillStyle = '#eaf4ff';
      ctx.fillText('x' + (R.data && R.data.age ? R.data.age : 1), W - u * 5, ty);
      ctx.restore();

      // ── Thanh máu dưới khu ảnh: đầy dần theo cảnh rồi giữ ──
      var bx = z.photo.x + u * 1.2;
      var bw = z.photo.w - u * 2.4;
      var by = z.photo.y + z.photo.h - u * 2.2;
      var fill = clamp01(0.35 + ((R.sceneIdx || 0) + 1) / Math.max(4, (R.tl && R.tl.scenes.length) || 8) * 0.65);
      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 34, .85)';
      ctx.fillRect(bx, by, bw, u * 1.1);
      ctx.fillStyle = MINT;
      ctx.fillRect(bx + u * 0.18, by + u * 0.18, (bw - u * 0.36) * fill, u * 0.74);
      ctx.strokeStyle = 'rgba(110, 231, 135, .8)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.strokeRect(bx, by, bw, u * 1.1);
      ctx.font = K.fontOf({ font: R.fonts.ui, weight: 700 }, u * 0.95);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0b0a22';
      ctx.fillText('HP', bx + u * 0.6, by + u * 0.55);
      ctx.restore();

      // ── Con trỏ nhấp nháy ở đầu bảng chỉ số ──
      if ((wall % 1) < 0.6) {
        ctx.save();
        ctx.fillStyle = GOLD;
        var px = z.info.x + u * 1.3;
        var py = z.info.y + u * 1.9;
        ctx.beginPath();
        ctx.moveTo(px, py - u * 0.6);
        ctx.lineTo(px + u * 1.05, py);
        ctx.lineTo(px, py + u * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ── "LEVEL UP!" + pháo điểm số mỗi lần sang cảnh ──
      if (pop > 0.01) {
        var cx = z.photo.x + z.photo.w / 2;
        var cy = z.photo.y + z.photo.h * 0.5;
        ctx.save();
        R.sparks.forEach(function (sp, i) {
          var d = (1 - pop) * u * 26 * sp.sp;
          ctx.save();
          ctx.globalAlpha = pop * 0.9;
          ctx.translate(cx + Math.cos(sp.a) * d, cy + Math.sin(sp.a) * d - (1 - pop) * u * 5);
          ctx.rotate(sp.a + (1 - pop) * sp.spin);
          ctx.fillStyle = sp.col;
          var s = u * sp.sz;
          ctx.fillRect(-s, -s, s * 2, s * 2);
          ctx.restore();
          void i;
        });
        ctx.globalAlpha = Math.min(1, pop * 1.6);
        ctx.font = K.fontOf({ font: R.fonts.name, weight: 800 }, u * (P ? 3.4 : 4));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(2, u * 0.4);
        ctx.strokeStyle = '#0b0a22';
        var ly = cy - u * (3 + (1 - pop) * 5);
        ctx.strokeText('LEVEL UP!', cx, ly);
        ctx.fillStyle = GOLD;
        ctx.fillText('LEVEL UP!', cx, ly);
        ctx.restore();
      }
    },

    // ── Cảnh: chữ vào khu thông tin, ảnh vào khu ảnh ──────────────────────────
    scenes: (function () {
      function photoPanel(ctx, R, slot, lt, dur, seed) {
        var z = R.z.photo;
        var e = enter(lt, 0.15, 1.0);
        var out = leave(lt, dur, 0.9);
        // Chừa chỗ cho thanh HP ở đáy ô nên khung ảnh lệch lên một chút
        var box = K.fit(K.aspectFor(slot.photo, z.portrait ? 0.86 : 1.3), z.w * 0.9, z.h * 0.82);
        K.drawPrint(ctx, R, {
          cx: z.x + z.w / 2,
          cy: z.y + z.h * 0.455 + (1 - e) * R.u * 2.5,
          w: box.w, h: box.h,
          rot: 0,
          scale: lerp(0.93, 1, e),
          alpha: Math.min(1, e * 1.4) * out,
          slot: slot,
          kb: K.kenBurns(seed, lt, dur, 0.06)
        });
      }

      /** Bảng chỉ số: khung trong mờ + nhãn "CHỈ SỐ NHÂN VẬT" trước khi gọi cảnh chữ gốc */
      function statPlate(ctx, R, lt, dur) {
        var z = R.z.info;
        var u = R.u;
        var e = easeOut(lt / 0.8);
        var out = leave(lt, dur, 0.7);
        var a = clamp01(e) * out;
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.font = K.fontOf({ font: R.fonts.ui, weight: 700 }, u * 1.15);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(159, 180, 224, .95)';
        ctx.fillText('CHỈ SỐ NHÂN VẬT', z.x + u * 2.9, z.y + u * 1.9);
        ctx.restore();
      }

      function split(name) {
        return function (ctx, R, s, lt, dur) {
          var idx = (R.tl && R.tl.scenes ? R.tl.scenes.indexOf(s) : 0) + 1;
          photoPanel(ctx, R, pickSlot(R, idx * 2), lt, dur, idx * 3 + 1);
          statPlate(ctx, R, lt, dur);
          K.inZone(ctx, R, R.z.info, function () {
            K.SCENES[name](ctx, R, s, lt, dur);
          });
        };
      }

      return {
        bdOpening: split('bdOpening'),

        bdHero: function (ctx, R, s, lt, dur) {
          var d = R.data;
          photoPanel(ctx, R, { index: -1, label: 'Ảnh nhân vật chính', file: K.slotSrc(d, 'heroPhoto', d.heroPhoto), photo: null }, lt, dur, 2);
          statPlate(ctx, R, lt, dur);
          K.inZone(ctx, R, R.z.info, function () {
            var T = R.T;
            var W = R.W;
            var H = R.H;
            var u = R.u;
            var out = leave(lt, dur, 0.9);
            var ph = d.placeholder || {};
            var e0 = enter(lt, 0.35, 1.1);
            var e1 = enter(lt, 0.75, 1.3);
            var e2 = enter(lt, 1.2, 1.3);
            var cap = R.text({ text: 'Nhân vật chính', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.3, upper: true, color: T.accentDeep, maxWidth: W * 0.84 });
            K.put(ctx, cap, W / 2, H * 0.3, e0 * out, (1 - e0) * u);
            var nm = R.text({ text: d.name, font: R.fonts.name, size: u * (R.portrait ? 6.2 : 5.2), gradient: true, maxWidth: W * 0.86 });
            K.put(ctx, nm, W / 2, H * 0.46, e1 * out * (ph.name ? 0.45 : 1), (1 - e1) * u * 1.8);
            if (d.age) {
              var sub = R.text({ text: (K.ageLabel(d, 'Cấp độ') || 'Cấp độ').toUpperCase() + ' ' + d.age, font: R.fonts.body, size: u * 2, weight: 700, spacing: 0.18, color: T.accent, maxWidth: W * 0.84 });
              K.put(ctx, sub, W / 2, H * 0.63, e2 * out, (1 - e2) * u);
            }
          });
        },

        storyTitle: split('storyTitle'),
        story: function (ctx, R, s, lt, dur) {
          var item = (R.data.story || [])[s.index] || {};
          var slot = item.photo
            ? { index: -1, label: 'Ảnh kỷ niệm', file: K.slotSrc(R.data, 'story:' + s.index, item.photo), photo: null }
            : pickSlot(R, (s.index + 1) * 5);
          photoPanel(ctx, R, slot, lt, dur, (s.index + 1) * 7);
          statPlate(ctx, R, lt, dur);
          K.inZone(ctx, R, R.z.info, function () {
            K.SCENES.story(ctx, R, s, lt, dur);
          });
        },

        bdParty: split('bdParty'),
        bdWish: split('bdWish'),
        thanks: split('thanks'),

        /* Cảnh ẢNH: bố cục ảnh của bộ khung chạy gọn trong khu ảnh; khu thông tin giữ thẻ tên + cấp độ
           để màn hình lúc nào cũng đủ HAI KHU đúng như user yêu cầu. */
        segment: function (ctx, R, s, lt, dur) {
          var z = R.z.photo;
          /* ⚠️ Phải CẮT theo đúng ô: bố cục "Ảnh tràn màn hình" vẽ kín cả khu nên không cắt là
             ảnh trèo ra ngoài viền neon, nhìn như lỗi. Chừa đáy cho thanh HP. */
          var h = z.h - R.u * 2.6;
          ctx.save();
          pixelPath(ctx, z.x, z.y, z.w, h, Math.max(4, R.u * 1.1));
          ctx.clip();
          /* Sân khấu NỚI RỘNG hơn ô thật: bố cục ảnh của bộ khung chỉ dùng tới 64–84% bề ngang
             "màn hình" nên để đúng cỡ ô thì ảnh bé tẹo, hở ra một vành trống quanh. Nới ra rồi
             cắt theo ô là ảnh choán gần kín mà vẫn không trèo ra ngoài viền neon. */
          // Bố cục nhiều ảnh thì nới nhẹ thôi: nới mạnh là mép ảnh ngoài cùng bị cắt, trông như lỗi cắt ảnh
          var f = s.slots && s.slots.length > 1 ? 1.06 : FILL;
          K.inZone(ctx, R, {
            x: z.x - z.w * (f - 1) / 2, y: z.y - h * (f - 1) / 2,
            w: z.w * f, h: h * f, portrait: z.portrait
          }, function () {
            K.SCENES.segment(ctx, R, s, lt, dur);
          });
          ctx.restore();
          statPlate(ctx, R, lt, dur);
          K.inZone(ctx, R, R.z.info, function () {
            var d = R.data;
            var T = R.T;
            var W = R.W;
            var H = R.H;
            var u = R.u;
            var out = leave(lt, dur, 0.8);
            var ph = d.placeholder || {};
            var e0 = enter(lt, 0.2, 1.0);
            var e1 = enter(lt, 0.5, 1.2);
            var nm = R.text({ text: d.name, font: R.fonts.name, size: u * (R.portrait ? 5.4 : 4.6), gradient: true, maxWidth: W * 0.86 });
            K.put(ctx, nm, W / 2, H * (d.age ? 0.36 : 0.47), e0 * out * (ph.name ? 0.45 : 1), (1 - e0) * u * 1.4);
            if (d.age) {
              /* Mẫu này có chữ riêng "Cấp độ" thay cho "Tuổi" — K.ageLabel giữ chữ ấy khi khách chưa
                 đổi, và nhường ngay khi khách gõ chữ của mình. */
              var lbTxt = K.ageLabel(d, 'Cấp độ');
              if (lbTxt) {
                var lb = R.text({ text: lbTxt, font: R.fonts.body, size: u * 1.35, weight: 700, spacing: 0.4, upper: true, color: T.inkSoft, maxWidth: W * 0.84 });
                K.put(ctx, lb, W / 2, H * 0.5, e1 * out, (1 - e1) * u);
              }
              var age = R.text({ text: String(d.age), font: R.fonts.name, size: u * (R.portrait ? 7.6 : 6.6), gradient: true });
              K.put(ctx, age, W / 2, H * 0.64, e1 * out, (1 - e1) * u * 1.6);
            }
          });
        }
      };
    })(),

    dispose: function (R) {
      R.sparks = null;
      R.dust = null;
    }
  });
})(window);
