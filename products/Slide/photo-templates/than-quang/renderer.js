/*
 * Mẫu slide ảnh "Thần quang – Celestial" — cùng phong cách CHÒM SAO với màn hình thông tin cưới cùng tên (user chốt
 * 2026-09-22, làm bản slide ảnh cùng ngày): nền vũ trụ sao nhấp nháy + sao băng dùng lại templates/than-quang/effect.js
 * (chế độ manual + opts.plan — renderer tự báo chòm sao nào hiện ở đâu theo dòng thời gian slide ảnh).
 *
 *   - Cảnh chữ chia đôi như mẫu thông tin: mở đầu = cô dâu chú rể nắm tay (chòm sao) + tên; ngày cưới = chòm sao nhẫn;
 *     gia đình = chòm sao bó hoa. Chữ vẽ bằng chính cảnh mặc định của photo-kit nhưng trong NỬA màn hình (inHalf).
 *   - Bố cục riêng "sao-ben": ảnh một bên, bên kia lần lượt chòm sao cô dâu / chú rể / bó hoa / nhẫn (đổi bên mỗi lần).
 *     Khung ảnh chòm sao: sao bừng sáng ở 4 góc + giữa cạnh, nét vàng nối các sao, rồi ảnh mới hiện.
 *   - Ảnh in ở các bố cục chung: viền tối chỉ vàng, 4 góc là 4 ngôi sao nhấp nháy (printDecor).
 * Phía chữ theo quy ước của effect.js: side 1 = chữ bên phải / phía trên (chòm sao bên trái / phía dưới), -1 = ngược lại.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  if (!K) return;
  var TAU = K.TAU;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var easeInOut = K.easeInOut;

  var INTRO = 2.2;   // màn đen mở đầu của khung hiệu ứng (effect-2d.js)
  // Mở màn như màn hình thông tin: hình đầu tiên bắt đầu hiện ở giây 2 (SlideScenes.TIMING.introMs — mốc thả đầu tiên),
  // không phải giây 0 lúc màn còn đen (trước đây chòm sao cô dâu chú rể vẽ được nửa chừng mới lộ ra)
  var FIRST_DROP = 2;
  var INDIV = ['bride', 'groom', 'bouquet', 'ring'];

  /** Số thứ tự của cảnh "sao-ben" trong slide (để xoay vòng hình + đổi bên). */
  function sideIndex(tl, k) {
    var n = 0;
    for (var i = 0; i < k; i++) {
      var sc = tl.scenes[i];
      if (sc.id === 'segment' && sc.layout === 'sao-ben') n++;
    }
    return n;
  }

  /** Cảnh thứ k có chòm sao nào, chữ / ảnh ở phía nào. null = cảnh không có chòm sao. */
  function subjectOf(tl, k) {
    var sc = tl.scenes[k];
    if (!sc) return null;
    if (sc.id === 'opening') return { sub: 'couple', side: 1, variant: 0 };
    if (sc.id === 'date') return { sub: 'ring', side: -1, variant: 0 };
    if (sc.id === 'family') return { sub: 'bouquet', side: 1, variant: 0 };
    if (sc.id === 'segment' && sc.layout === 'sao-ben') {
      var n = sideIndex(tl, k);
      return { sub: INDIV[n % INDIV.length], side: n % 2 ? -1 : 1, variant: Math.floor(n / INDIV.length) % 2 };
    }
    return null;
  }

  function sceneAt(tl, t) {
    var i = tl.scenes.length - 1;
    while (i > 0 && t < tl.scenes[i].start) i--;
    return i;
  }

  /** Kế hoạch cho effect.js (đồng hồ của hiệu ứng = wall): hình hiện tại, hình cảnh trước (đang mờ), lúc sang cảnh. */
  function buildPlan(R, wall, t) {
    var tl = R.tl;
    if (!tl || !tl.scenes.length) return null;
    var i = sceneAt(tl, t);
    var startWall = wall - (t - tl.scenes[i].start);
    var cur = subjectOf(tl, i);
    if (cur) {
      cur.at = Math.max(FIRST_DROP, startWall);
      cur.delay = 0;
      cur.first = tl.scenes[i].id === 'opening'; // mở đầu hiện chậm, trang trọng
    }
    var prev = i > 0 ? subjectOf(tl, i - 1) : null;
    if (prev) {
      prev.at = Math.max(FIRST_DROP, wall - (t - tl.scenes[i - 1].start));
      prev.delay = 0;
      prev.first = false;
    }
    return { cur: cur, prev: prev, leaveAt: startWall };
  }

  /** Vẽ cảnh chữ mặc định của photo-kit gói trong nửa màn hình phía chữ (ngang: trái / phải; dọc: trên / dưới).
   *  shrink: thu cỡ chữ (R.u) — 2 họ xếp chồng trong nửa màn cao đủ 1 cột thì chạm nhau ở cỡ gốc. */
  function inHalf(name, stackInLandscape, shrink) {
    return function (ctx, R, s, lt, dur) {
      var sub = subjectOf(R.tl, R.tl.scenes.indexOf(s));
      var side = sub ? sub.side : 1;
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var u = R.u;
      ctx.save();
      if (shrink) R.u = u * shrink;
      if (!P) {
        ctx.translate(side > 0 ? W * 0.48 : 0, 0);
        R.W = W * 0.52;
        if (stackInLandscape) R.portrait = true; // gia đình: 2 họ xếp chồng cho vừa nửa màn
      } else {
        ctx.translate(0, side > 0 ? 0 : H * 0.46);
        R.H = H * 0.54;
      }
      try {
        K.SCENES[name](ctx, R, s, lt, dur);
      } finally {
        R.W = W;
        R.H = H;
        R.u = u;
        R.portrait = P;
        ctx.restore();
      }
    };
  }

  /** Ngôi sao sáng (quầng + tia chữ thập khi loé). */
  function star(ctx, R, x, y, size, alpha, glint) {
    if (alpha <= 0.01 || size <= 0.5) return;
    ctx.globalAlpha = clamp01(alpha);
    ctx.drawImage(R.star, x - size, y - size, size * 2, size * 2);
    if (glint > 0.05) {
      var cl = size * 1.4 * glint;
      ctx.globalAlpha = clamp01(alpha * glint);
      ctx.beginPath();
      ctx.moveTo(x - cl, y);
      ctx.lineTo(x + cl, y);
      ctx.moveTo(x, y - cl);
      ctx.lineTo(x, y + cl);
      ctx.stroke();
    }
  }

  /**
   * Ảnh trong khung chòm sao: sao bừng sáng ở 4 góc + giữa 4 cạnh (lần lượt), nét vàng chạy nối các sao, rồi ảnh hiện
   * dần; về sau sao nhấp nháy. o: { cx, cy, w, h, slot, kb, lt, out }
   */
  function starPhoto(ctx, R, o) {
    var u = R.u;
    var wall = R.wallNow || 0;
    var pad = u * 0.9;
    var x0 = o.cx - o.w / 2 - pad;
    var y0 = o.cy - o.h / 2 - pad;
    var x1 = o.cx + o.w / 2 + pad;
    var y1 = o.cy + o.h / 2 + pad;
    // thứ tự: góc dưới trái -> đi quanh khung ngược chiều kim đồng hồ
    var pts = [[x0, y1], [o.cx, y1], [x1, y1], [x1, o.cy], [x1, y0], [o.cx, y0], [x0, y0], [x0, o.cy]];
    var times = pts.map(function (p, i) { return 0.1 + i * 0.09; });
    var photoIn = easeInOut((o.lt - 0.75) / 0.9);
    // quầng tối sau ảnh cho tách khỏi nền sao
    ctx.globalAlpha = 0.6 * photoIn * o.out;
    var gs = Math.max(o.w, o.h) * 1.9;
    ctx.drawImage(R.shadow, o.cx - gs / 2, o.cy - gs / 2, gs, gs);
    if (photoIn > 0.002) {
      ctx.save();
      ctx.globalAlpha = photoIn * o.out;
      ctx.beginPath();
      ctx.rect(o.cx - o.w / 2, o.cy - o.h / 2, o.w, o.h);
      ctx.clip();
      var img = R.image(o.slot.file);
      if (img) K.drawCover(ctx, img, o.cx - o.w / 2, o.cy - o.h / 2, o.w, o.h, o.kb);
      else K.drawBlank(ctx, R, o.cx - o.w / 2, o.cy - o.h / 2, o.w, o.h, o.slot);
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    // chỉ vàng mảnh sát ảnh
    ctx.globalAlpha = 0.5 * photoIn * o.out;
    ctx.strokeStyle = 'rgb(255, 214, 150)';
    ctx.lineWidth = Math.max(1, u * 0.06);
    ctx.strokeRect(o.cx - o.w / 2, o.cy - o.h / 2, o.w, o.h);
    // nét nối các sao
    ctx.lineWidth = Math.max(1, u * 0.09);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % pts.length];
      var k = easeInOut((o.lt - Math.max(times[i], times[(i + 1) % pts.length]) - 0.05) / 0.35); // nối khi 2 sao đã sáng
      if (k <= 0) continue;
      ctx.globalAlpha = 0.7 * o.out;
      ctx.strokeStyle = 'rgba(255, 226, 170, 1)';
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k));
      ctx.stroke();
    }
    // sao: bừng sáng rồi nhấp nháy
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.9)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    pts.forEach(function (p, i) {
      var dt = o.lt - times[i];
      if (dt <= 0) return;
      var pop = K.smooth(dt / 0.25);
      var flash = Math.exp(-dt * 4);
      var corner = i % 2 === 0;
      var tw = 0.8 + 0.2 * Math.sin(wall * 2.1 + i * 1.3);
      var size = u * (corner ? 1.25 : 0.85) * (pop * tw + flash);
      var gl = corner ? Math.pow(Math.max(0, Math.sin(wall * 0.9 + i * 1.7)), 16) : 0;
      star(ctx, R, p[0], p[1], size, o.out * (0.9 * pop + flash * 0.5), gl);
    });
    ctx.restore();
  }

  var LAYOUTS = {
    // Ảnh bên chòm sao: ảnh một bên (khung chòm sao), bên kia effect.js vẽ chòm sao cô dâu / chú rể / bó hoa / nhẫn
    'sao-ben': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var sub = subjectOf(R.tl, R.tl.scenes.indexOf(s));
      var side = sub ? sub.side : 1;
      var slot = s.slots[0];
      var box = P ? K.fit(K.aspectFor(slot.photo, 0.8), W * 0.8, H * 0.4) : K.fit(K.aspectFor(slot.photo, 1.3), W * 0.42, H * 0.72);
      var cx = P ? W / 2 : side > 0 ? W * 0.735 : W * 0.265;
      var cy = P ? (side > 0 ? H * 0.27 : H * 0.73) : H * 0.5;
      var out = leave(lt, dur, 1.0);
      starPhoto(ctx, R, { cx: cx, cy: cy - (1 - out) * R.u, w: box.w, h: box.h, slot: slot, kb: K.kenBurns(slot.index + 3, lt, dur, 0.07), lt: lt, out: out });
    }
  };

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var bg = g.createRadialGradient(R.W / 2, R.H * 0.48, 0, R.W / 2, R.H * 0.48, Math.hypot(R.W, R.H) * 0.62);
    bg.addColorStop(0, '#0e070b');
    bg.addColorStop(1, '#020104');
    g.fillStyle = bg;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('than-quang', {
    ink: '#fff6e8',
    inkSoft: '#f1d8ad',
    accent: '#ffd28c',
    accentDeep: '#f0c47c',
    line: '255, 198, 120',
    metal: [[0, '#fff3da'], [0.45, '#ffd28c'], [0.62, '#fff6e6'], [1, '#e9b56a']],
    shine: '255, 244, 220',
    textGlow: 'rgba(255, 162, 58, .5)',
    textHalo: 'rgba(8, 4, 6, .9)',
    paper: '#0b0810',
    paperStroke: 'rgba(255, 210, 140, .7)',
    blank: '#150e16',
    blankLine: '255, 198, 120',
    blankText: '246, 222, 186',
    blankLabel: '214, 180, 130',
    shadow: 'rgba(0, 0, 0, .85)',
    shadowAlpha: 0.6,
    portraitShadowAlpha: 0.6,
    mark: 'star',
    portrait: 'circle',
    vignette: '4, 2, 6',
    wash: '8, 4, 8',

    layouts: LAYOUTS,
    scenes: {
      opening: inHalf('opening'),
      date: inHalf('date'),
      family: inHalf('family', true, 0.8)
    },

    // ảnh in ở các bố cục chung: chỉ vàng sát ảnh + 4 ngôi sao ở 4 góc nhấp nháy
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var wall = R.wallNow || 0;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 214, 150, .5)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.55, y + b * 0.55, w - b * 1.1, h - b * 1.1);
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.9)';
      [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(function (p, i) {
        var tw = 0.78 + 0.22 * Math.sin(wall * 2 + i * 1.6 + w * 0.01);
        var gl = Math.pow(Math.max(0, Math.sin(wall * 0.8 + i * 2.1 + h * 0.01)), 18);
        star(ctx, R, p[0], p[1], u * 1.05 * tw, ctx.globalAlpha, gl);
      });
      ctx.restore();
    },

    layout: function (R) {
      R.star = K.radialSprite(64, [[0, 'rgba(255, 254, 246, 1)'], [0.14, 'rgba(255, 238, 200, 0.95)'], [0.32, 'rgba(255, 190, 100, 0.35)'], [1, 'rgba(255, 150, 60, 0)']]);
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['than-quang'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          plan: function () { return R.celestial ? R.celestial.plan : null; }
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.celestial = { canvas: canvas, effect: effect, plan: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.celestial && R.celestial.effect) R.celestial.effect.destroy();
      R.celestial = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.celestial;
      R.wallNow = wall;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      st.plan = wall >= INTRO * 0.5 ? buildPlan(R, wall, t) : null;
      st.effect.render(wall);
      ctx.drawImage(st.canvas, 0, 0, R.W, R.H);
    }
  });
})(window);
