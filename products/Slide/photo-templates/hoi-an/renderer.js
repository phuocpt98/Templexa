/*
 * Mẫu slide ảnh cưới "Phố Hội Đèn Lồng" (hoi-an) — bản slide ảnh của màn thông tin cùng tên (đợt "hiệu ứng đẹp" 2026-11-03).
 * Nền (phố cổ hai bờ sông Hoài, dây đèn lồng lụa, hoa đăng trôi) + chuyển cảnh (cánh cửa gỗ chạm sập rồi mở) là effect
 * của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy ĐÈN LỒNG + PHỐ CỔ làm ý chính; tông đêm chàm, đèn lụa đỏ / vàng / cam, gỗ lim nâu, tường vàng phố Hội:
 *   den-long    1 ảnh  ảnh trong một chiếc đèn lồng lụa lớn treo trên dây, đung đưa, gân tre + tua đỏ
 *   cua-go      1 ảnh  hai cánh cửa gỗ chạm (ô song sáng đèn, mắt cửa âm dương trên mi cửa) mở ra, lộ ảnh
 *   doi-den     2 ảnh  đôi đèn lồng treo cạnh nhau (khổ dọc: so le trên dưới)
 *   cua-so      3 ảnh  ba ô cửa sổ phố cổ, cánh chớp xanh ngọc mở ra, mái hiên ngói + khóm hoa giấy
 *   hoa-dang    4 ảnh  bốn đèn hoa đăng trôi trên sông: ảnh là hộp đèn giấy trên đài sen, bóng ảnh gợn dưới nước
 *   day-den     5 ảnh  một dây đèn lồng giăng ngang, năm chiếc to nhỏ (khổ dọc: hai dây 2 + 3)
 *   mai-ngoi    6 ảnh  sáu nếp nhà mái ngói âm dương, ảnh là mặt tiền tường vàng, đèn nhỏ treo hiên
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Đèn đung đưa = xoay CẢ đèn (ảnh xoay theo) quanh móc treo, góc rất nhỏ — không xoay riêng khung để khỏi cắt mặt.
 * ⚠️ Cánh cửa / cánh chớp chỉ là lớp gỗ vẽ ĐÈ lên ảnh; ảnh vẫn drawCover trong ô cửa cố định nên không bị kéo giãn.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '255, 190, 100';
  var CAM = '240, 96, 52';
  var KEM = '255, 238, 210';
  // màu lụa đèn (lấy từ sắc đèn đầu tiên của màn thông tin): đỏ, vàng, đỏ thắm, cam
  var LUA = ['230, 42, 38', '250, 186, 52', '205, 28, 60', '244, 116, 34'];

  /* ── Đèn lồng ─────────────────────────────────────────────────────────── */

  /** Thân đèn lồng Hội An: hai đầu thu nhỏ (miệng nắp), phình giữa — bề ngang giữa ≈ w. */
  function denPath(cx, cy, w, h) {
    return function (g) {
      var y0 = cy - h / 2;
      var y1 = cy + h / 2;
      var c = w * 0.24;
      var b = w * 0.58;
      g.moveTo(cx - c, y0);
      g.bezierCurveTo(cx - b, y0 + h * 0.1, cx - b, y1 - h * 0.1, cx - c, y1);
      g.lineTo(cx + c, y1);
      g.bezierCurveTo(cx + b, y1 - h * 0.1, cx + b, y0 + h * 0.1, cx + c, y0);
      g.closePath();
    };
  }

  /** Nắp gỗ sơn vàng ở miệng đèn. */
  function nap(ctx, cx, y, rong, cao) {
    var gr = ctx.createLinearGradient(0, y - cao / 2, 0, y + cao / 2);
    gr.addColorStop(0, '#e2b45a');
    gr.addColorStop(0.5, '#a8702a');
    gr.addColorStop(1, '#5e3814');
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, cx - rong / 2, y - cao / 2, rong, cao, cao * 0.4);
    ctx.fill();
  }

  /** Tua đỏ dưới đèn: nút vàng + chùm sợi, đuôi tua lắc chậm. */
  function tua(ctx, R, cx, y, dai, mau, lt, seed) {
    var u = R.u;
    var lac = Math.sin(lt * 1.3 + seed) * dai * 0.06;
    ctx.strokeStyle = 'rgba(' + mau + ', .9)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = -3; i <= 3; i++) {
      ctx.moveTo(cx + i * u * 0.12, y + u * 0.6);
      ctx.quadraticCurveTo(cx + i * u * 0.2, y + dai * 0.6, cx + i * u * 0.3 + lac, y + dai);
    }
    ctx.stroke();
    ctx.fillStyle = '#e8b85c';
    ctx.beginPath();
    ctx.arc(cx, y + u * 0.5, u * 0.45, 0, TAU);
    ctx.fill();
  }

  /**
   * Một chiếc đèn lồng lụa có ảnh: treo ở móc (cx, moc), thân tâm (cx, cy) cỡ w × h, đung đưa quanh móc.
   * mau = màu lụa ('r, g, b'). slot rỗng = đèn trang trí (lụa đặc, không ảnh).
   */
  function denLong(ctx, R, slot, cx, moc, cy, w, h, lt, dur, alpha, mau, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var goc = Math.sin(lt * 0.85 + seed * 1.7) * 0.022;
    var y0 = cy - h / 2;
    var y1 = cy + h / 2;
    var capW = w * 0.56;
    var capH = Math.max(u * 0.8, h * 0.045);
    var hinh = denPath(cx, cy, w, h);
    ctx.save();
    ctx.translate(cx, moc);
    ctx.rotate(goc);
    ctx.translate(-cx, -moc);
    ctx.globalAlpha = alpha;
    // dây treo
    ctx.strokeStyle = 'rgba(70, 40, 24, .9)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx, moc);
    ctx.lineTo(cx, y0 - capH);
    ctx.stroke();
    // ánh đèn hắt ra quanh thân
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.15, alpha * 0.85);
    if (slot) S.anh(ctx, R, slot, hinh, cx - w / 2, y0, w, h, lt, dur, alpha);
    // lụa: trong suốt ở giữa (ảnh rõ), ngả màu lụa ra mép — như ánh nến xuyên qua tấm lụa
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    var rg = ctx.createRadialGradient(cx, cy, w * (slot ? 0.2 : 0), cx, cy, h * 0.56);
    rg.addColorStop(0, 'rgba(' + mau + ', ' + (slot ? 0 : 0.85) + ')');
    rg.addColorStop(0.55, 'rgba(' + mau + ', ' + (slot ? 0.22 : 0.9) + ')');
    rg.addColorStop(1, 'rgba(' + mau + ', .8)');
    ctx.fillStyle = rg;
    ctx.fillRect(cx - w, y0, w * 2, h);
    // gân tre dọc thân
    var c = w * 0.24;
    var b = w * 0.58;
    ctx.strokeStyle = 'rgba(255, 226, 170, ' + (slot ? 0.2 : 0.35) + ')';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.beginPath();
    for (var k = -0.66; k < 0.7; k += 0.33) {
      ctx.moveTo(cx + k * c, y0);
      ctx.bezierCurveTo(cx + k * b, y0 + h * 0.1, cx + k * b, y1 - h * 0.1, cx + k * c, y1);
    }
    ctx.stroke();
    ctx.restore();
    S.vien(ctx, R, hinh, alpha, 0.8);
    ctx.globalAlpha = alpha;
    nap(ctx, cx, y0, capW, capH);
    nap(ctx, cx, y1, capW, capH);
    tua(ctx, R, cx, y1 + capH * 0.4, h * 0.13, mau, lt, seed);
    ctx.restore();
  }

  /** Dây võng (parabol) từ (x0, y0) tới (x1, y1), võng xuống `vong` ở giữa: trả về y tại x. */
  function dayY(x, x0, y0, x1, y1, vong) {
    var k = (x - x0) / (x1 - x0);
    return y0 + (y1 - y0) * k + vong * 4 * k * (1 - k);
  }

  function veDay(ctx, R, x0, y0, x1, y1, vong, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(90, 52, 30, .95)';
    ctx.lineWidth = Math.max(1, R.u * 0.18);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + vong * 2, x1, y1);
    ctx.stroke();
    ctx.restore();
  }

  /* ── Gỗ: cánh cửa, cánh chớp ─────────────────────────────────────────── */

  /** Điểm trong tứ giác q = [x0,y0 (bản lề trên), x1,y1 (bản lề dưới), x2,y2 (mép tự do dưới), x3,y3 (mép tự do trên)]. */
  function diem(q, a, b) {
    var tx = q[0] + (q[6] - q[0]) * a;
    var ty = q[1] + (q[7] - q[1]) * a;
    var bx = q[2] + (q[4] - q[2]) * a;
    var by = q[3] + (q[5] - q[3]) * a;
    return [tx + (bx - tx) * b, ty + (by - ty) * b];
  }

  function duong(ctx, q, a0, b0, a1, b1) {
    var p = diem(q, a0, b0);
    var r = diem(q, a1, b1);
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(r[0], r[1]);
  }

  /**
   * Một cánh cửa xoay quanh bản lề dọc ở x = hx (từ y tới y + h), bề rộng w, chiều mở `huong` (+1 = cánh nằm bên phải bản lề
   * lúc đóng). theta: 0 = đóng kín, π/2 = nghiêng hẳn, > π/2 = đã mở ra phía người xem (mép tự do cao lên một chút vì gần
   * mắt hơn). kieu: 'go' = cửa gỗ chạm (ô song trên, ô hộc dưới), 'chop' = cánh chớp xanh ngọc (nan ngang).
   */
  function canh(ctx, R, hx, y, h, w, theta, huong, alpha, kieu) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var fx = hx + huong * w * Math.cos(theta);
    var cao = h * (1 + 0.16 * Math.sin(theta));
    var cy = y + h / 2;
    var q = [hx, y, hx, y + h, fx, cy + cao / 2, fx, cy - cao / 2];
    var toi = 0.25 + 0.75 * Math.abs(Math.cos(theta));          // cánh nghiêng về phía nắng đèn thì tối đi
    var go = kieu === 'chop';
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(q[0], q[1]);
    ctx.lineTo(q[2], q[3]);
    ctx.lineTo(q[4], q[5]);
    ctx.lineTo(q[6], q[7]);
    ctx.closePath();
    var gr = ctx.createLinearGradient(hx, 0, fx, 0);
    if (go) {
      gr.addColorStop(0, 'rgb(' + Math.round(30 + 40 * toi) + ', ' + Math.round(80 + 60 * toi) + ', ' + Math.round(78 + 56 * toi) + ')');
      gr.addColorStop(1, 'rgb(' + Math.round(22 + 30 * toi) + ', ' + Math.round(60 + 50 * toi) + ', ' + Math.round(60 + 44 * toi) + ')');
    } else {
      gr.addColorStop(0, 'rgb(' + Math.round(60 + 50 * toi) + ', ' + Math.round(28 + 26 * toi) + ', ' + Math.round(16 + 14 * toi) + ')');
      gr.addColorStop(1, 'rgb(' + Math.round(44 + 36 * toi) + ', ' + Math.round(20 + 18 * toi) + ', ' + Math.round(12 + 10 * toi) + ')');
    }
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = go ? 'rgba(200, 236, 220, .55)' : 'rgba(226, 170, 96, .7)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.beginPath();
    if (go) {
      // khung nẹp + nan chớp ngang
      duong(ctx, q, 0.1, 0.05, 0.9, 0.05); duong(ctx, q, 0.9, 0.05, 0.9, 0.95);
      duong(ctx, q, 0.9, 0.95, 0.1, 0.95); duong(ctx, q, 0.1, 0.95, 0.1, 0.05);
      for (var n = 1; n < 12; n++) duong(ctx, q, 0.1, 0.05 + n * 0.075, 0.9, 0.05 + n * 0.075);
      ctx.stroke();
    } else {
      // ô song: ánh đèn trong nhà lọt qua các nan
      var s0 = diem(q, 0.14, 0.08);
      var s1 = diem(q, 0.86, 0.08);
      var s2 = diem(q, 0.86, 0.44);
      var s3 = diem(q, 0.14, 0.44);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineTo(s3[0], s3[1]);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 176, 90, ' + (0.18 + 0.3 * toi).toFixed(3) + ')';
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      duong(ctx, q, 0.14, 0.08, 0.86, 0.08); duong(ctx, q, 0.86, 0.08, 0.86, 0.44);
      duong(ctx, q, 0.86, 0.44, 0.14, 0.44); duong(ctx, q, 0.14, 0.44, 0.14, 0.08);
      for (var m = 1; m < 6; m++) duong(ctx, q, 0.14 + m * 0.12, 0.08, 0.14 + m * 0.12, 0.44);
      duong(ctx, q, 0.14, 0.26, 0.86, 0.26);
      // ô hộc dưới + quả trám chạm ở giữa
      duong(ctx, q, 0.14, 0.52, 0.86, 0.52); duong(ctx, q, 0.86, 0.52, 0.86, 0.92);
      duong(ctx, q, 0.86, 0.92, 0.14, 0.92); duong(ctx, q, 0.14, 0.92, 0.14, 0.52);
      duong(ctx, q, 0.5, 0.6, 0.74, 0.72); duong(ctx, q, 0.74, 0.72, 0.5, 0.84);
      duong(ctx, q, 0.5, 0.84, 0.26, 0.72); duong(ctx, q, 0.26, 0.72, 0.5, 0.6);
      ctx.stroke();
      // vòng gõ cửa đồng ở mép tự do
      var v = diem(q, 0.82, 0.5);
      ctx.beginPath();
      ctx.arc(v[0], v[1], u * 0.7 * Math.max(0.3, Math.abs(Math.cos(theta))) + u * 0.2, 0, TAU);
      ctx.strokeStyle = 'rgba(240, 196, 110, .9)';
      ctx.lineWidth = Math.max(1, u * 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Mắt cửa âm dương trên mi cửa (đặc trưng nhà phố Hội An). */
  function matCua(ctx, R, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = '#3a1c10';
    ctx.fill();
    ctx.strokeStyle = 'rgba(236, 184, 100, .95)';
    ctx.lineWidth = Math.max(1, R.u * 0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(x, y + r / 2, r / 2, -Math.PI / 2, Math.PI / 2, false);
    ctx.arc(x, y, r, Math.PI / 2, -Math.PI / 2, false);
    ctx.fillStyle = 'rgba(236, 184, 100, .85)';
    ctx.fill();
    ctx.restore();
  }

  /** Thanh gỗ ngang (mi cửa / ngưỡng cửa). */
  function xa(ctx, x, y, w, h, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#7a4424');
    gr.addColorStop(1, '#3a1c10');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(226, 170, 96, .6)';
    ctx.lineWidth = Math.max(1, h * 0.06);
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  /* ── Mái ngói, hoa giấy ─────────────────────────────────────────────── */

  /** Mái ngói âm dương: hình thang đáy rộng `w` ở y (mép hiên), cao `h`, hai đầu mép hiên cong vểnh lên. */
  function maiNgoi(ctx, R, cx, y, w, h, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var t = w * 0.36;                         // nửa bề ngang nóc
    var b = w / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(cx - t, y - h);
    ctx.lineTo(cx + t, y - h);
    ctx.quadraticCurveTo(cx + b * 0.92, y - h * 0.2, cx + b, y - h * 0.18);
    ctx.lineTo(cx + b * 0.94, y);
    ctx.lineTo(cx - b * 0.94, y);
    ctx.lineTo(cx - b, y - h * 0.18);
    ctx.quadraticCurveTo(cx - b * 0.92, y - h * 0.2, cx - t, y - h);
    ctx.closePath();
    var gr = ctx.createLinearGradient(0, y - h, 0, y);
    gr.addColorStop(0, '#5a2a1a');
    gr.addColorStop(1, '#8a4a2c');
    ctx.fillStyle = gr;
    ctx.fill();
    // hàng ngói ống dọc mái
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(30, 10, 6, .55)';
    ctx.lineWidth = Math.max(1, u * 0.22);
    ctx.beginPath();
    var so = Math.max(6, Math.round(w / (u * 2.2)));
    for (var i = 0; i <= so; i++) {
      var k = i / so - 0.5;
      ctx.moveTo(cx + k * t * 2, y - h);
      ctx.lineTo(cx + k * b * 2, y);
    }
    ctx.stroke();
    ctx.restore();
    // bờ nóc + mép hiên bắt ánh đèn
    ctx.strokeStyle = 'rgba(' + VANG + ', .55)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx - b * 0.94, y);
    ctx.lineTo(cx + b * 0.94, y);
    ctx.stroke();
    ctx.fillStyle = '#3e1a10';
    ctx.fillRect(cx - t - u * 0.4, y - h - u * 0.5, t * 2 + u * 0.8, u * 0.9);
    ctx.restore();
  }

  /** Khóm hoa giấy hồng cánh sen (vài chục đốm tròn, vị trí cố định theo seed, thở nhẹ). */
  function hoaGiay(ctx, R, x, y, r, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    for (var i = 0; i < 22; i++) {
      var g = K.hash(seed + i * 1.3) * TAU;
      var d = Math.sqrt(K.hash(seed + i * 2.9)) * r;
      var rr = R.u * (0.35 + 0.45 * K.hash(seed + i * 4.1));
      ctx.globalAlpha = alpha * (0.7 + 0.3 * Math.sin(lt * 1.2 + i));
      ctx.fillStyle = i % 5 === 0 ? '#5f8a3a' : (i % 3 ? '#e2457e' : '#f17aa6');
      ctx.beginPath();
      ctx.arc(x + Math.cos(g) * d, y + Math.sin(g) * d * 0.7, rr, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Đèn lồng con trang trí (không ảnh) treo ở (x, y). */
  function denNho(ctx, R, x, y, w, lt, alpha, mau, seed) {
    denLong(ctx, R, null, x, y, y + w * 0.3 + w * 0.7, w, w * 1.35, lt, 0, alpha, mau, seed);
  }

  /* ── Hoa đăng ──────────────────────────────────────────────────────── */

  /** Cánh sen giấy: gốc (x, y), nghiêng `a` so với phương đứng, dài L, bề rộng rg. */
  function canhSen(ctx, x, y, a, L, rg) {
    var sa = Math.sin(a);
    var ca = Math.cos(a);
    var tx = x + sa * L;
    var ty = y - ca * L;
    var mx = x + sa * L * 0.5;
    var my = y - ca * L * 0.5;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx - ca * rg, my - sa * rg, tx, ty);
    ctx.quadraticCurveTo(mx + ca * rg, my + sa * rg, x, y);
  }

  /** Đài sen giấy dưới hộp đèn: `truoc` = lớp cánh phía trước (vẽ sau ảnh). */
  function daiSen(ctx, R, cx, by, s, alpha, truoc) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    var L = s * (truoc ? 0.26 : 0.4);
    var goc = truoc ? [-1, -0.5, 0, 0.5, 1] : [-1.5, -1.15, -0.8, 0.8, 1.15, 1.5];
    goc.forEach(function (a) { canhSen(ctx, cx + a * s * (truoc ? 0.2 : 0.12), by, a, L, L * 0.32); });
    var gr = ctx.createLinearGradient(0, by - L, 0, by);
    gr.addColorStop(0, truoc ? '#ffd0d8' : '#ffb6c4');
    gr.addColorStop(1, truoc ? '#e05470' : '#b8304e');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 228, 232, .7)';
    ctx.lineWidth = Math.max(1, R.u * 0.08);
    ctx.stroke();
    ctx.restore();
  }

  /** Vệt sáng gợn dưới nước ngay dưới một ngọn đèn. */
  function vetNuoc(ctx, R, cx, y, rong, dai, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgb(' + VANG + ')';
    for (var j = 0; j < 9; j++) {
      var k = j / 9;
      var wd = rong * (1 - k * 0.7) * (0.6 + 0.4 * Math.sin(lt * 2.1 + j * 1.7 + seed));
      var lech = Math.sin(lt * 1.4 + j * 0.9 + seed) * u * 0.8;
      ctx.globalAlpha = alpha * 0.32 * (1 - k);
      ctx.fillRect(cx - wd / 2 + lech, y + k * dai, wd, Math.max(1, u * 0.3));
    }
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  /** Một dây đèn võng từ x0 tới x1 ở cao độ yDay, treo các đèn có chiều cao `cao[i]` (bề ngang = 0.72 × cao), khe đều nhau. */
  function hangDen(ctx, R, slots, x0, x1, yDay, vong, cao, lt, dur, tre0) {
    var W = R.W;
    var u = R.u;
    var n = slots.length;
    var ws = cao.map(function (h) { return h * 0.72; });
    var tong = ws.reduce(function (a, b) { return a + b; }, 0);
    var khe = (x1 - x0 - tong) / (n + 1);
    var a0 = S.hien(lt, dur, tre0);
    veDay(ctx, R, x0 - W * 0.05, yDay - vong * 0.2, x1 + W * 0.05, yDay - vong * 0.2, vong, a0);
    var x = x0 + khe;
    slots.forEach(function (slot, i) {
      var w = ws[i];
      var h = cao[i];
      var cx = x + w / 2;
      var moc = dayY(cx, x0 - W * 0.05, yDay - vong * 0.2, x1 + W * 0.05, yDay - vong * 0.2, vong);
      var cy = moc + u * 2.2 + h / 2 + h * 0.06;
      denLong(ctx, R, slot, cx, moc, cy, w, h, lt, dur, S.hien(lt, dur, tre0 + i * 0.12), LUA[(slot.index + i) % 4], slot.index + i);
      x += w + khe;
    });
  }

  var LAYOUTS = {
    /* ĐÈN LỒNG: ảnh trong chiếc đèn lồng lụa lớn treo giữa khung, đung đưa; hai đèn con ở hai bên xa. */
    'den-long': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var h = P ? H * 0.47 : H * 0.68;
      var w = h * (P ? 0.8 : 0.74);
      var cx = W / 2;
      var cy = P ? H * 0.42 : H * 0.44;
      var moc = 0;
      var nho = P ? W * 0.12 : H * 0.12;
      denNho(ctx, R, P ? W * 0.12 : W * 0.15, P ? H * 0.06 : H * 0.1, nho, lt, a * 0.9, LUA[0], 3);
      denNho(ctx, R, P ? W * 0.88 : W * 0.85, P ? H * 0.1 : H * 0.16, nho * 0.85, lt, a * 0.9, LUA[1], 5);
      S.saoVien(ctx, R, cx, cy, w * 0.75, h * 0.62, lt, 7, a * 0.7, 6);
      denLong(ctx, R, s.slots[0], cx, moc, cy, w, h, lt, dur, a, LUA[s.slots[0].index % 4], s.slots[0].index);
      S.ten(ctx, R, W / 2, H * (P ? 0.82 : 0.925), lt, dur, 1.4);
    },

    /* CỬA GỖ: hai cánh cửa gỗ chạm mở ra phía người xem (như chuyển cảnh của màn thông tin), lộ ảnh trong ô cửa. */
    'cua-go': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.62 : H * 0.74;
      var h = P ? w * 1.4 : H * 0.66;
      var x = W / 2 - w / 2;
      var y = P ? H * 0.21 : H * 0.15;
      var mo = K.easeInOut((lt - 0.4) / 1.9);
      var theta = mo * (P ? 1.95 : 2.45);
      var hinh = function (g) { g.rect(x, y, w, h); };
      S.quang(ctx, R, W / 2, y + h / 2, Math.max(w, h) * 1.2, a * (0.3 + 0.5 * mo));
      S.anh(ctx, R, s.slots[0], hinh, x, y, w, h, lt, dur, a);
      // luồng đèn ấm từ trong nhà tràn ra khi cửa vừa hé
      if (mo > 0.01 && mo < 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * Math.sin(mo * Math.PI) * 0.5;
        var gr = ctx.createLinearGradient(x, 0, x + w, 0);
        gr.addColorStop(0, 'rgba(255, 170, 80, 0)');
        gr.addColorStop(0.5, 'rgba(255, 210, 140, 1)');
        gr.addColorStop(1, 'rgba(255, 170, 80, 0)');
        ctx.fillStyle = gr;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
      }
      S.vien(ctx, R, hinh, a * 0.8, 0.7);
      canh(ctx, R, x, y, h, w / 2, theta, 1, a, 'go');
      canh(ctx, R, x + w, y, h, w / 2, theta, -1, a, 'go');
      // mi cửa + hai mắt cửa, ngưỡng cửa
      var mi = u * 3.4;
      var rong = w * (P ? 1.45 : 1.95);
      xa(ctx, W / 2 - rong / 2, y - mi, rong, mi, a);
      matCua(ctx, R, W / 2 - w * 0.2, y - mi / 2, mi * 0.36, a);
      matCua(ctx, R, W / 2 + w * 0.2, y - mi / 2, mi * 0.36, a);
      xa(ctx, W / 2 - rong / 2, y + h, rong, u * 1.2, a);
      if (!P) {
        denNho(ctx, R, W / 2 - rong / 2 + u * 1.5, y - mi, u * 4.4, lt, a, LUA[0], 2);
        denNho(ctx, R, W / 2 + rong / 2 - u * 1.5, y - mi, u * 4.4, lt, a, LUA[3], 4);
      }
      S.ten(ctx, R, W / 2, P ? y + h + (H - y - h) * 0.5 : H * 0.925, lt, dur, 1.8);
    },

    /* ĐÔI ĐÈN: hai chiếc đèn lồng treo cạnh nhau trên một dây võng; khổ dọc so le trên dưới. */
    'doi-den': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      if (P) {
        var hp = H * 0.37;
        var wp = Math.min(W * 0.56, hp * 0.78);
        veDay(ctx, R, -W * 0.05, H * 0.03, W * 1.05, H * 0.03, H * 0.02, a);
        s.slots.forEach(function (slot, i) {
          var cx = W * (i ? 0.66 : 0.34);
          var cy = H * (i ? 0.71 : 0.27);
          var moc = dayY(cx, -W * 0.05, H * 0.03, W * 1.05, H * 0.03, H * 0.02);
          denLong(ctx, R, slot, cx, moc, cy, wp, hp, lt, dur, S.hien(lt, dur, i * 0.2), LUA[i ? 1 : 0], slot.index + i);
        });
        return;
      }
      var h = H * 0.7;
      var w = h * 0.74;
      veDay(ctx, R, -W * 0.05, H * 0.02, W * 1.05, H * 0.02, H * 0.05, a);
      s.slots.forEach(function (slot, i) {
        var cx = W * (i ? 0.69 : 0.31);
        var moc = dayY(cx, -W * 0.05, H * 0.02, W * 1.05, H * 0.02, H * 0.05);
        denLong(ctx, R, slot, cx, moc, H * 0.5, w, h, lt, dur, S.hien(lt, dur, i * 0.2), LUA[i ? 1 : 0], slot.index + i);
      });
      S.saoVien(ctx, R, W / 2, H * 0.5, W * 0.06, H * 0.3, lt, 21, a * 0.8, 5);
    },

    /* CỬA SỔ: ba ô cửa sổ nhà phố, cánh chớp xanh ngọc lần lượt mở, mái hiên ngói che trên, hoa giấy rủ ở góc. */
    'cua-so': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var w = P ? W * 0.56 : W * 0.19;
        var h = P ? H * 0.19 : H * 0.58;
        var cx = P ? W / 2 : W / 2 + (i - 1) * W * 0.315;
        var y = P ? H * (0.13 + i * 0.29) : H * 0.25;
        var x = cx - w / 2;
        var a = S.hien(lt, dur, i * 0.18);
        var mo = K.easeInOut((lt - 0.5 - i * 0.35) / 1.4);
        var hinh = function (g) { g.rect(x, y, w, h); };
        S.khung(ctx, R, slot, hinh, x, y, w, h, lt, dur, a, 0.7);
        canh(ctx, R, x, y, h, w / 2, mo * 2.1, 1, a, 'chop');
        canh(ctx, R, x + w, y, h, w / 2, mo * 2.1, -1, a, 'chop');
        var maiH = P ? H * 0.045 : H * 0.085;
        maiNgoi(ctx, R, cx, y - u * 0.6, w * (P ? 1.55 : 1.75), maiH, a);
        xa(ctx, x - w * 0.12, y + h, w * 1.24, u * 1.1, a);
        hoaGiay(ctx, R, i % 2 ? cx + w * 0.82 : cx - w * 0.82, y - u * 0.6, u * (P ? 4 : 3.4), lt, a, slot.index * 7 + i);
      });
    },

    /* HOA ĐĂNG: bốn đèn hoa đăng trôi trên sông Hoài — ảnh là hộp đèn giấy trên đài sen, bóng ảnh gợn dưới nước. */
    'hoa-dang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var sw = P ? W * 0.36 : W * 0.175;
        var sh = sw * 1.12;
        var cx = P ? W * (i % 2 ? 0.72 : 0.28) : W * (0.14 + i * 0.24);
        var cy = P ? H * ((i < 2 ? 0.21 : 0.6) + (i % 2 ? 0.04 : 0)) : H * (0.44 + (i % 2 ? 0.05 : 0));
        cx += Math.sin(lt * 0.3 + i * 1.9) * u * 1.2;
        cy += Math.sin(lt * 0.9 + i * 1.3) * u * 0.5;
        var a = S.hien(lt, dur, i * 0.15);
        var by = cy + sh / 2 + u * 1.2;
        var x = cx - sw / 2;
        var y = cy - sh / 2;
        var hinh = function (g) { K.roundRectPath(g, x, y, sw, sh, u * 0.8); };
        vetNuoc(ctx, R, cx, by + u * 1.5, sw * 0.9, P ? H * 0.1 : H * 0.17, lt, a, i * 3);
        daiSen(ctx, R, cx, by, sw, a, false);
        S.khung(ctx, R, slot, hinh, x, y, sw, sh, lt, dur, a, 0.7);
        daiSen(ctx, R, cx, by + u * 1.4, sw, a, true);
        // ngọn nến nhỏ trước đài sen
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        S.hat(ctx, R, cx, by - u * 0.5, u * (1.1 + 0.15 * Math.sin(lt * 7 + i)), a, true);
        ctx.restore();
      });
    },

    /* DÂY ĐÈN: một dây đèn lồng giăng ngang, năm chiếc — chiếc giữa lớn nhất; khổ dọc hai dây (2 trên, 3 dưới). */
    'day-den': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      if (P) {
        hangDen(ctx, R, s.slots.slice(0, 2), W * 0.02, W * 0.98, H * 0.05, H * 0.02, [H * 0.31, H * 0.31], lt, dur, 0);
        hangDen(ctx, R, s.slots.slice(2), W * 0.02, W * 0.98, H * 0.53, H * 0.03, [H * 0.215, H * 0.235, H * 0.215], lt, dur, 0.25);
        return;
      }
      hangDen(ctx, R, s.slots, W * 0.02, W * 0.98, H * 0.05, H * 0.06, [H * 0.37, H * 0.43, H * 0.49, H * 0.43, H * 0.37], lt, dur, 0);
    },

    /* MÁI NGÓI: sáu nếp nhà phố cổ, mái ngói âm dương, ảnh là ô mặt tiền tường vàng, đèn nhỏ treo dưới hiên. */
    'mai-ngoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.38 : W * 0.25;
        var h = P ? H * 0.165 : H * 0.29;
        var cx = P ? W * (cot ? 0.73 : 0.27) : W * (0.18 + cot * 0.32);
        var maiH = P ? H * 0.05 : H * 0.085;
        var y = P ? H * (0.12 + hang * 0.295) : H * (0.155 + hang * 0.445);
        var x = cx - w / 2;
        var a = S.hien(lt, dur, i * 0.1);
        var vien = u * 0.9;
        // tường vàng phố Hội quanh ô ảnh
        ctx.save();
        ctx.globalAlpha = a;
        var gr = ctx.createLinearGradient(0, y - vien, 0, y + h + vien);
        gr.addColorStop(0, '#c99a3e');
        gr.addColorStop(1, '#8a6024');
        ctx.fillStyle = gr;
        ctx.fillRect(x - vien, y - vien, w + vien * 2, h + vien * 2);
        ctx.restore();
        S.khung(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a, 0.6);
        maiNgoi(ctx, R, cx, y - vien, w * 1.16, maiH, a);
        var nho = u * (P ? 2.6 : 2.4);
        denNho(ctx, R, x + u * 1.4, y - vien, nho, lt, a, LUA[(i + 0) % 4], i * 2);
        denNho(ctx, R, x + w - u * 1.4, y - vien, nho, lt, a, LUA[(i + 2) % 4], i * 2 + 1);
      });
    }
  };

  S.dinh('hoi-an', {
    effect: 'hoi-an',
    mau: [VANG, CAM, KEM],
    nen: ['#0e1028', '#1a1430', '#2a1a28'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff6ea',
      inkSoft: '#f3dcc0',
      accent: '#ffc478',
      accentDeep: '#ffd9a0',
      line: '255, 196, 120',
      metal: [[0, '#fff6e0'], [0.32, '#ffd890'], [0.62, '#f09a48'], [1, '#fff0d0']],
      shine: '255, 236, 200',
      textGlow: 'rgba(255, 140, 60, .42)',
      textHalo: 'rgba(10, 8, 26, .92)',
      paper: '#2a1a24',
      paperStroke: 'rgba(255, 196, 120, .5)',
      printRadius: 0.5,
      blank: '#2a1a2c',
      blankLine: '255, 196, 120',
      blankText: '255, 240, 220',
      blankLabel: '240, 220, 200',
      shadow: 'rgba(6, 4, 14, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '8, 8, 22',
      wash: '20, 16, 40'
    }
  });
})(window);
