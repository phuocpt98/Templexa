/*
 * Mẫu slide ảnh cưới "Vũ Hội Đèn Chùm" (den-chum) — bản slide ảnh của màn thông tin cùng tên (đợt 6 "trưng bày ảnh
 * KHỔ LỚN", 2026-11-11). Nền (phòng khiêu vũ đêm, đèn chùm pha lê treo giữa dải trên, rèm nhung hai mép, sàn đá bóng)
 * + chuyển cảnh (đèn chùm xoay, tia lăng kính bung, quầng cầu vồng) là effect của màn thông tin; photo-sao-chung.js lo nối.
 *
 * Ảnh là MẶT KÍNH của những tấm GƯƠNG MẠ VÀNG CHẠM BAROQUE cỡ lớn trong phòng khiêu vũ: khung vàng nhiều gờ (gờ tròn
 * bắt sáng, rãnh tối, chuỗi hạt, chỉ trong), hoa văn lá ô-rô cuộn ở góc, chóp vỏ sò trên đỉnh, gương đứng có chân cuộn
 * và bóng phản chiếu dưới sàn bóng. Lúc hiện, mặt gương bạc mờ dần thành ảnh; thỉnh thoảng một TIA LĂNG KÍNH (lõi trắng,
 * viền cầu vồng) lướt chéo qua mặt kính; pha lê ở góc khung lấp lánh.
 *   guong-vang   1 ảnh  gương lớn góc khuyết, chóp vỏ sò dưới chân (đặt thấp, chừa đèn chùm)
 *   guong-vom    1 ảnh  gương vòm đứng + tấm nhung tên đôi (khổ ngang: tên bên phải; khổ dọc: tên dưới)
 *   tran-guong   1 ảnh  gần tràn màn, khung vàng mảnh hai chỉ, hoa thị nhỏ ở góc
 *   doi-guong    2 ảnh  đôi gương đứng có chân, bóng in xuống sàn, đèn chùm ở giữa (khổ dọc: trên dưới)
 *   song-vom     2 ảnh  bình phong gương hai cánh vòm nối bằng trụ vàng (khổ dọc: hai vòm so le)
 *   bo-ba        3 ảnh  bộ ba: gương vòm giữa dưới đèn chùm + hai gương góc khuyết hai bên
 *   phong-tranh  4 ảnh  bức tường trưng bày: hai gương hai bên đèn chùm + hai gương ngang to bên dưới (khổ dọc: lưới 2 × 2)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mỗi tấm (bóng, phản chiếu, khung, ảnh, hoa văn) vẽ trong một khối save/restore PHÓNG QUANH TÂM ảnh theo
 *    K.slotScale (cỡ từng tấm ảnh, data.photoEl) — xem tam().
 * ⚠️ Hoa văn chỉ nằm trên khung / ngoài mép; trong mặt kính chỉ có lớp sáng rất nhẹ (tia lăng kính lướt qua 1,6 giây).
 * ⚠️ Hoa văn góc / chóp vẽ sẵn thành sprite một lần (setup); mỗi khung chỉ drawImage.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '246, 206, 128';
  var SAM = '255, 214, 150';
  var NGA = '255, 246, 226';

  /* ── Sprite hoa văn mạ vàng (vẽ một lần) ─────────────────────────────── */

  var ST = 36;               // bề dày khung trong hệ toạ độ sprite (px)

  /** Gradient vàng mạ: sáng ở trên-trái, sẫm dần về dưới-phải. */
  function vangGr(g, x0, y0, x1, y1) {
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, '#fff2c6');
    gr.addColorStop(0.22, '#f0cc78');
    gr.addColorStop(0.45, '#c8963e');
    gr.addColorStop(0.7, '#94621f');
    gr.addColorStop(1, '#5a3810');
    return gr;
  }

  /** Tô + viền một hình vàng chạm: nét tối ngoài, ánh sáng mảnh lệch lên trên-trái. */
  function toVang(g, ve, x0, y0, x1, y1) {
    g.beginPath();
    ve(g);
    g.fillStyle = vangGr(g, x0, y0, x1, y1);
    g.fill();
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(58, 34, 8, .9)';
    g.lineWidth = 2;
    g.stroke();
    g.save();
    g.translate(-0.8, -0.8);
    g.strokeStyle = 'rgba(255, 244, 200, .55)';
    g.lineWidth = 1;
    g.beginPath();
    ve(g);
    g.stroke();
    g.restore();
  }

  /** Vòng cuộn (volute) tâm (x, y) bán kính r, xoáy `vong` vòng vào trong. */
  function cuon(g, x, y, r, a0, vong, chieu) {
    var n = 28;
    for (var i = 0; i <= n; i++) {
      var k = i / n;
      var a = a0 + chieu * k * vong * TAU;
      var rr = r * (1 - 0.78 * k);
      var px = x + Math.cos(a) * rr;
      var py = y + Math.sin(a) * rr;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
  }

  /**
   * Lá ô-rô (acanthus) nằm DỌC MÉP TRÊN của khung: gốc ở góc (0, 0), mép khung chạy theo +x, phía ngoài là −y.
   * Mép ngoài lượn bốn thuỳ (nhô ra ngoài tối đa ~0,5 t), đầu lá cuộn vào phía mặt kính.
   */
  var THUY = [[0.3, -0.12], [0.95, -0.3], [1.65, -0.28], [2.35, -0.18], [3.0, 0.02]];
  function laOro(g, t) {
    g.moveTo(t * 0.32, t * 0.78);
    g.lineTo(t * THUY[0][0], t * THUY[0][1]);
    for (var i = 1; i < THUY.length; i++) {
      var a = THUY[i - 1];
      var b = THUY[i];
      g.quadraticCurveTo(t * (a[0] + b[0]) / 2, t * (Math.min(a[1], b[1]) - 0.32), t * b[0], t * b[1]);
    }
    // đầu lá cuộn vào trong
    g.bezierCurveTo(t * 3.35, t * 0.12, t * 3.32, t * 0.62, t * 2.95, t * 0.62);
    g.bezierCurveTo(t * 2.7, t * 0.62, t * 2.68, t * 0.32, t * 2.9, t * 0.3);
    g.bezierCurveTo(t * 2.4, t * 0.36, t * 1.6, t * 0.5, t * 0.32, t * 0.78);
    g.closePath();
  }

  /** Hoa văn GÓC: vỏ sò chéo ra ngoài góc + hai lá ô-rô dọc hai mép + hoa thị pha lê. Góc khung ở (P, P), khung chạy +x, +y. */
  function spriteGoc() {
    var P = 64;
    var N = 224;
    var c = K.makeCanvas(N, N);
    var g = c.getContext('2d');
    var t = ST;
    g.translate(P, P);
    // hai lá dọc hai mép (lá thứ hai = lá thứ nhất lật qua đường chéo)
    [0, 1].forEach(function (lat) {
      g.save();
      if (lat) g.transform(0, 1, 1, 0, 0, 0);
      toVang(g, function (q) { laOro(q, t); }, -t * 0.5, -t * 0.5, t * 3.4, t);
      // gân lá + rãnh giữa các thuỳ
      g.strokeStyle = 'rgba(70, 40, 10, .6)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(t * 0.45, t * 0.5);
      g.quadraticCurveTo(t * 1.6, t * 0.12, t * 2.85, t * 0.3);
      for (var i = 1; i < THUY.length - 1; i++) {
        g.moveTo(t * THUY[i][0], t * THUY[i][1]);
        g.quadraticCurveTo(t * (THUY[i][0] + 0.1), t * 0.05, t * (THUY[i][0] + 0.3), t * 0.28);
      }
      g.stroke();
      g.strokeStyle = 'rgba(70, 40, 10, .7)';
      g.beginPath();
      cuon(g, t * 2.97, t * 0.46, t * 0.13, -1.2, 1, 1);
      g.stroke();
      g.restore();
    });
    // vỏ sò chéo ra ngoài góc: quạt bảy thuỳ tâm gần góc, hướng −135°
    var sx = t * 0.18;
    var sy = t * 0.18;
    var R0 = t * 0.95;
    var a0 = -Math.PI * 0.75 - 1.15;
    var buoc = 2.3 / 7;
    toVang(g, function (q) {
      q.moveTo(sx, sy);
      q.lineTo(sx + Math.cos(a0) * R0, sy + Math.sin(a0) * R0);
      for (var i = 0; i < 7; i++) {
        var a1 = a0 + (i + 1) * buoc;
        var am = a0 + (i + 0.5) * buoc;
        q.quadraticCurveTo(sx + Math.cos(am) * R0 * 1.2, sy + Math.sin(am) * R0 * 1.2, sx + Math.cos(a1) * R0, sy + Math.sin(a1) * R0);
      }
      q.closePath();
    }, sx - R0, sy - R0, sx + R0 * 0.3, sy + R0 * 0.3);
    g.strokeStyle = 'rgba(70, 40, 10, .6)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (var k = 1; k < 7; k++) {
      var ak = a0 + k * buoc;
      g.moveTo(sx + Math.cos(ak) * t * 0.25, sy + Math.sin(ak) * t * 0.25);
      g.lineTo(sx + Math.cos(ak) * R0 * 0.97, sy + Math.sin(ak) * R0 * 0.97);
    }
    g.stroke();
    // hoa thị năm cánh + viên pha lê ở gốc vỏ sò
    var hx = t * 0.42;
    var hy = t * 0.42;
    toVang(g, function (q) {
      for (var j = 0; j < 5; j++) {
        var a = j * TAU / 5 - Math.PI * 0.75;
        var px = hx + Math.cos(a) * t * 0.27;
        var py = hy + Math.sin(a) * t * 0.27;
        q.moveTo(px + t * 0.19, py);
        q.arc(px, py, t * 0.19, 0, TAU);
      }
    }, hx - t * 0.5, hy - t * 0.5, hx + t * 0.5, hy + t * 0.5);
    g.beginPath();
    g.arc(hx, hy, t * 0.17, 0, TAU);
    var lo = g.createRadialGradient(hx - t * 0.05, hy - t * 0.05, 0, hx, hy, t * 0.17);
    lo.addColorStop(0, '#ffffff');
    lo.addColorStop(0.35, '#dfe8ff');
    lo.addColorStop(1, '#7c86b8');
    g.fillStyle = lo;            // viên pha lê giữa hoa
    g.fill();
    g.strokeStyle = 'rgba(58, 34, 8, .9)';
    g.lineWidth = 1.5;
    g.stroke();
    return { c: c, P: P };
  }

  /** CHÓP vỏ sò (đặt trên đỉnh khung; lật dọc làm YẾM dưới chân). Điểm neo: giữa đáy (CX, DAY). */
  function spriteChop() {
    var Wc = 400;
    var Hc = 210;
    var CX = Wc / 2;
    var DAY = 190;
    var c = K.makeCanvas(Wc, Hc);
    var g = c.getContext('2d');
    var t = ST;
    var sx = CX;
    var sy = DAY - t * 0.35;
    // hai cuộn chữ C ôm hai bên vỏ sò
    [-1, 1].forEach(function (h) {
      toVang(g, function (q) {
        q.moveTo(sx + h * t * 0.9, DAY);
        q.bezierCurveTo(sx + h * t * 2.2, DAY - t * 0.05, sx + h * t * 3.6, DAY - t * 0.3, sx + h * t * 4.3, DAY - t * 1.15);
        q.arc(sx + h * t * 3.9, DAY - t * 1.45, t * 0.5, h > 0 ? 0.65 : Math.PI - 0.65, h > 0 ? -TAU * 0.62 : Math.PI + TAU * 0.62, h > 0);
        q.bezierCurveTo(sx + h * t * 3.4, DAY - t * 0.75, sx + h * t * 2.2, DAY - t * 0.55, sx + h * t * 0.9, DAY - t * 0.55);
        q.closePath();
      }, sx - t * 4.5, DAY - t * 2, sx + t * 4.5, DAY);
      g.strokeStyle = 'rgba(70, 40, 10, .7)';
      g.lineWidth = 1.5;
      g.beginPath();
      cuon(g, sx + h * t * 3.9, DAY - t * 1.45, t * 0.38, h > 0 ? 0.6 : Math.PI - 0.6, 1.1, h > 0 ? -1 : 1);
      g.stroke();
      // lá nhỏ chĩa lên
      toVang(g, function (q) {
        q.moveTo(sx + h * t * 1.3, DAY - t * 0.5);
        q.quadraticCurveTo(sx + h * t * 1.7, DAY - t * 1.7, sx + h * t * 2.5, DAY - t * 1.9);
        q.quadraticCurveTo(sx + h * t * 2.1, DAY - t * 1.1, sx + h * t * 2.2, DAY - t * 0.55);
        q.closePath();
      }, sx - t * 2.6, DAY - t * 2, sx + t * 2.6, DAY);
    });
    // vỏ sò: quạt chín thuỳ
    var R0 = t * 1.85;
    toVang(g, function (q) {
      q.moveTo(sx - R0, sy);
      for (var i = 0; i < 9; i++) {
        var a0 = Math.PI + i * Math.PI / 9;
        var a1 = a0 + Math.PI / 9;
        var am = (a0 + a1) / 2;
        q.quadraticCurveTo(sx + Math.cos(am) * R0 * 1.22, sy + Math.sin(am) * R0 * 1.22, sx + Math.cos(a1) * R0, sy + Math.sin(a1) * R0);
      }
      q.closePath();
    }, sx - R0, sy - R0, sx + R0, sy);
    g.strokeStyle = 'rgba(70, 40, 10, .6)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (var i = 1; i < 9; i++) {
      var a = Math.PI + i * Math.PI / 9;
      g.moveTo(sx + Math.cos(a) * t * 0.35, sy + Math.sin(a) * t * 0.35);
      g.lineTo(sx + Math.cos(a) * R0 * 0.98, sy + Math.sin(a) * R0 * 0.98);
    }
    g.stroke();
    // đế bầu dục + viên pha lê
    toVang(g, function (q) { q.ellipse(sx, DAY - t * 0.2, t * 1.15, t * 0.42, 0, 0, TAU); }, sx - t, DAY - t * 0.6, sx + t, DAY + t * 0.2);
    g.beginPath();
    g.ellipse(sx, DAY - t * 0.22, t * 0.32, t * 0.24, 0, 0, TAU);
    var lo = g.createRadialGradient(sx - 3, DAY - t * 0.3, 0, sx, DAY - t * 0.22, t * 0.32);
    lo.addColorStop(0, '#ffffff');
    lo.addColorStop(0.4, '#d8e2ff');
    lo.addColorStop(1, '#6a74a8');
    g.fillStyle = lo;
    g.fill();
    g.strokeStyle = 'rgba(58, 34, 8, .9)';
    g.stroke();
    // búp nhỏ trên đỉnh vỏ sò
    toVang(g, function (q) {
      q.moveTo(sx, sy - R0 * 1.55);
      q.quadraticCurveTo(sx + t * 0.4, sy - R0 * 1.25, sx, sy - R0 * 1.05);
      q.quadraticCurveTo(sx - t * 0.4, sy - R0 * 1.25, sx, sy - R0 * 1.55);
    }, sx - t * 0.4, sy - R0 * 1.6, sx + t * 0.4, sy - R0);
    return { c: c, cx: CX, day: DAY };
  }

  /* ── Hình khung ───────────────────────────────────────────────────────── */

  /** Hộp ngoài của khung (ảnh nằm trong, cách mép ngoài T). */
  function hop(o) {
    return { x: o.x - o.T, y: o.y - o.T, w: o.w + o.T * 2, h: o.h + o.T * 2 };
  }

  /**
   * Đường viền khung lùi vào d (d = 0: mép ngoài, d = T: mép mặt kính).
   * kieu 'chu' chữ nhật · 'khuyet' bốn góc khuyết lõm (bán kính o.r ở mép ngoài) · 'vom' đỉnh vòm cung (độ vồng o.rise).
   * Mỗi đường lùi là đường song song thật (cung đồng tâm), nên các gờ khung đều nhau quanh góc.
   */
  function duong(o, d) {
    var b = hop(o);
    var X = b.x;
    var Y = b.y;
    var Wd = b.w;
    var Hd = b.h;
    return function (g) {
      var x0 = X + d;
      var y0 = Y + d;
      var x1 = X + Wd - d;
      var y1 = Y + Hd - d;
      if (o.kieu === 'vom') {
        var half = Wd / 2;
        var rise = Math.min(o.rise, half);
        var rc = (half * half + rise * rise) / (2 * rise);
        var cx = X + half;
        var cy = Y + rc;
        var rr = rc - d;
        var hx = half - d;
        var ys = cy - Math.sqrt(Math.max(0, rr * rr - hx * hx));
        g.moveTo(x0, y1);
        g.lineTo(x0, ys);
        g.arc(cx, cy, rr, Math.atan2(ys - cy, x0 - cx), Math.atan2(ys - cy, x1 - cx), false);
        g.lineTo(x1, y1);
        g.closePath();
        return;
      }
      if (o.kieu === 'khuyet') {
        var r = o.r + d;
        var s = Math.sqrt(Math.max(0, r * r - d * d));
        g.moveTo(X + s, y0);
        g.lineTo(X + Wd - s, y0);
        g.arc(X + Wd, Y, r, Math.atan2(d, -s), Math.atan2(s, -d), true);
        g.lineTo(x1, Y + Hd - s);
        g.arc(X + Wd, Y + Hd, r, Math.atan2(-s, -d), Math.atan2(-d, -s), true);
        g.lineTo(X + s, y1);
        g.arc(X, Y + Hd, r, Math.atan2(-d, s), Math.atan2(-s, d), true);
        g.lineTo(x0, Y + s);
        g.arc(X, Y, r, Math.atan2(s, d), Math.atan2(d, s), true);
        g.closePath();
        return;
      }
      g.rect(x0, y0, x1 - x0, y1 - y0);
    };
  }

  /* ── Các lớp của một tấm gương ────────────────────────────────────────── */

  /** Mặt kính bạc (thấy trước khi ảnh hiện, và lót dưới ảnh). */
  function kinhBac(ctx, o, alpha) {
    var gr = ctx.createLinearGradient(o.x, o.y, o.x + o.w * 0.6, o.y + o.h);
    gr.addColorStop(0, 'rgba(176, 186, 214, 1)');
    gr.addColorStop(0.35, 'rgba(92, 102, 140, 1)');
    gr.addColorStop(0.62, 'rgba(48, 54, 86, 1)');
    gr.addColorStop(1, 'rgba(26, 28, 52, 1)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gr;
    ctx.fillRect(o.x, o.y, o.w, o.h);
  }

  /**
   * TIA LĂNG KÍNH lướt chéo mặt kính: dải sáng lõi trắng, hai mép cầu vồng, nghiêng ~32°, mỗi chu kỳ 7,5 giây lướt
   * qua một lần trong 1,6 giây (lần đầu ngay sau khi ảnh hiện). Đã clip trong mặt kính.
   */
  function tiaKinh(ctx, R, o, lt, alpha) {
    var CHU_KY = 7.5;
    var q = (lt - 1.15 - (o.tre || 0) - o.seed * 0.53) / 1.6;
    if (q > 1) q = ((lt - 1.15 - (o.tre || 0) - o.seed * 0.53) % CHU_KY) / 1.6;
    if (q <= 0 || q >= 1) return;
    var goc = -0.56;
    var dai = Math.hypot(o.w, o.h);
    var bw = Math.max(R.u * 5, dai * 0.16);
    var p = -dai / 2 - bw + (dai + bw * 2) * K.easeInOut(q);
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
    ctx.rotate(goc);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * Math.sin(q * Math.PI) * 0.85;
    var gr = ctx.createLinearGradient(p - bw / 2, 0, p + bw / 2, 0);
    gr.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gr.addColorStop(0.22, 'rgba(255, 110, 140, .09)');
    gr.addColorStop(0.36, 'rgba(255, 210, 120, .14)');
    gr.addColorStop(0.5, 'rgba(255, 252, 236, .3)');
    gr.addColorStop(0.62, 'rgba(140, 236, 170, .13)');
    gr.addColorStop(0.76, 'rgba(120, 170, 255, .11)');
    gr.addColorStop(0.9, 'rgba(170, 130, 255, .05)');
    gr.addColorStop(1, 'rgba(170, 130, 255, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(p - bw / 2, -dai, bw, dai * 2);
    // vệt mảnh đi kèm phía sau
    var p2 = p - bw * 0.95;
    var g2 = ctx.createLinearGradient(p2 - bw * 0.12, 0, p2 + bw * 0.12, 0);
    g2.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g2.addColorStop(0.5, 'rgba(255, 244, 220, .18)');
    g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(p2 - bw * 0.12, -dai, bw * 0.24, dai * 2);
    ctx.restore();
  }

  /** Gờ khung vàng: nền mạ + các đường gờ (môi ngoài, gờ tròn bắt sáng, rãnh, chuỗi hạt, chỉ trong). */
  function goKhung(ctx, R, o, alpha) {
    var b = hop(o);
    var T = o.T;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    duong(o, 0)(ctx);
    duong(o, T)(ctx);
    ctx.fillStyle = vangGr(ctx, b.x, b.y, b.x + b.w * 0.75, b.y + b.h);
    ctx.fill('evenodd');
    ctx.lineJoin = 'round';
    var net = function (d, lw, mau, dash) {
      ctx.beginPath();
      duong(o, d)(ctx);
      ctx.lineWidth = Math.max(1, lw);
      ctx.strokeStyle = mau;
      if (dash) {
        ctx.setLineDash(dash);
        ctx.lineCap = 'round';
      }
      ctx.stroke();
      if (dash) {
        ctx.setLineDash([]);
        ctx.lineCap = 'butt';
      }
    };
    if (o.manh) {
      // khung mảnh: hai chỉ vàng sáng, rãnh tối giữa
      net(T * 0.08, T * 0.16, 'rgba(60, 36, 10, .9)');
      net(T * 0.32, T * 0.26, 'rgba(255, 238, 190, .55)');
      net(T * 0.62, T * 0.14, 'rgba(70, 40, 10, .65)');
      net(T * 0.84, T * 0.16, 'rgba(255, 232, 170, .75)');
      net(T * 0.97, T * 0.08, 'rgba(36, 20, 4, .95)');
      return;
    }
    net(T * 0.04, T * 0.08, 'rgba(56, 32, 8, .95)');
    net(T * 0.2, T * 0.2, 'rgba(255, 242, 200, .5)');
    net(T * 0.31, T * 0.06, 'rgba(255, 252, 230, .55)');
    net(T * 0.42, T * 0.1, 'rgba(66, 38, 10, .7)');
    // chuỗi hạt: bóng tối lệch xuống, rồi hạt sáng
    var buoc = Math.max(3, T * 0.26);
    ctx.save();
    ctx.translate(T * 0.03, T * 0.04);
    net(T * 0.6, T * 0.17, 'rgba(60, 34, 8, .7)', [0, buoc]);
    ctx.restore();
    net(T * 0.6, T * 0.15, 'rgba(255, 236, 180, .95)', [0, buoc]);
    net(T * 0.78, T * 0.06, 'rgba(70, 40, 10, .75)');
    net(T * 0.88, T * 0.1, 'rgba(255, 232, 170, .8)');
    net(T * 0.97, T * 0.07, 'rgba(36, 20, 4, .95)');
  }

  /** Hoa văn góc (sprite) ở một góc ngoài khung. sx, sy = ±1 (lật theo góc). */
  function hoaGoc(ctx, R, x, y, sx, sy, T, alpha) {
    var G = R.dcGoc;
    var k = T / ST;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(sx * k, sy * k);
    ctx.drawImage(G.c, -G.P, -G.P);
    ctx.restore();
  }

  /** Chóp vỏ sò (huong = 1, chĩa lên) hoặc yếm (huong = −1, chĩa xuống) tâm đáy ở (x, y). */
  function chop(ctx, R, x, y, T, huong, alpha, co) {
    var C = R.dcChop;
    var k = T / ST * (co || 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(k, k * huong);
    ctx.drawImage(C.c, -C.cx, -C.day);
    ctx.restore();
  }

  /** Chân cuộn mạ vàng của gương đứng, đáy chạm sàn ở (x, y); h = ±1 hướng cuộn. */
  function chanCuon(ctx, x, y, T, h, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x - h * T * 0.55, y - T * 0.95);
    ctx.bezierCurveTo(x - h * T * 0.1, y - T * 0.6, x + h * T * 0.15, y - T * 0.35, x + h * T * 0.75, y - T * 0.32);
    ctx.arc(x + h * T * 0.72, y - T * 0.06, T * 0.27, -Math.PI / 2, Math.PI / 2, h < 0);
    ctx.lineTo(x - h * T * 0.6, y + T * 0.2);
    ctx.quadraticCurveTo(x - h * T * 0.85, y - T * 0.4, x - h * T * 0.55, y - T * 0.95);
    ctx.closePath();
    ctx.fillStyle = vangGr(ctx, x - T, y - T, x + T, y + T * 0.3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 34, 8, .9)';
    ctx.lineWidth = Math.max(1, T * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * BÓNG PHẢN CHIẾU dưới sàn bóng của một gương đứng: vẽ (nửa độ phân giải) khung + ảnh lật quanh đường sàn ySan
   * vào canvas phụ, tô mờ dần bằng 'destination-in', rồi in xuống. Canvas phụ giữ lại theo `o.pc` (mỗi tấm một cái).
   */
  function phanChieu(ctx, R, o, ySan, alpha, img) {
    var b = hop(o);
    var cao = Math.min(R.H - ySan, b.h * 0.42);
    if (cao < R.u * 2 || alpha <= 0.01) return;
    var s = 0.5;
    var cw = Math.ceil(b.w * s) + 2;
    var ch = Math.ceil(cao * s) + 2;
    R.dcPC = R.dcPC || {};
    var c = R.dcPC[o.pc];
    if (!c || c.width !== cw || c.height !== ch) {
      c = K.makeCanvas(cw, ch);
      R.dcPC[o.pc] = c;
    }
    var g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, cw, ch);
    // (x, y) → (s(x − b.x), s(ySan − y)): lật quanh đường sàn
    g.setTransform(s, 0, 0, -s, -b.x * s, ySan * s);
    g.beginPath();
    duong(o, 0)(g);
    g.fillStyle = '#a27430';
    g.fill();
    g.save();
    g.beginPath();
    duong(o, o.T)(g);
    g.clip();
    if (img) K.drawCover(g, img, o.x, o.y, o.w, o.h, o.kb);
    else {
      g.fillStyle = R.T.blank;
      g.fillRect(o.x, o.y, o.w, o.h);
    }
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    var gr = g.createLinearGradient(0, 0, 0, ch);
    gr.addColorStop(0, 'rgba(0, 0, 0, .62)');
    gr.addColorStop(0.45, 'rgba(0, 0, 0, .22)');
    gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, cw, ch);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(c, b.x, ySan, cw / s, ch / s);
    ctx.restore();
  }

  /**
   * MỘT TẤM GƯƠNG MẠ VÀNG có ảnh. o: { slot, kieu, x, y, w, h (mặt kính), T (bề dày khung), r / rise (hình khung),
   * tre (giây trễ lúc hiện), seed, goc (hoa văn bốn góc; 'duoi' = chỉ hai góc dưới), chop (chóp vỏ sò trên đỉnh),
   * yem (yếm dưới chân), dung (gương đứng: chân cuộn + bóng dưới sàn), manh (khung mảnh), pc (khoá canvas phản chiếu) }.
   */
  function tam(ctx, R, o, lt, dur) {
    var a = S.hien(lt, dur, o.tre);
    if (a <= 0.01) return;
    var u = R.u;
    var T = o.T;
    var b = hop(o);
    var slot = o.slot;
    var img = slot ? R.image(slot.file) : null;
    o.kb = K.kenBurns(slot.index, lt, dur, 0.05);
    // gương hạ xuống nhẹ khi hiện
    var vao = K.easeOut ? K.easeOut((lt - 0.35 - (o.tre || 0)) / 1.1) : K.smooth((lt - 0.35 - (o.tre || 0)) / 1.1);
    var cx = o.x + o.w / 2;
    var cy = o.y + o.h / 2;
    var k = K.slotScale ? K.slotScale(R, slot) : 1;
    ctx.save();
    if (k !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }
    ctx.translate(0, (1 - vao) * -u * 1.2);
    var yDay = b.y + b.h;
    var ySan = yDay + (o.dung ? T * 0.55 : 0);
    // bóng đổ lên tường (gương đứng: bóng ngắn lại phía dưới để khỏi đè bóng phản chiếu)
    ctx.globalAlpha = a * 0.75;
    if (o.dung) ctx.drawImage(R.shadow, b.x - b.w * 0.32, b.y - b.h * 0.3 + u * 0.6, b.w * 1.64, b.h * 1.5);
    else ctx.drawImage(R.shadow, b.x - b.w * 0.32, b.y - b.h * 0.27 + u * 0.9, b.w * 1.64, b.h * 1.64);
    // bóng phản chiếu dưới sàn
    if (o.dung) phanChieu(ctx, R, o, ySan, a, img);
    // ánh nến hắt từ trên xuống mép trên khung
    S.quang(ctx, R, cx, b.y + b.h * 0.1, Math.max(b.w, b.h) * 0.9, a * 0.35);
    // mặt kính: bạc → ảnh
    var hienAnh = K.smooth((lt - 0.55 - (o.tre || 0)) / 0.9);
    ctx.save();
    ctx.beginPath();
    duong(o, T * 0.98)(ctx);
    ctx.clip();
    kinhBac(ctx, o, a);
    ctx.globalAlpha = a * hienAnh;
    if (img) K.drawCover(ctx, img, o.x, o.y, o.w, o.h, o.kb);
    else K.drawBlank(ctx, R, o.x, o.y, o.w, o.h, slot);
    // ánh đèn chùm in mờ ở mép trên mặt kính + bóng tối sát khung cho có độ sâu
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * 0.18;
    ctx.drawImage(R.halo, cx - o.w * 0.5, o.y - o.h * 0.55, o.w, o.h * 0.75);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    duong(o, T)(ctx);
    ctx.globalAlpha = a * 0.5;
    ctx.strokeStyle = 'rgba(8, 6, 16, .55)';
    ctx.lineWidth = u * 1.6;
    ctx.stroke();
    ctx.lineWidth = u * 0.6;
    ctx.stroke();
    tiaKinh(ctx, R, o, lt, a * hienAnh);
    ctx.restore();
    // khung vàng
    goKhung(ctx, R, o, a);
    // hoa văn
    if (o.goc) {
      var gx0 = b.x;
      var gx1 = b.x + b.w;
      var tg = o.coGoc || T;
      if (o.goc !== 'duoi') {
        hoaGoc(ctx, R, gx0, b.y, 1, 1, tg, a);
        hoaGoc(ctx, R, gx1, b.y, -1, 1, tg, a);
      }
      hoaGoc(ctx, R, gx0, yDay, 1, -1, tg, a);
      hoaGoc(ctx, R, gx1, yDay, -1, -1, tg, a);
    }
    if (o.chop) chop(ctx, R, cx, b.y + T * 0.42, T, 1, a, o.chop);
    if (o.yem) chop(ctx, R, cx, yDay - T * 0.42, T, -1, a, o.yem);
    if (o.dung) {
      chanCuon(ctx, b.x + b.w * 0.2, ySan, T, -1, a);
      chanCuon(ctx, b.x + b.w * 0.8, ySan, T, 1, a);
    }
    // pha lê ở góc / chóp lấp lánh
    ctx.globalCompositeOperation = 'lighter';
    var diem = o.kieu === 'vom' || !o.goc ? [[cx, b.y + T * 0.2], [b.x + T * 0.5, yDay - T * 0.5], [b.x + b.w - T * 0.5, yDay - T * 0.5]]
      : [[b.x + T * 0.5, b.y + T * 0.5], [b.x + b.w - T * 0.5, b.y + T * 0.5], [b.x + T * 0.5, yDay - T * 0.5], [b.x + b.w - T * 0.5, yDay - T * 0.5]];
    for (var i = 0; i < diem.length; i++) {
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.3 + K.hash(o.seed + i) * 1.2) + i * 2.3 + o.seed), 4);
      S.hat(ctx, R, diem[i][0], diem[i][1], u * (0.35 + 0.75 * nh), a * (0.2 + 0.8 * nh), true);
    }
    ctx.restore();
  }

  /** Tấm nhung tên đôi: nệm xanh đêm viền chỉ vàng đôi, tên ánh kim, gạch hoa nhỏ bên dưới. */
  function tamTen(ctx, R, cx, cy, w, h, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = en;
    var x = cx - w / 2;
    var y = cy - h / 2 + (1 - en) * u;
    K.roundRectPath(ctx, x, y, w, h, u * 0.9);
    var gr = ctx.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(14, 16, 48, .86)');
    gr.addColorStop(1, 'rgba(6, 8, 26, .9)');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + VANG + ', .85)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    K.roundRectPath(ctx, x + u * 0.55, y + u * 0.55, w - u * 1.1, h - u * 1.1, u * 0.5);
    ctx.strokeStyle = 'rgba(' + VANG + ', .4)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.stroke();
    // gạch hoa: hai vạch + viên pha lê hình thoi
    var gy = y + h * 0.78;
    ctx.strokeStyle = 'rgba(' + VANG + ', .7)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, gy);
    ctx.lineTo(cx - u * 0.9, gy);
    ctx.moveTo(cx + u * 0.9, gy);
    ctx.lineTo(cx + w * 0.22, gy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, gy - u * 0.55);
    ctx.lineTo(cx + u * 0.4, gy);
    ctx.lineTo(cx, gy + u * 0.55);
    ctx.lineTo(cx - u * 0.4, gy);
    ctx.closePath();
    ctx.fillStyle = 'rgba(' + NGA + ', .9)';
    ctx.fill();
    // chóp vỏ sò nhỏ trên nóc tấm nhung
    chop(ctx, R, cx, y + u * 0.25, u * 1.1, 1, en, 0.9);
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 5 : 4.8), gradient: true, maxWidth: w * 0.86 });
    K.put(ctx, cap, cx, y + h * 0.44, en, 0);
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* GƯƠNG VÀNG: một gương lớn góc khuyết treo thấp dưới đèn chùm, hoa văn bốn góc, yếm vỏ sò dưới chân. */
    'guong-vang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 2;
      var h = P ? H * 0.53 : H * 0.665;
      var w = P ? W * 0.79 : h * 1.4;
      var y = P ? H * 0.285 : H * 0.221;
      tam(ctx, R, { slot: s.slots[0], kieu: 'khuyet', r: u * 2.4, x: W / 2 - w / 2, y: y, w: w, h: h, T: T, tre: 0, seed: 1,
        goc: true, yem: P ? 1.1 : 0, dung: false, pc: 'a' }, lt, dur);
    },

    /* GƯƠNG VÒM + TÊN: gương đứng đỉnh vòm, chóp vỏ sò; tấm nhung tên đôi bên phải (khổ dọc: bên dưới). */
    'guong-vom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 2;
      if (P) {
        var wp = W * 0.79;
        var hp = H * 0.47;
        tam(ctx, R, { slot: s.slots[0], kieu: 'vom', rise: wp * 0.3, x: W / 2 - wp / 2, y: H * 0.29, w: wp, h: hp, T: T, tre: 0, seed: 2,
          goc: 'duoi', chop: 1.1, dung: true, pc: 'a' }, lt, dur);
        tamTen(ctx, R, W / 2, H * 0.885, W * 0.8, H * 0.085, lt, dur, 1.3);
        return;
      }
      var h = H * 0.68;
      var w = h * 0.84;
      var cx = W * 0.315;
      tam(ctx, R, { slot: s.slots[0], kieu: 'vom', rise: w * 0.32, x: cx - w / 2, y: H * 0.205, w: w, h: h, T: T, tre: 0, seed: 2,
        goc: 'duoi', chop: 0.6, dung: false, pc: 'a' }, lt, dur);
      tamTen(ctx, R, W * 0.735, H * 0.55, W * 0.36, H * 0.22, lt, dur, 1.3);
    },

    /* TRÀN GƯƠNG: ảnh gần kín màn trong khung vàng mảnh hai chỉ, hoa thị nhỏ bốn góc. */
    'tran-guong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 0.95;
      var h = P ? H * 0.71 : H * 0.8;
      var w = P ? W * 0.84 : h * 1.6;
      var y = P ? H * 0.235 : H * 0.12;
      tam(ctx, R, { slot: s.slots[0], kieu: 'chu', x: W / 2 - w / 2, y: y, w: w, h: h, T: T, coGoc: u * 1.5, tre: 0, seed: 3,
        goc: true, manh: true, pc: 'a' }, lt, dur);
    },

    /* ĐÔI GƯƠNG ĐỨNG: hai gương đứng có chân cuộn, bóng in xuống sàn bóng; đèn chùm treo giữa hai gương. */
    'doi-guong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 1.7;
      s.slots.forEach(function (slot, i) {
        if (P) {
          var wp = W * 0.72;
          var hp = H * 0.285;
          var xp = i ? W * 0.935 - T - wp : W * 0.065 + T;
          tam(ctx, R, { slot: slot, kieu: 'khuyet', r: u * 1.8, x: xp, y: H * (i ? 0.645 : 0.29), w: wp, h: hp, T: T, tre: i * 0.25,
            seed: 4 + i, goc: true, pc: 'd' + i }, lt, dur);
          return;
        }
        var h = H * 0.585;
        var w = h * 0.92;
        var cx = W * (i ? 0.725 : 0.275);
        tam(ctx, R, { slot: slot, kieu: 'khuyet', r: u * 2, x: cx - w / 2, y: H * 0.265, w: w, h: h, T: T, tre: i * 0.25,
          seed: 4 + i, goc: true, dung: true, pc: 'd' + i }, lt, dur);
      });
    },

    /* SONG VÒM: bình phong gương hai cánh đỉnh vòm, nối nhau bằng trụ vàng; khổ dọc hai vòm so le trên dưới. */
    'song-vom': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 1.6;
      if (P) {
        var wp = W * 0.72;
        var hp = H * 0.285;
        s.slots.forEach(function (slot, i) {
          var xp = i ? W * 0.955 - T - wp : W * 0.045 + T;
          tam(ctx, R, { slot: slot, kieu: 'vom', rise: wp * 0.22, x: xp, y: H * (i ? 0.66 : 0.3), w: wp, h: hp, T: T, tre: i * 0.25,
            seed: 6 + i, goc: 'duoi', chop: 0.85, pc: 'v' + i }, lt, dur);
        });
        return;
      }
      var h = H * 0.6;
      var w = W * 0.335;
      var khe = u * 1.2;
      s.slots.forEach(function (slot, i) {
        var x = i ? W / 2 + khe / 2 + T : W / 2 - khe / 2 - T - w;
        tam(ctx, R, { slot: slot, kieu: 'vom', rise: w * 0.26, x: x, y: H * 0.29, w: w, h: h, T: T, tre: i * 0.2,
          seed: 6 + i, goc: 'duoi', dung: true, pc: 'v' + i }, lt, dur);
      });
      // trụ vàng nối hai cánh: thân tiện + núm pha lê trên đỉnh
      var a = S.hien(lt, dur, 0.1);
      var y0 = H * 0.29 + w * 0.18;
      var y1 = H * 0.29 + h + T;
      ctx.save();
      ctx.globalAlpha = a;
      var gr = ctx.createLinearGradient(W / 2 - u, 0, W / 2 + u, 0);
      gr.addColorStop(0, '#6a4414');
      gr.addColorStop(0.4, '#f4d88c');
      gr.addColorStop(1, '#7a5018');
      ctx.fillStyle = gr;
      ctx.fillRect(W / 2 - u * 0.75, y0, u * 1.5, y1 - y0);
      for (var n = 0; n < 3; n++) {
        var yn = y0 + (y1 - y0) * (0.08 + n * 0.42);
        ctx.fillRect(W / 2 - u * 1.1, yn, u * 2.2, u * 0.5);
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.hat(ctx, R, W / 2, y0 - u * 0.4, u * (0.7 + 0.25 * Math.sin(lt * 2.1)), a, true);
      ctx.restore();
    },

    /* BỘ BA: gương vòm lớn giữa (dưới đèn chùm) + hai gương góc khuyết hai bên; khổ dọc: một trên, hai dưới. */
    'bo-ba': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 1.4;
      var sl = s.slots;
      if (P) {
        var w0 = W * 0.82;
        tam(ctx, R, { slot: sl[0], kieu: 'vom', rise: w0 * 0.16, x: W / 2 - w0 / 2, y: H * 0.285, w: w0, h: H * 0.3, T: T, tre: 0,
          seed: 8, goc: 'duoi', chop: 0.9, pc: 'b0' }, lt, dur);
        var wn = W * 0.37;
        [1, 2].forEach(function (k, i) {
          var xn = i ? W * 0.93 - wn : W * 0.07;
          tam(ctx, R, { slot: sl[k], kieu: 'khuyet', r: u * 1.5, x: xn, y: H * 0.645, w: wn, h: H * 0.29, T: T, tre: 0.2 + i * 0.15,
            seed: 9 + i, goc: true, pc: 'b' + k }, lt, dur);
        });
        return;
      }
      var h0 = H * 0.62;
      var w0l = W * 0.3;
      tam(ctx, R, { slot: sl[0], kieu: 'vom', rise: w0l * 0.3, x: W / 2 - w0l / 2, y: H * 0.27, w: w0l, h: h0, T: T, tre: 0,
        seed: 8, goc: 'duoi', pc: 'b0' }, lt, dur);
      var ws = W * 0.225;
      var hs = H * 0.5;
      [1, 2].forEach(function (k, i) {
        var xs = i ? W * 0.94 - ws : W * 0.06;
        tam(ctx, R, { slot: sl[k], kieu: 'khuyet', r: u * 1.6, x: xs, y: H * 0.33, w: ws, h: hs, T: T, tre: 0.2 + i * 0.15,
          seed: 9 + i, goc: true, chop: 0.7, pc: 'b' + k }, lt, dur);
      });
    },

    /* PHÒNG TRANH: hai gương ôm hai bên đèn chùm + hai gương ngang lớn bên dưới; khổ dọc lưới 2 × 2 dưới đèn chùm. */
    'phong-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var T = u * 1.25;
      s.slots.forEach(function (slot, i) {
        var o = { slot: slot, kieu: 'khuyet', r: u * 1.4, T: T, tre: i * 0.14, seed: 12 + i, goc: true, pc: 'p' + i };
        if (P) {
          o.w = W * 0.375;
          o.h = H * 0.3;
          o.x = i % 2 ? W * 0.93 - o.w : W * 0.07;
          o.y = H * (i < 2 ? 0.285 : 0.645);
        } else if (i < 2) {
          o.w = W * 0.25;
          o.h = H * 0.34;
          o.x = i ? W * 0.94 - o.w : W * 0.06;
          o.y = H * 0.09;
        } else {
          o.w = W * 0.405;
          o.h = H * 0.36;
          o.x = i === 3 ? W * 0.94 - o.w : W * 0.06;
          o.y = H * 0.54;
        }
        tam(ctx, R, o, lt, dur);
      });
    }
  };

  S.dinh('den-chum', {
    effect: 'den-chum',
    mau: [VANG, SAM, NGA],
    nen: ['#04071a', '#0e1a42', '#060a1c'],
    layouts: LAYOUTS,
    setup: function (R) {
      R.dcGoc = spriteGoc();
      R.dcChop = spriteChop();
      R.dcPC = {};
    },
    theme: {
      ink: '#fdf8ee',
      inkSoft: '#e8dcc4',
      accent: '#f2d08a',
      accentDeep: '#ffe2a8',
      line: '235, 210, 150',
      metal: [[0, '#fff8e4'], [0.32, '#f6dc98'], [0.62, '#d7a650'], [1, '#fff2d0']],
      shine: '255, 240, 210',
      textGlow: 'rgba(250, 210, 130, .38)',
      textHalo: 'rgba(6, 8, 22, .92)',
      paper: '#141a3a',
      paperStroke: 'rgba(235, 210, 150, .5)',
      printRadius: 0.4,
      blank: '#1a2048',
      blankLine: '235, 210, 150',
      blankText: '255, 244, 220',
      blankLabel: '236, 222, 196',
      shadow: 'rgba(2, 3, 12, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '4, 6, 20',
      wash: '10, 14, 40'
    }
  });
})(window);
