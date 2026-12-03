/*
 * Mẫu slide ảnh cưới "Bướm Ngân Hà" (ngan-ha-buom) — bản slide ảnh của mẫu màn hình thông tin cùng tên
 * (templates/ngan-ha-buom/effect.js), user đặt 2026-10-26: "các phần hình ảnh thiết kế đặc biệt hơn, bố cục hình
 * ảnh khác biệt với các mẫu trước đã làm".
 *
 * Nền: dùng lại hiệu ứng của màn thông tin (trời tím hồng + dải ngân hà) ở chế độ `quiet` — tắt đàn bướm nền vì
 * bướm ở đây do TỪNG BỐ CỤC tự vẽ quanh ảnh. Bướm vẽ bằng assets/js/butterfly-kit.js (dáng 3 chiều, vỗ cánh như thật).
 *
 * Bảy bố cục riêng, đều lấy CON BƯỚM làm ý chính (đừng thay bằng khung chữ nhật xếp lưới như các mẫu trước):
 *   ken-sang     1 ảnh  ảnh trong cái KÉN sáng hình bầu dục, kén nứt từ giữa mở ra, bướm chui ra bay đi
 *   doi-canh     2 ảnh  một con bướm khổng lồ có HAI CÁNH LÀ HAI ẢNH, cánh xoè ra rồi thở nhẹ
 *   quy-dao      1 ảnh  ảnh tròn, đàn bướm bay vòng quanh theo quỹ đạo nghiêng — lượn RA SAU rồi VÒNG RA TRƯỚC ảnh
 *   chom-ba      3 ảnh  ba ảnh tròn nối bằng nét chòm sao, một con bướm bay dọc theo nét nối
 *   buom-cong    1 ảnh  hai con bướm cõng tấm ảnh bằng sợi tơ, đưa từ trên xuống giữa khung rồi chở đi
 *   bon-canh     4 ảnh  con bướm có BỐN CÁNH ẢNH (hai cánh trên, hai cánh dưới)
 *   vong-nam     5 ảnh  năm ảnh bầu dục trên một vòng xoay phối cảnh, mỗi ảnh có một con bướm đậu
 *   dai-ngan-ha  6 ảnh  sáu ảnh trôi dọc dải ngân hà, bướm lượn đan qua giữa
 * Số ảnh mỗi phần ở 6 phần đầu khớp bộ mặc định (1, 2, 1, 3, 1, 4) — đổi mẫu không lệch ô ảnh.
 *
 * ⚠️ Cảnh phần ảnh KHÔNG CÓ `s.index` — hạt giống lấy từ `slot.index` (bẫy photo-kit số 1: kenBurns NaN = ô trắng).
 * ⚠️ Ảnh trong cánh KHÔNG ĐƯỢC méo theo nhịp vỗ: hình cánh co lại, còn ảnh vẽ lại ở hệ trục KHÔNG co (bị cắt bớt
 *    chứ không bị bóp) — xem canhAnh().
 * ⚠️ Mọi chuyển động tính thẳng từ thời gian (lt / wall), không Math.random() — video phải giống màn chiếu.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = Math.PI * 2;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;
  var enter = K.enter;
  var leave = K.leave;
  var hash = K.hash;
  var smooth = K.smooth;
  var easeOut = K.easeOut;
  var easeIn = K.easeIn;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp đầu tiên
  var FIRST_DROP = 2;

  // Sắc viền ảnh: hồng phấn -> tím oải hương (khớp bảng màu cánh bướm trong butterfly-kit.js)
  var HONG = '255, 168, 232';
  var TIM = '186, 150, 255';

  function Bm() {
    return root.SlideButterfly || null;
  }

  /** Một con bướm có màu / kiểu cánh / nhịp vỗ riêng, sinh từ hạt giống (không Math.random). */
  function conBuom(seed) {
    return {
      color: Math.floor(hash(seed * 3.1 + 0.7) * 3) % 3,
      shape: Math.floor(hash(seed * 5.3 + 1.9) * 4) % 4,
      hz: 2.4 + hash(seed * 7.7 + 0.3) * 1.4,
      ph: hash(seed * 9.1 + 2.2)
    };
  }

  /**
   * Vẽ một con bướm đang BAY theo đường `pos(t) -> [x, y, z]` (z 0..1: 0 = xa, 1 = gần). Hướng thân lấy từ vận tốc
   * (vi phân đường bay), cánh nghiêng theo khúc lượn — giống bướm nền của màn thông tin.
   */
  function bayTheo(ctx, R, b, pos, t, size, alpha) {
    var B = Bm();
    if (!B || alpha <= 0.01) return;
    var p0 = pos(t);
    var p1 = pos(t + 0.06);
    var p2 = pos(t + 0.12);
    var vx = p1[0] - p0[0];
    var vy = p1[1] - p0[1];
    if (Math.abs(vx) + Math.abs(vy) < 1e-4) vy = -1e-3;
    var vz = (p1[2] - p0[2]) * R.u * 30;
    // khúc lượn: hướng đổi bao nhiêu giữa hai đoạn kề -> cánh nghiêng vào trong khúc quanh
    var a1 = Math.atan2(vy, vx);
    var a2 = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
    var quanh = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
    var bank = K.clamp(quanh * 3, -0.9, 0.9) + Math.sin(t * 1.3 + b.ph * TAU) * 0.25;
    var fr = B.frameOf(vx, vy, vz, bank, 0.8, 0.1);
    var z = p0[2];
    var sz = size * (0.62 + 0.55 * z);
    var pha = t * b.hz + b.ph;
    // vệt bụi phấn sau lưng
    var sp = B.spark();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var k = 1; k <= 5; k++) {
      var pk = pos(t - k * 0.07);
      var fa = alpha * 0.4 * (1 - k / 6) * (0.5 + 0.5 * Math.sin(t * 9 - k * 1.4 + b.ph * 6));
      if (fa < 0.02) continue;
      var rr = sz * (0.28 - k * 0.03);
      ctx.globalAlpha = fa;
      ctx.drawImage(sp, pk[0] - rr, pk[1] - rr, rr * 2, rr * 2);
    }
    ctx.restore();
    B.draw(ctx, b, p0[0], p0[1] + B.bobAt(pha) * sz * 0.2, sz, fr, B.flapAt(pha), alpha);
  }

  /** Bướm ĐẬU (nhìn từ trên xuống, đầu hướng lên): cánh khép mở chậm như đang nghỉ. */
  function dauTai(ctx, R, b, x, y, size, t, alpha, nghieng) {
    var B = Bm();
    if (!B || alpha <= 0.01) return;
    var fr = B.frameOf(Math.sin(nghieng || 0), -Math.cos(nghieng || 0), 0.08, 0, 0.86, 0);
    var mo = 0.5 + 0.5 * Math.sin(t * 1.25 + b.ph * TAU);
    B.draw(ctx, b, x, y, size, fr, 0.06 + 0.6 * mo * mo, alpha);
  }

  /**
   * Đường bay XUYÊN khung: vào từ một mép, lượn qua hai điểm, ra mép bên kia. Né vùng giữa (chỗ chữ / ảnh)
   * bằng cách đặt hai điểm giữa ở dải trên hoặc dải dưới. k = 0..1.
   */
  function duongQua(seed, W, H, u, tranhGiua) {
    var tu = hash(seed * 1.7) < 0.5 ? -1 : 1;
    var y0 = H * (0.15 + 0.7 * hash(seed * 2.3));
    var y3 = H * (0.15 + 0.7 * hash(seed * 3.9));
    var dai = hash(seed * 4.7) < 0.5 ? 0.18 : 0.82;
    var y1 = tranhGiua ? H * (dai + (hash(seed * 5.1) - 0.5) * 0.14) : H * (0.2 + 0.6 * hash(seed * 5.1));
    var y2 = tranhGiua ? H * (dai + (hash(seed * 6.3) - 0.5) * 0.14) : H * (0.2 + 0.6 * hash(seed * 6.3));
    var x0 = tu < 0 ? -W * 0.08 : W * 1.08;
    var x3 = -x0 + W;
    var x1 = lerp(x0, x3, 0.33);
    var x2 = lerp(x0, x3, 0.66);
    var lan = 2 + Math.floor(hash(seed * 7.3) * 3);
    var bien = u * (1.4 + hash(seed * 8.9) * 1.6);
    return function (k) {
      var m = 1 - k;
      var x = m * m * m * x0 + 3 * m * m * k * x1 + 3 * m * k * k * x2 + k * k * k * x3;
      var y = m * m * m * y0 + 3 * m * m * k * y1 + 3 * m * k * k * y2 + k * k * k * y3;
      y += Math.sin(k * TAU * lan + seed) * bien;
      return [x, y, 0.5 + 0.5 * Math.sin(k * Math.PI * 1.3 + seed)];
    };
  }

  /** Vài con bướm bay XUYÊN khung trong một cảnh (cảnh chữ dùng để khỏi trống vắng — đàn bướm nền đã tắt). */
  function bayQua(ctx, R, lt, dur, seed, so) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    for (var i = 0; i < so; i++) {
      var sd = seed * 13 + i * 7;
      var bay = 6.5 + hash(sd * 1.1) * 3.5;          // mất bao lâu để bay qua khung
      var tre = 0.4 + i * (dur / Math.max(1, so)) * 0.7 + hash(sd * 2.9) * 0.6;
      var k = (lt - tre) / bay;
      if (k <= 0 || k >= 1) continue;
      var duong = duongQua(sd, W, H, u, true);
      var buom = conBuom(sd);
      var a = smooth(k / 0.06) * smooth((1 - k) / 0.06);
      bayTheo(ctx, R, buom, function (tt) { return duong(clamp01((tt - tre) / bay)); }, lt, u * (1.8 + hash(sd * 3.3) * 0.8), a * 0.95);
    }
  }

  // ── Khung ảnh phát quang ────────────────────────────────────────────────

  /** Vẽ ảnh của `slot` vào hình `veHinh(ctx)` (đã đặt sẵn hệ trục), phủ kín hộp (x, y, w, h). */
  function anhVao(ctx, R, slot, veHinh, x, y, w, h, kb) {
    ctx.save();
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  /** Viền sáng phát quang (ba lượt nét chồng nhau — mép nhoè mà không cần shadowBlur đắt tiền). */
  function vienSang(ctx, R, veHinh, alpha, day) {
    if (alpha <= 0.01) return;
    var u = R.u * (day || 1);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    [[u * 1.1, 0.1, TIM], [u * 0.5, 0.22, HONG], [Math.max(1, u * 0.14), 0.9, '255, 236, 252']].forEach(function (l) {
      ctx.beginPath();
      veHinh(ctx);
      ctx.lineWidth = l[0];
      ctx.strokeStyle = 'rgba(' + l[2] + ', ' + (l[1] * alpha).toFixed(3) + ')';
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Quầng tím hồng mờ phía sau ảnh — ảnh "nổi" lên khỏi trời đêm. */
  function quang(ctx, R, cx, cy, w, h, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.5;
    ctx.drawImage(R.halo, cx - w * 0.85, cy - h * 0.85, w * 1.7, h * 1.7);
    ctx.restore();
  }

  /** Mấy ngôi sao bốn cánh nhỏ lấp lánh rải trên viền (vị trí theo góc trên một hình bầu dục). */
  function saoVien(ctx, R, cx, cy, rx, ry, lt, seed, alpha, so) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var g = hash(seed + i * 3.7) * TAU + lt * 0.12;
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.4 + hash(seed + i) * 1.6) + i * 2.1), 3);
      var r = u * (0.35 + 0.9 * nh);
      var x = cx + Math.cos(g) * rx;
      var y = cy + Math.sin(g) * ry;
      ctx.globalAlpha = alpha * (0.25 + 0.75 * nh);
      ctx.drawImage(R.flare, x - r * 2, y - r * 2, r * 4, r * 4);
    }
    ctx.restore();
  }

  // ── Hình cánh bướm (toạ độ chuẩn hoá: gốc = bản lề, x hướng ra ngoài, y âm = phía đầu) ──
  function canhTren(ctx, s) {
    ctx.moveTo(0.02 * s, -0.02 * s);
    ctx.bezierCurveTo(0.1 * s, -0.62 * s, 0.62 * s, -1.02 * s, 0.98 * s, -0.86 * s);
    ctx.bezierCurveTo(1.16 * s, -0.76 * s, 1.06 * s, -0.3 * s, 0.8 * s, -0.1 * s);
    ctx.bezierCurveTo(0.56 * s, 0.06 * s, 0.24 * s, 0.04 * s, 0.02 * s, -0.02 * s);
    ctx.closePath();
  }

  function canhDuoi(ctx, s) {
    ctx.moveTo(0.02 * s, 0.04 * s);
    ctx.bezierCurveTo(0.3 * s, 0.04 * s, 0.78 * s, 0.16 * s, 0.8 * s, 0.5 * s);
    ctx.bezierCurveTo(0.82 * s, 0.84 * s, 0.42 * s, 0.92 * s, 0.24 * s, 0.64 * s);
    ctx.bezierCurveTo(0.12 * s, 0.46 * s, 0.04 * s, 0.24 * s, 0.02 * s, 0.04 * s);
    ctx.closePath();
  }

  // hộp bao (đơn vị s) của từng phần cánh — ảnh phủ kín hộp này rồi bị hình cánh cắt
  var HOP = {
    tren: [0, -1.02, 1.12, 1.1],
    duoi: [0, 0, 0.84, 0.92],
    ca: [0, -1.02, 1.12, 1.96]
  };

  /**
   * Một cánh (hoặc một phần cánh) chứa ảnh. `mo` = độ xoè 0..1 (cánh quay quanh thân nên bề ngang co theo cos).
   * ⚠️ HÌNH cánh co theo `mo`, còn ẢNH thì vẽ lại ở hệ trục không co: cánh khép thì ảnh bị CẮT bớt chứ không bị
   *    BÓP MÉO — bóp méo mặt người trong ảnh cưới là hỏng cả cảnh.
   */
  function canhAnh(ctx, R, slot, cx, cy, s, side, phan, mo, rot, alpha, kb, lt) {
    if (alpha <= 0.01 || mo <= 0.01) return;
    var hinh = phan === 'tren' ? function (g) { canhTren(g, s); } : phan === 'duoi' ? function (g) { canhDuoi(g, s); }
      : function (g) { canhTren(g, s); canhDuoi(g, s); };
    var hop = HOP[phan];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.save();
    ctx.scale(side * mo, 1);
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    // trả hệ trục về không co (giữ nguyên chiều trái phải của ảnh) — ảnh vẽ đúng tỉ lệ
    ctx.scale(1 / (side * mo), 1);
    var bw = hop[2] * s * mo;
    var bx = side > 0 ? hop[0] * s * mo : -bw - hop[0] * s * mo;
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, bx, hop[1] * s, bw, hop[3] * s, kb);
    else K.drawBlank(ctx, R, bx, hop[1] * s, bw, hop[3] * s, slot);
    // ánh lụa cánh: một dải sáng mờ quét chéo qua ảnh theo thời gian
    var q = ((lt || 0) * 0.16 + hash(slot.index + 3)) % 1;
    var gx = bx + bw * (q * 1.6 - 0.3);
    var gr = ctx.createLinearGradient(gx - bw * 0.25, hop[1] * s, gx + bw * 0.25, (hop[1] + hop[3]) * s);
    gr.addColorStop(0, 'rgba(255, 220, 250, 0)');
    gr.addColorStop(0.5, 'rgba(255, 220, 250, .16)');
    gr.addColorStop(1, 'rgba(255, 220, 250, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gr;
    ctx.fillRect(bx, hop[1] * s, bw, hop[3] * s);
    ctx.restore();
    // viền phát quang theo đúng hình cánh đang co
    ctx.scale(side * mo, 1);
    vienSang(ctx, R, hinh, 1, 0.9 / Math.max(0.35, mo));
    ctx.restore();
  }

  /** Thân bướm phát sáng + đôi râu cong, đứng giữa hai (bốn) cánh ảnh. */
  function thanBuom(ctx, R, cx, cy, s, rot, alpha, lt) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.7;
    ctx.drawImage(R.halo, -s * 0.3, -s * 0.75, s * 0.6, s * 1.5);
    ctx.globalAlpha = alpha;
    var g = ctx.createLinearGradient(0, -s * 0.36, 0, s * 0.64);
    g.addColorStop(0, '#fff4fd');
    g.addColorStop(0.45, '#e6b8ff');
    g.addColorStop(1, 'rgba(176, 120, 255, .2)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.12, s * 0.045, s * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.42, s * 0.06, 0, TAU);
    ctx.fill();
    // râu: hai đường cong rung nhẹ, đầu râu là chấm sáng
    var rung = Math.sin(lt * 2.1) * 0.04;
    ctx.strokeStyle = 'rgba(255, 228, 252, .85)';
    ctx.lineWidth = Math.max(1, s * 0.012);
    [-1, 1].forEach(function (sd) {
      var ex = sd * s * (0.24 + rung);
      var ey = -s * (0.86 - rung * 0.5);
      ctx.beginPath();
      ctx.moveTo(sd * s * 0.02, -s * 0.46);
      ctx.quadraticCurveTo(sd * s * 0.04, -s * 0.74, ex, ey);
      ctx.stroke();
      ctx.drawImage(R.flare, ex - s * 0.06, ey - s * 0.06, s * 0.12, s * 0.12);
    });
    ctx.restore();
  }

  /** Bụi phấn rơi từ cánh xuống (cố định theo hạt giống, rơi theo thời gian). */
  function bupPhan(ctx, R, cx, cy, rong, cao, lt, seed, alpha, so) {
    if (alpha <= 0.01) return;
    var B = Bm();
    if (!B) return;
    var sp = B.spark();
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var h1 = hash(seed + i * 1.3);
      var h2 = hash(seed + i * 2.9);
      var chu = 3 + h2 * 3;
      var k = ((lt / chu) + h1) % 1;
      var x = cx + (h1 - 0.5) * rong + Math.sin(lt * 0.8 + i) * u * 0.6;
      var y = cy + (k - 0.2) * cao;
      var a = alpha * Math.sin(k * Math.PI) * (0.4 + 0.6 * h2);
      var r = u * (0.25 + h2 * 0.35);
      ctx.globalAlpha = a;
      ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  /** Hình bầu dục (đường dẫn), dùng cho kén sáng / quỹ đạo / vòng năm. */
  function bauDuc(cx, cy, rx, ry) {
    return function (g) { g.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU); };
  }

  /** Cái KÉN: dựng đứng, phình giữa, nhọn hai đầu (bề ngang lớn nhất ~ rx). */
  function hinhKen(cx, cy, rx, ry) {
    var k = Math.max(0.5, rx) * 1.33;
    return function (g) {
      g.moveTo(cx, cy - ry);
      g.bezierCurveTo(cx + k, cy - ry * 0.55, cx + k, cy + ry * 0.55, cx, cy + ry);
      g.bezierCurveTo(cx - k, cy + ry * 0.55, cx - k, cy - ry * 0.55, cx, cy - ry);
      g.closePath();
    };
  }

  /** Thẻ ảnh bo góc. */
  function theBo(cx, cy, w, h, r) {
    return function (g) { K.roundRectPath(g, cx - w / 2, cy - h / 2, w, h, r); };
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* KÉN SÁNG: ảnh trong cái kén bầu dục; kén "nứt" thành khe sáng ở giữa rồi mở rộng ra hai bên, hai con bướm
       chui ra từ khe ấy bay đi. Hết cảnh kén khép lại thành một vệt sáng rồi tắt. */
    'ken-sang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      // kén luôn DỰNG ĐỨNG (ảnh ngang thì cắt bớt hai bên) — kén nằm ngang trông như cái đĩa
      var box = K.fit(0.7, W * (P ? 0.8 : 0.4), H * (P ? 0.66 : 0.8));
      var cx = W / 2;
      var cy = H * 0.5 + Math.sin(lt * 0.7) * u * 0.4;
      var rx = box.w / 2;
      var ry = box.h / 2;
      var mo = easeOut((lt - 0.35) / 1.5);
      var out = leave(lt, dur, 1.1);
      var khe = Math.min(mo, 1 - easeIn(1 - out));   // bề ngang kén: 0 = khe sáng mảnh, 1 = mở hết
      var a = smooth(lt / 0.4) * smooth(out / 0.25);
      if (a <= 0.01) return;
      quang(ctx, R, cx, cy, rx * 2, ry * 2, a * (0.5 + 0.5 * khe));
      var rxNow = rx * Math.max(0.02, khe);
      ctx.save();
      ctx.globalAlpha = a;
      anhVao(ctx, R, slot, hinhKen(cx, cy, rxNow, ry), cx - rx, cy - ry, rx * 2, ry * 2, K.kenBurns(slot.index, lt, dur, 0.07));
      vienSang(ctx, R, hinhKen(cx, cy, rxNow, ry), 1, 1.1);
      // vân tơ của kén: mấy đường cong mảnh bao ngoài, xoay chậm
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = Math.max(1, u * 0.06);
      for (var i = 0; i < 4; i++) {
        ctx.strokeStyle = 'rgba(' + (i % 2 ? HONG : TIM) + ', ' + (0.16 * a).toFixed(3) + ')';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(lt * 0.2 + i) * 0.05);
        ctx.beginPath();
        hinhKen(0, 0, rxNow + u * (0.8 + i * 0.6), ry + u * (1.2 + i * 0.9))(ctx);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      // khe sáng lúc kén nứt
      var nut = smooth((lt - 0.15) / 0.3) * (1 - smooth((lt - 1.0) / 0.9));
      if (nut > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = nut;
        ctx.drawImage(R.halo, cx - u * 3, cy - ry * 1.1, u * 6, ry * 2.2);
        ctx.restore();
      }
      saoVien(ctx, R, cx, cy, rxNow * 0.85 + u * 0.4, ry * 0.8, lt, slot.index * 7, a * khe, 7);
      // hai con bướm chui ra khỏi kén, bay chéo lên hai bên
      for (var j = 0; j < 2; j++) {
        var sd = j ? 1 : -1;
        var tre = 0.9 + j * 0.35;
        var bay = 4.2;
        (function (sd, tre, j) {
          var k = (lt - tre) / bay;
          if (k <= 0 || k >= 1) return;
          var pos = function (tt) {
            var q = clamp01((tt - tre) / bay);
            var e = easeIn(q) * 0.6 + q * 0.4;
            return [cx + sd * (u * 1 + e * W * 0.62) + Math.sin(q * TAU * 2 + j) * u * 2,
              cy - ry * 0.2 - e * H * (0.5 + j * 0.15) + Math.sin(q * TAU * 1.5) * u * 1.5, 0.6 + 0.4 * q];
          };
          bayTheo(ctx, R, conBuom(slot.index * 3 + j), pos, lt, u * 2.6, smooth(k / 0.08) * smooth((1 - k) / 0.12));
        })(sd, tre, j);
      }
    },

    /* ĐÔI CÁNH: một con bướm khổng lồ, cánh trái là ảnh 1, cánh phải là ảnh 2. Cánh xoè ra (quay quanh thân),
       rồi thở nhẹ; hết cảnh cánh khép lại và cả con bay vụt lên. */
    'doi-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // sải: một cánh dài ~1,12 s, cao ~1,96 s
      var sz = P ? Math.min(W * 0.42, H * 0.3) : Math.min(W * 0.36, H * 0.42);
      var cx = W / 2;
      var cy = H * 0.5 + sz * 0.05;
      var out = leave(lt, dur, 1.0);
      var bay = easeIn(1 - out);
      var mo = lerp(0.06, 1, easeOut((lt - 0.2) / 1.4)) * (0.965 + 0.035 * Math.cos(lt * 1.5)) * (1 - bay * 0.9);
      var rot = Math.sin(lt * 0.45) * 0.025;
      var y = cy - bay * H * 0.7 + Math.sin(lt * 0.9) * u * 0.5;
      var a = smooth(lt / 0.35) * smooth(out / 0.3);
      quang(ctx, R, cx, y, sz * 2.4, sz * 2, a);
      s.slots.forEach(function (slot, i) {
        canhAnh(ctx, R, slot, cx, y, sz, i ? 1 : -1, 'ca', mo, rot, a, K.kenBurns(slot.index, lt, dur, 0.06), lt);
      });
      thanBuom(ctx, R, cx, y, sz, rot, a, lt);
      bupPhan(ctx, R, cx, y + sz * 0.6, sz * 2, sz * 1.4, lt, 11, a * 0.8, 18);
    },

    /* QUỸ ĐẠO: ảnh tròn giữa khung, đàn bướm bay vòng quanh theo một quỹ đạo nghiêng — nửa vòng phía sau thì bị ảnh
       che (vẽ TRƯỚC ảnh), nửa vòng phía trước vẽ đè lên ảnh. Bướm phía xa nhỏ và mờ hơn. */
    'quy-dao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var rad = Math.min(W, H) * (P ? 0.31 : 0.3);
      var cx = W / 2;
      var cy = H * 0.5;
      var e = easeOut((lt - 0.1) / 1.3);
      var out = leave(lt, dur, 0.9);
      var a = smooth(lt / 0.5) * smooth(out / 0.3);
      var r = rad * lerp(0.82, 1, e) * lerp(1.06, 1, out);
      var so = 6;
      var Rx = rad * (P ? 1.4 : 1.75);
      var Ry = rad * 0.42;
      var nghieng = -0.22;
      var vong = enter(lt, 0.6, 1.4) * out;
      function viTri(i) {
        return function (tt) {
          var g = tt * 0.42 + i * TAU / so;
          var x = Math.cos(g) * Rx;
          var y = Math.sin(g) * Ry + Math.sin(tt * 1.7 + i) * u * 0.6;
          return [cx + x * Math.cos(nghieng) - y * Math.sin(nghieng), cy + x * Math.sin(nghieng) + y * Math.cos(nghieng),
            0.5 + 0.5 * Math.sin(g)];
        };
      }
      // nửa vòng phía SAU
      for (var i = 0; i < so; i++) {
        if (viTri(i)(lt)[2] < 0.5) bayTheo(ctx, R, conBuom(i + 40), viTri(i), lt, u * 2.3, vong * 0.8);
      }
      quang(ctx, R, cx, cy, r * 2.2, r * 2.2, a);
      ctx.save();
      ctx.globalAlpha = a;
      anhVao(ctx, R, slot, bauDuc(cx, cy, r, r), cx - r, cy - r, r * 2, r * 2, K.kenBurns(slot.index, lt, dur, 0.08));
      vienSang(ctx, R, bauDuc(cx, cy, r, r), 1, 1.2);
      // vành tinh vân: hai cung màu xoay ngược chiều nhau
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      [[1, HONG, 0.5], [-1, TIM, 0.38]].forEach(function (v, k) {
        ctx.strokeStyle = 'rgba(' + v[1] + ', ' + (v[2] * a).toFixed(3) + ')';
        ctx.lineWidth = u * (0.35 - k * 0.12);
        var g0 = lt * 0.35 * v[0] + k * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + u * (1.3 + k * 0.9), g0, g0 + 2.2);
        ctx.stroke();
      });
      ctx.restore();
      // nửa vòng phía TRƯỚC (đè lên ảnh)
      for (var j = 0; j < so; j++) {
        if (viTri(j)(lt)[2] >= 0.5) bayTheo(ctx, R, conBuom(j + 40), viTri(j), lt, u * 2.3, vong);
      }
    },

    /* CHÒM BA: ba ảnh tròn đặt như ba ngôi sao của một chòm; nét nối sáng vẽ dần từ ảnh này sang ảnh kia, một con
       bướm bay dọc theo nét nối. Khổ dọc: ba ảnh so le từ trên xuống. */
    'chom-ba': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var vt = P ? [[0.33, 0.2], [0.67, 0.5], [0.35, 0.8]] : [[0.21, 0.6], [0.5, 0.36], [0.79, 0.6]];
      var rad = Math.min(W, H) * (P ? 0.2 : 0.205);
      var out = leave(lt, dur, 0.9);
      var tam = vt.map(function (p, i) {
        return [W * p[0] + Math.sin(lt * 0.5 + i * 2) * u * 0.6, H * p[1] + Math.cos(lt * 0.6 + i) * u * 0.6];
      });
      // nét nối chòm sao (vẽ trước ảnh)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (var n = 0; n < tam.length - 1; n++) {
        var k = enter(lt, 0.7 + n * 0.6, 1.0) * out;
        if (k <= 0.01) continue;
        var A = tam[n];
        var Bp = tam[n + 1];
        var dx = Bp[0] - A[0];
        var dy = Bp[1] - A[1];
        var L = Math.hypot(dx, dy);
        var ox = dx / L;
        var oy = dy / L;
        var x0 = A[0] + ox * rad;
        var y0 = A[1] + oy * rad;
        var x1 = x0 + (dx - ox * rad * 2) * k;
        var y1 = y0 + (dy - oy * rad * 2) * k;
        [[u * 0.7, 0.12, TIM], [u * 0.16, 0.7, '255, 230, 252']].forEach(function (l) {
          ctx.strokeStyle = 'rgba(' + l[2] + ', ' + l[1] + ')';
          ctx.lineWidth = l[0];
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        });
        // chấm sao nhỏ dọc nét nối
        for (var d = 1; d < 4; d++) {
          if (d / 4 > k) break;
          var nh = 0.5 + 0.5 * Math.sin(lt * 3 + d * 2 + n);
          var rs = u * (0.5 + 0.6 * nh);
          ctx.globalAlpha = out * (0.4 + 0.6 * nh);
          ctx.drawImage(R.flare, lerp(x0, x0 + (dx - ox * rad * 2), d / 4) - rs * 2, lerp(y0, y0 + (dy - oy * rad * 2), d / 4) - rs * 2, rs * 4, rs * 4);
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var e = enter(lt, 0.15 + i * 0.4, 1.0);
        var a = smooth((lt - 0.15 - i * 0.4) / 0.4) * smooth(out / 0.3);
        if (a <= 0.01) return;
        var r = rad * lerp(0.7, 1, e) * (1 + 0.015 * Math.sin(lt * 1.2 + i));
        var c = tam[i];
        quang(ctx, R, c[0], c[1], r * 2.1, r * 2.1, a * 0.8);
        ctx.save();
        ctx.globalAlpha = a;
        anhVao(ctx, R, slot, bauDuc(c[0], c[1], r, r), c[0] - r, c[1] - r, r * 2, r * 2, K.kenBurns(slot.index, lt, dur, 0.07));
        ctx.restore();
        vienSang(ctx, R, bauDuc(c[0], c[1], r, r), a, 0.9);
        saoVien(ctx, R, c[0], c[1], r + u * 0.3, r + u * 0.3, lt, slot.index * 5, a, 4);
      });
      // con bướm bay dọc theo nét nối: ảnh 1 -> 2 -> 3
      var tre = 1.2;
      var bayDai = Math.max(3, dur - tre - 1.2);
      var duong = function (tt) {
        var q = clamp01((tt - tre) / bayDai) * 2;
        var n2 = Math.min(1, Math.floor(q));
        var f = smooth(q - n2);
        var A = tam[n2];
        var Bq = tam[n2 + 1];
        var vong = Math.sin(f * Math.PI) * rad * 0.9;
        var dx = Bq[0] - A[0];
        var dy = Bq[1] - A[1];
        var L = Math.hypot(dx, dy) || 1;
        return [lerp(A[0], Bq[0], f) - dy / L * vong, lerp(A[1], Bq[1], f) + dx / L * vong - rad * 1.05, 0.7];
      };
      var kb = (lt - tre) / bayDai;
      if (kb > 0 && kb < 1) bayTheo(ctx, R, conBuom(s.slots[0].index + 60), duong, lt, u * 2.6, smooth(kb / 0.05) * out);
    },

    /* BƯỚM CÕNG ẢNH: hai con bướm cõng tấm ảnh bằng hai sợi tơ, đưa từ phía trên xuống giữa khung, đung đưa nhẹ;
       hết cảnh lại cõng ảnh bay lên khỏi khung. Tên cô dâu chú rể hiện bên dưới. */
    'buom-cong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.8 : 1.45), W * (P ? 0.72 : 0.44), H * (P ? 0.44 : 0.5));
      var den = easeOut(lt / 2.2);
      var di = easeIn(clamp01((lt - (dur - 1.6)) / 1.6));
      var cx = lerp(W * 0.38, W / 2, den) + di * W * 0.12 + Math.sin(lt * 0.8) * u * 0.8;
      var cy = lerp(-box.h * 0.8, H * (P ? 0.5 : 0.52), den) - di * (H * 0.52 + box.h * 1.4);
      var rot = Math.sin(lt * 1.1) * 0.03 * (1 - den * 0.4) + (1 - den) * 0.08 - di * 0.05;
      var a = smooth(lt / 0.3);
      var w = box.w;
      var h = box.h;
      // hai điểm buộc tơ ở hai góc trên của ảnh (đã tính góc lắc)
      var ca = Math.cos(rot);
      var sa = Math.sin(rot);
      var goc = [-1, 1].map(function (sd) {
        var lx = sd * w * 0.42;
        var ly = -h / 2;
        return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
      });
      var cao = u * 4.6 + Math.sin(lt * 1.4) * u * 0.4;
      var buom = goc.map(function (g, i) {
        return function (tt) {
          return [g[0] + (i ? 1 : -1) * w * 0.08 + Math.sin(tt * 2.2 + i * 1.7) * u * 0.9,
            g[1] - cao + Math.sin(tt * 3.1 + i) * u * 0.7, 0.75];
        };
      });
      // tơ
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 226, 252, ' + (0.55 * a).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, u * 0.07);
      goc.forEach(function (g, i) {
        var p = buom[i](lt);
        ctx.beginPath();
        ctx.moveTo(g[0], g[1]);
        ctx.quadraticCurveTo((g[0] + p[0]) / 2 + Math.sin(lt * 1.7 + i) * u * 0.6, (g[1] + p[1]) / 2, p[0], p[1] + u * 0.5);
        ctx.stroke();
      });
      ctx.restore();
      quang(ctx, R, cx, cy, w * 1.3, h * 1.3, a * 0.8);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalAlpha = a;
      var r = u * 1.1;
      anhVao(ctx, R, slot, theBo(0, 0, w, h, r), -w / 2, -h / 2, w, h, K.kenBurns(slot.index, lt, dur, 0.07));
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      vienSang(ctx, R, theBo(0, 0, w, h, r), a, 1);
      ctx.restore();
      buom.forEach(function (pos, i) {
        bayTheo(ctx, R, conBuom(slot.index * 2 + i + 80), pos, lt, u * 2.8, a);
      });
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.9, 1.1) * leave(lt, dur, 0.9, 0.5);
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.4 : 3.9), gradient: true, maxWidth: W * 0.82 });
        K.put(ctx, cap, W / 2, H * (P ? 0.84 : 0.88), en, (1 - en) * u * 1.2);
      }
    },

    /* BỐN CÁNH: con bướm có bốn cánh là bốn ảnh — hai cánh trên lớn (ảnh 1, 2), hai cánh dưới nhỏ (ảnh 3, 4). Cánh
       trên xoè trước, cánh dưới xoè sau một nhịp. */
    'bon-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var sz = P ? Math.min(W * 0.41, H * 0.29) : Math.min(W * 0.33, H * 0.41);
      var cx = W / 2;
      var cy = H * 0.5 + sz * 0.05 + Math.sin(lt * 0.85) * u * 0.5;
      var out = leave(lt, dur, 1.0);
      var bay = easeIn(1 - out);
      var y = cy - bay * H * 0.7;
      var a = smooth(lt / 0.35) * smooth(out / 0.3);
      var tho = 0.97 + 0.03 * Math.cos(lt * 1.5);
      var rot = Math.sin(lt * 0.4) * 0.02;
      var khe = sz * 0.05;
      quang(ctx, R, cx, y, sz * 2.4, sz * 2, a);
      s.slots.forEach(function (slot, i) {
        var tren = i < 2;
        var side = i % 2 ? 1 : -1;
        var mo = lerp(0.06, 1, easeOut((lt - (tren ? 0.2 : 0.65)) / 1.3)) * tho * (1 - bay * 0.9);
        var dx = side * sz * 0.03;
        var dy = tren ? -khe : khe;
        var r = rot + side * (tren ? -0.03 : 0.07);
        canhAnh(ctx, R, slot, cx + dx, y + dy, sz * (tren ? 1 : 1.12), side, tren ? 'tren' : 'duoi', mo, r, a,
          K.kenBurns(slot.index, lt, dur, 0.06), lt);
      });
      thanBuom(ctx, R, cx, y, sz, rot, a, lt);
      bupPhan(ctx, R, cx, y + sz * 0.7, sz * 2.2, sz * 1.3, lt, 23, a * 0.8, 18);
    },

    /* VÒNG NĂM: năm ảnh bầu dục trên một vòng tròn nằm nghiêng, xoay chậm — ảnh ở phía trước to và rõ, phía sau
       nhỏ và lùi lại; mỗi ảnh có một con bướm đậu trên mép. Ảnh luôn đứng thẳng (chỉ vị trí đi theo vòng). */
    'vong-nam': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var cx = W / 2;
      // vòng đặt hơi cao, chừa dải dưới cho tên (đặt tên GIỮA vòng thì ảnh phía trước + bướm đậu đè mất chữ)
      var cy = H * (P ? 0.44 : 0.42);
      var Rx = P ? W * 0.27 : W * 0.31;
      var Ry = P ? H * 0.17 : H * 0.17;
      var base = P ? W * 0.27 : H * 0.26;
      var out = leave(lt, dur, 1.0);
      var mo = easeOut((lt - 0.1) / 1.6);
      var quay = lt * 0.16 + (1 - mo) * -1.2;
      var ds = s.slots.map(function (slot, i) {
        var g = quay + i * TAU / n + Math.PI / 2;
        var z = 0.5 + 0.5 * Math.sin(g);          // 1 = gần nhất (dưới vòng)
        return { slot: slot, i: i, x: cx + Math.cos(g) * Rx * mo, y: cy + Math.sin(g) * Ry * mo, z: z };
      }).sort(function (p, q) { return p.z - q.z; });
      // lõi tinh vân giữa vòng
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6 * out * mo;
      ctx.drawImage(R.halo, cx - Rx * 0.8, cy - Ry * 1.2, Rx * 1.6, Ry * 2.4);
      ctx.restore();
      ds.forEach(function (p) {
        var sc = lerp(0.7, 1.12, p.z);
        var rw = base * 0.5 * sc;
        var rh = rw * 1.28;
        var a = smooth((lt - p.i * 0.12) / 0.5) * smooth(out / 0.3) * lerp(0.75, 1, p.z);
        if (a <= 0.01) return;
        var y = p.y - (1 - out) * u * 3;
        quang(ctx, R, p.x, y, rw * 2, rh * 2, a * 0.6);
        ctx.save();
        ctx.globalAlpha = a;
        anhVao(ctx, R, p.slot, bauDuc(p.x, y, rw, rh), p.x - rw, y - rh, rw * 2, rh * 2, K.kenBurns(p.slot.index, lt, dur, 0.06));
        // phía sau tối bớt cho có chiều sâu
        if (p.z < 0.6) {
          ctx.beginPath();
          bauDuc(p.x, y, rw, rh)(ctx);
          ctx.fillStyle = 'rgba(14, 4, 26, ' + ((0.6 - p.z) * 0.7).toFixed(3) + ')';
          ctx.fill();
        }
        ctx.restore();
        vienSang(ctx, R, bauDuc(p.x, y, rw, rh), a, 0.8 * sc);
        dauTai(ctx, R, conBuom(p.slot.index + 100), p.x + rw * 0.62, y - rh * 0.78, u * 1.8 * sc, lt + p.i, a * enter(lt, 0.8 + p.i * 0.15, 0.6), 0.5);
      });
      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.2, 1.2) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.2 : 3.8), gradient: true, maxWidth: W * 0.82 });
        K.put(ctx, cap, W / 2, H * (P ? 0.86 : 0.89), en, (1 - en) * u);
      }
    },

    /* DẢI NGÂN HÀ: sáu ảnh nằm dọc theo dải ngân hà (vắt chéo như ở nền), trôi chậm theo dải; ảnh gần to, xa nhỏ;
       ba con bướm bay đan qua giữa các ảnh. Khổ dọc: dải uốn chữ S từ trên xuống. */
    'dai-ngan-ha': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var out = leave(lt, dur, 1.0);
      function diem(v) {
        if (P) return [W * (0.5 + 0.2 * Math.sin(v * Math.PI * 2 + 0.3)), H * (0.12 + 0.76 * v), 0.5 + 0.5 * Math.cos(v * Math.PI * 2 + 0.3)];
        return [W * (0.09 + 0.82 * v), H * (0.24 + 0.5 * v + Math.sin(v * TAU * 0.9 + 0.5) * 0.09), 0.5 + 0.5 * Math.sin(v * Math.PI * 3)];
      }
      var troi = (lt - dur / 2) * 0.006;
      var the = s.slots.map(function (slot, i) {
        var v = (i + 0.5) / n + troi;
        var p = diem(v);
        return { slot: slot, i: i, x: p[0], y: p[1], z: p[2] };
      }).sort(function (p, q) { return p.z - q.z; });
      // vệt sáng dọc dải
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var k = 0; k <= 24; k++) {
        var q = diem(k / 24);
        ctx.globalAlpha = 0.16 * out * enter(lt, k * 0.03, 0.8);
        var rr = u * 6;
        ctx.drawImage(R.halo, q[0] - rr, q[1] - rr, rr * 2, rr * 2);
      }
      ctx.restore();
      var bw = P ? W * 0.34 : W * 0.135;
      var drawn = function (p) {
        var sc = lerp(0.82, 1.12, p.z);
        var w = bw * sc;
        var h = w * (P ? 0.72 : 1.18);
        var e = enter(lt, 0.15 + p.i * 0.2, 0.9);
        var a = smooth((lt - 0.15 - p.i * 0.2) / 0.4) * smooth(out / 0.3);
        if (a <= 0.01) return;
        var y = p.y + (1 - e) * u * 4 + Math.sin(lt * 0.9 + p.i) * u * 0.5;
        var rot = (hash(p.slot.index + 7) - 0.5) * 0.12 + Math.sin(lt * 0.6 + p.i) * 0.015;
        quang(ctx, R, p.x, y, w * 1.4, h * 1.4, a * 0.6);
        ctx.save();
        ctx.translate(p.x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = a;
        anhVao(ctx, R, p.slot, theBo(0, 0, w, h, u * 0.8), -w / 2, -h / 2, w, h, K.kenBurns(p.slot.index, lt, dur, 0.05));
        if (p.z < 0.45) {
          ctx.beginPath();
          theBo(0, 0, w, h, u * 0.8)(ctx);
          ctx.fillStyle = 'rgba(14, 4, 26, ' + ((0.45 - p.z) * 0.8).toFixed(3) + ')';
          ctx.fill();
        }
        ctx.restore();
        ctx.save();
        ctx.translate(p.x, y);
        ctx.rotate(rot);
        vienSang(ctx, R, theBo(0, 0, w, h, u * 0.8), a, 0.8);
        ctx.restore();
      };
      the.forEach(drawn);
      // ba con bướm lượn dọc dải, đan lên xuống qua các ảnh
      for (var b = 0; b < 3; b++) {
        (function (b) {
          var tre = 0.6 + b * 1.6;
          var bay = dur - tre - 0.4;
          var k2 = (lt - tre) / bay;
          if (k2 <= 0 || k2 >= 1) return;
          var pos = function (tt) {
            var q = clamp01((tt - tre) / bay);
            var v = b % 2 ? 1.05 - q * 1.1 : q * 1.1 - 0.05;
            var p = diem(v);
            var lech = Math.sin(q * TAU * 3 + b * 2) * (P ? W * 0.16 : H * 0.14);
            return P ? [p[0] + lech, p[1], 0.8] : [p[0], p[1] + lech, 0.8];
          };
          bayTheo(ctx, R, conBuom(b + 120), pos, lt, u * 2.4, smooth(k2 / 0.05) * smooth((1 - k2) / 0.05) * out);
        })(b);
      }
    }
  };

  /** Nền thay thế khi không dựng được effect (không để khách thấy khung đen trơn). */
  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, R.W, R.H);
    bg.addColorStop(0, '#1a0830');
    bg.addColorStop(0.5, '#2c0f45');
    bg.addColorStop(1, '#0d0518');
    g.fillStyle = bg;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  // cảnh chữ: thêm vài con bướm bay xuyên khung (đàn bướm nền đã tắt để khỏi đè lên ảnh)
  function trangTri(so, seed) {
    return function (ctx, R, s, lt, dur) { bayQua(ctx, R, lt, dur, seed, so); };
  }

  K.define('ngan-ha-buom', {
    ink: '#fff6fd',
    inkSoft: '#ead9f6',
    accent: '#f0a8ec',
    accentDeep: '#ffcdf2',
    line: '236, 196, 255',
    // Tên khách ánh hồng ngọc trai — cùng tông cánh bướm
    metal: [[0, '#ffffff'], [0.32, '#ffd6f4'], [0.62, '#c9a2ff'], [1, '#fff0fb']],
    shine: '255, 228, 250',
    textGlow: 'rgba(236, 150, 255, .45)',
    textHalo: 'rgba(16, 4, 26, .92)',
    paper: '#1d0c33',
    paperStroke: 'rgba(240, 196, 255, .5)',
    printRadius: 0.7,
    printDecor: function (ctx, R, x, y, w, h, b) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 190, 240, .65)';
      ctx.lineWidth = Math.max(1, R.u * 0.07);
      K.roundRectPath(ctx, x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9, R.u * 0.5);
      ctx.stroke();
      ctx.restore();
    },
    blank: '#24103d',
    blankLine: '236, 196, 255',
    blankText: '255, 240, 252',
    blankLabel: '232, 214, 246',
    shadow: 'rgba(6, 0, 12, .82)',
    shadowAlpha: 0.6,
    portraitShadowAlpha: 0.6,
    mark: 'heart',
    portrait: 'circle',
    vignette: '8, 2, 14',
    wash: '22, 6, 34',

    layouts: LAYOUTS,

    decorate: {
      opening: trangTri(3, 1),
      couple: trangTri(2, 2),
      storyTitle: trangTri(2, 3),
      date: trangTri(2, 4),
      family: trangTri(2, 5),
      thanks: trangTri(4, 6)
    },

    setup: function (R) {
      R.halo = K.radialSprite(256, [[0, 'rgba(255, 196, 246, .6)'], [0.22, 'rgba(214, 150, 255, .3)'],
        [0.55, 'rgba(150, 100, 240, .08)'], [1, 'rgba(150, 100, 240, 0)']]);
      // ngôi sao bốn cánh nhỏ (lấp lánh trên viền ảnh)
      var c = K.makeCanvas(64, 64);
      var g = c.getContext('2d');
      var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, 'rgba(255, 255, 255, 1)');
      rg.addColorStop(0.12, 'rgba(255, 220, 250, .7)');
      rg.addColorStop(0.4, 'rgba(220, 160, 255, .12)');
      rg.addColorStop(1, 'rgba(220, 160, 255, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(255, 240, 252, .85)';
      g.beginPath();
      g.moveTo(32, 2); g.quadraticCurveTo(34, 30, 62, 32); g.quadraticCurveTo(34, 34, 32, 62);
      g.quadraticCurveTo(30, 34, 2, 32); g.quadraticCurveTo(30, 30, 32, 2);
      g.fill();
      R.flare = c;
    },

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['ngan-ha-buom'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.party = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.party && R.party.effect) R.party.effect.destroy();
      R.party = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.party;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      var tl = R.tl;
      if (tl && tl.scenes.length) {
        var i = tl.scenes.length - 1;
        while (i > 0 && t < tl.scenes[i].start) i--;
        var dropAt = Math.max(FIRST_DROP, wall - (t - tl.scenes[i].start));
        if (st.lastDrop === null || Math.abs(dropAt - st.lastDrop) > 0.05) {
          st.effect.drop(dropAt);
          st.lastDrop = dropAt;
        }
      }
      st.effect.render(wall);
      ctx.drawImage(st.canvas, 0, 0, R.W, R.H);
    }
  });
})(window);
