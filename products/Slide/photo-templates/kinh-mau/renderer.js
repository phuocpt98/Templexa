/*
 * Mẫu slide ảnh cưới "Kính Màu Thánh Đường" (kinh-mau) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (lòng thánh đường tối, cửa sổ hoa hồng kính màu, tia nắng) + chuyển cảnh (kính vạn hoa: ô kính bừng sáng xoắn ốc,
 * vành xoay ngược chiều) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy CỬA SỔ KÍNH MÀU GOTHIC làm ý chính: ảnh là ô kính TRONG, rõ (không phủ màu), viền quanh là dải kính màu
 * hồng ngọc / lam ngọc / lục bảo / hổ phách ghép chì, ngoài cùng là khung đá chạm; kính thở sáng chậm.
 *   vom-nhon    1 ảnh  ảnh trong ô cửa vòm nhọn gothic lớn, dải kính ô trám quanh, khung đá; tên đôi trên bảng đá dưới
 *   hoa-hong    1 ảnh  ảnh tròn là tâm cửa sổ hoa hồng: vành 12 cánh kính nhọn + 12 ô tròn, vành xoay rất chậm
 *   doi-lancet  2 ảnh  đôi ô kính lancet cao song song, ô tròn hoa sáu cánh giữa hai đỉnh vòm
 *   ba-trefoil  3 ảnh  ba ô cửa đầu vòm ba thuỳ (giữa cao hơn); khổ dọc một trên hai dưới
 *   bon-thuy    4 ảnh  bốn ô kính tròn xếp chéo quanh một bông hồng kính nhỏ, nối nhau bằng vành đá
 *   nam-o       5 ảnh  năm ô lancet bậc thang (giữa cao nhất) như cửa sổ năm ô nhà thờ; khổ dọc hai trên ba dưới
 *   sau-canh    6 ảnh  sáu ô kính tròn quanh tâm hoa hồng kính, nan đá toả ra, cả vòng lắc rất khẽ
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Khung kính (đá + dải kính + chì) vẽ sẵn một lần thành ảnh có lỗ trong suốt đúng hình ô ảnh (bộ đệm theo cỡ); mỗi khung
 *    chỉ drawImage khung + một lớp kính cộng sáng mờ phập phồng. Ảnh vẽ TRƯỚC, nằm dưới lỗ — không bị kính phủ màu.
 * ⚠️ Đầu vòm nhọn: mặt người ở ~40% chiều cao hộp ảnh vẫn nằm trong phần thân đủ rộng (đỉnh nhọn ≤ 0,87 bề ngang).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var HO_PHACH = '255, 196, 110';
  var HONG_NGOC = '226, 64, 104';
  var KEM = '255, 242, 222';
  // sắc kính: hồng ngọc, lam ngọc, lục bảo, hổ phách, tím, lam nhạt
  var KINH = [[200, 30, 60], [34, 74, 186], [24, 140, 98], [232, 156, 40], [120, 50, 168], [60, 130, 210]];
  var CHI = '#140c12';

  /* ───────────── hình ô cửa (không tự beginPath — ghép được nhiều hình trong một path) ───────────── */

  /** Vòm nhọn gothic trong hộp tâm (cx, cy) cỡ w × h: hai cung bán kính w gặp nhau ở đỉnh. */
  function vomNhon(g, cx, cy, w, h) {
    var x0 = cx - w / 2;
    var x1 = cx + w / 2;
    var y1 = cy + h / 2;
    var ys = cy - h / 2 + w * 0.866;
    g.moveTo(x0, y1);
    g.lineTo(x0, ys);
    g.arc(x1, ys, w, PI, PI * 4 / 3);
    g.arc(x0, ys, w, -PI / 3, 0);
    g.lineTo(x1, y1);
    g.closePath();
  }

  /** Giao điểm PHÍA TRÊN của hai đường tròn (dùng dựng vòm ba thuỳ). */
  function giao(x1, y1, r1, x2, y2, r2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var d = Math.hypot(dx, dy);
    var a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    var h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    var mx = x1 + dx * a / d;
    var my = y1 + dy * a / d;
    var p1 = [mx + h * dy / d, my - h * dx / d];
    var p2 = [mx - h * dy / d, my + h * dx / d];
    return p1[1] < p2[1] ? p1 : p2;
  }

  /** Đầu vòm BA THUỲ (cusped trefoil): thân chữ nhật + hai thuỳ bên nhỏ + thuỳ giữa lớn cao hơn, mũi nhọn giữa thuỳ. */
  function baThuy(g, cx, cy, w, h) {
    var x0 = cx - w / 2;
    var x1 = cx + w / 2;
    var y1 = cy + h / 2;
    var ys = cy - h / 2 + w * 0.5;
    var r1 = w * 0.24;
    var r2 = w * 0.3;
    var c1 = [x0 + r1, ys];
    var c2 = [cx, ys - w * 0.2];
    var c3 = [x1 - r1, ys];
    var p = giao(c1[0], c1[1], r1, c2[0], c2[1], r2);
    var q = giao(c2[0], c2[1], r2, c3[0], c3[1], r1);
    g.moveTo(x0, y1);
    g.lineTo(x0, ys);
    g.arc(c1[0], c1[1], r1, PI, Math.atan2(p[1] - c1[1], p[0] - c1[0]) + TAU);
    g.arc(c2[0], c2[1], r2, Math.atan2(p[1] - c2[1], p[0] - c2[0]), Math.atan2(q[1] - c2[1], q[0] - c2[0]));
    g.arc(c3[0], c3[1], r1, Math.atan2(q[1] - c3[1], q[0] - c3[0]) + TAU, TAU);
    g.lineTo(x1, y1);
    g.closePath();
  }

  function tronHinh(g, cx, cy, w, h) {
    g.moveTo(cx + w / 2, cy);
    g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU);
    g.closePath();
  }

  /** Đóng gói một hình (g, cx, cy, w, h) thành veHinh cho S.anh / S.vien. */
  function hinh(f, cx, cy, w, h) {
    return function (g) { f(g, cx, cy, w, h); };
  }

  /* ───────────── kính ───────────── */

  function rgb(c, k, a) {
    return 'rgba(' + Math.round(Math.min(255, c[0] * k)) + ', ' + Math.round(Math.min(255, c[1] * k)) + ', ' + Math.round(Math.min(255, c[2] * k)) + ', ' + a + ')';
  }

  /** Tô một ô kính theo path hiện tại: sáng ở quầng lệch tâm, sẫm ở mép (kính thổi không đều). */
  function toKinh(g, c, x, y, r, seed) {
    var ox = (K.hash(seed) - 0.5) * r * 0.8;
    var oy = (K.hash(seed + 3.3) - 0.5) * r * 0.8;
    var gr = g.createRadialGradient(x + ox, y + oy, 0, x, y, r * 1.2);
    var k = 0.85 + 0.35 * K.hash(seed + 7.1);
    gr.addColorStop(0, rgb(c, 1.55 * k, 0.97));
    gr.addColorStop(0.55, rgb(c, 1.0 * k, 0.95));
    gr.addColorStop(1, rgb(c, 0.55 * k, 0.95));
    g.fillStyle = gr;
    g.fill();
  }

  /** Nét chì: lõi đen dày + ánh sáng mảnh lệch lên trên trái. */
  function netChi(g, u, day) {
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = CHI;
    g.lineWidth = Math.max(1.5, u * 0.34 * (day || 1));
    g.stroke();
    g.save();
    g.translate(-u * 0.06, -u * 0.06);
    g.strokeStyle = 'rgba(150, 130, 120, .35)';
    g.lineWidth = Math.max(1, u * 0.07);
    g.stroke();
    g.restore();
  }

  /** Mặt đá chạm: nâu tím sẫm, sáng nhẹ phía trên, chỉ khắc mảnh vàng mờ. */
  function toDa(g, u, y0, y1) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#4a3a44');
    gr.addColorStop(0.5, '#2e222c');
    gr.addColorStop(1, '#1f171e');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = 'rgba(240, 200, 140, .32)';
    g.lineWidth = Math.max(1, u * 0.08);
    g.stroke();
  }

  /**
   * Dải kính ô trám (quarry) trong vùng đang clip: lưới hình thoi cạnh `q`, mỗi ô một sắc (hash theo seed), chì quanh ô,
   * cứ vài ô lại một ô tròn hổ phách nhỏ ở mắt lưới.
   */
  function oTram(g, u, x0, y0, x1, y1, q, seed) {
    for (var i = Math.floor(x0 / q) - 1; i <= Math.ceil(x1 / q) + 1; i++) {
      for (var j = Math.floor(y0 / q) - 1; j <= Math.ceil(y1 / q) + 1; j++) {
        if ((i + j) % 2 !== 0) continue;
        var cx = i * q;
        var cy = j * q;
        var hh = K.hash(seed + i * 13.1 + j * 7.7);
        var c = KINH[Math.floor(hh * 4)];
        g.beginPath();
        g.moveTo(cx, cy - q); g.lineTo(cx + q, cy); g.lineTo(cx, cy + q); g.lineTo(cx - q, cy);
        g.closePath();
        toKinh(g, c, cx, cy, q, seed + i * 3 + j * 5);
        netChi(g, u, 0.6);
      }
    }
    // ô tròn hổ phách ở mắt lưới
    for (i = Math.floor(x0 / q) - 1; i <= Math.ceil(x1 / q) + 1; i++) {
      for (j = Math.floor(y0 / q) - 1; j <= Math.ceil(y1 / q) + 1; j++) {
        if ((i + j) % 2 === 0 || K.hash(seed * 1.7 + i * 5.3 + j * 2.9) > 0.35) continue;
        g.beginPath();
        g.arc(i * q, j * q, q * 0.32, 0, TAU);
        toKinh(g, KINH[3], i * q, j * q, q * 0.32, seed + i + j * 9);
        netChi(g, u, 0.5);
      }
    }
  }

  /**
   * Khung cửa kính vẽ sẵn cho một ô ảnh hình `f` cỡ w × h: khung đá dày `da` ngoài cùng, dải kính ô trám dày `b`, lỗ đúng
   * hình ô ảnh (trong suốt). Trả { c: khung, k: lớp kính (để cộng sáng phập phồng), o: nửa cỡ canvas }.
   */
  function khungKinh(R, f, w, h, b, da, seed) {
    var u = R.u;
    var khoa = [f.name, Math.round(w), Math.round(h), Math.round(b), Math.round(da), seed].join('|');
    var bo = R.kinhCache || (R.kinhCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 24) bo = R.kinhCache = {};
    var CW = Math.ceil(w + (b + da) * 2 + u * 2);
    var CH = Math.ceil(h + (b + da) * 2 + u * 2);
    var c = K.makeCanvas(CW, CH);
    var g = c.getContext('2d');
    var ox = CW / 2;
    var oy = CH / 2;
    // đá
    g.beginPath();
    f(g, ox, oy, w + (b + da) * 2, h + (b + da) * 2);
    toDa(g, u, oy - h / 2 - b - da, oy + h / 2 + b + da);
    // dải kính
    var kc = K.makeCanvas(CW, CH);
    var kg = kc.getContext('2d');
    kg.save();
    kg.beginPath();
    f(kg, ox, oy, w + b * 2, h + b * 2);
    kg.clip();
    oTram(kg, u, 0, 0, CW, CH, Math.max(u * 1.4, b * 0.62), seed);
    kg.restore();
    g.drawImage(kc, 0, 0);
    // chì ôm hai mép dải kính
    g.beginPath();
    f(g, ox, oy, w + b * 2, h + b * 2);
    netChi(g, u, 1.3);
    g.beginPath();
    f(g, ox, oy, w, h);
    netChi(g, u, 1.1);
    // khoét lỗ ô ảnh
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    f(g, ox, oy, w - u * 0.1, h - u * 0.1);
    g.fill();
    g.restore();
    // lớp kính riêng để cộng sáng: chỉ phần kính, bỏ chì
    kg.globalCompositeOperation = 'destination-out';
    kg.beginPath();
    f(kg, ox, oy, w + u * 0.4, h + u * 0.4);
    kg.fill();
    bo[khoa] = { c: c, k: kc, ox: ox, oy: oy };
    return bo[khoa];
  }

  /** Nhịp thở sáng của kính (0..1) — chậm, lệch pha theo seed. */
  function tho(lt, seed) {
    return 0.5 + 0.5 * Math.sin(lt * 0.9 + seed * 1.7);
  }

  /**
   * Một ô cửa kính có ảnh: quầng sáng màu → ảnh trong lỗ → khung (đá + kính + chì) vẽ sẵn → kính cộng sáng phập phồng →
   * viền phát quang mảnh quanh ảnh. Vào: nhô lên + rõ dần.
   */
  function oCua(ctx, R, slot, f, cx, cy, w, h, b, da, lt, dur, tre, seed) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var e = K.easeOut((lt - 0.2 - tre) / 1.1);
    cy += (1 - e) * u * 2;
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.1, a * 0.8);
    S.anh(ctx, R, slot, hinh(f, cx, cy, w, h), cx - w / 2, cy - h / 2, w, h, lt, dur, a);
    var kk = khungKinh(R, f, w, h, b, da, seed);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(kk.c, cx - kk.ox, cy - kk.oy);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * (0.12 + 0.3 * tho(lt, seed));
    ctx.drawImage(kk.k, cx - kk.ox, cy - kk.oy);
    ctx.restore();
    S.vien(ctx, R, hinh(f, cx, cy, w, h), a * 0.8, 0.45);
  }

  /** Bông hồng kính nhỏ (oculus): đĩa tâm + `n` cánh tròn quanh, chì, viền đá. Vẽ thẳng (nhỏ, ít nét). */
  function bongKinh(ctx, R, cx, cy, r, n, quay, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.14, 0, TAU);
    toDa(ctx, u, -r, r);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    toKinh(ctx, KINH[1], 0, 0, r, seed);
    ctx.rotate(quay);
    for (var i = 0; i < n; i++) {
      var g = i / n * TAU;
      var rr = r * 0.34;
      ctx.beginPath();
      ctx.arc(Math.cos(g) * r * 0.6, Math.sin(g) * r * 0.6, rr, 0, TAU);
      toKinh(ctx, KINH[i % 2 ? 0 : 4], Math.cos(g) * r * 0.6, Math.sin(g) * r * 0.6, rr, seed + i);
      netChi(ctx, u, 0.7);
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, TAU);
    toKinh(ctx, KINH[3], 0, 0, r * 0.26, seed + 9);
    netChi(ctx, u, 0.7);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    netChi(ctx, u, 1.2);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * (0.25 + 0.3 * tho(0, seed));
    ctx.drawImage(R.halo, cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
    ctx.restore();
  }

  /**
   * Vành hoa hồng (vẽ sẵn): từ r0 tới r1 — 12 cánh kính nhọn (vòm gothic chĩa ra ngoài), 12 ô tròn ở kẽ cánh, vành đá
   * trong + ngoài, chì. Lòng trong suốt (ảnh nằm dưới).
   */
  function vanhHoaHong(R, r0, r1) {
    var u = R.u;
    var khoa = Math.round(r0) + '|' + Math.round(r1);
    var bo = R.hongCache || (R.hongCache = {});
    if (bo[khoa]) return bo[khoa];
    var D = Math.ceil(r1 * 2 + u * 2);
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var o = D / 2;
    var n = 12;
    var rd = r0 + (r1 - r0) * 0.1;                                       // vành đá trong
    var rn = r1 - (r1 - r0) * 0.1;                                       // vành đá ngoài
    g.beginPath();
    g.arc(o, o, r1, 0, TAU);
    g.arc(o, o, r0, 0, TAU, true);
    toDa(g, u, o - r1, o + r1);
    // nền kính sẫm giữa các cánh
    g.beginPath();
    g.arc(o, o, rn, 0, TAU);
    g.arc(o, o, rd, 0, TAU, true);
    g.fillStyle = 'rgba(40, 20, 70, .95)';
    g.fill();
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU - PI / 2;
      // cánh nhọn: thân hẹp từ rd, đỉnh nhọn ở rn
      var bw = TAU * rd / n * 0.62;
      g.save();
      g.translate(o + Math.cos(a) * rd, o + Math.sin(a) * rd);
      g.rotate(a + PI / 2);
      g.beginPath();
      vomNhon(g, 0, -(rn - rd) / 2, Math.min(bw, (rn - rd) * 0.62), rn - rd);
      toKinh(g, KINH[i % 2 ? 0 : 1], 0, -(rn - rd) / 2, (rn - rd) / 2, i * 3.1);
      netChi(g, u, 0.8);
      // chì ngang chia cánh
      g.beginPath();
      g.moveTo(-bw, -(rn - rd) * 0.42);
      g.lineTo(bw, -(rn - rd) * 0.42);
      g.save();
      g.beginPath();
      vomNhon(g, 0, -(rn - rd) / 2, Math.min(bw, (rn - rd) * 0.62), rn - rd);
      g.clip();
      g.beginPath();
      g.moveTo(-bw, -(rn - rd) * 0.42);
      g.lineTo(bw, -(rn - rd) * 0.42);
      netChi(g, u, 0.6);
      g.restore();
      g.restore();
      // ô tròn ở kẽ cánh
      var b2 = a + PI / n;
      var rr = (rn - rd) * 0.17;
      var xr = o + Math.cos(b2) * (rn - rr * 1.3);
      var yr = o + Math.sin(b2) * (rn - rr * 1.3);
      g.beginPath();
      g.arc(xr, yr, rr, 0, TAU);
      toKinh(g, KINH[i % 2 ? 3 : 2], xr, yr, rr, i * 5.7);
      netChi(g, u, 0.7);
      // nan đá
      g.beginPath();
      g.moveTo(o + Math.cos(b2) * rd, o + Math.sin(b2) * rd);
      g.lineTo(o + Math.cos(b2) * (rn - rr * 2.6), o + Math.sin(b2) * (rn - rr * 2.6));
      g.strokeStyle = '#3a2c36';
      g.lineWidth = Math.max(2, u * 0.5);
      g.stroke();
    }
    [rd, rn].forEach(function (rr) {
      g.beginPath();
      g.arc(o, o, rr, 0, TAU);
      netChi(g, u, 1.2);
    });
    bo[khoa] = c;
    return c;
  }

  /** Tên đôi trên bảng đá sẫm viền vàng (nền kính rực màu, chữ trắng ngà cần nệm tối). */
  function tenDa(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 8;
    var h = cap.height + u * 2.2;
    ctx.save();
    ctx.globalAlpha = en;
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, u * 0.8);
    var gr = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    gr.addColorStop(0, 'rgba(46, 32, 42, .95)');
    gr.addColorStop(1, 'rgba(20, 12, 20, .95)');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + HO_PHACH + ', .8)';
    ctx.lineWidth = Math.max(1.5, u * 0.16);
    ctx.stroke();
    K.roundRectPath(ctx, x - w / 2 + u * 0.5, y - h / 2 + u * 0.5, w - u, h - u, u * 0.5);
    ctx.strokeStyle = 'rgba(' + HO_PHACH + ', .35)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.stroke();
    ctx.restore();
    // hai ô kính thoi nhỏ hai đầu bảng
    [-1, 1].forEach(function (sx) {
      var px = x + sx * (w / 2 - u * 2);
      ctx.save();
      ctx.globalAlpha = en;
      ctx.beginPath();
      ctx.moveTo(px, y - u * 1.1); ctx.lineTo(px + u * 0.7, y); ctx.lineTo(px, y + u * 1.1); ctx.lineTo(px - u * 0.7, y);
      ctx.closePath();
      toKinh(ctx, KINH[0], px, y, u, sx + 2);
      netChi(ctx, u, 0.6);
      ctx.restore();
    });
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* VÒM NHỌN: ảnh trong ô cửa vòm nhọn gothic lớn, dải kính ô trám quanh, khung đá; tên đôi trên bảng đá dưới. */
    'vom-nhon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.62 : H * 0.54;
      var h = P ? H * 0.5 : H * 0.66;
      var b = u * 2.6;
      var da = u * 1.3;
      var cy = P ? H * 0.41 : H * 0.445;
      oCua(ctx, R, s.slots[0], vomNhon, W / 2, cy, w, h, b, da, lt, dur, 0, s.slots[0].index + 1);
      var a = S.hien(lt, dur);
      // ô kính ba thuỳ nhỏ ngay trên đỉnh vòm (khổ dọc có chỗ)
      if (P) bongKinh(ctx, R, W / 2, cy - h / 2 - b - da - u * 4.6, u * 3.6, 3, lt * 0.1, a * K.smooth((lt - 0.8) / 0.6), 3);
      S.saoVien(ctx, R, W / 2, cy, w * 0.75, h * 0.6, lt, s.slots[0].index * 3, a * 0.6, 7);
      tenDa(ctx, R, W / 2, P ? H * 0.765 : H * 0.905, lt, dur, 1.3);
    },

    /* HOA HỒNG: ảnh tròn là tâm cửa sổ hoa hồng; vành 12 cánh kính nhọn + 12 ô tròn quay rất chậm, kính thở sáng. */
    'hoa-hong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.28 : H * 0.27;
      var r1 = r * 1.6;
      var cx = W / 2;
      var cy = P ? H * 0.46 : H * 0.5;
      var a = S.hien(lt, dur);
      var e = K.easeOut((lt - 0.2) / 1.4);
      S.quang(ctx, R, cx, cy, r1 * 2.2, a);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      var v = vanhHoaHong(R, r * 0.98, r1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      ctx.rotate(lt * 0.035 + (1 - e) * 0.5);
      ctx.scale(0.92 + 0.08 * e, 0.92 + 0.08 * e);
      ctx.drawImage(v, -v.width / 2, -v.height / 2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * (0.08 + 0.14 * tho(lt, 1));
      ctx.drawImage(v, -v.width / 2, -v.height / 2);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      netChi(ctx, u, 1.4);
      ctx.restore();
      S.vien(ctx, R, S.tron(cx, cy, r), a * 0.8, 0.5);
      S.saoVien(ctx, R, cx, cy, r1 * 1.05, r1 * 1.05, lt, s.slots[0].index * 5, a * 0.7, 9);
    },

    /* ĐÔI LANCET: hai ô kính vòm nhọn cao song song, một ô tròn hoa sáu cánh giữa hai đỉnh vòm. */
    'doi-lancet': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.38 : W * 0.25;
      var h = P ? H * 0.56 : H * 0.76;
      var b = u * 2;
      var da = u * 1.1;
      var gap = P ? W * 0.47 : W * 0.31;                                 // khoảng giữa hai tâm
      var cy = P ? H * 0.53 : H * 0.53;
      s.slots.forEach(function (slot, i) {
        oCua(ctx, R, slot, vomNhon, W / 2 + (i ? 1 : -1) * gap / 2, cy, w, h, b, da, lt, dur, i * 0.18, slot.index + 2);
      });
      var a = S.hien(lt, dur, 0.3);
      var rr = P ? W * 0.1 : H * 0.1;
      var oy = P ? cy - h / 2 - rr * 1.15 : cy - h / 2 + w * 0.42;
      bongKinh(ctx, R, W / 2, oy, rr, 6, lt * 0.12, a * K.smooth((lt - 0.9) / 0.6), 5);
    },

    /* BA Ô BA THUỲ: ba ô cửa đầu vòm ba thuỳ, ô giữa cao hơn. Khổ dọc một trên hai dưới. */
    'ba-trefoil': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.29, 0.62, 0.36], [0.265, 0.715, 0.38, 0.36], [0.735, 0.715, 0.38, 0.36]]   // [cx, cy (phần H), w (phần W), h (phần H)]
        : [[0.5, 0.5, 0.25, 0.8], [0.2, 0.54, 0.22, 0.68], [0.8, 0.54, 0.22, 0.68]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        oCua(ctx, R, slot, baThuy, c[0] * W, c[1] * H, c[2] * W, c[3] * H, u * 1.9, u * 1.1, lt, dur, i ? 0.15 + i * 0.1 : 0, slot.index + 3);
      });
    },

    /* BỐN THUỲ: bốn ô kính tròn xếp chéo quanh một bông hồng kính nhỏ, vành đá nối các ô. */
    'bon-thuy': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var dx = P ? W * 0.24 : W * 0.19;
      var dy = P ? H * 0.155 : H * 0.235;
      var r = P ? W * 0.19 : H * 0.2;
      var cx = W / 2;
      var cy = H / 2;
      var a = S.hien(lt, dur);
      // vành đá nối tâm bốn ô (elip qua bốn tâm)
      ctx.save();
      ctx.globalAlpha = a * K.smooth((lt - 0.3) / 0.8);
      ctx.beginPath();
      ctx.ellipse(cx, cy, dx * 1.414, dy * 1.414, 0, 0, TAU);
      ctx.strokeStyle = '#3a2c36';
      ctx.lineWidth = u * 1.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(240, 200, 140, .35)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var sx = i % 2 ? 1 : -1;
        var sy = i < 2 ? -1 : 1;
        oCua(ctx, R, slot, tronHinh, cx + sx * dx, cy + sy * dy, r * 2, r * 2, u * 1.6, u * 1, lt, dur, i * 0.12, slot.index + 4);
      });
      bongKinh(ctx, R, cx, cy, P ? W * 0.1 : H * 0.115, 8, -lt * 0.1, a * K.smooth((lt - 0.8) / 0.6), 7);
    },

    /* NĂM Ô BẬC: năm ô lancet bậc thang (giữa cao nhất), chân thẳng hàng. Khổ dọc hai trên ba dưới. */
    'nam-o': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o;
      if (P) {
        o = [[0.27, 0.27, 0.4, 0.38], [0.73, 0.27, 0.4, 0.38], [0.2, 0.715, 0.26, 0.36], [0.5, 0.715, 0.26, 0.36], [0.8, 0.715, 0.26, 0.36]];
      } else {
        var day = 0.89;                                                    // chân các ô (phần H)
        var cao = [0.6, 0.7, 0.8, 0.7, 0.6];
        o = cao.map(function (hh, i) { return [0.5 + (i - 2) * 0.178, day - hh / 2, 0.15, hh]; });
        // thứ tự ảnh: giữa trước, rồi hai bên
        o = [o[2], o[1], o[3], o[0], o[4]];
      }
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        oCua(ctx, R, slot, vomNhon, c[0] * W, c[1] * H, c[2] * W, c[3] * H, u * 1.5, u * 0.9, lt, dur, i * 0.12, slot.index + 6);
      });
    },

    /* SÁU CÁNH: sáu ô kính tròn quanh tâm hoa hồng kính, nan đá toả ra; cả vòng lắc rất khẽ qua lại. */
    'sau-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var cy = H / 2;
      // bán kính ô tính cả khung (≈ 2,3u) để sáu ô không chạm nhau: khoảng cách hai ô kề ≥ 2 × (r + khung)
      var rx = P ? W * 0.3 : W * 0.32;
      var ry = P ? H * 0.34 : H * 0.28;
      var r = P ? W * 0.155 : H * 0.145;
      var g0 = (P ? -PI / 2 : 0) + Math.sin(lt * 0.4) * 0.04;
      var a = S.hien(lt, dur);
      var diem = [];
      for (var i = 0; i < 6; i++) {
        var g = g0 + i / 6 * TAU;
        diem.push([cx + Math.cos(g) * rx, cy + Math.sin(g) * ry]);
      }
      // nan đá từ tâm tới từng ô + vành ngoài
      ctx.save();
      ctx.globalAlpha = a * K.smooth((lt - 0.3) / 0.8);
      ctx.strokeStyle = '#3a2c36';
      ctx.lineWidth = u * 1.2;
      ctx.beginPath();
      diem.forEach(function (p) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(p[0], p[1]);
      });
      ctx.moveTo(cx + rx, cy);
      ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(240, 200, 140, .3)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        oCua(ctx, R, slot, tronHinh, diem[i][0], diem[i][1], r * 2, r * 2, u * 1.4, u * 0.9, lt, dur, i * 0.1, slot.index + 8);
      });
      bongKinh(ctx, R, cx, cy, Math.min(rx, ry) * 0.36, 6, lt * 0.08, a * K.smooth((lt - 0.9) / 0.6), 11);
    }
  };

  S.dinh('kinh-mau', {
    effect: 'kinh-mau',
    mau: [HO_PHACH, HONG_NGOC, KEM],
    nen: ['#120a18', '#1a0e1e', '#0c0812'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fffaf0',
      inkSoft: '#efe2cc',
      accent: '#f0c878',
      accentDeep: '#ffd9a0',
      line: '240, 200, 120',
      metal: [[0, '#fff6e0'], [0.32, '#ffd890'], [0.62, '#e89a58'], [1, '#fff0d0']],
      shine: '255, 236, 210',
      textGlow: 'rgba(230, 80, 120, .4)',
      textHalo: 'rgba(10, 6, 16, .92)',
      paper: '#2a1a26',
      paperStroke: 'rgba(240, 200, 120, .5)',
      printRadius: 0.5,
      blank: '#24162a',
      blankLine: '240, 200, 120',
      blankText: '255, 240, 220',
      blankLabel: '240, 220, 200',
      shadow: 'rgba(6, 3, 10, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '8, 4, 12',
      wash: '22, 12, 28'
    }
  });
})(window);
