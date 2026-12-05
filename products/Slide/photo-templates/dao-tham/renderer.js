/*
 * Mẫu slide ảnh cưới "Đào thắm" (dao-tham) — dựng theo bộ 5 ảnh mẫu user gửi 2026-10-05.
 *
 * Ngôn ngữ thiết kế của bộ ảnh ấy, giữ nguyên ở mọi cảnh:
 *   - nền KEM NGÀ (không phải đỏ) in chìm hoa văn VẢY SÓNG (seigaiha), đỏ son chỉ dùng làm ĐIỂM NHẤN;
 *   - mảng ĐỎ SON đặc ở một bên khung mở đầu, bốn góc gắn hoa văn HỒI VĂN (nét gấp khúc chữ 回);
 *   - cành ĐÀO đỏ rủ từ mép trên, NÚI MỰC nhạt chạy dọc chân trang;
 *   - khung ảnh BÁT GIÁC (cắt bốn góc) và khung HOA BỐN CÁNH, viền đỏ mảnh;
 *   - chữ 囍 son: lúc là ô vuông đỏ chữ kem, lúc là nét đỏ đặt thẳng trên nền kem;
 *   - tên cô dâu chú rể bằng chữ VIẾT TAY nghiêng màu đỏ (Pinyon Script), tiêu đề tiếng Anh
 *     bằng serif chữ hoa giãn chữ (Cormorant Garamond).
 *
 * ⚠️ KHÁC HẲN ba mẫu đỏ đã có (Cửa Hỷ · Cổ điển đỏ · Lụa đỏ): cả ba đều NỀN ĐỎ THẪM, mẫu này
 *    NỀN KEM. Đừng "sửa cho giống" mà lại thành cái thứ tư trùng vai.
 *
 * ⚠️ Nền SÁNG → `textHalo` phải là nệm KEM, ngược hẳn với mẫu nền tối (ngay-chung-doi dùng nệm
 *    xanh đen). Đặt nhầm là viền bẩn quanh chữ.
 * ⚠️ Cánh hoa rơi bám ĐỒNG HỒ LIÊN TỤC `R.clock` (background nhận `wall`), không bám `lt` —
 *    `lt` chạy lại từ 0 mỗi cảnh nên hoa sẽ giật về chỗ cũ ở mỗi lần chuyển.
 * ⚠️ Cảnh phần ảnh KHÔNG có `s.index`; hạt giống kenBurns phải lấy từ `slot.index`, lấy nhầm
 *    `s.index` là ra NaN và ô ảnh trắng trơn mà chẳng báo lỗi gì.
 *
 * Bảy cảnh ứng với bộ ảnh mẫu:
 *   opening → mảng đỏ + ảnh bát giác, bên kia tên viết tay và ô 囍   ·  couple → hai khung hoa bốn cánh
 *   storyTitle/story → ô viền có 囍 ở đỉnh    ·  date → thẻ đỏ ghi ngày cưới
 *   family → hai cột nhà trai / nhà gái       ·  thanks → lời cảm ơn
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  /* Mã màu đo thẳng từ ảnh mẫu, không ước lượng:
     nền kem #f2ead9 · mảng đỏ #a2182c · ô 囍 sáng hơn một nấc #b9202f · chữ nội dung nâu đen #3f3029
     · núi mực là xám xanh rất nhạt phủ lên nền kem. */
  var CREAM = '#f2ead9';
  var CREAM_HI = '#fbf6ec';
  var RED = '#a2182c';
  var RED_DEEP = '#7c1020';
  var RED_BRIGHT = '#b9202f';
  var RED_RGB = '162, 24, 44';
  var INK = '#3f3029';
  var INK_SOFT = '#6f5d4f';
  var BRANCH = '#3a2b22';
  var MIST = '154, 166, 166';

  /* Hai phông ngoài bộ khung (bộ khung chỉ có hai khe: tên + nội dung).
     ⚠️ Cả hai đã kiểm CÓ bộ tiếng Việt bằng curl kèm UA Chrome — thiếu UA thì Google trả CSS cũ
     không có chú thích subset và tưởng nhầm là không có. Pinyon Script ✓, Cormorant Garamond ✓.
     Đừng đổi sang Petit Formal Script: phông ấy KHÔNG có tiếng Việt. */
  var SCRIPT = '"Pinyon Script", cursive';
  var SERIF = '"Cormorant Garamond", serif';

  function red(a) {
    return 'rgba(' + RED_RGB + ', ' + a + ')';
  }

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /* ── Chữ 囍 kiểu cắt giấy ───────────────────────────────────────────────────
     Cùng một bộ số với photo-templates/cua-hy và ngay-chung-doi (lưới 23.4 × 23.6) — giữ chung để
     ba mẫu không bao giờ lệch nét nhau. */
  function hyPath(c, x, y, size) {
    var k = size / 23.6;
    function rect(ax, ay, bx, by) {
      c.moveTo(x + ax * k, y + ay * k);
      c.lineTo(x + bx * k, y + ay * k);
      c.lineTo(x + bx * k, y + by * k);
      c.lineTo(x + ax * k, y + by * k);
      c.closePath();
    }
    function hole(ax, ay, bx, by) {
      c.moveTo(x + ax * k, y + ay * k);
      c.lineTo(x + ax * k, y + by * k);
      c.lineTo(x + bx * k, y + by * k);
      c.lineTo(x + bx * k, y + ay * k);
      c.closePath();
    }
    function poly(pts) {
      c.moveTo(x + pts[0] * k, y + pts[1] * k);
      for (var i = 2; i < pts.length; i += 2) c.lineTo(x + pts[i] * k, y + pts[i + 1] * k);
      c.closePath();
    }
    rect(0.5, 0, 22.9, 1.6);
    rect(0, 14.4, 23.4, 16);
    [0, 12.4].forEach(function (o) {
      rect(o + 4.7, 0, o + 6.3, 5.2);
      rect(o + 2, 3.6, o + 9, 5.2);
      rect(o + 2, 6.4, o + 9, 10.8);
      hole(o + 3.4, 7.8, o + 7.6, 9.4);
      poly([o + 3.1, 11.8, o + 4.6, 11.8, o + 5.3, 13.9, o + 3.8, 13.9]);
      poly([o + 6.4, 11.8, o + 7.9, 11.8, o + 7.2, 13.9, o + 5.7, 13.9]);
      rect(o + 2, 17.4, o + 9, 23.6);
      hole(o + 3.6, 19, o + 7.4, 22);
    });
  }

  /** Nét 囍 đỏ đặt thẳng lên nền kem (ảnh mẫu 3 · 4 · 5) */
  function hyGlyph(ctx, cx, cy, size, alpha, color) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = color || RED;
    ctx.beginPath();
    hyPath(ctx, cx - size * 23.4 / 23.6 / 2, cy - size / 2, size);
    ctx.fill('nonzero');
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Ô vuông đỏ, chữ 囍 kem khoét ở giữa, có chỉ viền thụt vào (ảnh mẫu 1) */
  function hyTile(ctx, R, cx, cy, size, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var half = size / 2;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = RED_BRIGHT;
    ctx.fillRect(cx - half, cy - half, size, size);
    ctx.strokeStyle = 'rgba(250, 244, 233, .55)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    var ins = size * 0.09;
    ctx.strokeRect(cx - half + ins, cy - half + ins, size - ins * 2, size - ins * 2);
    hyGlyph(ctx, cx, cy, size * 0.6, 1, CREAM_HI);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Hồi văn ở bốn góc mảng đỏ (ảnh mẫu 1) ─────────────────────────────────
     Ba nét gấp khúc lồng nhau, mỗi nét thụt vào một bậc. `kx`/`ky` là chiều mở của góc (±1). */
  function fretCorner(ctx, R, x, y, size, kx, ky, alpha, color) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.lineCap = 'square';
    for (var i = 0; i < 3; i++) {
      var g = size * (0.1 + i * 0.17);
      var len = size * (1 - i * 0.26);
      ctx.beginPath();
      ctx.moveTo(x + kx * g, y + ky * len);
      ctx.lineTo(x + kx * g, y + ky * g);
      ctx.lineTo(x + kx * len, y + ky * g);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Khung BÁT GIÁC (cắt bốn góc) ────────────────────────────────────────── */
  function octPath(ctx, x, y, w, h, cut) {
    var c = Math.min(cut, Math.min(w, h) * 0.42);
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  /* ── Khung HOA BỐN CÁNH (ảnh mẫu 2) ───────────────────────────────────────
     Bốn bán-elip tâm cách tâm chung đúng một bán kính: hai hình kề nhau cắt nhau tại GÓC ngoài
     (±rx, ±ry), nên bốn cung nối đúng đầu đuôi thành một nét liền — vẽ bốn elip trọn rồi fill thì
     được mảng đúng nhưng stroke sẽ lòi mấy cung bên trong. */
  function cloudPath(ctx, cx, cy, w, h) {
    var rx = w / 4;
    var ry = h / 4;
    ctx.beginPath();
    ctx.ellipse(cx + rx, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2, false);
    ctx.ellipse(cx, cy + ry, rx, ry, 0, 0, Math.PI, false);
    ctx.ellipse(cx - rx, cy, rx, ry, 0, Math.PI / 2, Math.PI * 1.5, false);
    ctx.ellipse(cx, cy - ry, rx, ry, 0, Math.PI, TAU, false);
    ctx.closePath();
  }

  /* ── Hoa văn VẢY SÓNG in chìm trên nền kem ────────────────────────────────
     Ô lặp 2r × 2r: tâm các cung xếp cách nhau 2r ngang, r dọc, hàng lẻ lệch đi r. Phải vẽ thêm
     tâm ở NGOÀI ô (±2r, ±r) thì mép ô mới khớp nhau, không thì thấy đường chỉ chạy dọc. */
  function waveTile(r) {
    var c = K.makeCanvas(r * 2, r * 2);
    var g = c.getContext('2d');
    /* ⚠️ Rất NHẠT và rất MỊN: ảnh mẫu in chìm hoa văn này, nó là nền chứ không phải hình vẽ.
       Đậm lên một nấc là nuốt mất chữ và làm nền kem trông bẩn. */
    g.strokeStyle = 'rgba(178, 150, 110, .13)';
    g.lineWidth = Math.max(1, r * 0.022);
    for (var row = -1; row <= 3; row++) {
      var oy = row * r;
      var ox = (row % 2 === 0) ? 0 : r;
      for (var col = -1; col <= 2; col++) {
        var cx = ox + col * r * 2;
        for (var k = 1; k <= 4; k++) {
          g.beginPath();
          g.arc(cx, oy, r * k / 4, Math.PI, TAU);
          g.stroke();
        }
      }
    }
    return c;
  }

  /* ── Núi mực chạy dọc chân trang ──────────────────────────────────────────
     Ba lớp bóng núi chồng nhau, lớp sau nhạt hơn; dựng sẵn một lần ở T.layout vì background()
     chạy MỖI KHUNG HÌNH — dựng lại ở đó là tự tay làm tụt khung hình. */
  function mountainSprite(w, h) {
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var layers = [
      { a: 0.09, top: 0.26, n: 5, seed: 1.7 },
      { a: 0.11, top: 0.48, n: 4, seed: 4.3 },
      { a: 0.14, top: 0.66, n: 3, seed: 8.1 }
    ];
    layers.forEach(function (L) {
      g.fillStyle = 'rgba(' + MIST + ', ' + L.a + ')';
      g.beginPath();
      g.moveTo(0, h);
      var step = w / L.n;
      g.lineTo(0, h * (L.top + 0.18));
      for (var i = 0; i < L.n; i++) {
        var x0 = i * step;
        var peak = h * (L.top + K.hash(L.seed + i * 2.3) * 0.16 - 0.08);
        g.quadraticCurveTo(x0 + step * 0.3, peak, x0 + step * 0.55, h * (L.top + 0.2));
        g.quadraticCurveTo(x0 + step * 0.8, h * (L.top + 0.3), x0 + step, h * (L.top + 0.14));
      }
      g.lineTo(w, h);
      g.closePath();
      g.fill();
    });
    return c;
  }

  /* ── Cành đào rủ xuống từ mép trên ────────────────────────────────────────
     Dựng sẵn vào canvas riêng (gọi ở T.layout). Gốc cành nằm ở góc TRÊN–TRÁI của canvas, mẫu tự
     lật ngang khi cần treo ở mép phải. */
  function branchSprite(size, seed) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    var rnd = function (i) { return K.hash(seed + i * 1.37); };

    /* thân chính + ba nhánh con, nét thon dần */
    function limb(x0, y0, x1, y1, x2, y2, w) {
      g.strokeStyle = BRANCH;
      g.lineCap = 'round';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x1, y1, x2, y2);
      g.stroke();
    }
    var S = size;
    limb(-S * 0.02, S * 0.04, S * 0.34, S * 0.1, S * 0.86, S * 0.4, S * 0.028);
    limb(S * 0.24, S * 0.08, S * 0.3, S * 0.3, S * 0.2, S * 0.56, S * 0.018);
    limb(S * 0.52, S * 0.2, S * 0.74, S * 0.24, S * 0.72, S * 0.62, S * 0.016);
    limb(S * 0.42, S * 0.15, S * 0.48, S * 0.04, S * 0.62, S * 0.02, S * 0.013);

    /* hoa năm cánh + nụ */
    function blossom(x, y, r, open) {
      if (open) {
        g.fillStyle = '#d4283a';
        for (var p = 0; p < 5; p++) {
          var a = p / 5 * TAU - Math.PI / 2;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.46, a, 0, TAU);
          g.fill();
        }
        g.fillStyle = '#8d1220';
        g.beginPath();
        g.arc(x, y, r * 0.26, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(141, 18, 32, .75)';
        g.lineWidth = Math.max(1, r * 0.07);
        for (var q = 0; q < 5; q++) {
          var b = q / 5 * TAU + 0.4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(b) * r * 0.74, y + Math.sin(b) * r * 0.74);
          g.stroke();
        }
      } else {
        g.fillStyle = '#b81f30';
        g.beginPath();
        g.arc(x, y, r * 0.44, 0, TAU);
        g.fill();
      }
    }

    var spots = [
      [0.1, 0.07, 1], [0.3, 0.12, 1], [0.47, 0.1, 0], [0.6, 0.2, 1], [0.78, 0.33, 1],
      [0.86, 0.42, 0], [0.26, 0.3, 1], [0.21, 0.5, 1], [0.19, 0.6, 0], [0.73, 0.5, 1],
      [0.71, 0.62, 0], [0.62, 0.03, 1], [0.4, 0.2, 0]
    ];
    spots.forEach(function (sp, i) {
      blossom(sp[0] * S, sp[1] * S, S * (0.035 + rnd(i) * 0.022), sp[2] === 1);
    });
    return c;
  }

  /* ── Khối chữ xếp dọc, hiện lần lượt ──────────────────────────────────────
     parts = [{ layer, gap }] — gap là khoảng cách TỚI phần kế tiếp. */
  function stack(ctx, R, parts, cx, cy, lt, delay, out, step) {
    var total = 0;
    var i;
    for (i = 0; i < parts.length; i++) total += parts[i].layer.height + (parts[i].gap || 0);
    var y = cy - total / 2;
    var st = step == null ? 0.3 : step;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = K.enter(lt, delay + i * st, 1.4);
      K.put(ctx, p.layer, cx, y + p.layer.height / 2, e * out, (1 - e) * R.u * 1.1);
      y += p.layer.height + (p.gap || 0);
    }
    return total;
  }

  function scriptLayer(R, text, size, maxWidth, color) {
    return R.text({ text: text, font: SCRIPT, size: size, color: color || RED, maxWidth: maxWidth });
  }

  function capsLayer(R, text, size, maxWidth, color, weight) {
    return R.text({
      text: text, font: SERIF, size: size, weight: weight || 600, spacing: 0.3,
      upper: true, color: color || INK, maxWidth: maxWidth
    });
  }

  /* ── Ô ảnh: cắt theo hình đã cho, viền đỏ mảnh, không có ảnh thì ô gợi ý ── */
  function photoShape(ctx, R, path, x, y, w, h, slot, lt, dur, alpha, seed) {
    if (alpha <= 0.004) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.save();
    path(ctx, x, y, w, h);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(seed, lt, dur, 0.08));
    else K.drawBlank(ctx, R, x, y, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    path(ctx, x, y, w, h);
    ctx.strokeStyle = red(0.62);
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* O anh bo goc rat nhe - anh mau 3, 4, 5 deu la khung chu nhat vien manh, KHONG cat goc.
     Bat giac de danh rieng cho anh lon o canh mo dau, dung tran lan la roi. */
  function rectShape(ctx, x, y, w, h) {
    K.roundRectPath(ctx, x, y, w, h, Math.min(w, h) * 0.035);
  }

  function octShape(ctx, x, y, w, h) {
    octPath(ctx, x, y, w, h, Math.min(w, h) * 0.16);
  }

  /** Ô chữ viền mảnh, có 囍 gắn ở đỉnh (ảnh mẫu 3) */
  function framedBox(ctx, R, x, y, w, h, alpha, hySize) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    K.roundRectPath(ctx, x, y, w, h, u * 1.1);
    ctx.fillStyle = 'rgba(251, 246, 236, .72)';
    ctx.fill();
    ctx.strokeStyle = red(0.5);
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
    if (hySize) hyGlyph(ctx, x + w / 2, y, hySize, alpha, RED);
  }

  /** Ô ảnh đầu thư viện — cảnh mở đầu mượn tạm vì slide cưới không có "ảnh nhân vật chính" */
  function firstSlot(R) {
    var sc = (R.tl && R.tl.scenes) || [];
    for (var i = 0; i < sc.length; i++) {
      if (sc[i].id === 'segment' && sc[i].slots && sc[i].slots.length) return sc[i].slots[0];
    }
    return { index: 0, label: 'Ảnh cưới', file: '', photo: null };
  }

  K.define('dao-tham', {
    ink: INK,
    inkSoft: INK_SOFT,
    accent: RED,
    accentDeep: RED_DEEP,
    line: RED_RGB,
    /* Tên khách màu ĐỎ SON, chỉ nhấn nhẹ ở giữa cho nét chữ có chiều sâu — nền kem nên các nấc
       phải TỐI, ngược hẳn với mẫu nền thẫm (ở đó nấc nào cũng phải sáng). */
    metal: [[0, '#b01f33'], [0.46, '#8b1322'], [1, '#ad1d31']],
    shine: '162, 24, 44',
    /* Nền SÁNG → nệm sau chữ phải SÁNG. Đặt nệm tối ở đây là ra viền bẩn quanh từng chữ. */
    textHalo: 'rgba(250, 244, 233, .62)',
    paper: CREAM_HI,
    paperStroke: red(0.4),
    printRadius: 2,
    blank: '#e7dcc7',
    blankLine: RED_RGB,
    blankText: '110, 90, 74',
    blankLabel: '122, 100, 82',
    shadow: 'rgba(92, 62, 44, .3)',
    shadowAlpha: 0.34,
    portraitShadowAlpha: 0.3,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '150, 120, 86',
    wash: '242, 234, 217',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT. Hai phông này chỉ renderer dùng
         (không thẻ chữ nào trên trang dùng tới) nên phải TỰ YÊU CẦU TẢI; thiếu đoạn này thì mọi
         tiêu đề rơi về phông dự phòng của hệ máy. Tải xong, photo-player.js bắt `loadingdone` rồi
         gọi renderer.invalidate() nên chữ tự vẽ lại. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('600 64px ' + SERIF, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
      }
    },

    layout: function (R) {
      var u = R.u;
      R.clock = 0;
      R.wavePat = null;                       // pattern dựng lại theo ctx ở background()
      R.waveTile = waveTile(Math.round(u * 2.1));
      R.mountain = mountainSprite(Math.round(R.W), Math.round(R.H * (R.portrait ? 0.15 : 0.19)));
      R.branchA = branchSprite(Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.56 : 0.42)), 2.1);
      R.branchB = branchSprite(Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.46 : 0.34)), 7.4);

      // cánh hoa rơi rất thưa — chỉ đủ để nền kem không phẳng lì
      var n = R.count(R.portrait ? 9 : 14);
      var pt = [];
      for (var i = 0; i < n; i++) {
        pt.push({
          x: K.hash(i * 3.1),
          y: K.hash(i * 6.7),
          sp: 0.012 + K.hash(i * 4.9) * 0.022,
          r: u * (0.28 + K.hash(i * 8.3) * 0.34),
          sway: 0.5 + K.hash(i * 10.9) * 1.3,
          ph: K.hash(i * 12.7) * TAU,
          spin: (K.hash(i * 14.3) - 0.5) * 1.6
        });
      }
      R.petals = pt;
    },

    /* Nền: kem ngà + vảy sóng in chìm, núi mực chân trang, hai cành đào ở mép trên, cánh hoa rơi.
       `wall` chuyển sang R.clock để cánh hoa trôi liên tục, không giật về 0 ở mỗi lần chuyển cảnh. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      var W = R.W;
      var H = R.H;
      var u = R.u;

      ctx.fillStyle = CREAM;
      ctx.fillRect(0, 0, W, H);

      // quầng sáng rất nhẹ ở giữa cho nền kem có chiều sâu
      if (!R.glow) {
        R.glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.7);
        R.glow.addColorStop(0, 'rgba(255, 252, 245, .85)');
        R.glow.addColorStop(1, 'rgba(255, 252, 245, 0)');
      }
      ctx.fillStyle = R.glow;
      ctx.fillRect(0, 0, W, H);

      if (!R.wavePat && R.waveTile) R.wavePat = ctx.createPattern(R.waveTile, 'repeat');
      if (R.wavePat) {
        ctx.save();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = R.wavePat;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      if (R.mountain) ctx.drawImage(R.mountain, 0, H - R.mountain.height, W, R.mountain.height);

      // cành đào: một cành rủ từ góc phải trên, một cành nhỏ hơn ở góc trái
      if (R.branchA) {
        ctx.save();
        ctx.translate(W, -R.branchA.height * 0.08);
        ctx.scale(-1, 1);
        ctx.drawImage(R.branchA, 0, 0);
        ctx.restore();
      }
      if (R.branchB) ctx.drawImage(R.branchB, -R.branchB.width * 0.16, -R.branchB.height * 0.1);

      var cl = R.clock;
      ctx.save();
      ctx.fillStyle = 'rgba(199, 42, 58, .34)';
      for (var i = 0; i < R.petals.length; i++) {
        var p = R.petals[i];
        var y = wrap(p.y + cl * p.sp, 1.18) * H - H * 0.09;
        var x = (p.x + Math.sin(cl * p.sway + p.ph) * 0.03) * W;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(cl * p.spin + p.ph);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      void u;
    },

    scenes: {
      /* ══ Cảnh MỞ ĐẦU — ảnh mẫu 1 ════════════════════════════════════════════
         Ngang : mảng đỏ bên trái ôm ảnh bát giác, bên phải là ô 囍 và khối tên.
         Dọc   : mảng đỏ nằm TRÊN, khối tên nằm dưới — hai dải tách hẳn nhau, không chồng lên nhau. */
      opening: function (ctx, R, s, lt, dur) {
        var T = R.T;
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];

        /* ── mảng đỏ + ảnh bát giác ── */
        var panel = P
          ? { x: 0, y: 0, w: W, h: H * 0.44 }
          : { x: 0, y: 0, w: W * 0.46, h: H };
        var ep = K.enter(lt, 0, 1.2);
        ctx.save();
        ctx.globalAlpha = K.clamp01(ep * out);
        ctx.fillStyle = RED;
        ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
        ctx.restore();
        ctx.globalAlpha = 1;

        var fr = Math.min(panel.w, panel.h) * 0.17;
        var fa = K.enter(lt, 0.2, 1.3) * out * 0.75;
        var pad = Math.min(panel.w, panel.h) * 0.06;
        fretCorner(ctx, R, panel.x + pad, panel.y + pad, fr, 1, 1, fa, 'rgba(246, 226, 200, .5)');
        fretCorner(ctx, R, panel.x + panel.w - pad, panel.y + pad, fr, -1, 1, fa, 'rgba(246, 226, 200, .5)');
        fretCorner(ctx, R, panel.x + pad, panel.y + panel.h - pad, fr, 1, -1, fa, 'rgba(246, 226, 200, .5)');
        fretCorner(ctx, R, panel.x + panel.w - pad, panel.y + panel.h - pad, fr, -1, -1, fa, 'rgba(246, 226, 200, .5)');

        var slot = firstSlot(R);
        var pw = P ? Math.min(panel.w * 0.52, panel.h * 0.78) : panel.w * 0.72;
        var pxh = P ? panel.h * 0.74 : Math.min(panel.h * 0.62, pw * 1.02);
        var px = panel.x + (panel.w - pw) / 2;
        var py = panel.y + (panel.h - pxh) / 2;
        var ei = K.enter(lt, 0.35, 1.4);
        // viền kem bao ngoài ảnh (ảnh mẫu 1 có một đường kem dày quanh khung bát giác)
        if (ei * out > 0.01) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(ei * out);
          octPath(ctx, px - u * 0.7, py - u * 0.7, pw + u * 1.4, pxh + u * 1.4, Math.min(pw, pxh) * 0.17);
          ctx.strokeStyle = 'rgba(250, 244, 233, .92)';
          ctx.lineWidth = Math.max(1.5, u * 0.42);
          ctx.stroke();
          ctx.restore();
          ctx.globalAlpha = 1;
        }
        photoShape(ctx, R, octShape, px, py, pw, pxh, slot, lt, dur, ei * out, (slot.index || 0) * 5 + 3);

        /* ── bên kia: ô 囍 + khối tên ── */
        var zone = P
          ? { cx: W / 2, cy: panel.h + (H - panel.h) / 2, w: W * 0.78 }
          : { cx: W * 0.46 + (W - W * 0.46) * 0.56, cy: H * 0.5, w: (W - W * 0.46) * 0.72 };

        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 5 : d.mono === 'dt' ? 4.2 : 5.4));
        var parts = [];
        if (d.title) {
          parts.push({ layer: capsLayer(R, d.title, u * (P ? 2.1 : 2.4), zone.w), gap: u * (P ? 1.2 : 1.6) });
        }
        var nameSize = u * (P ? 6.6 : 6.2);
        /* ⚠️ Chữ viết tay có nét hất rất dài nên ô chữ ĐO ĐƯỢC cao hơn phần mực thật nhiều:
           để khe hở nhỏ là dấu & dính luôn vào chân tên trên và đầu tên dưới. */
        parts.push({
          layer: R.text({ text: d[keys[0]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: zone.w }),
          gap: u * 0.9, dim: ph[keys[0]] ? 0.45 : 1
        });
        parts.push({ layer: R.text({ text: '&', font: SERIF, size: u * 2.4, weight: 500, color: red(0.72) }), gap: u * 0.9, amp: true });
        parts.push({
          layer: R.text({ text: d[keys[1]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: zone.w }),
          gap: 0, dim: ph[keys[1]] ? 0.45 : 1
        });

        /* Logo lồng chữ cái thay dấu & — phải đo TRƯỚC khi xếp chỗ, bề ngang/chiều cao của nó
           ăn vào phép chia chỗ của cả khối. Ba vị trí tt/amp/dt đều nằm trong cảnh này, mẫu nào
           đè cảnh mở đầu mà không tự vẽ là khách bật logo xong chẳng thấy gì. */
        var monoAmp = mono && d.mono === 'amp' ? K.fitMono(mono, u * 5.4) : null;
        if (monoAmp) {
          parts[parts.length - 2] = { layer: { width: 0, height: monoAmp.px * K.MONO_H, cx: 0, cy: 0 }, gap: u * 0.3, mono: monoAmp };
        }

        var total = 0;
        var i;
        for (i = 0; i < parts.length; i++) total += parts[i].layer.height + (parts[i].gap || 0);
        var y = zone.cy - total / 2;
        for (i = 0; i < parts.length; i++) {
          var p = parts[i];
          var e = K.enter(lt, 0.5 + i * 0.26, 1.4);
          var a = e * out * (p.dim || 1);
          var yc = y + p.layer.height / 2;
          if (p.mono && root.SlideMonogram) {
            root.SlideMonogram.draw(ctx, zone.cx, yc + (1 - e) * u * 1.1, Object.assign({}, p.mono, { alpha: K.clamp01(a) }));
          } else if (!p.amp || !monoAmp) {
            K.put(ctx, p.layer, zone.cx, yc, a, (1 - e) * u * 1.1);
          }
          y += p.layer.height + (p.gap || 0);
        }

        var topEnd = zone.cy - total / 2;
        if (mono && d.mono === 'tt' && root.SlideMonogram) {
          var em = K.enter(lt, 0.3, 1.3);
          var mtt = K.fitMono(mono, Math.max(u * 2, topEnd - (P ? panel.h : 0) - u * 2.4));
          root.SlideMonogram.draw(ctx, zone.cx, topEnd - mtt.px * K.MONO_H * 0.6 - u * 0.8 + (1 - em) * u * 1.4,
            Object.assign({}, mtt, { alpha: K.clamp01(em * out) }));
        }

        var botStart = zone.cy + total / 2;
        if (mono && d.mono === 'dt' && root.SlideMonogram) {
          var ed = K.enter(lt, 1.5, 1.3);
          var mdt = K.fitMono(mono, Math.max(u * 2, H - botStart - u * 3));
          root.SlideMonogram.draw(ctx, zone.cx, botStart + mdt.px * K.MONO_H * 0.6 + u * 1 + (1 - ed) * u * 1.4,
            Object.assign({}, mdt, { alpha: K.clamp01(ed * out) }));
        }

        // ô 囍: khổ ngang đặt bên trái khối tên, khổ dọc đặt ngay trên khối tên
        var tile = u * (P ? 5.4 : 7);
        var eh = K.enter(lt, 0.42, 1.4);
        if (P) hyTile(ctx, R, zone.cx, panel.h + u * 3.4, tile, eh * out);
        else hyTile(ctx, R, W * 0.46 + (W - W * 0.46) * 0.17, zone.cy, tile, eh * out);
        void T;
      },

      /* ══ Cảnh GIỚI THIỆU CÔ DÂU CHÚ RỂ — ảnh mẫu 2 ══════════════════════════
         Hai khung HOA BỐN CÁNH kề nhau, dưới mỗi khung là vai và tên viết tay. */
      couple: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var people = [
          { key: 'groom', role: 'Chú rể', name: d.groom, file: K.slotSrc(d, 'groomPhoto', d.groomPhoto), label: 'Ảnh chú rể' },
          { key: 'bride', role: 'Cô dâu', name: d.bride, file: K.slotSrc(d, 'bridePhoto', d.bridePhoto), label: 'Ảnh cô dâu' }
        ];
        if (d.brideFirst) people.reverse();

        var fw = P ? W * 0.62 : W * 0.33;
        var fh = P ? H * 0.26 : H * 0.5;
        var top = P ? H * 0.23 : H * 0.4;
        var buoc = fh + u * 10.5;   // kho doc: khoang cach giua hai cum (khung + dong ten)
        for (var i = 0; i < 2; i++) {
          var pr = people[i];
          var cx = P ? W / 2 : W * (i === 0 ? 0.29 : 0.71);
          var cy = P ? top + i * buoc : top;
          var e = K.enter(lt, 0.15 + i * 0.3, 1.4);
          var a = K.clamp01(e * out) * (ph[pr.key] ? 0.5 : 1);
          if (a > 0.004) {
            ctx.save();
            ctx.globalAlpha = a;
            ctx.save();
            cloudPath(ctx, cx, cy, fw, fh);
            ctx.clip();
            var img = R.image(pr.file);
            if (img) K.drawCover(ctx, img, cx - fw / 2, cy - fh / 2, fw, fh, K.kenBurns(i * 11 + 2, lt, dur, 0.07));
            else K.drawBlank(ctx, R, cx - fw / 2, cy - fh / 2, fw, fh, { index: -1, label: pr.label, file: pr.file });
            ctx.restore();
            cloudPath(ctx, cx, cy, fw, fh);
            ctx.strokeStyle = red(0.72);
            ctx.lineWidth = Math.max(1.4, u * 0.17);
            ctx.stroke();
            ctx.restore();
            ctx.globalAlpha = 1;
          }

          var ey = K.enter(lt, 0.5 + i * 0.3, 1.4);
          var ly = cy + fh / 2 + u * (P ? 2.2 : 2.8);
          var role = R.text({ text: pr.role, font: R.fonts.body, size: u * 1.6, weight: 500, color: INK_SOFT, maxWidth: fw });
          var nm = scriptLayer(R, pr.name, u * (P ? 4.6 : 4.4), fw * 1.1);
          var gap = u * 0.9;
          var tw = role.width + gap + nm.width;
          K.put(ctx, role, cx - tw / 2 + role.width / 2, ly + nm.height * 0.5, ey * out * (ph[pr.key] ? 0.5 : 1), (1 - ey) * u);
          K.put(ctx, nm, cx - tw / 2 + role.width + gap + nm.width / 2, ly + nm.height * 0.5, ey * out * (ph[pr.key] ? 0.5 : 1), (1 - ey) * u);
        }

        /* 囍 nhỏ CHỈ Ở KHỔ NGANG, đặt vào khoảng hở giữa hai khung.
           ⚠️ Khổ DỌC thì KHÔNG VẼ. Hai khung xếp chồng nên mọi khoảng hở đều đã có dòng tên hoặc
           dải núi mực chiếm chỗ: thử đặt giữa hai khung thì 囍 đè thẳng lên tên chú rể, hạ xuống
           đáy thì dính chân tên cô dâu. Khổ dọc đã có cành đào và núi mực mang dấu nhận dạng rồi,
           nhồi thêm là hỏng. */
        if (!P) hyGlyph(ctx, W / 2, top, u * 2.3, K.enter(lt, 0.9, 1.4) * out * 0.9, red(0.8));
      },

      /* ══ Tiêu đề phần CÂU CHUYỆN — ô viền có 囍 ở đỉnh (ảnh mẫu 3) ══════════ */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        /* Tên phần theo HẠNG MỤC: slide sinh nhật mà đề "Câu chuyện tình yêu" là sai hẳn. */
        var title = d.kind === 'birthday' ? 'Những khoảnh khắc'
          : d.kind === 'company' ? 'Chặng đường' : 'Chuyện đôi ta';
        var bw = W * (P ? 0.76 : 0.46);
        var bh = H * (P ? 0.24 : 0.3);
        var bx = (W - bw) / 2;
        var by = (H - bh) / 2;
        var e = K.enter(lt, 0.15, 1.4);
        framedBox(ctx, R, bx, by, bw, bh, e * out, u * 2.6);
        var parts = [{ layer: scriptLayer(R, title, u * (P ? 5.4 : 6), bw * 0.84), gap: u * 1 }];
        if (d.title) parts.push({ layer: capsLayer(R, d.title, u * 1.5, bw * 0.8, INK_SOFT, 500), gap: 0 });
        stack(ctx, R, parts, W / 2, by + bh * 0.56, lt, 0.5, out);
      },

      /* ══ Một mốc CÂU CHUYỆN — ô chữ một bên, ảnh bên kia (ảnh mẫu 3) ════════ */
      story: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1);
        var flip = s.index % 2 === 1;      // so le hai bên cho đỡ đều đều

        var hasPhoto = !!item.photo;
        /* KHONG CO ANH thi o chu phai nam GIUA khung, khong thi no van nep mot ben va chua nguyen
           nua man trong tron (vap dung the o luot dung dau). Va o phai THAP xuong cho vua chu - de
           cao bang ca co anh thi chu lot thom giua mot khung rong. */
        var boxW = P ? W * 0.82 : (hasPhoto ? W * 0.38 : W * 0.56);
        var boxH = P ? H * 0.3 : H * (hasPhoto ? 0.52 : 0.34);
        var boxX = P ? (W - boxW) / 2 : (hasPhoto ? (flip ? W * 0.56 : W * 0.06) : (W - boxW) / 2);
        var boxY = P ? (hasPhoto ? H * 0.58 : (H - boxH) / 2) : (H - boxH) / 2;

        if (hasPhoto) {
          var pw = P ? W * 0.72 : W * 0.36;
          var phh = P ? H * 0.4 : H * 0.62;
          var pxx = P ? (W - pw) / 2 : (flip ? W * 0.08 : W * 0.56);
          var pyy = P ? H * 0.11 : (H - phh) / 2;
          var ei = K.enter(lt, 0.1, 1.4);
          photoShape(ctx, R, rectShape, pxx, pyy, pw, phh,
            { index: s.index, label: 'Ảnh câu chuyện', file: K.slotSrc(R.data, 'story:' + s.index, item.photo) },
            lt, dur, ei * out, s.index * 9 + 1);
        }

        var eb = K.enter(lt, 0.25, 1.4);
        framedBox(ctx, R, boxX, boxY, boxW, boxH, eb * out, u * 2.2);
        var parts = [];
        if (item.title) parts.push({ layer: scriptLayer(R, item.title, u * (P ? 4.2 : 4.4), boxW * 0.84), gap: u * 1 });
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: R.fonts.body, size: u * (P ? 1.75 : 1.7), weight: 400,
              color: INK_SOFT, maxWidth: boxW * 0.82, lineHeight: 1.75, maxLines: 6
            }), gap: 0
          });
        }
        if (parts.length) stack(ctx, R, parts, boxX + boxW / 2, boxY + boxH / 2, lt, 0.55, out);
      },

      /* ══ Cảnh NGÀY CƯỚI — thẻ đỏ son (ảnh mẫu 4) ════════════════════════════ */
      date: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        if (!info) return;
        var dim = (d.placeholder || {}).date ? 0.45 : 1;
        var out = K.leave(lt, dur, 1);

        /* Chu tren nen DO phai TU KHAI nem toi: nem mac dinh cua mau la nem KEM (dung cho nen
           kem), ma R.text / R.paragraph tu quang nem ay vao moi chu dung phong noi dung - de mac
           la ra vien trang nhoe quanh chu ngay giua the do. */
        var haloRed = 'rgba(96, 10, 24, .45)';
        var cw = W * (P ? 0.78 : 0.42);
        var ch = H * (P ? 0.4 : 0.5);
        var cx = W / 2;
        var cy = H * 0.5;
        var e = K.enter(lt, 0.1, 1.3);
        if (e * out > 0.01) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(e * out);
          ctx.fillStyle = RED;
          ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
          ctx.strokeStyle = 'rgba(246, 226, 200, .5)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          var ins = u * 1.1;
          ctx.strokeRect(cx - cw / 2 + ins, cy - ch / 2 + ins, cw - ins * 2, ch - ins * 2);
          ctx.restore();
          ctx.globalAlpha = 1;
        }
        hyGlyph(ctx, cx, cy - ch / 2 + u * 3.2, u * 2.6, K.enter(lt, 0.4, 1.4) * out, CREAM_HI);

        var parts = [];
        /* Slide CUOI KHONG co gio va noi to chuc - hai truong ay chi co o hang muc sinh nhat va
           cong ty (xem album-data.js::normalize, chung nam trong nhanh bd / company). Ve chung o
           day la viet mot nhanh KHONG BAO GIO CHAY, lai lam nguoi doc sau tuong mau co hien. */
        parts.push({ layer: capsLayer(R, info.weekday, u * 1.7, cw * 0.8, 'rgba(250, 240, 226, .82)', 500), gap: u * 0.6 });
        parts.push({
          layer: R.text({
            text: info.day, font: SERIF, size: u * (P ? 10 : 11), weight: 600,
            color: CREAM_HI, maxWidth: cw * 0.7
          }), gap: u * 0.4
        });
        parts.push({ layer: capsLayer(R, info.monthLabel + ' · ' + info.year, u * 1.8, cw * 0.84, 'rgba(250, 240, 226, .9)', 500), gap: u * 1 });
        if (info.lunar) {
          parts.push({
            layer: R.text({
              text: info.lunar, font: R.fonts.body, size: u * 1.35, weight: 400,
              color: 'rgba(250, 240, 226, .7)', maxWidth: cw * 0.86, halo: haloRed
            }), gap: 0
          });
        }
        stack(ctx, R, parts, cx, cy + u * 2.4, lt, 0.55, out * dim, 0.22);
      },

      /* ══ Cảnh GIA ĐÌNH — hai cột, 囍 ngăn ở giữa ════════════════════════════ */
      family: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var sides = [
          { title: 'Nhà trai', father: d.groomFather, mother: d.groomMother },
          { title: 'Nhà gái', father: d.brideFather, mother: d.brideMother }
        ];
        if (d.brideFirst) sides.reverse();

        for (var i = 0; i < 2; i++) {
          var sd = sides[i];
          var cx = P ? W / 2 : W * (i === 0 ? 0.28 : 0.72);
          var cy = P ? H * (i === 0 ? 0.32 : 0.68) : H * 0.5;
          var cw = P ? W * 0.8 : W * 0.36;
          var parts = [];
          parts.push({ layer: capsLayer(R, sd.title, u * (P ? 1.9 : 2), cw * 0.9, RED_DEEP), gap: u * 1.3 });
          if (sd.father) parts.push({ layer: R.text({ text: sd.father, font: R.fonts.body, size: u * (P ? 2 : 2.1), weight: 500, color: INK, maxWidth: cw * 0.92 }), gap: u * 0.7 });
          if (sd.mother) parts.push({ layer: R.text({ text: sd.mother, font: R.fonts.body, size: u * (P ? 2 : 2.1), weight: 500, color: INK, maxWidth: cw * 0.92 }), gap: 0 });
          stack(ctx, R, parts, cx, cy, lt, 0.2 + i * 0.3, out);
        }
        var eh = K.enter(lt, 0.8, 1.4);
        hyGlyph(ctx, W / 2, H / 2, u * (P ? 2.4 : 3), eh * out * 0.85, red(0.75));
      },

      /* ══ Cảnh CẢM ƠN — ảnh mẫu 5 ════════════════════════════════════════════ */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var title = d.thanksTitle || 'Cảm ơn';
        var parts = [];
        parts.push({ layer: scriptLayer(R, title, u * (P ? 6.4 : 7), W * (P ? 0.84 : 0.6)), gap: u * 2.2 });
        if (d.thanksText) {
          parts.push({
            layer: R.paragraph({
              text: d.thanksText, font: R.fonts.body, size: u * (P ? 1.85 : 1.75), weight: 400,
              color: INK_SOFT, maxWidth: Math.min(W * 0.74, u * 46), lineHeight: 1.8, maxLines: 4
            }), gap: u * 1.6
          });
        }
        var names = K.coupleNames(d);
        if (names) parts.push({ layer: capsLayer(R, names, u * (P ? 1.9 : 2), W * (P ? 0.84 : 0.64), RED_DEEP), gap: 0 });

        hyGlyph(ctx, W / 2, H * (P ? 0.24 : 0.22), u * (P ? 3.4 : 3.8), K.enter(lt, 0.1, 1.4) * out, red(0.85));
        stack(ctx, R, parts, W / 2, H * 0.54, lt, 0.4, out);
      }
    },

    /* ══ Bố cục phần ẢNH — ảnh mẫu 3 · 4 · 5 ═════════════════════════════════
       Ô ảnh viền đỏ mảnh trên nền kem, ô ĐẦU TIÊN của mỗi bố cục cắt góc bát giác cho khác nhịp.
       Phần ảnh ĐẦU của cả slide thì chừa một ô chữ "Chuyện đôi ta" — slide có thể có cả chục phần
       ảnh, lặp tiêu đề ở từng phần vừa nhàm vừa ăn mất một phần ba khung. */
    layouts: (function () {
      function grid(ctx, R, s, lt, dur, out, box, cells) {
        var u = R.u;
        var ins = u * (R.portrait ? 0.9 : 1.2);
        for (var i = 0; i < cells.length && i < s.slots.length; i++) {
          var c = cells[i];
          var x = box.x + c[0] * box.w + ins;
          var y = box.y + c[1] * box.h + ins;
          var w = c[2] * box.w - ins * 2;
          var h = c[3] * box.h - ins * 2;
          if (w <= 1 || h <= 1) continue;
          var e = K.enter(lt, 0.1 + i * 0.13, 1.4);
          var slot = s.slots[i];
          /* ⚠️ Hạt giống lấy từ `slot.index` — cảnh phần ảnh KHÔNG có `s.index`, lấy nhầm là ra
             NaN, kenBurns trả toạ độ NaN rồi drawImage im lặng không vẽ gì. */
          photoShape(ctx, R, rectShape, x, y, w, h, slot, lt, dur,
            K.clamp01(e * out), (slot.index || 0) * 7 + i);
        }
      }

      function titleBox(ctx, R, zone, lt, out) {
        var u = R.u;
        var P = R.portrait;
        var e = K.enter(lt, 0.3, 1.4);
        if (e * out <= 0.01) return;
        framedBox(ctx, R, zone.x, zone.y, zone.w, zone.h, e * out, u * 2.2);
        stack(ctx, R, [{ layer: scriptLayer(R, 'Chuyện đôi ta', u * (P ? 4 : 4.6), zone.w * 0.84), gap: 0 }],
          zone.x + zone.w / 2, zone.y + zone.h / 2, lt, 0.5, out);
      }

      function make(cells) {
        return function (ctx, R, s, lt, dur) {
          var u = R.u;
          var P = R.portrait;
          var W = R.W;
          var H = R.H;
          var out = K.leave(lt, dur, 0.9);
          // Phần ảnh ĐẦU nhận ra bằng ô ảnh số 0 — cảnh phần ảnh không có trường `index`
          var dau = !!(s.slots && s.slots[0] && s.slots[0].index === 0);
          /* CHUA LE quanh ca luoi anh. Khong chua thi o anh dinh sat bon mep, nuot mat canh dao
             va nui muc - ma chinh hai thu ay moi la net nhan dang cua mau. */
          var m = u * (P ? 2.4 : 3);
          if (!dau) {
            grid(ctx, R, s, lt, dur, out, { x: m, y: m, w: W - m * 2, h: H - m * 2 }, cells);
            return;
          }
          var pad = u * (P ? 2 : 2.8);
          if (P) {
            var bh = H * 0.2;
            grid(ctx, R, s, lt, dur, out, { x: m, y: m, w: W - m * 2, h: H - bh - pad - m }, cells);
            titleBox(ctx, R, { x: pad * 1.6, y: H - bh, w: W - pad * 3.2, h: bh - pad }, lt, out);
            return;
          }
          var bw = W * 0.3;
          grid(ctx, R, s, lt, dur, out, { x: bw, y: m, w: W - bw - m, h: H - m * 2 }, cells);
          titleBox(ctx, R, { x: pad * 1.3, y: H * 0.33, w: bw - pad * 2.6, h: H * 0.34 }, lt, out);
        };
      }

      return {
        // [x, y, w, h] theo tỉ lệ của vùng ảnh
        single: make([[0, 0, 1, 1]]),
        full: make([[0, 0, 1, 1]]),
        pair: make([[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]),
        trio: make([[0, 0, 0.54, 1], [0.54, 0, 0.46, 0.52], [0.54, 0.52, 0.46, 0.48]]),
        collage4: make([[0, 0, 0.52, 0.54], [0.52, 0, 0.48, 0.44], [0, 0.54, 0.52, 0.46], [0.52, 0.44, 0.48, 0.56]]),
        collage5: make([[0, 0, 0.5, 0.48], [0.5, 0, 0.5, 0.3], [0, 0.48, 0.5, 0.28], [0.5, 0.3, 0.5, 0.44],
          [0, 0.76, 1, 0.24]]),
        film: make([[0, 0, 0.5, 0.42], [0.5, 0, 0.5, 0.3], [0, 0.42, 0.5, 0.34], [0.5, 0.3, 0.5, 0.42],
          [0, 0.76, 0.5, 0.24], [0.5, 0.72, 0.5, 0.28]])
      };
    })()
  });
})(window);
