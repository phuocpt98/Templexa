/*
 * Mẫu slide ảnh cưới "Bản Tình Ca Vinyl" (vinyl) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (góc phòng nghe nhạc retro: tường giấy hoa văn atomic, đèn thả đồng thau, kệ bìa đĩa, máy hát đĩa than, loa kèn
 * gramophone) + chuyển cảnh (đĩa than khổng lồ trượt vào, kim hạ, đĩa quay vút, sóng âm + nốt nhạc vàng bung ra) là effect
 * của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN TỐI: viền phát quang vàng đồng. Bảy bố cục lấy ĐĨA THAN + MÁY HÁT làm ý chính:
 *   dia-than     1 ảnh  ảnh là nhãn giữa một đĩa than lớn đang quay, cần kim đồng thau đặt trên rãnh; tên đôi trên bảng đồng
 *   loa-ken      1 ảnh  ảnh nằm trong miệng loa kèn gramophone (loe cánh đồng thau), cổ loa uốn xuống hộp gỗ, nốt nhạc bay
 *   song-dia     2 ảnh  đôi đĩa than song ca (khổ dọc chồng trên dưới), mỗi đĩa một cần kim, nốt nhạc nối hai đĩa
 *   ke-dia       3 ảnh  ba bìa đĩa dựng nghiêng trên kệ gỗ, đĩa đen nhô khỏi miệng bao (khổ dọc 1 trên, 2 dưới)
 *   khuong-nhac  4 ảnh  khuông nhạc năm dòng lượn sóng, bốn ảnh tròn là đầu nốt, đuôi nốt + gạch nối vàng
 *   dia-don      5 ảnh  năm đĩa đơn trong bao giấy khoét lỗ tròn: ảnh là nhãn đĩa nhìn qua lỗ, mép đĩa nhô ra ngoài bao
 *   tuong-bia    6 ảnh  sáu bìa đĩa treo tường, mỗi bìa một dải hoa văn giữa thế kỷ, đèn rọi quét ngang
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Ảnh nhãn đĩa KHÔNG quay (quay = mặt người lộn ngược). Cảm giác đĩa quay đến từ lớp "ánh rãnh" (cung sáng ngắn trên
 *    rãnh) xoay 33⅓ vòng/phút quanh tâm — vẽ sẵn thành ảnh, mỗi khung chỉ drawImage có xoay.
 * ⚠️ Mặt đĩa (rãnh + vệt phản chiếu đứng yên) vẽ sẵn theo bán kính (bộ đệm ≤ 12 cỡ).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var DONG = '240, 196, 110';
  var CAM = '214, 120, 50';
  var KEM = '255, 240, 210';
  // màu nhấn của màn thông tin: mù tạt, cherry, ngọc
  var NHAN = ['#d99f30', '#b8283c', '#4fa696'];
  var NHAN_SANG = ['#f6d27c', '#f39a92', '#c2efe2'];
  var VONG = 33.333 / 60 * TAU;                                       // rad / giây

  /* ───────────── đĩa than ───────────── */

  /** Mặt đĩa vẽ sẵn: nền đen, rãnh đồng tâm, vành ngoài, hai vệt phản chiếu chéo đứng yên. Lòng nhãn để trống. */
  function matDia(R, Rd, kNhan) {
    var bo = R.diaCache || (R.diaCache = {});
    var khoa = Math.round(Rd) + '|' + kNhan;
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 12) bo = R.diaCache = {};
    var D = Math.ceil(Rd * 2 + 4);
    var o = D / 2;
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var rn = Rd * kNhan;
    g.beginPath();
    g.arc(o, o, Rd, 0, TAU);
    g.arc(o, o, rn, 0, TAU, true);
    var nen = g.createRadialGradient(o, o, rn, o, o, Rd);
    nen.addColorStop(0, '#16120f');
    nen.addColorStop(0.9, '#0d0b09');
    nen.addColorStop(0.975, '#1d1915');
    nen.addColorStop(1, '#060504');
    g.fillStyle = nen;
    g.fill();
    // rãnh: vòng mảnh sáng tối xen kẽ, có dải trống giữa các bài
    var buoc = Math.max(1.5, Rd / 90);
    for (var r = rn + buoc * 3; r < Rd * 0.965; r += buoc) {
      var bai = Math.floor((r - rn) / ((Rd - rn) / 5));
      var giua = ((r - rn) / ((Rd - rn) / 5)) % 1;
      g.strokeStyle = giua < 0.05 ? 'rgba(0, 0, 0, .9)' : (Math.round(r / buoc) % 2 ? 'rgba(255, 255, 255, .045)' : 'rgba(0, 0, 0, .35)');
      g.lineWidth = 1;
      g.beginPath();
      g.arc(o, o, r, 0, TAU);
      g.stroke();
      if (bai < 0) break;
    }
    // hai vệt phản chiếu đứng yên (ánh đèn trên mặt đĩa)
    g.globalCompositeOperation = 'lighter';
    [PI * 1.25, PI * 0.25].forEach(function (a0, i) {
      g.beginPath();
      g.moveTo(o, o);
      g.arc(o, o, Rd * 0.96, a0 - 0.22, a0 + 0.22);
      g.closePath();
      var gr = g.createRadialGradient(o, o, rn, o, o, Rd);
      gr.addColorStop(0, 'rgba(255, 230, 190, 0)');
      gr.addColorStop(0.5, 'rgba(255, 230, 190, ' + (i ? 0.05 : 0.09) + ')');
      gr.addColorStop(1, 'rgba(255, 230, 190, 0)');
      g.fillStyle = gr;
      g.fill();
    });
    g.globalCompositeOperation = 'source-over';
    // khoét lòng nhãn cho sạch
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(o, o, rn, 0, TAU);
    g.fill();
    bo[khoa] = c;
    return c;
  }

  /** Lớp ánh rãnh (vẽ sẵn): vài cung sáng ngắn rải trên rãnh — xoay theo thời gian để thấy đĩa đang quay. */
  function anhRanh(R, Rd, kNhan) {
    var bo = R.ranhCache || (R.ranhCache = {});
    var khoa = Math.round(Rd) + '|' + kNhan;
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 12) bo = R.ranhCache = {};
    var D = Math.ceil(Rd * 2 + 4);
    var o = D / 2;
    var c = K.makeCanvas(D, D);
    var g = c.getContext('2d');
    var rn = Rd * kNhan;
    g.lineCap = 'round';
    for (var i = 0; i < 22; i++) {
      var r = rn + (Rd * 0.95 - rn) * K.hash(i * 3.1 + 0.4);
      var a = K.hash(i * 5.3 + 1) * TAU;
      g.strokeStyle = 'rgba(255, 236, 200, ' + (0.05 + K.hash(i * 7.7) * 0.1).toFixed(3) + ')';
      g.lineWidth = Math.max(1, Rd / 160);
      g.beginPath();
      g.arc(o, o, r, a, a + 0.3 + K.hash(i) * 0.6);
      g.stroke();
    }
    bo[khoa] = c;
    return c;
  }

  /**
   * Đĩa than đủ bộ ở (cx, cy), bán kính Rd: bóng, mặt đĩa, ánh rãnh xoay, ảnh làm nhãn (bán kính Rd × kNhan), vành nhãn
   * màu nhấn có chữ chấm, quầng vàng mảnh. `vao` 0..1 = đĩa vừa trượt vào (co nhẹ).
   */
  function dia(ctx, R, slot, cx, cy, Rd, kNhan, mau, lt, dur, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var rn = Rd * kNhan;
    S.quang(ctx, R, cx, cy, Rd * 2.2, a * 0.45);
    ctx.save();
    ctx.globalAlpha = a * 0.6;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(cx + u * 0.6, cy + u * 1.2, Rd, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = a;
    var m = matDia(R, Rd, kNhan);
    ctx.drawImage(m, cx - m.width / 2, cy - m.height / 2);
    var rr = anhRanh(R, Rd, kNhan);
    ctx.translate(cx, cy);
    ctx.rotate(lt * VONG);
    ctx.drawImage(rr, -rr.width / 2, -rr.height / 2);
    ctx.restore();
    // vành nhãn màu + chuỗi chấm như chữ in quanh nhãn
    var vn = Math.max(u * 0.9, rn * 0.1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = NHAN[mau];
    ctx.beginPath();
    ctx.arc(cx, cy, rn + vn, 0, TAU);
    ctx.fill();
    ctx.fillStyle = NHAN_SANG[mau];
    var n = Math.round(TAU * (rn + vn / 2) / (u * 0.7));
    var g0 = lt * VONG;                                                  // chữ in trên vành nhãn quay theo đĩa
    for (var i = 0; i < n; i++) {
      if (i % 9 > 5) continue;
      var g = g0 + i / n * TAU;
      ctx.fillRect(cx + Math.cos(g) * (rn + vn / 2) - u * 0.12, cy + Math.sin(g) * (rn + vn / 2) - u * 0.12, u * 0.24, u * 0.24);
    }
    ctx.restore();
    S.anh(ctx, R, slot, S.tron(cx, cy, rn), cx - rn, cy - rn, rn * 2, rn * 2, lt, dur, a);
    S.vien(ctx, R, S.tron(cx, cy, rn), a, 0.35);
    S.vien(ctx, R, S.tron(cx, cy, Rd), a * 0.4, 0.3);
  }

  /** Cần kim đồng thau: trụ xoay ở (px, py), tay cần thẳng tới đầu kim đặt ở góc `goc` trên rãnh cách tâm đĩa `rk`. */
  function canKim(ctx, R, px, py, cx, cy, rk, goc, a) {
    if (a <= 0.01) return;
    var u = R.u;
    var hx = cx + Math.cos(goc) * rk;
    var hy = cy + Math.sin(goc) * rk;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    // bóng cần
    ctx.strokeStyle = 'rgba(0, 0, 0, .45)';
    ctx.lineWidth = u * 0.9;
    ctx.beginPath();
    ctx.moveTo(px + u * 0.5, py + u * 1.2);
    ctx.lineTo(hx + u * 0.5, hy + u * 1.2);
    ctx.stroke();
    var gr = ctx.createLinearGradient(px, py, hx, hy);
    gr.addColorStop(0, '#fff2cc');
    gr.addColorStop(0.5, '#c9a250');
    gr.addColorStop(1, '#8a6424');
    ctx.strokeStyle = gr;
    ctx.lineWidth = u * 0.75;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 244, 214, .7)';
    ctx.lineWidth = Math.max(1, u * 0.18);
    ctx.stroke();
    // đầu kim
    var gh = Math.atan2(hy - py, hx - px);
    ctx.translate(hx, hy);
    ctx.rotate(gh);
    ctx.fillStyle = '#b8873a';
    ctx.fillRect(-u * 0.6, -u * 0.9, u * 2.4, u * 1.8);
    ctx.fillStyle = '#2a1d10';
    ctx.fillRect(u * 1.2, -u * 0.5, u * 0.7, u * 1);
    ctx.restore();
    // trụ xoay
    ctx.save();
    ctx.globalAlpha = a;
    var gp = ctx.createRadialGradient(px - u * 0.6, py - u * 0.6, 0, px, py, u * 2.2);
    gp.addColorStop(0, '#fff2cc');
    gp.addColorStop(0.5, '#c9a250');
    gp.addColorStop(1, '#4a3412');
    ctx.fillStyle = gp;
    ctx.beginPath();
    ctx.arc(px, py, u * 2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Nốt nhạc vàng (♪ đơn hoặc ♫ đôi) ở (x, y), cỡ s, vẽ bằng path. */
  function notNhac(ctx, R, x, y, s, doi, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgb(' + DONG + ')';
    ctx.strokeStyle = 'rgb(' + DONG + ')';
    ctx.lineWidth = Math.max(1, s * 0.12);
    var dau = function (hx, hy) {
      ctx.beginPath();
      ctx.ellipse(hx, hy, s * 0.36, s * 0.26, -0.4, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx + s * 0.32, hy - s * 0.05);
      ctx.lineTo(hx + s * 0.32, hy - s * 1.3);
      ctx.stroke();
    };
    dau(x, y);
    if (doi) {
      dau(x + s * 0.9, y - s * 0.2);
      ctx.lineWidth = s * 0.26;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.32, y - s * 1.22);
      ctx.lineTo(x + s * 1.22, y - s * 1.42);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x + s * 0.32, y - s * 1.3);
      ctx.quadraticCurveTo(x + s * 0.9, y - s * 0.9, x + s * 0.7, y - s * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Vài nốt nhạc bay lên lượn từ (x, y) trong vùng rộng `rong`, lặp vòng theo lt (vào/ra mờ dần). */
  function notBay(ctx, R, x, y, rong, cao, so, lt, a, seed) {
    for (var i = 0; i < so; i++) {
      var k = (lt * 0.16 + K.hash(seed + i * 2.3)) % 1;
      var nx = x + (K.hash(seed + i * 4.1) - 0.5) * rong + Math.sin(lt * 1.2 + i * 2) * R.u * 1.2;
      var ny = y - k * cao;
      notNhac(ctx, R, nx, ny, R.u * (1.1 + K.hash(seed + i) * 0.7), i % 3 === 1, a * Math.sin(k * PI) * 0.85);
    }
  }

  /** Bảng đồng thau tên đôi (nền tối nhiều đồ vật, chữ cần nệm). */
  function tenDong(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 6;
    var h = cap.height + u * 1.6;
    ctx.save();
    ctx.globalAlpha = en * 0.9;
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, u * 0.8);
    ctx.fillStyle = 'rgba(22, 14, 8, .92)';
    ctx.fill();
    ctx.strokeStyle = '#c9a250';
    ctx.lineWidth = Math.max(1.5, u * 0.25);
    ctx.stroke();
    K.roundRectPath(ctx, x - w / 2 + u * 0.55, y - h / 2 + u * 0.55, w - u * 1.1, h - u * 1.1, u * 0.4);
    ctx.strokeStyle = 'rgba(240, 196, 110, .45)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#e6c27a';
    [x - w / 2 + u * 1.4, x + w / 2 - u * 1.4].forEach(function (vx) {
      ctx.beginPath();
      ctx.arc(vx, y, u * 0.35, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /** Bìa đĩa vuông cạnh `c`, tâm (0, 0) đã dời sẵn: ảnh phủ gần kín bìa, dải màu nhấn + vạch chữ ở chân. */
  function biaDia(ctx, R, slot, c, mau, lt, dur, a, kieu) {
    var u = R.u;
    var h2 = c / 2;
    ctx.save();
    ctx.globalAlpha = a * 0.6;
    ctx.fillStyle = '#000';
    ctx.fillRect(-h2 + u * 0.5, -h2 + u * 1, c, c);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#efe2c4';
    ctx.fillRect(-h2, -h2, c, c);
    ctx.restore();
    var m = c * 0.05;
    var dai = c * 0.14;                                                  // dải chân bìa
    var ax = -h2 + m;
    var ay = -h2 + m;
    var aw = c - m * 2;
    var ah = c - m * 2 - dai;
    var hinh = function (g) { g.rect(ax, ay, aw, ah); };
    S.anh(ctx, R, slot, hinh, ax, ay, aw, ah, lt, dur, a);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = NHAN[mau];
    ctx.fillRect(-h2 + m, h2 - m - dai + u * 0.4, aw, dai - u * 0.4);
    // hoa văn giữa thế kỷ trên dải: kiểu 0 tròn đồng tâm, 1 sao nguyên tử, 2 sọc chéo
    ctx.fillStyle = NHAN_SANG[mau];
    ctx.strokeStyle = NHAN_SANG[mau];
    ctx.lineWidth = Math.max(1, u * 0.14);
    var y0 = h2 - m - dai / 2 + u * 0.2;
    var x0 = h2 - m - dai * 0.7;
    if (kieu === 0) {
      [0.34, 0.22, 0.1].forEach(function (k) {
        ctx.beginPath();
        ctx.arc(x0, y0, dai * k, 0, TAU);
        ctx.stroke();
      });
    } else if (kieu === 1) {
      for (var j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.ellipse(x0, y0, dai * 0.36, dai * 0.12, j * PI / 3, 0, TAU);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x0, y0, dai * 0.06, 0, TAU);
      ctx.fill();
    } else {
      ctx.beginPath();
      for (var q = 0; q < 4; q++) {
        ctx.moveTo(x0 - dai * 0.4 + q * dai * 0.22, y0 + dai * 0.3);
        ctx.lineTo(x0 - dai * 0.2 + q * dai * 0.22, y0 - dai * 0.3);
      }
      ctx.stroke();
    }
    // vạch "chữ" tên album
    ctx.fillStyle = 'rgba(255, 246, 228, .85)';
    ctx.fillRect(-h2 + m + u * 1, y0 - dai * 0.18, aw * 0.42, Math.max(1, dai * 0.14));
    ctx.fillStyle = 'rgba(255, 246, 228, .55)';
    ctx.fillRect(-h2 + m + u * 1, y0 + dai * 0.1, aw * 0.28, Math.max(1, dai * 0.09));
    ctx.restore();
    S.vien(ctx, R, function (g) { g.rect(-h2, -h2, c, c); }, a * 0.6, 0.3);
  }

  /** Đĩa đen trơn (không nhãn ảnh) — đĩa nhô khỏi bao. */
  function diaTron(ctx, R, cx, cy, Rd, mau, lt, a) {
    if (a <= 0.01) return;
    var m = matDia(R, Rd, 0.32);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(m, cx - m.width / 2, cy - m.height / 2);
    ctx.fillStyle = NHAN[mau];
    ctx.beginPath();
    ctx.arc(cx, cy, Rd * 0.32, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0d0b09';
    ctx.beginPath();
    ctx.arc(cx, cy, Rd * 0.03, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* ĐĨA THAN: ảnh là nhãn giữa một đĩa than lớn đang quay, cần kim hạ xuống rãnh; tên đôi trên bảng đồng thau. */
    'dia-than': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var Rd = P ? W * 0.43 : H * 0.42;
      var vao = K.easeOut((lt - 0.2) / 1.3);
      var cx = (P ? W * 0.47 : W * 0.37) - (1 - vao) * u * 6;
      var cy = P ? H * 0.38 : H * 0.5;
      var a = S.hien(lt, dur);
      dia(ctx, R, s.slots[0], cx, cy, Rd, 0.6, s.slots[0].index % 3, lt, dur, a);
      // cần kim: xoay vào từ ngoài rồi đặt lên rãnh ngoài
      var ha = K.easeInOut((lt - 0.7) / 1.1);
      var px = cx + Rd * 1.02;
      var py = cy - Rd * 0.88;
      var goc = -0.12 + (1 - ha) * -0.9;
      canKim(ctx, R, px, py, cx, cy, Rd * 0.88, goc, a);
      if (ha >= 1) notBay(ctx, R, cx + Rd * 0.75, cy - Rd * 0.2, Rd * 0.6, Rd * 0.9, 4, lt, a, 3);
      tenDong(ctx, R, P ? W / 2 : W * 0.78, P ? H * 0.79 : H * 0.84, lt, dur, 1.5);
    },

    /* LOA KÈN: ảnh trong miệng loa kèn gramophone — loe cánh đồng thau có đường ghép, cổ loa uốn xuống hộp gỗ. */
    'loa-ken': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.36 : H * 0.31;
      var cx = W / 2;
      var cy = P ? H * 0.38 : H * 0.42;
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      var loe = r * 1.22;                                                 // mép ngoài loe
      // hộp gỗ + cổ loa (sau miệng loa)
      var bw = P ? W * 0.5 : W * 0.26;
      var bh = P ? H * 0.09 : H * 0.13;
      var by = P ? H * 0.82 : H * 0.85;
      ctx.save();
      ctx.globalAlpha = a;
      var gb = ctx.createLinearGradient(0, by, 0, by + bh);
      gb.addColorStop(0, '#6a4426');
      gb.addColorStop(1, '#2e1c10');
      ctx.fillStyle = gb;
      ctx.fillRect(cx - bw / 2, by, bw, bh);
      ctx.strokeStyle = '#c9a250';
      ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.strokeRect(cx - bw / 2 + u * 0.6, by + u * 0.6, bw - u * 1.2, bh - u * 1.2);
      // cổ loa: ống đồng thau thon từ hộp lên đáy miệng loa, uốn chữ S
      var c0 = [cx + bw * 0.25, by];
      var c3 = [cx, cy + r * 0.5];
      var gn = ctx.createLinearGradient(cx - u * 3, 0, cx + u * 3, 0);
      gn.addColorStop(0, '#7a5520');
      gn.addColorStop(0.5, '#f0d48a');
      gn.addColorStop(1, '#7a5520');
      ctx.strokeStyle = gn;
      ctx.lineCap = 'round';
      [[u * 2.2, 0], [u * 3.4, 0.5], [u * 5, 0.85]].forEach(function (l, i) {
        ctx.lineWidth = l[0];
        ctx.beginPath();
        var t0 = i / 3;
        var t1 = (i + 1) / 3;
        for (var k = 0; k <= 8; k++) {
          var t = t0 + (t1 - t0) * k / 8;
          var x = (1 - t) * (1 - t) * (1 - t) * c0[0] + 3 * (1 - t) * (1 - t) * t * (cx + bw * 0.45) + 3 * (1 - t) * t * t * (cx - r * 0.2) + t * t * t * c3[0];
          var y = (1 - t) * (1 - t) * (1 - t) * c0[1] + 3 * (1 - t) * (1 - t) * t * (by - bh * 0.6) + 3 * (1 - t) * t * t * (cy + r * 1.2) + t * t * t * c3[1];
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
      ctx.restore();
      // loe cánh đồng thau: hình vành khuyên tô gradient toả + đường ghép cánh
      S.quang(ctx, R, cx, cy, loe * 2.3, a * 0.7);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      var n = 12;
      for (var i = 0; i <= n * 6; i++) {
        var g = i / (n * 6) * TAU;
        var rr = loe * (1 - 0.035 * Math.pow(Math.abs(Math.sin(g * n / 2)), 0.6));   // mép loe gợn theo cánh
        if (i) ctx.lineTo(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr);
        else ctx.moveTo(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr);
      }
      ctx.closePath();
      ctx.arc(cx, cy, r, 0, TAU, true);
      var gl = ctx.createRadialGradient(cx, cy, r, cx, cy, loe);
      gl.addColorStop(0, '#5a3c12');
      gl.addColorStop(0.35, '#c9a250');
      gl.addColorStop(0.75, '#f6dc96');
      gl.addColorStop(1, '#a87b2b');
      ctx.fillStyle = gl;
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 46, 14, .7)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      for (i = 0; i < n; i++) {
        g = (i + 0.5) / n * TAU;
        ctx.moveTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r);
        ctx.lineTo(cx + Math.cos(g) * loe * 0.97, cy + Math.sin(g) * loe * 0.97);
      }
      ctx.stroke();
      // ánh kim quét quanh loe
      var k2 = lt * 0.5;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 240, 200, .35)';
      ctx.lineWidth = (loe - r) * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, (loe + r) / 2, k2, k2 + 0.5);
      ctx.stroke();
      ctx.restore();
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      S.vien(ctx, R, S.tron(cx, cy, r), a, 0.5);
      // sóng âm toả ra từ miệng loa + nốt nhạc bay hai bên
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var q = 0; q < 3; q++) {
        var k = (lt * 0.35 + q / 3) % 1;
        ctx.strokeStyle = 'rgba(' + DONG + ', ' + (0.3 * (1 - k) * a).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1, u * 0.18);
        ctx.beginPath();
        ctx.arc(cx, cy, loe + u * 1.5 + k * r * 0.8, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      notBay(ctx, R, cx - loe - r * 0.35, cy + r * 0.5, r * 0.5, r * 1.6, 3, lt, a, 1);
      notBay(ctx, R, cx + loe + r * 0.35, cy + r * 0.5, r * 0.5, r * 1.6, 3, lt, a, 7);
    },

    /* SONG ĐĨA: đôi đĩa than song ca, mỗi đĩa một cần kim; nốt nhạc bay giữa hai đĩa. */
    'song-dia': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var Rd = P ? W * 0.37 : H * 0.37;
      var o = P ? [[0.44, 0.255], [0.56, 0.745]] : [[0.265, 0.5], [0.735, 0.5]];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.25;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var sg = i ? 1 : -1;
        var vao = K.easeOut((lt - 0.2 - tre) / 1.3);
        var cx = o[i][0] * W + sg * (1 - vao) * R.u * 6;
        var cy = o[i][1] * H;
        dia(ctx, R, slot, cx, cy, Rd, 0.6, (slot.index + i) % 3, lt + i * 0.37, dur, a);
        var ha = K.easeInOut((lt - 0.8 - tre) / 1.1);
        // cần kim đặt ở phía ngoài (khổ ngang: hai mép trên ngoài; khổ dọc: bên phải trên / trái dưới)
        var px = P ? cx - sg * Rd * 1.0 : cx + sg * Rd * 0.92;
        var py = P ? cy - sg * Rd * 0.95 : cy - Rd * 0.98;
        var goc0 = P ? (i ? PI + 0.15 : -0.15) : (i ? -0.25 : PI + 0.25);
        var goc = goc0 + (1 - ha) * (P ? (i ? 0.9 : -0.9) : (i ? -0.8 : 0.8));
        canKim(ctx, R, px, py, cx, cy, Rd * 0.87, goc, a);
      });
      var al = S.hien(lt, dur, 0.6);
      notBay(ctx, R, W / 2, P ? H * 0.58 : H * 0.72, P ? W * 0.3 : W * 0.06, P ? H * 0.16 : H * 0.5, 4, lt, al, 5);
    },

    /* KỆ ĐĨA: ba bìa đĩa dựng nghiêng trên kệ gỗ óc chó, đĩa đen nhô khỏi miệng bao (khổ dọc 1 kệ trên, 2 bìa kệ dưới). */
    'ke-dia': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      // [cx, đáy bìa (phần H), cạnh bìa (phần W), góc nghiêng]
      var o = P
        ? [[0.5, 0.47, 0.62, -0.02], [0.26, 0.9, 0.39, 0.03], [0.74, 0.9, 0.39, -0.035]]
        : [[0.2, 0.84, 0.25, 0.03], [0.5, 0.84, 0.25, -0.02], [0.8, 0.84, 0.25, 0.028]];
      var ke = P ? [0.47, 0.9] : [0.84];
      var aK = S.hien(lt, dur);
      ke.forEach(function (ky) {
        ctx.save();
        ctx.globalAlpha = aK;
        var y = ky * H;
        var gk = ctx.createLinearGradient(0, y, 0, y + u * 2.2);
        gk.addColorStop(0, '#7a4e2c');
        gk.addColorStop(1, '#2e1c10');
        ctx.fillStyle = gk;
        ctx.fillRect(W * 0.03, y, W * 0.94, u * 2.2);
        ctx.fillStyle = 'rgba(0, 0, 0, .4)';
        ctx.fillRect(W * 0.03, y + u * 2.2, W * 0.94, u * 1.2);
        ctx.fillStyle = 'rgba(240, 196, 110, .55)';
        ctx.fillRect(W * 0.03, y, W * 0.94, Math.max(1, u * 0.15));
        ctx.restore();
      });
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.18;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var c = o[i][2] * W;
        var cx = o[i][0] * W;
        var day = o[i][1] * H;
        var nghieng = o[i][3] * K.easeOut((lt - 0.3 - tre) / 1.2);
        // đĩa nhô lên khỏi miệng bao: trồi dần lên
        var troi = K.easeOut((lt - 0.8 - tre) / 1.2);
        ctx.save();
        ctx.translate(cx, day);
        ctx.rotate(nghieng);
        diaTron(ctx, R, 0, -c + c * (0.42 - 0.16 * troi), c * 0.45, (slot.index + i) % 3, lt, a);
        ctx.translate(0, -c / 2);
        biaDia(ctx, R, slot, c, (slot.index + i) % 3, lt, dur, a, i % 3);
        ctx.restore();
      });
    },

    /* KHUÔNG NHẠC: khuông năm dòng lượn sóng, bốn ảnh tròn là đầu nốt, đuôi nốt vàng + gạch nối từng cặp. */
    'khuong-nhac': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var r = P ? W * 0.2 : H * 0.17;
      var dong = P ? [0.33, 0.77] : [0.6];                                // độ cao giữa khuông
      var cach = u * (P ? 2.4 : 2.2);                                     // khoảng cách dòng kẻ
      var aK = S.hien(lt, dur);
      var song = function (x, k) { return Math.sin(x / W * TAU * 0.9 + lt * 0.5 + k) * u * 1.6; };
      ctx.save();
      ctx.globalAlpha = aK;
      ctx.strokeStyle = 'rgba(' + DONG + ', .6)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      dong.forEach(function (dy, k) {
        for (var l = -2; l <= 2; l++) {
          for (var q = 0; q <= 40; q++) {
            var x = W * 0.03 + W * 0.94 * q / 40;
            var y = dy * H + l * cach + song(x, k);
            if (q) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
        }
        // vạch nhịp hai đầu
        [W * 0.03, W * 0.97].forEach(function (x) {
          ctx.moveTo(x, dy * H - cach * 2 + song(x, k));
          ctx.lineTo(x, dy * H + cach * 2 + song(x, k));
        });
      });
      ctx.stroke();
      ctx.restore();
      var o = P
        ? [[0.27, 0, 0.6], [0.73, 0, -0.3], [0.27, 1, 0.3], [0.73, 1, -0.6]]   // [x, khuông, lệch dọc theo r]
        : [[0.17, 0, 0.35], [0.39, 0, -0.45], [0.61, 0, 0.5], [0.83, 0, -0.3]];
      var dau = [];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.16;
        var a = S.hien(lt, dur, tre);
        var x = o[i][0] * W;
        var k = o[i][1];
        var nhip = Math.max(0, Math.sin((lt - tre) * PI * 1.2)) * u * 0.35;   // nhún theo nhịp
        var y = dong[k] * H + o[i][2] * r + song(x, k) - nhip;
        dau.push([x, y, a]);
        if (a <= 0.01) return;
        S.quang(ctx, R, x, y, r * 2.4, a * 0.6);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#1a120c';
        ctx.beginPath();
        ctx.arc(x, y, r + u * 0.9, 0, TAU);
        ctx.fill();
        ctx.restore();
        S.anh(ctx, R, slot, S.tron(x, y, r), x - r, y - r, r * 2, r * 2, lt, dur, a);
        S.vien(ctx, R, S.tron(x, y, r), a, 0.7);
      });
      // đuôi nốt bên phải đầu nốt, gạch nối từng cặp (♫)
      var aD = S.hien(lt, dur, 0.7);
      if (aD <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = aD;
      ctx.lineCap = 'round';
      for (var p = 0; p < dau.length; p += 2) {
        var d0 = dau[p];
        var d1 = dau[p + 1];
        if (!d1) break;
        var tren = Math.min(d0[1], d1[1]) - r * (P ? 1.9 : 2.1);
        var y0 = tren + (d0[1] - d1[1]) * 0.12;
        var y1 = tren - (d0[1] - d1[1]) * 0.12;
        var gr = ctx.createLinearGradient(d0[0], y0, d1[0], y1);
        gr.addColorStop(0, '#f6dc96');
        gr.addColorStop(0.5, '#c9a250');
        gr.addColorStop(1, '#f6dc96');
        ctx.strokeStyle = gr;
        ctx.lineWidth = u * 0.6;
        ctx.beginPath();
        ctx.moveTo(d0[0] + r * 0.97, d0[1] - r * 0.25);
        ctx.lineTo(d0[0] + r * 0.97, y0);
        ctx.moveTo(d1[0] + r * 0.97, d1[1] - r * 0.25);
        ctx.lineTo(d1[0] + r * 0.97, y1);
        ctx.stroke();
        ctx.lineWidth = u * 1.6;
        ctx.beginPath();
        ctx.moveTo(d0[0] + r * 0.97, y0);
        ctx.lineTo(d1[0] + r * 0.97, y1);
        ctx.moveTo(d0[0] + r * 0.97, y0 + u * 2.4);
        ctx.lineTo(d1[0] + r * 0.97, y1 + u * 2.4);
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ĐĨA ĐƠN: năm đĩa đơn trong bao giấy khoét lỗ tròn — ảnh là nhãn đĩa nhìn qua lỗ, mép đĩa đen nhô ra ngoài bao. */
    'dia-don': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.27, 0.18], [0.73, 0.18], [0.5, 0.5], [0.27, 0.82], [0.73, 0.82]]
        : [[0.2, 0.27], [0.5, 0.27], [0.8, 0.27], [0.35, 0.73], [0.65, 0.73]];
      var c = P ? W * 0.38 : H * 0.4;
      var BAO = ['#e8d6b0', '#d9c39a', '#efe2c4'];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.13;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = o[i][0] * W;
        var cy = o[i][1] * H;
        var huong = o[i][0] < 0.5 ? -1 : 1;
        var ra = K.easeOut((lt - 0.6 - tre) / 1.2);
        var mau = (slot.index + i) % 3;
        var Rd = c * 0.48;
        var dx = huong * c * (0.06 + 0.16 * ra);
        // đĩa sau bao (chỉ phần nhô ra thấy được)
        diaTron(ctx, R, cx + dx, cy, Rd, mau, lt, a);
        ctx.save();
        ctx.globalAlpha = a * 0.6;
        ctx.fillStyle = '#000';
        ctx.fillRect(cx - c / 2 + u * 0.5, cy - c / 2 + u, c, c);
        ctx.restore();
        // bao giấy khoét lỗ
        var rl = c * 0.36;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(cx - c / 2, cy - c / 2, c, c);
        ctx.arc(cx, cy, rl, 0, TAU, true);
        ctx.fillStyle = BAO[i % 3];
        ctx.fill();
        ctx.strokeStyle = 'rgba(90, 60, 30, .5)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(cx - c / 2, cy - c / 2, c, c);
        // dải màu + chữ số mặt bao (A1, A2…) bằng vạch
        ctx.fillStyle = NHAN[mau];
        ctx.fillRect(cx - c / 2, cy - c / 2 + c * 0.06, c, c * 0.035);
        ctx.fillRect(cx - c / 2, cy + c / 2 - c * 0.095, c, c * 0.035);
        ctx.restore();
        // nhãn ảnh nhìn qua lỗ: mép đen của đĩa thấy quanh nhãn
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#0d0b09';
        ctx.beginPath();
        ctx.arc(cx, cy, rl, 0, TAU);
        ctx.fill();
        ctx.restore();
        var rn = rl - u * 0.9;
        S.anh(ctx, R, slot, S.tron(cx, cy, rn), cx - rn, cy - rn, rn * 2, rn * 2, lt, dur, a);
        S.vien(ctx, R, S.tron(cx, cy, rn), a, 0.35);
      });
    },

    /* TƯỜNG BÌA: sáu bìa đĩa treo tường, mỗi bìa một dải hoa văn giữa thế kỷ; vệt đèn rọi quét ngang qua tường. */
    'tuong-bia': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var c = P ? W * 0.4 : H * 0.38;
      var aT = S.hien(lt, dur);
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var cx = P ? W * (cot ? 0.73 : 0.27) : W * (0.22 + cot * 0.28);
        var cy = P ? H * (0.2 + hang * 0.3) : H * (0.27 + hang * 0.46);
        var lac = Math.sin(lt * 0.8 + i * 1.9) * 0.006;
        var vao = K.easeOut((lt - 0.2 - tre) / 1.1);
        ctx.save();
        ctx.translate(cx, cy - c / 2 - u * 1.2);                         // móc treo
        ctx.rotate(lac + (1 - vao) * (i % 2 ? 0.06 : -0.06));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#c9a250';
        ctx.beginPath();
        ctx.arc(0, 0, u * 0.45, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(201, 162, 80, .7)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.beginPath();
        ctx.moveTo(-c * 0.3, u * 1.2);
        ctx.lineTo(0, 0);
        ctx.lineTo(c * 0.3, u * 1.2);
        ctx.stroke();
        ctx.restore();
        ctx.translate(0, c / 2 + u * 1.2);
        biaDia(ctx, R, slot, c, (slot.index + i) % 3, lt, dur, a, (i + hang) % 3);
        ctx.restore();
      });
      // vệt đèn rọi quét ngang (cộng sáng nhẹ)
      if (aT > 0.01) {
        var k = (lt * 0.12) % 1.4 - 0.2;
        var x = W * k;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var gr = ctx.createLinearGradient(x - W * 0.12, 0, x + W * 0.12, 0);
        gr.addColorStop(0, 'rgba(255, 220, 160, 0)');
        gr.addColorStop(0.5, 'rgba(255, 220, 160, ' + (0.07 * aT).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(255, 220, 160, 0)');
        ctx.fillStyle = gr;
        ctx.fillRect(x - W * 0.12, 0, W * 0.24, H);
        ctx.restore();
      }
    }
  };

  S.dinh('vinyl', {
    effect: 'vinyl',
    mau: [DONG, CAM, KEM],
    nen: ['#16120f', '#1d1510', '#0d0b09'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff6e4',
      inkSoft: '#ead8b8',
      accent: '#e6c27a',
      accentDeep: '#ffd88a',
      line: '240, 196, 110',
      metal: [[0, '#fff3d0'], [0.32, '#f2c25a'], [0.62, '#c98a2c'], [1, '#fff0c8']],
      shine: '255, 240, 205',
      textGlow: 'rgba(240, 180, 90, .4)',
      textHalo: 'rgba(14, 10, 8, .92)',
      paper: '#22180f',
      paperStroke: 'rgba(240, 196, 110, .5)',
      printRadius: 0.4,
      blank: '#2a1e14',
      blankLine: '240, 196, 110',
      blankText: '255, 240, 214',
      blankLabel: '234, 216, 184',
      shadow: 'rgba(6, 4, 2, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'circle',
      vignette: '10, 7, 5',
      wash: '26, 18, 12'
    }
  });
})(window);
