/*
 * Mẫu slide ảnh cưới "Tem son" (tem-son) — dựng theo bộ 6 ảnh mẫu user gửi 2026-10-05.
 *
 * Ngôn ngữ thiết kế của bộ ảnh ấy, giữ nguyên ở mọi cảnh:
 *   - nền ĐỎ MẬN đậm, in chìm vài nét cong rất lớn (như vân giấy bồi);
 *   - mọi mảng kem đều là một con TEM THƯ: bốn mép khoét RĂNG CƯA nửa tròn;
 *   - ảnh đóng khung POLAROID trắng (lề dưới dày hơn) hơi nghiêng, có bóng đổ;
 *   - DẤU SI niêm phong đỏ nổi hoa văn, đặt ở mép như vừa gắn xong;
 *   - mẩu THƯ VIẾT TAY rách mép ló ra ở góc;
 *   - tiêu đề bằng chữ viết tay nghiêng (Great Vibes), tên và nhãn bằng sans chữ hoa
 *     giãn chữ (Be Vietnam Pro) — đúng cách bộ ảnh phân cấp chữ.
 *
 * ⚠️ KHÁC HẲN bốn mẫu đã có dễ lẫn:
 *      Cửa Hỷ · Cổ điển đỏ · Lụa đỏ  — cùng nền đỏ nhưng là cửa chữ Hỷ / đèn lồng hoa văn /
 *                                       nhung có nếp; mẫu này KHÔNG có chữ Hỷ, KHÔNG đèn lồng.
 *      Thư tay ngày cưới              — cũng có tem và dấu si nhưng nền GIẤY SÁNG và tem chỉ
 *                                       bé bằng góc trang; ở đây CẢ KHUNG là con tem.
 *    Đừng "sửa cho giống" mấy mẫu kia mà thành cái thứ năm trùng vai.
 *
 * ⚠️ Nền TỐI nhưng chữ phần lớn nằm trên THẺ TEM KEM → `textHalo` để nệm KEM (phục vụ số đông),
 *    còn chữ kem nằm thẳng trên nền đỏ / trên ảnh thì phải TỰ KHAI `halo: HALO_TOI`. Ngược hẳn
 *    luật thường của mẫu nền tối — để mặc là ra viền bẩn quanh chữ trên thẻ kem.
 * ⚠️ Nét cong nền và dấu si bám ĐỒNG HỒ LIÊN TỤC `R.clock` (background nhận `wall`), không bám
 *    `lt` — `lt` chạy lại từ 0 mỗi cảnh nên nền sẽ giật về chỗ cũ ở mỗi lần chuyển.
 * ⚠️ Cảnh phần ảnh KHÔNG có `s.index`; hạt giống kenBurns phải lấy từ `slot.index`, lấy nhầm
 *    `s.index` là ra NaN và ô ảnh trắng trơn mà chẳng báo lỗi gì.
 *
 * Bảy cảnh ứng với bộ ảnh mẫu:
 *   opening   → ảnh 1: con tem lớn, chữ viết tay + đôi nhẫn, tên dạng "CHÚ RỂ: …", dấu si
 *   couple    → ảnh 2 + 3: lời chào bên trái, hai khung ảnh cô dâu / chú rể bên phải
 *   storyTitle→ ảnh 4: nửa kem nửa ảnh, tiêu đề viết tay đè lên ảnh
 *   story     → ảnh 5: một mốc = một khung Polaroid + nhãn chữ hoa + lời kể
 *   date      → thẻ tem kem ghi ngày cưới, dấu si bên dưới
 *   family    → thẻ tem kem hai cột nhà trai / nhà gái
 *   thanks    → thẻ tem kem, chữ viết tay lớn + lời cảm ơn + tên hai người
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  // ── Bảng màu lấy thẳng từ bộ ảnh mẫu ─────────────────────────────────────
  var RED = '#8e1b2b';          // nền đỏ mận
  var RED_DEEP = '#5d0f1c';     // bóng, chân dấu si
  var RED_DARK = '#6f1220';
  var RED_INK = '#7c1226';      // chữ đỏ trên nền kem
  var CREAM = '#f2e9d6';        // giấy tem
  var CREAM_HI = '#fbf5e8';
  var CREAM_DIM = 'rgba(246, 236, 218, .82)';
  var INK = '#3a302c';          // chữ thường trên nền kem
  var INK_SOFT = '#6b5a52';
  var RED_RGB = '142, 27, 43';

  var SCRIPT = '"Great Vibes", cursive';
  var SANS = '"Be Vietnam Pro", sans-serif';

  /* Nệm sau chữ: mặc định là nệm KEM (chữ nằm trên thẻ tem). Chữ kem đặt thẳng trên nền đỏ hoặc
     trên ảnh thì phải truyền HALO_TOI — xem ghi chú ở đầu tệp. */
  var HALO_TOI = 'rgba(58, 6, 16, .5)';

  function red(a) { return 'rgba(' + RED_RGB + ', ' + a + ')'; }

  // ── Hình vẽ dùng chung ───────────────────────────────────────────────────

  /**
   * Đường viền CON TEM: chữ nhật bị khoét răng cưa nửa tròn quanh bốn mép.
   * `r` là bán kính răng; số răng mỗi cạnh làm tròn để răng đều nhau và không bị cụt ở góc.
   * ⚠️ Chiều vẽ của từng cung phải khoét VÀO TRONG giấy; đảo chiều là răng lồi ra thành bánh răng.
   */
  function stampPath(ctx, x, y, w, h, r) {
    var nx = Math.max(3, Math.round(w / (r * 2)));
    var ny = Math.max(3, Math.round(h / (r * 2)));
    var sx = w / nx;
    var sy = h / ny;
    var i;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (i = 0; i < nx; i++) ctx.arc(x + sx * (i + 0.5), y, sx / 2, Math.PI, 0, false);
    for (i = 0; i < ny; i++) ctx.arc(x + w, y + sy * (i + 0.5), sy / 2, -Math.PI / 2, Math.PI / 2, true);
    for (i = nx - 1; i >= 0; i--) ctx.arc(x + sx * (i + 0.5), y + h, sx / 2, 0, Math.PI, true);
    for (i = ny - 1; i >= 0; i--) ctx.arc(x, y + sy * (i + 0.5), sy / 2, Math.PI / 2, -Math.PI / 2, false);
    ctx.closePath();
  }

  /** Thẻ tem kem: giấy + chấm bi in chìm + một đường viền mảnh chạy trong lòng tem. */
  function stampCard(ctx, R, x, y, w, h, alpha, opt) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var o = opt || {};
    var r = o.tooth || u * 1.05;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    // bóng đổ cho con tem nổi khỏi nền đỏ
    ctx.save();
    ctx.shadowColor = 'rgba(40, 4, 12, .45)';
    ctx.shadowBlur = u * 2.2;
    ctx.shadowOffsetY = u * 0.6;
    stampPath(ctx, x, y, w, h, r);
    ctx.fillStyle = o.fill || CREAM;
    ctx.fill();
    ctx.restore();

    // chấm bi rất mờ cho mặt giấy đỡ phẳng (ảnh mẫu 1 có hoa văn chấm trên nền tem)
    if (R.dotPat) {
      ctx.save();
      stampPath(ctx, x, y, w, h, r);
      ctx.clip();
      ctx.fillStyle = R.dotPat;
      ctx.globalAlpha = K.clamp01(alpha) * 0.5;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    if (o.rule !== false) {
      var ins = u * 1.5;
      ctx.strokeStyle = red(0.3);
      ctx.lineWidth = Math.max(1, u * 0.09);
      K.roundRectPath(ctx, x + ins, y + ins, w - ins * 2, h - ins * 2, u * 0.5);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /**
   * DẤU SI niêm phong: khối sáp đỏ mép lượn sóng, nổi một bông hoa ở giữa.
   * `seed` để mỗi chỗ một dáng sáp khác nhau, không nhân bản y hệt.
   */
  function waxSeal(ctx, cx, cy, rad, alpha, seed) {
    if (alpha <= 0.01 || rad <= 0.5) return;
    var sd = seed || 0;
    var i;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);

    // mép sáp: bán kính dao động nhẹ
    ctx.beginPath();
    for (i = 0; i <= 48; i++) {
      var a = (i / 48) * TAU;
      var w = 1 + Math.sin(a * 5 + sd) * 0.055 + Math.sin(a * 9 + sd * 2.3) * 0.03;
      var px = cx + Math.cos(a) * rad * w;
      var py = cy + Math.sin(a) * rad * w;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var g = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.35, rad * 0.1, cx, cy, rad * 1.1);
    g.addColorStop(0, '#a8232f');
    g.addColorStop(0.55, '#86121f');
    g.addColorStop(1, RED_DEEP);
    ctx.fillStyle = g;
    ctx.fill();

    // bông hoa dập nổi
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(60, 6, 16, .45)';
    for (i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * TAU + sd * 0.2);
      ctx.beginPath();
      ctx.ellipse(0, -rad * 0.42, rad * 0.17, rad * 0.3, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.17, 0, TAU);
    ctx.fillStyle = 'rgba(60, 6, 16, .5)';
    ctx.fill();
    ctx.restore();

    // ánh sáng hắt trên mặt sáp
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.32, cy - rad * 0.38, rad * 0.34, rad * 0.2, -0.6, 0, TAU);
    ctx.fillStyle = 'rgba(255, 190, 180, .16)';
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** ĐÔI NHẪN lồng nhau, vẽ bằng nét mảnh (ảnh mẫu 1, cạnh chữ "Save the Day"). */
  function ringsGlyph(ctx, cx, cy, size, alpha, color) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = color || red(0.75);
    ctx.lineWidth = Math.max(1, size * 0.045);
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.26, cy, size * 0.36, size * 0.45, -0.18, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + size * 0.26, cy - size * 0.05, size * 0.36, size * 0.45, 0.18, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Trái tim nét mảnh — dấu ngăn nhỏ giữa hai dòng (ảnh mẫu 2).
      ⚠️ PHẢI truyền màu theo nền: đặt trên thẻ kem thì nét đỏ, đặt thẳng trên nền đỏ thì nét kem.
      Lượt dựng đầu tôi chốt cứng nét đỏ nên dấu ngăn dưới "Lời chào" TÀNG HÌNH trên nền đỏ. */
  function heartRule(ctx, R, cx, cy, span, alpha, color) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var s = u * 0.8;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = color || red(0.6);
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.beginPath();
    ctx.moveTo(cx - span, cy);
    ctx.lineTo(cx - s * 1.9, cy);
    ctx.moveTo(cx + s * 1.9, cy);
    ctx.lineTo(cx + span, cy);
    ctx.stroke();
    ctx.beginPath();
    K.heartPath(ctx, cx, cy, s * 2.1, s * 1.9);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Mẩu THƯ VIẾT TAY rách mép, chữ chỉ là nét lượn gợi hình (ảnh mẫu 3 và 5). */
  function scrapSprite(w, h, seed) {
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    // mép rách: cạnh dưới và cạnh phải răng cưa ngẫu nhiên
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    for (i = 0; i <= 14; i++) {
      g.lineTo(w - K.hash(i * 3.3 + seed) * w * 0.07, (i / 14) * h);
    }
    for (i = 14; i >= 0; i--) {
      g.lineTo((i / 14) * w, h - K.hash(i * 5.1 + seed * 2) * h * 0.09);
    }
    g.closePath();
    g.fillStyle = '#f6efe0';
    g.fill();

    // nét chữ viết tay: những đường lượn ngắn, đậm nhạt khác nhau
    g.strokeStyle = 'rgba(96, 72, 58, .55)';
    g.lineWidth = Math.max(1, h * 0.012);
    var dong = Math.max(3, Math.round(h / (h * 0.17)));
    for (i = 0; i < dong; i++) {
      var y = h * (0.16 + i * 0.16);
      if (y > h * 0.86) break;
      var x0 = w * 0.1;
      var x1 = w * (0.55 + K.hash(i * 7.7 + seed) * 0.32);
      g.beginPath();
      g.moveTo(x0, y);
      for (var x = x0; x < x1; x += w * 0.035) {
        g.quadraticCurveTo(x + w * 0.017, y - h * 0.028, x + w * 0.035, y);
      }
      g.stroke();
    }
    return c;
  }

  /** Khung POLAROID: bìa trắng, lề dưới dày hơn, nghiêng nhẹ, có bóng đổ. */
  function polaroid(ctx, R, cx, cy, w, h, rot, slot, lt, dur, alpha, seed) {
    if (alpha <= 0.004) return;
    var u = R.u;
    var pad = Math.min(w, h) * 0.055;
    var foot = pad * 2.6;                     // lề dưới dày — nét nhận dạng của Polaroid
    var bw = w + pad * 2;
    var bh = h + pad + foot;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.save();
    ctx.shadowColor = 'rgba(32, 3, 10, .5)';
    ctx.shadowBlur = u * 2;
    ctx.shadowOffsetY = u * 0.7;
    K.roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, u * 0.3);
    ctx.fillStyle = '#fbf8f2';
    ctx.fill();
    ctx.restore();

    var ix = -bw / 2 + pad;
    var iy = -bh / 2 + pad;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, w, h);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, ix, iy, w, h, K.kenBurns(seed, lt, dur, 0.07));
    else K.drawBlank(ctx, R, ix, iy, w, h, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    ctx.strokeStyle = 'rgba(60, 40, 32, .14)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.strokeRect(ix, iy, w, h);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Ô ảnh viền TEM: ảnh cắt theo dáng con tem, viền kem mảnh bao ngoài. */
  function stampPhoto(ctx, R, x, y, w, h, slot, lt, dur, alpha, seed) {
    if (alpha <= 0.004) return;
    var u = R.u;
    var tooth = Math.max(u * 0.5, Math.min(w, h) * 0.035);
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.save();
    ctx.shadowColor = 'rgba(32, 3, 10, .45)';
    ctx.shadowBlur = u * 1.8;
    ctx.shadowOffsetY = u * 0.5;
    stampPath(ctx, x, y, w, h, tooth);
    ctx.fillStyle = CREAM_HI;
    ctx.fill();
    ctx.restore();
    var m = u * 0.85;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + m, y + m, w - m * 2, h - m * 2);
    ctx.clip();
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, x + m, y + m, w - m * 2, h - m * 2, K.kenBurns(seed, lt, dur, 0.08));
    else K.drawBlank(ctx, R, x + m, y + m, w - m * 2, h - m * 2, slot || { index: -1, label: 'Ảnh', file: '' });
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ── Lớp chữ ──────────────────────────────────────────────────────────────
  function scriptLayer(R, text, size, maxWidth, color) {
    return R.text({ text: text, font: SCRIPT, size: size, color: color || RED_INK, maxWidth: maxWidth });
  }

  function capsLayer(R, text, size, maxWidth, color, weight, halo) {
    return R.text({
      text: text, font: SANS, size: size, weight: weight || 600, spacing: 0.22,
      upper: true, color: color || INK, maxWidth: maxWidth, halo: halo
    });
  }

  /** Xếp dọc nhiều lớp chữ quanh tâm (cx, cy). Một phần tử có thể là lớp chữ `{layer}` hoặc một
      NÉT NGĂN trái tim `{rule: true, height, span}` — thiếu nhánh `rule` thì dấu ngăn dưới tiêu đề
      lời chào không bao giờ hiện ra (đã vấp ở lượt dựng đầu). */
  function stack(ctx, R, parts, cx, cy, lt, delay, out, step) {
    var total = 0;
    var i;
    var cao = function (p) { return p.layer ? p.layer.height : (p.height || 0); };
    for (i = 0; i < parts.length; i++) total += cao(parts[i]) + (parts[i].gap || 0);
    var y = cy - total / 2;
    var st = step == null ? 0.3 : step;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = K.enter(lt, delay + i * st, 1.4);
      if (p.rule) heartRule(ctx, R, cx, y + cao(p) / 2, p.span || R.u * 6, e * out * 0.85, p.color);
      else if (p.mono) {
        if (root.SlideMonogram) {
          root.SlideMonogram.draw(ctx, cx, y + cao(p) / 2 + (1 - e) * R.u * 1.1,
            Object.assign({}, p.mono, { alpha: K.clamp01(e * out) }));
        }
      } else K.put(ctx, p.layer, cx, y + p.layer.height / 2, e * out, (1 - e) * R.u * 1.1);
      y += cao(p) + (p.gap || 0);
    }
    return total;
  }

  /** Ô ảnh đầu thư viện — cảnh mở đầu mượn tạm vì slide cưới không có "ảnh nhân vật chính" */
  function firstSlot(R) {
    var sc = (R.tl && R.tl.scenes) || [];
    for (var i = 0; i < sc.length; i++) {
      if (sc[i].id === 'segment' && sc[i].slots && sc[i].slots.length) return sc[i].slots[0];
    }
    return { index: 0, label: 'Ảnh cưới', file: '', photo: null };
  }

  K.define('tem-son', {
    ink: INK,
    inkSoft: INK_SOFT,
    accent: RED,
    accentDeep: RED_INK,
    line: RED_RGB,
    /* Tên khách màu ĐỎ SON trên giấy kem — các nấc đều phải TỐI, nấc giữa sáng hơn chút cho nét
       chữ có chiều sâu. (Mẫu nền thẫm thì ngược lại: nấc nào cũng phải sáng.) */
    metal: [[0, '#9a1527'], [0.46, '#7c1226'], [1, '#95182a']],
    shine: '142, 27, 43',
    /* ⚠️ Nệm KEM dù nền slide TỐI: phần lớn chữ nằm trên thẻ tem kem. Chữ kem đặt thẳng trên nền
       đỏ hay trên ảnh thì phải tự khai `halo: HALO_TOI` — xem ghi chú ở đầu tệp. */
    textHalo: 'rgba(250, 243, 229, .6)',
    paper: CREAM_HI,
    paperStroke: red(0.38),
    printRadius: 1.6,
    blank: '#e6dac3',
    blankLine: RED_RGB,
    blankText: '108, 86, 72',
    blankLabel: '120, 96, 80',
    shadow: 'rgba(36, 4, 12, .45)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.34,
    mark: 'heart',
    portrait: 'arch',
    vignette: '48, 6, 16',
    wash: '142, 27, 43',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT. Hai phông này chỉ renderer dùng
         nên phải TỰ YÊU CẦU TẢI; thiếu đoạn này thì mọi tiêu đề rơi về phông dự phòng của hệ máy.
         Tải xong, photo-player.js bắt `loadingdone` rồi gọi renderer.invalidate(). */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('600 64px ' + SANS, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
      }
    },

    layout: function (R) {
      var u = R.u;
      R.clock = 0;
      R.dotPat = null;          // pattern phải dựng theo ctx, làm ở background()
      R.dotTile = (function () {
        var s = Math.max(6, Math.round(u * 1.7));
        var c = K.makeCanvas(s, s);
        var g = c.getContext('2d');
        g.fillStyle = red(0.08);
        g.beginPath();
        g.arc(s * 0.5, s * 0.5, Math.max(0.8, s * 0.09), 0, TAU);
        g.fill();
        return c;
      })();
      R.scrapA = scrapSprite(Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.38 : 0.26)),
        Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.24 : 0.17)), 1.7);
      R.scrapB = scrapSprite(Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.3 : 0.2)),
        Math.round(Math.min(R.W, R.H) * (R.portrait ? 0.2 : 0.14)), 5.3);
      R.swirl = null;
    },

    /* Nền: đỏ mận + vài nét cong rất lớn in chìm + hạt giấy. `wall` chuyển sang R.clock để nét
       cong trôi liên tục, không giật về 0 ở mỗi lần chuyển cảnh. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var cl = R.clock;
      var i;

      ctx.fillStyle = RED;
      ctx.fillRect(0, 0, W, H);

      if (!R.dotPat && R.dotTile) R.dotPat = ctx.createPattern(R.dotTile, 'repeat');

      // quầng sáng lệch tâm cho nền đỏ có chiều sâu
      if (!R.glow) {
        R.glow = ctx.createRadialGradient(W * 0.46, H * 0.4, 0, W * 0.46, H * 0.4, Math.max(W, H) * 0.78);
        R.glow.addColorStop(0, 'rgba(176, 44, 60, .34)');
        R.glow.addColorStop(0.6, 'rgba(150, 30, 46, .1)');
        R.glow.addColorStop(1, 'rgba(70, 10, 20, .28)');
      }
      ctx.fillStyle = R.glow;
      ctx.fillRect(0, 0, W, H);

      /* Nét cong khổ lớn — ảnh mẫu 3 và 5 có mấy vòng cung rất nhạt chạy qua nền.
         Trôi cực chậm theo đồng hồ liên tục để nền không chết cứng. */
      ctx.save();
      ctx.lineWidth = Math.max(1.2, u * 0.22);
      for (i = 0; i < 4; i++) {
        var ph = cl * 0.012 + i * 1.7;
        var cx = W * (0.2 + i * 0.22) + Math.sin(ph) * u * 3;
        var cy = H * (0.3 + (i % 2) * 0.45) + Math.cos(ph * 0.8) * u * 2.4;
        var rr = Math.max(W, H) * (0.3 + i * 0.1);
        ctx.strokeStyle = 'rgba(214, 120, 128, ' + (0.05 + (i % 2) * 0.022) + ')';
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0.4 + i, 2.4 + i);
        ctx.stroke();
      }
      ctx.restore();

      // hạt giấy rất mịn
      if (R.dotPat) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = R.dotPat;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },

    /* Khung viền: một đường răng cưa chạy sát mép màn, như cả slide nằm trong một con tem. */
    frame: function (ctx, R) {
      var u = R.u;
      var m = u * 1.4;
      ctx.save();
      ctx.strokeStyle = 'rgba(246, 233, 214, .24)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      stampPath(ctx, m, m, R.W - m * 2, R.H - m * 2, u * 1.3);
      ctx.stroke();
      ctx.restore();
    },

    scenes: {
      /* ══ Cảnh MỞ ĐẦU — ảnh mẫu 1 ════════════════════════════════════════════
         Một con tem lớn gần kín khung: bên trái chữ viết tay + đôi nhẫn + tên + ngày,
         bên phải một khung ảnh. Dấu si gắn ở mép dưới bên phải con tem.
         Khổ DỌC: ảnh nằm TRÊN, khối chữ nằm dưới — không chồng lên nhau. */
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var ph = d.placeholder || {};
        var out = K.leave(lt, dur, 1.1);
        var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
        var nhan = { groom: 'Chú rể', bride: 'Cô dâu' };

        var m = u * (P ? 3.4 : 4.2);
        var cx0 = m;
        var cy0 = m;
        var cw = W - m * 2;
        var chh = H - m * 2;
        var ec = K.enter(lt, 0, 1.3);
        stampCard(ctx, R, cx0, cy0, cw, chh, ec * out, { tooth: u * 1.15 });

        // ── ô ảnh trong lòng tem ──
        var slot = firstSlot(R);
        var pw = P ? cw * 0.72 : cw * 0.34;
        var phh = P ? chh * 0.36 : chh * 0.74;
        var px = P ? cx0 + (cw - pw) / 2 : cx0 + cw - pw - u * 3.4;
        var py = P ? cy0 + u * 3.4 : cy0 + (chh - phh) / 2;
        var ei = K.enter(lt, 0.35, 1.4);
        if (ei * out > 0.01) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(ei * out);
          ctx.save();
          ctx.beginPath();
          ctx.rect(px, py, pw, phh);
          ctx.clip();
          var img = R.image(slot.file);
          if (img) K.drawCover(ctx, img, px, py, pw, phh, K.kenBurns(3, lt, dur, 0.07));
          else K.drawBlank(ctx, R, px, py, pw, phh, slot);
          ctx.restore();
          ctx.strokeStyle = red(0.4);
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.strokeRect(px, py, pw, phh);
          ctx.restore();
          ctx.globalAlpha = 1;
        }

        /* ── khối chữ: xếp thành MỘT CHỒNG nên tự cân giữa theo chiều cao, và có chỗ cho
           LOGO LỒNG CHỮ CÁI ở cả ba vị trí khách chọn được:
             tt  — trên tiêu đề   ·   amp — giữa hai dòng tên   ·   dt — dưới dòng ngày
           ⚠️ Mẫu tự vẽ cảnh mở đầu thì PHẢI tự vẽ logo: khách bật logo mà không thấy gì thì
           chẳng có lỗi nào nổ ra để biết (bài e2e-mono-mau.js chốt đúng chỗ này). */
        var tx = P ? W / 2 : cx0 + (cw - pw - u * 3.4) / 2;
        var tw = P ? cw * 0.84 : cw - pw - u * 8;
        var ty = P ? cy0 + chh * 0.72 : cy0 + chh * 0.5;
        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 3.6 : 4.2));
        var parts = [];
        var truoc = 0;        // chiều cao cộng dồn TRƯỚC tiêu đề (để đặt đôi nhẫn cho đúng chỗ)
        var tl = null;

        function them(p) { parts.push(p); }

        if (mono && d.mono === 'tt') {
          var mtt = K.fitMono(mono, u * 6);
          them({ mono: mtt, height: mtt.px * K.MONO_H, gap: u * 1.3 });
          truoc += mtt.px * K.MONO_H + u * 1.3;
        }
        var tieu = (d.title || '').trim();
        if (tieu) {
          tl = scriptLayer(R, tieu, u * (P ? 7 : 8.2), tw * 0.92);
          them({ layer: tl, gap: u * 1 });
        }
        for (var i = 0; i < 2; i++) {
          var key = keys[i];
          var ten = (d[key] || '').trim();
          if (!ten) continue;
          them({
            layer: capsLayer(R, nhan[key] + ': ' + ten, u * (P ? 2.1 : 2.35), tw * 0.96, INK, 600),
            gap: u * 1,
            mo: ph[key] ? 0.5 : 1
          });
          if (i === 0 && mono && d.mono === 'amp') {
            var mam = K.fitMono(mono, u * 4.6);
            them({ mono: mam, height: mam.px * K.MONO_H, gap: u * 1 });
          }
        }
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        if (info) {
          them({
            layer: R.text({
              text: info.short, font: SANS, size: u * (P ? 1.7 : 1.85),
              weight: 500, spacing: 0.12, color: INK_SOFT, maxWidth: tw * 0.9
            }), gap: u * 1.2, mo: ph.date ? 0.5 : 1
          });
        }
        if (mono && d.mono === 'dt') {
          var mdt = K.fitMono(mono, u * 5.4);
          them({ mono: mdt, height: mdt.px * K.MONO_H, gap: 0 });
        }
        if (parts.length) {
          /* Mỗi dòng một độ mờ riêng (ô chưa điền thì tô mờ) nên không dùng được `out` chung —
             vẽ từng phần, nhưng vẫn canh theo đúng tổng chiều cao như stack(). */
          var tong = 0;
          for (i = 0; i < parts.length; i++) {
            tong += (parts[i].layer ? parts[i].layer.height : parts[i].height) + (parts[i].gap || 0);
          }
          var y = ty - tong / 2;
          var dinh = y;
          for (i = 0; i < parts.length; i++) {
            var p = parts[i];
            var h = p.layer ? p.layer.height : p.height;
            var e = K.enter(lt, 0.15 + i * 0.22, 1.45);
            var a = e * out * (p.mo == null ? 1 : p.mo);
            if (p.mono) {
              if (root.SlideMonogram) {
                root.SlideMonogram.draw(ctx, tx, y + h / 2 + (1 - e) * u * 1.2,
                  Object.assign({}, p.mono, { alpha: K.clamp01(a) }));
              }
            } else {
              K.put(ctx, p.layer, tx, y + h / 2, a, (1 - e) * u * 1.3);
            }
            y += h + (p.gap || 0);
          }
          // đôi nhẫn nép bên phải tiêu đề (ảnh mẫu 1); vị trí tt đã có logo thì thôi, kẻo chồng nhau
          if (tl && d.mono !== 'tt') {
            ringsGlyph(ctx, tx + tl.width * 0.42, dinh + truoc - u * 1.2,
              u * (P ? 3.2 : 3.8), K.enter(lt, 0.55, 1.4) * out * 0.9);
          }
        }

        waxSeal(ctx, cx0 + cw - u * (P ? 5 : 6), cy0 + chh - u * (P ? 5 : 6),
          u * (P ? 2.8 : 3.2), K.enter(lt, 1.35, 1.2) * out, 1.3);
      },

      /* ══ Cảnh LỜI CHÀO + CÔ DÂU CHÚ RỂ — ảnh mẫu 2 và 3 ════════════════════
         Bên trái: tiêu đề viết tay + lời chào khách tự gõ (thẻ "Lời chào đầu slide").
         Bên phải: hai khung Polaroid ảnh chú rể / cô dâu, kèm nhãn và tên. */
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

        /* ── hai khung Polaroid ──
           ⚠️ Mỗi người một Ô RIÊNG bằng nhau, khung và chữ đều chốt theo BỀ NGANG Ô. Lượt dựng đầu
           tôi đặt hai khung bằng toạ độ rời rạc: khung cô dâu đè mất tên chú rể, còn tên cô dâu
           tràn khỏi mép phải màn hình. Cứ chia ô thì không thể đè nhau và không thể tràn. */
        var colX = P ? 0 : W * 0.5;
        var colW = P ? W : W * 0.48;
        var oW = colW / 2;
        var pw = oW * 0.66;
        var phh = pw * 1.18;
        var pcy = P ? H * 0.27 : H * 0.4;
        for (var i = 0; i < 2; i++) {
          var pr = people[i];
          var cx = colX + oW * (i + 0.5);
          var e = K.enter(lt, 0.2 + i * 0.22, 1.4);
          var mo = K.clamp01(e * out) * (ph[pr.key] ? 0.55 : 1);
          polaroid(ctx, R, cx, pcy, pw, phh, (i === 0 ? -1 : 1) * 0.045,
            { index: -1, label: pr.label, file: pr.file }, lt, dur, mo, i * 13 + 5);

          // đáy khung Polaroid = nửa chiều cao bìa (ảnh + lề trên + lề dưới dày)
          var padP = Math.min(pw, phh) * 0.055;
          var day = pcy + (phh + padP * 3.6) / 2;
          var parts = [
            { layer: capsLayer(R, pr.role, u * 1.25, oW * 0.9, CREAM_DIM, 600, HALO_TOI), gap: u * 0.6 },
            { layer: scriptLayer(R, pr.name, u * (P ? 3.4 : 3.5), oW * 0.92, CREAM_HI), gap: 0 }
          ];
          stack(ctx, R, parts, cx, day + u * 4.4, lt, 0.55 + i * 0.22,
            out * (ph[pr.key] ? 0.55 : 1), 0.18);
        }

        // ── lời chào ──
        var tw = P ? W * 0.86 : W * 0.4;
        var tx = P ? W / 2 : W * 0.26;
        var ty = P ? H * 0.75 : H * 0.5;
        var head = (d.greetTitle || '').trim();
        var tp = [];
        if (head) {
          tp.push({ layer: scriptLayer(R, head, u * (P ? 5.4 : 6.2), tw * 0.94, CREAM_HI), gap: u * 1.1 });
          // nền cảnh này là ĐỎ -> nét ngăn phải màu KEM
          tp.push({ rule: true, height: u * 1.6, span: Math.min(tw * 0.34, u * 9), gap: u * 1.4,
            color: 'rgba(246, 236, 218, .6)' });
        }
        if (d.greetText) {
          tp.push({
            layer: R.paragraph({
              text: d.greetText, font: SANS, size: u * (P ? 1.68 : 1.62), weight: 400,
              color: CREAM_DIM, maxWidth: tw * 0.94, lineHeight: 1.85, maxLines: P ? 5 : 7,
              halo: HALO_TOI
            }), gap: 0
          });
        }
        if (tp.length) stack(ctx, R, tp, tx, ty, lt, 0.35, out);
      },

      /* ══ Tiêu đề phần CÂU CHUYỆN — ảnh mẫu 4 ════════════════════════════════
         Nửa khung là thẻ tem kem có một ô ảnh, nửa kia là ảnh lớn; tiêu đề viết tay
         màu kem đè lên ảnh. Dấu si gắn ở mép giáp giữa hai nửa. */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        /* Tên phần theo HẠNG MỤC: slide sinh nhật mà đề "Chuyện đôi mình" là sai hẳn. */
        var title = d.kind === 'birthday' ? 'Những khoảnh khắc'
          : d.kind === 'company' ? 'Chặng đường' : 'Nơi tình yêu bắt đầu';
        var slot = firstSlot(R);

        // ảnh lớn chiếm một nửa
        var bx = P ? 0 : W * 0.44;
        var by = P ? 0 : 0;
        var bw = P ? W : W * 0.56;
        var bh = P ? H * 0.54 : H;
        var ei = K.enter(lt, 0.1, 1.5);
        if (ei * out > 0.01) {
          ctx.save();
          ctx.globalAlpha = K.clamp01(ei * out);
          ctx.save();
          ctx.beginPath();
          ctx.rect(bx, by, bw, bh);
          ctx.clip();
          var img = R.image(slot.file);
          if (img) K.drawCover(ctx, img, bx, by, bw, bh, K.kenBurns(21, lt, dur, 0.09));
          else K.drawBlank(ctx, R, bx, by, bw, bh, slot);
          // nệm tối ở chỗ đặt chữ cho tiêu đề kem đọc được trên ảnh bất kỳ
          var gr = ctx.createLinearGradient(bx, by, bx, by + bh * 0.6);
          gr.addColorStop(0, 'rgba(50, 6, 16, .62)');
          gr.addColorStop(1, 'rgba(50, 6, 16, 0)');
          ctx.fillStyle = gr;
          ctx.fillRect(bx, by, bw, bh * 0.6);
          ctx.restore();
          ctx.restore();
          ctx.globalAlpha = 1;
        }

        // thẻ tem kem bên còn lại, trong lòng có một khung ảnh nhỏ
        var sx = P ? u * 3 : u * 3;
        var sy = P ? H * 0.56 : H * 0.14;
        var sw = P ? W - u * 6 : W * 0.4;
        var sh = P ? H * 0.4 - u * 3 : H * 0.72;
        var es = K.enter(lt, 0.25, 1.4);
        stampCard(ctx, R, sx, sy, sw, sh, es * out, { tooth: u * 1 });

        var tl = scriptLayer(R, title, u * (P ? 6 : 6.6), bw * 0.82, CREAM_HI);
        var et = K.enter(lt, 0.45, 1.5);
        K.put(ctx, tl, bx + bw / 2, by + bh * (P ? 0.2 : 0.22), et * out, (1 - et) * u * 1.6);

        // một mốc câu chuyện đầu tiên (nếu có) làm lời dẫn trong thẻ kem
        var moc = (d.story && d.story.length) ? d.story[0] : null;
        var tp = [];
        if (moc && moc.text) {
          tp.push({
            layer: R.paragraph({
              text: moc.text, font: SANS, size: u * (P ? 1.7 : 1.62), weight: 400,
              color: INK_SOFT, maxWidth: sw * 0.8, lineHeight: 1.8, maxLines: 5
            }), gap: 0
          });
        }
        if (tp.length) stack(ctx, R, tp, sx + sw / 2, sy + sh * 0.68, lt, 0.7, out);

        if (R.scrapA) {
          var ea = K.enter(lt, 0.6, 1.4) * out * 0.9;
          if (ea > 0.01) {
            ctx.save();
            ctx.globalAlpha = K.clamp01(ea);
            // bám mép TRÊN thẻ kem (như vừa nhét vào tem), đừng thả lơ lửng giữa thẻ
            ctx.translate(sx + sw * 0.62, sy + u * 1.2);
            ctx.rotate(-0.09);
            ctx.drawImage(R.scrapA, -R.scrapA.width / 2, -R.scrapA.height / 2);
            ctx.restore();
            ctx.globalAlpha = 1;
          }
        }
        waxSeal(ctx, P ? W * 0.12 : W * 0.44, P ? H * 0.54 : H * 0.72,
          u * (P ? 2.6 : 3), K.enter(lt, 0.9, 1.2) * out, 4.1);
      },

      /* ══ Một mốc CÂU CHUYỆN — ảnh mẫu 5 ════════════════════════════════════
         Một khung Polaroid nghiêng, bên dưới là nhãn chữ hoa và lời kể. */
      story: function (ctx, R, s, lt, dur) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1);
        var hasPhoto = !!item.photo;
        var flip = s.index % 2 === 1;

        var pw = P ? W * 0.56 : W * 0.3;
        var phh = pw * 1.08;
        var pcx = P ? W / 2 : (flip ? W * 0.72 : W * 0.28);
        var pcy = P ? H * 0.33 : H * 0.44;
        if (hasPhoto) {
          var e = K.enter(lt, 0.12, 1.5);
          polaroid(ctx, R, pcx, pcy, pw, phh, (flip ? 1 : -1) * 0.04,
            { index: s.index, label: 'Ảnh câu chuyện', file: K.slotSrc(R.data, 'story:' + s.index, item.photo) },
            lt, dur, K.clamp01(e * out), s.index * 9 + 2);
        }

        /* KHÔNG CÓ ẢNH thì khối chữ phải nằm GIỮA khung, không thì nó nép một bên và chừa nguyên
           nửa màn trống trơn. */
        var tw = P ? W * 0.84 : (hasPhoto ? W * 0.36 : W * 0.6);
        var tx = P ? W / 2 : (hasPhoto ? (flip ? W * 0.27 : W * 0.73) : W / 2);
        var ty = P ? H * 0.78 : (hasPhoto ? H * 0.46 : H * 0.5);

        var parts = [];
        if (item.title) {
          /* ⚠️ Ảnh mẫu 5 để nhãn mốc ở CHỮ THƯỜNG ("Lần đầu gặp nhau"), không viết hoa toàn bộ —
             viết hoa hết là lệch hẳn nhịp chữ của bộ ảnh. */
          parts.push({
            layer: R.text({
              text: item.title, font: SANS, size: u * (P ? 2.2 : 2.3), weight: 600,
              color: CREAM_HI, maxWidth: tw * 0.94, halo: HALO_TOI
            }), gap: u * 1.2
          });
        }
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: SANS, size: u * (P ? 1.7 : 1.65), weight: 400,
              color: CREAM_DIM, maxWidth: tw * 0.92, lineHeight: 1.8, maxLines: 6, halo: HALO_TOI
            }), gap: 0
          });
        }
        if (parts.length) stack(ctx, R, parts, tx, ty, lt, 0.5, out);
      },

      /* ══ Cảnh NGÀY CƯỚI — thẻ tem kem, số ngày khổ lớn, dấu si bên dưới ═════ */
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

        var cw = W * (P ? 0.8 : 0.46);
        var ch = H * (P ? 0.44 : 0.56);
        var cx = W / 2;
        var cy = H * 0.48;
        var e = K.enter(lt, 0.1, 1.3);
        stampCard(ctx, R, cx - cw / 2, cy - ch / 2, cw, ch, e * out, { tooth: u * 1.05 });

        ringsGlyph(ctx, cx, cy - ch / 2 + u * (P ? 4.4 : 5),
          u * (P ? 3 : 3.4), K.enter(lt, 0.4, 1.4) * out * 0.9);

        /* Slide CƯỚI KHÔNG có giờ và nơi tổ chức — hai trường ấy chỉ có ở hạng mục sinh nhật và
           công ty (xem album-data.js::normalize). Vẽ ở đây là viết một nhánh KHÔNG BAO GIỜ CHẠY. */
        var parts = [];
        parts.push({ layer: capsLayer(R, info.weekday, u * (P ? 1.6 : 1.7), cw * 0.8, INK_SOFT, 500), gap: u * 0.8 });
        parts.push({
          layer: R.text({
            text: info.day, font: SCRIPT, size: u * (P ? 11 : 12), color: RED_INK, maxWidth: cw * 0.7
          }), gap: u * 0.5
        });
        parts.push({ layer: capsLayer(R, info.monthLabel + ' · ' + info.year, u * (P ? 1.8 : 1.9), cw * 0.84, INK, 600), gap: u * 1 });
        if (info.lunar) {
          parts.push({
            layer: R.text({
              text: info.lunar, font: SANS, size: u * 1.3, weight: 400,
              color: INK_SOFT, maxWidth: cw * 0.86
            }), gap: 0
          });
        }
        stack(ctx, R, parts, cx, cy + u * (P ? 2.6 : 3), lt, 0.5, out * dim, 0.22);

        waxSeal(ctx, cx, cy + ch / 2, u * (P ? 3 : 3.4), K.enter(lt, 1.1, 1.2) * out, 7.7);
      },

      /* ══ Cảnh GIA ĐÌNH — thẻ tem kem, hai cột nhà trai / nhà gái ════════════ */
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

        var cw = W * (P ? 0.84 : 0.66);
        var ch = H * (P ? 0.56 : 0.5);
        var cx = W / 2;
        var cy = H * 0.5;
        stampCard(ctx, R, cx - cw / 2, cy - ch / 2, cw, ch, K.enter(lt, 0.1, 1.3) * out, { tooth: u * 1.05 });

        for (var i = 0; i < 2; i++) {
          var sd = sides[i];
          var sx = P ? cx : cx + (i === 0 ? -1 : 1) * cw * 0.23;
          var sy = P ? cy + (i === 0 ? -1 : 1) * ch * 0.21 : cy;
          var sw = P ? cw * 0.8 : cw * 0.4;
          var parts = [];
          parts.push({ layer: capsLayer(R, sd.title, u * (P ? 1.9 : 2), sw * 0.9, RED_INK, 600), gap: u * 1.3 });
          if (sd.father) parts.push({ layer: R.text({ text: sd.father, font: SANS, size: u * (P ? 1.95 : 2), weight: 500, color: INK, maxWidth: sw * 0.92 }), gap: u * 0.7 });
          if (sd.mother) parts.push({ layer: R.text({ text: sd.mother, font: SANS, size: u * (P ? 1.95 : 2), weight: 500, color: INK, maxWidth: sw * 0.92 }), gap: 0 });
          stack(ctx, R, parts, sx, sy, lt, 0.3 + i * 0.3, out);
        }
        if (!P) heartRule(ctx, R, cx, cy, u * 0.1, K.enter(lt, 0.9, 1.4) * out * 0.9);
      },

      /* ══ Cảnh CẢM ƠN — thẻ tem kem, chữ viết tay lớn, dấu si ════════════════ */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1);
        var title = d.thanksTitle || 'Cảm ơn';

        var cw = W * (P ? 0.84 : 0.62);
        var ch = H * (P ? 0.6 : 0.68);
        var cx = W / 2;
        var cy = H * 0.48;
        stampCard(ctx, R, cx - cw / 2, cy - ch / 2, cw, ch, K.enter(lt, 0.05, 1.3) * out, { tooth: u * 1.05 });

        var parts = [];
        parts.push({ layer: scriptLayer(R, title, u * (P ? 6.6 : 7.4), cw * 0.86), gap: u * 1.8 });
        if (d.thanksText) {
          parts.push({
            layer: R.paragraph({
              text: d.thanksText, font: SANS, size: u * (P ? 1.78 : 1.7), weight: 400,
              color: INK_SOFT, maxWidth: cw * 0.78, lineHeight: 1.85, maxLines: 4
            }), gap: u * 1.6
          });
        }
        var names = K.coupleNames(d);
        if (names) parts.push({ layer: capsLayer(R, names, u * (P ? 1.9 : 2), cw * 0.82, RED_INK, 600), gap: 0 });

        ringsGlyph(ctx, cx, cy - ch / 2 + u * (P ? 4.6 : 5.2), u * (P ? 3.2 : 3.6), K.enter(lt, 0.3, 1.4) * out * 0.9);
        stack(ctx, R, parts, cx, cy + u * 2.6, lt, 0.45, out);
        waxSeal(ctx, cx + cw / 2 - u * (P ? 3.6 : 4), cy + ch / 2 - u * (P ? 3.6 : 4),
          u * (P ? 2.7 : 3), K.enter(lt, 1.2, 1.2) * out, 9.4);
      }
    },

    /* ══ Bố cục phần ẢNH — ảnh mẫu 3 · 5 · 6 ═════════════════════════════════
       Ít ảnh thì đóng khung POLAROID nghiêng (ảnh mẫu 3 và 5); nhiều ảnh thì xếp lưới khung
       viền TEM (ảnh mẫu 6) — nghiêng cả lưới là rối mắt. Một mẩu thư viết tay ló ở góc trên
       cho mỗi phần ảnh, đặt ở GÓC nên không đè vào ô ảnh nào. */
    layouts: (function () {
      function scrap(ctx, R, lt, out) {
        var sp = R.scrapB;
        if (!sp) return;
        var a = K.enter(lt, 0.5, 1.4) * out * 0.8;
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = K.clamp01(a);
        ctx.translate(R.u * 2.4, R.u * 2);
        ctx.rotate(-0.12);
        ctx.drawImage(sp, -sp.width * 0.42, -sp.height * 0.46);
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      /** Vài khung Polaroid đặt theo tỉ lệ, mỗi khung nghiêng một kiểu */
      function poly(cells) {
        return function (ctx, R, s, lt, dur) {
          var W = R.W;
          var H = R.H;
          var u = R.u;
          var P = R.portrait;
          var out = K.leave(lt, dur, 0.9);
          var m = u * (P ? 3 : 3.6);
          var box = { x: m, y: m, w: W - m * 2, h: H - m * 2 };
          for (var i = 0; i < cells.length && i < s.slots.length; i++) {
            var c = cells[i];
            var cw = c[2] * box.w;
            var chh = c[3] * box.h;
            var cx = box.x + c[0] * box.w + cw / 2;
            var cy = box.y + c[1] * box.h + chh / 2;
            var pad = Math.min(cw, chh) * 0.075;
            var e = K.enter(lt, 0.1 + i * 0.14, 1.45);
            var slot = s.slots[i];
            /* ⚠️ Hạt giống lấy từ `slot.index` — cảnh phần ảnh KHÔNG có `s.index`, lấy nhầm là ra
               NaN, kenBurns trả toạ độ NaN rồi drawImage im lặng không vẽ gì. */
            polaroid(ctx, R, cx, cy, cw - pad * 2.6, chh - pad * 3.4, c[4] || 0,
              slot, lt, dur, K.clamp01(e * out), (slot.index || 0) * 7 + i);
          }
          scrap(ctx, R, lt, out);
        };
      }

      /** Lưới khung viền tem — dùng cho bố cục nhiều ảnh */
      function grid(cells) {
        return function (ctx, R, s, lt, dur) {
          var W = R.W;
          var H = R.H;
          var u = R.u;
          var P = R.portrait;
          var out = K.leave(lt, dur, 0.9);
          var m = u * (P ? 2.8 : 3.4);
          var ins = u * (P ? 0.8 : 1);
          var box = { x: m, y: m, w: W - m * 2, h: H - m * 2 };
          for (var i = 0; i < cells.length && i < s.slots.length; i++) {
            var c = cells[i];
            var x = box.x + c[0] * box.w + ins;
            var y = box.y + c[1] * box.h + ins;
            var w = c[2] * box.w - ins * 2;
            var h = c[3] * box.h - ins * 2;
            if (w <= 1 || h <= 1) continue;
            var e = K.enter(lt, 0.1 + i * 0.12, 1.4);
            var slot = s.slots[i];
            stampPhoto(ctx, R, x, y, w, h, slot, lt, dur, K.clamp01(e * out), (slot.index || 0) * 7 + i);
          }
          scrap(ctx, R, lt, out);
        };
      }

      return {
        // [x, y, w, h, góc nghiêng] theo tỉ lệ của vùng ảnh
        single: poly([[0.16, 0.04, 0.68, 0.92, -0.025]]),
        full: grid([[0, 0, 1, 1]]),
        pair: poly([[0.02, 0.06, 0.48, 0.88, -0.05], [0.5, 0.06, 0.48, 0.88, 0.05]]),
        trio: poly([[0.01, 0.1, 0.33, 0.8, -0.045], [0.335, 0.05, 0.33, 0.9, 0.02], [0.66, 0.1, 0.33, 0.8, 0.05]]),
        collage4: grid([[0, 0, 0.52, 0.54], [0.52, 0, 0.48, 0.44], [0, 0.54, 0.52, 0.46], [0.52, 0.44, 0.48, 0.56]]),
        collage5: grid([[0, 0, 0.5, 0.48], [0.5, 0, 0.5, 0.3], [0, 0.48, 0.5, 0.28], [0.5, 0.3, 0.5, 0.44],
          [0, 0.76, 1, 0.24]]),
        film: grid([[0, 0, 0.5, 0.42], [0.5, 0, 0.5, 0.3], [0, 0.42, 0.5, 0.34], [0.5, 0.3, 0.5, 0.42],
          [0, 0.76, 0.5, 0.24], [0.5, 0.72, 0.5, 0.28]])
      };
    })()
  });
})(window);
