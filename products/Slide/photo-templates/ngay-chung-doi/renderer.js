/*
 * Mẫu slide ảnh cưới "Ngày chung đôi" (ngay-chung-doi) — dựng theo bộ 5 ảnh mẫu user gửi 2026-10-03.
 *
 * Ngôn ngữ thiết kế của bộ ảnh ấy, giữ nguyên ở mọi cảnh:
 *   - nền XANH RÊU THẪM #19322A phẳng, không gradient loè, chỉ hơi sáng lên ở giữa;
 *   - ẢNH TRÀN HẲN một bên khung (chạm ba mép), bên kia là mảng xanh đặt chữ — không có thẻ, không viền ngoài;
 *   - trên mặt ảnh đặt một KHUNG VÀNG MẢNH thụt vào trong, bốn góc KHOÉT CONG VÀO (không phải bo tròn);
 *   - hoa văn là HOA VẼ NÉT VÀNG ở góc mảng xanh: mẫu đơn (trên) và hoa hồng (dưới), nét rất mảnh;
 *   - huy hiệu tròn gắn chữ 囍 — hình học mượn của photo-templates/cua-hy;
 *   - tên cô dâu chú rể bằng serif tương phản cao, dấu & viết to mờ nằm sau; ngày cưới trong HỘP VIỀN VÀNG;
 *   - tiêu đề các cảnh bằng chữ VIẾT TAY nghiêng (Great Vibes).
 *
 * Bảy cảnh ứng với bộ ảnh mẫu:
 *   opening → tên + ngày + huy hiệu 囍   ·  couple → "Lời chào" (ảnh trái, chữ phải căn phải)
 *   storyTitle/story → "Câu chuyện"      ·  segment → "Kỷ niệm đôi ta" (ô chữ viền vàng + ảnh ghép)
 *   date → ĐĨA THAN QUAY, tên khách chạy vòng quanh đĩa, ngày/tháng ở mép  ·  family → gia đình hai bên
 *   thanks → lời cảm ơn, ảnh trong khung vòm
 *
 * ⚠️ Nền TỐI: `textHalo` phải là nệm XANH ĐEN, không phải nệm sáng như mẫu nền kem.
 * ⚠️ Đĩa than quay theo ĐỒNG HỒ LIÊN TỤC: cảnh chỉ nhận `lt` (chạy lại từ 0 mỗi vòng chiếu) nên
 *    background() gửi `wall` sang `R.clock` — thiếu thì đĩa giật về 0 mỗi lần slide lặp.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  /* Mã màu đo thẳng từ ảnh mẫu, không ước lượng:
     nền #19322A · chữ tên #ECE5CE · huy hiệu #F6EFC4 · nét hoa ở góc đo ra #6B7457, tức là
     vàng #C9B27A phủ ~47% lên nền xanh. */
  var BG = '#19322A';
  var BG_UP = '#21402F';
  var CREAM = '#ece5ce';
  var CREAM_DIM = '#c3cbb4';
  var GOLD = '#d8c48d';
  var GOLD_BRIGHT = '#f6efc4';
  var GOLD_RGB = '201, 178, 122';
  var LINE_ART = 'rgba(201, 178, 122, .47)';
  /* Phông viết tay cho tiêu đề các cảnh ("Lời chào", "Câu chuyện", "Kỷ niệm đôi ta"…).
     Bộ khung chỉ có hai khe phông (tên + nội dung) nên phông thứ ba ghi thẳng ở đây; nó nằm
     trong link `fonts` của mẫu. Great Vibes CÓ bộ tiếng Việt (đã kiểm bằng curl). */
  var SCRIPT = '"Great Vibes", cursive';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function gold(a) {
    return 'rgba(' + GOLD_RGB + ', ' + a + ')';
  }

  /* ── Chữ 囍 kiểu cắt giấy — cùng hình học với photo-templates/cua-hy (lưới 23.4 × 23.6) ──
     Giữ chung một bộ số để hai mẫu không bao giờ lệch nét nhau. */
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

  /** Huy hiệu tròn gắn chữ 囍 — vòng ngoài mảnh, chữ vàng sáng ở giữa */
  function hyBadge(ctx, R, cx, cy, size, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = gold(0.72);
    ctx.lineWidth = Math.max(1, u * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.62, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.beginPath();
    hyPath(ctx, cx - size * 23.4 / 23.6 / 2, cy - size / 2, size);
    ctx.fill('nonzero');
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Khung vàng mảnh đặt TRÊN MẶT ẢNH, bốn góc khoét cong vào ────────────
     ⚠️ Góc khoét phải đặt TÂM CUNG NGAY TẠI GÓC thì cung mới phình vào trong thân khung. Đặt tâm lùi
     vào trong như bo góc thường thì ra góc tròn bình thường, mất hẳn nét của bản thiết kế. */
  function notchRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h - r);
    ctx.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x, y + h, r, 0, -Math.PI / 2, true);
    ctx.lineTo(x, y + r);
    ctx.arc(x, y, r, Math.PI / 2, 0, true);
    ctx.closePath();
  }

  function goldFrame(ctx, R, x, y, w, h, alpha, thin) {
    if (alpha <= 0.01 || w <= 0 || h <= 0) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = gold(thin ? 0.55 : 0.78);
    ctx.lineWidth = Math.max(1, u * (thin ? 0.07 : 0.1));
    notchRectPath(ctx, x, y, w, h, Math.min(w, h) * 0.07);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── Hoa vẽ nét ───────────────────────────────────────────────────────────
     Hai kiểu như bản thiết kế: MẪU ĐƠN (bông xoè nhiều lớp cánh, kèm lá gân giữa) ở góc trên, và
     HOA HỒNG (xoắn ốc trong lòng mấy cánh bao) ở góc dưới. Vẽ bằng NÉT, không tô. */
  function leafSprig(ctx, s, dir) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.5 * dir, -s * 0.3, s * 1.15 * dir, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.5 * dir, s * 0.34, 0, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.55 * dir, -s * 0.02, s * 1.1 * dir, -s * 0.04);
    ctx.stroke();
  }

  /* MẪU ĐƠN: MỘT vòng cánh to xoè ra + một cụm cánh nhỏ úp vào trong.
     ⚠️ Đừng xếp nhiều vòng cánh GIỐNG HỆT NHAU quanh một tâm — ra ngay cái bánh răng chứ không ra bông hoa.
     Cái làm nó thành hoa là: bán kính mỗi cánh LỆCH NHAU một chút, cánh trong Úp một phía, và có cuống + lá. */
  function linePeony(ctx, cx, cy, s, alpha, seed) {
    if (alpha <= 0.01) return;
    var i;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = LINE_ART;
    ctx.lineWidth = Math.max(1, s * 0.022);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(cx, cy);
    ctx.rotate(K.hash(seed) * 0.7 - 0.35);

    // vòng cánh ngoài: 7 cánh bầu, mỗi cánh một bán kính hơi khác
    var n = 7;
    for (i = 0; i < n; i++) {
      var rr = s * (0.82 + K.hash(seed + i * 2.7) * 0.26);
      var wide = 0.42 + K.hash(seed + i * 5.1) * 0.12;
      ctx.save();
      ctx.rotate((i / n) * TAU + K.hash(seed + i) * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.2);
      ctx.bezierCurveTo(rr * wide, -s * 0.38, rr * wide * 1.12, -rr * 0.82, 0, -rr);
      ctx.bezierCurveTo(-rr * wide * 1.12, -rr * 0.82, -rr * wide, -s * 0.38, 0, -s * 0.2);
      ctx.stroke();
      // gân giữa cánh — thứ làm cánh hoa ra nét khắc chứ không phải mấy cái lá bầu
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.26);
      ctx.quadraticCurveTo(rr * 0.07, -rr * 0.6, 0, -rr * 0.86);
      ctx.stroke();
      ctx.restore();
    }

    // cụm cánh trong: ba cánh nhỏ úp vào nhau, lệch hẳn sang một phía cho khỏi đối xứng
    for (i = 0; i < 3; i++) {
      var ri = s * 0.4;
      ctx.save();
      ctx.rotate(-0.75 + i * 0.75);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.04);
      ctx.bezierCurveTo(ri * 0.52, -ri * 0.15, ri * 0.44, -ri * 0.95, 0, -ri);
      ctx.bezierCurveTo(-ri * 0.44, -ri * 0.95, -ri * 0.52, -ri * 0.15, 0, s * 0.04);
      ctx.stroke();
      ctx.restore();
    }

    // cuống + hai chiếc lá
    ctx.beginPath();
    ctx.moveTo(0, s * 0.12);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.85, -s * 0.52, s * 1.35);
    ctx.stroke();
    ctx.save();
    ctx.translate(-s * 0.24, s * 0.72);
    ctx.rotate(0.9);
    leafSprig(ctx, s * 0.62, -1);
    ctx.restore();
    ctx.save();
    ctx.translate(-s * 0.42, s * 1.12);
    ctx.rotate(0.35);
    leafSprig(ctx, s * 0.5, 1);
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* HOA HỒNG nhìn CHÍNH DIỆN: lõi xoắn nhỏ + ba vòng cánh hình VỎ SÒ xếp lồng, vòng sau lệch nửa nhịp
     so với vòng trước nên cánh cài vào nhau.
     ⚠️ ĐÃ THỬA HAI CÁCH SAI: (1) cánh là hình KÉP KÍN xoay quanh tâm → ra bông cúc; (2) cánh là CUNG
     TRÒN hở có hai đầu cuộn vào → ra cái vỏ ốc. Cánh phải PHÌNH RA NGOÀI, hai đầu chụm về phía tâm. */
  function lineRose(ctx, cx, cy, s, alpha, seed) {
    if (alpha <= 0.01) return;
    var i;
    var ring;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = LINE_ART;
    ctx.lineWidth = Math.max(1, s * 0.024);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(cx, cy);
    ctx.rotate(K.hash(seed * 3.1) * TAU);

    // lõi xoắn, chỉ hơn một vòng — xoắn nhiều vòng quá thành cái vân tay
    ctx.beginPath();
    for (i = 0; i <= 56; i++) {
      var t = i / 56;
      var a = t * TAU * 1.25;
      var r = s * 0.05 + t * s * 0.2;
      var x = Math.cos(a) * r;
      var y = Math.sin(a) * r * 0.95;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // ba vòng cánh vỏ sò
    var vong = [[5, 0.42], [6, 0.66], [7, 0.92]];
    for (ring = 0; ring < vong.length; ring++) {
      var n = vong[ring][0];
      var rr = s * vong[ring][1];
      var step = TAU / n;
      for (i = 0; i < n; i++) {
        var mid = i * step + ring * step * 0.5;
        var a0 = mid - step * 0.56;
        var a1 = mid + step * 0.56;
        var x0 = Math.cos(a0) * rr * 0.82;
        var y0 = Math.sin(a0) * rr * 0.82;
        var x1 = Math.cos(a1) * rr * 0.82;
        var y1 = Math.sin(a1) * rr * 0.82;
        // điểm điều khiển đẩy HẮN ra ngoài -> cánh phồng, không dẹp
        var cxp = Math.cos(mid) * rr * 1.52;
        var cyp = Math.sin(mid) * rr * 1.52;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cxp, cyp, x1, y1);
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(s * 0.92, s * 0.78);
    ctx.rotate(-0.45);
    leafSprig(ctx, s * 0.58, 1);
    ctx.restore();
    ctx.save();
    ctx.translate(-s * 0.95, s * 0.7);
    ctx.rotate(0.45 + Math.PI);
    leafSprig(ctx, s * 0.5, 1);
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* Bộ hoa ở GÓC mảng xanh. `zone` là vùng xanh của cảnh; hoa bám bốn góc vùng ấy chứ không bám
     góc màn hình — cảnh nào chữ nằm bên phải thì hoa cũng dạt sang phải theo. */
  function cornerFlora(ctx, R, zone, alpha, t) {
    if (alpha <= 0.01) return;
    var s = R.u * (R.portrait ? 3.4 : 4.2);
    // thở rất chậm, đủ để cả khung không đứng chết một chỗ
    var br = 1 + Math.sin(t * 0.22) * 0.035;
    /* Cố ý cho hoa TRÀO RA ngoài mép vùng một chút — bản thiết kế cắt hoa ở mép khung, để gọn hẳn
       bên trong thì thành mấy cái tem dán, mất vẻ "in tràn mép" của thiệp cưới. */
    linePeony(ctx, zone.x - s * 0.22, zone.y + s * 0.08, s * 1.2 * br, alpha * 0.95, 3);
    lineRose(ctx, zone.x + zone.w - s * 0.2, zone.y + zone.h - s * 0.18, s * 0.92 * br, alpha * 0.8, 17);
    lineRose(ctx, zone.x + s * 0.3, zone.y + zone.h - s * 0.02, s * 1.08 * br, alpha * 0.85, 29);
  }

  /** Vạch ngăn mảnh, có thể chừa khoảng giữa cho một dòng chữ */
  function rule(ctx, R, cx, cy, half, alpha, gap) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var g = gap == null ? 0 : gap;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    /* Trên nền xanh thẫm, vạch mảnh 1px ở 60% gần như biến mất — đã đo trên ảnh chụp thật. */
    ctx.strokeStyle = gold(0.78);
    ctx.lineWidth = Math.max(1.2, u * 0.085);
    ctx.beginPath();
    if (g > 0) {
      ctx.moveTo(cx - half, cy);
      ctx.lineTo(cx - g, cy);
      ctx.moveTo(cx + g, cy);
      ctx.lineTo(cx + half, cy);
    } else {
      ctx.moveTo(cx - half, cy);
      ctx.lineTo(cx + half, cy);
    }
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Hộp viền vàng bọc một dòng chữ — ngày cưới ở cảnh mở đầu nằm trong hộp này */
  function pillBox(ctx, R, layer, cx, cy, alpha, dy) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var px = u * 2.2;
    var py = u * 1.05;
    var w = layer.width + px * 2;
    var h = layer.height + py * 2;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.strokeStyle = gold(0.66);
    ctx.lineWidth = Math.max(1, u * 0.07);
    notchRectPath(ctx, cx - w / 2, cy - h / 2 + (dy || 0), w, h, Math.min(w, h) * 0.12);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
    K.put(ctx, layer, cx, cy, alpha, dy || 0);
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

  /* ── Chia khung: một bên ẢNH TRÀN HẲN (chạm ba mép), một bên mảng xanh đặt chữ ──
     Khác hẳn mẫu "thẻ": ở đây ảnh không có lề, không có nẹp — đúng như bộ ảnh mẫu. */
  function half(R, side, ratio) {
    var W = R.W;
    var H = R.H;
    var pad = R.u * (R.portrait ? 2.6 : 3.4);
    if (R.portrait) {
      var ph = H * (ratio || 0.52);
      return {
        photo: { x: 0, y: 0, w: W, h: ph },
        text: { x: pad, y: ph + pad, w: W - pad * 2, h: H - ph - pad * 2 }
      };
    }
    var pw = W * (ratio || 0.56);
    return side === 'left'
      ? { photo: { x: 0, y: 0, w: pw, h: H }, text: { x: pw + pad, y: pad, w: W - pw - pad * 2, h: H - pad * 2 } }
      : { photo: { x: W - pw, y: 0, w: pw, h: H }, text: { x: pad, y: pad, w: W - pw - pad * 2, h: H - pad * 2 } };
  }

  /** Ảnh tràn một bên khung + khung vàng mảnh thụt vào trong mặt ảnh */
  function photoFull(ctx, R, p) {
    var u = R.u;
    var a = K.clamp01(p.alpha);
    if (a <= 0.004) return;
    var img = R.image(p.slot.file);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();
    if (img) K.drawCover(ctx, img, p.x, p.y, p.w, p.h, p.kb);
    else K.drawBlank(ctx, R, p.x, p.y, p.w, p.h, p.slot);
    ctx.restore();
    // mép giáp mảng xanh hoà dần cho hai bên không cắt nhau một nhát thẳng đuột
    if (p.fade) {
      var g = ctx.createLinearGradient(
        p.fade === 'left' ? p.x : p.x + p.w, 0,
        p.fade === 'left' ? p.x + u * 7 : p.x + p.w - u * 7, 0);
      g.addColorStop(0, BG);
      g.addColorStop(1, 'rgba(25, 50, 42, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    var ins = u * (R.portrait ? 2 : 2.6);
    goldFrame(ctx, R, p.x + ins, p.y + ins, p.w - ins * 2, p.h - ins * 2, a * (p.frame == null ? 1 : p.frame));
  }

  /* ── ĐĨA THAN ─────────────────────────────────────────────────────────────
     Cả đĩa nằm trong MỘT phép xoay, nên rãnh đĩa, nhãn và chữ chạy vòng quanh đều quay cùng nhau —
     đúng như một chiếc đĩa thật. `spin` tính từ R.clock (đồng hồ liên tục), không phải `lt`.
     ⚠️ Rãnh đĩa KHÔNG nướng sẵn được vì nó quay: nhưng mỗi khung chỉ ~16 đường tròn nên rẻ. */
  function arcText(ctx, text, r, startAngle, size, font, color, spacing) {
    var chars = Array.from(String(text || ''));
    if (!chars.length) return;
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    var widths = [];
    var total = 0;
    var i;
    for (i = 0; i < chars.length; i++) {
      var w = ctx.measureText(chars[i]).width + size * spacing;
      widths.push(w);
      total += w;
    }
    // trải đều theo CUNG: góc của mỗi chữ tỉ lệ với bề ngang chữ đó chia cho bán kính
    var a = startAngle - (total / r) / 2;
    for (i = 0; i < chars.length; i++) {
      var step = widths[i] / r;
      ctx.save();
      ctx.rotate(a + step / 2);
      ctx.translate(0, -r);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      a += step;
    }
    ctx.restore();
  }

  function vinyl(ctx, R, cx, cy, r, spin, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var i;
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.translate(cx, cy);
    // bóng đổ dưới đĩa
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha) * 0.5;
    ctx.drawImage(R.roundShadow, -r * 1.5, -r * 1.4, r * 3, r * 3);
    ctx.restore();
    ctx.rotate(spin);
    // thân đĩa
    var body = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    body.addColorStop(0, '#2a2a28');
    body.addColorStop(0.55, '#141413');
    body.addColorStop(1, '#0a0a09');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    // rãnh đĩa
    ctx.strokeStyle = 'rgba(190, 196, 180, .085)';
    ctx.lineWidth = Math.max(1, r * 0.006);
    for (i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.42 + i * 0.035), 0, TAU);
      ctx.stroke();
    }
    /* Chữ chạy vòng quanh đĩa — quay CÙNG đĩa, đúng như nhãn trên một chiếc đĩa thật.
       ⚠️ ĐỪNG ĐẶT TÊN KHÁCH Ở ĐÂY. Đĩa quay nửa vòng là chữ LỘN NGƯỢC — nhãn trang trí lộn ngược
       thì không sao, chứ tên cô dâu chú rể lộn ngược thì nhìn như lỗi. Tên khách đã có ở cảnh mở đầu,
       cảnh gia đình và cảnh cảm ơn; ngày cưới thì đứng ngay cột chữ bên trái cảnh này. */
    arcText(ctx, 'Ngày chung đôi'.toUpperCase(), r * 0.76, -Math.PI * 0.5,
      r * 0.1, K.fontOf({ font: R.fonts.body, weight: 600 }, r * 0.1), gold(0.82), 0.34);
    // nhãn giữa đĩa
    ctx.fillStyle = '#a9c4b6';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.37, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 30, 24, .3)';
    ctx.lineWidth = Math.max(1, r * 0.01);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.37, 0, TAU);
    ctx.stroke();
    // lỗ trục
    ctx.fillStyle = BG;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.075, 0, TAU);
    ctx.fill();
    ctx.restore();
    // ánh sáng quét trên mặt đĩa — KHÔNG quay theo đĩa, nó là phản chiếu của đèn phòng
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha) * 0.22;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.clip();
    var sh = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r);
    sh.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sh.addColorStop(0.45, 'rgba(236, 229, 206, .55)');
    sh.addColorStop(0.62, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    ctx.globalAlpha = 1;
    void u;
  }

  /** Dải sóng âm dưới tiêu đề cảnh đĩa than */
  function waveBars(ctx, R, cx, cy, w, alpha, t) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var n = R.count(R.portrait ? 22 : 28);
    var step = w / n;
    var bw = Math.max(1, step * 0.42);
    ctx.save();
    ctx.globalAlpha = K.clamp01(alpha);
    ctx.fillStyle = gold(0.8);
    for (var i = 0; i < n; i++) {
      // hai nhịp lệch tần số cho dải sóng không lặp thành hình răng cưa đều
      var k = Math.abs(Math.sin(i * 0.7 + t * 2.1)) * 0.6 + Math.abs(Math.sin(i * 1.9 - t * 1.3)) * 0.4;
      var h = u * (0.35 + k * 2.3);
      ctx.fillRect(cx - w / 2 + i * step, cy - h / 2, bw, h);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Nhãn chữ hoa giãn cách — "NGÀY CHUNG ĐÔI" và các nhãn nhỏ khác */
  function kicker(R, text, size) {
    return R.text({
      text: text, font: R.fonts.body, size: size, weight: 500,
      spacing: 0.42, upper: true, color: GOLD, maxWidth: R.W * 0.9
    });
  }

  /** Tiêu đề viết tay của mỗi cảnh */
  function scriptTitle(R, text, size, maxWidth) {
    return R.text({ text: text, font: SCRIPT, size: size, color: CREAM, maxWidth: maxWidth });
  }

  K.define('ngay-chung-doi', {
    ink: CREAM,
    inkSoft: CREAM_DIM,
    accent: GOLD,
    accentDeep: '#a98f4f',
    line: GOLD_RGB,
    // Nền THẪM nên các nấc của chữ tên phải SÁNG, chỉ hạ một nấc ở giữa cho ra ánh kim
    metal: [[0, '#f7f1cd'], [0.4, '#e6dbb0'], [0.63, '#c2a96d'], [1, '#f3ead0']],
    shine: '246, 239, 196',
    textGlow: 'rgba(201, 178, 122, .32)',
    /* Nền là mảng XANH THẪM (và nhiều chỗ chữ nằm trên ảnh) -> nệm sau chữ phải TỐI.
       Nệm sáng như mẫu thẻ kem sẽ thành viền bẩn quanh chữ. */
    textHalo: 'rgba(10, 24, 19, .6)',
    paper: '#1f3b31',
    paperStroke: 'rgba(201, 178, 122, .42)',
    printRadius: 2,
    blank: '#21402f',
    blankLine: GOLD_RGB,
    blankText: '236, 229, 206',
    blankLabel: '191, 201, 180',
    shadow: 'rgba(4, 14, 10, .55)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.44,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '8, 20, 16',
    wash: '25, 50, 42',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT. Great Vibes chỉ được renderer dùng
         (trang không có thẻ chữ nào dùng nó) nên phải TỰ YÊU CẦU TẢI; thiếu dòng này thì mọi tiêu đề
         viết tay rơi về phông dự phòng của hệ máy. Tải xong, photo-player.js bắt `loadingdone` rồi gọi
         renderer.invalidate() nên chữ tự vẽ lại. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('400 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
      }
    },

    layout: function (R) {
      R.clock = 0;
      // hạt bụi vàng rất thưa trôi lên, chỉ đủ để mảng xanh không phẳng lì
      var n = R.count(R.portrait ? 12 : 18);
      var mo = [];
      for (var i = 0; i < n; i++) {
        mo.push({
          x: K.hash(i * 3.3),
          y: K.hash(i * 7.7),
          sp: 0.008 + K.hash(i * 5.1) * 0.016,
          r: R.u * (0.07 + K.hash(i * 9.9) * 0.16),
          sway: 0.4 + K.hash(i * 11.7) * 1.1,
          ph: K.hash(i * 13.1) * TAU
        });
      }
      R.motes = mo;
    },

    /* Nền: mảng xanh rêu phẳng, hơi sáng lên ở giữa. `wall` gửi sang R.clock cho đĩa than quay liên tục. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      var W = R.W;
      var H = R.H;
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);
      var g = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.72);
      g.addColorStop(0, BG_UP);
      g.addColorStop(1, BG);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },

    /** Bụi vàng trôi lên trước mặt — lớp duy nhất chuyển động ở mọi cảnh */
    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      ctx.save();
      ctx.fillStyle = gold(0.5);
      for (var i = 0; i < R.motes.length; i++) {
        var m = R.motes[i];
        var y = wrap(m.y - wall * m.sp, 1.2) - 0.1;
        if (y < -0.05 || y > 1.05) continue;
        var x = wrap(m.x + Math.sin(wall * 0.3 * m.sway + m.ph) * 0.02, 1) * W;
        ctx.globalAlpha = K.clamp01(Math.sin(y * Math.PI) * 0.6);
        ctx.beginPath();
        ctx.arc(x, y * H, m.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },

    // ══ Bảy cảnh, dựng theo đúng bộ ảnh mẫu ════════════════════════════════
    scenes: {
      /* ── Tấm 1: nhãn "NGÀY CHUNG ĐÔI", huy hiệu 囍, hai dòng tên, ngày trong hộp viền ── */
      opening: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var sp = half(R, 'right', P ? 0.5 : 0.58);
        var ep = K.enter(lt, 0.1, 1.5);
        photoFull(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out, fade: P ? null : 'left',
          slot: { file: K.slotSrc(d, 'photos:0', d.photos && d.photos[0]), index: 0, label: 'Ảnh 1' },
          kb: K.kenBurns(3, lt, dur, 0.07)
        });
        cornerFlora(ctx, R, sp.text, K.enter(lt, 0.2, 1.6) * out * 0.9, R.clock);

        var tx = sp.text.x + sp.text.w / 2;
        var tw = sp.text.w * 0.94;
        var zy = sp.text.y;
        var zh = sp.text.h;

        var e0 = K.enter(lt, 0.25, 1.3);
        var kk = kicker(R, 'Ngày chung đôi', u * (P ? 1.3 : 1.45));
        K.put(ctx, kk, tx, zy + zh * (P ? 0.07 : 0.09), e0 * out, (1 - e0) * u * 1.2);

        /* Logo lồng chữ cái đầu cô dâu – chú rể.
           ⚠️ Ba vị trí `tt` / `amp` / `dt` nằm TRONG cảnh mở đầu, mẫu này lại tự vẽ cảnh mở đầu riêng
           nên phải tự vẽ logo; không thì khách bật logo xong chẳng thấy gì. Riêng `gc` (góc màn) do
           photo-kit vẽ ngoài vòng cảnh nên vốn đã chạy. Khách KHÔNG bật logo thì chỗ ấy là huy hiệu 囍. */
        var MG = root.SlideMonogram;
        var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 4.2 : 4.8));
        var ampLogo = mono && d.mono === 'amp';
        var em = K.enter(lt, 0.5, 1.4);
        var badgeY = zy + zh * (P ? 0.2 : 0.26);
        if (mono && d.mono === 'tt') {
          var mtt = K.fitMono(mono, zh * 0.17);
          MG.draw(ctx, tx, badgeY + (1 - em) * u * 1.4, Object.assign({}, mtt, { alpha: em * out }));
        } else if (!ampLogo) {
          hyBadge(ctx, R, tx, badgeY + (1 - em) * u * 1.4, u * (P ? 3.2 : 3.8), em * out);
        }

        // ── hai dòng tên, dấu & viết to mờ nằm SAU (đúng bản thiết kế) ──
        var en = K.enter(lt, 0.85, 1.5);
        var k1 = d.brideFirst ? d.bride : d.groom;
        var k2 = d.brideFirst ? d.groom : d.bride;
        var nameSize = u * (P ? 5.4 : 6.2);
        var row1 = zy + zh * (P ? 0.46 : 0.5);
        var row2 = row1 + nameSize * 1.12;
        if (ampLogo) {
          // Logo thay dấu & -> nó đứng giữa hai dòng tên thay cho chữ & mờ
          var mam = K.fitMono(mono, nameSize * 1.05);
          MG.draw(ctx, sp.text.x + sp.text.w * 0.14, (row1 + row2) / 2 + (1 - en) * u,
            Object.assign({}, mam, { alpha: en * out * 0.95 }));
        } else if (k1 && k2) {
          /* Dấu & to mờ nằm SAU hai dòng tên. Để mờ quá (30%) là nó chìm hẳn vào nền, nhìn ra cái vết bẩn
             chứ không ra chủ ý. Vẽ TRƯỚC hai dòng tên nên tên vẫn đè lên trên. */
          var amp = R.text({ text: '&', font: R.fonts.name, size: nameSize * 1.75, color: gold(0.46) });
          K.put(ctx, amp, sp.text.x + sp.text.w * 0.1, (row1 + row2) / 2, en * out, 0);
        }
        [[k1, row1, 0.9], [k2, row2, 1.1]].forEach(function (it, i) {
          if (!it[0]) return;
          var e = K.enter(lt, 0.85 + i * 0.22, 1.5);
          var nm = R.text({ text: it[0], font: R.fonts.name, size: nameSize, gradient: true, maxWidth: tw });
          K.put(ctx, nm, tx, it[1], e * out, (1 - e) * u * it[2]);
        });

        /* ⚠️ Ngày tháng KHÔNG nằm sẵn trong data — phải hỏi SlideWedding.describeDate(d.date, d.lunar),
           nó trả về { weekday, day, month, monthLabel, year, short, lunar }. */
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        var dBottom = zy + zh * 0.8;
        if (info) {
          var ed = K.enter(lt, 1.4, 1.4);
          var dl = R.text({
            text: info.short.replace(/\./g, ' / '), font: R.fonts.body, size: u * (P ? 1.45 : 1.6),
            weight: 500, spacing: 0.34, color: CREAM, maxWidth: tw * 0.8
          });
          var dy = zy + zh * (P ? 0.8 : 0.78);
          pillBox(ctx, R, dl, tx, dy, ed * out, (1 - ed) * u);
          dBottom = dy + dl.height;
        }

        // — vị trí `dt`: đóng ở chân cột chữ, DƯỚI hộp ngày cưới
        if (mono && d.mono === 'dt') {
          var emd = K.enter(lt, 1.8, 1.4);
          var b0 = dBottom + u * 1.4;
          var b1 = zy + zh - u * 0.4;
          var mdt = K.fitMono(mono, Math.max(u * 2, b1 - b0));
          MG.draw(ctx, tx, (b0 + b1) / 2 + (1 - emd) * u, Object.assign({}, mdt, { alpha: emd * out }));
        }
      },

      /* ── Tấm 2 "Lời chào": ảnh tràn bên TRÁI, chữ bên phải CĂN PHẢI ── */
      couple: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.1);
        var sp = half(R, 'left', P ? 0.5 : 0.62);
        var ep = K.enter(lt, 0.1, 1.5);
        var file = K.slotSrc(d, 'bridePhoto', d.bridePhoto) || K.slotSrc(d, 'photos:1', d.photos && d.photos[1]);
        photoFull(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out, fade: P ? null : 'right',
          slot: { file: file, index: -1, label: 'Ảnh cô dâu' },
          kb: K.kenBurns(11, lt, dur, 0.07)
        });
        cornerFlora(ctx, R, sp.text, K.enter(lt, 0.25, 1.6) * out * 0.75, R.clock);

        /* ⚠️ R.paragraph LUÔN căn giữa và layer.width bằng đúng maxWidth (cả hộp), không phải bề ngang
           chữ. Muốn khối chữ căn phải thì đặt MÉP PHẢI của hộp vào chỗ mình muốn — đừng truyền `align`. */
        var tx = sp.text.x + sp.text.w;
        var tw = sp.text.w * 0.96;
        /* Tiêu đề và lời nhắn do KHÁCH TỰ GÕ ở trang sửa slide (thẻ "Lời chào đầu slide").
           Để trống tiêu đề là ẩn hẳn nó đi. */
        var parts = [];
        var head = (d.greetTitle || '').trim();
        if (head) {
          parts.push({ layer: scriptTitle(R, head, u * (P ? 6.2 : 7), tw), gap: u * 1.6 });
          parts.push({ rule: true, half: Math.min(tw * 0.4, u * 9), height: u * 0.6, gap: u * 1.8 });
        }
        if (d.greetText) {
          parts.push({
            layer: R.paragraph({
              text: d.greetText, font: R.fonts.body, size: u * (P ? 1.95 : 1.8), weight: 400,
              color: CREAM_DIM, maxWidth: tw, lineHeight: 1.75, maxLines: P ? 7 : 8
            }), gap: 0
          });
        }
        if (!parts.length) return;
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.5, lt, 0.45, out, 'right');
      },

      /* ── Tấm 3 "Câu chuyện": chữ bên TRÁI, ảnh tràn bên phải ── */
      storyTitle: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var out = K.leave(lt, dur, 1.0);
        var sp = half(R, 'right', P ? 0.5 : 0.58);
        var ep = K.enter(lt, 0.1, 1.5);
        photoFull(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out, fade: P ? null : 'left',
          slot: { file: K.slotSrc(d, 'photos:2', d.photos && d.photos[2]), index: 2, label: 'Ảnh 3' },
          kb: K.kenBurns(23, lt, dur, 0.08)
        });
        cornerFlora(ctx, R, sp.text, K.enter(lt, 0.25, 1.6) * out * 0.75, R.clock);
        var tx = sp.text.x;
        var tw = sp.text.w * 0.96;
        var parts = [];
        parts.push({ layer: scriptTitle(R, 'Câu chuyện', u * (P ? 6.2 : 7), tw), gap: u * 1.5 });
        parts.push({ rule: true, half: Math.min(tw * 0.4, u * 9), height: u * 0.6, gap: u * 1.7 });
        parts.push({ layer: kicker(R, 'Chuyện của đôi ta', u * (P ? 1.2 : 1.3)), gap: 0 });
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.5, lt, 0.4, out, 'left');
      },

      /* ── Mỗi mốc kỷ niệm một tấm, đổi bên qua lại cho đỡ nhàm ── */
      story: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var item = s.item;
        var out = K.leave(lt, dur, 1.0);
        var left = s.index % 2 === 0;
        var sp = half(R, left ? 'left' : 'right', P ? 0.48 : 0.56);
        if (item.photo) {
          var ep = K.enter(lt, 0.1, 1.5);
          photoFull(ctx, R, {
            x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
            alpha: ep * out, fade: P ? null : (left ? 'right' : 'left'),
            slot: { file: K.slotSrc(d, 'story:' + s.index, item.photo), index: -1, label: 'Ảnh kỷ niệm' },
            kb: K.kenBurns(s.index + 31, lt, dur, 0.08)
          });
        }
        cornerFlora(ctx, R, sp.text, K.enter(lt, 0.25, 1.6) * out * 0.7, R.clock);
        var align = left ? 'right' : 'left';
        var tx = left ? sp.text.x + sp.text.w : sp.text.x;
        var tw = sp.text.w * 0.96;
        var parts = [];
        if (item.when) parts.push({ layer: kicker(R, item.when, u * (P ? 1.2 : 1.3)), gap: u * 1.5 });
        if (item.title) parts.push({ layer: scriptTitle(R, item.title, u * (P ? 4.8 : 5.4), tw), gap: u * 1.5 });
        parts.push({ rule: true, half: Math.min(tw * 0.38, u * 8), height: u * 0.6, gap: u * 1.6 });
        if (item.text) {
          parts.push({
            layer: R.paragraph({
              text: item.text, font: R.fonts.body, size: u * (P ? 1.9 : 1.75), weight: 400,
              color: CREAM_DIM, maxWidth: tw, lineHeight: 1.72, maxLines: P ? 7 : 8
            }), gap: 0
          });
        }
        stack(ctx, R, parts, tx, sp.text.y + sp.text.h * 0.5, lt, 0.4, out, align);
      },

      /* ── Tấm 5: ĐĨA THAN QUAY ──────────────────────────────────────────────
         Ngày cưới đứng ở cột chữ; đĩa than quay nằm giữa, tên khách chạy vòng quanh đĩa; ảnh tràn
         bên phải đè lên một phần đĩa, đúng như bản thiết kế. */
      date: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var W = R.W;
        var H = R.H;
        var out = K.leave(lt, dur, 1.1);
        var info = root.SlideWedding && root.SlideWedding.describeDate(d.date, d.lunar);
        var sp = half(R, 'right', P ? 0.42 : 0.5);
        var ep = K.enter(lt, 0.35, 1.5);

        // ── đĩa than: vào bằng cách lớn dần + quay nhanh rồi chậm lại ──
        var ed = K.enter(lt, 0.1, 1.7);
        /* ⚠️ KHỔ DỌC: đĩa KHÔNG được đặt giữa vùng ảnh. Khổ dọc xếp ảnh NẰM TRÊN, mà ảnh vẽ SAU đĩa
           — đặt đĩa ở đó là ảnh phủ kín, mất hẳn chiếc đĩa mà không báo lỗi gì (đã vấp 2026-10-03).
           Khổ dọc thì đẩy đĩa xuống vùng CHỮ, nằm mép phải và trào ra ngoài khung. */
        var r = Math.min(W, H) * (P ? 0.3 : 0.33);
        var cx = P ? W * 0.92 : sp.photo.x - r * 0.58;
        var cy = P ? sp.text.y + sp.text.h * 0.55 : H * 0.5;
        /* Quay theo ĐỒNG HỒ LIÊN TỤC R.clock, cộng thêm một nhịp quay vượt lúc mới vào cho có đà.
           33⅓ vòng/phút của đĩa thật là quá chậm để nhìn ra, nên lấy ~12 giây một vòng. */
        var spin = R.clock * 0.52 + (1 - ed) * 2.4;
        vinyl(ctx, R, cx, cy, r * (0.72 + ed * 0.28), spin, ed * out);

        photoFull(ctx, R, {
          x: sp.photo.x, y: sp.photo.y, w: sp.photo.w, h: sp.photo.h,
          alpha: ep * out,
          slot: { file: K.slotSrc(d, 'photos:3', d.photos && d.photos[3]), index: 3, label: 'Ảnh 4' },
          kb: K.kenBurns(41, lt, dur, 0.07)
        });
        cornerFlora(ctx, R, sp.text, K.enter(lt, 0.3, 1.6) * out * 0.7, R.clock);

        if (!info) return;
        var tx = sp.text.x;
        var tw = sp.text.w * (P ? 0.62 : 0.8);   // khổ dọc phải chừa chỗ cho đĩa ở mép phải
        var parts = [];
        parts.push({ layer: kicker(R, 'Ngày chung đôi', u * (P ? 1.2 : 1.3)), gap: u * 1.4 });
        parts.push({ layer: scriptTitle(R, info.weekday, u * (P ? 4.6 : 5.2), tw), gap: u * 0.5 });
        parts.push({ layer: R.text({ text: info.day, font: R.fonts.name, size: u * (P ? 8.5 : 10), gradient: true, maxWidth: tw }), gap: u * 0.9 });
        parts.push({ rule: true, half: Math.min(tw * 0.42, u * 8), height: u * 0.6, gap: u * 1.2 });
        parts.push({ layer: R.text({ text: info.monthLabel + ' · ' + info.year, font: R.fonts.body, size: u * (P ? 1.6 : 1.7), weight: 500, spacing: 0.26, color: CREAM, maxWidth: tw }), gap: 0 });
        var endY = stack(ctx, R, parts, tx, sp.text.y + sp.text.h * (P ? 0.42 : 0.46), lt, 0.5, out, 'left');
        // dải sóng âm dưới khối chữ — nhịp của nó là thứ nối cột chữ với chiếc đĩa
        var ew = K.enter(lt, 1.4, 1.3);
        waveBars(ctx, R, tx + Math.min(tw * 0.5, u * 9), endY + u * 2.4, Math.min(tw, u * 18), ew * out, R.clock);
        if (info.lunar) {
          var el = K.enter(lt, 1.7, 1.3);
          var ln = R.paragraph({ text: info.lunar, font: R.fonts.body, size: u * 1.35, italic: true, weight: 400, color: CREAM_DIM, maxWidth: tw, lineHeight: 1.4, maxLines: 2 });
          K.put(ctx, ln, tx + ln.width / 2, endY + u * 6, el * out, (1 - el) * u);
        }
      },

      /* ── Gia đình hai bên: hai cột trên mảng xanh, huy hiệu 囍 ở giữa ── */
      family: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var W = R.W;
        var H = R.H;
        var out = K.leave(lt, dur, 1.1);
        var pad = u * (P ? 2.6 : 3.4);
        var zone = { x: pad, y: pad, w: W - pad * 2, h: H - pad * 2 };
        var cx = W / 2;
        cornerFlora(ctx, R, zone, K.enter(lt, 0.15, 1.6) * out * 0.8, R.clock);
        goldFrame(ctx, R, zone.x, zone.y, zone.w, zone.h, K.enter(lt, 0.1, 1.5) * out, true);

        var e0 = K.enter(lt, 0.3, 1.3);
        hyBadge(ctx, R, cx, zone.y + zone.h * (P ? 0.1 : 0.13), u * (P ? 2.6 : 3), e0 * out);
        var head = scriptTitle(R, 'Gia đình hai bên', u * (P ? 5 : 5.6), zone.w * 0.8);
        var hy = zone.y + zone.h * (P ? 0.23 : 0.27);
        K.put(ctx, head, cx, hy, e0 * out, (1 - e0) * u * 1.4);
        rule(ctx, R, cx, hy + head.height * 0.5 + u * 1.4, u * 8, K.enter(lt, 0.6, 1.2) * out);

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
        var colY = zone.y + zone.h * (P ? 0.62 : 0.62);
        for (var i = 0; i < sides.length; i++) {
          var sd = sides[i];
          var colX = P || !two ? cx : zone.x + zone.w * (i ? 0.73 : 0.27);
          var y = P && two ? zone.y + zone.h * (i ? 0.78 : 0.5) : colY;
          var colW = zone.w * (P ? 0.8 : 0.36);
          var parts = [];
          parts.push({ layer: kicker(R, sd.label, u * (P ? 1.15 : 1.25)), gap: u * 1.3 });
          if (sd.father) parts.push({ layer: R.text({ text: Wd.withTitle(sd.father, 'Ông'), font: R.fonts.body, size: u * (P ? 1.95 : 2), weight: 400, color: CREAM, maxWidth: colW }), gap: u * 0.6 });
          if (sd.mother) parts.push({ layer: R.text({ text: Wd.withTitle(sd.mother, 'Bà'), font: R.fonts.body, size: u * (P ? 1.95 : 2), weight: 400, color: CREAM, maxWidth: colW }), gap: u * 1.6 });
          parts.push({ layer: kicker(R, sd.role, u * (P ? 1.1 : 1.15)), gap: u * 0.7 });
          parts.push({ layer: R.text({ text: sd.child || '', font: R.fonts.name, size: u * (P ? 3.6 : 4), gradient: true, maxWidth: colW }), gap: 0 });
          stack(ctx, R, parts, colX, y, lt, 0.8 + i * 0.25, out);
        }
        if (!P && two) {
          var ev = K.enter(lt, 0.9, 1.2) * out;
          ctx.save();
          ctx.globalAlpha = K.clamp01(ev) * 0.45;
          ctx.strokeStyle = gold(0.7);
          ctx.lineWidth = Math.max(1, u * 0.05);
          ctx.beginPath();
          ctx.moveTo(cx, colY - zone.h * 0.18);
          ctx.lineTo(cx, colY + zone.h * 0.18);
          ctx.stroke();
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      },

      /* ── Lời cảm ơn: ảnh trong khung VÒM, chữ dưới ── */
      thanks: function (ctx, R, s, lt, dur) {
        var d = R.data;
        var u = R.u;
        var P = R.portrait;
        var W = R.W;
        var H = R.H;
        var out = K.leave(lt, dur, 1.3);
        var ep = K.enter(lt, 0.15, 1.6);
        /* ⚠️ Khung vòm phải CHỪA ĐỦ CHỖ cho khối chữ bên dưới. Bản đầu để 0.46*H và tỉ lệ 1.42 thì
           vòm ăn tới 77% chiều cao, tiêu đề đè lên ảnh và dòng cuối của đoạn văn bị cắt mất ở mép dưới.
           Tính ngược: để lại ít nhất 40% chiều cao cho tiêu đề + vạch + bốn dòng chữ. */
        var aw = Math.min(W * (P ? 0.5 : 0.26), H * 0.38);
        var ah = aw * 1.35;
        var cx = W / 2;
        var ay = H * (P ? 0.06 : 0.075);
        var img = R.image(s.cover || (d.photos && d.photos[0]));
        ctx.save();
        ctx.globalAlpha = K.clamp01(ep * out);
        ctx.save();
        K.archPath(ctx, cx, ay + ah / 2, aw, ah);
        ctx.clip();
        if (img) K.drawCover(ctx, img, cx - aw / 2, ay, aw, ah, K.kenBurns(71, lt, dur, 0.1));
        else K.drawBlank(ctx, R, cx - aw / 2, ay, aw, ah, { index: 0, label: 'Ảnh 1' });
        ctx.restore();
        ctx.strokeStyle = gold(0.7);
        ctx.lineWidth = Math.max(1, u * 0.1);
        K.archPath(ctx, cx, ay + ah / 2, aw, ah);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;

        var zone = { x: u * 3, y: u * 3, w: W - u * 6, h: H - u * 6 };
        cornerFlora(ctx, R, zone, K.enter(lt, 0.3, 1.6) * out * 0.8, R.clock);

        var parts = [];
        var title = (d.thanksTitle || '').trim();
        if (title) parts.push({ layer: scriptTitle(R, title, u * (P ? 5 : 5.6), W * 0.8), gap: u * 1.3 });
        parts.push({ rule: true, half: Math.min(W * 0.2, u * 10), height: u * 0.6, gap: u * 1.6 });
        if (d.thanksText) {
          parts.push({
            layer: R.paragraph({
              text: d.thanksText, font: R.fonts.body, size: u * (P ? 1.9 : 1.75), weight: 400,
              color: CREAM_DIM, maxWidth: Math.min(W * 0.72, u * 44), lineHeight: 1.72, maxLines: 4
            }), gap: 0
          });
        }
        stack(ctx, R, parts, cx, ay + ah + (H - ay - ah) * 0.5, lt, 0.6, out);
      }
    },

    /* ══ Bố cục phần ẢNH — tấm 4 của bộ ảnh mẫu ═════════════════════════════
       Bên trái một Ô CHỮ VIỀN VÀNG ghi "Kỷ niệm đôi ta"; bên phải là lưới ảnh có khung vàng.
       Tiêu đề CHỈ hiện ở phần ảnh ĐẦU TIÊN — slide có thể có cả chục phần ảnh, lặp tiêu đề ở từng phần
       vừa nhàm vừa ăn mất một phần ba khung. */
    layouts: (function () {
      function panel(ctx, R, s, lt, dur, out, box, cells) {
        var u = R.u;
        var ins = u * (R.portrait ? 0.8 : 1);
        for (var i = 0; i < cells.length && i < s.slots.length; i++) {
          var c = cells[i];
          var x = box.x + c[0] * box.w + ins;
          var y = box.y + c[1] * box.h + ins;
          var w = c[2] * box.w - ins * 2;
          var h = c[3] * box.h - ins * 2;
          var e = K.enter(lt, 0.12 + i * 0.13, 1.4);
          var slot = s.slots[i];
          var a = K.clamp01(e * out);
          if (a <= 0.004) continue;
          var img = R.image(slot.file);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          /* ⚠️ CẢNH PHẦN ẢNH KHÔNG CÓ `s.index` — lấy hạt giống từ slot.index. Dùng s.index thì ra NaN,
             kenBurns trả toạ độ NaN, drawImage im lặng không vẽ gì, ô ảnh trắng trơn mà chẳng báo lỗi. */
          if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns((slot.index || 0) * 7 + i, lt, dur, 0.08));
          else K.drawBlank(ctx, R, x, y, w, h, slot);
          ctx.restore();
          ctx.restore();
          ctx.globalAlpha = 1;
          var gi = Math.min(w, h) * 0.07;
          goldFrame(ctx, R, x + gi, y + gi, w - gi * 2, h - gi * 2, a * 0.9, true);
        }
      }

      /** Ô chữ viền vàng bên trái: "Kỷ niệm đôi ta" */
      function titleBox(ctx, R, zone, lt, out) {
        var u = R.u;
        var P = R.portrait;
        var e = K.enter(lt, 0.3, 1.4);
        if (e * out <= 0.01) return;
        goldFrame(ctx, R, zone.x, zone.y, zone.w, zone.h, e * out, true);
        var cx = zone.x + zone.w / 2;
        var tw = zone.w * 0.84;
        var parts = [];
        parts.push({ layer: scriptTitle(R, 'Kỷ niệm', u * (P ? 4.4 : 5.2), tw), gap: u * 0.2 });
        parts.push({ layer: scriptTitle(R, 'đôi ta', u * (P ? 4.4 : 5.2), tw), gap: 0 });
        stack(ctx, R, parts, cx, zone.y + zone.h / 2, lt, 0.5, out);
      }

      function make(cells) {
        return function (ctx, R, s, lt, dur) {
          var u = R.u;
          var P = R.portrait;
          var W = R.W;
          var H = R.H;
          var out = K.leave(lt, dur, 0.9);
          /* Nhận ra phần ảnh ĐẦU bằng ô ảnh số 0 — cảnh phần ảnh không có trường `index`. */
          var dau = !!(s.slots && s.slots[0] && s.slots[0].index === 0);
          if (dau) {
            var pad = u * (P ? 2.2 : 3);
            if (P) {
              // khổ dọc: ảnh trên, ô chữ dưới
              var bh = H * 0.24;
              panel(ctx, R, s, lt, dur, out, { x: 0, y: 0, w: W, h: H - bh - pad }, cells);
              titleBox(ctx, R, { x: pad * 1.6, y: H - bh, w: W - pad * 3.2, h: bh - pad }, lt, out);
              cornerFlora(ctx, R, { x: pad, y: H - bh, w: W - pad * 2, h: bh }, K.enter(lt, 0.4, 1.6) * out * 0.5, R.clock);
              return;
            }
            var bw = W * 0.34;
            panel(ctx, R, s, lt, dur, out, { x: bw, y: 0, w: W - bw, h: H }, cells);
            titleBox(ctx, R, { x: pad * 1.4, y: H * 0.3, w: bw - pad * 2.8, h: H * 0.4 }, lt, out);
            cornerFlora(ctx, R, { x: pad, y: pad, w: bw - pad * 2, h: H - pad * 2 }, K.enter(lt, 0.4, 1.6) * out * 0.55, R.clock);
            return;
          }
          panel(ctx, R, s, lt, dur, out, { x: 0, y: 0, w: W, h: H }, cells);
        };
      }

      return {
        // [x, y, w, h] theo tỉ lệ của vùng ảnh
        single: make([[0, 0, 1, 1]]),
        full: make([[0, 0, 1, 1]]),
        pair: make([[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]),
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
