/*
 * Mẫu slide ảnh cưới "Thiệp kem – Save the date" (thiep-kem) — dựng theo đúng bộ ảnh mẫu user gửi 2026-10-03.
 *
 * Ngôn ngữ thiết kế của bộ ảnh ấy, giữ nguyên ở mọi cảnh:
 *   - NỀN là chính ảnh cưới của khách, khử màu thành ĐEN TRẮNG và làm MỜ HẲN, phủ thêm một lớp tối;
 *   - trên nền đó đặt một TẤM THẺ KEM bo góc lớn, có viền trong sáng và viền ngoài mảnh;
 *   - trong thẻ chia hai: một bên CHỮ, một bên ẢNH đặt trong ô bo góc, nhiều cảnh ô ảnh còn KHOÉT LÕM
 *     một góc cho chữ và hoa văn lấn vào;
 *   - hoa văn là HOA VẼ NÉT MẢNH (kiểu bản khắc), vạch ngăn mảnh có hai hạt trám nhỏ, và dấu lấp lánh 4 cánh;
 *   - chữ tiêu đề dùng phông serif tương phản cao, điểm thêm một từ VIẾT TAY nghiêng ("the", "đôi ta"…);
 *   - trước mặt có mấy chiếc LÁ ĐỎ rơi — lớp duy nhất có màu trong cả khung hình.
 *
 * Bảy cảnh ứng với bảy tấm trong bộ ảnh mẫu:
 *   opening → "SAVE THE DATE"  ·  couple → "Lời chào"  ·  storyTitle/story → "Câu chuyện"
 *   segment → "Khoảnh khắc đôi ta" (ghép nhiều ảnh)  ·  date → ngày cưới  ·  family → gia đình hai bên
 *   thanks → "Mãi mãi yêu nhau" (ảnh lồng trong hai hình bầu dục)
 *
 * ⚠️ Nền SÁNG (mặt thẻ kem): chữ là nâu mực, textHalo là nệm KEM. Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC".
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  var CARD = '#ece2c9';
  var CARD_EDGE = 'rgba(255, 251, 238, .75)';
  var CARD_LINE = 'rgba(124, 104, 72, .22)';
  var INK = '#3a3029';
  var LINE_ART = 'rgba(96, 80, 58, .5)';
  var LEAF = ['#c0452b', '#d2603a', '#a93a28'];
  /* Phông viết tay cho mấy từ điểm xuyết ("the", "đôi ta", "yêu nhau"). Bộ khung chỉ có hai khe phông
     (tên + nội dung) nên phông thứ ba này ghi thẳng ở đây; nó nằm trong link `fonts` của mẫu. */
  var SCRIPT = '"Style Script", cursive';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /** Tấm thẻ kem: vùng chữ + ảnh của mọi cảnh đều nằm gọn trong đây */
  function card(R) {
    /* Lề ngang hẹp hơn lề dọc: ảnh nền đen trắng phải lộ ra đủ rộng ở trên và dưới thì mới thấy được
       "tấm thẻ đặt trên ảnh", chừa đều bốn phía thì nhìn ra cái khung viền. */
    var px = R.u * (R.portrait ? 2.2 : 3.4);
    var py = R.u * (R.portrait ? 3.6 : 4.4);
    return { x: px, y: py, w: R.W - px * 2, h: R.H - py * 2, r: R.u * 3 };
  }

  /* ── Ô ảnh bo góc, có thể KHOÉT LÕM một góc ───────────────────────────────
     Góc lõm vẽ bằng cung tròn có TÂM ĐẶT NGAY TẠI GÓC: cung khi ấy phình vào trong thân ô. Đặt tâm lùi
     vào trong như bo góc thường thì ra góc tròn bình thường, không ra vết khoét. */
  function panelPath(ctx, x, y, w, h, r, notch, nr) {
    ctx.beginPath();
    // mép trên
    ctx.moveTo(x + r, y);
    if (notch === 'tr') {
      ctx.lineTo(x + w - nr, y);
      ctx.arc(x + w, y, nr, Math.PI, Math.PI / 2, true);
    } else {
      ctx.lineTo(x + w - r, y);
      ctx.arcTo(x + w, y, x + w, y + r, r);
    }
    // mép phải
    if (notch === 'br') {
      ctx.lineTo(x + w, y + h - nr);
      ctx.arc(x + w, y + h, nr, -Math.PI / 2, Math.PI, true);
    } else {
      ctx.lineTo(x + w, y + h - r);
      ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    }
    // mép dưới
    if (notch === 'bl') {
      ctx.lineTo(x + nr, y + h);
      ctx.arc(x, y + h, nr, 0, -Math.PI / 2, true);
    } else {
      ctx.lineTo(x + r, y + h);
      ctx.arcTo(x, y + h, x, y + h - r, r);
    }
    // mép trái
    if (notch === 'tl') {
      ctx.lineTo(x, y + nr);
      ctx.arc(x, y, nr, Math.PI / 2, 0, true);
    } else {
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
    }
    ctx.closePath();
  }

  /** Ô ảnh: viền kem mảnh, ảnh cắt vừa khung, thiếu ảnh thì hiện ô trống đánh số */
  function photoPanel(ctx, R, p) {
    var u = R.u;
    var a = K.clamp01(p.alpha);
    if (a <= 0.004) return;
    var b = Math.max(u * 0.5, Math.min(p.w, p.h) * 0.022);
    var r = p.r == null ? u * 2.2 : p.r;
    var img = R.image(p.slot.file);
    ctx.save();
    ctx.globalAlpha = a * 0.34;
    ctx.drawImage(R.shadow, p.x - p.w * 0.3, p.y - p.h * 0.3 + u * 0.5, p.w * 1.6, p.h * 1.6);
    ctx.globalAlpha = a;
    // nẹp kem quanh ảnh
    panelPath(ctx, p.x - b, p.y - b, p.w + b * 2, p.h + b * 2, r + b, p.notch, (p.nr || u * 5) + b);
    ctx.fillStyle = '#f7f0dd';
    ctx.fill();
    ctx.save();
    panelPath(ctx, p.x, p.y, p.w, p.h, r, p.notch, p.nr || u * 5);
    ctx.clip();
    if (img) K.drawCover(ctx, img, p.x, p.y, p.w, p.h, p.kb);
    else K.drawBlank(ctx, R, p.x, p.y, p.w, p.h, p.slot);
    ctx.restore();
    panelPath(ctx, p.x, p.y, p.w, p.h, r, p.notch, p.nr || u * 5);
    ctx.strokeStyle = 'rgba(120, 100, 70, .25)';
    ctx.lineWidth = Math.max(1, u * 0.06);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Hoa vẽ nét mảnh ──────────────────────────────────────────────────────
     Một cụm hoa kiểu bản khắc: ba bông năm cánh có nhuỵ gạch, mấy chiếc lá gân giữa. Vẽ bằng NÉT, không tô,
     nên nhìn như hình in chìm trên giấy. */
  function lineFlower(ctx, cx, cy, s, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = LINE_ART;
    ctx.lineWidth = Math.max(1, s * 0.012);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var i, j;
    /* Lá mọc TỪ MỘT GỐC chung ngay dưới cụm hoa rồi xoè thành nan quạt. Mỗi chiếc vẽ từ GỐC ra ngọn
       (không phải vẽ quanh tâm), nếu không thì nửa thân lá thò ngược lên che mất hoa, cả cụm nhìn ra
       con nhện chứ không ra bó hoa. */
    var baseX = cx;
    var baseY = cy + s * 0.12;
    var leaves = [[2.62, 1.0], [2.26, 1.12], [1.92, 1.0], [1.57, 0.86], [1.22, 1.02], [0.88, 1.1], [0.52, 0.96]];
    for (i = 0; i < leaves.length; i++) {
      var ang = leaves[i][0];
      var ll = s * leaves[i][1];
      var lw = s * 0.3;
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(ll * 0.45, -lw, ll, 0);
      ctx.quadraticCurveTo(ll * 0.45, lw, 0, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ll, 0);
      ctx.stroke();
      for (j = 1; j <= 4; j++) {
        var gk = j * 0.2;
        ctx.beginPath();
        ctx.moveTo(gk * ll, 0);
        ctx.lineTo(gk * ll + ll * 0.12, -lw * (1 - gk) * 0.9);
        ctx.moveTo(gk * ll, 0);
        ctx.lineTo(gk * ll + ll * 0.12, lw * (1 - gk) * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ba bông hoa năm cánh
    var blooms = [[0, -0.34, 0.6], [-0.54, -0.12, 0.44], [0.54, -0.06, 0.46], [0.02, 0.16, 0.34]];
    for (i = 0; i < blooms.length; i++) {
      var bx = cx + blooms[i][0] * s;
      var by = cy + blooms[i][1] * s;
      var br = s * blooms[i][2];
      for (j = 0; j < 5; j++) {
        var a2 = (j / 5) * TAU - Math.PI / 2 + K.hash(seed + i * 7 + j) * 0.2;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(a2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(br * 0.62, -br * 0.2, br * 0.52, -br * 0.9, 0, -br);
        ctx.bezierCurveTo(-br * 0.52, -br * 0.9, -br * 0.62, -br * 0.2, 0, 0);
        ctx.stroke();
        ctx.restore();
      }
      // nhuỵ: mấy gạch toả ra
      for (j = 0; j < 6; j++) {
        var a3 = (j / 6) * TAU;
        ctx.beginPath();
        ctx.moveTo(bx + Math.cos(a3) * br * 0.08, by + Math.sin(a3) * br * 0.08);
        ctx.lineTo(bx + Math.cos(a3) * br * 0.26, by + Math.sin(a3) * br * 0.26);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Vạch ngăn mảnh có hai hạt trám nhỏ ở giữa — dùng dưới mọi tiêu đề */
  function rule(ctx, R, cx, cy, half, alpha, gap) {
    if (alpha <= 0.01) return;
    var u = R.u;
    /* `gap` = nửa bề ngang chỗ phải chừa ở giữa. Đặt vạch hai bên một dòng chữ thì truyền nửa bề ngang
       dòng chữ ấy vào, khi đó BỎ LUÔN hai hạt trám — để nguyên là hai hạt nằm đè lên chữ. */
    var g = gap == null ? u * 1.5 : gap;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = 'rgba(96, 80, 58, .55)';
    ctx.lineWidth = Math.max(1, u * 0.05);
    ctx.beginPath();
    ctx.moveTo(cx - half, cy);
    ctx.lineTo(cx - g, cy);
    ctx.moveTo(cx + g, cy);
    ctx.lineTo(cx + half, cy);
    ctx.stroke();
    if (gap != null) {
      ctx.restore();
      ctx.globalAlpha = 1;
      return;
    }
    ctx.fillStyle = 'rgba(96, 80, 58, .7)';
    [-1, 1].forEach(function (sgn) {
      ctx.beginPath();
      ctx.moveTo(cx + sgn * u * 0.9, cy - u * 0.26);
      ctx.lineTo(cx + sgn * u * 0.45, cy);
      ctx.lineTo(cx + sgn * u * 0.9, cy + u * 0.26);
      ctx.lineTo(cx + sgn * u * 1.35, cy);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Dấu lấp lánh bốn cánh cạnh tiêu đề */
  function sparkle(ctx, cx, cy, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
    ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
    ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Xếp chồng mấy lớp chữ quanh một tâm, mỗi lớp hiện sau lớp trước một nhịp */
  function stack(ctx, R, parts, x, centerY, lt, delay, out, align) {
    var total = 0;
    var i;
    for (i = 0; i < parts.length; i++) {
      total += (parts[i].layer ? parts[i].layer.height : parts[i].height) + (i < parts.length - 1 ? parts[i].gap : 0);
    }
    var y = centerY - total / 2;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var h = p.layer ? p.layer.height : p.height;
      var e = K.enter(lt, delay + i * 0.2, 1.2);
      var mid = y + h / 2;
      if (p.layer) {
        var px = x;
        if (align === 'left') px = x + p.layer.width / 2;
        else if (align === 'right') px = x - p.layer.width / 2;
        K.put(ctx, p.layer, px, mid, e * out * (p.alpha == null ? 1 : p.alpha), (1 - e) * R.u * 1.4);
      } else if (p.rule) {
        rule(ctx, R, align === 'left' ? x + p.half : align === 'right' ? x - p.half : x, mid, p.half, e * out);
      }
      y += h + p.gap;
    }
    return y;
  }

  /** Chia tấm thẻ thành ô CHỮ và ô ẢNH; `side` = 'left' nghĩa là ảnh nằm bên trái */
  function split(R, side, ratio) {
    var c = card(R);
    var pad = R.u * (R.portrait ? 1.6 : 2.1);
    var ix = c.x + pad;
    var iy = c.y + pad;
    var iw = c.w - pad * 2;
    var ih = c.h - pad * 2;
    if (R.portrait) {
      // khổ dọc: ảnh nằm trên, chữ nằm dưới
      var ph = ih * (ratio || 0.52);
      return {
        card: c,
        photo: { x: ix, y: iy, w: iw, h: ph },
        text: { x: ix, y: iy + ph + pad, w: iw, h: ih - ph - pad }
      };
    }
    var pw = iw * (ratio || 0.52);
    var gap = R.u * 1.8;
    return side === 'left'
      ? { card: c, photo: { x: ix, y: iy, w: pw, h: ih }, text: { x: ix + pw + gap, y: iy, w: iw - pw - gap, h: ih } }
      : { card: c, photo: { x: ix + iw - pw, y: iy, w: pw, h: ih }, text: { x: ix, y: iy, w: iw - pw - gap, h: ih } };
  }

  K.define('thiep-kem', {
    ink: INK,
    inkSoft: '#6d6054',
    accent: '#8a7452',
    accentDeep: '#5d4e3a',
    line: '124, 104, 72',
    // Chữ tên tô nâu mực: mặt thẻ kem rất sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#2e241d'], [0.42, '#4e4036'], [0.6, '#776450'], [1, '#2a211a']],
    shine: '255, 246, 224',
    textGlow: 'rgba(196, 170, 120, .4)',
    /* Nền là mặt thẻ KEM -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ. */
    textHalo: 'rgba(240, 232, 210, .7)',
    paper: '#f7f0dd',
    paperStroke: 'rgba(124, 104, 72, .3)',
    printRadius: 2.2,
    blank: '#e2d7bc',
    blankLine: '150, 128, 92',
    blankText: '74, 62, 48',
    blankLabel: '118, 100, 74',
    shadow: 'rgba(60, 48, 30, .45)',
    shadowAlpha: 0.34,
    portraitShadowAlpha: 0.38,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '40, 34, 26',
    wash: '236, 226, 201',

    setup: function (R) {
      R.blur = { key: null, canvas: null };
      R.leaves = null;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT. Phông viết tay ở đây chỉ được renderer
         dùng (trang không có thẻ chữ nào dùng nó) nên phải TỰ YÊU CẦU TẢI; thiếu dòng này thì mấy từ
         "the" / "đôi ta" / "yêu nhau" rơi về phông dự phòng của hệ máy. Tải xong, photo-player.js bắt
         sự kiện `loadingdone` rồi gọi renderer.invalidate() nên chữ tự vẽ lại. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê').catch(function () {});
      }
    },

    layout: function (R) {
      var u = R.u;
      var i;
      R.blur = { key: null, canvas: null };
      // lá đỏ rơi trước mặt — lớp duy nhất có màu
      R.leaves = [];
      // Lá dồn về hai MÉP khung cho khỏi che mất chữ giữa tấm thẻ; chỉ một hai chiếc lạc vào trong.
      var n = R.count(R.portrait ? 4 : 5);
      for (i = 0; i < n; i++) {
        var side = K.hash(i * 3.7);
        R.leaves.push({
          x: side < 0.45 ? side * 0.33 : side > 0.55 ? 1 - (1 - side) * 0.33 : side,
          y: K.hash(i * 9.1),
          sp: 0.012 + K.hash(i * 5.3) * 0.022,
          sz: u * (1.6 + K.hash(i * 7.9) * 2.4),
          sway: 0.4 + K.hash(i * 11.3) * 1.3,
          ph: K.hash(i * 13.7) * TAU,
          spin: (K.hash(i * 17.1) - 0.5) * 1.6,
          near: K.hash(i * 19.3) < 0.4,
          tone: LEAF[Math.floor(K.hash(i * 23.9) * LEAF.length) % LEAF.length]
        });
      }
    },

    /* ── Nền: ảnh cưới của khách, đen trắng + mờ hẳn ──────────────────────
       Nướng MỘT LẦN vào ảnh nhỏ (1/4 bề ngang) rồi phóng to ra: vừa mờ sẵn nhờ phóng to, vừa khỏi phải
       chạy bộ lọc blur trên ảnh cỡ lớn ở từng khung hình. */
    background: function (ctx, R, wall, t) {
      var W = R.W;
      var H = R.H;
      var d = R.data;
      var key = d && d.photos && d.photos.length ? d.photos[0] : null;
      var img = key ? R.image(key) : null;
      if (img && R.blur.key !== key) {
        var bw = Math.max(32, Math.round(W / 4));
        var bh = Math.max(32, Math.round(H / 4));
        var c = K.makeCanvas(bw, bh);
        var g = c.getContext('2d');
        g.filter = 'grayscale(1) contrast(1.05) blur(' + (bw * 0.012).toFixed(1) + 'px)';
        K.drawCover(g, img, -bw * 0.06, -bh * 0.06, bw * 1.12, bh * 1.12, null);
        R.blur = { key: key, canvas: c };
      }
      ctx.fillStyle = '#8f8781';
      ctx.fillRect(0, 0, W, H);
      if (R.blur.canvas) {
        // trôi rất chậm cho nền không đứng chết một chỗ
        var dx = Math.sin(wall * 0.06) * R.u * 1.2;
        var dy = Math.cos(wall * 0.05) * R.u * 0.9;
        ctx.drawImage(R.blur.canvas, dx - R.u, dy - R.u, W + R.u * 2, H + R.u * 2);
      }
      // phủ tối cho tấm thẻ kem nổi hẳn lên
      ctx.fillStyle = 'rgba(28, 24, 20, .34)';
      ctx.fillRect(0, 0, W, H);
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
      vg.addColorStop(0, 'rgba(18, 15, 12, 0)');
      vg.addColorStop(1, 'rgba(18, 15, 12, .45)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      // ── tấm thẻ kem ──
      var c2 = card(R);
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.drawImage(R.shadow, c2.x - c2.w * 0.3, c2.y - c2.h * 0.3 + R.u * 1.2, c2.w * 1.6, c2.h * 1.6);
      ctx.globalAlpha = 1;
      K.roundRectPath(ctx, c2.x, c2.y, c2.w, c2.h, c2.r);
      ctx.fillStyle = CARD;
      ctx.fill();
      ctx.strokeStyle = CARD_LINE;
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      ctx.stroke();
      K.roundRectPath(ctx, c2.x + R.u * 0.5, c2.y + R.u * 0.5, c2.w - R.u, c2.h - R.u, c2.r - R.u * 0.4);
      ctx.strokeStyle = CARD_EDGE;
      ctx.lineWidth = Math.max(1, R.u * 0.12);
      ctx.stroke();
      ctx.restore();
    },

    // ── Lá đỏ rơi trước mặt, và một chiếc lá mờ rất to ở góc ─────────────
    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var i;
      ctx.save();
      for (i = 0; i < R.leaves.length; i++) {
        var lf = R.leaves[i];
        var y = wrap(lf.y + wall * lf.sp, 1.25) - 0.12;
        if (y < -0.1 || y > 1.1) continue;
        var x = wrap(lf.x + Math.sin(wall * 0.5 * lf.sway + lf.ph) * 0.03 * lf.sway, 1.1) * W;
        var sz = lf.sz * (lf.near ? 1.9 : 1);
        ctx.save();
        ctx.translate(x, y * H);
        ctx.rotate(lf.ph + wall * lf.spin);
        ctx.globalAlpha = lf.near ? 0.85 : 0.6;
        if (lf.near) ctx.filter = 'blur(' + (sz * 0.18).toFixed(1) + 'px)';
        ctx.fillStyle = lf.tone;
        // lá: hai thuỳ cong khép lại, có cuống
        // lá nhọn đầu, phình ở trên, thon về cuống — vẽ hai thuỳ đối xứng là ra hạt hạnh nhân
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.15);
        ctx.bezierCurveTo(sz * 0.9, -sz * 0.55, sz * 0.62, sz * 0.5, 0, sz);
        ctx.bezierCurveTo(-sz * 0.62, sz * 0.5, -sz * 0.9, -sz * 0.55, 0, -sz * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.filter = 'none';
        ctx.strokeStyle = 'rgba(120, 40, 24, .5)';
        ctx.lineWidth = Math.max(1, sz * 0.05);
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.1);
        ctx.lineTo(0, sz * 0.95);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },

    // ══ Các cảnh, dựng theo đúng bảy tấm trong bộ ảnh mẫu ═══════════════════
    scenes: {
      // ── "SAVE THE DATE": chữ bên trái, một ảnh bên phải ──
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var sp = split(R, 'right', P ? 0.5 : 0.54);
        var ep = K.enter(lt, 0.15, 1.5);
        var asp = K.aspectFor(d.photos && d.photos[0], P ? 1.1 : 1.08);
        var box = K.fit(asp, sp.photo.w, sp.photo.h);
        photoPanel(ctx, R, {
          x: sp.photo.x + (sp.photo.w - box.w) / 2,
          y: sp.photo.y + (sp.photo.h - box.h) / 2,
          w: box.w, h: box.h,
          alpha: ep * out,
          slot: { file: K.slotSrc(d, 'photos:0', d.photos && d.photos[0]), index: 0, label: 'Ảnh 1' },
          kb: K.kenBurns(3, lt, dur, 0.07)
        });

        var tx = sp.text.x + sp.text.w / 2;
        var tw = sp.text.w * 0.94;
        var zy = sp.text.y;
        var zh = sp.text.h;

        /* Logo lồng chữ cái đầu cô dâu – chú rể (user báo thiếu 2026-10-03).
           ⚠️ Ba vị trí `tt` / `amp` / `dt` nằm TRONG cảnh mở đầu, mẫu này lại tự vẽ cảnh mở đầu riêng
           nên phải tự vẽ logo; không thì khách bật logo xong chẳng thấy gì. Riêng `gc` (góc màn) do
           photo-kit vẽ ngoài vòng cảnh nên vốn đã chạy. */
        var MG = root.SlideMonogram;
        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 4.4 : d.mono === 'dt' ? 4 : 4.8));
        var ampLogo = mono && d.mono === 'amp';

        var e1 = K.enter(lt, 0.35, 1.4);
        var save = R.text({ text: 'SAVE', font: R.fonts.name, size: u * (P ? 6 : 6.6), spacing: 0.12, color: INK, maxWidth: tw });
        var the = R.text({ text: 'the', font: SCRIPT, size: u * (P ? 4.2 : 4.6), color: INK });
        var date = R.text({ text: 'DATE', font: R.fonts.name, size: u * (P ? 6 : 6.6), spacing: 0.12, color: INK, maxWidth: tw });
        var topY = zy + zh * (P ? 0.16 : 0.2);

        // — vị trí `tt`: nằm trong khoảng trống TRÊN chữ SAVE
        if (mono && d.mono === 'tt') {
          var em = K.enter(lt, 0.05, 1.3);
          var t0 = zy + u * 0.5;
          var t1 = topY - save.height / 2 - u * 0.9;
          var mtt = K.fitMono(mono, t1 - t0);
          MG.draw(ctx, tx, (t0 + t1) / 2 + (1 - em) * u * 1.4, Object.assign({}, mtt, { alpha: em * out }));
        }

        K.put(ctx, save, tx, topY, e1 * out, (1 - e1) * u * 1.6);
        var row = topY + save.height * 0.52 + date.height * 0.5 + u * 0.6;
        var e2 = K.enter(lt, 0.6, 1.4);
        // "the" nghiêng viết tay chen vào trước chữ DATE
        K.put(ctx, the, tx - date.width * 0.5 - the.width * 0.38, row - u * 0.3, e2 * out, (1 - e2) * u * 1.2);
        K.put(ctx, date, tx + the.width * 0.3, row, e2 * out, (1 - e2) * u * 1.6);

        var ef = K.enter(lt, 1.1, 1.4);
        lineFlower(ctx, tx, zy + zh * (P ? 0.52 : 0.54), u * (P ? 3.6 : 4.2), ef * out * 0.9, 3);

        var en = K.enter(lt, 1.5, 1.4);
        // Logo thay dấu & thì dòng tên đứng cao hơn một nhịp để chừa chỗ, không thì đè dòng ngày
        var ny = zy + zh * (ampLogo ? 0.755 : 0.8);
        var nameSpec = { font: R.fonts.body, size: u * (P ? 2 : 2.1), weight: 600, spacing: 0.14, upper: true, color: INK };
        if (ampLogo) {
          /* ⚠️ K.coupleNames() trả về MỘT chuỗi đã nối sẵn "A & B" — muốn thay dấu & thì phải tự tách
             hai tên ra và chia chỗ theo BỀ NGANG THẬT của logo. */
          var k1 = d.brideFirst ? d.bride : d.groom;
          var k2 = d.brideFirst ? d.groom : d.bride;
          var t1n = R.text(Object.assign({ text: k1 || '', maxWidth: tw * 0.42 }, nameSpec));
          var t2n = R.text(Object.assign({ text: k2 || '', maxWidth: tw * 0.42 }, nameSpec));
          var mam = K.fitMono(mono, zh * 0.11);
          var mw = MG.measure(ctx, mam).w;
          var gap = u * 1.1;
          var all = t1n.width + gap * 2 + mw + t2n.width;
          var left = tx - all / 2;
          K.put(ctx, t1n, left + t1n.width / 2, ny, en * out, (1 - en) * u);
          MG.draw(ctx, left + t1n.width + gap + mw / 2, ny + (1 - en) * u, Object.assign({}, mam, { alpha: en * out }));
          K.put(ctx, t2n, left + all - t2n.width / 2, ny, en * out, (1 - en) * u);
        } else {
          var names = K.coupleNames(d) || '';
          if (names) {
            var nm = R.text(Object.assign({ text: names, maxWidth: tw }, nameSpec));
            K.put(ctx, nm, tx, ny, en * out, (1 - en) * u);
          }
        }
        /* ⚠️ Ngày tháng KHÔNG nằm sẵn trong data — phải hỏi SlideWedding.describeDate(d.date, d.lunar),
           nó trả về { weekday, day, month, monthLabel, year, short, lunar }. */
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        var dBottom = zy + zh * 0.88;
        if (info) {
          var ed = K.enter(lt, 1.75, 1.4);
          var dl = R.text({ text: info.short, font: R.fonts.body, size: u * 1.75, weight: 500, spacing: 0.3, color: '#6d6054', maxWidth: tw });
          var dy = zy + zh * 0.88;
          K.put(ctx, dl, tx, dy, ed * out, (1 - ed) * u);
          rule(ctx, R, tx, dy, dl.width / 2 + u * 4.5, ed * out * 0.8, dl.width / 2 + u * 1.2);
          dBottom = dy + dl.height / 2;
        }

        // — vị trí `dt`: đóng ở chân cột chữ, DƯỚI dòng ngày cưới
        if (mono && d.mono === 'dt') {
          var emd = K.enter(lt, 2, 1.4);
          var b0 = dBottom + u * 1.1;
          var b1 = zy + zh - u * 0.4;
          var mdt = K.fitMono(mono, b1 - b0);
          MG.draw(ctx, tx, (b0 + b1) / 2 + (1 - emd) * u, Object.assign({}, mdt, { alpha: emd * out }));
        }
      },

      // ── "Lời chào": ảnh bên trái có góc khoét, chữ bên phải ──
      couple: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var sp = split(R, 'left', P ? 0.5 : 0.48);
        var ep = K.enter(lt, 0.15, 1.5);
        var file = K.slotSrc(d, 'bridePhoto', d.bridePhoto) || K.slotSrc(d, 'photos:1', d.photos && d.photos[1]);
        photoPanel(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out, notch: P ? 'br' : 'tr', nr: u * (P ? 4.5 : 6),
          slot: { file: file, index: -1, label: 'Ảnh cô dâu' },
          kb: K.kenBurns(11, lt, dur, 0.07)
        });

        var tx = sp.text.x + sp.text.w;
        var tw = sp.text.w * 0.96;
        var ef = K.enter(lt, 0.4, 1.4);
        lineFlower(ctx, sp.text.x + sp.text.w * 0.3, sp.text.y + sp.text.h * 0.16, u * (P ? 3.4 : 4), ef * out * 0.75, 11);
        /* Tiêu đề và lời nhắn do KHÁCH TỰ GÕ ở trang sửa slide (thẻ "Lời chào đầu slide").
           Tiêu đề xuống dòng theo TỪ: "Lời chào" thành hai dòng như bản thiết kế, mà khách gõ một từ
           hay bốn từ thì vẫn xếp gọn. Để trống tiêu đề là ẩn hẳn nó đi. */
        var parts = [];
        var head = (d.greetTitle || '').trim();
        if (head) {
          var words = head.split(/\s+/);
          var rows = words.length > 1
            ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
            : words;
          rows.forEach(function (line, i) {
            parts.push({
              layer: R.text({ text: line, font: R.fonts.name, size: u * (P ? 6.4 : 7.2), color: INK, maxWidth: tw }),
              gap: i === rows.length - 1 ? u * 2 : u * 0.2
            });
          });
          parts.push({ rule: true, half: Math.min(tw * 0.46, u * 11), height: u * 0.6, gap: u * 2 });
        }
        if (d.greetText) {
          parts.push({ layer: R.paragraph({ text: d.greetText, font: R.fonts.body, size: u * (P ? 2.1 : 1.95), weight: 500, color: '#55493e', maxWidth: tw, lineHeight: 1.62, maxLines: P ? 7 : 8 }), gap: 0 });
        }
        if (!parts.length) return;
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.54, lt, 0.5, out, 'right');
        sparkle(ctx, tx - u * 1.2, sp.text.y + sp.text.h * 0.2, u * 0.7, K.enter(lt, 0.9, 1.2) * out);
      },

      // ── "Câu chuyện": chữ bên trái, ảnh bên phải có góc khoét ──
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.0);
        var sp = split(R, 'right', P ? 0.5 : 0.48);
        var ep = K.enter(lt, 0.15, 1.5);
        photoPanel(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out, notch: P ? 'tl' : 'bl', nr: u * (P ? 4.5 : 6),
          slot: { file: K.slotSrc(d, 'photos:2', d.photos && d.photos[2]), index: 2, label: 'Ảnh 3' },
          kb: K.kenBurns(17, lt, dur, 0.07)
        });
        var tx = sp.text.x;
        var tw = sp.text.w * 0.96;
        var head = d.kind === 'birthday' ? ['Dòng', 'thời gian'] : ['Câu', 'chuyện'];
        var parts = [];
        parts.push({ layer: R.text({ text: head[0], font: R.fonts.name, size: u * (P ? 6.4 : 7.2), color: INK, maxWidth: tw }), gap: u * 0.2 });
        parts.push({ layer: R.text({ text: head[1], font: R.fonts.name, size: u * (P ? 6.4 : 7.2), color: INK, maxWidth: tw }), gap: u * 2 });
        parts.push({ rule: true, half: Math.min(tw * 0.46, u * 11), height: u * 0.6, gap: u * 2 });
        var names = K.coupleNames(d);
        if (names) parts.push({ layer: R.text({ text: names, font: R.fonts.body, size: u * (P ? 2.1 : 2), weight: 600, spacing: 0.14, upper: true, color: '#55493e', maxWidth: tw }), gap: 0 });
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.5, lt, 0.45, out, 'left');
        lineFlower(ctx, sp.text.x + tw * 0.74, sp.text.y + sp.text.h * 0.88, u * (P ? 3.2 : 3.8), K.enter(lt, 1, 1.4) * out * 0.7, 23);
      },

      // ── Mỗi mốc câu chuyện: đổi bên qua lại, ảnh có góc khoét ──
      story: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1.0);
        var left = s.index % 2 === 0;
        var sp = split(R, left ? 'left' : 'right', P ? 0.48 : 0.46);
        if (item.photo) {
          var ep = K.enter(lt, 0.15, 1.5);
          photoPanel(ctx, R, {
            x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
            alpha: ep * out, notch: P ? (left ? 'br' : 'tl') : (left ? 'tr' : 'bl'), nr: u * (P ? 4.5 : 6),
            slot: { file: K.slotSrc(d, 'story:' + s.index, item.photo), index: -1, label: 'Ảnh kỷ niệm' },
            kb: K.kenBurns(s.index + 31, lt, dur, 0.08)
          });
        }
        var align = left ? 'right' : 'left';
        var tx = left ? sp.text.x + sp.text.w : sp.text.x;
        var tw = sp.text.w * 0.96;
        var parts = [];
        if (item.when) parts.push({ layer: R.text({ text: item.when, font: R.fonts.body, size: u * 1.3, weight: 600, spacing: 0.26, upper: true, color: '#7a6a52', maxWidth: tw }), gap: u * 1.6 });
        if (item.title) parts.push({ layer: R.text({ text: item.title, font: R.fonts.name, size: u * (P ? 4.6 : 4.8), color: INK, maxWidth: tw }), gap: u * 1.8 });
        parts.push({ rule: true, half: Math.min(tw * 0.42, u * 9), height: u * 0.6, gap: u * 1.8 });
        if (item.text) parts.push({ layer: R.paragraph({ text: item.text, font: R.fonts.body, size: u * (P ? 2.05 : 1.9), weight: 500, color: '#55493e', maxWidth: tw, lineHeight: 1.6, maxLines: P ? 7 : 8 }), gap: 0 });
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.5, lt, 0.45, out, align);
      },

      // ── Ngày cưới: số ngày lớn bên trái, ảnh bên phải ──
      date: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var sp = split(R, 'right', P ? 0.48 : 0.5);
        var ep = K.enter(lt, 0.15, 1.5);
        photoPanel(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out,
          slot: { file: K.slotSrc(d, 'photos:3', d.photos && d.photos[3]), index: 3, label: 'Ảnh 4' },
          kb: K.kenBurns(41, lt, dur, 0.07)
        });
        var tx = sp.text.x + sp.text.w / 2;
        var tw = sp.text.w * 0.96;
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        if (!info) return;
        var parts = [];
        parts.push({ layer: R.text({ text: d.kind === 'birthday' ? 'Ngày tiệc' : 'Ngày cưới', font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: '#7a6a52', maxWidth: tw }), gap: u * 1.6 });
        parts.push({ layer: R.text({ text: info.weekday, font: SCRIPT, size: u * (P ? 3.8 : 4.2), color: INK, maxWidth: tw }), gap: u * 0.6 });
        parts.push({ layer: R.text({ text: info.day, font: R.fonts.name, size: u * (P ? 9.5 : 10.5), color: INK, maxWidth: tw }), gap: u * 0.9 });
        parts.push({ rule: true, half: Math.min(tw * 0.46, u * 10), height: u * 0.6, gap: u * 1.3 });
        parts.push({ layer: R.text({ text: info.monthLabel + ' · ' + info.year, font: R.fonts.body, size: u * 1.9, weight: 500, spacing: 0.24, color: '#55493e', maxWidth: tw }), gap: 0 });
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.48, lt, 0.4, out);
        if (info.lunar) {
          var el = K.enter(lt, 1.6, 1.3);
          var ln = R.paragraph({ text: info.lunar, font: R.fonts.body, size: u * 1.5, italic: true, weight: 500, color: '#7a6a52', maxWidth: tw, lineHeight: 1.4, maxLines: 2 });
          K.put(ctx, ln, tx, sp.text.y + sp.text.h * 0.9, el * out, (1 - el) * u);
        }
      },

      // ── Gia đình hai bên: hai cột chữ trong lòng thẻ, không có ảnh ──
      family: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var c = card(R);
        var cx = c.x + c.w / 2;
        var e0 = K.enter(lt, 0.2, 1.3);
        var head = R.text({ text: 'Gia đình hai bên', font: R.fonts.name, size: u * (P ? 5 : 5.4), color: INK, maxWidth: c.w * 0.8 });
        var hy = c.y + c.h * (P ? 0.16 : 0.18);
        K.put(ctx, head, cx, hy, e0 * out, (1 - e0) * u * 1.4);
        rule(ctx, R, cx, hy + head.height * 0.5 + u * 1.8, u * 9, K.enter(lt, 0.5, 1.2) * out);
        lineFlower(ctx, c.x + c.w * 0.12, c.y + c.h * 0.82, u * (P ? 3 : 3.6), K.enter(lt, 1.1, 1.4) * out * 0.6, 41);
        lineFlower(ctx, c.x + c.w * 0.88, c.y + c.h * 0.82, u * (P ? 3 : 3.6), K.enter(lt, 1.25, 1.4) * out * 0.6, 57);

        var Wd = root.SlideWedding;
        var sides = [
          { label: 'Nhà trai', father: d.groomFather, mother: d.groomMother, child: d.groom, role: 'Chú rể' },
          { label: 'Nhà gái', father: d.brideFather, mother: d.brideMother, child: d.bride, role: 'Cô dâu' }
        ];
        if (d.brideFirst) sides.reverse();
        // nhà nào chưa điền tên bố mẹ thì bỏ hẳn cột, không để một cột trống trơ ra
        sides = sides.filter(function (x) { return x.father || x.mother; });
        if (!sides.length) return;
        var two = sides.length > 1;
        var colY = c.y + c.h * (P ? 0.54 : 0.55);
        for (var i = 0; i < sides.length; i++) {
          var sd = sides[i];
          var colX = P || !two ? cx : c.x + c.w * (i ? 0.72 : 0.28);
          var y = P && two ? c.y + c.h * (i ? 0.72 : 0.42) : colY;
          var parts = [];
          parts.push({ layer: R.text({ text: sd.label, font: R.fonts.body, size: u * 1.35, weight: 600, spacing: 0.3, upper: true, color: '#7a6a52', maxWidth: c.w * 0.36 }), gap: u * 1.4 });
          if (sd.father) parts.push({ layer: R.text({ text: Wd.withTitle(sd.father, 'Ông'), font: R.fonts.body, size: u * (P ? 2.1 : 2.2), weight: 500, color: INK, maxWidth: c.w * 0.36 }), gap: u * 0.7 });
          if (sd.mother) parts.push({ layer: R.text({ text: Wd.withTitle(sd.mother, 'Bà'), font: R.fonts.body, size: u * (P ? 2.1 : 2.2), weight: 500, color: INK, maxWidth: c.w * 0.36 }), gap: u * 1.8 });
          parts.push({ layer: R.text({ text: sd.role, font: R.fonts.body, size: u * 1.2, weight: 600, spacing: 0.28, upper: true, color: '#7a6a52', maxWidth: c.w * 0.36 }), gap: u * 0.8 });
          parts.push({ layer: R.text({ text: sd.child || '', font: R.fonts.name, size: u * (P ? 3.8 : 4.2), color: INK, maxWidth: c.w * 0.36 }), gap: 0 });
          stack(ctx, R, parts, colX, y, lt, 0.7 + i * 0.25, out);
        }
        if (!P && two) {
          var ed = K.enter(lt, 0.8, 1.2) * out;
          ctx.save();
          ctx.globalAlpha = K.clamp01(ed) * 0.5;
          ctx.strokeStyle = 'rgba(96, 80, 58, .6)';
          ctx.lineWidth = Math.max(1, u * 0.05);
          ctx.beginPath();
          ctx.moveTo(cx, colY - c.h * 0.17);
          ctx.lineTo(cx, colY + c.h * 0.17);
          ctx.stroke();
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      },

      /* ── "Mãi mãi yêu nhau": ảnh lồng trong HAI HÌNH BẦU DỤC chồng nhau ──
         Hai bầu dục cắt vào nhau tạo thành một khoảng nhìn rất riêng — đây là tấm cuối của bộ ảnh mẫu. */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var W = R.W;
        var H = R.H;
        var out = K.leave(lt, dur, 1.3);
        var c = card(R);
        var ep = K.enter(lt, 0.2, 1.6);
        var cx = c.x + c.w * (P ? 0.5 : 0.5);
        var cy = c.y + c.h * (P ? 0.44 : 0.5);
        var rx = u * (P ? 6.2 : 7);
        var ry = u * (P ? 10 : 12);
        // hai bầu dục phải CHỒNG LÊN NHAU thành một khoảng liền; để sát cạnh nhau thì ra hai quả trứng rời
        var gap = rx * 0.74;
        var img = R.image(s.cover || (d.photos && d.photos[0]));
        ctx.save();
        ctx.globalAlpha = K.clamp01(ep * out);
        ctx.beginPath();
        ctx.ellipse(cx - gap, cy, rx, ry, 0, 0, TAU);
        ctx.ellipse(cx + gap, cy, rx, ry, 0, 0, TAU);
        ctx.clip();
        if (img) K.drawCover(ctx, img, cx - gap - rx, cy - ry, (gap + rx) * 2, ry * 2, K.kenBurns(71, lt, dur, 0.1));
        else K.drawBlank(ctx, R, cx - gap - rx, cy - ry, (gap + rx) * 2, ry * 2, { index: 0, label: 'Ảnh 1' });
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = K.clamp01(ep * out) * 0.6;
        ctx.strokeStyle = 'rgba(120, 100, 70, .5)';
        ctx.lineWidth = Math.max(1, u * 0.07);
        ctx.beginPath();
        ctx.ellipse(cx - gap, cy, rx, ry, 0, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx + gap, cy, rx, ry, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;

        var title = d.thanksTitle || 'Mãi mãi';
        var e1 = K.enter(lt, 0.5, 1.4);
        var left = R.text({ text: title, font: R.fonts.name, size: u * (P ? 5.4 : 6), color: INK, maxWidth: c.w * 0.3 });
        var lx = P ? c.x + c.w * 0.22 : c.x + c.w * 0.14;
        var ly = P ? c.y + c.h * 0.14 : c.y + c.h * 0.26;
        K.put(ctx, left, lx, ly, e1 * out, (1 - e1) * u * 1.4);
        sparkle(ctx, lx + left.width * 0.5 + u * 1.1, ly - left.height * 0.3, u * 0.66, e1 * out);
        sparkle(ctx, lx - left.width * 0.5 - u * 0.9, ly + left.height * 0.35, u * 0.5, e1 * out * 0.8);

        var e2 = K.enter(lt, 0.95, 1.5);
        var script = R.text({ text: 'yêu nhau', font: SCRIPT, size: u * (P ? 6 : 7), color: INK, maxWidth: c.w * 0.42 });
        var sx = P ? c.x + c.w * 0.62 : c.x + c.w * 0.8;
        var sy = P ? c.y + c.h * 0.8 : c.y + c.h * 0.72;
        K.put(ctx, script, sx, sy, e2 * out, (1 - e2) * u * 1.6);

        var names = K.coupleNames(d);
        if (names) {
          var e3 = K.enter(lt, 1.5, 1.3);
          var nm = R.text({ text: names, font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.28, upper: true, color: '#6d6054', maxWidth: c.w * 0.5 });
          K.put(ctx, nm, c.x + c.w * 0.5, c.y + c.h * (P ? 0.93 : 0.9), e3 * out, (1 - e3) * u);
        }
        lineFlower(ctx, c.x + c.w * 0.08, c.y + c.h * 0.78, u * (P ? 3 : 3.6), K.enter(lt, 1.2, 1.4) * out * 0.55, 71);
        lineFlower(ctx, c.x + c.w * 0.93, c.y + c.h * 0.16, u * (P ? 2.8 : 3.2), K.enter(lt, 1.35, 1.4) * out * 0.55, 83);
        void W;
        void H;
      }
    },

    /* ══ Bố cục phần ẢNH: tiêu đề "Khoảnh khắc đôi ta" bên trái, ảnh ghép bên phải ══
       Mọi bố cục dùng chung một khung: chia thẻ làm hai, bên trái là tiêu đề, bên phải là lưới ảnh. */
    layouts: (function () {
      /** Tiêu đề bên trái của mọi bố cục phần ảnh */
      function heading(ctx, R, sp, lt, out) {
        var u = R.u;
        var P = R.portrait;
        var tx = sp.text.x;
        var tw = sp.text.w * 0.96;
        var parts = [];
        parts.push({ layer: R.text({ text: 'Khoảnh', font: R.fonts.name, size: u * (P ? 4.6 : 5.6), color: INK, maxWidth: tw }), gap: u * 0.15 });
        parts.push({ layer: R.text({ text: 'khắc', font: R.fonts.name, size: u * (P ? 4.6 : 5.6), color: INK, maxWidth: tw }), gap: u * 0.5 });
        parts.push({ layer: R.text({ text: 'đôi ta', font: SCRIPT, size: u * (P ? 4 : 4.8), color: INK, maxWidth: tw }), gap: 0 });
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * (P ? 0.5 : 0.4), lt, 0.3, out, 'left');
        lineFlower(ctx, tx + tw * 0.34, sp.text.y + sp.text.h * (P ? 0.9 : 0.78), u * (P ? 2.8 : 3.6), K.enter(lt, 0.9, 1.4) * out * 0.7, 97);
      }

      /** Lưới ảnh: mỗi ô là một khung ảnh bo góc, hiện lần lượt */
      function grid(ctx, R, s, lt, dur, out, area, cells) {
        var u = R.u;
        var gap = u * 1.1;
        for (var i = 0; i < cells.length && i < s.slots.length; i++) {
          var cl = cells[i];
          var e = K.enter(lt, 0.25 + i * 0.16, 1.2);
          photoPanel(ctx, R, {
            x: area.x + area.w * cl[0] + gap / 2,
            y: area.y + area.h * cl[1] + gap / 2,
            w: area.w * cl[2] - gap,
            h: area.h * cl[3] - gap,
            r: u * 1.6,
            alpha: e * out,
            slot: s.slots[i],
              /* ⚠️ Hạt giống Ken Burns phải lấy từ Ô ẢNH (slot.index), KHÔNG phải s.index: cảnh phần ảnh
               không có trường `index`, lấy nhầm là ra NaN → kenBurns trả px/py = NaN → drawImage im lặng
               không vẽ gì, ô ảnh trắng trơn mà chẳng báo lỗi nào. */
            kb: K.kenBurns((s.slots[i].index || 0) * 7 + i, lt, dur, 0.08)
          });
        }
      }

      function make(cells) {
        return function (ctx, R, s, lt, dur) {
          var out = K.leave(lt, dur, 0.9);
          /* Tiêu đề "Khoảnh khắc đôi ta" CHỈ hiện ở phần ảnh ĐẦU TIÊN (user yêu cầu 2026-10-03: để nó
             hiện ít lại). Slide có thể có cả chục phần ảnh — lặp lại tiêu đề ở từng phần vừa nhàm vừa
             ăn mất một phần ba tấm thẻ. Phần ảnh sau dành TRỌN thẻ cho ảnh, ảnh nhờ vậy cũng to hẳn.
             Nhận ra phần đầu bằng ô ảnh số 0, vì cảnh phần ảnh không có trường `index`. */
          var dau = !!(s.slots && s.slots[0] && s.slots[0].index === 0);
          if (dau) {
            var sp = split(R, 'right', R.portrait ? 0.62 : 0.66);
            heading(ctx, R, sp, lt, out);
            grid(ctx, R, s, lt, dur, out, sp.photo, cells);
            return;
          }
          var c = card(R);
          var pad = R.u * (R.portrait ? 1.6 : 2.1);
          grid(ctx, R, s, lt, dur, out, { x: c.x + pad, y: c.y + pad, w: c.w - pad * 2, h: c.h - pad * 2 }, cells);
        };
      }

      return {
        // [x, y, w, h] theo tỉ lệ của vùng ảnh
        single: make([[0, 0, 1, 1]]),
        full: make([[0, 0, 1, 1]]),
        pair: make([[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]]),
        trio: make([[0, 0, 0.56, 1], [0.56, 0, 0.44, 0.5], [0.56, 0.5, 0.44, 0.5]]),
        collage4: make([[0, 0, 0.5, 0.56], [0.5, 0, 0.5, 0.42], [0, 0.56, 0.5, 0.44], [0.5, 0.42, 0.5, 0.58]]),
        collage5: make([[0, 0, 0.52, 0.46], [0.52, 0, 0.48, 0.32], [0, 0.46, 0.52, 0.3], [0.52, 0.32, 0.48, 0.42],
          [0, 0.76, 1, 0.24]]),
        film: make([[0, 0, 0.5, 0.42], [0.5, 0, 0.5, 0.28], [0, 0.42, 0.5, 0.34], [0.5, 0.28, 0.5, 0.44],
          [0, 0.76, 0.5, 0.24], [0.5, 0.72, 0.5, 0.28]])
      };
    })()
  });
})(window);
