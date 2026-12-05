/*
 * Mẫu slide ảnh cưới "Rừng Đom Đóm" (dom-dom) — đợt 6 "trưng bày ảnh KHỔ LỚN" (2026-11-11), bản slide ảnh của màn thông
 * tin cùng tên. Nền (rừng đêm ba lớp cây, cổ thụ hai mép, tán lá + dây leo mép trên, suối dưới chân, đom đóm vàng chanh) và
 * chuyển cảnh (đom đóm xoáy thành dải ngân hà sống) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Ảnh to như phòng trưng bày, khung là VẬT CỦA RỪNG: ô cửa kính khung gỗ, hũ đèn đom đóm, khung cành cây buộc dây leo.
 * Ánh đom đóm vàng chanh đậu trên khung hắt vào MÉP ảnh (chỉ mép, không phủ giữa ảnh):
 *   cua-so      1 ảnh  ô cửa kính lớn khung gỗ chạm, mi vòm thấp, bậu cửa phủ rêu + nấm sáng, dây leo rủ hai góc trên
 *   hu-den      1 ảnh  hũ thuỷ tinh đựng đom đóm khổng lồ treo trên cành, nắp vải bố buộc dây gai; TÊN ĐÔI đặt cạnh / dưới
 *   tran-man    1 ảnh  ảnh gần tràn màn (84% chiều cao), viền cành mảnh + chỉ sáng, chùm lá bốn góc, đom đóm bay vòng quanh viền
 *   khung-canh  2 ảnh  hai khung ghép bằng cành cây buộc dây leo, treo bằng dây leo từ tán lá (khổ dọc: khung dưới móc vào khung trên)
 *   cua-doi     2 ảnh  cửa sổ hai ô chung một khung gỗ, hai cánh chớp mở ra hai bên (khổ dọc: hai ô trên dưới, dây leo hai bên)
 *   ba-cua      3 ảnh  ba ô cửa vòm như nhà trên cây: ô giữa cao lớn, hai ô bên thấp hơn, một dây leo võng nối ba mi cửa
 *   bon-hu      4 ảnh  bốn hũ đèn đom đóm treo so le trên một cành ngang (khổ dọc: hai cành, mỗi cành hai hũ)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ CỠ TỪNG TẤM ẢNH (photoEl): mỗi tấm vẽ trong boc() — phóng quanh TÂM hộp ảnh của chính nó, cả khung, ảnh, đom đóm đậu.
 *    Ảnh tự vẽ bằng veAnh() (KHÔNG gọi S.anh / S.khung, vì hai hàm đó tự phóng thêm lần nữa).
 * ⚠️ Đung đưa = xoay CẢ vật (khung + ảnh) quanh móc treo, góc ≤ 0.012 rad; ảnh không bao giờ xoay riêng.
 * ⚠️ Lá, đom đóm, vệt kính chỉ nằm ở mép / góc ảnh — vùng 30–55% chiều cao ảnh ở giữa để trống cho mặt người.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var CHANH = '206, 255, 92';      // đom đóm vàng chanh (sắc chính của màn thông tin)
  var LUC = '96, 176, 58';         // quầng lục ngoài
  var KEM = '246, 255, 214';       // lõi sáng
  var NAM = '120, 255, 214';       // nấm phát quang bạc hà (như gốc cây của màn thông tin)
  var LA = ['#123a1c', '#1a4a24', '#24592c', '#2f6a32', '#3f7c36'];

  /* ── Tiện ích chung ─────────────────────────────────────────────────── */

  /** Bọc một tấm ảnh: phóng quanh tâm (cx, cy) theo cỡ riêng khách đặt cho tấm đó. Gọi xong PHẢI ctx.restore(). */
  function boc(ctx, R, slot, cx, cy) {
    var k = K.slotScale ? K.slotScale(R, slot) : 1;
    ctx.save();
    if (k !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }
  }

  /** Ảnh phủ kín hộp (x, y, w, h), cắt theo `hinh` — không bao giờ bóp méo. */
  function veAnh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, 0.05));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  /** Bóng đổ mềm dưới một vật cỡ (x, y, w, h). */
  function bong(ctx, R, x, y, w, h, a) {
    ctx.save();
    ctx.globalAlpha = a * 0.75;
    ctx.drawImage(R.shadow, x - w * 0.3, y - h * 0.3 + h * 0.035, w * 1.6, h * 1.6);
    ctx.restore();
  }

  /** Độ nhấp nháy (thở) của một con đom đóm. */
  function tho(lt, seed) {
    return 0.55 + 0.45 * Math.sin(lt * (1.3 + K.hash(seed) * 1.5) + seed * 2.3);
  }

  /** Một con đom đóm ở (x, y): quầng lục + lõi kem. Gọi trong chế độ 'lighter'. */
  function domDom(ctx, R, x, y, r, a, nh) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a * 0.5 * nh;
    ctx.drawImage(R.domQuang, x - r * 5, y - r * 5, r * 10, r * 10);
    ctx.globalAlpha = Math.min(1, a * (0.45 + 0.55 * nh));
    ctx.drawImage(R.hat, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
  }

  /** Ánh đom đóm hắt lên mép ảnh: dải sáng mỏng chạy sát mép trong + đốm sáng ở chỗ có đom đóm đậu ngoài khung. */
  function anhMep(ctx, R, hinh, diem, a) {
    if (a <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    // bốn nét chồng nhau rộng dần → dải sáng mờ dần vào trong, không thành vạch
    ctx.beginPath();
    hinh(ctx);
    ctx.strokeStyle = 'rgba(' + CHANH + ', ' + (0.028 * a).toFixed(3) + ')';
    [4.2, 2.8, 1.6, 0.7].forEach(function (b) {
      ctx.lineWidth = u * b;
      ctx.stroke();
    });
    for (var i = 0; i < diem.length; i += 3) {
      var d = diem[i + 2];
      ctx.globalAlpha = a * 0.42;
      ctx.drawImage(R.domQuang, diem[i] - d, diem[i + 1] - d, d * 2, d * 2);
    }
    ctx.restore();
  }

  /** Một chiếc lá thuôn ở (x, y), dài `dai`, xoay `goc`. */
  function la(ctx, x, y, dai, goc) {
    var c = Math.cos(goc);
    var s = Math.sin(goc);
    var r = dai * 0.34;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + c * dai * 0.45 + s * r, y + s * dai * 0.45 - c * r, x + c * dai, y + s * dai);
    ctx.quadraticCurveTo(x + c * dai * 0.45 - s * r, y + s * dai * 0.45 + c * r, x, y);
    ctx.fill();
  }

  /** Điểm + hướng trên đường cong bậc hai (x0, y0) → (cx, cy) → (x1, y1) ở tham số k. */
  function qDiem(x0, y0, cx, cy, x1, y1, k) {
    var m = 1 - k;
    return [m * m * x0 + 2 * m * k * cx + k * k * x1, m * m * y0 + 2 * m * k * cy + k * k * y1,
      Math.atan2(2 * m * (cy - y0) + 2 * k * (y1 - cy), 2 * m * (cx - x0) + 2 * k * (x1 - cx))];
  }

  /**
   * Dây leo: thân cong (x0, y0) → (cx, cy) → (x1, y1), `so` lá so le hai bên, lá dài `co`; điểm giữa lay nhẹ theo gió.
   * dom = số đom đóm đậu trên dây (0 = không).
   */
  function dayLeo(ctx, R, x0, y0, cx, cy, x1, y1, so, co, lt, seed, a, dom) {
    if (a <= 0.01) return;
    var u = R.u;
    var lay = Math.sin(lt * 0.55 + seed) * u * 0.5;
    cx += lay;
    x1 += lay * 0.6;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#0f2a14';
    ctx.lineWidth = Math.max(1, u * 0.24);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    for (var i = 0; i < so; i++) {
      var k = (i + 0.6) / (so + 0.2);
      var p = qDiem(x0, y0, cx, cy, x1, y1, k);
      var ben = i % 2 ? 1 : -1;
      var h = K.hash(seed * 7 + i * 1.7);
      var goc = p[2] + ben * (0.9 + h * 0.5) + Math.sin(lt * 0.9 + i + seed) * 0.08;
      ctx.fillStyle = LA[Math.floor(h * 4.99)];
      la(ctx, p[0], p[1], co * (0.65 + 0.6 * h) * (1 - k * 0.3), goc);
    }
    ctx.restore();
    if (dom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var j = 0; j < dom; j++) {
        var q = qDiem(x0, y0, cx, cy, x1, y1, (j + 0.5) / dom * 0.9 + K.hash(seed + j) * 0.08);
        domDom(ctx, R, q[0], q[1], u * 0.42, a, tho(lt, seed * 3 + j));
      }
      ctx.restore();
    }
  }

  /** Nấm phát quang nhỏ: mũ bán nguyệt bạc hà ở (x, y) (chân nấm), cao `c`. */
  function nam(ctx, R, x, y, c, a, lt, seed) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(200, 255, 236, .75)';
    ctx.fillRect(x - c * 0.08, y - c * 0.62, c * 0.16, c * 0.62);
    ctx.beginPath();
    ctx.ellipse(x, y - c * 0.6, c * 0.42, c * 0.36, 0, Math.PI, 0);
    ctx.fillStyle = 'rgba(' + NAM + ', .9)';
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * (0.3 + 0.12 * Math.sin(lt * 1.1 + seed));
    ctx.drawImage(R.namQuang, x - c * 2, y - c * 2.4, c * 4, c * 4);
    ctx.restore();
  }

  /** Rêu: mép trên một thanh gỗ (x0..x1 ở cao độ y) lổn nhổn đốm xanh. */
  function reu(ctx, R, x0, x1, y, a, seed) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    var so = Math.max(6, Math.round((x1 - x0) / (u * 0.9)));
    for (var i = 0; i < so; i++) {
      var h = K.hash(seed + i * 2.3);
      if (h < 0.25) continue;
      ctx.fillStyle = i % 3 ? '#2c5e2a' : '#4d8a34';
      ctx.beginPath();
      ctx.ellipse(x0 + (i + 0.5) / so * (x1 - x0), y, u * (0.5 + h * 0.6), u * (0.25 + h * 0.3), 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ── Gỗ: khung cửa, bậu cửa, cánh chớp ────────────────────────────── */

  /** Hình ô kính: chữ nhật (x, y, w, h), mép trên vòm thấp `cung` (đỉnh vòm đúng y). */
  function hinhO(x, y, w, h, cung) {
    return function (g) {
      g.moveTo(x, y + h);
      g.lineTo(x, y + cung);
      if (cung > 0) g.quadraticCurveTo(x + w / 2, y - cung, x + w, y + cung);
      else g.lineTo(x + w, y);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  /** Tô gỗ: gradient nâu sẫm + vân gỗ dựng sẵn (R.vanGo). */
  function toGo(ctx, R, y0, y1, toi) {
    var gr = ctx.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, toi ? '#2a1a0e' : '#4a3018');
    gr.addColorStop(0.5, toi ? '#3a2412' : '#5e3e20');
    gr.addColorStop(1, toi ? '#1e1209' : '#3a2412');
    ctx.fillStyle = gr;
    ctx.fill('evenodd');
    if (!R.vanGoP) R.vanGoP = ctx.createPattern(R.vanGo, 'repeat');
    ctx.fillStyle = R.vanGoP;
    ctx.fill('evenodd');
  }

  /**
   * Khung gỗ chạm quanh ô kính (x, y, w, h, cung): dày `d`, đường soi rãnh giữa, mép trong bắt ánh đom đóm, nút chạm hai
   * góc dưới. Vẽ SAU ảnh (khung đè mép ảnh không có — khung nằm hẳn ngoài ô).
   */
  function khungGo(ctx, R, x, y, w, h, cung, d, a) {
    var u = R.u;
    var ngoai = hinhO(x - d, y - d, w + d * 2, h + d * 2, cung);
    var trong = hinhO(x, y, w, h, cung);
    var giua = hinhO(x - d * 0.5, y - d * 0.5, w + d, h + d, cung);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ngoai(ctx);
    trong(ctx);
    toGo(ctx, R, y - d, y + h + d, false);
    ctx.lineJoin = 'round';
    // rãnh soi giữa bản gỗ: một đường tối + một đường sáng lệch nửa nét
    ctx.beginPath();
    giua(ctx);
    ctx.strokeStyle = 'rgba(10, 5, 2, .55)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, Math.max(1, u * 0.1));
    ctx.beginPath();
    giua(ctx);
    ctx.strokeStyle = 'rgba(214, 170, 110, .22)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.stroke();
    ctx.restore();
    // mép ngoài tối, mép trong bắt ánh vàng chanh
    ctx.beginPath();
    ngoai(ctx);
    ctx.strokeStyle = 'rgba(8, 4, 2, .8)';
    ctx.lineWidth = Math.max(1, u * 0.18);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    trong(ctx);
    ctx.strokeStyle = 'rgba(' + CHANH + ', .16)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    // nút gỗ chạm tròn ở hai góc dưới
    [x - d / 2, x + w + d / 2].forEach(function (nx) {
      ctx.beginPath();
      ctx.arc(nx, y + h + d / 2, d * 0.3, 0, TAU);
      ctx.fillStyle = '#2a180c';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 170, 110, .35)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Ánh kính: một vệt sáng chéo ở góc trên trái ô (ngoài vùng mặt) + mép kính hắt sáng mảnh. */
  function anhKinh(ctx, R, hinh, x, y, w, h, a) {
    ctx.save();
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.globalAlpha = a;
    var gr = ctx.createLinearGradient(x, y, x + Math.min(w, h) * 0.42, y + Math.min(w, h) * 0.42);
    gr.addColorStop(0, 'rgba(235, 255, 240, .16)');
    gr.addColorStop(0.55, 'rgba(235, 255, 240, .05)');
    gr.addColorStop(1, 'rgba(235, 255, 240, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /** Bậu cửa: tấm gỗ nhô ra dưới khung, mặt trên phủ rêu, nấm sáng ở hai đầu. */
  function bauCua(ctx, R, x, y, w, a, lt, seed) {
    var u = R.u;
    var dd = u * 1.5;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.rect(x, y, w, dd);
    toGo(ctx, R, y, y + dd, true);
    ctx.fillStyle = 'rgba(214, 170, 110, .25)';
    ctx.fillRect(x, y, w, Math.max(1, u * 0.12));
    ctx.fillStyle = 'rgba(0, 0, 0, .45)';
    ctx.fillRect(x + u * 0.4, y + dd, w - u * 0.8, u * 0.5);
    ctx.restore();
    reu(ctx, R, x + u * 0.6, x + w - u * 0.6, y + u * 0.1, a, seed);
    nam(ctx, R, x + u * 2.2, y, u * 1.6, a, lt, seed);
    nam(ctx, R, x + u * 3.6, y, u * 1.05, a, lt, seed + 1);
    nam(ctx, R, x + w - u * 2.4, y, u * 1.35, a, lt, seed + 2);
  }

  /** Cánh chớp gỗ đã mở, bản lề dọc ở x = hx (từ y tới y + h), tràn ra phía `huong` bề ngang `w` (phối cảnh: mép ngoài cao hơn). */
  function canhChop(ctx, R, hx, y, h, w, huong, a) {
    var u = R.u;
    var fx = hx + huong * w;
    var loi = h * 0.06;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(hx, y);
    ctx.lineTo(fx, y - loi);
    ctx.lineTo(fx, y + h + loi);
    ctx.lineTo(hx, y + h);
    ctx.closePath();
    toGo(ctx, R, y, y + h, true);
    ctx.strokeStyle = 'rgba(8, 4, 2, .8)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.stroke();
    // nan chớp ngang (đi theo phối cảnh)
    ctx.strokeStyle = 'rgba(214, 170, 110, .2)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.beginPath();
    for (var n = 1; n < 18; n++) {
      var k = n / 18;
      ctx.moveTo(hx + huong * u * 0.5, y + h * k);
      ctx.lineTo(fx - huong * u * 0.5, y - loi + (h + loi * 2) * k);
    }
    ctx.stroke();
    // ánh đom đóm hắt lên mép ngoài cánh
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + CHANH + ', .22)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.beginPath();
    ctx.moveTo(fx, y - loi);
    ctx.lineTo(fx, y + h + loi);
    ctx.stroke();
    ctx.restore();
  }

  /** Đom đóm đậu trên khung gỗ: danh sách điểm [x, y, ...] → vẽ + trả về điểm hắt sáng vào ảnh. */
  function domTrenKhung(ctx, R, pts, lt, a, seed) {
    var u = R.u;
    var ra = [];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < pts.length; i += 2) {
      var nh = tho(lt, seed + i);
      var x = pts[i] + Math.sin(lt * 0.7 + i + seed) * u * 0.25;
      var y = pts[i + 1] + Math.cos(lt * 0.6 + i * 1.3) * u * 0.2;
      domDom(ctx, R, x, y, u * 0.48, a, nh);
      ra.push(x, y, u * (4 + 3 * nh));
    }
    ctx.restore();
    return ra;
  }

  /**
   * Một ô cửa kính trọn bộ: bóng, ảnh, ánh kính, khung gỗ, bậu cửa, dây leo hai góc trên, đom đóm đậu. Phóng theo slotScale.
   * o: { cung, d, bau (có bậu), leo (độ dài dây leo rủ, phần của h), seed, chop (bề ngang cánh chớp, 0 = không) }
   */
  function oCua(ctx, R, slot, x, y, w, h, lt, dur, a, o) {
    if (a <= 0.01) return;
    var u = R.u;
    var d = o.d || u * 2.4;
    var cung = o.cung || 0;
    var seed = o.seed || 0;
    var hinh = hinhO(x, y, w, h, cung);
    boc(ctx, R, slot, x + w / 2, y + h / 2);
    ctx.translate(0, (1 - a) * u * 1.2);
    bong(ctx, R, x - d, y - d, w + d * 2, h + d * 2, a);
    // cánh chớp: o.chop = bề ngang, o.ben = -1 chỉ bên trái, 1 chỉ bên phải, 0 / bỏ trống = cả hai
    if (o.chop && o.ben !== 1) canhChop(ctx, R, x - d, y - d, h + d * 2, o.chop, -1, a);
    if (o.chop && o.ben !== -1) canhChop(ctx, R, x + w + d, y - d, h + d * 2, o.chop, 1, a);
    veAnh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    var pts = [x - d * 0.5, y + h * 0.12, x + w + d * 0.5, y + h * 0.2, x + w * 0.08, y + h + d * 0.5,
      x + w * 0.9, y + h + d * 0.5, x - d * 0.5, y + h * 0.82];
    khungGo(ctx, R, x, y, w, h, cung, d, a);
    var diem = domTrenKhung(ctx, R, pts, lt, a, seed);
    anhMep(ctx, R, hinh, diem, a);
    anhKinh(ctx, R, hinh, x, y, w, h, a);
    if (o.bau) bauCua(ctx, R, x - d * 1.7, y + h + d, w + d * 3.4, a, lt, seed);
    var leo = h * (o.leo || 0.24);
    var co = u * (o.coLa || 1.9);
    // dây leo vắt qua góc trên: một dây bò dọc mi cửa, một dây rủ xuống thanh đứng (nằm trên gỗ, không vào giữa ảnh)
    dayLeo(ctx, R, x - d * 1.4, y + cung - d * 0.4, x + w * 0.12, y - d * 1.2, x + w * 0.3, y - d * 0.4 + cung * 0.2, 12, co, lt, seed + 1, a, 1);
    dayLeo(ctx, R, x - d * 0.6, y + cung - d * 0.6, x - d * 1.1, y + leo * 0.5, x - d * 0.4, y + leo, 10, co, lt, seed + 2, a, 0);
    dayLeo(ctx, R, x + w + d * 1.2, y + cung - d * 0.2, x + w - w * 0.1, y - d * 1.1, x + w - w * 0.24, y - d * 0.3 + cung * 0.3, 10, co, lt, seed + 3, a, 1);
    dayLeo(ctx, R, x + w + d * 0.6, y + cung - d * 0.5, x + w + d * 1.2, y + leo * 0.45, x + w + d * 0.5, y + leo * 0.85, 9, co, lt, seed + 4, a, 0);
    ctx.restore();
  }

  /* ── Hũ đèn đom đóm ──────────────────────────────────────────────── */

  /** Thân hũ (x, y, w, h): vai bo tròn lớn, đáy bo nhỏ. */
  function hinhHu(x, y, w, h) {
    var r1 = w * 0.2;
    var r2 = w * 0.12;
    return function (g) {
      g.moveTo(x + r1, y);
      g.lineTo(x + w - r1, y);
      g.quadraticCurveTo(x + w, y, x + w, y + r1);
      g.lineTo(x + w, y + h - r2);
      g.quadraticCurveTo(x + w, y + h, x + w - r2, y + h);
      g.lineTo(x + r2, y + h);
      g.quadraticCurveTo(x, y + h, x, y + h - r2);
      g.lineTo(x, y + r1);
      g.quadraticCurveTo(x, y, x + r1, y);
      g.closePath();
    };
  }

  /** Cành cây ngang từ (x0, y0) võng `vong` tới (x1, y1), dày `day` thon dần về x1; vài cụm lá + rêu trên lưng cành. */
  function canhCay(ctx, R, x0, y0, x1, y1, vong, day, lt, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var cx = (x0 + x1) / 2;
    var cy = (y0 + y1) / 2 + vong * 2;
    var N = 18;
    var tren = [];
    var duoi = [];
    for (var i = 0; i <= N; i++) {
      var p = qDiem(x0, y0, cx, cy, x1, y1, i / N);
      var b = day * (1 - 0.6 * i / N) * (0.9 + 0.2 * K.hash(seed + i)) / 2;
      var nx = -Math.sin(p[2]);
      var ny = Math.cos(p[2]);
      tren.push(p[0] - nx * b, p[1] - ny * b);
      duoi.push(p[0] + nx * b, p[1] + ny * b);
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(tren[0], tren[1]);
    for (var k = 2; k < tren.length; k += 2) ctx.lineTo(tren[k], tren[k + 1]);
    for (k = duoi.length - 2; k >= 0; k -= 2) ctx.lineTo(duoi[k], duoi[k + 1]);
    ctx.closePath();
    var gr = ctx.createLinearGradient(0, Math.min(y0, y1) - day, 0, Math.max(y0, y1) + vong + day);
    gr.addColorStop(0, '#3a2814');
    gr.addColorStop(1, '#160d06');
    ctx.fillStyle = gr;
    ctx.fill();
    // lưng cành bắt ánh đom đóm
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + CHANH + ', .16)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    ctx.moveTo(tren[0], tren[1]);
    for (k = 2; k < tren.length; k += 2) ctx.lineTo(tren[k], tren[k + 1]);
    ctx.stroke();
    ctx.restore();
    // cụm lá + nhánh con rủ
    for (var j = 0; j < 5; j++) {
      var q = qDiem(x0, y0, cx, cy, x1, y1, 0.12 + j * 0.2 + K.hash(seed + j * 5) * 0.06);
      var len = u * (3 + 3 * K.hash(seed + j * 3));
      dayLeo(ctx, R, q[0], q[1], q[0] + len * 0.4, q[1] + len * 0.3, q[0] + len * (j % 2 ? 0.9 : -0.7), q[1] + len, 5, u * 1.25, lt, seed + j * 11, a, j % 2);
    }
  }

  /**
   * Một hũ đèn đom đóm có ảnh: thân (x, y, w, h), treo ở móc (x + w/2, moc). Phóng theo slotScale quanh tâm thân hũ,
   * đung đưa quanh móc. Trong hũ: đom đóm bay sát vách + đọng dưới đáy, ánh lục hắt từ đáy lên.
   */
  function huDen(ctx, R, slot, x, y, w, h, moc, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var cx = x + w / 2;
    var hinh = hinhHu(x, y, w, h);
    var nw = w * 0.62;                      // cổ hũ
    var nh = Math.max(u * 1.6, h * 0.055);
    var ny = y - nh;
    var goc = Math.sin(lt * 0.7 + seed * 1.3) * 0.01;
    // móc treo đứng yên trên cành dù khách phóng / thu tấm này: đổi móc sang hệ đã phóng
    moc = y + h / 2 + (moc - y - h / 2) / (K.slotScale ? K.slotScale(R, slot) : 1);
    boc(ctx, R, slot, cx, y + h / 2);
    ctx.translate(cx, moc);
    ctx.rotate(goc);
    ctx.translate(-cx, -moc);
    ctx.translate(0, (1 - a) * u * 1.2);
    ctx.globalAlpha = a;
    // quai thép + dây treo
    var dinh = ny - nh * 1.4 - w * 0.12;
    ctx.strokeStyle = 'rgba(30, 22, 14, .95)';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, moc);
    ctx.lineTo(cx, dinh);
    ctx.moveTo(cx - nw / 2 - u * 0.3, ny + nh * 0.45);
    ctx.quadraticCurveTo(cx - nw * 0.55, dinh, cx, dinh);
    ctx.quadraticCurveTo(cx + nw * 0.55, dinh, cx + nw / 2 + u * 0.3, ny + nh * 0.45);
    ctx.strokeStyle = 'rgba(120, 110, 90, .85)';
    ctx.stroke();
    // hũ là ngọn đèn: quầng lục toả quanh
    S.quang(ctx, R, cx, y + h * 0.6, Math.max(w, h) * 1.1, a * 0.75);
    ctx.globalAlpha = a;
    bong(ctx, R, x, y, w, h, a * 0.6);
    veAnh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    // trong hũ: ánh đáy + đom đóm bay sát vách (ngoài dải mặt người) + đọng dưới đáy
    ctx.save();
    ctx.beginPath();
    hinh(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var gr = ctx.createLinearGradient(0, y + h, 0, y + h * 0.66);
    gr.addColorStop(0, 'rgba(' + CHANH + ', ' + (0.3 * a).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + CHANH + ', 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y + h * 0.66, w, h * 0.34);
    for (var i = 0; i < 11; i++) {
      var hs = K.hash(seed * 13 + i * 2.7);
      var ben = i % 3;                      // 0 vách trái, 1 vách phải, 2 đáy
      var t = lt * (0.05 + hs * 0.05) + hs;
      var fx;
      var fy;
      if (ben === 2) {
        fx = x + w * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(t * TAU + i)));
        fy = y + h * (0.84 + 0.1 * Math.sin(t * 9 + i));
      } else {
        fx = x + w * (ben ? 0.9 - 0.06 * Math.sin(t * 7 + i) : 0.1 + 0.06 * Math.sin(t * 7 + i));
        fy = y + h * (0.5 + 0.42 * Math.sin(t * TAU * 0.8 + i * 1.9));
      }
      domDom(ctx, R, fx, fy, u * (0.38 + hs * 0.22), a, tho(lt, seed + i));
    }
    ctx.restore();
    // thuỷ tinh: vách dày ám lục, chỉ sáng mép, vệt phản chiếu dọc sát mép trái + phải
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    hinh(ctx);
    ctx.strokeStyle = 'rgba(16, 44, 28, .55)';
    ctx.lineWidth = u * 1.1;
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + KEM + ', .42)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.stroke();
    var vg = ctx.createLinearGradient(x + w * 0.035, 0, x + w * 0.095, 0);
    vg.addColorStop(0, 'rgba(240, 255, 244, 0)');
    vg.addColorStop(0.5, 'rgba(240, 255, 244, .2)');
    vg.addColorStop(1, 'rgba(240, 255, 244, 0)');
    ctx.fillStyle = vg;
    K.roundRectPath(ctx, x + w * 0.035, y + h * 0.12, w * 0.06, h * 0.7, w * 0.03);
    ctx.fill();
    ctx.fillStyle = 'rgba(240, 255, 244, .07)';
    K.roundRectPath(ctx, x + w * 0.93, y + h * 0.2, w * 0.022, h * 0.5, w * 0.011);
    ctx.fill();
    ctx.restore();
    // cổ hũ kính + vành miệng + nắp vải bố buộc dây gai
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(160, 220, 190, .1)';
    ctx.fillRect(cx - nw / 2, ny, nw, nh + u * 0.2);
    ctx.strokeStyle = 'rgba(' + KEM + ', .35)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.strokeRect(cx - nw / 2, ny, nw, nh + u * 0.2);
    var vx = nw * 1.08;
    K.roundRectPath(ctx, cx - vx / 2, ny - u * 0.2, vx, u * 0.9, u * 0.4);
    ctx.fillStyle = 'rgba(190, 236, 210, .35)';
    ctx.fill();
    // vải bố trùm miệng, mép dưới lượn sóng
    var vw = nw * 1.22;
    var vt = ny - nh * 1.15;
    ctx.beginPath();
    ctx.moveTo(cx - nw * 0.46, vt);
    ctx.quadraticCurveTo(cx, vt - nh * 0.55, cx + nw * 0.46, vt);
    ctx.lineTo(cx + vw / 2, ny + nh * 0.5);
    for (var s = 1; s <= 6; s++) {
      var sx = cx + vw / 2 - vw * s / 6;
      ctx.quadraticCurveTo(sx + vw / 12, ny + nh * (s % 2 ? 0.95 : 0.6), sx, ny + nh * 0.55);
    }
    ctx.closePath();
    var vgr = ctx.createLinearGradient(0, vt, 0, ny + nh);
    vgr.addColorStop(0, '#8c7350');
    vgr.addColorStop(1, '#4a3a24');
    ctx.fillStyle = vgr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 20, 10, .6)';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.stroke();
    // hai vòng dây gai + nơ thả
    ctx.strokeStyle = '#c9a66a';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.beginPath();
    ctx.moveTo(cx - nw * 0.56, ny + nh * 0.05);
    ctx.lineTo(cx + nw * 0.56, ny + nh * 0.05);
    ctx.moveTo(cx - nw * 0.56, ny + nh * 0.3);
    ctx.lineTo(cx + nw * 0.56, ny + nh * 0.3);
    var lac = Math.sin(lt * 1.1 + seed) * u * 0.3;
    ctx.moveTo(cx + nw * 0.3, ny + nh * 0.2);
    ctx.quadraticCurveTo(cx + nw * 0.38, ny + nh * 1.6, cx + nw * 0.32 + lac, ny + nh * 2.4);
    ctx.moveTo(cx + nw * 0.3, ny + nh * 0.2);
    ctx.quadraticCurveTo(cx + nw * 0.5, ny + nh * 1.3, cx + nw * 0.5 + lac, ny + nh * 2.0);
    ctx.stroke();
    ctx.restore();
    // một con đom đóm đậu trên nắp, một con bay quanh ngoài hũ
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    domDom(ctx, R, cx - nw * 0.2, vt - nh * 0.1, u * 0.45, a, tho(lt, seed + 40));
    var g = lt * 0.35 + seed;
    domDom(ctx, R, cx + Math.cos(g) * w * 0.62, y + h * 0.15 + Math.sin(g * 1.7) * h * 0.08, u * 0.5, a, tho(lt, seed + 41));
    ctx.restore();
    ctx.restore();
  }

  /* ── Khung cành cây ──────────────────────────────────────────────── */

  /** Một que cành từ (x0, y0) tới (x1, y1), dày d (thon còn 0.75d), cong nhẹ theo seed; mép bắt ánh đom đóm. */
  function que(ctx, R, x0, y0, x1, y1, d, seed) {
    var u = R.u;
    var dx = x1 - x0;
    var dy = y1 - y0;
    var L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L;
    var ny = dx / L;
    var cong = (K.hash(seed) - 0.5) * u * 1.2;
    var mx = (x0 + x1) / 2 + nx * cong;
    var my = (y0 + y1) / 2 + ny * cong;
    var b0 = d / 2;
    var b1 = d * 0.37;
    var bm = d * 0.45;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * b0, y0 + ny * b0);
    ctx.quadraticCurveTo(mx + nx * bm, my + ny * bm, x1 + nx * b1, y1 + ny * b1);
    ctx.lineTo(x1 - nx * b1, y1 - ny * b1);
    ctx.quadraticCurveTo(mx - nx * bm, my - ny * bm, x0 - nx * b0, y0 - ny * b0);
    ctx.closePath();
    var gr = ctx.createLinearGradient(mx + nx * bm, my + ny * bm, mx - nx * bm, my - ny * bm);
    gr.addColorStop(0, '#1c1108');
    gr.addColorStop(0.45, '#5a3c20');
    gr.addColorStop(0.7, '#3e2814');
    gr.addColorStop(1, '#140c05');
    ctx.fillStyle = gr;
    ctx.fill();
    // mấu mắt cành
    ctx.fillStyle = 'rgba(14, 8, 3, .75)';
    for (var i = 0; i < 2; i++) {
      var k = 0.25 + 0.5 * K.hash(seed + i * 3.3);
      ctx.beginPath();
      ctx.ellipse(x0 + dx * k + nx * cong * 0.9, y0 + dy * k + ny * cong * 0.9, d * 0.22, d * 0.14, Math.atan2(dy, dx), 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + CHANH + ', .2)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.beginPath();
    ctx.moveTo(x0 - nx * b0 * 0.7, y0 - ny * b0 * 0.7);
    ctx.quadraticCurveTo(mx - nx * bm * 0.7, my - ny * bm * 0.7, x1 - nx * b1 * 0.7, y1 - ny * b1 * 0.7);
    ctx.stroke();
    ctx.restore();
  }

  /** Nút buộc dây leo ở góc (x, y): ba vòng quấn chéo + hai lá non. */
  function nutBuoc(ctx, R, x, y, huong, lt, seed) {
    var u = R.u;
    ctx.strokeStyle = '#3f7c36';
    ctx.lineWidth = Math.max(1, u * 0.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = -1; i <= 1; i++) {
      ctx.moveTo(x - u * 1.1 + i * u * 0.45, y - u * 0.9);
      ctx.lineTo(x + u * 0.9 + i * u * 0.45, y + u * 1.1);
    }
    ctx.stroke();
    var lay = Math.sin(lt * 0.9 + seed) * 0.1;
    ctx.fillStyle = LA[3];
    la(ctx, x, y, u * 2.1, huong + lay);
    ctx.fillStyle = LA[4];
    la(ctx, x, y, u * 1.5, huong + 0.7 + lay);
  }

  /**
   * Khung ghép từ bốn que cành bắt chéo ở góc, buộc dây leo, ảnh (x, y, w, h) nằm trong. Treo bằng hai dây leo từ (x+0.18w, yTreo)
   * và (x+0.82w, yTreo) xuống hai góc trên; yTreo = null thì không vẽ dây. Đung đưa quanh tâm mép trên của dây.
   */
  function khungCanh(ctx, R, slot, x, y, w, h, yTreo, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    var d = u * 1.6;
    var e = u * 2.4;
    var cx = x + w / 2;
    var hinh = function (g) { g.rect(x, y, w, h); };
    // đầu dây treo đứng yên ở tán lá dù khách phóng / thu tấm này
    if (yTreo != null) yTreo = y + h / 2 + (yTreo - y - h / 2) / (K.slotScale ? K.slotScale(R, slot) : 1);
    boc(ctx, R, slot, cx, y + h / 2);
    if (yTreo != null) {
      var goc = Math.sin(lt * 0.6 + seed * 1.7) * 0.008;
      ctx.translate(cx, yTreo);
      ctx.rotate(goc);
      ctx.translate(-cx, -yTreo);
    }
    ctx.translate(0, (1 - a) * u * 1.2);
    ctx.globalAlpha = a;
    if (yTreo != null) {
      ctx.strokeStyle = '#173a1c';
      ctx.lineWidth = Math.max(1, u * 0.26);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.2, yTreo);
      ctx.quadraticCurveTo(x + w * 0.16, (yTreo + y) / 2, x + w * 0.04, y - d * 0.3);
      ctx.moveTo(x + w * 0.8, yTreo);
      ctx.quadraticCurveTo(x + w * 0.84, (yTreo + y) / 2, x + w * 0.96, y - d * 0.3);
      ctx.stroke();
      dayLeo(ctx, R, x + w * 0.2, yTreo, x + w * 0.16, (yTreo + y) / 2, x + w * 0.04, y - d * 0.3, 6, u * 1.2, lt, seed + 5, a, 0);
      dayLeo(ctx, R, x + w * 0.8, yTreo, x + w * 0.84, (yTreo + y) / 2, x + w * 0.96, y - d * 0.3, 6, u * 1.2, lt, seed + 6, a, 0);
    }
    bong(ctx, R, x - d, y - d, w + d * 2, h + d * 2, a);
    // nền giấy sẫm sau ảnh (mép ảnh ló dưới que)
    ctx.fillStyle = '#0e1a0f';
    ctx.fillRect(x - d * 0.3, y - d * 0.3, w + d * 0.6, h + d * 0.6);
    veAnh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    var pts = [x + w * 0.3, y - d * 0.6, x + w + d * 0.6, y + h * 0.7, x + w * 0.62, y + h + d * 0.5, x - d * 0.6, y + h * 0.18];
    ctx.globalAlpha = a;
    que(ctx, R, x - d * 0.2, y - e, x - d * 0.1, y + h + e, d, seed + 1);
    que(ctx, R, x + w + d * 0.15, y + h + e, x + w + d * 0.2, y - e, d, seed + 2);
    que(ctx, R, x - e, y - d * 0.15, x + w + e, y - d * 0.25, d, seed + 3);
    que(ctx, R, x + w + e, y + h + d * 0.2, x - e, y + h + d * 0.1, d, seed + 4);
    nutBuoc(ctx, R, x, y, -2.4, lt, seed);
    nutBuoc(ctx, R, x + w, y, -0.7, lt, seed + 1);
    nutBuoc(ctx, R, x, y + h, 2.5, lt, seed + 2);
    nutBuoc(ctx, R, x + w, y + h, 0.6, lt, seed + 3);
    var diem = domTrenKhung(ctx, R, pts, lt, a, seed + 9);
    anhMep(ctx, R, hinh, diem, a);
    // một nhánh dây leo bò dọc que dưới
    dayLeo(ctx, R, x + w * 0.55, y + h + d * 0.4, x + w * 0.75, y + h + d * 1.6, x + w + e * 0.6, y + h + d * 0.2, 7, u * 1.3, lt, seed + 7, a, 0);
    ctx.restore();
  }

  /* ── Viền mảnh cho ảnh tràn màn ───────────────────────────────────── */

  /** Điểm trên chu vi chữ nhật (x, y, w, h) ở tham số p ∈ [0, 1), lệch ra ngoài `ra`. */
  function chuVi(x, y, w, h, p, ra) {
    var L = 2 * (w + h);
    var s = (((p % 1) + 1) % 1) * L;
    if (s < w) return [x + s, y - ra];
    s -= w;
    if (s < h) return [x + w + ra, y + s];
    s -= h;
    if (s < w) return [x + w - s, y + h + ra];
    s -= w;
    return [x - ra, y + h - s];
  }

  /** Chùm lá góc: 6 lá xoè từ góc (x, y) theo hướng `huong` (ra ngoài ảnh). */
  function chumLa(ctx, R, x, y, huong, lt, seed, a) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    for (var i = 0; i < 7; i++) {
      var g = huong + (i - 3) * 0.32 + Math.sin(lt * 0.8 + i + seed) * 0.05;
      ctx.fillStyle = LA[(i + seed) % 5];
      la(ctx, x, y, u * (2.2 + 1.4 * K.hash(seed + i)), g);
    }
    ctx.restore();
  }

  /* ── Tên đôi có nệm ──────────────────────────────────────────────── */

  function tenDoi(ctx, R, x, y, rong, lt, dur, tre, co) {
    var u = R.u;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = en * 0.9;
    ctx.drawImage(R.nem, x - rong / 2, y - u * 4.4, rong, u * 8.8);
    ctx.restore();
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre, co);
    ctx.restore();
    // hai cành lá nhỏ hai bên + vài đom đóm
    var nua = rong * 0.36;
    dayLeo(ctx, R, x - nua, y + u * 3.2, x - nua * 0.5, y + u * 2.4, x - u * 2, y + u * 3, 6, u * 1.1, lt, 71, en, 1);
    dayLeo(ctx, R, x + nua, y + u * 3.2, x + nua * 0.5, y + u * 2.4, x + u * 2, y + u * 3, 6, u * 1.1, lt, 73, en, 1);
  }

  /* ── Bố cục ─────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* Ô CỬA KÍNH: một ô cửa kính lớn khung gỗ chạm, mi vòm thấp, bậu rêu + nấm sáng, dây leo hai góc trên. */
    'cua-so': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.8 : H * 0.94;
      var h = P ? w * 1.22 : H * 0.7;
      var x = (W - w) / 2;
      var y = P ? (H - h) / 2 - R.u : H * 0.12;
      oCua(ctx, R, s.slots[0], x, y, w, h, lt, dur, a, { cung: h * 0.08, d: u * 2.5, bau: true, seed: s.slots[0].index * 3 + 1, coLa: 2.1 });
    },

    /* HŨ ĐÈN: hũ thuỷ tinh đựng đom đóm khổng lồ treo trên cành; tên đôi bên phải (khổ dọc: dưới hũ). */
    'hu-den': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var h = P ? H * 0.58 : H * 0.68;
      var w = P ? W * 0.8 : h * 0.76;
      var cx = P ? W / 2 : W * 0.35;
      var y = P ? H * 0.19 : H * 0.235;
      var yCanh = P ? H * 0.06 : H * 0.07;
      canhCay(ctx, R, P ? -W * 0.05 : -W * 0.04, yCanh - u * 2, P ? W * 0.98 : W * 0.62, yCanh + u, u * 1.2, u * 2.4, lt, a, 31);
      huDen(ctx, R, s.slots[0], cx - w / 2, y, w, h, yCanh + u * 1.3, lt, dur, a, s.slots[0].index + 3);
      if (P) tenDoi(ctx, R, W / 2, H * 0.875, W * 0.9, lt, dur, 1.4, 5);
      else tenDoi(ctx, R, W * 0.735, H * 0.52, W * 0.44, lt, dur, 1.4, 4.4);
    },

    /* TRÀN MÀN: ảnh gần kín màn, viền cành mảnh + chỉ sáng, chùm lá bốn góc, đom đóm bay vòng quanh viền. */
    'tran-man': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var slot = s.slots[0];
      var w = W * (P ? 0.86 : 0.86);
      var h = H * 0.84;
      var x = (W - w) / 2;
      var y = (H - h) / 2;
      var hinh = function (g) { g.rect(x, y, w, h); };
      boc(ctx, R, slot, W / 2, H / 2);
      bong(ctx, R, x, y, w, h, a);
      veAnh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
      // viền: bản cành sẫm 0.8u ngoài mép + chỉ sáng kem mảnh lùi vào trong
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#2a1a0c';
      ctx.lineWidth = u * 0.8;
      ctx.strokeRect(x - u * 0.4, y - u * 0.4, w + u * 0.8, h + u * 0.8);
      ctx.strokeStyle = 'rgba(214, 170, 110, .35)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(x - u * 0.62, y - u * 0.62, w + u * 1.24, h + u * 1.24);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(' + KEM + ', .5)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.strokeRect(x + u * 0.9, y + u * 0.9, w - u * 1.8, h - u * 1.8);
      ctx.restore();
      // đom đóm bay vòng quanh viền (đi chậm theo chu vi, nhấp nhô trong / ngoài viền)
      var N = 16;
      var diem = [];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < N; i++) {
        var hs = K.hash(slot.index * 5 + i * 1.9);
        var p = i / N + hs * 0.04 + lt * 0.012 * (i % 2 ? 1 : -1);
        var q = chuVi(x, y, w, h, p, u * (0.2 + 0.9 * Math.sin(lt * 0.8 + i * 1.7)));
        var nh = tho(lt, i + 3);
        domDom(ctx, R, q[0], q[1], u * (0.4 + hs * 0.25), a, nh);
        diem.push(q[0], q[1], u * (5 + 3 * nh));
      }
      ctx.restore();
      anhMep(ctx, R, hinh, diem, a * 0.9);
      chumLa(ctx, R, x - u * 0.4, y - u * 0.4, -2.36, lt, 1, a);
      chumLa(ctx, R, x + w + u * 0.4, y - u * 0.4, -0.78, lt, 2, a);
      chumLa(ctx, R, x - u * 0.4, y + h + u * 0.4, 2.36, lt, 3, a);
      chumLa(ctx, R, x + w + u * 0.4, y + h + u * 0.4, 0.78, lt, 4, a);
      ctx.restore();
    },

    /* HAI KHUNG CÀNH: hai khung cành cây buộc dây leo treo từ tán lá; khổ dọc khung dưới móc vào khung trên. */
    'khung-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var s0 = s.slots[0];
      var s1 = s.slots[1];
      if (P) {
        var wp = W * 0.76;
        var hp = wp * 0.78;
        var y0 = H * 0.095;
        var y1 = H * 0.535;
        khungCanh(ctx, R, s1, W * 0.53 - wp / 2, y1, wp, hp, y0 + hp, lt, dur, S.hien(lt, dur, 0.25), s1.index + 20);
        khungCanh(ctx, R, s0, W * 0.47 - wp / 2, y0, wp, hp, -H * 0.01, lt, dur, S.hien(lt, dur), s0.index + 10);
        return;
      }
      var h = H * 0.62;
      var w = h * 0.8;
      khungCanh(ctx, R, s0, W * 0.3 - w / 2, H * 0.17, w, h, -H * 0.01, lt, dur, S.hien(lt, dur), s0.index + 10);
      khungCanh(ctx, R, s1, W * 0.7 - w / 2, H * 0.23, w, h, -H * 0.01, lt, dur, S.hien(lt, dur, 0.25), s1.index + 20);
    },

    /* CỬA SỔ HAI Ô: hai ô kính chung một khung gỗ, song giữa, cánh chớp mở hai bên; khổ dọc hai ô trên dưới. */
    'cua-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var d = u * 2.4;
      var m = u * 1.6;
      var w;
      var h;
      var x;
      var y;
      if (P) {
        w = W * 0.76;
        h = H * 0.3;
        x = (W - w) / 2;
        y = H * 0.155;
        s.slots.forEach(function (slot, i) {
          oCua(ctx, R, slot, x, y + i * (h + m + d), w, h, lt, dur, S.hien(lt, dur, i * 0.2),
            { cung: i ? 0 : h * 0.07, d: d, bau: i === 1, seed: slot.index * 3 + i, leo: 0.22 });
        });
        return;
      }
      w = W * 0.3;
      h = H * 0.66;
      x = W / 2 - w - m / 2 - d / 2;
      y = H * 0.135;
      s.slots.forEach(function (slot, i) {
        oCua(ctx, R, slot, x + i * (w + m + d), y, w, h, lt, dur, S.hien(lt, dur, i * 0.2),
          { cung: h * 0.06, d: d, bau: true, seed: slot.index * 3 + i, chop: W * 0.1, ben: i ? 1 : -1, leo: 0.22 });
      });
    },

    /* BA Ô CỬA VÒM: ô giữa cao lớn, hai ô bên thấp hơn đứng chung chân, dây leo võng nối ba mi cửa. */
    'ba-cua': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var d = u * 2.2;
      var o = [];
      if (P) {
        var wc = W * 0.78;
        var hc = H * 0.37;
        var ws = W * 0.355;
        var hs = H * 0.3;
        var gap = (W - ws * 2 - d * 4) / 3;
        o.push([(W - wc) / 2, H * 0.085, wc, hc, hc * 0.12]);
        o.push([gap + d, H * 0.56, ws, hs, hs * 0.16]);
        o.push([W - gap - d - ws, H * 0.56, ws, hs, hs * 0.16]);
      } else {
        var wC = W * 0.3;
        var hC = H * 0.66;
        var wS = W * 0.22;
        var hS = H * 0.5;
        var day = H * 0.8;
        var khe = W * 0.03 + d * 2;
        o.push([(W - wC) / 2, day - hC, wC, hC, hC * 0.14]);
        o.push([(W - wC) / 2 - khe - wS, day - hS, wS, hS, hS * 0.14]);
        o.push([(W + wC) / 2 + khe, day - hS, wS, hS, hS * 0.14]);
      }
      // dây leo võng nối ba mi cửa (vẽ trước, nằm sau khung)
      var aD = S.hien(lt, dur);
      var c0 = o[1];
      var c1 = o[0];
      var c2 = o[2];
      if (!P) {
        dayLeo(ctx, R, c0[0] + c0[2] / 2, c0[1] - d, (c0[0] + c0[2] + c1[0]) / 2, c1[1] + c1[3] * 0.12, c1[0] + c1[2] * 0.3, c1[1] - d * 0.6, 10, u * 1.4, lt, 51, aD, 2);
        dayLeo(ctx, R, c1[0] + c1[2] * 0.7, c1[1] - d * 0.6, (c1[0] + c1[2] + c2[0]) / 2, c1[1] + c1[3] * 0.12, c2[0] + c2[2] / 2, c2[1] - d, 10, u * 1.4, lt, 53, aD, 2);
      }
      s.slots.forEach(function (slot, i) {
        var q = o[i];
        oCua(ctx, R, slot, q[0], q[1], q[2], q[3], lt, dur, S.hien(lt, dur, i * 0.18),
          { cung: q[4], d: d, bau: true, seed: slot.index * 3 + i, leo: i ? 0.2 : 0.18, coLa: i ? 1.6 : 1.9 });
      });
    },

    /* BỐN HŨ ĐÈN: bốn hũ đom đóm treo so le trên một cành ngang; khổ dọc hai cành, mỗi cành hai hũ. */
    'bon-hu': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      if (P) {
        var wp = W * 0.4;
        var hp = H * 0.29;
        [[H * 0.055, H * 0.17], [H * 0.495, H * 0.61]].forEach(function (hang, r) {
          canhCay(ctx, R, r ? W * 1.04 : -W * 0.04, hang[0] - u, r ? -W * 0.04 : W * 1.04, hang[0] + u, u * 1.3, u * 2.2, lt, a0, 61 + r);
          for (var c = 0; c < 2; c++) {
            var slot = s.slots[r * 2 + c];
            if (!slot) continue;
            var cx = W * (c ? 0.735 : 0.265);
            var lech = (r + c) % 2 ? H * 0.02 : 0;
            huDen(ctx, R, slot, cx - wp / 2, hang[1] + lech, wp, hp, hang[0] + u * 1.4, lt, dur, S.hien(lt, dur, (r * 2 + c) * 0.12), slot.index + 7);
          }
        });
        return;
      }
      var w = W * 0.172;
      var h = H * 0.5;
      var yC = H * 0.075;
      canhCay(ctx, R, -W * 0.03, yC - u * 1.5, W * 1.03, yC + u, u * 1.6, u * 2.6, lt, a0, 61);
      var tam = [0.155, 0.385, 0.615, 0.845];
      var cao = [0.36, 0.3, 0.34, 0.39];
      s.slots.forEach(function (slot, i) {
        var cx = W * tam[i];
        huDen(ctx, R, slot, cx - w / 2, H * cao[i], w, h, yC + u * 1.6, lt, dur, S.hien(lt, dur, i * 0.12), slot.index + 7);
      });
    }
  };

  S.dinh('dom-dom', {
    effect: 'dom-dom',
    mau: [CHANH, LUC, KEM],
    nen: ['#010705', '#02130b', '#082c1c'],
    layouts: LAYOUTS,
    setup: function (R) {
      // vân gỗ: vệt dọc lượn sóng sẫm / sáng xen kẽ, vẽ một lần
      var c = K.makeCanvas(192, 192);
      var g = c.getContext('2d');
      for (var i = 0; i < 70; i++) {
        var h = K.hash(i * 3.1);
        g.strokeStyle = h < 0.6 ? 'rgba(10, 5, 2, ' + (0.12 + h * 0.25).toFixed(2) + ')' : 'rgba(200, 150, 90, ' + (0.05 + h * 0.05).toFixed(2) + ')';
        g.lineWidth = 0.6 + K.hash(i * 5.7) * 1.8;
        g.beginPath();
        var y0 = K.hash(i * 7.3) * 192;
        for (var x = 0; x <= 192; x += 12) {
          var yy = y0 + Math.sin(x / 192 * TAU * 2 + i) * 2.2 + Math.sin(x / 192 * TAU + i * 0.7) * 1.5;
          if (x) g.lineTo(x, yy); else g.moveTo(x, yy);
        }
        g.stroke();
      }
      R.vanGo = c;
      R.vanGoP = null;
      R.domQuang = K.radialSprite(64, [[0, 'rgba(' + KEM + ', .9)'], [0.12, 'rgba(' + CHANH + ', .6)'], [0.4, 'rgba(' + LUC + ', .16)'], [1, 'rgba(' + LUC + ', 0)']]);
      R.namQuang = K.radialSprite(64, [[0, 'rgba(' + NAM + ', .7)'], [0.4, 'rgba(' + NAM + ', .18)'], [1, 'rgba(' + NAM + ', 0)']]);
      // nệm dưới tên đôi: bầu dục tối mềm
      R.nem = K.radialSprite(128, [[0, 'rgba(2, 12, 6, .82)'], [0.55, 'rgba(2, 12, 6, .6)'], [1, 'rgba(2, 12, 6, 0)']]);
    },
    theme: {
      ink: '#f2fbe8',
      inkSoft: '#d2e6c4',
      accent: '#d4ff6a',
      accentDeep: '#e8ffa8',
      line: '210, 250, 120',
      metal: [[0, '#fbffe6'], [0.32, '#e2ff9a'], [0.62, '#a8e05a'], [1, '#f4ffd0']],
      shine: '240, 255, 210',
      textGlow: 'rgba(190, 255, 90, .38)',
      textHalo: 'rgba(2, 12, 6, .92)',
      paper: '#13261a',
      paperStroke: 'rgba(210, 250, 120, .45)',
      printRadius: 0.4,
      blank: '#10261a',
      blankLine: '210, 250, 120',
      blankText: '236, 250, 220',
      blankLabel: '210, 236, 200',
      shadow: 'rgba(1, 6, 3, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '1, 8, 4',
      wash: '4, 20, 10'
    }
  });
})(window);
