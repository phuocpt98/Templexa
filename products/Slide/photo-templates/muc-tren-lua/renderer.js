/*
 * Mẫu slide ảnh cưới "Mực trên lụa" (muc-tren-lua) — dựng theo bộ 7 ảnh mẫu user gửi 2026-10-05.
 *
 * Ngôn ngữ thiết kế của bộ ảnh ấy, giữ nguyên ở mọi cảnh:
 *   - nền LỤA TRẮNG có NẾP VẢI mềm, một vệt sáng satin trôi rất chậm ngang mặt vải;
 *   - HOÀN TOÀN ĐEN TRẮNG — không một mảng màu nào, chỉ mực đen trên lụa;
 *   - ảnh hoặc là THẺ BO GÓC có bóng mềm, hoặc TRÀN HẲN nửa khung (chạm ba mép);
 *   - chữ đi theo cặp: tên viết tay nét thanh đậm (Pinyon Script) và CHỮ HOA SERIF RẤT ĐẬM
 *     (Playfair Display 900) — hai đầu tương phản, không có gì ở giữa;
 *   - NÉT VẼ TAY một nét: tim có đường lượn, đôi tim, vân tay hình tim, đôi nhẫn cưới;
 *   - SỐ NGÀY CƯỚI KHỔ KHỔNG LỒ màu trắng đè lên ảnh — dấu nhận dạng mạnh nhất của mẫu.
 *
 * ⚠️ KHÁC HẲN hai mẫu nền sáng đã có: `trang-tinh-khoi` là phòng tranh có bóng cửa sổ nghiêng,
 *    `chu-long-anh` là tạp chí cưới chữ serif lồng GIỮA ảnh. Mẫu này là LỤA + mực + nét vẽ tay.
 *    Đừng "sửa cho giống" rồi thành cái thứ ba trùng vai.
 *
 * ⚠️ CHỮ TRONG ẢNH MẪU LÀ CHỮ BỊA ("Welcome to our wedding", "Just YOU & ME", "YOU ARE MY TRESURE",
 *    "ROMANTIC", "LOVE"). User dặn bỏ được thì bỏ — nên KHÔNG chép câu nào vào đây. Chỗ chữ to ấy
 *    nay lấy từ DỮ LIỆU KHÁCH: tên hai người, chữ cái đầu của hai người, và ngày cưới.
 *
 * ⚠️ Nền RẤT SÁNG → `textHalo` phải là nệm TRẮNG. Đặt nệm tối là ra viền bẩn quanh từng chữ.
 * ⚠️ Vệt sáng satin bám ĐỒNG HỒ LIÊN TỤC `R.clock` (background nhận `wall`), không bám `lt` —
 *    `lt` chạy lại từ 0 mỗi cảnh nên vệt sáng sẽ nhảy về chỗ cũ ở mỗi lần chuyển.
 * ⚠️ Cảnh phần ảnh KHÔNG có `s.index`; hạt giống kenBurns phải lấy từ `slot.index`.
 *
 * Bảy cảnh ứng với bộ ảnh mẫu:
 *   opening → nửa lụa đặt tên + nét tim, nửa kia ảnh tràn   ·  couple → hai thẻ ảnh bo góc
 *   storyTitle/story → ảnh tràn một bên, lời kể bên kia     ·  date → BA THẺ ẢNH + số ngày khổng lồ
 *   family → hai cột, đôi nhẫn ở giữa                       ·  thanks → lời cảm ơn, ảnh tràn bên phải
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  /* Mã màu đo thẳng từ ảnh mẫu: lụa không phải trắng tinh mà hơi ngả xám (#f7f7f6), nếp vải sáng
     lên tới trắng và tối xuống #e9e9e7. Mực gần đen nhưng KHÔNG đen tuyệt đối. */
  var SILK = '#f7f7f6';
  var SILK_HI = '#ffffff';
  var SILK_LO = '#e7e7e5';
  var INK = '#141414';
  var INK_SOFT = '#4b4b4b';
  var INK_FAINT = '#9a9a9a';

  /* Hai phông ngoài bộ khung (bộ khung chỉ có hai khe: tên + nội dung).
     ⚠️ Đã kiểm CÓ bộ tiếng Việt bằng curl kèm UA Chrome. ĐỪNG đổi sang Parisienne / Mrs Saint
     Delafield / Tangerine / Bodoni Moda — bốn phông ấy KHÔNG có tiếng Việt, tên khách có dấu là
     rơi hết về phông dự phòng của hệ máy. */
  var SCRIPT = '"Pinyon Script", cursive';
  var HEAVY = '"Playfair Display", serif';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  /* ── Mặt lụa: nếp vải mềm chạy chéo ───────────────────────────────────────
     Dựng sẵn MỘT LẦN ở T.layout. background() chạy mỗi khung hình — dựng gradient ở đó là tự tay
     làm tụt khung hình (bài học của mẫu cặp tỉnh thành). */
  function silkSprite(w, h) {
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = SILK;
    g.fillRect(0, 0, w, h);

    var cheo = Math.max(w, h) * 1.4;
    /* Mỗi nếp là một dải gradient chéo rất nhạt: sáng ở sống nếp, tối dần về hai bên. Vẽ bằng
       phép xoay quanh tâm cho nếp chạy chéo đúng như mặt satin trong ảnh mẫu. */
    var neps = [
      { t: 0.08, w: 0.26, a: 0.5, goc: -0.34 },
      { t: 0.3, w: 0.19, a: 0.38, goc: -0.29 },
      { t: 0.52, w: 0.3, a: 0.44, goc: -0.37 },
      { t: 0.72, w: 0.16, a: 0.3, goc: -0.26 },
      { t: 0.88, w: 0.24, a: 0.4, goc: -0.33 },
      { t: 0.19, w: 0.12, a: 0.26, goc: -0.44 },
      { t: 0.63, w: 0.11, a: 0.24, goc: -0.47 }
    ];
    neps.forEach(function (n) {
      g.save();
      g.translate(w / 2, h / 2);
      g.rotate(n.goc);
      var x = (n.t - 0.5) * cheo;
      var r = n.w * cheo * 0.5;
      var gr = g.createLinearGradient(x - r, 0, x + r, 0);
      /* Hai phia cua song nep phai TOI HAN xuong, khong chi nhat dan ve trong suot — co toi
         moi thanh nep vai. Luot dung dau chi co ve sang nen mat lua phang li nhu to giay. */
      gr.addColorStop(0, 'rgba(206, 206, 201, ' + n.a * 0.5 + ')');
      gr.addColorStop(0.2, 'rgba(226, 226, 222, ' + n.a * 0.2 + ')');
      gr.addColorStop(0.44, 'rgba(255, 255, 255, ' + n.a + ')');
      gr.addColorStop(0.6, 'rgba(255, 255, 255, ' + n.a * 0.8 + ')');
      gr.addColorStop(0.82, 'rgba(222, 222, 218, ' + n.a * 0.26 + ')');
      gr.addColorStop(1, 'rgba(203, 203, 198, ' + n.a * 0.55 + ')');
      g.fillStyle = gr;
      g.fillRect(x - r, -cheo, r * 2, cheo * 2);
      g.restore();
    });

    // bóng chìm ở hai mép cho mặt vải có khối, không phẳng lì
    var vg = g.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, 'rgba(206, 206, 202, .28)');
    vg.addColorStop(0.22, 'rgba(206, 206, 202, 0)');
    vg.addColorStop(0.8, 'rgba(206, 206, 202, 0)');
    vg.addColorStop(1, 'rgba(206, 206, 202, .3)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    return c;
  }

  /** Vệt sáng satin trôi ngang — một dải sáng mềm, dựng sẵn rồi chỉ việc dời chỗ */
  function sheenSprite(w, h) {
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gr.addColorStop(0.5, 'rgba(255, 255, 255, .5)');
    gr.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    return c;
  }

  /* ── Nét vẽ tay (một nét mực, không tô) ──────────────────────────────────── */

  function netBut(ctx, R, alpha, day) {
    ctx.strokeStyle = INK;
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.lineWidth = Math.max(1, R.u * (day || 0.13));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  /** Trái tim nhỏ có đường lượn xuyên qua hai bên (ảnh mẫu 1) */
  function heartLine(ctx, R, cx, cy, w, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    netBut(ctx, R, alpha, 0.12);
    var h = w * 0.26;
    K.heartPath(ctx, cx, cy - h * 0.1, h * 1.05, h);
    ctx.stroke();
    // hai đuôi lượn hai bên, như nét bút kéo dài
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy + h * 0.42);
    ctx.bezierCurveTo(cx - w * 0.26, cy + h * 0.1, cx - w * 0.2, cy + h * 0.72, cx - h * 0.46, cy + h * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w / 2, cy + h * 0.42);
    ctx.bezierCurveTo(cx + w * 0.26, cy + h * 0.1, cx + w * 0.2, cy + h * 0.72, cx + h * 0.46, cy + h * 0.3);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Đôi tim lồng nhau (ảnh mẫu 3) */
  function twoHearts(ctx, R, cx, cy, size, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    netBut(ctx, R, alpha, 0.1);
    K.heartPath(ctx, cx - size * 0.3, cy, size * 0.78, size * 0.72);
    ctx.stroke();
    K.heartPath(ctx, cx + size * 0.3, cy, size * 0.78, size * 0.72);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Đôi nhẫn cưới lồng nhau, một chiếc gắn viên đá (ảnh mẫu 7) */
  function ringsDoodle(ctx, R, cx, cy, size, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    netBut(ctx, R, alpha, 0.11);
    var r = size * 0.34;
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.62, cy + r * 0.12, r, r * 1.04, 0, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.62, cy + r * 0.12, r, r * 1.04, 0, 0, TAU);
    ctx.stroke();
    // viên đá: hình thoi nhỏ trên vành chiếc bên phải
    var dy = cy + r * 0.12 - r * 1.04;
    var d = size * 0.13;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.62, dy - d);
    ctx.lineTo(cx + r * 0.62 + d * 0.72, dy - d * 0.3);
    ctx.lineTo(cx + r * 0.62, dy + d * 0.34);
    ctx.lineTo(cx + r * 0.62 - d * 0.72, dy - d * 0.3);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Trái tim vẽ bằng những vòng VÂN TAY (ảnh mẫu 5) */
  function fingerHeart(ctx, R, cx, cy, size, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.save();
    K.heartPath(ctx, cx, cy, size, size * 0.92);
    ctx.clip();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, R.u * 0.07);
    /* Vân tay: những cung lệch tâm dần, cắt trong hình tim. Bước cung đủ thưa để in ra còn thấy
       từng nét, dày quá là thành mảng đen. */
    for (var i = 1; i <= 13; i++) {
      var rr = size * 0.045 * i;
      ctx.beginPath();
      ctx.ellipse(cx + size * 0.02 * Math.sin(i * 1.3), cy - size * 0.06 + size * 0.012 * i,
        rr, rr * 0.86, 0.18 * Math.sin(i * 0.7), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    K.heartPath(ctx, cx, cy, size, size * 0.92);
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1, R.u * 0.1);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Ảnh ──────────────────────────────────────────────────────────────────
     Hai kiểu duy nhất của bộ ảnh mẫu: THẺ BO GÓC có bóng mềm, và ảnh TRÀN HẲN một nửa khung. */
  function cardPhoto(ctx, R, x, y, w, h, slot, lt, dur, alpha, seed, rad) {
    if (alpha <= 0.004 || w <= 1 || h <= 1) return;
    var u = R.u;
    var r = rad == null ? Math.min(w, h) * 0.055 : rad;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    // bóng mềm dưới thẻ
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha) * 0.5;
    ctx.drawImage(R.shadow, x - w * 0.26, y - h * 0.2 + u * 0.5, w * 1.52, h * 1.5);
    ctx.restore();
    ctx.save();
    K.roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(seed, lt, dur, 0.07));
    else K.drawBlank(ctx, R, x, y, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function bleedPhoto(ctx, R, x, y, w, h, slot, lt, dur, alpha, seed) {
    if (alpha <= 0.004 || w <= 1 || h <= 1) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(seed, lt, dur, 0.06));
    else K.drawBlank(ctx, R, x, y, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Chữ ─────────────────────────────────────────────────────────────────── */

  function scriptLayer(R, text, size, maxWidth, color) {
    return R.text({ text: text, font: SCRIPT, size: size, color: color || INK, maxWidth: maxWidth });
  }

  /** CHỮ HOA SERIF RẤT ĐẬM — "ROMANTIC"/"LOVE" của ảnh mẫu, nay dùng cho tên và chữ cái đầu */
  function heavyLayer(R, text, size, maxWidth, color, spacing) {
    return R.text({
      text: text, font: HEAVY, size: size, weight: 900, spacing: spacing == null ? 0.04 : spacing,
      upper: true, color: color || INK, maxWidth: maxWidth
    });
  }

  /** Chữ hoa nhỏ, giãn chữ — dòng ngày và nhãn vai */
  function capsLayer(R, text, size, maxWidth, color) {
    return R.text({
      text: text, font: R.fonts.body, size: size, weight: 600, spacing: 0.26,
      upper: true, color: color || INK_SOFT, maxWidth: maxWidth
    });
  }

  function stack(ctx, R, parts, cx, cy, lt, delay, out, step) {
    var total = 0;
    var i;
    for (i = 0; i < parts.length; i++) total += parts[i].layer.height + (parts[i].gap || 0);
    var y = cy - total / 2;
    var st = step == null ? 0.28 : step;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = K.enter(lt, delay + i * st, 1.4);
      K.put(ctx, p.layer, cx, y + p.layer.height / 2, e * out * (p.dim || 1), (1 - e) * R.u * 1.1);
      y += p.layer.height + (p.gap || 0);
    }
    return total;
  }

  /**
   * Mượn ô ảnh của thư viện cho những cảnh CHỮ (kit không cấp `slots` cho chúng).
   * Slide cưới KHÔNG có "ảnh nhân vật chính" như slide sinh nhật, nên cảnh mở đầu / ngày cưới
   * phải tự lấy từ các phần ảnh. Thiếu hàm này là mấy cảnh ấy trắng trơn.
   */
  function muonSlots(R, n, bo) {
    var ra = [];
    var sc = (R.tl && R.tl.scenes) || [];
    var bodau = bo || 0;
    for (var i = 0; i < sc.length && ra.length < n + bodau; i++) {
      if (sc[i].id !== 'segment' || !sc[i].slots) continue;
      for (var j = 0; j < sc[i].slots.length && ra.length < n + bodau; j++) ra.push(sc[i].slots[j]);
    }
    ra = ra.slice(bodau, bodau + n);
    while (ra.length < n) ra.push({ index: ra.length, label: 'Ảnh cưới ' + (ra.length + 1), file: '', photo: null });
    return ra;
  }

  K.define('muc-tren-lua', {
    ink: INK,
    inkSoft: INK_SOFT,
    accent: INK,
    accentDeep: '#000000',
    line: '20, 20, 20',
    /* Tên khách bằng MỰC ĐEN, chỉ nhạt đi một nhịp ở giữa cho nét chữ có hơi thở — mẫu này
       không có kim loại, không có màu, đừng đưa ánh vàng vào. */
    metal: [[0, '#1a1a1a'], [0.48, '#3c3c3c'], [1, '#141414']],
    shine: '20, 20, 20',
    /* Nền RẤT SÁNG → nệm sau chữ phải TRẮNG. Nệm tối ở đây là ra viền bẩn quanh từng chữ. */
    textHalo: 'rgba(252, 252, 251, .66)',
    paper: '#fdfdfc',
    paperStroke: 'rgba(20, 20, 20, .18)',
    printRadius: 3,
    blank: '#e4e4e1',
    blankLine: '20, 20, 20',
    blankText: '90, 90, 90',
    blankLabel: '120, 120, 120',
    shadow: 'rgba(28, 28, 26, .3)',
    shadowAlpha: 0.32,
    portraitShadowAlpha: 0.3,
    mark: 'heart',
    portrait: 'rect',
    vignette: '150, 150, 146',
    wash: '247, 247, 246',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT. Hai phông này chỉ renderer dùng
         nên phải TỰ YÊU CẦU TẢI; thiếu đoạn này thì chữ rơi về phông dự phòng của hệ máy. Tải
         xong, photo-player.js bắt `loadingdone` rồi gọi renderer.invalidate() nên chữ tự vẽ lại. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('900 64px ' + HEAVY, 'Aa Ăă Ơơ Ưư Đđ Ỹ Ũ').catch(function () {});
      }
    },

    layout: function (R) {
      R.clock = 0;
      R.silk = silkSprite(Math.round(R.W), Math.round(R.H));
      R.sheen = sheenSprite(Math.round(Math.max(R.W, R.H) * 0.5), Math.round(Math.max(R.W, R.H) * 1.6));
    },

    /* Nền: mặt lụa dựng sẵn + một vệt sáng satin trôi rất chậm. `wall` chuyển sang R.clock để vệt
       sáng đi liên tục, không nhảy về chỗ cũ mỗi lần chuyển cảnh. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      var W = R.W;
      var H = R.H;
      if (R.silk) ctx.drawImage(R.silk, 0, 0, W, H);
      else {
        ctx.fillStyle = SILK;
        ctx.fillRect(0, 0, W, H);
      }
      if (R.sheen) {
        var span = W + R.sheen.width * 2;
        var x = wrap(R.clock * 0.018, 1) * span - R.sheen.width;
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.translate(x, H / 2);
        ctx.rotate(-0.3);
        ctx.drawImage(R.sheen, -R.sheen.width / 2, -R.sheen.height / 2);
        ctx.restore();
      }
    },

    scenes: {
      /* ══ Cảnh MỞ ĐẦU — ảnh mẫu 1 ════════════════════════════════════════════
         Ngang : nửa trái lụa đặt chữ, nửa phải ảnh tràn hẳn.
         Dọc   : ảnh tràn nằm TRÊN, khối chữ nằm dưới — hai dải tách hẳn, không chồng nhau. */
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);

        var anh = P
          ? { x: 0, y: 0, w: W, h: H * 0.42 }
          : { x: W * 0.52, y: 0, w: W * 0.48, h: H };
        bleedPhoto(ctx, R, anh.x, anh.y, anh.w, anh.h, muonSlots(R, 1)[0], lt, dur,
          K.enter(lt, 0.1, 1.3) * out, 3);

        var zone = P
          ? { cx: W / 2, cy: anh.h + (H - anh.h) / 2, w: W * 0.82 }
          : { cx: W * 0.26, cy: H * 0.5, w: W * 0.4 };

        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 4.6 : d.mono === 'dt' ? 4 : 5));
        var parts = [];
        if (info) {
          // dòng ngày nhỏ trên cùng, kiểu "10.10.2029" của ảnh mẫu
          parts.push({
            layer: R.text({
              text: info.day + '.' + info.month + '.' + info.year, font: HEAVY, size: u * 1.75,
              weight: 700, spacing: 0.1, color: INK, maxWidth: zone.w
            }), gap: u * (P ? 2.6 : 3.4), dim: ph.date ? 0.45 : 1
          });
        }
        var nameSize = u * (P ? 6.2 : 6.6);
        parts.push({
          layer: R.text({ text: d[keys[0]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: zone.w }),
          gap: u * 0.9, dim: ph[keys[0]] ? 0.45 : 1
        });
        /* Dau & trong anh mau la mot net SWASH LON mo dau dong duoi, khong phai dau cham cau.
           De nho va sat la no dinh vao chan ten tren — chu viet tay co net hat rat dai. */
        parts.push({ layer: R.text({ text: '&', font: SCRIPT, size: u * 5, color: INK }), gap: u * 0.9, amp: true });
        parts.push({
          layer: R.text({ text: d[keys[1]], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: zone.w }),
          gap: 0, dim: ph[keys[1]] ? 0.45 : 1
        });

        /* Logo lồng chữ cái thay dấu & — đo TRƯỚC khi xếp chỗ, chiều cao của nó ăn vào phép chia
           chỗ của cả khối. Ba vị trí tt/amp/dt đều nằm trong cảnh này; mẫu nào tự vẽ cảnh mở đầu
           mà không vẽ logo là khách bật logo xong chẳng thấy gì. */
        var monoAmp = mono && d.mono === 'amp' ? K.fitMono(mono, u * 5) : null;
        if (monoAmp) {
          parts[parts.length - 2] = { layer: { width: 0, height: monoAmp.px * K.MONO_H, cx: 0, cy: 0 }, gap: u * 0.4, mono: monoAmp };
        }

        var total = 0;
        var i;
        for (i = 0; i < parts.length; i++) total += parts[i].layer.height + (parts[i].gap || 0);
        var y = zone.cy - total / 2 - u * (P ? 1.4 : 2.2);
        for (i = 0; i < parts.length; i++) {
          var p = parts[i];
          var e = K.enter(lt, 0.3 + i * 0.26, 1.4);
          var a = e * out * (p.dim || 1);
          var yc = y + p.layer.height / 2;
          if (p.mono && root.SlideMonogram) {
            root.SlideMonogram.draw(ctx, zone.cx, yc + (1 - e) * u * 1.1, Object.assign({}, p.mono, { alpha: K.clamp01(a) }));
          } else if (!p.amp || !monoAmp) {
            K.put(ctx, p.layer, zone.cx, yc, a, (1 - e) * u * 1.1);
          }
          y += p.layer.height + (p.gap || 0);
        }

        var topEnd = zone.cy - total / 2 - u * (P ? 1.4 : 2.2);
        if (mono && d.mono === 'tt' && root.SlideMonogram) {
          var em = K.enter(lt, 0.2, 1.3);
          var mtt = K.fitMono(mono, Math.max(u * 2, topEnd - (P ? anh.h : 0) - u * 2.2));
          root.SlideMonogram.draw(ctx, zone.cx, topEnd - mtt.px * K.MONO_H * 0.6 - u * 0.8 + (1 - em) * u * 1.4,
            Object.assign({}, mtt, { alpha: K.clamp01(em * out) }));
        }

        // nét vẽ tay + dòng tiêu đề dưới khối tên (ảnh mẫu 1)
        var botStart = y;
        var eh = K.enter(lt, 1.3, 1.4);
        heartLine(ctx, R, zone.cx, botStart + u * 4, zone.w * 0.46, eh * out);
        if (d.title) {
          var kick = capsLayer(R, d.title, u * 1.7, zone.w * 0.9, INK_SOFT);
          // Nét vẽ tay có hai đuôi lượn thò xuống — để gần là chữ chạm vào đuôi nét
          K.put(ctx, kick, zone.cx, botStart + u * 9.6, K.enter(lt, 1.5, 1.4) * out, 0);
        }
        if (mono && d.mono === 'dt' && root.SlideMonogram) {
          var ed = K.enter(lt, 1.7, 1.3);
          var mdt = K.fitMono(mono, u * 4);
          root.SlideMonogram.draw(ctx, zone.cx, botStart + u * (d.title ? 12.8 : 8) + (1 - ed) * u * 1.4,
            Object.assign({}, mdt, { alpha: K.clamp01(ed * out) }));
        }
      },

      /* ══ Cảnh GIỚI THIỆU — hai thẻ ảnh bo góc, đôi tim ở giữa ═══════════════ */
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

        var cw = P ? W * 0.58 : W * 0.3;
        var chh = P ? H * 0.26 : H * 0.54;
        var top = P ? H * 0.22 : H * 0.4;
        var buoc = chh + u * (P ? 10.5 : 0);
        for (var i = 0; i < 2; i++) {
          var pr = people[i];
          var cx = P ? W / 2 : W * (i === 0 ? 0.28 : 0.72);
          var cy = P ? top + i * buoc : top;
          var e = K.enter(lt, 0.15 + i * 0.3, 1.4);
          var a = K.clamp01(e * out) * (ph[pr.key] ? 0.5 : 1);
          cardPhoto(ctx, R, cx - cw / 2, cy - chh / 2, cw, chh,
            { index: -1, label: pr.label, file: pr.file }, lt, dur, a, i * 11 + 2);

          var ey = K.enter(lt, 0.55 + i * 0.3, 1.4);
          var ly = cy + chh / 2 + u * (P ? 2 : 2.6);
          var role = capsLayer(R, pr.role, u * 1.5, cw, INK_FAINT);
          var nm = scriptLayer(R, pr.name, u * (P ? 4.6 : 4.4), cw * 1.12);
          K.put(ctx, role, cx, ly + role.height / 2, ey * out * (ph[pr.key] ? 0.5 : 1), (1 - ey) * u);
          K.put(ctx, nm, cx, ly + role.height + u * 0.5 + nm.height / 2, ey * out * (ph[pr.key] ? 0.5 : 1), (1 - ey) * u);
        }
        /* Đôi tim: khổ NGANG đặt vào khe giữa hai thẻ. Khổ DỌC thì khe ấy đã có dòng tên chiếm
           chỗ nên đưa xuống dải trống dưới cùng. */
        var eh = K.enter(lt, 1, 1.4);
        if (P) twoHearts(ctx, R, W / 2, H * 0.92, u * 2.4, eh * out * 0.9);
        else twoHearts(ctx, R, W / 2, top, u * 2.8, eh * out * 0.9);
      },

      /* ══ Tiêu đề phần CÂU CHUYỆN ════════════════════════════════════════════ */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var title = d.kind === 'birthday' ? 'Những khoảnh khắc'
          : d.kind === 'company' ? 'Chặng đường' : 'Chuyện đôi ta';
        var parts = [{ layer: scriptLayer(R, title, u * (P ? 6.2 : 7), W * (P ? 0.84 : 0.6)), gap: u * 2.4 }];
        if (d.title) parts.push({ layer: capsLayer(R, d.title, u * 1.6, W * (P ? 0.8 : 0.5), INK_FAINT), gap: 0 });
        stack(ctx, R, parts, W / 2, H * 0.5, lt, 0.2, out);
        twoHearts(ctx, R, W / 2, H * (P ? 0.3 : 0.27), u * 2.4, K.enter(lt, 0.1, 1.4) * out * 0.9);
      },

      /* ══ Một mốc CÂU CHUYỆN — ảnh tràn một bên, lời kể bên kia (ảnh mẫu 3) ══ */
      story: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1);
        var flip = s.index % 2 === 1;      // so le hai bên cho đỡ đều đều
        var slot = { index: s.index, label: 'Ảnh câu chuyện', file: K.slotSrc(R.data, 'story:' + s.index, item.photo) };
        var coAnh = !!item.photo;

        var zone;
        if (P) {
          if (coAnh) {
            bleedPhoto(ctx, R, 0, 0, W, H * 0.44, slot, lt, dur, K.enter(lt, 0.1, 1.3) * out, s.index * 9 + 1);
            zone = { cx: W / 2, cy: H * 0.72, w: W * 0.82 };
          } else {
            zone = { cx: W / 2, cy: H * 0.5, w: W * 0.82 };
          }
        } else if (coAnh) {
          var ax = flip ? W * 0.52 : 0;
          bleedPhoto(ctx, R, ax, 0, W * 0.48, H, slot, lt, dur, K.enter(lt, 0.1, 1.3) * out, s.index * 9 + 1);
          zone = { cx: flip ? W * 0.26 : W * 0.74, cy: H * 0.5, w: W * 0.4 };
        } else {
          zone = { cx: W / 2, cy: H * 0.5, w: W * 0.58 };
        }

        var parts = [];
        if (item.title) parts.push({ layer: scriptLayer(R, item.title, u * (P ? 4.6 : 4.8), zone.w), gap: u * 1.6 });
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: R.fonts.body, size: u * (P ? 2 : 1.95), weight: 400,
              color: INK_SOFT, maxWidth: zone.w * 0.94, lineHeight: 1.75, maxLines: 6
            }), gap: 0
          });
        }
        var cao = parts.length ? stack(ctx, R, parts, zone.cx, zone.cy, lt, 0.35, out) : 0;
        twoHearts(ctx, R, zone.cx, zone.cy + cao / 2 + u * 2.6, u * 1.9, K.enter(lt, 0.9, 1.4) * out * 0.85);
      },

      /* ══ Cảnh NGÀY CƯỚI — BA THẺ ẢNH + SỐ KHỔNG LỒ (ảnh mẫu 2) ══════════════
         Đây là dấu nhận dạng mạnh nhất của mẫu: ngày / tháng / hai số cuối của năm, mỗi số một
         thẻ ảnh, chữ trắng đè lên ảnh và thò hẳn xuống dưới mép thẻ. */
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
        var so = [info.day, info.month, info.year.slice(-2)];
        var slots = muonSlots(R, 3, 1);

        /* ⚠️ Khổ DỌC vẫn xếp BA THẺ MỘT HÀNG, chỉ nhỏ lại — xếp chồng dọc là hỏng hẳn: khung
           720×1280 chia ba theo chiều cao thì mỗi thẻ thành một dải NẰM NGANG (ngược hẳn ảnh mẫu),
           và con số khổng lồ thò xuống đè luôn sang thẻ kế dưới. Một hàng ba thẻ hẹp mới ra đúng
           dáng đứng của ảnh mẫu. */
        var cw = P ? W * 0.28 : W * 0.26;
        var chh = P ? H * 0.38 : H * 0.66;
        var gap = u * (P ? 1.4 : 2.6);
        for (var i = 0; i < 3; i++) {
          var cx = W / 2 + (i - 1) * (cw + gap);
          var cy = H * 0.5;
          var e = K.enter(lt, 0.1 + i * 0.22, 1.4);
          var a = K.clamp01(e * out) * dim;
          cardPhoto(ctx, R, cx - cw / 2, cy - chh / 2, cw, chh, slots[i], lt, dur, a, i * 13 + 5);

          /* Số khổng lồ: trắng, đè lên ảnh, chân số thò nhẹ xuống dưới mép thẻ như ảnh mẫu.
             ⚠️ CHỮ TRẮNG TRÊN ẢNH BẤT KỲ. Khách rất hay dùng ảnh áo cưới trắng hoặc nền trời sáng
             — để trắng trơn là số BIẾN MẤT mà không ai biết. Thêm BÓNG mềm phía sau (bóng chứ
             không phải viền: viền làm con số bẩn và cứng — xem ghi chú "Chữ ngày cưới phải đọc
             được"). Và kéo số LÊN cho phần lớn thân số nằm trên ảnh, phần thò ra chỉ là chân. */
          var es = K.enter(lt, 0.45 + i * 0.22, 1.5);
          if (es * out > 0.01) {
            ctx.save();
            ctx.globalAlpha = K.clamp01(es * out) * dim;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.font = '900 ' + Math.round(cw * 0.72) + 'px ' + HEAVY;
            ctx.fillStyle = '#ffffff';
            var yso = cy + chh / 2 + cw * 0.07 + (1 - es) * u * 2;
            /* VẼ HAI LƯỢT, bóng chồng lên nhau: một lượt bóng toả rộng cho con số tách khỏi nền,
               một lượt bóng ôm sát cho mép số sắc lại. ĐO THẬT trên ảnh #f4f4f2 (áo cưới trắng):
               một lượt bóng .34 chỉ được 1,56 — số gần như biến mất. Hai lượt mới đủ.
               Dùng BÓNG chứ không viền: viền làm con số bẩn và cứng (xem "Chữ ngày cưới phải đọc được"). */
            ctx.shadowColor = 'rgba(24, 24, 22, .5)';
            ctx.shadowBlur = u * 3;
            ctx.shadowOffsetY = u * 0.35;
            ctx.fillText(so[i], cx, yso);
            ctx.shadowBlur = u * 1;
            ctx.shadowOffsetY = u * 0.15;
            ctx.fillText(so[i], cx, yso);
            ctx.restore();
            ctx.globalAlpha = 1;
          }
        }

        if (info.lunar) {
          var el = K.enter(lt, 1.2, 1.4);
          var ly = H * 0.5 + chh / 2 + u * (P ? 11 : 9);
          K.put(ctx, R.text({
            text: info.lunar, font: R.fonts.body, size: u * 1.6, weight: 400,
            color: INK_FAINT, maxWidth: W * 0.8
          }), W / 2, ly, el * out * dim, 0);
        }
      },

      /* ══ Cảnh GIA ĐÌNH — hai cột, đôi nhẫn ở giữa ═══════════════════════════ */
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
          var cx = P ? W / 2 : W * (i === 0 ? 0.27 : 0.73);
          var cy = P ? H * (i === 0 ? 0.34 : 0.7) : H * 0.52;
          var cw = P ? W * 0.8 : W * 0.36;
          var parts = [];
          parts.push({ layer: heavyLayer(R, sd.title, u * (P ? 2.2 : 2.4), cw * 0.9, INK, 0.12), gap: u * 1.5 });
          if (sd.father) parts.push({ layer: R.text({ text: sd.father, font: R.fonts.body, size: u * (P ? 2.1 : 2.2), weight: 500, color: INK_SOFT, maxWidth: cw * 0.94 }), gap: u * 0.8 });
          if (sd.mother) parts.push({ layer: R.text({ text: sd.mother, font: R.fonts.body, size: u * (P ? 2.1 : 2.2), weight: 500, color: INK_SOFT, maxWidth: cw * 0.94 }), gap: 0 });
          stack(ctx, R, parts, cx, cy, lt, 0.2 + i * 0.3, out);
        }
        ringsDoodle(ctx, R, W / 2, P ? H * 0.52 : H * 0.52, u * (P ? 4 : 5), K.enter(lt, 0.8, 1.4) * out * 0.9);
      },

      /* ══ Cảnh CẢM ƠN — ảnh mẫu 7 ════════════════════════════════════════════ */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);

        var anh = P
          ? { x: 0, y: 0, w: W, h: H * 0.34 }
          : { x: W * 0.54, y: 0, w: W * 0.46, h: H };
        bleedPhoto(ctx, R, anh.x, anh.y, anh.w, anh.h, muonSlots(R, 1, 4)[0], lt, dur,
          K.enter(lt, 0.1, 1.3) * out, 21);

        var zone = P
          ? { cx: W / 2, cy: anh.h + (H - anh.h) / 2, w: W * 0.84 }
          : { cx: W * 0.27, cy: H * 0.5, w: W * 0.42 };

        ringsDoodle(ctx, R, zone.cx, zone.cy - (P ? H * 0.2 : H * 0.27), u * (P ? 4.4 : 5.4),
          K.enter(lt, 0.2, 1.4) * out * 0.9);

        var parts = [];
        var names = K.coupleNames(d);
        if (names) parts.push({ layer: heavyLayer(R, names, u * (P ? 2.5 : 2.7), zone.w, INK, 0.08), gap: u * 2 });
        if (d.thanksText) {
          parts.push({
            layer: R.paragraph({
              text: d.thanksText, font: R.fonts.body, size: u * (P ? 2 : 1.95), weight: 400,
              color: INK_SOFT, maxWidth: zone.w * 0.94, lineHeight: 1.8, maxLines: 6
            }), gap: u * 2.4
          });
        }
        if (info) {
          parts.push({
            layer: R.text({
              text: info.day + '.' + info.month + '.' + info.year, font: HEAVY, size: u * 1.7,
              weight: 700, spacing: 0.1, color: INK, maxWidth: zone.w
            }), gap: 0
          });
        }
        stack(ctx, R, parts, zone.cx, zone.cy + u * (P ? 1 : 1.6), lt, 0.4, out);
      }
    },

    /* ══ Bố cục phần ẢNH — ảnh mẫu 4 · 5 · 6 ═════════════════════════════════
       Thẻ ảnh bo góc đặt lệch nhau trên mặt lụa. Phần ảnh ĐẦU của cả slide thì thêm chữ cái đầu
       của hai người ở khổ chữ rất lớn (chỗ chữ "LOVE"/"ROMANTIC" của ảnh mẫu) — slide có cả chục
       phần ảnh, lặp ở từng phần vừa nhàm vừa ăn mất một phần ba khung. */
    layouts: (function () {
      function luoi(ctx, R, s, lt, dur, out, box, cells) {
        var u = R.u;
        var ins = u * (R.portrait ? 1 : 1.3);
        for (var i = 0; i < cells.length && i < s.slots.length; i++) {
          var c = cells[i];
          var x = box.x + c[0] * box.w + ins;
          var y = box.y + c[1] * box.h + ins;
          var w = c[2] * box.w - ins * 2;
          var h = c[3] * box.h - ins * 2;
          var e = K.enter(lt, 0.1 + i * 0.13, 1.4);
          var slot = s.slots[i];
          /* ⚠️ Hạt giống lấy từ `slot.index` — cảnh phần ảnh KHÔNG có `s.index`, lấy nhầm là ra
             NaN, kenBurns trả toạ độ NaN rồi drawImage im lặng không vẽ gì. */
          cardPhoto(ctx, R, x, y, w, h, slot, lt, dur, K.clamp01(e * out), (slot.index || 0) * 7 + i);
        }
      }

      /** Chữ cái đầu của hai người, khổ rất lớn — thay cho chữ "LOVE"/"ROMANTIC" bịa trong ảnh mẫu */
      function chuDau(ctx, R, zone, lt, out, doc) {
        var u = R.u;
        var M = root.SlideMonogram;
        var ini = M ? M.initials(R.data) : ['', ''];
        var chu = (ini[0] || '') + (ini[1] ? ' & ' + ini[1] : '');
        if (!chu) return;
        var e = K.enter(lt, 0.35, 1.4);
        if (e * out <= 0.01) return;
        if (doc) {
          // khổ dọc: xếp từng chữ cái thành cột, như chữ "LOVE" dựng đứng của ảnh mẫu
          var ds = chu.replace(/\s/g, '').split('');
          var co = u * 5.2;
          var y0 = zone.cy - (ds.length - 1) * co / 2;
          for (var i = 0; i < ds.length; i++) {
            var ei = K.enter(lt, 0.35 + i * 0.14, 1.4);
            K.put(ctx, heavyLayer(R, ds[i], u * 5.4, zone.w, INK, 0), zone.cx, y0 + i * co, ei * out, (1 - ei) * u);
          }
          return;
        }
        K.put(ctx, heavyLayer(R, chu, u * 5.6, zone.w, INK, 0.06), zone.cx, zone.cy, e * out, (1 - e) * u * 1.2);
      }

      function make(cells) {
        return function (ctx, R, s, lt, dur) {
          var u = R.u;
          var P = R.portrait;
          var W = R.W;
          var H = R.H;
          var out = K.leave(lt, dur, 0.9);
          /* Chừa LỀ quanh cả lưới: thẻ ảnh dính sát mép là mất hẳn mặt lụa, mà chính mặt lụa mới
             là nền nhận dạng của mẫu. */
          var m = u * (P ? 2.4 : 3.2);
          // Phần ảnh ĐẦU nhận ra bằng ô ảnh số 0 — cảnh phần ảnh không có trường index
          var dau = !!(s.slots && s.slots[0] && s.slots[0].index === 0);
          if (!dau) {
            luoi(ctx, R, s, lt, dur, out, { x: m, y: m, w: W - m * 2, h: H - m * 2 }, cells);
            return;
          }
          if (P) {
            var bh = H * 0.13;
            luoi(ctx, R, s, lt, dur, out, { x: m, y: m, w: W - m * 2, h: H - bh - m * 2 }, cells);
            chuDau(ctx, R, { cx: W / 2, cy: H - bh / 2 - m * 0.4, w: W * 0.88 }, lt, out, false);
            return;
          }
          var bw = W * 0.17;
          luoi(ctx, R, s, lt, dur, out, { x: bw, y: m, w: W - bw - m, h: H - m * 2 }, cells);
          chuDau(ctx, R, { cx: bw / 2 + m * 0.4, cy: H * 0.5, w: bw * 0.9 }, lt, out, true);
        };
      }

      return {
        // [x, y, w, h] theo tỉ lệ của vùng ảnh
        single: make([[0, 0, 1, 1]]),
        full: make([[0, 0, 1, 1]]),
        pair: make([[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]),
        trio: make([[0, 0, 0.34, 0.86], [0.34, 0.08, 0.32, 0.92], [0.66, 0, 0.34, 0.8]]),
        collage4: make([[0, 0.04, 0.46, 0.5], [0.46, 0, 0.54, 0.46], [0, 0.54, 0.46, 0.46], [0.46, 0.46, 0.54, 0.54]]),
        collage5: make([[0, 0, 0.42, 0.52], [0.42, 0.06, 0.3, 0.46], [0.72, 0, 0.28, 0.44],
          [0, 0.52, 0.5, 0.48], [0.5, 0.52, 0.5, 0.48]]),
        film: make([[0, 0, 0.36, 0.48], [0.36, 0.04, 0.3, 0.44], [0.66, 0, 0.34, 0.5],
          [0, 0.48, 0.3, 0.52], [0.3, 0.52, 0.36, 0.48], [0.66, 0.5, 0.34, 0.5]])
      };
    })()
  });
})(window);
