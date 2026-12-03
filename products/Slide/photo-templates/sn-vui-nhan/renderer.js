/*
 * Mẫu slide ảnh sinh nhật "Giấy nhắn vui" — phong cách HÀI HƯỚC, user đặt hàng 2026-10-02.
 *
 * Màn hình CHIA LÀM HAI KHU (đúng yêu cầu của user):
 *   - Khu ẢNH: tấm Polaroid dán băng keo màu, đung đưa nhè nhẹ như treo trên dây.
 *   - Khu THÔNG TIN: tờ giấy nhớ ghim đinh mũ, góc giấy cong lên.
 * Khổ ngang thì ảnh trái / giấy nhớ phải; khổ dọc thì ảnh trên / giấy nhớ dưới.
 *
 * Trò vui nằm ở những hình vẽ nguệch ngoạc bằng bút dạ quanh hai tờ giấy: bóng bay, mũ sinh nhật,
 * bánh kem, mặt cười chớp mắt, mũi tên, ngôi sao. Mọi nét đều RUNG theo nhịp (kiểu "boil" của phim
 * hoạt hình vẽ tay) nên trông như ai đó đang vẽ lại từng khung hình.
 *
 * ⚠️ Nền SÁNG: chữ mực chì, textHalo là nệm SÁNG.
 * ⚠️ Nét rung dùng bước thời gian RỜI RẠC (8 nhịp/giây) chứ không rung liên tục — rung liên tục
 *    nhìn như màn hình nhiễu, rung theo nhịp mới ra chất vẽ tay.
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

  var PAPER = '#f3ead6';
  var PENCIL = '#3a3330';
  var MARKER = '#e9643b';
  var TEAL = '#2f8f7a';
  var NOTE = '#ffe9a8';
  var FILL = 1.18;   // hệ số nới rộng sân khấu ảnh (xem cảnh segment)

  /** Nhịp rung của nét vẽ tay: 8 nhịp mỗi giây, mỗi nhịp một bộ số lệch khác nhau */
  function beat(wall) { return Math.floor(wall * 8); }
  function wob(seed, b, amp) { return (hash(seed + b * 97.3) - 0.5) * amp; }

  /** Đường gấp khúc run tay nối các điểm */
  function shaky(ctx, pts, b, amp, close) {
    ctx.beginPath();
    pts.forEach(function (p, i) {
      var x = p[0] + wob(i * 7.1 + p[0], b, amp);
      var y = p[1] + wob(i * 11.3 + p[1], b, amp);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (close) ctx.closePath();
  }

  /** Vòng tròn run tay */
  function shakyArc(ctx, cx, cy, rx, ry, b, amp, from, to) {
    var n = 22;
    ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var a = lerp(from == null ? 0 : from, to == null ? TAU : to, i / n);
      var x = cx + Math.cos(a) * rx + wob(i * 3.3 + cx, b, amp);
      var y = cy + Math.sin(a) * ry + wob(i * 5.9 + cy, b, amp);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }

  // ── Hai khu của màn hình ───────────────────────────────────────────────────
  /* ⚠️ `portrait` của MỖI KHU tính theo khổ CỦA CHÍNH KHU ĐÓ, không theo khổ màn hình —
     khu ảnh ở màn dọc là một ô nằm ngang, để nhầm là bố cục "Ảnh cặp" tràn ra ngoài. */
  function zonesOf(R) {
    var W = R.W;
    var H = R.H;
    /* ⚠️ Hai khu phải CHỪA LỀ cho hình vẽ: lề dưới, lề hai bên và dải giữa hai tờ giấy.
       Để khu phình ra gần hết màn là mọi hình vẽ bị đẩy ra sát mép rồi cắt cụt mất một nửa. */
    var z = R.portrait
      ? {
        photo: { x: W * 0.075, y: H * 0.075, w: W * 0.85, h: H * 0.415 },
        info: { x: W * 0.105, y: H * 0.545, w: W * 0.79, h: H * 0.345, u: 0.84 }
      }
      : {
        photo: { x: W * 0.052, y: H * 0.1, w: W * 0.495, h: H * 0.74, u: 0.96 },
        info: { x: W * 0.618, y: H * 0.12, w: W * 0.312, h: H * 0.7, u: 0.7 }
      };
    z.photo.portrait = z.photo.h > z.photo.w * 1.1;
    z.info.portrait = z.info.h > z.info.w * 1.1;
    return z;
  }

  /** Giấy kẻ ô: ô nhỏ lặp lại làm pattern cho cả trang */
  function gridTile(u) {
    var step = Math.max(10, Math.round(u * 1.5));
    var c = K.makeCanvas(step, step);
    var g = c.getContext('2d');
    g.strokeStyle = 'rgba(96, 132, 150, .17)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0.5, 0);
    g.lineTo(0.5, step);
    g.moveTo(0, 0.5);
    g.lineTo(step, 0.5);
    g.stroke();
    return c;
  }

  // ── Hình vẽ nguệch ngoạc ───────────────────────────────────────────────────
  function doodleBalloon(ctx, x, y, s, b, color) {
    ctx.strokeStyle = color;
    shakyArc(ctx, x, y, s * 0.55, s * 0.7, b, s * 0.05);
    ctx.stroke();
    shaky(ctx, [[x, y + s * 0.7], [x - s * 0.12, y + s * 0.84], [x + s * 0.1, y + s * 0.84], [x, y + s * 0.7]], b, s * 0.04, true);
    ctx.stroke();
    shaky(ctx, [[x, y + s * 0.86], [x + s * 0.18, y + s * 1.2], [x - s * 0.14, y + s * 1.5], [x + s * 0.06, y + s * 1.8]], b, s * 0.05);
    ctx.stroke();
  }

  function doodleHat(ctx, x, y, s, b, color) {
    ctx.strokeStyle = color;
    shaky(ctx, [[x, y - s], [x + s * 0.62, y + s * 0.6], [x - s * 0.62, y + s * 0.6]], b, s * 0.06, true);
    ctx.stroke();
    shakyArc(ctx, x, y - s * 1.12, s * 0.17, s * 0.17, b, s * 0.04);
    ctx.stroke();
    [[-0.3, 0.1], [0.26, 0.24]].forEach(function (p, i) {
      shakyArc(ctx, x + p[0] * s, y + p[1] * s, s * 0.1, s * 0.1, b + i, s * 0.03);
      ctx.stroke();
    });
  }

  function doodleCake(ctx, x, y, s, b, color) {
    ctx.strokeStyle = color;
    shaky(ctx, [[x - s * 0.8, y + s * 0.65], [x + s * 0.8, y + s * 0.65], [x + s * 0.8, y - s * 0.1], [x - s * 0.8, y - s * 0.1]], b, s * 0.05, true);
    ctx.stroke();
    shaky(ctx, [[x - s * 0.8, y - s * 0.1], [x - s * 0.45, y - s * 0.3], [x - s * 0.1, y - s * 0.08],
                [x + s * 0.28, y - s * 0.3], [x + s * 0.8, y - s * 0.1]], b, s * 0.05);
    ctx.stroke();
    // ba cây nến
    [-0.45, 0, 0.45].forEach(function (dx, i) {
      shaky(ctx, [[x + dx * s, y - s * 0.26], [x + dx * s, y - s * 0.72]], b, s * 0.035);
      ctx.stroke();
      shakyArc(ctx, x + dx * s, y - s * 0.86, s * 0.1, s * 0.15, b + i * 3, s * 0.05);
      ctx.stroke();
    });
  }

  function doodleStar(ctx, x, y, s, b, color) {
    ctx.strokeStyle = color;
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var r = i % 2 ? s * 0.42 : s;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    shaky(ctx, pts, b, s * 0.07, true);
    ctx.stroke();
  }

  /** Mặt cười CHỚP MẮT — thứ làm cả mẫu thành ra hài */
  function doodleSmiley(ctx, x, y, s, b, wall, color) {
    ctx.strokeStyle = color;
    shakyArc(ctx, x, y, s, s, b, s * 0.05);
    ctx.stroke();
    var blink = (wall % 3.4) < 0.16;   // thỉnh thoảng nhắm mắt một nhịp
    [-0.36, 0.36].forEach(function (dx, i) {
      if (blink) {
        shaky(ctx, [[x + dx * s - s * 0.18, y - s * 0.22], [x + dx * s + s * 0.18, y - s * 0.22]], b + i, s * 0.04);
        ctx.stroke();
      } else {
        shakyArc(ctx, x + dx * s, y - s * 0.25, s * 0.12, s * 0.16, b + i, s * 0.03);
        ctx.stroke();
      }
    });
    shakyArc(ctx, x, y + s * 0.05, s * 0.52, s * 0.46, b, s * 0.04, 0.32, Math.PI - 0.32);
    ctx.stroke();
  }

  function doodleArrow(ctx, pts, s, b, color) {
    ctx.strokeStyle = color;
    shaky(ctx, pts, b, s * 0.06);
    ctx.stroke();
    var a = pts[pts.length - 1];
    var p = pts[pts.length - 2];
    var ang = Math.atan2(a[1] - p[1], a[0] - p[0]);
    [-0.5, 0.5].forEach(function (k) {
      shaky(ctx, [[a[0], a[1]], [a[0] - Math.cos(ang + k) * s * 0.5, a[1] - Math.sin(ang + k) * s * 0.5]], b, s * 0.05);
      ctx.stroke();
    });
  }

  /** Băng keo màu dán góc */
  function tape(ctx, x, y, w, h, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-w / 2, -h / 2, w, h * 0.3);
    ctx.restore();
  }

  function pushPin(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(58, 51, 48, .3)';
    ctx.beginPath();
    ctx.ellipse(x + s * 0.2, y + s * 0.3, s * 0.7, s * 0.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = MARKER;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.62, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, .55)';
    ctx.beginPath();
    ctx.arc(x - s * 0.2, y - s * 0.22, s * 0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function sceneNow(R, t) {
    var sc = R.tl && R.tl.scenes;
    if (!sc || !sc.length) return null;
    var i = sc.length - 1;
    while (i > 0 && t < sc[i].start) i--;
    return { i: i, s: sc[i], lt: t - sc[i].start };
  }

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

  K.define('sn-vui-nhan', {
    ink: PENCIL,
    inkSoft: '#7d7168',
    accent: MARKER,
    accentDeep: TEAL,
    line: '58, 51, 48',
    metal: [[0, '#f2834f'], [0.45, MARKER], [0.8, '#c9482a'], [1, '#f09a63']],
    shine: '255, 255, 255',
    // Nền SÁNG -> nệm sau chữ thường cũng SÁNG
    textHalo: 'rgba(255, 252, 240, .92)',
    paper: '#fffdf6',
    paperStroke: 'rgba(58, 51, 48, .35)',
    printRadius: 0.12,
    /* Net but chi run tay sat trong mep anh -> anh o cac bo cuc chung cung cung mot chat ve tay
       voi tam Polaroid va dam hinh nguech ngoac. */
    printDecor: function (ctx, R, x, y, w, h, bd) {
      var u = R.u;
      var b = beat(R.wallNow || 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(58, 51, 48, .3)';
      ctx.lineWidth = Math.max(1, u * 0.09);
      ctx.lineJoin = 'round';
      var i = bd * 0.55;
      shaky(ctx, [[x + i, y + i], [x + w - i, y + i], [x + w - i, y + h - i], [x + i, y + h - i]], b, u * 0.1, true);
      ctx.stroke();
      ctx.restore();
    },
    blank: '#eadfc6',
    blankLine: '58, 51, 48',
    blankText: '70, 62, 58',
    blankLabel: '125, 113, 104',
    shadow: 'rgba(80, 66, 48, .5)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.45,
    mark: 'heart',
    portrait: 'circle',
    vignette: '150, 128, 92',
    wash: '243, 234, 214',

    layout: function (R) {
      R.z = zonesOf(R);
      R.grid = gridTile(R.u);
      R.fibre = K.paperNoise ? K.paperNoise(256, 'rgba(120, 100, 70, .05)') : null;
      // Hoa giấy bằng bút dạ
      R.bits = [];
      var n = R.count(34);
      for (var i = 0; i < n; i++) {
        R.bits.push({
          x: hash(i * 3.1), sp: 0.3 + hash(i * 5.7) * 0.5,
          sz: 0.7 + hash(i * 7.3) * 0.9, rot: hash(i * 9.1) * TAU,
          spin: (hash(i * 11.3) - 0.5) * 3, sway: 1 + hash(i * 13.7) * 2.4,
          col: [MARKER, TEAL, '#e0b53c', '#c76fa6'][Math.floor(hash(i * 17.9) * 4)]
        });
      }
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var z = R.z;
      var b = beat(wall);
      R.wallNow = wall;
      var cur = sceneNow(R, t);
      R.pop = cur ? Math.pow(1 - clamp01(cur.lt / 0.9), 2) * R.burst : 0;
      R.sceneIdx = cur ? cur.i : 0;

      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, W, H);
      if (!R.gridPat) R.gridPat = ctx.createPattern(R.grid, 'repeat');
      if (R.gridPat) {
        ctx.fillStyle = R.gridPat;
        ctx.fillRect(0, 0, W, H);
      }
      // Vệt nắng chéo cho trang giấy đỡ phẳng
      var sun = ctx.createLinearGradient(0, 0, W, H);
      sun.addColorStop(0, 'rgba(255, 246, 214, .55)');
      sun.addColorStop(0.55, 'rgba(255, 246, 214, 0)');
      sun.addColorStop(1, 'rgba(172, 148, 104, .18)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);

      // ── Hình vẽ nguệch ngoạc quanh hai tờ giấy ──
      ctx.save();
      ctx.lineWidth = Math.max(2, u * 0.24);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      /* Đặt nét TO và cho phép thụt một phần xuống dưới mép hai tờ giấy — trông như ai đó vẽ sẵn
         trên bảng rồi mới ghim giấy đè lên. Vẽ bé tí sát mép màn thì vừa không thấy vừa bị cắt cụt. */
      if (R.portrait) {
        doodleBalloon(ctx, W * 0.063, H * 0.66, u * 4, b, MARKER);
        doodleHat(ctx, W * 0.935, H * 0.65, u * 3.7, b, TEAL);
        doodleStar(ctx, W * 0.04, H * 0.034, u * 2.6, b, '#e0b53c');
        doodleStar(ctx, W * 0.952, H * 0.03, u * 2.2, b, '#c76fa6');
        doodleCake(ctx, W * 0.5, H * 0.942, u * 5, b, TEAL);
        doodleSmiley(ctx, W * 0.14, H * 0.942, u * 3.8, b, wall, MARKER);
        doodleArrow(ctx, [[W * 0.9, H * 0.965], [W * 0.85, H * 0.93], [W * 0.8, H * 0.906]], u * 3.4, b, '#c76fa6');
      } else {
        doodleBalloon(ctx, W * 0.583, H * 0.23, u * 5, b, MARKER);
        doodleHat(ctx, W * 0.583, H * 0.665, u * 4.4, b, TEAL);
        doodleCake(ctx, W * 0.28, H * 0.922, u * 4.2, b, TEAL);
        doodleStar(ctx, W * 0.028, H * 0.058, u * 2.4, b, '#e0b53c');
        doodleStar(ctx, W * 0.971, H * 0.072, u * 2.1, b, '#c76fa6');
        doodleSmiley(ctx, W * 0.948, H * 0.9, u * 3.2, b, wall, MARKER);
        doodleArrow(ctx, [[W * 0.018, H * 0.945], [W * 0.026, H * 0.87], [W * 0.046, H * 0.8]], u * 3, b, '#c76fa6');
      }
      ctx.restore();

      // ── Tờ giấy nhớ của khu THÔNG TIN ──
      var zi = z.info;
      ctx.save();
      ctx.translate(zi.x + zi.w / 2, zi.y + zi.h / 2);
      ctx.rotate(-0.012 + Math.sin(wall * 0.5) * 0.004);
      ctx.globalAlpha = 0.5;
      ctx.drawImage(R.shadow, -zi.w * 0.75, -zi.h * 0.7, zi.w * 1.5, zi.h * 1.5);
      ctx.globalAlpha = 1;
      var nw = zi.w;
      var nh = zi.h;
      shaky(ctx, [[-nw / 2, -nh / 2], [nw / 2, -nh / 2], [nw / 2, nh / 2 - nh * 0.07],
                  [nw / 2 - nw * 0.1, nh / 2], [-nw / 2, nh / 2]], b, u * 0.14, true);
      ctx.fillStyle = NOTE;
      ctx.fill();
      // góc giấy cong lên
      shaky(ctx, [[nw / 2, nh / 2 - nh * 0.07], [nw / 2 - nw * 0.1, nh / 2 - nh * 0.03], [nw / 2 - nw * 0.1, nh / 2]], b, u * 0.1, true);
      ctx.fillStyle = '#f0d184';
      ctx.fill();
      ctx.strokeStyle = 'rgba(58, 51, 48, .32)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.stroke();
      // Dòng kẻ mờ của giấy nhớ — chữ của cảnh vẽ đè lên sau
      ctx.strokeStyle = 'rgba(190, 150, 60, .35)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      for (var li = 1; li < 9; li++) {
        var ly = -nh / 2 + nh * li / 9;
        shaky(ctx, [[-nw / 2 + u * 1.2, ly], [nw / 2 - u * 1.2, ly]], b + li, u * 0.08);
        ctx.stroke();
      }
      ctx.restore();

      // ── Hoa giấy rơi ──
      ctx.save();
      R.bits.forEach(function (p, i) {
        var y = ((wall * p.sp * 0.15 + p.x * 3) % 1.25) - 0.12;
        if (y < -0.05 || y > 1.05) return;
        var x = (p.x + Math.sin(wall * 0.5 * p.sp + i) * 0.03 * p.sway) * W;
        var s = u * p.sz;
        ctx.save();
        ctx.translate(x, y * H);
        ctx.rotate(p.rot + wall * p.spin * 0.5);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = p.col;
        ctx.fillRect(-s * 0.3, -s * 0.45, s * 0.6, s * 0.9);
        ctx.restore();
      });
      ctx.restore();
    },

    frame: function (ctx, R, wall) {
      var u = R.u;
      var z = R.z;
      var b = beat(wall);
      var sway = Math.sin(wall * 0.7) * 0.012;

      // Băng keo dán hai góc trên tấm Polaroid (vẽ sau cùng để nằm trên ảnh)
      var zp = z.photo;
      var cx = zp.x + zp.w / 2;
      var top = zp.y + zp.h * 0.5 - R.photoH / 2;
      if (R.photoH) {
        tape(ctx, cx - R.photoW * 0.42, top + u * 0.4, u * 5.2, u * 1.7, -0.36 + sway, '#8fd0c4');
        tape(ctx, cx + R.photoW * 0.42, top + u * 0.4, u * 5.2, u * 1.7, 0.34 + sway, '#f3b6c8');
      }

      // Đinh mũ ghim tờ giấy nhớ
      pushPin(ctx, z.info.x + z.info.w / 2, z.info.y + u * 0.9, u * 1.5);

      // Chữ reo bằng bút dạ mỗi lần sang cảnh
      var pop = R.pop || 0;
      if (pop > 0.01) {
        var word = ['YAY!', 'HAHA!', 'TUYỆT!', 'HOAN HÔ!'][(R.sceneIdx || 0) % 4];
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop * 1.5);
        ctx.translate(zp.x + zp.w * 0.5, zp.y + zp.h * 0.12);
        ctx.rotate(-0.14 + wob(1, b, 0.05));
        ctx.font = K.fontOf({ font: R.fonts.name, weight: 700 }, u * (R.portrait ? 3 : 3.6) * (1.25 - pop * 0.25));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(2, u * 0.34);
        ctx.strokeStyle = '#fffdf6';
        ctx.strokeText(word, 0, 0);
        ctx.fillStyle = MARKER;
        ctx.fillText(word, 0, 0);
        ctx.restore();
      }
    },

    // ── Cảnh: chữ vào tờ giấy nhớ, ảnh vào tấm Polaroid ───────────────────────
    scenes: (function () {
      function photoPanel(ctx, R, slot, lt, dur, seed) {
        var z = R.z.photo;
        var e = enter(lt, 0.15, 1.1);
        var out = leave(lt, dur, 0.9);
        var box = K.fit(K.aspectFor(slot.photo, z.portrait ? 0.86 : 1.25), z.w * 0.94, z.h * 0.8);
        // frame() cần biết khung ảnh to bằng nào để dán băng keo đúng hai góc trên
        R.photoW = box.w;
        R.photoH = box.h * 1.22;
        var wall = R.wallNow || 0;
        K.drawPrint(ctx, R, {
          cx: z.x + z.w / 2,
          cy: z.y + z.h * 0.48 + (1 - e) * R.u * 4,
          w: box.w, h: box.h,
          polaroid: true,
          rot: Math.sin(wall * 0.7) * 0.012 + (1 - e) * 0.08,
          scale: lerp(0.9, 1, e),
          alpha: Math.min(1, e * 1.4) * out,
          slot: slot,
          kb: K.kenBurns(seed, lt, dur, 0.07)
        });
      }

      function split(name) {
        return function (ctx, R, s, lt, dur) {
          var idx = (R.tl && R.tl.scenes ? R.tl.scenes.indexOf(s) : 0) + 1;
          photoPanel(ctx, R, pickSlot(R, idx * 2), lt, dur, idx * 3 + 1);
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
            var cap = R.text({ text: 'Nhân vật chính hôm nay', font: R.fonts.body, size: u * 1.45, weight: 600, spacing: 0.26, upper: true, color: T.accentDeep, maxWidth: W * 0.84 });
            K.put(ctx, cap, W / 2, H * 0.3, e0 * out, (1 - e0) * u);
            var nm = R.text({ text: d.name, font: R.fonts.name, size: u * (R.portrait ? 6 : 5.2), gradient: true, maxWidth: W * 0.86 });
            K.put(ctx, nm, W / 2, H * 0.46, e1 * out * (ph.name ? 0.45 : 1), (1 - e1) * u * 1.8);
            if (d.age) {
              var sub = R.text({ text: 'Mừng sinh nhật lần thứ ' + d.age, font: R.fonts.body, size: u * 1.9, italic: true, weight: 500, color: T.inkSoft, maxWidth: W * 0.84 });
              K.put(ctx, sub, W / 2, H * 0.64, e2 * out, (1 - e2) * u);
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
          K.inZone(ctx, R, R.z.info, function () {
            K.SCENES.story(ctx, R, s, lt, dur);
          });
        },

        bdParty: split('bdParty'),
        bdWish: split('bdWish'),
        thanks: split('thanks'),

        /* Cảnh ẢNH: bố cục ảnh của bộ khung chạy gọn trong khu ảnh; tờ giấy nhớ giữ tên + tuổi
           để màn hình lúc nào cũng đủ HAI KHU đúng như user yêu cầu. */
        segment: function (ctx, R, s, lt, dur) {
          var z = R.z.photo;
          R.photoH = 0;   // cảnh này không có một tấm Polaroid riêng -> frame() khỏi dán băng keo
          var f = s.slots && s.slots.length > 1 ? 1.06 : FILL;
          K.inZone(ctx, R, {
            x: z.x - z.w * (f - 1) / 2, y: z.y - z.h * (f - 1) / 2,
            w: z.w * f, h: z.h * f, portrait: z.portrait
          }, function () {
            K.SCENES.segment(ctx, R, s, lt, dur);
          });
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
              var age = R.text({ text: String(d.age), font: R.fonts.name, size: u * (R.portrait ? 7.4 : 6.4), gradient: true });
              K.put(ctx, age, W / 2, H * 0.57, e1 * out, (1 - e1) * u * 1.6);
              var lbTxt = K.ageLabel(d);
              if (lbTxt) {
                var lb = R.text({ text: lbTxt, font: R.fonts.body, size: u * 1.35, weight: 600, spacing: 0.4, upper: true, color: T.inkSoft, maxWidth: W * 0.84 });
                K.put(ctx, lb, W / 2, H * 0.71, e1 * out, (1 - e1) * u);
              }
            }
          });
        }
      };
    })(),

    dispose: function (R) {
      R.bits = null;
      R.gridPat = null;   // pattern gắn với ctx cũ — đổi khổ là phải dựng lại
    }
  });
})(window);
