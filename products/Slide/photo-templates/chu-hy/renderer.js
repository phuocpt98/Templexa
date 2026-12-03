/*
 * Mẫu slide ảnh cưới "Chữ Hỷ truyền thống" (chu-hy) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu slide ảnh
 * 2026-11-04). Nền (đỏ son hoa văn trám, khung viền vàng, huy hiệu 囍 ở giữa mép trên, hai đèn lồng, cánh hoa rơi) + chuyển
 * cảnh (chữ Hỷ loé sáng, vòng kim tuyến toả ra) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Nền đỏ son (tối vừa): viền ảnh phát quang vàng kim. Bảy bố cục lấy ĐỒ CƯỚI HỎI TRUYỀN THỐNG làm ý chính:
 *   huy-hieu     1 ảnh  ảnh tròn trong huy hiệu vàng: vành hạt cườm + hồi văn xoay chậm, tua đỏ hai bên + tên đôi
 *   cua-so-tron  1 ảnh  cửa sổ tròn (nguyệt môn) giữa tấm song gỗ sơn son mắt cáo, ô tròn mở rộng dần lộ ảnh
 *   quat-do      2 ảnh  đôi quạt giấy đỏ xoè ra, ảnh là mặt giấy, nan gỗ dưới, viền vàng (khổ dọc: trên dưới)
 *   den-long     3 ảnh  ba đèn lồng cung đình đỏ, ảnh trong thân đèn, chóp vàng + tua; đèn giữa treo dưới huy hiệu nền
 *   hoi-van      4 ảnh  bốn khung vuông viền vàng, bốn góc móc hồi văn chữ vạn
 *   li-xi        5 ảnh  năm bao lì xì đỏ viền vàng, nắp gập + dấu hoa mai, ảnh trong ô cửa sổ thân bao
 *   o-may        6 ảnh  sáu ô khung góc lõm viền vàng kép, xoắn mây ở bốn góc
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Huy hiệu chữ 囍 đã có sẵn ở nền (giữa mép trên) — bố cục chừa khoảng đó, KHÔNG dựng lại chữ 囍 chìm sau ảnh (user từng bỏ).
 * ⚠️ Quạt xoè / đèn đung đưa chỉ xoay HÌNH CẮT; ảnh vẫn drawCover trong hộp đứng thẳng nên mặt người không nghiêng.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '244, 207, 120';
  var CAM = '255, 150, 70';
  var KEM = '255, 242, 214';

  /** Gradient vàng kim dọc theo đoạn (x0, y0) → (x1, y1), cùng bảng màu với khung viền của nền. */
  function vang(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#fff3c6');
    g.addColorStop(0.32, '#f2c768');
    g.addColorStop(0.68, '#b97b27');
    g.addColorStop(1, '#f5d98c');
    return g;
  }

  /**
   * Như S.anh nhưng lấy phần TRÊN của ảnh khi hộp bè ngang (quạt, khung mây): ảnh dọc cắt giữa sẽ mất đỉnh đầu, nên dời
   * khung cắt lên trên (mặt người thường ở 35–45% chiều cao ảnh).
   */
  function anhTren(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) {
      var kb = K.kenBurns(slot.index, lt, dur, 0.05);
      kb.py = kb.py * 0.3 - 0.45;
      K.drawCover(ctx, img, x, y, w, h, kb);
    } else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  /* ── Chi tiết trang trí ──────────────────────────────────────────────── */

  /** Tua đỏ: nút vàng + chùm sợi đỏ thòng xuống dài `dai`, đuôi tua lắc chậm. */
  function tua(ctx, R, x, y, dai, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var lac = Math.sin(lt * 1.2 + seed) * dai * 0.06;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#c4161c';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = -3; i <= 3; i++) {
      ctx.moveTo(x + i * u * 0.1, y + u * 0.9);
      ctx.quadraticCurveTo(x + i * u * 0.16, y + dai * 0.6, x + i * u * 0.24 + lac, y + dai);
    }
    ctx.stroke();
    ctx.fillStyle = vang(ctx, x - u, y, x + u, y + u * 1.6);
    ctx.beginPath();
    ctx.arc(x, y + u * 0.4, u * 0.55, 0, TAU);
    ctx.fill();
    ctx.fillRect(x - u * 0.45, y + u * 0.9, u * 0.9, u * 0.5);
    ctx.restore();
  }

  /** Móc hồi văn (chữ vạn vuông) ở góc (x, y), cạnh s, quay vào trong theo hướng (sx, sy) = ±1. */
  function hoiVan(ctx, x, y, s, sx, sy) {
    var q = s / 4;
    var p = [[0, 4], [0, 0], [4, 0], [4, 3], [1, 3], [1, 1], [3, 1], [3, 2], [2, 2]];
    ctx.moveTo(x + p[0][0] * q * sx, y + p[0][1] * q * sy);
    for (var i = 1; i < p.length; i++) ctx.lineTo(x + p[i][0] * q * sx, y + p[i][1] * q * sy);
  }

  /** Xoắn mây nhỏ (đường xoắn ốc) tâm (x, y), bán kính r, chiều cuộn `c` = ±1. */
  function xoanMay(ctx, x, y, r, c) {
    ctx.moveTo(x + r, y);
    for (var k = 1; k <= 18; k++) {
      var g = k / 18 * TAU * 1.1;
      var rr = r * (1 - k / 22);
      ctx.lineTo(x + Math.cos(g * c) * rr, y + Math.sin(g * c) * rr);
    }
  }

  /** Hoa mai năm cánh vàng (dấu niêm trên nắp bao lì xì). */
  function hoaMai(ctx, x, y, r) {
    for (var i = 0; i < 5; i++) {
      var g = -Math.PI / 2 + i * TAU / 5;
      ctx.moveTo(x + Math.cos(g) * r * 0.55 + r * 0.42, y + Math.sin(g) * r * 0.55);
      ctx.arc(x + Math.cos(g) * r * 0.55, y + Math.sin(g) * r * 0.55, r * 0.42, 0, TAU);
    }
  }

  /** Tên đôi trên một lớp nệm đỏ thẫm (nền hoa văn trám + cánh hoa rơi dày, không lót thì chữ lẫn). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var rx = R.portrait ? R.W * 0.46 : R.W * 0.28;
      var ry = R.u * 4;
      ctx.save();
      ctx.globalAlpha = en;
      ctx.translate(x, y);
      ctx.scale(rx / ry, 1);
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      rg.addColorStop(0, 'rgba(70, 4, 8, .82)');
      rg.addColorStop(0.6, 'rgba(70, 4, 8, .55)');
      rg.addColorStop(1, 'rgba(70, 4, 8, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /* ── Vật thể khung ───────────────────────────────────────────────────── */

  /** Huy hiệu: ảnh tròn bán kính r, vành vàng dày (hạt cườm + vạch xoay chậm). */
  function huyHieu(ctx, R, slot, cx, cy, r, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var day = r * 0.15;
    S.quang(ctx, R, cx, cy, r * 2.6, a * 0.8);
    ctx.save();
    ctx.globalAlpha = a;
    // vành vàng
    ctx.beginPath();
    ctx.arc(cx, cy, r + day, 0, TAU);
    ctx.arc(cx, cy, r, 0, TAU, true);
    ctx.fillStyle = vang(ctx, cx - r, cy - r, cx + r, cy + r);
    ctx.fill();
    // rãnh đỏ giữa vành + hạt cườm vàng sáng chạy vòng
    ctx.beginPath();
    ctx.arc(cx, cy, r + day * 0.5, 0, TAU);
    ctx.strokeStyle = 'rgba(150, 20, 24, .85)';
    ctx.lineWidth = day * 0.42;
    ctx.stroke();
    var n = Math.max(24, Math.round((r + day * 0.5) * TAU / (u * 1.5)));
    var xoay = lt * 0.06 + seed;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var g = xoay + i * TAU / n;
      var bx = cx + Math.cos(g) * (r + day * 0.5);
      var by = cy + Math.sin(g) * (r + day * 0.5);
      ctx.moveTo(bx + day * 0.13, by);
      ctx.arc(bx, by, day * 0.13, 0, TAU);
    }
    ctx.fill();
    // vạch chia ngoài cùng (răng cưa nhỏ) xoay ngược
    ctx.beginPath();
    var m = n * 2;
    for (var j = 0; j < m; j++) {
      var h = -lt * 0.04 + j * TAU / m;
      ctx.moveTo(cx + Math.cos(h) * (r + day), cy + Math.sin(h) * (r + day));
      ctx.lineTo(cx + Math.cos(h) * (r + day * 1.28), cy + Math.sin(h) * (r + day * 1.28));
    }
    ctx.strokeStyle = 'rgba(' + VANG + ', .8)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    ctx.restore();
    S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
    S.vien(ctx, R, S.tron(cx, cy, r + day * 1.3), a * 0.7, 0.8);
  }

  /**
   * Quạt giấy xoè: chốt quạt (px, py), mặt giấy từ bán kính r0 tới r1, nửa góc xoè `nua` (đang mở: mo 0..1), nghiêng
   * `nghieng`. Hộp ảnh cố định theo hình quạt mở hết (không phóng to thu nhỏ khi đang xoè).
   */
  function quat(ctx, R, slot, px, py, r0, r1, nua, nghieng, mo, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var hn = nua * (0.12 + 0.88 * mo);
    var g0 = -Math.PI / 2 + nghieng - hn;
    var g1 = -Math.PI / 2 + nghieng + hn;
    var hinh = S.quat(px, py, r0, r1, g0, g1);
    // hộp bao của quạt mở hết (đứng thẳng)
    var bw = r1 * Math.sin(nua) * 2;
    var bx = px + Math.sin(nghieng) * r1 * 0.55 - bw / 2;
    var by = py - r1;
    var bh = r1 - r0 * Math.cos(nua) * 0.6;
    // nan gỗ dưới mặt giấy (từ chốt ra r0)
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.beginPath();
    var nan = 15;
    for (var i = 0; i <= nan; i++) {
      var g = g0 + (g1 - g0) * i / nan;
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(g) * r0 * 1.04, py + Math.sin(g) * r0 * 1.04);
    }
    ctx.strokeStyle = '#4a1608';
    ctx.lineWidth = Math.max(2, u * 0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(' + VANG + ', .75)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    ctx.restore();
    S.quang(ctx, R, px, py - r1 * 0.55, r1 * 1.3, a * 0.6);
    // giấy đỏ lót sau ảnh (lộ ra ở mép khi ảnh vào chậm)
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    hinh(ctx);
    ctx.fillStyle = '#9c1218';
    ctx.fill();
    ctx.restore();
    anhTren(ctx, R, slot, hinh, bx, by, bw, bh, lt, dur, a * K.smooth(mo * 1.4 - 0.2));
    // nếp gấp mờ ở mép ngoài (chỉ trong dải viền ngoài, không chạy qua mặt người)
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(px, py, r1, g0, g1);
    ctx.arc(px, py, r1 - u * 1.3, g1, g0, true);
    ctx.closePath();
    ctx.fillStyle = 'rgba(156, 18, 24, .92)';
    ctx.fill();
    ctx.beginPath();
    for (var k = 0; k <= nan; k++) {
      var gk = g0 + (g1 - g0) * k / nan;
      ctx.moveTo(px + Math.cos(gk) * (r1 - u * 1.3), py + Math.sin(gk) * (r1 - u * 1.3));
      ctx.lineTo(px + Math.cos(gk) * r1, py + Math.sin(gk) * r1);
    }
    ctx.strokeStyle = 'rgba(' + VANG + ', .7)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    ctx.restore();
    S.vien(ctx, R, hinh, a, 0.8);
    // chốt quạt + tua
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = vang(ctx, px - u, py - u, px + u, py + u);
    ctx.beginPath();
    ctx.arc(px, py, u * 0.8, 0, TAU);
    ctx.fill();
    ctx.restore();
    tua(ctx, R, px, py + u * 0.4, u * 5, lt, a, seed);
  }

  /** Đèn lồng cung đình: thân bầu dục w × h tâm (cx, cy), treo ở móc (cx, moc), chóp vàng hai đầu, gân mờ ở mép, tua đỏ. */
  function denLong(ctx, R, slot, cx, moc, cy, w, h, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var goc = Math.sin(lt * 0.8 + seed * 1.9) * 0.018;
    var y0 = cy - h / 2;
    var y1 = cy + h / 2;
    var capW = w * 0.42;
    var capH = Math.max(u * 1.1, h * 0.06);
    var hinh = function (g) { g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); };
    ctx.save();
    ctx.translate(cx, moc);
    ctx.rotate(goc);
    ctx.translate(-cx, -moc);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(' + VANG + ', .85)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.beginPath();
    ctx.moveTo(cx, moc);
    ctx.lineTo(cx, y0 - capH * 0.6);
    ctx.stroke();
    ctx.restore();
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.2, a * 0.85);
    S.anh(ctx, R, slot, hinh, cx - w / 2, y0, w, h, lt, dur, a);
    // lụa đỏ ngả ra mép + gân dọc (chỉ thấy rõ ở hai rìa, giữa trong để ảnh rõ)
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(w / h, 1);
    var rg = ctx.createRadialGradient(0, 0, h * 0.28, 0, 0, h * 0.5);
    rg.addColorStop(0, 'rgba(200, 20, 26, 0)');
    rg.addColorStop(0.78, 'rgba(200, 20, 26, .12)');
    rg.addColorStop(1, 'rgba(160, 12, 18, .9)');
    ctx.fillStyle = rg;
    ctx.fillRect(-h / 2, -h / 2, h, h);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(255, 210, 140, .35)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.beginPath();
    [0.78, 0.92].forEach(function (k) {
      ctx.moveTo(cx, y0);
      ctx.ellipse(cx, cy, w / 2 * k, h / 2, 0, -Math.PI / 2, Math.PI / 2);
      ctx.moveTo(cx, y0);
      ctx.ellipse(cx, cy, w / 2 * k, h / 2, 0, -Math.PI / 2, Math.PI / 2, true);
    });
    ctx.stroke();
    ctx.restore();
    S.vien(ctx, R, hinh, a, 0.8);
    ctx.save();
    ctx.globalAlpha = a;
    [y0, y1].forEach(function (yy) {
      ctx.fillStyle = vang(ctx, cx - capW / 2, yy - capH / 2, cx + capW / 2, yy + capH / 2);
      K.roundRectPath(ctx, cx - capW / 2, yy - capH / 2, capW, capH, capH * 0.35);
      ctx.fill();
      ctx.fillStyle = 'rgba(150, 20, 24, .8)';
      ctx.fillRect(cx - capW / 2, yy - capH * 0.08, capW, capH * 0.16);
    });
    ctx.restore();
    tua(ctx, R, cx, y1 + capH * 0.4, h * 0.16, lt, a, seed);
    ctx.restore();
  }

  /** Khung chữ nhật góc lõm (khung mây): góc lõm bán kính c. */
  function gocLom(x, y, w, h, c) {
    return function (g) {
      g.moveTo(x + c, y);
      g.lineTo(x + w - c, y);
      g.arc(x + w, y, c, Math.PI, Math.PI / 2, true);
      g.lineTo(x + w, y + h - c);
      g.arc(x + w, y + h, c, -Math.PI / 2, -Math.PI, true);
      g.lineTo(x + c, y + h);
      g.arc(x, y + h, c, 0, -Math.PI / 2, true);
      g.lineTo(x, y + c);
      g.arc(x, y, c, Math.PI / 2, 0, true);
      g.closePath();
    };
  }

  /** Bao lì xì: thân đỏ x, y, w × h, nắp gập tam giác + dấu hoa mai, ảnh trong ô cửa sổ thân bao. */
  function liXi(ctx, R, slot, x, y, w, h, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var nap = w * 0.36;
    S.quang(ctx, R, x + w / 2, y + h / 2, h * 1.05, a * 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    var gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#d8222a');
    gr.addColorStop(1, '#8e0c14');
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, x, y, w, h, u * 0.6);
    ctx.fill();
    ctx.strokeStyle = vang(ctx, x, y, x + w, y + h);
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.stroke();
    ctx.restore();
    var ox = x + w * 0.09;
    var oy = y + nap + u * 0.9;
    var ow = w * 0.82;
    var oh = y + h - u * 1.2 - oy;
    var hinh = function (g) { K.roundRectPath(g, ox, oy, ow, oh, u * 0.5); };
    S.anh(ctx, R, slot, hinh, ox, oy, ow, oh, lt, dur, a);
    S.vien(ctx, R, hinh, a * 0.8, 0.55);
    // nắp gập + dấu hoa mai
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(x + u * 0.2, y + u * 0.2);
    ctx.lineTo(x + w - u * 0.2, y + u * 0.2);
    ctx.lineTo(x + w / 2, y + nap);
    ctx.closePath();
    ctx.fillStyle = '#b5141c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + VANG + ', .9)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + nap, u * 1.5, 0, TAU);
    ctx.fillStyle = vang(ctx, x + w / 2 - u * 1.5, y + nap - u * 1.5, x + w / 2 + u * 1.5, y + nap + u * 1.5);
    ctx.fill();
    ctx.beginPath();
    hoaMai(ctx, x + w / 2, y + nap, u * 1.05);
    ctx.fillStyle = '#b5141c';
    ctx.fill();
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* HUY HIỆU: ảnh tròn trong huy hiệu vàng (vành hạt cườm xoay chậm), tua đỏ hai bên, tên đôi dưới. */
    'huy-hieu': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.34 : H * 0.26;
      var cx = W / 2;
      var cy = P ? H * 0.43 : H * 0.55;
      var k = 0.9 + 0.1 * K.easeOut((lt - 0.2) / 1.2);
      huyHieu(ctx, R, s.slots[0], cx, cy, r * k, lt, dur, a, s.slots[0].index);
      tua(ctx, R, cx - r * 1.12, cy + r * 0.4, r * 0.5, lt, a, 1);
      tua(ctx, R, cx + r * 1.12, cy + r * 0.4, r * 0.5, lt, a, 2);
      S.saoVien(ctx, R, cx, cy, r * 1.35, r * 1.3, lt, 5, a * 0.8, 7);
      tenNem(ctx, R, W / 2, H * (P ? 0.76 : 0.915), lt, dur, 1.4);
    },

    /* CỬA SỔ TRÒN: tấm song gỗ sơn son mắt cáo, giữa là ô cửa tròn (nguyệt môn) mở rộng dần lộ ảnh. */
    'cua-so-tron': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var pw = P ? W * 0.84 : W * 0.5;
      var ph = P ? H * 0.54 : H * 0.64;
      var cx = W / 2;
      var cy = P ? H * 0.5 : H * 0.6;
      var px = cx - pw / 2;
      var py = cy - ph / 2;
      var r = P ? W * 0.36 : H * 0.28;
      var mo = 0.55 + 0.45 * K.easeOut((lt - 0.25) / 1.4);
      var rr = r * mo;
      if (a <= 0.01) return;
      S.quang(ctx, R, cx, cy, Math.max(pw, ph) * 1.1, a * 0.6);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, rr), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      // tấm song: hình chữ nhật trừ ô tròn (evenodd), mắt cáo chéo
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.arc(cx, cy, rr, 0, TAU);
      ctx.clip('evenodd');
      ctx.fillStyle = '#5c0a10';
      ctx.fillRect(px, py, pw, ph);
      ctx.beginPath();
      var b = u * 2.4;
      for (var d = -ph; d < pw + ph; d += b) {
        ctx.moveTo(px + d, py);
        ctx.lineTo(px + d - ph, py + ph);
        ctx.moveTo(px + d - ph, py);
        ctx.lineTo(px + d, py + ph);
      }
      ctx.strokeStyle = '#b8323a';
      ctx.lineWidth = Math.max(2, u * 0.42);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + VANG + ', .45)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.restore();
      // khung gỗ ngoài + viền vàng vành ô tròn
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#7a1218';
      ctx.lineWidth = u * 1.4;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = vang(ctx, px, py, px + pw, py + ph);
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      ctx.strokeRect(px - u * 0.7, py - u * 0.7, pw + u * 1.4, ph + u * 1.4);
      ctx.strokeRect(px + u * 0.7, py + u * 0.7, pw - u * 1.4, ph - u * 1.4);
      ctx.beginPath();
      ctx.arc(cx, cy, rr + u * 0.5, 0, TAU);
      ctx.lineWidth = u * 1.0;
      ctx.stroke();
      // hồi văn bốn góc tấm song
      ctx.beginPath();
      var q = u * 3;
      hoiVan(ctx, px + u * 1.6, py + u * 1.6, q, 1, 1);
      hoiVan(ctx, px + pw - u * 1.6, py + u * 1.6, q, -1, 1);
      hoiVan(ctx, px + u * 1.6, py + ph - u * 1.6, q, 1, -1);
      hoiVan(ctx, px + pw - u * 1.6, py + ph - u * 1.6, q, -1, -1);
      ctx.lineWidth = Math.max(1.5, u * 0.34);
      ctx.stroke();
      ctx.restore();
      S.vien(ctx, R, S.tron(cx, cy, rr + u), a * 0.8, 0.7);
      tua(ctx, R, px + pw * 0.12, py + ph + u * 0.7, u * 4.5, lt, a, 3);
      tua(ctx, R, px + pw * 0.88, py + ph + u * 0.7, u * 4.5, lt, a, 4);
    },

    /* QUẠT ĐỎ: hai quạt giấy đỏ xoè ra (nghiêng ra hai bên), ảnh là mặt giấy; khổ dọc hai quạt trên dưới. */
    'quat-do': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        var mo = K.easeInOut((lt - 0.3 - i * 0.25) / 1.3);
        if (P) {
          var r1p = W * 0.52;
          quat(ctx, R, slot, W / 2, H * (i ? 0.885 : 0.49), r1p * 0.3, r1p, 0.88, 0, mo, lt, dur, a, i);
        } else {
          var r1 = H * 0.5;
          quat(ctx, R, slot, W * (i ? 0.72 : 0.28), H * 0.86, r1 * 0.3, r1, 0.86, (i ? 1 : -1) * 0.1, mo, lt, dur, a, i);
        }
      });
    },

    /* ĐÈN LỒNG: ba đèn lồng cung đình, ảnh trong thân đèn; đèn giữa treo ngay dưới huy hiệu của nền. */
    'den-long': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.15);
        var w;
        var h;
        var cx;
        var cy;
        var moc;
        if (P) {
          w = W * 0.41;
          h = H * 0.265;
          cx = i === 2 ? W / 2 : W * (i ? 0.735 : 0.265);
          cy = i === 2 ? H * 0.7 : H * 0.37;
          moc = i === 2 ? H * 0.51 : H * 0.14;
        } else {
          w = W * 0.21;
          h = H * 0.5;
          cx = W * (0.21 + i * 0.29);
          cy = H * (i === 1 ? 0.6 : 0.56);
          moc = i === 1 ? H * 0.25 : H * 0.03;
        }
        denLong(ctx, R, slot, cx, moc, cy, w, h, lt, dur, a, slot.index + i);
      });
    },

    /* HỒI VĂN: bốn khung vuông viền vàng, bốn góc móc hồi văn chữ vạn (khổ dọc 2 × 2). */
    'hoi-van': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.13);
        var w = P ? W * 0.34 : W * 0.185;
        var cx = P ? W * (i % 2 ? 0.73 : 0.27) : W * (0.14 + i * 0.24);
        var cy = P ? H * (i < 2 ? 0.37 : 0.64) : H * (0.58 + (i % 2 ? 0.035 : -0.035));
        cy += (1 - K.easeOut((lt - 0.2 - i * 0.13) / 1)) * u * 2;
        var x = cx - w / 2;
        var y = cy - w / 2;
        S.khung(ctx, R, slot, function (g) { g.rect(x, y, w, w); }, x, y, w, w, lt, dur, a, 0.6);
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = vang(ctx, x, y, x + w, y + w);
        ctx.lineWidth = Math.max(1.5, u * 0.3);
        var o = u * 0.9;
        ctx.strokeRect(x - o, y - o, w + o * 2, w + o * 2);
        ctx.lineCap = 'square';
        ctx.lineWidth = Math.max(2, u * 0.4);
        ctx.beginPath();
        var q = w * 0.17;
        hoiVan(ctx, x - o * 2.2, y - o * 2.2, q, 1, 1);
        hoiVan(ctx, x + w + o * 2.2, y - o * 2.2, q, -1, 1);
        hoiVan(ctx, x - o * 2.2, y + w + o * 2.2, q, 1, -1);
        hoiVan(ctx, x + w + o * 2.2, y + w + o * 2.2, q, -1, -1);
        ctx.stroke();
        ctx.restore();
      });
    },

    /* LÌ XÌ: năm bao lì xì đỏ viền vàng trồi lên lần lượt, ảnh trong ô cửa thân bao (khổ dọc: 2 trên, 3 dưới). */
    'li-xi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.12);
        var w = P ? W * 0.29 : W * 0.16;
        var h = w * 1.5;
        var cx;
        var cy;
        if (P) {
          cx = i < 2 ? W * (i ? 0.66 : 0.34) : W * (0.18 + (i - 2) * 0.32);
          cy = i < 2 ? H * 0.34 : H * 0.66;
        } else {
          cx = W * (0.14 + i * 0.18);
          cy = H * (0.6 + Math.abs(i - 2) * 0.03);
        }
        cy += (1 - K.easeOut((lt - 0.15 - i * 0.12) / 1.1)) * u * 4 + Math.sin(lt * 0.8 + i * 1.3) * u * 0.25;
        liXi(ctx, R, slot, cx - w / 2, cy - h / 2, w, h, lt, dur, a);
      });
    },

    /* KHUNG MÂY: sáu ô khung góc lõm viền vàng kép, xoắn mây ở bốn góc (ngang 3 × 2, dọc 2 × 3). */
    'o-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.1);
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.37 : W * 0.22;
        var h = P ? H * 0.17 : H * 0.28;
        var cx = P ? W * (cot ? 0.72 : 0.28) : W * (0.215 + cot * 0.285);
        var cy = P ? H * (0.31 + hang * 0.215) : H * (0.44 + hang * 0.335);
        var x = cx - w / 2;
        var y = cy - h / 2;
        var c = u * 2;
        var hinh = gocLom(x, y, w, h, c);
        S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.15, a * 0.7);
        anhTren(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
        S.vien(ctx, R, hinh, a, 0.6);
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = vang(ctx, x, y, x + w, y + h);
        ctx.lineWidth = Math.max(1, u * 0.2);
        ctx.beginPath();
        gocLom(x - u * 0.8, y - u * 0.8, w + u * 1.6, h + u * 1.6, c + u * 0.8)(ctx);
        ctx.stroke();
        ctx.beginPath();
        var m = u * 1.1;
        xoanMay(ctx, x - u * 0.2, y - u * 0.2, m, 1);
        xoanMay(ctx, x + w + u * 0.2, y - u * 0.2, m, -1);
        xoanMay(ctx, x - u * 0.2, y + h + u * 0.2, m, -1);
        xoanMay(ctx, x + w + u * 0.2, y + h + u * 0.2, m, 1);
        ctx.lineWidth = Math.max(1.5, u * 0.26);
        ctx.stroke();
        ctx.restore();
      });
    }
  };

  S.dinh('chu-hy', {
    effect: 'chu-hy',
    mau: [VANG, CAM, KEM],
    nen: ['#8e1418', '#7a0e12', '#5c0a0e'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff2d6',
      inkSoft: '#f8e0a6',
      accent: '#f4cf78',
      accentDeep: '#ffe2a0',
      line: '244, 207, 120',
      metal: [[0, '#fff3c6'], [0.32, '#f2c768'], [0.68, '#c8892e'], [1, '#f5d98c']],
      shine: '255, 240, 200',
      textGlow: 'rgba(255, 170, 60, .4)',
      textHalo: 'rgba(80, 4, 8, .9)',
      paper: '#7a1016',
      paperStroke: 'rgba(244, 207, 120, .6)',
      printRadius: 0.4,
      blank: '#6e0e14',
      blankLine: '244, 207, 120',
      blankText: '255, 236, 200',
      blankLabel: '248, 224, 166',
      shadow: 'rgba(40, 0, 4, .8)',
      shadowAlpha: 0.55,
      portraitShadowAlpha: 0.55,
      mark: 'heart',
      portrait: 'circle',
      vignette: '40, 2, 6',
      wash: '90, 8, 12'
    }
  });
})(window);
