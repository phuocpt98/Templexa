/*
 * Mẫu slide ảnh cưới "Tháp Champagne" (thap-champagne) — bản slide ảnh của màn thông tin cùng tên (đợt "hiệu ứng đẹp"
 * 2026-11-03). Nền (phông ngà, hai tháp ly coupe, bụi nhũ) + chuyển cảnh (rượu vàng dâng ngập màn rồi rút) là effect của màn
 * thông tin. Mẫu NỀN SÁNG: khai `sang: true` — viền ảnh là nét vàng đậm + bóng nâu mềm, chữ nâu mực.
 *
 * Bảy bố cục lấy LY SÂM PANH làm ý chính: ảnh nằm trong lòng ly, nhô lên từ mặt rượu, là bong bóng nhũ hay nhãn chai.
 *   ly-lon      1 ảnh  ảnh tròn lớn nhô lên khỏi một ly coupe, chìm nhẹ dưới mặt rượu, bọt nhũ bay quanh
 *   nhan-chai   1 ảnh  ảnh trong nhãn chai góc lõm viền vàng kép, huy hiệu nút chai ở trên, dải ruy băng tên ở dưới
 *   cung-ly     2 ảnh  hai ly flute nghiêng vào nhau, cụng "keng" ở miệng ly (loé sáng), ảnh trong lòng mỗi ly
 *   thap-ba     3 ảnh  tháp ly 2 + 1: mỗi ly coupe ôm một ảnh tròn, chân ly trên đứng giữa hai ảnh dưới
 *   bot-bay     4 ảnh  bốn bong bóng nhũ lớn bay lên từ đáy màn rồi lơ lửng, ánh cong trên mặt bóng
 *   hang-flute  5 ảnh  năm ly flute nâng lên lần lượt (ngang: một hàng, giữa cao nhất; dọc: 3 trên + 2 dưới)
 *   thap-sau    6 ảnh  tháp ly 3 + 2 + 1 (dọc) / hai tháp 2 + 1 đứng cạnh nhau (ngang)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Nền sáng: KHÔNG vẽ 'lighter' (ra trắng, mất hút trên ngà). Kính = nét nâu vàng mảnh + ánh trắng; rượu = vàng mờ đè lên
 *    phần ảnh chìm dưới mặt rượu (ảnh vẫn nhìn xuyên qua).
 * ⚠️ Ly nghiêng thì ảnh nghiêng THEO ly (xoay cả hệ toạ độ) — không bóp méo; góc nghiêng ≤ 8° cho khỏi cắt mặt.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '196, 146, 52';      // nét viền vàng đậm
  var NAU = '128, 90, 32';        // bóng nâu vàng
  var KEM = '255, 248, 226';      // chỉ mảnh trong

  function fr(v) { return v - Math.floor(v); }

  /** Tên đôi tự đặt cỡ + bề ngang tối đa (S.ten luôn lấy 0,82 W). */
  function tenRieng(ctx, R, x, y, lt, dur, tre, co, maxW) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    var cap = R.text({ text: names, font: R.fonts.name, size: R.u * co, gradient: true, maxWidth: maxW });
    ctx.save();
    K.put(ctx, cap, x, y, en, (1 - en) * R.u);
    ctx.restore();
  }

  /** Bọt khí bay lên từ (x, yB) tới yT, toả ngang `lan`; mỗi bọt có chu kỳ riêng (hash), lớn dần khi lên. */
  function botLen(ctx, R, x, yB, yT, lan, lt, alpha, seed, so) {
    if (alpha <= 0.01) return;
    var u = R.u;
    for (var i = 0; i < so; i++) {
      var h1 = K.hash(seed + i * 1.7);
      var k = fr(lt * (0.16 + h1 * 0.14) + K.hash(seed + i * 7.3));
      var y = yB - (yB - yT) * k;
      var xx = x + (K.hash(seed + i * 2.9) - 0.5) * lan * (0.3 + k) + Math.sin(lt * 1.7 + i * 2.3) * u * 0.5 * k;
      var r = u * (0.22 + 0.5 * K.hash(seed + i * 3.3)) * (0.6 + 0.7 * k);
      ctx.globalAlpha = alpha * Math.sin(Math.PI * k);
      ctx.drawImage(R.bot, xx - r, y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }

  /* ── LY COUPE ────────────────────────────────────────────────────────────────────────────────────────────────
     Gốc toạ độ ở tâm miệng ly (cx, my), bán kính miệng Rl: bầu sâu 0,66 Rl, thân tới 1,33 Rl, đế elip ở 1,36 Rl
     (đáy đế ≈ my + 1,46 Rl). Dáng bầu chép theo buildLy của màn thông tin cho hai bên ăn khớp. */
  function bauPath(g, cx, my, Rl) {
    g.moveTo(cx - Rl, my);
    g.bezierCurveTo(cx - Rl, my + Rl * 0.34, cx - Rl * 0.46, my + Rl * 0.6, cx - Rl * 0.07, my + Rl * 0.66);
    g.lineTo(cx + Rl * 0.07, my + Rl * 0.66);
    g.bezierCurveTo(cx + Rl * 0.46, my + Rl * 0.6, cx + Rl, my + Rl * 0.34, cx + Rl, my);
    g.ellipse(cx, my, Rl, Rl * 0.17, 0, 0, Math.PI, true);
    g.closePath();
  }

  /** Thân + đế ly bằng thuỷ tinh (vẽ trước ảnh). */
  function chanLy(ctx, cx, yTren, yDe, rDe, a) {
    var w = rDe * 0.16;
    var th = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
    th.addColorStop(0, 'rgba(142, 104, 48, .7)');
    th.addColorStop(0.35, 'rgba(255, 255, 250, .95)');
    th.addColorStop(0.65, 'rgba(236, 214, 170, .85)');
    th.addColorStop(1, 'rgba(126, 90, 38, .7)');
    ctx.globalAlpha = a;
    ctx.fillStyle = th;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.55, yTren);
    ctx.bezierCurveTo(cx - w * 0.25, yTren + (yDe - yTren) * 0.3, cx - w * 0.22, yDe - (yDe - yTren) * 0.2, cx - w * 0.75, yDe);
    ctx.lineTo(cx + w * 0.75, yDe);
    ctx.bezierCurveTo(cx + w * 0.22, yDe - (yDe - yTren) * 0.2, cx + w * 0.25, yTren + (yDe - yTren) * 0.3, cx + w * 0.55, yTren);
    ctx.closePath();
    ctx.fill();
    var de = ctx.createLinearGradient(cx - rDe, 0, cx + rDe, 0);
    de.addColorStop(0, 'rgba(255, 255, 250, .85)');
    de.addColorStop(0.5, 'rgba(232, 210, 166, .6)');
    de.addColorStop(1, 'rgba(250, 240, 214, .85)');
    ctx.fillStyle = de;
    ctx.beginPath();
    ctx.ellipse(cx, yDe, rDe, rDe * 0.18, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 94, 40, .6)';
    ctx.lineWidth = Math.max(1, rDe * 0.03);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, .95)';
    ctx.beginPath();
    ctx.ellipse(cx, yDe - rDe * 0.03, rDe * 0.88, rDe * 0.13, 0, Math.PI * 1.05, Math.PI * 1.6);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** Miệng ly elip: nửa sau (sau = true, vẽ trước ảnh) hoặc nửa trước sáng rõ. */
  function mieng(ctx, cx, my, rx, ry, sau, a) {
    ctx.globalAlpha = a;
    ctx.lineWidth = Math.max(1, rx * (sau ? 0.016 : 0.028));
    ctx.strokeStyle = sau ? 'rgba(138, 100, 44, .5)' : 'rgba(146, 106, 46, .8)';
    ctx.beginPath();
    ctx.ellipse(cx, my, rx, ry, 0, sau ? Math.PI : 0, sau ? TAU : Math.PI);
    ctx.stroke();
    if (!sau) {
      ctx.strokeStyle = 'rgba(255, 255, 255, .98)';
      ctx.lineWidth = Math.max(1, rx * 0.016);
      ctx.beginPath();
      ctx.ellipse(cx, my - ry * 0.04, rx, ry, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /**
   * Một ly coupe ôm một ảnh tròn: ảnh bán kính rp nhô lên khỏi miệng ly, đáy ảnh chìm dưới mặt rượu (rượu vàng mờ đè lên).
   * Thứ tự: thân + đế → miệng sau → ảnh + viền → rượu + kính bầu → viền bầu + ánh → miệng trước.
   */
  function lyAnh(ctx, R, slot, cx, my, Rl, rp, lt, dur, a) {
    if (a <= 0.01) return;
    var cy = my - rp * 0.72;
    ctx.save();
    chanLy(ctx, cx, my + Rl * 0.64, my + Rl * 1.36, Rl * 0.56, a);
    mieng(ctx, cx, my, Rl, Rl * 0.17, true, a);
    S.khung(ctx, R, slot, S.tron(cx, cy, rp), cx - rp, cy - rp, rp * 2, rp * 2, lt, dur, a, 0.9);
    // lòng ly: kính mỏng phía trên, rượu vàng mờ phía dưới mặt rượu (sóng rất nhẹ)
    ctx.globalAlpha = a;
    ctx.beginPath();
    bauPath(ctx, cx, my, Rl);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 252, .22)';
    ctx.fillRect(cx - Rl, my - Rl * 0.2, Rl * 2, Rl * 0.9);
    var mat = my + Rl * (0.13 + 0.012 * Math.sin(lt * 1.6 + cx));
    var ru = ctx.createLinearGradient(0, mat, 0, my + Rl * 0.66);
    ru.addColorStop(0, 'rgba(246, 210, 124, .5)');
    ru.addColorStop(0.5, 'rgba(232, 179, 72, .66)');
    ru.addColorStop(1, 'rgba(196, 133, 31, .85)');
    ctx.fillStyle = ru;
    ctx.fillRect(cx - Rl * 1.05, mat, Rl * 2.1, Rl * 0.6);
    ctx.beginPath();
    ctx.ellipse(cx, mat, Rl * 0.9, Rl * 0.11, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255, 240, 189, .5)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 252, 232, .9)';
    ctx.lineWidth = Math.max(1, Rl * 0.014);
    ctx.stroke();
    botLen(ctx, R, cx, my + Rl * 0.6, mat, Rl * 0.9, lt, a * 0.9, slot.index * 13 + 1, 7);
    ctx.restore();
    // viền bầu + ánh cong trái + ánh phụ phải
    ctx.globalAlpha = a;
    ctx.beginPath();
    bauPath(ctx, cx, my, Rl);
    ctx.strokeStyle = 'rgba(120, 84, 32, .62)';
    ctx.lineWidth = Math.max(1, Rl * 0.022);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, .92)';
    ctx.lineWidth = Math.max(1, Rl * 0.045);
    ctx.beginPath();
    ctx.moveTo(cx - Rl * 0.83, my + Rl * 0.17);
    ctx.bezierCurveTo(cx - Rl * 0.78, my + Rl * 0.33, cx - Rl * 0.6, my + Rl * 0.47, cx - Rl * 0.42, my + Rl * 0.54);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, .6)';
    ctx.lineWidth = Math.max(1, Rl * 0.028);
    ctx.beginPath();
    ctx.moveTo(cx + Rl * 0.8, my + Rl * 0.22);
    ctx.bezierCurveTo(cx + Rl * 0.72, my + Rl * 0.34, cx + Rl * 0.62, my + Rl * 0.42, cx + Rl * 0.5, my + Rl * 0.49);
    ctx.stroke();
    mieng(ctx, cx, my, Rl, Rl * 0.17, false, a);
    ctx.restore();
  }

  /* ── LY FLUTE ────────────────────────────────────────────────────────────────────────────────────────────────
     Toạ độ RIÊNG của ly: gốc ở đáy đế (0, 0), ly dựng đứng theo trục -y. Bầu hình búp tulip rộng w, cao h; thân dài
     0,5 h. Xoay cả hệ quanh đáy đế khi ly nghiêng. */
  function flutePath(cx, ty, w, h) {
    var r = w / 2;
    return function (g) {
      g.moveTo(cx - r, ty);
      g.bezierCurveTo(cx - r, ty + h * 0.5, cx - r * 0.74, ty + h * 0.9, cx, ty + h);
      g.bezierCurveTo(cx + r * 0.74, ty + h * 0.9, cx + r, ty + h * 0.5, cx + r, ty);
      g.ellipse(cx, ty, r, r * 0.16, 0, 0, Math.PI, true);
      g.closePath();
    };
  }

  /** Chiều cao cả ly flute (đáy đế tới miệng) theo bầu cao h. */
  function caoFlute(h) { return h * 1.5; }

  /** Ly flute đứng ở (px, py) = đáy đế, nghiêng `goc`, ảnh trong lòng ly. */
  function fluteAnh(ctx, R, slot, px, py, w, h, goc, lt, dur, a) {
    if (a <= 0.01) return;
    var ty = -caoFlute(h);
    var hinh = flutePath(0, ty, w, h);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(goc);
    chanLy(ctx, 0, ty + h * 0.97, -w * 0.06, w * 0.42, a);
    mieng(ctx, 0, ty, w / 2, w * 0.08, true, a);
    S.khung(ctx, R, slot, hinh, -w / 2, ty, w, h, lt, dur, a, 0.8);
    // rượu ở nửa dưới bầu: vàng mờ dâng dần lên đáy ảnh, bọt khí chạy dọc lòng ly
    ctx.globalAlpha = a;
    ctx.beginPath();
    hinh(ctx);
    ctx.save();
    ctx.clip();
    var mat = ty + h * 0.62;
    var ru = ctx.createLinearGradient(0, mat, 0, ty + h);
    ru.addColorStop(0, 'rgba(246, 210, 124, 0)');
    ru.addColorStop(0.35, 'rgba(240, 196, 100, .32)');
    ru.addColorStop(1, 'rgba(200, 138, 36, .78)');
    ctx.fillStyle = ru;
    ctx.fillRect(-w / 2, mat, w, h * 0.4);
    botLen(ctx, R, 0, ty + h * 0.97, ty + h * 0.15, w * 0.5, lt, a * 0.85, slot.index * 17 + 3, 9);
    ctx.restore();
    ctx.globalAlpha = a;
    ctx.beginPath();
    hinh(ctx);
    ctx.strokeStyle = 'rgba(120, 84, 32, .55)';
    ctx.lineWidth = Math.max(1, w * 0.012);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, .85)';
    ctx.lineWidth = Math.max(1.5, w * 0.03);
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, ty + h * 0.12);
    ctx.bezierCurveTo(-w * 0.42, ty + h * 0.45, -w * 0.32, ty + h * 0.7, -w * 0.14, ty + h * 0.86);
    ctx.stroke();
    mieng(ctx, 0, ty, w / 2, w * 0.08, false, a);
    ctx.restore();
  }

  /** Loé sáng (sao bốn cánh + vòng bọt bắn ra) tại (x, y) lúc lt = t0, tắt sau ~1,4 giây. */
  function loe(ctx, R, x, y, lt, t0, a, seed) {
    var k = (lt - t0) / 1.4;
    if (k <= 0 || k >= 1 || a <= 0.01) return;
    var u = R.u;
    ctx.save();
    S.hat(ctx, R, x, y, u * (1.2 + 2.6 * Math.sin(Math.PI * Math.min(1, k * 2.2))), a * (1 - k), true);
    for (var i = 0; i < 12; i++) {
      var g = i / 12 * TAU + K.hash(seed + i) * 0.4;
      var d = u * (1.5 + 7 * K.easeOut(k) * (0.6 + 0.4 * K.hash(seed + i * 3.1)));
      var r = u * (0.35 + 0.35 * K.hash(seed + i * 5.7));
      ctx.globalAlpha = a * (1 - k);
      ctx.drawImage(R.bot, x + Math.cos(g) * d - r, y + Math.sin(g) * d - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  /** Bong bóng nhũ: ảnh tròn + ánh cong trắng trên mặt bóng + đốm sáng. */
  function bongAnh(ctx, R, slot, x, y, r, lt, dur, a) {
    if (a <= 0.01) return;
    S.khung(ctx, R, slot, S.tron(x, y, r), x - r, y - r, r * 2, r * 2, lt, dur, a, 0.8);
    ctx.save();
    ctx.globalAlpha = a * 0.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, .9)';
    ctx.lineWidth = Math.max(2, r * 0.035);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.86, Math.PI * 1.08, Math.PI * 1.36);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, r * 0.02);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.86, Math.PI * 1.42, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, .85)';
    ctx.beginPath();
    ctx.arc(x + r * 0.55, y + r * 0.52, r * 0.035, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Nhãn chai: chữ nhật góc LÕM (cung tròn khoét vào ở bốn góc). */
  function nhanPath(x, y, w, h, c) {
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

  /** Dải ruy băng vàng có đuôi én, tâm (x, y), dài L, cao h. */
  function ruyBang(ctx, x, y, L, h, a) {
    var x0 = x - L / 2;
    var x1 = x + L / 2;
    var d = h * 0.9;
    ctx.save();
    ctx.globalAlpha = a;
    // hai đuôi én phía sau, sẫm hơn
    ctx.fillStyle = '#c99a44';
    [[x0, -1], [x1, 1]].forEach(function (e) {
      var xe = e[0];
      var b = e[1];
      ctx.beginPath();
      ctx.moveTo(xe - b * d * 0.2, y - h * 0.3);
      ctx.lineTo(xe + b * d * 1.3, y - h * 0.3);
      ctx.lineTo(xe + b * d * 0.85, y + h * 0.2);
      ctx.lineTo(xe + b * d * 1.3, y + h * 0.7);
      ctx.lineTo(xe - b * d * 0.2, y + h * 0.7);
      ctx.closePath();
      ctx.fill();
    });
    var lg = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    lg.addColorStop(0, '#fff3cf');
    lg.addColorStop(0.45, '#f4d98f');
    lg.addColorStop(1, '#d9ad52');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(x0, y - h / 2);
    ctx.quadraticCurveTo(x, y - h * 0.62, x1, y - h / 2);
    ctx.lineTo(x1, y + h / 2);
    ctx.quadraticCurveTo(x, y + h * 0.38, x0, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 106, 34, .75)';
    ctx.lineWidth = Math.max(1, h * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  /* Chỗ đặt bốn bong bóng: [x theo W, y theo H, bán kính theo cạnh NGẮN]. Đã kiểm không chồng nhau kể cả lúc chao. */
  var BONG = {
    ngang: [[0.16, 0.4, 0.21], [0.39, 0.6, 0.2], [0.61, 0.4, 0.21], [0.84, 0.6, 0.19]],
    doc: [[0.35, 0.21, 0.22], [0.65, 0.405, 0.21], [0.35, 0.6, 0.22], [0.65, 0.795, 0.2]]
  };

  var LAYOUTS = {
    /* LY LỚN: một ly coupe lớn, ảnh tròn nhô lên khỏi mặt rượu, bọt nhũ bay quanh; ngang thì tên đứng bên phải. */
    'ly-lon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var Rl = P ? W * 0.4 : H * 0.28;
      var rp = Rl * 0.95;
      var cx = P ? W / 2 : W * 0.37;
      // cả ly cao 1,72 rp (trên miệng) + 1,46 Rl (dưới miệng): canh giữa vùng dành cho ly
      var tren = rp * 1.72;
      var duoi = Rl * 1.46;
      var my = (P ? H * 0.43 : H * 0.5) - (tren + duoi) / 2 + tren;
      var noi = 1 - K.easeOut((lt - 0.2) / 1.6);              // ảnh dâng lên khỏi ly lúc vào
      ctx.save();
      botLen(ctx, R, cx, my - rp * 0.4, my - rp * 2.1, rp * 2.4, lt, a, 7, 26);
      ctx.restore();
      lyAnh(ctx, R, s.slots[0], cx, my + noi * Rl * 0.25, Rl, rp, lt, dur, a);
      S.saoVien(ctx, R, cx, my - rp * 0.72, rp * 1.15, rp * 1.15, lt, 21, a, 5);
      if (P) tenRieng(ctx, R, W / 2, H * 0.86, lt, dur, 1.4, 4.4, W * 0.84);
      else tenRieng(ctx, R, W * 0.76, H * 0.47, lt, dur, 1.4, 4.2, W * 0.4);
    },

    /* NHÃN CHAI: ảnh trong nhãn chai góc lõm, viền vàng kép, huy hiệu nút chai ở đỉnh, ruy băng tên ở dưới. */
    'nhan-chai': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.82 : H * 1.02;
      var h = P ? w * 1.22 : H * 0.7;
      var cx = W / 2;
      var cy = P ? H * 0.43 : H * 0.44;
      var mo = K.easeOut((lt - 0.25) / 1.2);
      var x = cx - w / 2;
      var y = cy - h / 2 + (1 - mo) * u * 3;
      var c = Math.min(w, h) * 0.09;
      var m = u * 1.5;
      var ngoai = nhanPath(x, y, w, h, c);
      var trong = nhanPath(x + m, y + m, w - m * 2, h - m * 2, c);
      // mặt giấy nhãn (bóng nâu mềm phía sau + giấy ngà + vân dập nổi)
      S.quang(ctx, R, cx, cy + u, Math.max(w, h) * 1.1, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ngoai(ctx);
      var gi = ctx.createLinearGradient(x, y, x + w, y + h);
      gi.addColorStop(0, '#fffaf0');
      gi.addColorStop(0.5, '#f7ead0');
      gi.addColorStop(1, '#fdf4e2');
      ctx.fillStyle = gi;
      ctx.fill();
      ctx.restore();
      S.anh(ctx, R, s.slots[0], trong, x + m, y + m, w - m * 2, h - m * 2, lt, dur, a);
      S.vien(ctx, R, ngoai, a, 1);
      S.vien(ctx, R, trong, a, 0.6);
      // bốn sao nhỏ ở bốn góc lõm
      ctx.save();
      ctx.globalAlpha = a;
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(function (p, i) {
        var nh = 0.75 + 0.25 * Math.sin(lt * 2 + i * 1.6);
        K.markShape(ctx, 'star', p[0] + (i % 2 ? -1 : 1) * c * 0.42, p[1] + (i < 2 ? 1 : -1) * c * 0.42, u * 0.5 * nh, 'rgba(' + VANG + ', .95)');
      });
      // huy hiệu nút chai (đĩa vàng có trái tim) đè lên mép trên
      var hr = u * 3.1;
      var hy = y;
      var hg = ctx.createRadialGradient(cx - hr * 0.3, hy - hr * 0.3, hr * 0.1, cx, hy, hr);
      hg.addColorStop(0, '#fff3cf');
      hg.addColorStop(0.55, '#e7c06a');
      hg.addColorStop(1, '#b8862e');
      ctx.fillStyle = 'rgba(' + NAU + ', .25)';
      ctx.beginPath();
      ctx.arc(cx, hy + u * 0.35, hr * 1.04, 0, TAU);
      ctx.fill();
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, hy, hr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 248, 226, .95)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      ctx.arc(cx, hy, hr * 0.78, 0, TAU);
      ctx.stroke();
      K.markShape(ctx, 'heart', cx, hy, hr * 0.32, 'rgba(150, 100, 30, .9)');
      ctx.restore();
      // ruy băng tên ở dưới nhãn
      var by = P ? y + h + u * 4.6 : y + h + u * 3.2;
      var bL = P ? W * 0.74 : W * 0.4;
      ruyBang(ctx, cx, by, bL, u * 4.6, a * K.enter(lt, 1.1, 0.9));
      tenRieng(ctx, R, cx, by, lt, dur, 1.4, P ? 3.4 : 3.2, bL * 0.88);
    },

    /* CỤNG LY: hai ly flute nghiêng vào nhau, chạm miệng ly ở giữa ("keng" loé sáng + bọt bắn), sau đó đung đưa nhẹ. */
    'cung-ly': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.35 : H * 0.31;
      var h = w / 0.64;
      var L = caoFlute(h);
      var cx = W / 2;
      var day = P ? H * 0.5 + L / 2 : H * 0.5 + L / 2;
      var T0 = 1.5;                                             // giây hai ly chạm nhau
      var lai = K.easeInOut((lt - 0.2) / (T0 - 0.2));
      var nay = lt > T0 ? Math.sin((lt - T0) * 9) * Math.exp(-(lt - T0) * 3) * 0.02 : 0;
      var goc = 0.06 + 0.075 * lai - Math.abs(nay) + Math.sin(lt * 0.8) * 0.008;
      var xa = (1 - lai) * W * 0.12;
      s.slots.forEach(function (slot, i) {
        var b = i ? -1 : 1;                                     // ly trái nghiêng sang phải và ngược lại
        var g = goc * b;
        // đặt đáy đế sao cho góc trong của miệng ly chạm đường giữa
        var px = cx - b * (u * 0.15 + (w / 2) * Math.cos(goc) + L * Math.sin(goc) + xa);
        fluteAnh(ctx, R, slot, px, day, w, h, g, lt, dur, S.hien(lt, dur, i * 0.12));
      });
      var ym = day - L * Math.cos(goc) + (w / 2) * Math.sin(goc);
      loe(ctx, R, cx, ym, lt, T0, S.hien(lt, dur), 31);
      S.saoVien(ctx, R, cx, ym, w * 0.5, w * 0.3, lt, 37, S.hien(lt, dur) * K.enter(lt, T0, 0.6), 4);
    },

    /* THÁP BA: tháp ly 2 + 1, mỗi ly ôm một ảnh tròn; chân ly tầng trên đứng giữa hai ảnh tầng dưới. */
    'thap-ba': function (ctx, R, s, lt, dur) {
      thap(ctx, R, s, lt, dur, R.portrait ? [[0, 2], [1, 1]] : [[0, 2], [1, 1]]);
    },

    /* BỌT BAY: bốn bong bóng nhũ lớn bay lên từ đáy màn, lơ lửng chao nhẹ; chuỗi bọt nhỏ bay theo. */
    'bot-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ngan = Math.min(W, H);
      var bang = P ? BONG.doc : BONG.ngang;
      var a0 = S.hien(lt, dur);
      s.slots.forEach(function (slot, i) {
        var c = bang[i];
        var len = 1 - K.easeOut((lt - 0.15 - i * 0.18) / 1.9);
        var x = c[0] * W + Math.sin(lt * 0.7 + i * 1.9) * u * 0.35;
        var y = c[1] * H + Math.cos(lt * 0.6 + i * 1.3) * u * 0.35 + len * H * 0.45;
        var r = c[2] * ngan;
        botLen(ctx, R, x, y + r * 1.9, y + r * 0.8, r * 0.6, lt, a0 * 0.85, slot.index * 7 + 2, 6);
        bongAnh(ctx, R, slot, x, y, r, lt, dur, S.hien(lt, dur, i * 0.15));
      });
    },

    /* HÀNG FLUTE: năm ly flute nâng lên lần lượt như mọi người nâng cốc; ly giữa cao nhất. */
    'hang-flute': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var cho = [];
      var w;
      if (P) {
        // 3 ly hàng trên, 2 ly hàng dưới
        w = W * 0.25;
        var hP = w / 0.64;
        var LP = caoFlute(hP);
        var gy = (H - LP * 2 - u * 5) / 2;
        [0, 1, 2].forEach(function (k) { cho.push([W * (0.2 + k * 0.3), gy + LP, 0]); });
        [0, 1].forEach(function (k) { cho.push([W * (0.35 + k * 0.3), gy + LP * 2 + u * 5, 0]); });
      } else {
        w = W * 0.142;
        var bh = w / 0.64;
        var Lh = caoFlute(bh);
        for (var k = 0; k < 5; k++) {
          var lech = Math.abs(k - 2);
          cho.push([W * (0.5 + (k - 2) * 0.178), H * 0.5 + Lh / 2 + lech * u * 2.6 - u * 1.2, 0]);
        }
      }
      var h = w / 0.64;
      s.slots.forEach(function (slot, i) {
        var c = cho[i] || cho[0];
        var nang = 1 - K.easeOut((lt - 0.15 - i * 0.16) / 1.3);
        var g = Math.sin(lt * 0.9 + i * 1.4) * 0.025;
        fluteAnh(ctx, R, slot, c[0], c[1] + nang * u * 8, w, h, g, lt, dur, S.hien(lt, dur, i * 0.16));
      });
      void n;
    },

    /* THÁP SÁU: dọc là tháp 3 + 2 + 1; ngang là hai tháp 2 + 1 đứng cạnh nhau (ngang không đủ cao cho ba tầng ảnh lớn). */
    'thap-sau': function (ctx, R, s, lt, dur) {
      if (R.portrait) thap(ctx, R, s, lt, dur, [[0, 3], [1, 2], [2, 1]]);
      else thapDoi(ctx, R, s, lt, dur);
    }
  };

  /* Kích thước một ly trong tháp theo bán kính miệng Rl: ảnh rp = 0,9 Rl; bước ngang 2,1 Rl; bước tầng 2,06 Rl (đáy đế
     ly trên ngang tâm ảnh ly dưới); cả ly cao 1,72 rp + 1,46 Rl ≈ 3,0 Rl. */
  var RP = 0.9;
  var BUOC_X = 2.1;
  var BUOC_Y = 1.46 + RP * 0.72;
  var CAO_LY = RP * 1.72 + 1.46;

  /** Vẽ một tháp ly có đáy giữa ở (cx, yDay); tang = [[chỉ số tầng, số ly], ...] từ dưới lên; trả số ảnh đã dùng. */
  function veThap(ctx, R, s, lt, dur, cx, yDay, Rl, tang, dau) {
    var k = dau;
    tang.forEach(function (t) {
      var my = yDay - Rl * 1.46 - t[0] * Rl * BUOC_Y;
      for (var j = 0; j < t[1]; j++) {
        var slot = s.slots[k];
        if (slot) {
          var x = cx + (j - (t[1] - 1) / 2) * Rl * BUOC_X;
          var tre = k * 0.14;
          var roi = 1 - K.easeOut((lt - 0.2 - tre) / 1.1);          // ly đặt xuống từ trên cao
          lyAnh(ctx, R, slot, x, my - roi * R.u * 6, Rl, Rl * RP, lt, dur, S.hien(lt, dur, tre));
        }
        k++;
      }
    });
    return k;
  }

  /** Một tháp giữa màn, cỡ ly lớn nhất vừa cả bề cao lẫn bề ngang. */
  function thap(ctx, R, s, lt, dur, tang) {
    var W = R.W;
    var H = R.H;
    var rong = tang[0][1];
    var so = tang.length;
    var cao = (so - 1) * BUOC_Y + CAO_LY;
    var ngang = (rong - 1) * BUOC_X + 2;
    var Rl = Math.min(H * 0.88 / cao, W * 0.92 / ngang);
    var yDay = H / 2 + cao * Rl / 2;
    veThap(ctx, R, s, lt, dur, W / 2, yDay, Rl, tang, 0);
    var a = S.hien(lt, dur);
    var dinh = yDay - Rl * 1.46 - (so - 1) * Rl * BUOC_Y - Rl * RP * 0.72;
    S.saoVien(ctx, R, W / 2, dinh, Rl * RP * 1.2, Rl * RP * 1.2, lt, 41, a, 4);
  }

  /** Khổ ngang 6 ảnh: hai tháp 2 + 1 đứng cạnh nhau. */
  function thapDoi(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var tang = [[0, 2], [1, 1]];
    var cao = BUOC_Y + CAO_LY;
    var Rl = Math.min(H * 0.88 / cao, W * 0.86 / (2 * (BUOC_X + 2) + 0.6));
    var yDay = H / 2 + cao * Rl / 2;
    var lech = (BUOC_X + 2 + 0.6) * Rl / 2;
    var k = veThap(ctx, R, s, lt, dur, W / 2 - lech, yDay, Rl, tang, 0);
    veThap(ctx, R, s, lt, dur, W / 2 + lech, yDay, Rl, tang, k);
  }

  S.dinh('thap-champagne', {
    effect: 'thap-champagne',
    sang: true,
    mau: [VANG, NAU, KEM],
    nen: ['#fffaf0', '#fbf1dc', '#efddb8'],
    setup: function (R) {
      // bọt khí: vòng vàng nâu mảnh + đốm trắng (nền sáng nên vòng phải ĐẬM, đốm trắng chỉ để ra khối)
      var c = K.makeCanvas(48, 48);
      var g = c.getContext('2d');
      var q = g.createRadialGradient(24, 24, 13, 24, 24, 23);
      q.addColorStop(0, 'rgba(255, 252, 240, .25)');
      q.addColorStop(0.6, 'rgba(176, 128, 44, .75)');
      q.addColorStop(1, 'rgba(176, 128, 44, 0)');
      g.fillStyle = q;
      g.beginPath();
      g.arc(24, 24, 23, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255, 255, 255, .95)';
      g.beginPath();
      g.arc(17, 16, 4, 0, TAU);
      g.fill();
      R.bot = c;
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#3a2a10',
      inkSoft: '#5e4720',
      accent: '#b8862e',
      accentDeep: '#7a5418',
      line: '170, 125, 40',
      // chữ tên tô nâu vàng đậm: nền ngà rất sáng nên nấc sáng phải ít
      metal: [[0, '#4a3210'], [0.42, '#7a5418'], [0.62, '#a57628'], [1, '#3e2a0c']],
      shine: '255, 244, 214',
      textGlow: 'rgba(220, 176, 90, .35)',
      // nền SÁNG -> nệm sau chữ phải SÁNG (như template.css: 252, 246, 232)
      textHalo: 'rgba(252, 246, 232, .8)',
      paper: '#fffaf0',
      paperStroke: 'rgba(170, 125, 40, .4)',
      printRadius: 1.2,
      blank: '#f3e4c4',
      blankLine: '170, 125, 40',
      blankText: '74, 52, 20',
      blankLabel: '120, 90, 40',
      shadow: 'rgba(110, 76, 24, .4)',
      shadowAlpha: 0.32,
      portraitShadowAlpha: 0.36,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '120, 90, 40',
      wash: '252, 244, 226'
    }
  });
})(window);
