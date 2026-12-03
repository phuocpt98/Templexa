/*
 * Mẫu slide ảnh SINH NHẬT "Hộp nhạc ba lê" — tông NỮ (user đặt hàng 2026-10-03 cùng lượt với
 * "Phi thuyền sinh nhật": cảnh đầu hiện luôn ảnh, một mẫu tone nam một mẫu tone nữ).
 *
 * Ý tưởng: nắp hộp nhạc vừa mở. Nền tím lavender sáng, giữa là vòng sáng ấm; dưới chân là BỆ HỘP NHẠC
 * đang quay chậm; ba dải RUY BĂNG lụa lượn qua màn; nốt nhạc nhỏ bay lên xoay nhẹ; ngọc trai và kim
 * tuyến lấp lánh, thêm vài quả bóng bokeh hình tim mờ.
 * Ảnh của khách lồng trong GƯƠNG BẦU DỤC VIỀN NGỌC TRAI có nơ ruy băng trên đỉnh — ngay từ cảnh mở đầu.
 *
 * Mỗi lần sang cảnh mới: một vòng sáng hồng lan ra, kim tuyến bung lên theo.
 *
 * ⚠️ Mẫu này KHÔNG có mẫu màn hình thông tin đi kèm và KHÔNG dùng effect-2d — mọi thứ nằm trong tệp này.
 * ⚠️ Nền SÁNG: chữ tím mận đậm, textHalo là nệm TRẮNG — ngược hẳn mẫu "Phi thuyền sinh nhật" cùng đợt.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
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

  var HONG = '#d98fb4';
  var HONG_DAM = '#b2679a';
  var TIM = '#5b3a6e';
  var VANG = '#e3bd7a';

  function sceneNow(R, t) {
    var sc = R.tl && R.tl.scenes;
    if (!sc || !sc.length) return null;
    var i = sc.length - 1;
    while (i > 0 && t < sc[i].start) i--;
    return { i: i, lt: t - sc[i].start };
  }

  /** Nốt nhạc vẽ bằng path — KHÔNG dùng ký tự ♪ vì phông của mẫu không chắc có glyph đó */
  function notePath(ctx, cx, cy, s, doi) {
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.34, cy + s * 0.62, s * 0.4, s * 0.3, -0.42, 0, TAU);
    ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.16);
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.02, cy + s * 0.56);
    ctx.lineTo(cx - s * 0.02, cy - s * 0.78);
    ctx.stroke();
    if (doi) {
      // nốt đôi: thêm đầu nốt thứ hai + dầm nối
      ctx.beginPath();
      ctx.ellipse(cx + s * 0.76, cy + s * 0.38, s * 0.4, s * 0.3, -0.42, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + s * 1.12, cy + s * 0.32);
      ctx.lineTo(cx + s * 1.12, cy - s * 0.95);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, s * 0.26);
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.06, cy - s * 0.78);
      ctx.lineTo(cx + s * 1.16, cy - s * 0.95);
      ctx.stroke();
    } else {
      // cờ nốt
      ctx.lineWidth = Math.max(1, s * 0.14);
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.02, cy - s * 0.78);
      ctx.quadraticCurveTo(cx + s * 0.62, cy - s * 0.6, cx + s * 0.32, cy - s * 0.1);
      ctx.stroke();
    }
  }

  /** Nơ ruy băng: hai cánh + nút giữa + hai dải đuôi buông xuống */
  function bowShape(ctx, cx, cy, s, mau, vien) {
    ctx.save();
    ctx.fillStyle = mau;
    ctx.strokeStyle = vien;
    ctx.lineWidth = Math.max(1, s * 0.06);
    // đuôi nơ vẽ trước để nằm dưới hai cánh
    [-1, 1].forEach(function (sg) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.1);
      ctx.quadraticCurveTo(cx + sg * s * 0.5, cy + s * 0.9, cx + sg * s * 0.34, cy + s * 1.5);
      ctx.quadraticCurveTo(cx + sg * s * 0.06, cy + s * 1.0, cx, cy + s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    [-1, 1].forEach(function (sg) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx + sg * s * 1.5, cy - s * 0.95, cx + sg * s * 1.45, cy + s * 0.8, cx, cy + s * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.06, s * 0.3, s * 0.26, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Vòng ngọc trai quanh một hình bầu dục (hoặc tròn): từng hạt có chấm sáng lệch tâm */
  function pearlRing(ctx, cx, cy, rw, rh, hat, r, alpha) {
    ctx.save();
    for (var i = 0; i < hat; i++) {
      var a = -Math.PI / 2 + (i * TAU) / hat;
      var px = cx + Math.cos(a) * rw;
      var py = cy + Math.sin(a) * rh;
      var g = ctx.createRadialGradient(px - r * 0.3, py - r * 0.35, 0, px, py, r);
      g.addColorStop(0, 'rgba(255, 255, 255, ' + (0.98 * alpha).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(249, 231, 243, ' + (0.95 * alpha).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(206, 170, 200, ' + (0.9 * alpha).toFixed(3) + ')');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /* Nền nướng MỘT LẦN: gradient lavender + vòng sáng ấm ở giữa + hai cột sáng xiên.
     Ruy băng / nốt nhạc / ngọc trai mới là phần vẽ động. */
  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lav = g.createLinearGradient(0, 0, W * 0.3, H);
    lav.addColorStop(0, '#f7effc');
    lav.addColorStop(0.55, '#f2e6f8');
    lav.addColorStop(1, '#ead9f0');
    g.fillStyle = lav;
    g.fillRect(0, 0, W, H);

    var warm = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.6);
    warm.addColorStop(0, 'rgba(255, 250, 244, .9)');
    warm.addColorStop(0.5, 'rgba(255, 240, 248, .4)');
    warm.addColorStop(1, 'rgba(250, 232, 244, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, W, H);

    // Hai cột sáng xiên từ trên xuống, như nắp hộp vừa hé
    g.save();
    g.translate(W * 0.5, -H * 0.1);
    g.rotate(0.22);
    [-1, 1].forEach(function (sg) {
      var bw = W * 0.16;
      var bx = sg * W * 0.26;
      var bgd = g.createLinearGradient(bx, 0, bx, H * 1.1);
      bgd.addColorStop(0, 'rgba(255, 252, 240, .5)');
      bgd.addColorStop(1, 'rgba(255, 252, 240, 0)');
      g.fillStyle = bgd;
      g.fillRect(bx - bw / 2, 0, bw, H * 1.1);
    });
    g.restore();

    // Hoa văn chấm nhỏ rất nhạt cho nền không phẳng
    g.fillStyle = 'rgba(178, 140, 196, .1)';
    var step = Math.max(W, H) * 0.052;
    for (var y = step * 0.5, r2 = 0; y < H; y += step, r2++) {
      for (var x = (r2 % 2 ? step : step * 0.5); x < W; x += step) {
        g.beginPath();
        g.arc(x, y, Math.max(1, step * 0.028), 0, TAU);
        g.fill();
      }
    }
    return c;
  }

  K.define('sn-hop-nhac', {
    ink: TIM,
    inkSoft: '#8a6aa0',
    accent: HONG,
    accentDeep: HONG_DAM,
    line: '178, 140, 196',
    // Tên tô vàng hồng (rose gold); nền SÁNG nên nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#f0cf9a'], [0.34, '#e0a3c0'], [0.62, '#a9628f'], [1, '#edc49a']],
    shine: '255, 244, 250',
    textGlow: 'rgba(236, 196, 222, .5)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối sẽ thành viền bẩn quanh chữ tím. */
    textHalo: 'rgba(255, 252, 255, .84)',
    paper: '#fffafd',
    paperStroke: 'rgba(178, 140, 196, .4)',
    printRadius: 1.5,
    // Mép ảnh: một hàng ngọc trai nhỏ trên đỉnh + nơ nhỏ ở góc trên-trái
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var r = Math.max(1.3, u * 0.2);
      ctx.save();
      pearlRing(ctx, x + w / 2, y + b * 0.5, w / 2 - b * 0.5, 0, 11, r, 1);
      ctx.strokeStyle = 'rgba(227, 189, 122, .5)';
      ctx.lineWidth = Math.max(1, u * 0.06);
      ctx.strokeRect(x + b * 0.5, y + b * 0.5, w - b, h - b);
      /* ⚠️ Đừng đặt nơ ở góc tấm ảnh: đuôi nơ dài hơn viền nên thò ra ngoài rồi bị cắt, nhìn ra một
         vết hồng lem chứ không ra cái nơ. Nơ để ở gương và bốn góc khung là đủ để nhận ra mô-típ. */
      ctx.restore();
    },
    blank: '#f7ecf5',
    blankLine: '178, 140, 196',
    blankText: '91, 58, 110',
    blankLabel: '138, 106, 160',
    shadow: 'rgba(130, 90, 150, .42)',
    shadowAlpha: 0.38,
    portraitShadowAlpha: 0.42,
    mark: 'heart',
    portrait: 'oval',
    // Khung bầu dục thành GƯƠNG: vòng ngọc trai, nơ ruy băng trên đỉnh, một lưỡi sáng loé trên mặt gương
    portraitDecor: function (ctx, R, cx, cy, w, h, alpha) {
      var u = R.u;
      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.strokeStyle = 'rgba(227, 189, 122, .6)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.beginPath();
      ctx.ellipse(cx, cy, w / 2 + u * 2.4, h / 2 + u * 2.4, 0, 0, TAU);
      ctx.stroke();
      pearlRing(ctx, cx, cy, w / 2 + u * 1.3, h / 2 + u * 1.3, 34, u * 0.34, 1);
      // lưỡi sáng loé trên mặt gương
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, w / 2 - u * 0.3, h / 2 - u * 0.3, 0, 0, TAU);
      ctx.clip();
      var lg = ctx.createLinearGradient(cx - w / 2, cy - h / 2, cx + w * 0.1, cy + h * 0.45);
      lg.addColorStop(0, 'rgba(255, 255, 255, .3)');
      lg.addColorStop(0.5, 'rgba(255, 255, 255, .06)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      ctx.restore();
      bowShape(ctx, cx, cy - h / 2 - u * 2.6, u * 1.5, 'rgba(226, 158, 192, .95)', 'rgba(150, 88, 124, .55)');
      ctx.restore();
    },
    vignette: '150, 112, 172',
    wash: '255, 248, 253',

    layout: function (R) {
      R.sky = buildSky(R);
      R.spark = K.radialSprite(64, [[0, 'rgba(255, 252, 246, .95)'], [0.35, 'rgba(240, 205, 160, .4)'], [1, 'rgba(240, 205, 160, 0)']]);
      R.soft = K.radialSprite(96, [[0, 'rgba(244, 200, 224, .5)'], [0.6, 'rgba(236, 188, 216, .18)'], [1, 'rgba(236, 188, 216, 0)']]);

      // Nốt nhạc bay lên
      var nn = R.count(R.preview ? 7 : 12);
      R.notes = [];
      for (var i = 0; i < nn; i++) {
        R.notes.push({
          x: 0.06 + hash(i * 3.7) * 0.88,
          t0: hash(i * 5.1 + 2) * 9,
          life: 7 + hash(i * 2.3 + 4) * 4,
          s: R.u * (1.1 + hash(i * 4.9 + 6) * 0.9),
          sway: 0.6 + hash(i * 6.1 + 8) * 1.4,
          doi: hash(i * 7.3 + 10) > 0.6,
          tim: hash(i * 8.1 + 12) > 0.5
        });
      }

      // Ngọc trai + kim tuyến lấp lánh
      var np = R.count(R.preview ? 16 : 30);
      R.pearls = [];
      for (var j = 0; j < np; j++) {
        R.pearls.push({
          x: hash(j * 2.9 + 21) ,
          y: hash(j * 4.3 + 23),
          r: R.u * (0.18 + hash(j * 5.7 + 25) * 0.4),
          ph: hash(j * 3.1 + 27) * TAU,
          sp: 0.6 + hash(j * 6.7 + 29) * 1.4
        });
      }

      // Bóng bokeh hình tim mờ, trôi lên rất chậm
      var nh = R.count(R.preview ? 4 : 7);
      R.hearts = [];
      for (var h2 = 0; h2 < nh; h2++) {
        R.hearts.push({
          x: 0.08 + hash(h2 * 9.1 + 31) * 0.84,
          t0: hash(h2 * 7.9 + 33) * 14,
          life: 12 + hash(h2 * 5.3 + 35) * 6,
          s: R.u * (2.2 + hash(h2 * 4.1 + 37) * 2.6)
        });
      }

      // Ba dải ruy băng: mỗi dải một biên độ / pha / màu riêng
      R.ribbons = [
        { y: 0.2, amp: 0.07, w: 0.055, sp: 0.26, ph: 0, c1: 'rgba(236, 176, 206, .55)', c2: 'rgba(236, 176, 206, 0)' },
        { y: 0.52, amp: 0.1, w: 0.075, sp: -0.19, ph: 2.1, c1: 'rgba(206, 170, 230, .45)', c2: 'rgba(206, 170, 230, 0)' },
        { y: 0.8, amp: 0.06, w: 0.045, sp: 0.33, ph: 4.2, c1: 'rgba(240, 212, 170, .5)', c2: 'rgba(240, 212, 170, 0)' }
      ];
    },

    dispose: function (R) {
      R.sky = null;
      R.spark = null;
      R.soft = null;
      R.notes = null;
      R.pearls = null;
      R.hearts = null;
      R.ribbons = null;
    },

    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      R.wallNow = wall;
      ctx.drawImage(R.sky, 0, 0, W, H);

      var now = sceneNow(R, t);
      var burst = now ? Math.max(0, 1 - now.lt / 1.5) * R.burst : 0;

      // ── Bệ hộp nhạc đang quay ở đáy ──
      var by = H * 0.985;
      var bw = W * 0.78;
      var bh = H * 0.16;
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = 'rgba(227, 189, 122, .55)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.beginPath();
      ctx.ellipse(W / 2, by, bw / 2, bh / 2, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(W / 2, by, bw * 0.38, bh * 0.38, 0, 0, TAU);
      ctx.stroke();
      // 14 vạch sáng quay vòng trên mặt bệ
      var spin = wall * 0.22;
      for (var v = 0; v < 14; v++) {
        var a = spin + (v * TAU) / 14;
        var ca = Math.cos(a);
        var sa = Math.sin(a);
        if (sa < -0.1) continue;   // nửa sau của bệ bị chính nó che
        ctx.globalAlpha = 0.14 + 0.3 * clamp01(sa);
        ctx.strokeStyle = 'rgba(255, 246, 232, .9)';
        ctx.beginPath();
        ctx.moveTo(W / 2 + ca * bw * 0.38, by + sa * bh * 0.38);
        ctx.lineTo(W / 2 + ca * bw * 0.5, by + sa * bh * 0.5);
        ctx.stroke();
      }
      ctx.restore();

      // ── Ruy băng lụa lượn qua màn ──
      ctx.save();
      R.ribbons.forEach(function (rb, ri) {
        var seg = 22;
        var th = H * rb.w;
        var g = ctx.createLinearGradient(0, H * rb.y - th, W, H * rb.y + th);
        g.addColorStop(0, rb.c2);
        g.addColorStop(0.35, rb.c1);
        g.addColorStop(0.72, rb.c1);
        g.addColorStop(1, rb.c2);
        ctx.fillStyle = g;
        ctx.beginPath();
        var i;
        for (i = 0; i <= seg; i++) {
          var k = i / seg;
          var yy = H * rb.y + Math.sin(k * 4.2 + wall * rb.sp + rb.ph) * H * rb.amp;
          if (i === 0) ctx.moveTo(-W * 0.05, yy);
          else ctx.lineTo(-W * 0.05 + k * W * 1.1, yy);
        }
        for (i = seg; i >= 0; i--) {
          var k2 = i / seg;
          // Bề dày nhấp nhô -> dải lụa như đang xoắn, không phải một cái ống
          var fat = th * (0.45 + 0.55 * Math.abs(Math.sin(k2 * 3.1 + wall * rb.sp * 1.4 + ri)));
          var yy2 = H * rb.y + Math.sin(k2 * 4.2 + wall * rb.sp + rb.ph) * H * rb.amp + fat;
          ctx.lineTo(-W * 0.05 + k2 * W * 1.1, yy2);
        }
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // ── Bóng bokeh hình tim ──
      ctx.save();
      R.hearts.forEach(function (h3) {
        var k = (((wall + h3.t0) % h3.life) / h3.life);
        var y = H * 1.1 - k * H * 1.25;
        var x = W * h3.x + Math.sin(k * 3.4 + h3.t0) * u * 4;
        ctx.globalAlpha = 0.3 * Math.sin(k * Math.PI);
        ctx.fillStyle = 'rgba(232, 168, 202, .6)';
        K.heartPath(ctx, x, y, h3.s * 2.2, h3.s * 2);
        ctx.fill();
      });
      ctx.restore();

      // ── Nốt nhạc bay lên, xoay nhẹ ──
      ctx.save();
      R.notes.forEach(function (n) {
        var k = (((wall + n.t0) % n.life) / n.life);
        var y = H * 1.06 - k * H * 1.2;
        var x = W * n.x + Math.sin(k * 5.1 * n.sway + n.t0) * u * 5;
        var al = Math.sin(k * Math.PI);
        ctx.globalAlpha = clamp01(al * 0.75);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(k * 4 + n.t0) * 0.26);
        ctx.fillStyle = n.tim ? 'rgba(138, 106, 160, .9)' : 'rgba(178, 103, 154, .9)';
        ctx.strokeStyle = ctx.fillStyle;
        notePath(ctx, 0, 0, n.s, n.doi);
        ctx.restore();
      });
      ctx.restore();

      // ── Ngọc trai + kim tuyến lấp lánh ──
      ctx.save();
      R.pearls.forEach(function (p) {
        var tw = 0.35 + 0.65 * Math.max(0, Math.sin(wall * p.sp + p.ph));
        var px = W * p.x;
        var py = H * p.y;
        ctx.globalAlpha = clamp01(tw * 0.8);
        ctx.drawImage(R.spark, px - p.r * 4, py - p.r * 4, p.r * 8, p.r * 8);
        ctx.globalAlpha = clamp01(tw);
        ctx.fillStyle = 'rgba(255, 253, 248, .95)';
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, TAU);
        ctx.fill();
      });
      ctx.restore();

      /* ── Lúc chuyển cảnh: vòng sáng hồng lan ra + kim tuyến bung ── */
      if (burst > 0.01) {
        var k3 = 1 - burst;
        var rr = Math.max(W, H) * (0.1 + k3 * 0.62);
        ctx.save();
        ctx.globalAlpha = burst * 0.4;
        ctx.strokeStyle = HONG;
        ctx.lineWidth = Math.max(1.5, u * 0.5 * burst);
        ctx.beginPath();
        ctx.arc(W / 2, H * 0.46, rr, 0, TAU);
        ctx.stroke();
        var hat = R.count(18);
        for (var q = 0; q < hat; q++) {
          var a2 = (q * TAU) / hat + k3;
          var d2 = rr * (0.55 + hash(q * 3.3) * 0.5);
          var sx = W / 2 + Math.cos(a2) * d2;
          var sy = H * 0.46 + Math.sin(a2) * d2 * 0.72;
          ctx.globalAlpha = burst * 0.75;
          ctx.drawImage(R.spark, sx - u * 1.4, sy - u * 1.4, u * 2.8, u * 2.8);
        }
        ctx.restore();
      }
    },

    // Viền mảnh vàng + 4 nơ ở góc; nơ hơi lắc theo nhịp cho khung không chết cứng
    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var m = u * 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(227, 189, 122, .5)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(m, m, W - m * 2, H - m * 2);
      ctx.strokeStyle = 'rgba(178, 140, 196, .28)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(m + u * 0.7, m + u * 0.7, W - m * 2 - u * 1.4, H - m * 2 - u * 1.4);
      [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(function (p, i) {
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(Math.sin(wall * 1.1 + i * 1.6) * 0.06);
        bowShape(ctx, 0, 0, u * 0.95, 'rgba(226, 158, 192, .9)', 'rgba(150, 88, 124, .45)');
        ctx.restore();
      });
      ctx.restore();
    },

    scenes: {
      /* CẢNH MỞ ĐẦU — user đặt: "phân cảnh đầu tiên hiện luôn ảnh".
         Ảnh lồng trong GƯƠNG BẦU DỤC viền ngọc trai, nơ ruy băng đáp xuống đỉnh gương. */
      bdOpening: function (ctx, R, s, lt, dur) {
        var T = R.T;
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = leave(lt, dur, 1.1);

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

        var gw = P ? W * 0.58 : H * 0.46;
        var gh = gw * 1.26;
        var gx = P ? W / 2 : W * 0.7;
        var gy = P ? H * 0.31 : H * 0.49;
        var e0 = enter(lt, 0.05, 1.35);
        var a0 = clamp01(e0 * out);
        var dy = (1 - e0) * u * 3.2;
        var img = R.image(slot.file);

        ctx.save();
        ctx.globalAlpha = a0 * T.shadowAlpha;
        ctx.drawImage(R.roundShadow, gx - gw * 0.78, gy + dy - gh * 0.72, gw * 1.56, gh * 1.5);
        ctx.globalAlpha = a0;
        // mặt gương
        ctx.beginPath();
        ctx.ellipse(gx, gy + dy, gw / 2, gh / 2, 0, 0, TAU);
        ctx.fillStyle = T.paper;
        ctx.fill();
        var b = Math.max(u * 0.6, gw * 0.035);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(gx, gy + dy, gw / 2 - b, gh / 2 - b, 0, 0, TAU);
        ctx.clip();
        if (img) K.drawCover(ctx, img, gx - gw / 2 + b, gy + dy - gh / 2 + b, gw - b * 2, gh - b * 2, K.kenBurns(9, lt, dur, 0.07));
        else K.drawBlank(ctx, R, gx - gw / 2 + b, gy + dy - gh / 2 + b, gw - b * 2, gh - b * 2, slot);
        // loé gương
        var lg = ctx.createLinearGradient(gx - gw / 2, gy + dy - gh / 2, gx + gw * 0.1, gy + dy + gh * 0.4);
        lg.addColorStop(0, 'rgba(255, 255, 255, .34)');
        lg.addColorStop(0.5, 'rgba(255, 255, 255, .07)');
        lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(gx - gw / 2, gy + dy - gh / 2, gw, gh);
        ctx.restore();
        // vành vàng + vòng ngọc trai
        ctx.strokeStyle = 'rgba(227, 189, 122, .65)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.beginPath();
        ctx.ellipse(gx, gy + dy, gw / 2 + u * 2.3, gh / 2 + u * 2.3, 0, 0, TAU);
        ctx.stroke();
        pearlRing(ctx, gx, gy + dy, gw / 2 + u * 1.2, gh / 2 + u * 1.2, 40, u * 0.33, 1);
        ctx.restore();

        // Nơ đáp xuống đỉnh gương (rơi từ trên, chậm dần)
        var eb = enter(lt, 0.45, 1.1);
        ctx.save();
        ctx.globalAlpha = clamp01(eb * out);
        bowShape(ctx, gx, gy + dy - gh / 2 - u * 2.8 - (1 - eb) * u * 5,
          u * 1.9, 'rgba(226, 158, 192, .96)', 'rgba(150, 88, 124, .55)');
        ctx.restore();

        // ── Khối chữ ──
        var tx = P ? W / 2 : W * 0.3;
        var maxW = P ? W * 0.84 : W * 0.48;
        var Y = P ? [0.6, 0.695, 0.82, 0.915] : [0.26, 0.42, 0.615, 0.78];
        var lift = -(1 - out) * u * 1.4;

        var kick = (d.title || '').trim() || 'Sinh nhật của';
        var e1 = enter(lt, 0.35, 1.2);
        var lb = R.text({ text: kick, font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.3, upper: true, color: T.accentDeep, maxWidth: maxW });
        put(ctx, lb, tx, H * Y[0], e1 * out, lift + (1 - e1) * u * 0.8);
        // hai nhánh ngọc trai nhỏ hai bên nhãn
        ctx.save();
        ctx.globalAlpha = clamp01(e1 * out * 0.9);
        var half = lb.width / 2 + u * 2;
        var run = u * (P ? 3.4 : 4.4) * easeOut((lt - 0.55) / 1.4);
        [-1, 1].forEach(function (sg) {
          for (var q = 0; q < 3; q++) {
            var px = tx + sg * (half + run * (0.2 + q * 0.34));
            pearlRing(ctx, px, H * Y[0] + lift, 0, 0, 1, u * (0.3 - q * 0.06), 1);
          }
        });
        ctx.restore();

        var e2 = enter(lt, 0.78, 1.5);
        var nm = R.text({ text: d.name, font: R.fonts.name, size: u * (P ? 6.6 : 6), gradient: true, maxWidth: maxW });
        put(ctx, nm, tx, H * Y[1], e2 * out * (ph.name ? 0.45 : 1), lift + (1 - e2) * u * 1.8);

        if (d.age) {
          // Số tuổi trong một vòng ngọc trai
          var e3 = enter(lt, 1.2, 1.3);
          var ay = H * Y[2] + lift;
          var ar = u * (P ? 5 : 5.4);
          var a3 = clamp01(e3 * out);
          var age = R.text({ text: String(d.age), font: R.fonts.name, size: u * (P ? 4.8 : 5.2), gradient: true });
          var lblTxt = K.ageLabel(d);
          /* ⚠️ Nhãn DÀI (ví dụ "nồi bánh chưng") không nhét vừa vòng ngọc trai, mà đặt xuống dưới
             thì đè ngay lên dòng ngày tháng. Nhãn dài thì xếp SỐ VÀ CHỮ TRÊN CÙNG MỘT DÒNG trong một
             dải bầu dục viền vàng — đọc ra đúng "20 nồi bánh chưng" như user muốn. */
          if (lblTxt && lblTxt.length > 6) {
            var lblD = R.text({ text: lblTxt, font: R.fonts.body, size: u * (P ? 1.9 : 2.1), weight: 600, spacing: 0.1, color: T.accentDeep, maxWidth: maxW * 0.62 });
            var gap = u * 1.2;
            var wAll = age.width + gap + lblD.width;
            var padX = u * 2.6;
            var bh = Math.max(age.height, lblD.height) + u * 2;
            ctx.save();
            ctx.globalAlpha = a3;
            K.roundRectPath(ctx, tx - wAll / 2 - padX, ay - bh / 2, wAll + padX * 2, bh, bh / 2);
            ctx.fillStyle = 'rgba(255, 252, 255, .78)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(227, 189, 122, .6)';
            ctx.lineWidth = Math.max(1, u * 0.09);
            ctx.stroke();
            // ba hạt ngọc trai ở mỗi đầu dải cho khỏi trống trơn
            [-1, 1].forEach(function (sg) {
              for (var q = 0; q < 3; q++) {
                pearlRing(ctx, tx + sg * (wAll / 2 + padX - u * (0.9 + q * 0.8)), ay, 0, 0, 1, u * (0.3 - q * 0.07), 1);
              }
            });
            ctx.restore();
            put(ctx, age, tx - wAll / 2 + age.width / 2, ay, e3 * out, 0);
            put(ctx, lblD, tx + wAll / 2 - lblD.width / 2, ay, e3 * out, 0);
          } else {
            ctx.save();
            ctx.globalAlpha = a3;
            ctx.beginPath();
            ctx.arc(tx, ay, ar, 0, TAU);
            ctx.fillStyle = 'rgba(255, 252, 255, .72)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(227, 189, 122, .6)';
            ctx.lineWidth = Math.max(1, u * 0.09);
            ctx.stroke();
            pearlRing(ctx, tx, ay, ar + u * 0.9, ar + u * 0.9, 26, u * 0.28, 1);
            ctx.restore();
            put(ctx, age, tx, ay - (lblTxt ? u * 0.75 : 0), e3 * out, 0);
            if (lblTxt) {
              var lbl = R.text({ text: lblTxt, font: R.fonts.body, size: u * 1.1, weight: 600, spacing: 0.4, upper: true, color: T.inkSoft });
              put(ctx, lbl, tx, ay + ar * 0.46, e3 * out, 0);
            }
          }
        }

        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, false);
        if (info) {
          var e4 = enter(lt, d.age ? 1.65 : 1.2, 1.2);
          var dl = R.text({ text: info.short, font: R.fonts.body, size: u * 2.1, weight: 500, color: T.inkSoft, maxWidth: maxW });
          put(ctx, dl, tx, H * Y[3], e4 * out * (ph.date ? 0.45 : 1), lift + (1 - e4) * u);
        }
      }
    }
  });
})(window);
