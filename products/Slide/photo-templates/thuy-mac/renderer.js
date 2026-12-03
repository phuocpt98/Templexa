/*
 * Mẫu slide ảnh cưới "Thuỷ Mặc Sơn Thuỷ" (thuy-mac) — bản slide ảnh của màn thông tin cùng tên (đợt 10 mẫu slide ảnh "hiệu ứng
 * đẹp" 2026-11-03). Nền + chuyển cảnh (giọt mực rơi loang ra thành bức tranh mới) là effect của màn thông tin; phần này chỉ vẽ ảnh.
 *
 * Mẫu NỀN SÁNG (giấy dó ngà): khai `sang: true` — viền ảnh là nét mực đặc + bóng mềm, không phát quang. Tông mực tàu + son đỏ.
 * Bảy bố cục lấy ĐỒ VẬT CỦA TRANH THUỶ MẶC làm ý chính:
 *   enso        1 ảnh  ảnh tròn trong vòng mực ensō, nét bút lông chạy vòng quanh rồi đóng ấn triện son
 *   cuon-tranh  1 ảnh  cuộn tranh lụa mở ra (khổ ngang: cuộn ngang mở từ giữa; khổ dọc: tranh treo buông xuống)
 *   quat-giay   2 ảnh  hai quạt giấy xoè ra, nan tre, nếp gấp sáng tối, đặt chéo nhau
 *   nui-tang    3 ảnh  ba ảnh đỉnh núi: mép trên là sống núi nét mực, chân ảnh tan vào sương
 *   tu-binh     4 ảnh  bộ tứ bình bốn bức tranh treo buông xuống lần lượt, mỗi bức một dấu son
 *   an-trien    5 ảnh  năm ảnh viền son như năm con dấu (vuông, tròn, bầu dục) lần lượt đóng xuống giấy
 *   dong-muc    6 ảnh  một nét bút lông dài uốn như dòng sông, sáu vòng ensō trên dòng, mỗi vòng một ảnh
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Nền sáng: hạt/sao phát quang của kit gần như tàng hình — mẫu này không dùng S.hat / S.saoVien; trang trí bằng mực + son.
 * ⚠️ Vòng ensō + nét sông vẽ sẵn MỘT lần (bút lông nhiều sợi, đắt), mỗi khung chỉ drawImage + cắt hình quạt để "chạy nét".
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var MUC = '38, 32, 28';
  var SON = '184, 51, 42';
  var GIAY = '244, 238, 224';
  var A0 = -1.95;        // góc bắt đầu nét ensō (vẽ sẵn)
  var QUET = 5.7;        // nét ensō chạy chừng ấy rad (chừa một khe hở như nét bút thật)

  /* ── Hình vẽ sẵn ── */

  /** Vòng ensō: bút lông 16 sợi, đầu nét đậm dày, cuối nét khô xơ và thon; vòng bán kính 0,4·sz. */
  function veEnso(sz) {
    var c = K.makeCanvas(sz, sz);
    var g = c.getContext('2d');
    var o = sz / 2;
    var rad = sz * 0.4;
    var wB = sz * 0.075;
    var NB = 16;
    var NS = 240;
    g.lineCap = 'round';
    // đầu nét: mực đọng
    g.fillStyle = 'rgba(' + MUC + ', .9)';
    g.beginPath();
    g.arc(o + Math.cos(A0) * rad, o + Math.sin(A0) * rad, wB * 0.62, 0, TAU);
    g.fill();
    for (var b = 0; b < NB; b++) {
      var lech = b / (NB - 1) - 0.5;
      var bien = Math.abs(lech) > 0.36;
      for (var j = 0; j < NS; j++) {
        var t = j / NS;
        var t2 = (j + 1) / NS;
        // khô: càng về cuối càng hay đứt, sợi ở mép đứt sớm hơn
        var kho = Math.max(0, t - (bien ? 0.35 : 0.58)) * 2.2;
        if (K.hash(b * 13.1 + Math.floor(t * (14 + b)) * 3.7) < kho) continue;
        var w1 = wB * (1.15 - 0.6 * t) * (0.92 + 0.08 * Math.sin(t * 11 + b));
        var w2 = wB * (1.15 - 0.6 * t2) * (0.92 + 0.08 * Math.sin(t2 * 11 + b));
        var g1 = A0 + QUET * t;
        var g2 = A0 + QUET * t2;
        var r1 = rad * (1 + 0.014 * Math.sin(t * 6.5 + 0.7)) + lech * w1;
        var r2 = rad * (1 + 0.014 * Math.sin(t2 * 6.5 + 0.7)) + lech * w2;
        g.strokeStyle = 'rgba(' + MUC + ', ' + (0.55 + 0.35 * K.hash(b * 7.3 + 1)).toFixed(3) + ')';
        g.lineWidth = w1 / NB * 1.9;
        g.beginPath();
        g.moveTo(o + Math.cos(g1) * r1, o + Math.sin(g1) * r1);
        g.lineTo(o + Math.cos(g2) * r2, o + Math.sin(g2) * r2);
        g.stroke();
      }
    }
    return c;
  }

  /** Ấn triện son: vuông bo nhẹ, viền trong khắc trắng, hai cột "chữ" ước lệ (giống ấn ở màn thông tin). */
  function veAn(sz) {
    var c = K.makeCanvas(sz, sz);
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(' + SON + ', .92)';
    K.roundRectPath(g, 0, 0, sz, sz, sz * 0.06);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000';
    g.fillStyle = '#000';
    g.lineWidth = sz * 0.045;
    g.strokeRect(sz * 0.12, sz * 0.12, sz * 0.76, sz * 0.76);
    var b = sz * 0.055;
    [[0.22, 0.46], [0.54, 0.78]].forEach(function (cot, k) {
      var x0 = sz * cot[0];
      var x1 = sz * cot[1];
      var xm = (x0 + x1) / 2;
      g.fillRect(x0, sz * 0.24, x1 - x0, b);
      g.fillRect(x0 + sz * 0.03, sz * 0.37, x1 - x0 - sz * 0.06, b);
      g.fillRect(xm - b / 2, sz * 0.24, b, sz * 0.22);
      g.lineWidth = b;
      g.strokeRect(x0 + sz * 0.03, sz * 0.52, x1 - x0 - sz * 0.06, sz * 0.12);
      g.fillRect(k ? x0 : xm - b / 2, sz * 0.68, k ? x1 - x0 : b, k ? b : sz * 0.12);
    });
    // vài chỗ mòn
    for (var i = 0; i < 26; i++) {
      g.beginPath();
      g.arc(K.hash(i * 3.1) * sz, K.hash(i * 5.7) * sz, sz * (0.006 + 0.012 * K.hash(i * 7.3)), 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Lấy mẫu đường cong Catmull-Rom qua các điểm, `buoc` mẫu mỗi đoạn. */
  function duongCong(pts, buoc) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < buoc; j++) {
        var t = j / buoc;
        var t2 = t * t;
        var t3 = t2 * t;
        out.push([0, 1].map(function (k) {
          return 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        }));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  /** Nét bút lông dài qua `pts` (dòng sông mực), dày w0, nhiều sợi, nhạt dần về cuối; vẽ sẵn theo khổ. */
  function netSong(R, pts, w0) {
    var khoa = 'song|' + R.W + 'x' + R.H;
    if (R.bo[khoa]) return R.bo[khoa];
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var m = duongCong(pts, 24);
    var n = m.length;
    g.lineCap = 'round';
    // loang nhạt hai bên dòng
    g.strokeStyle = 'rgba(' + MUC + ', .06)';
    g.lineWidth = w0 * 4;
    g.beginPath();
    m.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.stroke();
    for (var b = 0; b < 12; b++) {
      var lech = (b / 11 - 0.5);
      for (var i = 0; i < n - 1; i++) {
        var t = i / (n - 1);
        if (K.hash(b * 9.7 + Math.floor(t * 30) * 2.3) < Math.max(0, Math.abs(lech) * 1.4 - 0.2 + t * 0.3)) continue;
        var w = w0 * (0.55 + 0.45 * Math.sin(t * Math.PI)) * (0.85 + 0.15 * Math.sin(t * 17 + b));
        var dx = m[i + 1][0] - m[i][0];
        var dy = m[i + 1][1] - m[i][1];
        var d = Math.max(1e-3, Math.hypot(dx, dy));
        var nx = -dy / d * lech * w;
        var ny = dx / d * lech * w;
        g.strokeStyle = 'rgba(' + MUC + ', ' + ((0.3 + 0.35 * K.hash(b * 3.3)) * (1 - t * 0.35)).toFixed(3) + ')';
        g.lineWidth = w / 12 * 2;
        g.beginPath();
        g.moveTo(m[i][0] + nx, m[i][1] + ny);
        g.lineTo(m[i + 1][0] + nx, m[i + 1][1] + ny);
        g.stroke();
      }
    }
    if (Object.keys(R.bo).length > 6) R.bo = {};
    R.bo[khoa] = c;
    return c;
  }

  /* ── Mảnh vẽ mỗi khung ── */

  /** Vòng ensō bán kính rad ở (cx, cy): nét "chạy" tới tỉ lệ p (0..1) bằng cách cắt hình quạt; xoay `lech` để mỗi vòng một chỗ hở. */
  function enso(ctx, R, cx, cy, rad, p, alpha, lech) {
    if (alpha <= 0.01 || p <= 0) return;
    var D = rad / 0.4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(lech || 0);
    if (p < 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, D, A0 - 0.35, A0 + QUET * p + 0.02);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(R.enso, -D / 2, -D / 2, D, D);
    ctx.restore();
  }

  /** Đóng ấn: con dấu son cỡ sz ở (x, y), hiện từ giây `tre` — ấn to hơn một chút rồi "dập" xuống. */
  function dongAn(ctx, R, x, y, sz, lt, dur, tre, goc) {
    var k = K.easeOut((lt - tre) / 0.35);
    var a = k * K.leave(lt, dur, 0.8);
    if (a <= 0.01) return;
    var s = sz * (1 + 0.35 * (1 - k));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(goc || 0);
    ctx.drawImage(R.an, -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  /** Ảnh cắt theo `hinh`, chân ảnh (phần `day` dưới cùng) tan vào sương giấy. */
  function anhSuong(ctx, R, slot, hinh, x, y, w, h, lt, dur, alpha, day) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, 0.06));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    var gr = ctx.createLinearGradient(0, y + h * (1 - day), 0, y + h);
    gr.addColorStop(0, 'rgba(' + GIAY + ', 0)');
    gr.addColorStop(0.6, 'rgba(' + GIAY + ', .7)');
    gr.addColorStop(1, 'rgba(' + GIAY + ', 1)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y + h * (1 - day), w, h * day + 2);
    ctx.restore();
  }

  /** Dải sương trôi ngang (giấy sáng mờ) quanh cao độ y. */
  function suong(ctx, R, y, cao, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var W = R.W;
    ctx.save();
    for (var i = 0; i < 4; i++) {
      var w = W * (0.5 + 0.3 * K.hash(seed + i));
      var x = ((K.hash(seed + i * 2.3) * (W + w) + lt * R.u * (1.2 + i * 0.4) * (i % 2 ? 1 : -1)) % (W + w) + (W + w)) % (W + w) - w;
      ctx.globalAlpha = alpha * (0.5 + 0.3 * K.hash(seed + i * 4.1));
      ctx.drawImage(R.suong, x, y - cao / 2 + (K.hash(seed + i * 5.3) - 0.5) * cao * 0.6, w, cao);
    }
    ctx.restore();
  }

  /** Bóng đổ mềm của một tấm phẳng trên giấy (hai lớp chữ nhật lệch xuống). */
  function bongTam(ctx, R, x, y, w, h, alpha) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(70, 54, 40, .1)';
    ctx.fillRect(x + u * 0.2, y + u * 0.5, w + u * 0.9, h + u * 0.9);
    ctx.fillStyle = 'rgba(70, 54, 40, .14)';
    ctx.fillRect(x + u * 0.25, y + u * 0.35, w + u * 0.25, h + u * 0.35);
    ctx.restore();
  }

  /** Trục gỗ cuộn tranh: thanh tròn nâu sẫm, hai đầu núm sáng. Nằm ngang nếu `ngang`, tâm (cx, cy), dài d, dày t. */
  function truc(ctx, cx, cy, d, t, ngang) {
    var x = ngang ? cx - d / 2 : cx - t / 2;
    var y = ngang ? cy - t / 2 : cy - d / 2;
    var gr = ngang ? ctx.createLinearGradient(0, y, 0, y + t) : ctx.createLinearGradient(x, 0, x + t, 0);
    gr.addColorStop(0, '#6b4e38');
    gr.addColorStop(0.45, '#3a281c');
    gr.addColorStop(1, '#1f150e');
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, x, y, ngang ? d : t, ngang ? t : d, t * 0.4);
    ctx.fill();
    ctx.fillStyle = '#a88a62';
    var k = t * 0.9;
    if (ngang) {
      K.roundRectPath(ctx, x - k * 0.6, y - t * 0.08, k, t * 1.16, k * 0.3);
      ctx.fill();
      K.roundRectPath(ctx, x + d - k * 0.4, y - t * 0.08, k, t * 1.16, k * 0.3);
    } else {
      K.roundRectPath(ctx, x - t * 0.08, y - k * 0.6, t * 1.16, k, k * 0.3);
      ctx.fill();
      K.roundRectPath(ctx, x - t * 0.08, y + d - k * 0.4, t * 1.16, k, k * 0.3);
    }
    ctx.fill();
  }

  /**
   * Tranh treo (cuộn dọc) khung (x, y, w, h) buông xuống tới tỉ lệ `mo`: dây + đinh treo, lụa viền, dải thiên / địa sẫm,
   * chỉ vàng trên dưới ảnh, trục cuộn chạy theo mép dưới. Trả hộp ảnh để đặt ấn.
   */
  function tranhTreo(ctx, R, slot, x, y, w, h, mo, lt, dur, a) {
    var u = R.u;
    var vh = Math.max(h * 0.02, h * mo);
    var px = x + w * 0.08;
    var pw = w * 0.84;
    var py = y + h * 0.15;
    var ph = h * 0.74;
    if (a <= 0.01) return [px, py, pw, ph];
    ctx.save();
    ctx.globalAlpha = a;
    // dây treo + đinh
    ctx.strokeStyle = 'rgba(70, 52, 38, .8)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22, y);
    ctx.lineTo(x + w / 2, y - h * 0.045);
    ctx.lineTo(x + w * 0.78, y);
    ctx.stroke();
    ctx.fillStyle = '#3a281c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y - h * 0.045, u * 0.35, 0, TAU);
    ctx.fill();
    bongTam(ctx, R, x, y, w, vh, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - u, y - u, w + u * 2, vh + u);
    ctx.clip();
    // lụa viền + dải thiên (trên) / địa (dưới)
    ctx.fillStyle = '#e2d8c2';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#6a5f4f';
    ctx.fillRect(x, y, w, h * 0.1);
    ctx.fillRect(x, y + h * 0.93, w, h * 0.07);
    ctx.strokeStyle = 'rgba(120, 100, 76, .5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    // chỉ vàng trên / dưới ảnh
    ctx.fillStyle = '#b89b62';
    ctx.fillRect(px, py - h * 0.022, pw, h * 0.014);
    ctx.fillRect(px, py + ph + h * 0.008, pw, h * 0.014);
    ctx.restore();
    ctx.restore();
    S.anh(ctx, R, slot, function (g) { g.rect(px, py, pw, Math.max(0, Math.min(ph, y + vh - py))); }, px, py, pw, ph, lt, dur, a);
    ctx.save();
    ctx.globalAlpha = a;
    if (y + vh > py) {
      ctx.strokeStyle = 'rgba(' + MUC + ', .55)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(px, py, pw, Math.min(ph, y + vh - py));
    }
    truc(ctx, x + w / 2, y, w * 1.02, h * 0.016, true);
    truc(ctx, x + w / 2, y + vh, w * 1.1, h * 0.028, true);
    ctx.restore();
    return [px, py, pw, ph];
  }

  /** Cuộn ngang (khổ ngang) khung (x, y, w, h) mở từ giữa ra hai bên tới tỉ lệ `mo`; hai trục chạy theo mép. */
  function cuonNgang(ctx, R, slot, x, y, w, h, mo, lt, dur, a) {
    var u = R.u;
    var cx = x + w / 2;
    var vw = Math.max(w * 0.02, w * mo);
    var vx = cx - vw / 2;
    var px = x + w * 0.085;
    var pw = w * 0.83;
    var py = y + h * 0.11;
    var ph = h * 0.78;
    if (a <= 0.01) return;
    bongTam(ctx, R, vx, y, vw, h, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.save();
    ctx.beginPath();
    ctx.rect(vx, y - u, vw, h + u * 2);
    ctx.clip();
    ctx.fillStyle = '#e2d8c2';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#6a5f4f';
    ctx.fillRect(x, y, w * 0.045, h);
    ctx.fillRect(x + w * 0.955, y, w * 0.045, h);
    ctx.strokeStyle = 'rgba(120, 100, 76, .5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = '#b89b62';
    ctx.fillRect(px - w * 0.016, py, w * 0.009, ph);
    ctx.fillRect(px + pw + w * 0.007, py, w * 0.009, ph);
    ctx.restore();
    ctx.restore();
    var l = Math.max(px, vx);
    var r = Math.min(px + pw, vx + vw);
    if (r > l) {
      S.anh(ctx, R, slot, function (g) { g.rect(l, py, r - l, ph); }, px, py, pw, ph, lt, dur, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(' + MUC + ', .55)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(l, py, r - l, ph);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = a;
    truc(ctx, vx, y + h / 2, h * 1.1, w * 0.016, false);
    truc(ctx, vx + vw, y + h / 2, h * 1.1, w * 0.016, false);
    ctx.restore();
  }

  /**
   * Quạt giấy chốt ở (px, py), bán kính r1, xoè `span` rad tới tỉ lệ `mo`: nan tre dưới, giấy là ảnh, nếp gấp sáng tối
   * xen kẽ, hai nan cái sẫm, đinh chốt + tua son.
   */
  function quatGiay(ctx, R, slot, px, py, r1, span, mo, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var r0 = r1 * 0.34;
    var hf = span / 2;
    var half = hf * (0.1 + 0.9 * mo);
    var dir = -Math.PI / 2 + Math.sin(lt * 0.5) * 0.012;
    var a0 = dir - half;
    var a1 = dir + half;
    var N = 15;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    for (var i = 0; i < N; i++) {
      var g = a0 + (a1 - a0) * i / (N - 1);
      ctx.strokeStyle = '#5a4230';
      ctx.lineWidth = u * 0.45;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(g) * (r0 + r1 * 0.04), py + Math.sin(g) * (r0 + r1 * 0.04));
      ctx.stroke();
    }
    ctx.restore();
    var bx = px - r1 * Math.sin(hf);
    var by = py - r1;
    var bh = r1 - r0 * Math.cos(hf);
    S.quang(ctx, R, px, py - r1 * 0.55, r1 * 1.6, a * 0.6);
    var hinh = S.quat(px, py, r0, r1, a0, a1);
    S.anh(ctx, R, slot, hinh, bx, by, r1 * Math.sin(hf) * 2, bh, lt, dur, a);
    // nếp gấp: dải sáng / tối xen kẽ giữa hai nan
    ctx.save();
    ctx.globalAlpha = a;
    for (i = 0; i < N - 1; i++) {
      var g0 = a0 + (a1 - a0) * i / (N - 1);
      var g1 = a0 + (a1 - a0) * (i + 1) / (N - 1);
      ctx.fillStyle = i % 2 ? 'rgba(40, 28, 18, .09)' : 'rgba(255, 250, 238, .1)';
      ctx.beginPath();
      S.quat(px, py, r0, r1, g0, g1)(ctx);
      ctx.fill();
    }
    ctx.restore();
    S.vien(ctx, R, hinh, a, 0.55);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    [a0, a1].forEach(function (g) {
      ctx.strokeStyle = '#2e2016';
      ctx.lineWidth = u * 0.75;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(g) * r1 * 1.01, py + Math.sin(g) * r1 * 1.01);
      ctx.stroke();
    });
    ctx.fillStyle = '#2a1e16';
    ctx.beginPath();
    ctx.arc(px, py, u * 0.75, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#b89b62';
    ctx.lineWidth = Math.max(1, u * 0.15);
    ctx.stroke();
    // tua son (chỉ vẽ khi còn chỗ dưới chốt)
    if (py + u * 6 < R.H - u * 1.5) {
      var lac = Math.sin(lt * 1.1) * u * 0.5;
      ctx.strokeStyle = 'rgba(' + SON + ', .9)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      ctx.moveTo(px, py + u * 0.7);
      ctx.lineTo(px + lac * 0.5, py + u * 2.6);
      ctx.stroke();
      for (var k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(px + lac * 0.5, py + u * 2.6);
        ctx.lineTo(px + lac + k * u * 0.25, py + u * 5.2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Một ảnh đỉnh núi trong khung (x, y, w, h): mép trên là sống núi (đỉnh ở x + w·dinh), mép trên tối đa thấp 0,2·h so với
   * đỉnh nên mặt người ở 0,4·h không bao giờ bị cắt; chân ảnh tan vào sương; sống núi tô nét mực + chấm rêu.
   */
  function dinhNui(ctx, R, slot, x, y, w, h, dinh, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var d = h * 0.2;
    var xp = x + w * dinh;
    var B = [
      [x, y + d * 0.85], [x + w * dinh * 0.45, y + d * 0.8], [x + w * dinh * 0.72, y + d * 0.05], [xp, y],
      [xp + (x + w - xp) * 0.32, y + d * 0.05], [xp + (x + w - xp) * 0.62, y + d * 0.6], [x + w, y + d * 0.7]
    ];
    function song(g) {
      g.moveTo(B[0][0], B[0][1]);
      g.bezierCurveTo(B[1][0], B[1][1], B[2][0], B[2][1], B[3][0], B[3][1]);
      g.bezierCurveTo(B[4][0], B[4][1], B[5][0], B[5][1], B[6][0], B[6][1]);
    }
    var hinh = function (g) {
      song(g);
      g.lineTo(x + w, y + h);
      g.lineTo(x, y + h);
      g.closePath();
    };
    anhSuong(ctx, R, slot, hinh, x, y, w, h, lt, dur, a, 0.32);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    song(ctx);
    ctx.strokeStyle = 'rgba(' + MUC + ', .14)';
    ctx.lineWidth = u * 1.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(' + MUC + ', .85)';
    ctx.lineWidth = u * 0.42;
    ctx.stroke();
    // hai mép bên: nét mực mảnh nhạt dần xuống sương
    [[x, y + d * 0.85], [x + w, y + d * 0.7]].forEach(function (p) {
      var gr = ctx.createLinearGradient(0, p[1], 0, y + h * 0.75);
      gr.addColorStop(0, 'rgba(' + MUC + ', .6)');
      gr.addColorStop(1, 'rgba(' + MUC + ', 0)');
      ctx.strokeStyle = gr;
      ctx.lineWidth = Math.max(1, u * 0.18);
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[0], y + h * 0.75);
      ctx.stroke();
    });
    // chấm rêu dọc sống núi
    ctx.fillStyle = 'rgba(' + MUC + ', .85)';
    for (var i = 0; i < 9; i++) {
      var t = (i + 0.5) / 9;
      var seg = t < 0.5 ? 0 : 3;
      var tt = t < 0.5 ? t * 2 : t * 2 - 1;
      var m = 1 - tt;
      var px = m * m * m * B[seg][0] + 3 * m * m * tt * B[seg + 1][0] + 3 * m * tt * tt * B[seg + 2][0] + tt * tt * tt * B[seg + 3][0];
      var py = m * m * m * B[seg][1] + 3 * m * m * tt * B[seg + 1][1] + 3 * m * tt * tt * B[seg + 2][1] + tt * tt * tt * B[seg + 3][1];
      if (K.hash(slot.index * 7 + i * 3.1) < 0.45) continue;
      ctx.beginPath();
      ctx.ellipse(px, py - u * 0.25, u * (0.25 + 0.2 * K.hash(i * 4.4)), u * 0.18, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /* Hình con dấu cho bố cục ấn triện, nới ra `pad` (để vẽ viền son bên ngoài ảnh). */
  function hinhAn(kieu, cx, cy, w, h, pad) {
    var W2 = w / 2 + pad;
    var H2 = h / 2 + pad;
    if (kieu === 'vuong') return function (g) { K.roundRectPath(g, cx - W2, cy - H2, W2 * 2, H2 * 2, Math.min(W2, H2) * 0.06); };
    return function (g) { g.ellipse(cx, cy, W2, H2, 0, 0, TAU); };
  }

  /* Năm con dấu: [x theo W, y theo H, rộng, cao (theo cạnh ngắn), kiểu]; khổ dọc bảng riêng. Ảnh đầu là con dấu lớn giữa. */
  var AN_NGANG = [
    [0.5, 0.5, 0.5, 0.76, 'vuong'], [0.19, 0.29, 0.38, 0.38, 'tron'], [0.81, 0.27, 0.42, 0.34, 'bau'],
    [0.19, 0.74, 0.42, 0.34, 'bau'], [0.81, 0.72, 0.38, 0.38, 'tron']
  ];
  var AN_DOC = [
    [0.5, 0.5, 0.64, 0.66, 'vuong'], [0.25, 0.155, 0.38, 0.38, 'tron'], [0.74, 0.155, 0.4, 0.34, 'bau'],
    [0.26, 0.845, 0.4, 0.34, 'bau'], [0.75, 0.845, 0.38, 0.38, 'tron']
  ];

  /* Sáu vòng trên dòng mực (khổ ngang): [x theo W, y theo H, bán kính theo cạnh ngắn]; khổ dọc đổi x ↔ y. */
  var SAU = [[0.128, 0.35, 0.16], [0.277, 0.66, 0.175], [0.426, 0.34, 0.175], [0.575, 0.66, 0.175], [0.724, 0.34, 0.175], [0.872, 0.65, 0.16]];

  var LAYOUTS = {
    /* ENSŌ: ảnh tròn, nét bút lông chạy một vòng quanh ảnh (chừa khe hở), xong thì đóng ấn son, tên đôi bên dưới. */
    'enso': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var rad = P ? W * 0.4 : H * 0.37;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.45;
      var p = K.easeInOut((lt - 0.2) / 1.5);
      var ra = rad * 0.93;
      S.quang(ctx, R, cx, cy, rad * 2.3, a * 0.5);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, ra * (0.9 + 0.1 * p)), cx - ra, cy - ra, ra * 2, ra * 2, lt, dur, a);
      enso(ctx, R, cx, cy, rad, p, a, 0);
      dongAn(ctx, R, cx + rad * 0.86, cy + rad * 0.86, u * 3.6, lt, dur, 1.75, 0.04);
      S.ten(ctx, R, W / 2, P ? H * 0.71 : H * 0.93, lt, dur, 1.5);
    },

    /* CUỘN TRANH: khổ ngang là cuộn ngang mở từ giữa ra; khổ dọc là tranh treo buông xuống; đóng ấn góc ảnh, tên bên dưới. */
    'cuon-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var mo = K.easeInOut((lt - 0.25) / 1.6);
      if (P) {
        var b = tranhTreo(ctx, R, s.slots[0], W * 0.13, H * 0.09, W * 0.74, H * 0.76, mo, lt, dur, a);
        dongAn(ctx, R, b[0] + b[2] - u * 2.6, b[1] + b[3] - u * 2.6, u * 3, lt, dur, 2, -0.03);
        S.ten(ctx, R, W / 2, H * 0.935, lt, dur, 1.7);
      } else {
        cuonNgang(ctx, R, s.slots[0], W * 0.07, H * 0.11, W * 0.86, H * 0.71, mo, lt, dur, a);
        dongAn(ctx, R, W * 0.07 + W * 0.86 * 0.915 - u * 2.4, H * 0.11 + H * 0.71 * 0.89 - u * 2.4, u * 2.8, lt, dur, 2, -0.03);
        S.ten(ctx, R, W / 2, H * 0.93, lt, dur, 1.7);
      }
    },

    /* QUẠT GIẤY: hai quạt xoè lần lượt, đặt chéo (ngang: trên trái / dưới phải; dọc: trên / dưới), tên đôi ở chỗ trống. */
    'quat-giay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var D = P
        ? [[W * 0.5, H * 0.43, W * 0.5, 2.27], [W * 0.5, H * 0.905, W * 0.5, 2.27]]
        : [[W * 0.3, H * 0.62, H * 0.52, 2.1], [W * 0.7, H * 0.95, H * 0.52, 2.1]];
      s.slots.forEach(function (slot, i) {
        var d = D[i];
        var mo = K.easeOut((lt - 0.3 - i * 0.3) / 1.2);
        quatGiay(ctx, R, slot, d[0], d[1], d[2], d[3], mo, lt, dur, S.hien(lt, dur, i * 0.3));
      });
      if (P) {
        S.ten(ctx, R, W / 2, H * 0.53, lt, dur, 1.6);
      } else {
        S.ten(ctx, R, W * 0.74, H * 0.2, lt, dur, 1.6);
        dongAn(ctx, R, W * 0.74, H * 0.31, u * 2.8, lt, dur, 1.9, 0.03);
      }
    },

    /* NÚI TẦNG: ba ảnh là ba đỉnh núi cao thấp khác nhau, trồi lên lần lượt; sống núi nét mực, chân tan vào sương trôi. */
    'nui-tang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      // [x, y, w, h, đỉnh]
      var D = P
        ? [[0.07, 0.08, 0.86, 0.26, 0.36], [0.07, 0.385, 0.86, 0.26, 0.62], [0.07, 0.69, 0.86, 0.26, 0.42]]
        : [[0.04, 0.3, 0.29, 0.6, 0.4], [0.355, 0.12, 0.29, 0.78, 0.55], [0.67, 0.34, 0.29, 0.56, 0.36]];
      s.slots.forEach(function (slot, i) {
        var d = D[i];
        var troi = (1 - K.easeOut((lt - 0.25 - i * 0.18) / 1.4)) * H * 0.08;
        dinhNui(ctx, R, slot, d[0] * W, d[1] * H + troi, d[2] * W, d[3] * H, d[4], lt, dur, S.hien(lt, dur, i * 0.18));
      });
      if (P) {
        suong(ctx, R, H * 0.355, H * 0.07, lt, a0 * 0.7, 3);
        suong(ctx, R, H * 0.66, H * 0.07, lt, a0 * 0.7, 7);
        suong(ctx, R, H * 0.955, H * 0.08, lt, a0 * 0.8, 11);
      } else {
        suong(ctx, R, H * 0.88, H * 0.16, lt, a0 * 0.8, 5);
      }
    },

    /* TỨ BÌNH: bốn bức tranh treo buông xuống lần lượt (khổ dọc 2 × 2), mỗi bức một dấu son ở góc ảnh. */
    'tu-binh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.4 : W * 0.2;
      var h = P ? H * 0.41 : H * 0.8;
      s.slots.forEach(function (slot, i) {
        var x = P ? (i % 2 ? W * 0.53 : W * 0.07) : W * (0.04 + i * 0.24);
        var y = P ? (i < 2 ? H * 0.06 : H * 0.53) : H * 0.12;
        var mo = K.easeInOut((lt - 0.25 - i * 0.2) / 1.5);
        var b = tranhTreo(ctx, R, slot, x, y, w, h, mo, lt, dur, S.hien(lt, dur, i * 0.2));
        dongAn(ctx, R, b[0] + b[2] - u * 1.8, b[1] + b[3] - u * 1.8, u * 2, lt, dur, 1.9 + i * 0.2, (i % 2 ? 1 : -1) * 0.04);
      });
    },

    /* ẤN TRIỆN: năm ảnh viền son như năm con dấu (vuông lớn giữa, tròn, bầu dục) lần lượt dập xuống giấy. */
    'an-trien': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ngan = Math.min(W, H);
      var T = P ? AN_DOC : AN_NGANG;
      s.slots.forEach(function (slot, i) {
        var d = T[i];
        var cx = d[0] * W;
        var cy = d[1] * H;
        var w = d[2] * ngan;
        var h = d[3] * ngan;
        var tre = 0.3 + i * 0.22;
        var k = K.easeOut((lt - tre) / 0.4);
        var a = S.hien(lt, dur, i * 0.22);
        if (a <= 0.01) return;
        var sc = 1 + 0.16 * (1 - k);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.translate(-cx, -cy);
        S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.25, a * 0.5);
        S.anh(ctx, R, slot, hinhAn(d[4], cx, cy, w, h, 0), cx - w / 2, cy - h / 2, w, h, lt, dur, a);
        ctx.globalAlpha = a;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(' + SON + ', .92)';
        ctx.lineWidth = u * 1.1;
        ctx.beginPath();
        hinhAn(d[4], cx, cy, w, h, u * 0.5)(ctx);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, u * 0.22);
        ctx.beginPath();
        hinhAn(d[4], cx, cy, w, h, u * 1.55)(ctx);
        ctx.stroke();
        // chỗ mòn trên viền son (chấm màu giấy) — như dấu đóng thật
        ctx.fillStyle = 'rgba(' + GIAY + ', .9)';
        for (var j = 0; j < 16; j++) {
          var g = K.hash(slot.index * 3 + j * 2.7) * TAU;
          var c = Math.cos(g);
          var sn = Math.sin(g);
          var W2 = w / 2 + u * 0.5;
          var H2 = h / 2 + u * 0.5;
          var tl = d[4] === 'vuong' ? 1 / Math.max(Math.abs(c) / W2, Math.abs(sn) / H2) : 1 / Math.sqrt(c * c / (W2 * W2) + sn * sn / (H2 * H2));
          ctx.beginPath();
          ctx.arc(cx + c * tl, cy + sn * tl, u * (0.1 + 0.18 * K.hash(j * 5.1 + slot.index)), 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      });
      var d0 = T[0];
      dongAn(ctx, R, d0[0] * W + d0[2] * ngan / 2 - u * 2.2, d0[1] * H + d0[3] * ngan / 2 - u * 2.2, u * 2.6, lt, dur, 1.6, 0.03);
    },

    /* DÒNG MỰC: một nét bút lông dài uốn như dòng sông, sáu vòng ensō trên dòng — nét vòng chạy lần lượt, ảnh hiện trong vòng. */
    'dong-muc': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ngan = Math.min(W, H);
      var a0 = S.hien(lt, dur);
      var pts = SAU.map(function (c) { return P ? [c[1] * W, c[0] * H] : [c[0] * W, c[1] * H]; });
      var dau = P ? [W * 0.12, -H * 0.02] : [-W * 0.02, H * 0.12];
      var cuoi = P ? [W * 0.88, H * 1.02] : [W * 1.02, H * 0.88];
      var c = netSong(R, [dau].concat(pts, [cuoi]), u * 2.6);
      // nét sông "chảy" từ đầu tới cuối: cắt theo trục chính
      var k = K.easeInOut((lt - 0.15) / 1.6);
      if (a0 > 0.01 && k > 0) {
        ctx.save();
        ctx.globalAlpha = a0;
        ctx.beginPath();
        if (P) ctx.rect(0, 0, W, H * k);
        else ctx.rect(0, 0, W * k, H);
        ctx.clip();
        ctx.drawImage(c, 0, 0);
        ctx.restore();
      }
      s.slots.forEach(function (slot, i) {
        var q = SAU[i];
        var x = pts[i][0];
        var y = pts[i][1] + Math.sin(lt * 0.5 + i * 1.3) * u * 0.25;
        var r = q[2] * ngan;
        var a = S.hien(lt, dur, i * 0.15);
        var p = K.easeInOut((lt - 0.3 - i * 0.15) / 1.2);
        var ra = r * 0.92;
        S.quang(ctx, R, x, y, r * 2.3, a * 0.45);
        S.anh(ctx, R, slot, S.tron(x, y, ra), x - ra, y - ra, ra * 2, ra * 2, lt, dur, a);
        enso(ctx, R, x, y, r, p, a, i * 1.15);
      });
      dongAn(ctx, R, pts[5][0] + SAU[5][2] * ngan * 0.8, pts[5][1] + SAU[5][2] * ngan * 0.8 * (P ? -1 : 1), u * 2.6, lt, dur, 2.1, 0.03);
    }
  };

  S.dinh('thuy-mac', {
    effect: 'thuy-mac',
    sang: true,
    mau: [MUC, '90, 72, 54', SON],
    nen: ['#f6f0e2', '#f1e8d4', '#ece2cc'],
    setup: function (R) {
      R.bo = {};
      R.enso = veEnso(640);
      R.an = veAn(128);
      R.suong = K.radialSprite(128, [[0, 'rgba(' + GIAY + ', .9)'], [0.5, 'rgba(' + GIAY + ', .45)'], [1, 'rgba(' + GIAY + ', 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#2a2420',
      inkSoft: '#5a4c40',
      accent: '#b8332a',
      accentDeep: '#8c2a22',
      line: '120, 96, 74',
      metal: [[0, '#2a2420'], [0.45, '#4a3e34'], [0.72, '#8c2a22'], [1, '#2a2420']],
      shine: '255, 250, 240',
      textGlow: 'rgba(246, 240, 226, .85)',
      textHalo: 'rgba(246, 240, 226, .8)',
      paper: '#fbf7ee',
      paperStroke: 'rgba(60, 46, 34, .18)',
      printRadius: 0.3,
      blank: '#e8dfcc',
      blankLine: '120, 96, 74',
      blankText: '90, 74, 58',
      blankLabel: '110, 92, 74',
      shadow: 'rgba(60, 46, 34, .3)',
      shadowAlpha: 0.32,
      portraitShadowAlpha: 0.3,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '160, 146, 120',
      wash: '244, 238, 224'
    }
  });
})(window);
