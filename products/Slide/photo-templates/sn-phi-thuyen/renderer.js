/*
 * Mẫu slide ảnh SINH NHẬT "Phi thuyền sinh nhật" — tông NAM (user đặt hàng 2026-10-03:
 * "2 slide ảnh nữa, cảnh đầu hiện luôn ảnh, mỗi slide hợp tone màu của Nam và Nữ").
 *
 * Ý tưởng: một chuyến bay xuyên dải sao. Nền là vũ trụ xanh navy, tinh vân tím, một hành tinh có vành
 * đai; trước mặt là bảng điều khiển phi thuyền (HUD) — ngoặc góc, vòng radar quét, dãy đèn tín hiệu.
 * Ảnh của khách hiện trong MÀN HÌNH BUỒNG LÁI (khung bát giác có đường quét) ở cảnh mở đầu, và trong
 * CỬA SỔ PHI THUYỀN (khung tròn viền kim loại có đinh tán) ở cảnh "Ảnh nhân vật".
 *
 * Mỗi lần sang cảnh mới: cả dải sao kéo thành vệt dài như vừa nhảy siêu tốc.
 *
 * ⚠️ Mẫu này KHÔNG có mẫu màn hình thông tin đi kèm và KHÔNG dùng effect-2d — mọi thứ nằm trong tệp này.
 * ⚠️ Nền TỐI: chữ sáng, textHalo là nệm TỐI (ngược mẫu "Hộp nhạc ba lê" cùng đợt). Xem mục
 *    "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var hash = K.hash;
  var enter = K.enter;
  var leave = K.leave;
  var put = K.put;
  var easeOut = K.easeOut;
  var clamp01 = K.clamp01;

  var CYAN = '#4fd8ff';
  var CAM = '#ff9350';

  /** Cảnh đang chiếu + thời gian đã trôi trong cảnh đó (dùng cho hiệu ứng lúc chuyển cảnh) */
  function sceneNow(R, t) {
    var sc = R.tl && R.tl.scenes;
    if (!sc || !sc.length) return null;
    var i = sc.length - 1;
    while (i > 0 && t < sc[i].start) i--;
    return { i: i, lt: t - sc[i].start };
  }

  /* Khung bát giác (vát 4 góc) = màn hình buồng lái. Vát bằng ĐƯỜNG CHÉO chứ không bo tròn — bo tròn
     thì ra khung ảnh thường, mất ngay dáng thiết bị. */
  function hudPath(ctx, x, y, w, h, cut) {
    ctx.beginPath();
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + cut);
    ctx.lineTo(x + w, y + h - cut);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h - cut);
    ctx.lineTo(x, y + cut);
    ctx.closePath();
  }

  function hexPath(ctx, cx, cy, r) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + (i * TAU) / 6;
      var px = cx + Math.cos(a) * r;
      var py = cy + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  /* Nền vũ trụ nướng MỘT LẦN: tinh vân + hành tinh đều là gradient lớn, chạy lại mỗi khung hình thì
     riêng mấy cái createRadialGradient này đã ăn vài ms. Chỉ dải sao là vẽ động. */
  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var deep = g.createLinearGradient(0, 0, W * 0.4, H);
    deep.addColorStop(0, '#0a1430');
    deep.addColorStop(0.55, '#070e22');
    deep.addColorStop(1, '#040814');
    g.fillStyle = deep;
    g.fillRect(0, 0, W, H);

    // Tinh vân: ba vệt mây màu rất nhạt, đủ để nền không phẳng như giấy đen
    [[0.22, 0.26, 0.5, '90, 120, 255', 0.3],
      [0.78, 0.68, 0.46, '150, 90, 220', 0.26],
      [0.5, 0.95, 0.6, '40, 170, 220', 0.2]].forEach(function (n) {
      var r = Math.max(W, H) * n[2];
      var ng = g.createRadialGradient(W * n[0], H * n[1], 0, W * n[0], H * n[1], r);
      ng.addColorStop(0, 'rgba(' + n[3] + ', ' + n[4] + ')');
      ng.addColorStop(0.55, 'rgba(' + n[3] + ', ' + (n[4] * 0.3).toFixed(3) + ')');
      ng.addColorStop(1, 'rgba(' + n[3] + ', 0)');
      g.fillStyle = ng;
      g.fillRect(0, 0, W, H);
    });

    // Hành tinh có vành đai, nằm lệch góc để không đụng khối chữ ở giữa
    var px = R.portrait ? W * 0.82 : W * 0.88;
    var py = R.portrait ? H * 0.14 : H * 0.2;
    var pr = Math.min(W, H) * (R.portrait ? 0.15 : 0.13);
    g.save();
    g.translate(px, py);
    g.rotate(-0.42);
    // vành đai sau hành tinh
    g.save();
    g.beginPath();
    g.rect(-pr * 3, -pr * 3, pr * 6, pr * 3);
    g.clip();
    g.strokeStyle = 'rgba(140, 200, 240, .4)';
    g.lineWidth = pr * 0.1;
    g.beginPath();
    g.ellipse(0, 0, pr * 1.85, pr * 0.52, 0, 0, TAU);
    g.stroke();
    g.restore();
    var bg = g.createRadialGradient(-pr * 0.35, -pr * 0.4, 0, 0, 0, pr);
    bg.addColorStop(0, '#5b7fc4');
    bg.addColorStop(0.6, '#2c4578');
    bg.addColorStop(1, '#13203c');
    g.fillStyle = bg;
    g.beginPath();
    g.arc(0, 0, pr, 0, TAU);
    g.fill();
    // vành đai trước hành tinh
    g.save();
    g.beginPath();
    g.rect(-pr * 3, 0, pr * 6, pr * 3);
    g.clip();
    g.strokeStyle = 'rgba(170, 220, 250, .55)';
    g.lineWidth = pr * 0.1;
    g.beginPath();
    g.ellipse(0, 0, pr * 1.85, pr * 0.52, 0, 0, TAU);
    g.stroke();
    g.restore();
    g.restore();
    return c;
  }

  K.define('sn-phi-thuyen', {
    ink: '#e2f2ff',
    inkSoft: '#9fc3e4',
    accent: CYAN,
    accentDeep: CAM,
    line: '110, 190, 240',
    // Tên tô kim loại lạnh: nấc SÁNG nhiều vì nền rất tối
    metal: [[0, '#d8f6ff'], [0.34, '#5fd9ff'], [0.62, '#2a86c8'], [1, '#aeeaff']],
    shine: '215, 246, 255',
    textGlow: 'rgba(79, 216, 255, .5)',
    /* Nền TỐI -> nệm sau chữ phải TỐI. Nệm sáng sẽ thành quầng trắng bẩn quanh chữ. */
    textHalo: 'rgba(5, 12, 30, .72)',
    paper: '#16243f',
    paperStroke: 'rgba(120, 200, 245, .5)',
    printRadius: 1.1,
    // Mép ảnh là tấm kính buồng lái: 4 đinh tán ở góc + một dải loé chéo
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var r = Math.max(1.2, u * 0.16);
      ctx.save();
      ctx.fillStyle = 'rgba(150, 215, 250, .8)';
      [[x + b * 1.1, y + b * 1.1], [x + w - b * 1.1, y + b * 1.1],
        [x + b * 1.1, y + h - b * 1.1], [x + w - b * 1.1, y + h - b * 1.1]].forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, TAU);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.moveTo(x + b, y + b + h * 0.3);
      ctx.lineTo(x + b + w * 0.34, y + b);
      ctx.lineTo(x + b + w * 0.52, y + b);
      ctx.lineTo(x + b, y + b + h * 0.52);
      ctx.closePath();
      ctx.fillStyle = 'rgba(190, 235, 255, .09)';
      ctx.fill();
      ctx.restore();
    },
    blank: '#101d35',
    blankLine: '110, 190, 240',
    blankText: '226, 242, 255',
    blankLabel: '159, 195, 228',
    shadow: 'rgba(0, 8, 24, .66)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',
    // Khung tròn thành CỬA SỔ PHI THUYỀN: vành kim loại, 8 đinh tán, lóa kính, viền cyan phát sáng
    portraitDecor: function (ctx, R, cx, cy, w, h, alpha) {
      var u = R.u;
      var rr = w / 2;
      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.strokeStyle = 'rgba(150, 215, 250, .55)';
      ctx.lineWidth = Math.max(1.4, u * 0.3);
      ctx.beginPath();
      ctx.arc(cx, cy, rr + u * 1.25, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(79, 216, 255, .75)';
      ctx.lineWidth = Math.max(1, u * 0.09);
      ctx.beginPath();
      ctx.arc(cx, cy, rr + u * 2.1, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(190, 235, 255, .85)';
      for (var i = 0; i < 8; i++) {
        var a = -Math.PI / 2 + (i * TAU) / 8;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * (rr + u * 1.25), cy + Math.sin(a) * (rr + u * 1.25), u * 0.22, 0, TAU);
        ctx.fill();
      }
      // lóa kính: một lưỡi sáng chéo trong lòng khung
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rr - u * 0.2, 0, TAU);
      ctx.clip();
      var lg = ctx.createLinearGradient(cx - rr, cy - rr, cx + rr * 0.2, cy + rr * 0.6);
      lg.addColorStop(0, 'rgba(210, 245, 255, .22)');
      lg.addColorStop(0.45, 'rgba(210, 245, 255, .06)');
      lg.addColorStop(1, 'rgba(210, 245, 255, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      ctx.restore();
      ctx.restore();
    },
    vignette: '3, 8, 22',
    wash: '8, 16, 38',

    layout: function (R) {
      R.sky = buildSky(R);
      R.hot = K.radialSprite(64, [[0, 'rgba(210, 245, 255, .95)'], [0.4, 'rgba(120, 200, 250, .35)'], [1, 'rgba(120, 200, 250, 0)']]);
      // Ba lớp sao trôi khác tốc độ -> có chiều sâu mà vẫn chỉ là fillRect
      var n = R.count(R.preview ? 70 : 130);
      var stars = [];
      for (var i = 0; i < n; i++) {
        var lay = i % 3;
        stars.push({
          x: hash(i * 3.1) * 1.08 - 0.04,
          y: hash(i * 7.7 + 11),
          r: R.u * (0.07 + hash(i * 5.3 + 3) * (lay === 2 ? 0.16 : 0.09)),
          sp: 0.004 + lay * 0.0075 + hash(i * 2.9 + 5) * 0.003,
          ph: hash(i * 1.7 + 9) * TAU,
          big: lay === 2 && hash(i * 4.1 + 13) > 0.72
        });
      }
      R.stars = stars;
    },

    dispose: function (R) {
      R.sky = null;
      R.stars = null;
      R.hot = null;
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      R.wallNow = wall;
      ctx.drawImage(R.sky, 0, 0, W, H);

      /* Nhảy siêu tốc lúc chuyển cảnh: 0,8 giây đầu của mỗi cảnh thì sao kéo thành vệt.
         `jump` = 1 ngay lúc đổi cảnh rồi tắt dần, nhân thêm R.burst (núm "hiệu ứng lúc chuyển cảnh"). */
      var now = sceneNow(R, t);
      var jump = now ? Math.max(0, 1 - now.lt / 0.8) * R.burst : 0;
      jump = jump * jump;

      ctx.save();
      R.stars.forEach(function (s, i) {
        var x = ((s.x + wall * s.sp) % 1.12 + 1.12) % 1.12 - 0.06;
        var px = x * W;
        var py = s.y * H;
        var tw = 0.45 + 0.55 * Math.sin(wall * 2.1 + s.ph);
        var len = s.r + jump * u * (6 + (i % 5) * 4);
        ctx.globalAlpha = clamp01(tw * (s.big ? 1 : 0.8));
        if (len > s.r * 1.6) {
          var lg = ctx.createLinearGradient(px - len, py, px + s.r, py);
          lg.addColorStop(0, 'rgba(120, 205, 255, 0)');
          lg.addColorStop(1, 'rgba(225, 248, 255, .95)');
          ctx.fillStyle = lg;
          ctx.fillRect(px - len, py - s.r * 0.5, len + s.r, Math.max(1, s.r));
        } else {
          ctx.fillStyle = '#e4f6ff';
          ctx.fillRect(px - s.r / 2, py - s.r / 2, s.r, s.r);
        }
        if (s.big) {
          ctx.globalAlpha = clamp01(tw * 0.6);
          ctx.drawImage(R.hot, px - u * 1.3, py - u * 1.3, u * 2.6, u * 2.6);
        }
      });
      ctx.restore();

      // Sao băng: thưa, mỗi ~7 giây một vệt chạy chéo
      var cycle = 7.2;
      var k = (wall % cycle) / cycle;
      if (k < 0.22) {
        var sk = k / 0.22;
        var seed = Math.floor(wall / cycle);
        var sx = (0.1 + hash(seed * 3.3) * 0.7) * W;
        var sy = (0.06 + hash(seed * 5.1 + 2) * 0.3) * H;
        var dx = u * 26;
        var hx = sx + dx * sk;
        var hy = sy + dx * 0.42 * sk;
        var fade = Math.sin(sk * Math.PI);
        var mg = ctx.createLinearGradient(hx - dx * 0.5, hy - dx * 0.21, hx, hy);
        mg.addColorStop(0, 'rgba(180, 230, 255, 0)');
        mg.addColorStop(1, 'rgba(235, 250, 255, ' + (0.85 * fade).toFixed(3) + ')');
        ctx.save();
        ctx.strokeStyle = mg;
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.beginPath();
        ctx.moveTo(hx - dx * 0.5, hy - dx * 0.21);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.restore();
      }
    },

    // Bảng điều khiển vẽ TRÊN mọi thứ: ngoặc 4 góc, vòng radar quét, dãy đèn tín hiệu
    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var m = u * 2.2;
      var arm = u * 5;
      ctx.save();
      ctx.strokeStyle = 'rgba(79, 216, 255, .5)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (c) {
        ctx.beginPath();
        ctx.moveTo(c[0] + c[2] * arm, c[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0], c[1] + c[3] * arm);
        ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(79, 216, 255, .16)';
      ctx.lineWidth = Math.max(1, u * 0.06);
      ctx.strokeRect(m, m, W - m * 2, H - m * 2);

      // Radar góc dưới-trái (góc trên-phải để trống cho logo lồng chữ của khách)
      var rx = m + u * 5.2;
      var ry = H - m - u * 5.2;
      var rr = u * 4.2;
      ctx.strokeStyle = 'rgba(120, 205, 250, .42)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      [1, 0.62, 0.3].forEach(function (f) {
        ctx.beginPath();
        ctx.arc(rx, ry, rr * f, 0, TAU);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(rx - rr, ry);
      ctx.lineTo(rx + rr, ry);
      ctx.moveTo(rx, ry - rr);
      ctx.lineTo(rx, ry + rr);
      ctx.stroke();
      var sweep = (wall * 1.1) % TAU;
      var sg = ctx.createLinearGradient(rx, ry, rx + Math.cos(sweep) * rr, ry + Math.sin(sweep) * rr);
      sg.addColorStop(0, 'rgba(79, 216, 255, .55)');
      sg.addColorStop(1, 'rgba(79, 216, 255, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = Math.max(1.4, u * 0.16);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(sweep) * rr, ry + Math.sin(sweep) * rr);
      ctx.stroke();

      // Dãy đèn tín hiệu nhấp nháy lệch pha, cạnh radar
      for (var i = 0; i < 4; i++) {
        var on = 0.3 + 0.7 * Math.max(0, Math.sin(wall * 2.4 - i * 0.9));
        ctx.globalAlpha = on;
        ctx.fillStyle = i === 3 ? CAM : CYAN;
        ctx.fillRect(rx + rr + u * 1.5, ry - u * 2.4 + i * u * 1.5, u * 1.9, u * 0.42);
      }
      ctx.restore();
    },

    scenes: {
      /* CẢNH MỞ ĐẦU — user đặt: "phân cảnh đầu tiên hiện luôn ảnh".
         Ảnh nằm trong MÀN HÌNH BUỒNG LÁI (khung bát giác + đường quét), chữ xếp cạnh bên. */
      bdOpening: function (ctx, R, s, lt, dur) {
        var T = R.T;
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = leave(lt, dur, 1.1);
        var wall = R.wallNow || 0;

        // Ảnh mở màn: ưu tiên ảnh nhân vật chính, chưa có thì lấy ô ảnh đầu tiên của thư viện
        var slot = { index: -1, file: K.slotSrc(d, 'heroPhoto', d.heroPhoto), label: 'Ảnh nhân vật chính', photo: null };
        if (!slot.file) {
          var sc = (R.tl && R.tl.scenes) || [];
          for (var i = 0; i < sc.length; i++) {
            if (sc[i].id === 'segment' && sc[i].slots && sc[i].slots.length) {
              slot = sc[i].slots[0];
              break;
            }
          }
        }

        var box = P
          ? { w: W * 0.76, h: H * 0.38, cx: W / 2, cy: H * 0.29 }
          : { w: W * 0.4, h: H * 0.66, cx: W * 0.29, cy: H * 0.5 };
        var e0 = enter(lt, 0.05, 1.3);
        var x = box.cx - box.w / 2;
        var y = box.cy - box.h / 2 + (1 - e0) * u * 3;
        var cut = Math.min(box.w, box.h) * 0.14;
        var img = R.image(slot.file);

        ctx.save();
        ctx.globalAlpha = clamp01(e0 * out) * T.shadowAlpha;
        ctx.drawImage(R.shadow, x - box.w * 0.3, y - box.h * 0.25, box.w * 1.6, box.h * 1.6);
        ctx.globalAlpha = clamp01(e0 * out);
        hudPath(ctx, x, y, box.w, box.h, cut);
        ctx.fillStyle = T.paper;
        ctx.fill();
        ctx.save();
        hudPath(ctx, x + u * 0.5, y + u * 0.5, box.w - u, box.h - u, cut - u * 0.4);
        ctx.clip();
        if (img) K.drawCover(ctx, img, x + u * 0.5, y + u * 0.5, box.w - u, box.h - u, K.kenBurns(5, lt, dur, 0.07));
        else K.drawBlank(ctx, R, x + u * 0.5, y + u * 0.5, box.w - u, box.h - u, slot);
        // vạch quét ngang kiểu màn hình cũ + một lưỡi sáng chạy từ trên xuống
        ctx.globalAlpha = clamp01(e0 * out) * 0.1;
        ctx.fillStyle = '#9fe4ff';
        for (var ly = 0; ly < box.h; ly += u * 0.7) ctx.fillRect(x, y + ly, box.w, Math.max(1, u * 0.14));
        var swY = y + ((wall * 0.22) % 1) * box.h;
        var swg = ctx.createLinearGradient(0, swY - u * 2.5, 0, swY + u * 2.5);
        swg.addColorStop(0, 'rgba(120, 220, 255, 0)');
        swg.addColorStop(0.5, 'rgba(170, 236, 255, .5)');
        swg.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.globalAlpha = clamp01(e0 * out) * 0.7;
        ctx.fillStyle = swg;
        ctx.fillRect(x, swY - u * 2.5, box.w, u * 5);
        ctx.restore();
        // viền + khung ngoài của màn hình
        ctx.globalAlpha = clamp01(e0 * out);
        hudPath(ctx, x, y, box.w, box.h, cut);
        ctx.strokeStyle = 'rgba(79, 216, 255, .85)';
        ctx.lineWidth = Math.max(1.3, u * 0.14);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(79, 216, 255, .35)';
        ctx.lineWidth = Math.max(1, u * 0.07);
        hudPath(ctx, x - u * 0.9, y - u * 0.9, box.w + u * 1.8, box.h + u * 1.8, cut + u * 0.7);
        ctx.stroke();
        ctx.restore();

        // ── Khối chữ ──
        var tx = P ? W / 2 : W * 0.68;
        var maxW = P ? W * 0.84 : W * 0.5;
        var Y = P ? [0.565, 0.665, 0.795, 0.905] : [0.26, 0.42, 0.615, 0.79];
        var lift = -(1 - out) * u * 1.4;

        var kick = (d.title || '').trim() || 'Nhiệm vụ sinh nhật';
        var e1 = enter(lt, 0.3, 1.2);
        var lb = R.text({ text: kick, font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: T.accentDeep, maxWidth: maxW });
        put(ctx, lb, tx, H * Y[0], e1 * out, lift + (1 - e1) * u * 0.8);
        // hai vạch cyan chạy ra hai bên nhãn
        ctx.save();
        ctx.globalAlpha = clamp01(e1 * out * 0.75);
        ctx.fillStyle = CYAN;
        var half = lb.width / 2 + u * 1.6;
        var run = u * (P ? 4.5 : 6) * easeOut((lt - 0.5) / 1.4);
        ctx.fillRect(tx - half - run, H * Y[0] + lift - u * 0.06, run, Math.max(1, u * 0.12));
        ctx.fillRect(tx + half, H * Y[0] + lift - u * 0.06, run, Math.max(1, u * 0.12));
        ctx.restore();

        var e2 = enter(lt, 0.7, 1.5);
        var nm = R.text({ text: d.name, font: R.fonts.name, size: u * (P ? 7 : 6.4), gradient: true, maxWidth: maxW });
        put(ctx, nm, tx, H * Y[1], e2 * out * (ph.name ? 0.45 : 1), lift + (1 - e2) * u * 1.8);

        if (d.age) {
          // Số tuổi trong khung lục giác của bảng điều khiển
          var e3 = enter(lt, 1.15, 1.3);
          var hy = H * Y[2] + lift;
          var hr = u * (P ? 5.4 : 5.8);
          var a3 = clamp01(e3 * out);
          var age = R.text({ text: String(d.age), font: R.fonts.name, size: u * (P ? 5 : 5.4), gradient: true });
          var lblTxt = K.ageLabel(d);
          /* ⚠️ Nhãn DÀI (ví dụ "nồi bánh chưng") không nhét vừa lục giác, mà đặt xuống dưới thì đè
             ngay lên dòng ngày tháng. Nhãn dài thì xếp SỐ VÀ CHỮ TRÊN CÙNG MỘT DÒNG trong một khung HUD
             dẹt — đọc ra đúng "20 nồi bánh chưng" như user muốn, mà không ăn thêm chiều cao nào. */
          if (lblTxt && lblTxt.length > 6) {
            var lblD = R.text({ text: lblTxt, font: R.fonts.body, size: u * (P ? 2 : 2.2), weight: 600, spacing: 0.12, upper: true, color: T.ink, maxWidth: maxW * 0.62 });
            var gap = u * 1.3;
            var wAll = age.width + gap + lblD.width;
            var padX = u * 2.4;
            var bh = Math.max(age.height, lblD.height) + u * 2.2;
            ctx.save();
            ctx.globalAlpha = a3;
            hudPath(ctx, tx - wAll / 2 - padX, hy - bh / 2, wAll + padX * 2, bh, Math.min(u * 1.8, bh * 0.4));
            ctx.fillStyle = 'rgba(12, 28, 58, .72)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(79, 216, 255, .8)';
            ctx.lineWidth = Math.max(1.2, u * 0.13);
            ctx.stroke();
            ctx.restore();
            put(ctx, age, tx - wAll / 2 + age.width / 2, hy, e3 * out, 0);
            put(ctx, lblD, tx + wAll / 2 - lblD.width / 2, hy, e3 * out, 0);
          } else {
            ctx.save();
            ctx.globalAlpha = a3;
            hexPath(ctx, tx, hy, hr);
            ctx.fillStyle = 'rgba(12, 28, 58, .72)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(79, 216, 255, .8)';
            ctx.lineWidth = Math.max(1.2, u * 0.13);
            ctx.stroke();
            hexPath(ctx, tx, hy, hr + u * 0.85);
            ctx.strokeStyle = 'rgba(79, 216, 255, .3)';
            ctx.lineWidth = Math.max(1, u * 0.06);
            ctx.stroke();
            ctx.restore();
            /* ⚠️ Lục giác có ĐỈNH ở trên và dưới nên càng xuống thấp lòng khung càng hẹp: đặt nhãn ở
               0,58 bán kính là chữ nằm đúng trên hai cạnh xiên. Giữ cả số lẫn nhãn trong khoảng giữa. */
            put(ctx, age, tx, hy - (lblTxt ? u * 0.9 : 0), e3 * out, 0);
            if (lblTxt) {
              var lbl = R.text({ text: lblTxt, font: R.fonts.body, size: u * 1.15, weight: 600, spacing: 0.4, upper: true, color: T.inkSoft });
              put(ctx, lbl, tx, hy + hr * 0.42, e3 * out, 0);
            }
          }
        }

        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
        if (info) {
          var e4 = enter(lt, d.age ? 1.6 : 1.15, 1.2);
          var dl = R.text({ text: info.short, font: R.fonts.body, size: u * 2.1, weight: 500, spacing: 0.14, color: T.inkSoft, maxWidth: maxW });
          put(ctx, dl, tx, H * Y[3], e4 * out * (ph.date ? 0.45 : 1), lift + (1 - e4) * u);
        }
      }
    }
  });
})(window);
