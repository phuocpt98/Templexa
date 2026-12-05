/*
 * Mẫu slide ảnh cưới "Gạch Bông Xưa" (gach-bong) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (sàn gạch bông Sài Gòn xưa nhìn thẳng xuống, nắng chiều qua song cửa) + chuyển cảnh (sóng gạch lật ra bộ hoa văn
 * mới) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền khung là nét xanh ngọc đặc + bóng nâu mờ, không phát quang cộng sáng.
 * Bảy bố cục lấy VIÊN GẠCH BÔNG XI MĂNG + ĐỒ SẮT, Ô GIÓ nhà phố xưa làm ý chính; tông kem ngà, xanh ngọc, đỏ gạch, mù tạt:
 *   vien-gach   1 ảnh  ảnh là lòng một viên gạch bông lớn: dải diềm hoa văn quanh, bốn góc là ¼ bông tròn; tên đôi dưới
 *   cua-sat     1 ảnh  ô cửa sổ khung vữa, vòm trên là quạt nan sắt uốn, hai cánh song sắt hoa mở ra hai bên, lan can dưới
 *   khung-gach  2 ảnh  hai khung ảnh viền bằng một vòng gạch bông nhỏ, từng viên lát vào lần lượt
 *   o-gio       3 ảnh  ba viên ô gió xi măng, ảnh nằm trong lỗ gió bốn thuỳ (khổ dọc: một trên hai dưới)
 *   bong-lon    4 ảnh  bốn viên ghép lại: ảnh là mặt viên, góc trong ghép thành một bông tròn lớn ở giữa, diềm ôm ngoài
 *   ban-co      5 ảnh  lưới 3×3 xếp bàn cờ: năm ô ảnh xen bốn viên gạch hoa, viên gạch lật như sóng đổi hoa văn
 *   song-lat    6 ảnh  sáu viên gạch úp trên sàn lần lượt lật theo làn sóng chéo, lộ ảnh bên dưới
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Gạch LẬT chỉ là lớp gạch vẽ ĐÈ lên ảnh, co bề ngang theo |cos| — ảnh bên dưới vẫn drawCover trong ô cố định, không méo.
 * ⚠️ Viên gạch hoa + dải diềm vẽ sẵn một lần thành ảnh (bộ đệm theo cỡ + kiểu), mỗi khung chỉ drawImage.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var NGOC = '38, 104, 100';
  var NAU_BONG = '70, 48, 28';
  var KEM = '252, 246, 232';
  // ba bộ màu gạch (cùng ba bộ của màn thông tin): [màu chính, màu nhấn, màu điểm]
  var BO = [
    ['#2f7d78', '#b4513a', '#cf9e3c'],                                  // xanh ngọc – đỏ gạch
    ['#3e4446', '#cf9e3c', '#b4513a'],                                  // xám than – mù tạt
    ['#5f8f62', '#d58f86', '#2f7d78']                                   // xanh lá – hồng phấn
  ];
  var NEN_GACH = '#f1e8d3';
  var VUA = 'rgba(120, 98, 72, .45)';                                   // mạch vữa

  /* ───────────── viên gạch hoa (vẽ sẵn) ───────────── */

  /** Một cánh hoa thuôn từ tâm (0, 0) ra theo góc `a`, dài `d`, bề ngang `b`. */
  function canh(g, a, d, b) {
    var c = Math.cos(a);
    var s = Math.sin(a);
    g.moveTo(0, 0);
    g.quadraticCurveTo(c * d * 0.5 - s * b, s * d * 0.5 + c * b, c * d, s * d);
    g.quadraticCurveTo(c * d * 0.5 + s * b, s * d * 0.5 - c * b, 0, 0);
  }

  /**
   * Vẽ một viên gạch bông vuông cạnh `s` ở gốc (0, 0) lên `g`: nền kem, bốn góc ¼ bông tròn (bốn viên ghép thành một bông
   * lớn), bông giữa 8 cánh (bộ 1: chong chóng 4 cánh to), hình thoi ở giữa mỗi cạnh, chỉ mảnh, rỗ + phai nhẹ.
   */
  function veGach(g, s, kieu) {
    var M = BO[kieu];
    var o = s / 2;
    var i;
    g.save();
    g.beginPath();
    g.rect(0, 0, s, s);
    g.clip();
    var rg = g.createRadialGradient(o * 0.8, o * 0.7, s * 0.1, o, o, s * 0.75);
    rg.addColorStop(0, '#f6efdd');
    rg.addColorStop(1, '#e9ddc2');
    g.fillStyle = rg;
    g.fillRect(0, 0, s, s);
    // bốn góc: ¼ bông tròn ba vòng
    [[0, 0], [s, 0], [0, s], [s, s]].forEach(function (c) {
      g.fillStyle = M[0];
      g.beginPath(); g.arc(c[0], c[1], s * 0.3, 0, TAU); g.fill();
      g.fillStyle = '#f3ead6';
      g.beginPath(); g.arc(c[0], c[1], s * 0.22, 0, TAU); g.fill();
      g.fillStyle = M[1];
      g.beginPath();
      for (var k = 0; k < 8; k++) canh(g, k / 8 * TAU, s * 0.17, s * 0.045);
      g.save(); g.translate(c[0], c[1]); g.fill(); g.restore();
    });
    // thoi ở giữa mỗi cạnh, chĩa vào trong
    g.fillStyle = M[2];
    [[o, 0, 0], [s, o, 1], [o, s, 2], [0, o, 3]].forEach(function (c) {
      g.save();
      g.translate(c[0], c[1]);
      g.rotate(c[2] * PI / 2);
      g.beginPath();
      g.moveTo(-s * 0.07, 0); g.lineTo(0, s * 0.13); g.lineTo(s * 0.07, 0); g.lineTo(0, -s * 0.13);
      g.closePath();
      g.fill();
      g.restore();
    });
    // bông giữa
    g.save();
    g.translate(o, o);
    g.strokeStyle = M[0];
    g.lineWidth = Math.max(1, s * 0.018);
    g.beginPath(); g.arc(0, 0, s * 0.27, 0, TAU); g.stroke();
    g.fillStyle = M[kieu === 1 ? 1 : 0];
    g.beginPath();
    if (kieu === 1) for (i = 0; i < 4; i++) canh(g, PI / 4 + i * PI / 2, s * 0.25, s * 0.11);
    else for (i = 0; i < 8; i++) canh(g, i * PI / 4, s * 0.22, s * 0.055);
    g.fill();
    if (kieu !== 1) {
      g.fillStyle = M[1];
      g.beginPath();
      for (i = 0; i < 4; i++) canh(g, PI / 4 + i * PI / 2, s * 0.15, s * 0.05);
      g.fill();
    }
    g.fillStyle = M[2];
    g.beginPath(); g.arc(0, 0, s * 0.05, 0, TAU); g.fill();
    g.fillStyle = '#f3ead6';
    g.beginPath(); g.arc(0, 0, s * 0.022, 0, TAU); g.fill();
    g.restore();
    // rỗ + vết phai (hash cố định theo kiểu)
    for (i = 0; i < 46; i++) {
      g.fillStyle = 'rgba(110, 88, 60, ' + (0.05 + 0.1 * K.hash(kieu * 97 + i * 1.3)).toFixed(3) + ')';
      g.beginPath();
      g.arc(K.hash(kieu * 31 + i * 7.1) * s, K.hash(kieu * 53 + i * 3.7) * s, s * (0.004 + 0.007 * K.hash(i * 9.3)), 0, TAU);
      g.fill();
    }
    var phai = g.createRadialGradient(s * 0.75, s * 0.25, 0, s * 0.75, s * 0.25, s * 0.5);
    phai.addColorStop(0, 'rgba(250, 244, 228, .35)');
    phai.addColorStop(1, 'rgba(250, 244, 228, 0)');
    g.fillStyle = phai;
    g.fillRect(0, 0, s, s);
    g.restore();
    // gờ viên: sáng mép trên trái, sẫm mép dưới phải, mạch vữa
    g.lineWidth = Math.max(1, s * 0.012);
    g.strokeStyle = 'rgba(255, 252, 240, .7)';
    g.beginPath(); g.moveTo(1, s - 1); g.lineTo(1, 1); g.lineTo(s - 1, 1); g.stroke();
    g.strokeStyle = 'rgba(90, 70, 46, .35)';
    g.beginPath(); g.moveTo(s - 1, 1); g.lineTo(s - 1, s - 1); g.lineTo(1, s - 1); g.stroke();
  }

  /** Viên gạch hoa cạnh `s` (bộ đệm theo cỡ + kiểu). */
  function gach(R, s, kieu) {
    var khoa = Math.round(s) + '|' + kieu;
    var bo = R.gachCache || (R.gachCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 24) bo = R.gachCache = {};
    var n = Math.max(8, Math.round(s));
    var c = K.makeCanvas(n, n);
    veGach(c.getContext('2d'), n, kieu);
    bo[khoa] = c;
    return c;
  }

  /* ───────────── dải diềm (vẽ sẵn) ───────────── */

  /**
   * Dải diềm gạch rộng `b` ôm NGOÀI hình chữ nhật trong (w × h): nền kem, hai chỉ màu chính, chuỗi thoi màu nhấn xen chấm
   * màu điểm, bốn ô vuông chặn góc màu chính có bông nhỏ. Trả canvas cỡ (w + 2b) × (h + 2b), lòng trong suốt.
   */
  function diem(R, w, h, b, kieu) {
    var khoa = [Math.round(w), Math.round(h), Math.round(b), kieu].join('|');
    var bo = R.diemCache || (R.diemCache = {});
    if (bo[khoa]) return bo[khoa];
    if (Object.keys(bo).length > 16) bo = R.diemCache = {};
    var M = BO[kieu];
    var W = Math.ceil(w + b * 2);
    var H = Math.ceil(h + b * 2);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = NEN_GACH;
    g.beginPath();
    g.rect(0, 0, W, H);
    g.rect(b, b, w, h);
    g.fill('evenodd');
    g.strokeStyle = M[0];
    g.lineWidth = Math.max(1.5, b * 0.07);
    g.strokeRect(b * 0.14, b * 0.14, W - b * 0.28, H - b * 0.28);
    g.lineWidth = Math.max(1, b * 0.035);
    g.strokeRect(b * 0.86, b * 0.86, W - b * 1.72, H - b * 1.72);
    // chuỗi hoạ tiết dọc bốn cạnh (bỏ hai ô góc)
    function canhDiem(x0, y0, x1, y1) {
      var L = Math.hypot(x1 - x0, y1 - y0);
      var n = Math.max(2, Math.round(L / (b * 0.9)));
      var ux = (x1 - x0) / L;
      var uy = (y1 - y0) / L;
      for (var i = 0; i < n; i++) {
        var k = (i + 0.5) / n;
        var x = x0 + (x1 - x0) * k;
        var y = y0 + (y1 - y0) * k;
        if (i % 2 === 0) {
          var d = b * 0.24;
          g.fillStyle = M[1];
          g.beginPath();
          g.moveTo(x + ux * d * 1.3, y + uy * d * 1.3);
          g.lineTo(x - uy * d, y + ux * d);
          g.lineTo(x - ux * d * 1.3, y - uy * d * 1.3);
          g.lineTo(x + uy * d, y - ux * d);
          g.closePath();
          g.fill();
        } else {
          g.fillStyle = M[2];
          g.beginPath(); g.arc(x, y, b * 0.11, 0, TAU); g.fill();
          g.strokeStyle = M[0];
          g.lineWidth = Math.max(1, b * 0.03);
          g.beginPath(); g.arc(x, y, b * 0.19, 0, TAU); g.stroke();
        }
      }
    }
    canhDiem(b, b / 2, W - b, b / 2);
    canhDiem(b, H - b / 2, W - b, H - b / 2);
    canhDiem(b / 2, b, b / 2, H - b);
    canhDiem(W - b / 2, b, W - b / 2, H - b);
    // bốn ô chặn góc
    [[0, 0], [W - b, 0], [0, H - b], [W - b, H - b]].forEach(function (p) {
      g.fillStyle = M[0];
      g.fillRect(p[0] + b * 0.14, p[1] + b * 0.14, b * 0.72, b * 0.72);
      g.save();
      g.translate(p[0] + b / 2, p[1] + b / 2);
      g.fillStyle = '#f3ead6';
      g.beginPath();
      for (var k = 0; k < 4; k++) canh(g, PI / 4 + k * PI / 2, b * 0.32, b * 0.1);
      g.fill();
      g.fillStyle = M[2];
      g.beginPath(); g.arc(0, 0, b * 0.07, 0, TAU); g.fill();
      g.restore();
    });
    // rỗ nhẹ trên diềm
    for (var i = 0; i < 160; i++) {
      var x = K.hash(i * 7.7 + kieu) * W;
      var y = K.hash(i * 3.1 + kieu * 5) * H;
      if (x > b && x < W - b && y > b && y < H - b) continue;
      g.fillStyle = 'rgba(110, 88, 60, .1)';
      g.beginPath(); g.arc(x, y, Math.max(0.6, b * 0.02), 0, TAU); g.fill();
    }
    g.strokeStyle = VUA;
    g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, W - 1, H - 1);
    bo[khoa] = c;
    return c;
  }

  /** ¼ bông tròn đặt ở góc ảnh (cx, cy), quay vào trong theo hướng (sx, sy) — giống góc viên gạch bông. */
  function gocBong(ctx, R, cx, cy, sx, sy, r, kieu, alpha) {
    if (alpha <= 0.01) return;
    var M = BO[kieu];
    var a0 = Math.atan2(sy, sx) - PI / 4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, a0, a0 + PI / 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = M[0];
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f3ead6';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.fill();
    ctx.fillStyle = M[1];
    ctx.beginPath();
    for (var k = 0; k < 8; k++) canh(ctx, k / 8 * TAU, r * 0.6, r * 0.15);
    ctx.fill();
    ctx.fillStyle = M[2];
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(' + NGOC + ', .9)';
    ctx.lineWidth = Math.max(1, R.u * 0.12);
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a0 + PI / 2);
    ctx.stroke();
    ctx.restore();
  }

  /** Vệt nắng xiên lướt qua hình chữ nhật (x, y, w, h) theo chu kỳ — cộng sáng nhẹ, chỉ trong `veHinh`. */
  function nang(ctx, x, y, w, h, lt, chuKy, alpha, veHinh) {
    var k = ((lt + 0.6) % chuKy) / chuKy * 1.6 - 0.3;
    if (k < -0.2 || k > 1.2 || alpha <= 0.01) return;
    var xx = x + (w + h) * k - h;
    ctx.save();
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    var gr = ctx.createLinearGradient(xx, y, xx + h * 0.5, y + h * 0.5);
    gr.addColorStop(0, 'rgba(255, 246, 220, 0)');
    gr.addColorStop(0.5, 'rgba(255, 246, 220, ' + (0.32 * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255, 246, 220, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /** Bóng đổ mềm của một tấm gạch / khung lên sàn (lệch xuống phải như nắng xiên). */
  function bongDo(ctx, R, x, y, w, h, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (var i = 3; i >= 1; i--) {
      ctx.fillStyle = 'rgba(' + NAU_BONG + ', ' + (0.07 + 0.03 * (3 - i)).toFixed(3) + ')';
      K.roundRectPath(ctx, x + u * 0.3 * i, y + u * 0.45 * i, w, h, u * 0.5 * i);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Tên đôi trên một TẤM GẠCH TRƠN kem viền ngọc (nền sàn gạch dày hoạ tiết, chữ không đứng nổi một mình). */
  function tenGach(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 8;
    var h = cap.height + u * 2.4;
    ctx.save();
    bongDo(ctx, R, x - w / 2, y - h / 2, w, h, en * 0.8);
    ctx.globalAlpha = en;
    ctx.fillStyle = 'rgba(246, 240, 226, .97)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = 'rgb(' + NGOC + ')';
    ctx.lineWidth = Math.max(1.5, u * 0.22);
    ctx.strokeRect(x - w / 2 + u * 0.45, y - h / 2 + u * 0.45, w - u * 0.9, h - u * 0.9);
    ctx.strokeStyle = 'rgba(180, 81, 58, .8)';
    ctx.lineWidth = Math.max(1, u * 0.09);
    ctx.strokeRect(x - w / 2 + u * 0.95, y - h / 2 + u * 0.95, w - u * 1.9, h - u * 1.9);
    // hai bông nhỏ hai đầu tấm
    [-1, 1].forEach(function (sx) {
      ctx.save();
      ctx.translate(x + sx * (w / 2 - u * 2.3), y);
      ctx.fillStyle = BO[0][1];
      ctx.beginPath();
      for (var k = 0; k < 4; k++) canh(ctx, PI / 4 + k * PI / 2, u * 0.95, u * 0.32);
      ctx.fill();
      ctx.fillStyle = BO[0][2];
      ctx.beginPath(); ctx.arc(0, 0, u * 0.22, 0, TAU); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /** Vào cảnh: 0 → 1 trong 1,1 giây (sau `tre`) — dùng cho viên gạch "đặt xuống" (co từ 1,05 về 1). */
  function vao(lt, tre) {
    return K.easeOut((lt - 0.2 - (tre || 0)) / 1.1);
  }

  /**
   * Viên gạch đang LẬT phủ lên ô (x, y, w, h): k = 0 nằm phẳng che kín, 1 = đã lật hẳn đi. Bề ngang co theo |cos(k·π/2)|
   * quanh trục đứng giữa ô, mặt sẫm dần khi nghiêng, cạnh dày lộ ra; nhấc lên (phóng nhẹ + bóng) giữa chừng.
   */
  function gachLat(ctx, R, x, y, w, h, k, kieu, alpha) {
    if (k >= 1 || alpha <= 0.01) return;
    var u = R.u;
    var c = Math.cos(k * PI / 2);
    var nhac = Math.sin(k * PI) * 0.06;
    var ww = w * c * (1 + nhac);
    var hh = h * (1 + nhac);
    var cx = x + w / 2;
    var cy = y + h / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (nhac > 0.005) {
      ctx.fillStyle = 'rgba(' + NAU_BONG + ', ' + (0.3 * nhac / 0.06).toFixed(3) + ')';
      ctx.fillRect(cx - ww / 2 + u * 0.6, cy - hh / 2 + u * 0.9, ww, hh);
    }
    latO(ctx, R, cx, cy, w * (1 + nhac), hh, c, kieu);
    ctx.strokeStyle = BO[kieu][0];
    ctx.lineWidth = Math.max(1, u * 0.2);
    ctx.strokeRect(cx - ww / 2, cy - hh / 2, ww, hh);
    ctx.restore();
    // mặt sẫm dần khi nghiêng + cạnh dày
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(60, 44, 28, ' + (0.45 * (1 - c)).toFixed(3) + ')';
    ctx.fillRect(cx - ww / 2, cy - hh / 2, ww, hh);
    ctx.fillStyle = '#c9b48e';
    ctx.fillRect(cx + ww / 2, cy - hh / 2, Math.max(1, u * 0.5 * Math.sin(k * PI / 2)), hh);
    ctx.restore();
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* VIÊN GẠCH: ảnh là lòng một viên gạch bông lớn — dải diềm hoa văn, bốn góc ¼ bông tròn, vệt nắng lướt; tên đôi dưới. */
    'vien-gach': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var slot = s.slots[0];
      var kieu = slot.index % 3;
      var Sx = P ? W * 0.82 : H * 0.92;                                  // bề ngang viên (khổ ngang: chữ nhật nằm)
      var Sy = P ? W * 0.9 : H * 0.68;
      var cx = W / 2;
      var cy = P ? H * 0.39 : H * 0.42;
      var b = Math.min(Sx, Sy) * 0.085;
      var a = S.hien(lt, dur);
      var k = 1.05 - 0.05 * vao(lt, 0);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      var x = -Sx / 2 + b;
      var y = -Sy / 2 + b;
      var w = Sx - b * 2;
      var h = Sy - b * 2;
      bongDo(ctx, R, -Sx / 2, -Sy / 2, Sx, Sy, a);
      S.anh(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a);
      var d = diem(R, w, h, b, kieu);
      ctx.globalAlpha = a;
      ctx.drawImage(d, -Sx / 2, -Sy / 2, Sx, Sy);
      ctx.globalAlpha = 1;
      var r = Math.min(w, h) * 0.16;
      var ga = a * K.smooth((lt - 0.9) / 0.6);
      gocBong(ctx, R, x, y, 1, 1, r, kieu, ga);
      gocBong(ctx, R, x + w, y, -1, 1, r, kieu, ga);
      gocBong(ctx, R, x, y + h, 1, -1, r, kieu, ga);
      gocBong(ctx, R, x + w, y + h, -1, -1, r, kieu, ga);
      S.vien(ctx, R, function (g) { g.rect(x, y, w, h); }, a, 0.5);
      nang(ctx, -Sx / 2, -Sy / 2, Sx, Sy, lt, 6.5, a, function (g) { g.rect(-Sx / 2, -Sy / 2, Sx, Sy); });
      ctx.restore();
      tenGach(ctx, R, W / 2, P ? H * 0.72 : H * 0.905, lt, dur, 1.3);
    },

    /* CỬA SẮT HOA: ô cửa khung vữa kem; vòm trên là quạt nan sắt uốn, hai cánh song sắt hoa mở sang hai bên, lan can dưới. */
    'cua-sat': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var w = P ? W * 0.64 : H * 0.7;
      var h = P ? H * 0.4 : H * 0.56;
      var vom = w * 0.24;                                               // chiều cao vòm quạt trên ảnh
      var lan = P ? H * 0.035 : H * 0.055;                              // lan can dưới
      var tong = vom + h + lan;
      var x = W / 2 - w / 2;
      var y = (P ? H * 0.46 : H * 0.5) - tong / 2 + vom;
      var cx = W / 2;
      var a = S.hien(lt, dur);
      var vien = u * 1.6;                                               // khung vữa
      var SAT = 'rgba(32, 58, 58, ' + a.toFixed(3) + ')';
      // khung vữa: chữ nhật + vòm elip trên
      function khungVua(g, n) {
        g.moveTo(x - n, y + h + lan + n * 0.3);
        g.lineTo(x - n, y);
        g.ellipse(cx, y, w / 2 + n, vom + n, 0, PI, 0);
        g.lineTo(x + w + n, y + h + lan + n * 0.3);
        g.closePath();
      }
      bongDo(ctx, R, x - vien, y - vom - vien, w + vien * 2, tong + vien * 1.3, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      khungVua(ctx, vien);
      var gv = ctx.createLinearGradient(x, 0, x + w, 0);
      gv.addColorStop(0, '#efe4cc');
      gv.addColorStop(0.5, '#f8f1e2');
      gv.addColorStop(1, '#e6d8bc');
      ctx.fillStyle = gv;
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + NAU_BONG + ', .35)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      // lòng vòm: kính màu hổ phách nhạt sau quạt sắt
      ctx.beginPath();
      ctx.ellipse(cx, y, w / 2, vom, 0, PI, 0);
      ctx.closePath();
      var gk = ctx.createRadialGradient(cx, y, 0, cx, y, w / 2);
      gk.addColorStop(0, 'rgba(250, 214, 140, .95)');
      gk.addColorStop(1, 'rgba(214, 150, 80, .9)');
      ctx.fillStyle = gk;
      ctx.fill();
      ctx.restore();
      // quạt nan sắt: nan toả từ tâm đáy vòm, hai vòng cung, móc xoắn
      ctx.save();
      ctx.strokeStyle = SAT;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.5, u * 0.26);
      var n = 9;
      for (var i = 0; i <= n; i++) {
        var g0 = PI + i / n * PI;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(g0) * w * 0.07, y + Math.sin(g0) * vom * 0.28);
        ctx.lineTo(cx + Math.cos(g0) * w / 2, y + Math.sin(g0) * vom);
        ctx.stroke();
      }
      [0.28, 0.62, 1].forEach(function (f) {
        ctx.beginPath();
        ctx.ellipse(cx, y, w / 2 * Math.max(0.14, f), vom * f, 0, PI, 0);
        ctx.stroke();
      });
      ctx.lineWidth = Math.max(1, u * 0.16);
      for (var j = 0; j < n; j++) {
        var gm = PI + (j + 0.5) / n * PI;
        var px = cx + Math.cos(gm) * w / 2 * 0.81;
        var py = y + Math.sin(gm) * vom * 0.81;
        ctx.beginPath();
        ctx.arc(px, py, u * 0.55, gm + PI * 0.5, gm + PI * 2.1);
        ctx.stroke();
      }
      ctx.restore();
      // ảnh trong ô cửa
      S.anh(ctx, R, slot, function (g) { g.rect(x, y, w, h); }, x, y, w, h, lt, dur, a);
      S.vien(ctx, R, function (g) { g.rect(x, y, w, h); }, a, 0.55);
      // song ngang đáy vòm (đố cửa)
      ctx.save();
      ctx.fillStyle = SAT;
      ctx.fillRect(x - u * 0.2, y - u * 0.35, w + u * 0.4, u * 0.7);
      ctx.restore();
      // lan can sắt dưới: hai thanh ngang + chuỗi chữ S uốn
      var ly = y + h;
      ctx.save();
      ctx.strokeStyle = SAT;
      ctx.lineWidth = Math.max(1.5, u * 0.24);
      ctx.strokeRect(x, ly + u * 0.3, w, lan - u * 0.6);
      var m = Math.max(4, Math.round(w / (lan * 1.1)));
      ctx.lineWidth = Math.max(1, u * 0.16);
      for (var q = 0; q < m; q++) {
        var qx = x + (q + 0.5) * w / m;
        var r0 = (lan - u * 0.6) / 4;
        ctx.beginPath();
        ctx.arc(qx, ly + u * 0.3 + r0, r0 * 0.9, PI * 0.5, PI * 2);
        ctx.arc(qx, ly + u * 0.3 + r0 * 3, r0 * 0.9, PI, PI * 2.5, true);
        ctx.stroke();
      }
      ctx.restore();
      // hai cánh song sắt hoa: lúc vào khép kín trước ảnh, quay quanh bản lề ra ngoài (bề ngang = |cos| × nửa ô), dừng
      // ở góc cos = −0,26 → nằm áp tường hai bên khung, không che ảnh
      var cs = Math.cos(K.easeInOut((lt - 0.3) / 1.6) * Math.acos(-0.26));
      var rong = Math.abs(cs) * w / 2;
      canhSat(ctx, R, cs >= 0 ? x : x - rong, y, rong, h, a, cs < 0 ? -cs / 0.26 : 0);
      canhSat(ctx, R, cs >= 0 ? x + w - rong : x + w, y, rong, h, a, cs < 0 ? -cs / 0.26 : 0);
    },

    /* HAI KHUNG LÁT GẠCH: mỗi ảnh viền bằng một vòng gạch bông nhỏ, viên gạch lát vào lần lượt quanh khung. */
    'khung-gach': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.7 : W * 0.34;
      var h = P ? H * 0.3 : H * 0.62;
      var t0 = P ? W * 0.075 : H * 0.075;
      s.slots.forEach(function (slot, i) {
        var cx = P ? W / 2 : W * (i ? 0.73 : 0.27);
        var cy = P ? H * (i ? 0.725 : 0.275) : H * 0.5;
        var OW = w + t0 * 2;
        var OH = h + t0 * 2;
        var nx = Math.max(3, Math.round(OW / t0));
        var ny = Math.max(3, Math.round(OH / t0));
        var tx = OW / nx;
        var ty = OH / ny;
        var X0 = cx - OW / 2;
        var Y0 = cy - OH / 2;
        var x = X0 + tx;
        var y = Y0 + ty;
        var ww = OW - tx * 2;
        var hh = OH - ty * 2;
        var tre = i * 0.25;
        var a = S.hien(lt, dur, tre);
        var kieu = (slot.index + i) % 3;
        bongDo(ctx, R, X0, Y0, OW, OH, a);
        S.anh(ctx, R, slot, function (g) { g.rect(x, y, ww, hh); }, x, y, ww, hh, lt, dur, a);
        // vòng gạch: đi quanh chu vi theo chiều kim đồng hồ, viên thứ k đặt xuống ở 0,25 + k·0,03 giây
        var sp = gach(R, Math.max(tx, ty), kieu);
        var ds = [];
        var c;
        for (c = 0; c < nx; c++) ds.push([c, 0]);
        for (c = 1; c < ny; c++) ds.push([nx - 1, c]);
        for (c = nx - 2; c >= 0; c--) ds.push([c, ny - 1]);
        for (c = ny - 2; c >= 1; c--) ds.push([0, c]);
        var la = K.leave(lt, dur, 0.8);
        ctx.save();
        ds.forEach(function (p, k) {
          var e = K.easeOut((lt - 0.25 - tre - k * 0.025) / 0.45);
          if (e <= 0.01) return;
          var kk = 1.25 - 0.25 * e;
          var gx = X0 + p[0] * tx + tx / 2;
          var gy = Y0 + p[1] * ty + ty / 2;
          ctx.globalAlpha = e * la;
          ctx.drawImage(sp, gx - tx / 2 * kk, gy - ty / 2 * kk, tx * kk, ty * kk);
        });
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = VUA;
        ctx.lineWidth = 1;
        ctx.strokeRect(X0, Y0, OW, OH);
        ctx.restore();
        S.vien(ctx, R, function (g) { g.rect(x, y, ww, hh); }, a, 0.5);
      });
    },

    /* BA Ô GIÓ: ba viên ô gió xi măng (gờ nổi, lỗ bốn thuỳ), ảnh nằm trong lỗ gió. Khổ dọc một trên hai dưới. */
    'o-gio': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.3, 0.6], [0.27, 0.69, 0.44], [0.73, 0.69, 0.44]]     // [cx, cy (phần H), cạnh (phần W)]
        : [[0.5, 0.5, 0.3], [0.18, 0.5, 0.28], [0.82, 0.5, 0.28]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var sz = c[2] * W;
        if (!P) sz = Math.min(sz, H * (i ? 0.5 : 0.56));
        oGio(ctx, R, slot, c[0] * W, c[1] * H, sz, lt, dur, i * 0.15, (slot.index + i) % 3);
      });
    },

    /* BỐN VIÊN GHÉP BÔNG: ảnh là mặt bốn viên, góc trong ghép thành một bông tròn lớn xoay chậm ở giữa, diềm ôm ngoài. */
    'bong-lon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cw = P ? W * 0.41 : W * 0.29;
      var ch = P ? H * 0.235 : H * 0.385;
      var mach = u * 0.5;
      var b = u * 2.6;
      var GW = cw * 2 + mach;
      var GH = ch * 2 + mach;
      var X0 = W / 2 - GW / 2;
      var Y0 = H / 2 - GH / 2;
      var kieu = s.slots[0].index % 3;
      var a = S.hien(lt, dur);
      bongDo(ctx, R, X0 - b, Y0 - b, GW + b * 2, GH + b * 2, a);
      // nền vữa dưới các viên
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfc0a2';
      ctx.fillRect(X0, Y0, GW, GH);
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var cx = i % 2;
        var cy = Math.floor(i / 2);
        var x = X0 + cx * (cw + mach);
        var y = Y0 + cy * (ch + mach);
        var ai = S.hien(lt, dur, i * 0.12);
        var e = vao(lt, i * 0.12);
        // viên đặt xuống từ hướng góc ngoài của nó
        var dx = (cx ? 1 : -1) * (1 - e) * u * 3;
        var dy = (cy ? 1 : -1) * (1 - e) * u * 3;
        S.anh(ctx, R, slot, function (g) { g.rect(x + dx, y + dy, cw, ch); }, x + dx, y + dy, cw, ch, lt, dur, ai);
        S.vien(ctx, R, function (g) { g.rect(x + dx, y + dy, cw, ch); }, ai, 0.4);
        // ¼ bông ở góc ngoài mỗi viên
        var r = Math.min(cw, ch) * 0.14;
        gocBong(ctx, R, cx ? x + cw + dx : x + dx, cy ? y + ch + dy : y + dy, cx ? -1 : 1, cy ? -1 : 1, r, kieu, ai * K.smooth((lt - 1 - i * 0.12) / 0.5));
      });
      var d = diem(R, GW, GH, b, kieu);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(d, X0 - b, Y0 - b);
      ctx.restore();
      // bông lớn giữa: bốn góc trong ghép lại, xoay rất chậm
      var ab = a * K.smooth((lt - 0.9) / 0.6);
      var rb = Math.min(cw, ch) * 0.26;
      bongGiua(ctx, R, W / 2, H / 2, rb, kieu, lt * 0.08, ab);
      nang(ctx, X0 - b, Y0 - b, GW + b * 2, GH + b * 2, lt, 7, a * 0.8, function (g) { g.rect(X0 - b, Y0 - b, GW + b * 2, GH + b * 2); });
    },

    /* BÀN CỜ: lưới 3×3 — năm ô ảnh (bốn góc + giữa) xen bốn viên gạch hoa; gạch lật như sóng đổi hoa văn mỗi ~3 giây. */
    'ban-co': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cw = P ? W * 0.3 : W * 0.205;
      var ch = P ? H * 0.235 : H * 0.285;
      var mach = u * 0.45;
      var b = u * 2.2;
      var GW = cw * 3 + mach * 2;
      var GH = ch * 3 + mach * 2;
      var X0 = W / 2 - GW / 2;
      var Y0 = H / 2 - GH / 2;
      var a = S.hien(lt, dur);
      var kieu = s.slots[0].index % 3;
      bongDo(ctx, R, X0 - b, Y0 - b, GW + b * 2, GH + b * 2, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfc0a2';
      ctx.fillRect(X0, Y0, GW, GH);
      ctx.restore();
      var anhO = [0, 2, 4, 6, 8];                                        // ô ảnh: bốn góc + giữa
      var gachO = [1, 3, 5, 7];
      anhO.forEach(function (o, i) {
        var slot = s.slots[i];
        if (!slot) return;
        var x = X0 + (o % 3) * (cw + mach);
        var y = Y0 + Math.floor(o / 3) * (ch + mach);
        var ai = S.hien(lt, dur, i * 0.1);
        S.anh(ctx, R, slot, function (g) { g.rect(x, y, cw, ch); }, x, y, cw, ch, lt, dur, ai);
        S.vien(ctx, R, function (g) { g.rect(x, y, cw, ch); }, ai, 0.35);
      });
      // viên gạch hoa: mỗi 3,2 giây một làn sóng lật từ góc trên trái → mặt mới là bộ kế tiếp
      var chuKy = 3.2;
      gachO.forEach(function (o, i) {
        var x = X0 + (o % 3) * (cw + mach);
        var y = Y0 + Math.floor(o / 3) * (ch + mach);
        var tre = ((o % 3) + Math.floor(o / 3)) * 0.12;
        var tt = lt - 0.9 - tre;
        var vong = Math.max(0, Math.floor(tt / chuKy));
        var q = tt < 0 ? 0 : Math.min(1, (tt - vong * chuKy) / 0.7);    // 0..1 tiến độ lật trong vòng hiện tại
        var mat = (kieu + vong + (q > 0.5 ? 1 : 0)) % 3;
        var nghieng = Math.abs(Math.cos(q * PI));                      // co bề ngang (1 → 0 → 1)
        var ai = S.hien(lt, dur, 0.2 + i * 0.08);
        var e = vao(lt, 0.2 + i * 0.08);
        ctx.save();
        ctx.globalAlpha = ai;
        // nền viên gạch (lấp phần chữ nhật ngoài viên vuông)
        var nh = Math.sin(q * PI) * 0.06;
        var ww = cw * Math.max(0.02, nghieng) * (1 + nh);
        var hh = ch * (1 + nh) * (0.94 + 0.06 * e);
        var cx = x + cw / 2;
        var cy = y + ch / 2;
        if (nh > 0.004) {
          ctx.fillStyle = 'rgba(' + NAU_BONG + ', ' + (0.35 * nh / 0.06).toFixed(3) + ')';
          ctx.fillRect(cx - ww / 2 + u * 0.5, cy - hh / 2 + u * 0.7, ww, hh);
        }
        latO(ctx, R, cx, cy, cw * (1 + nh), hh, Math.max(0.02, nghieng), mat);
        ctx.fillStyle = 'rgba(60, 44, 28, ' + (0.4 * (1 - nghieng)).toFixed(3) + ')';
        ctx.fillRect(cx - ww / 2, cy - hh / 2, ww, hh);
        ctx.restore();
      });
      var d = diem(R, GW, GH, b, kieu);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(d, X0 - b, Y0 - b);
      ctx.restore();
    },

    /* SÓNG LẬT: sáu viên gạch úp trên sàn lần lượt lật theo làn sóng chéo (từ góc trên trái), lộ ảnh bên dưới. */
    'song-lat': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var cw = P ? W * 0.41 : W * 0.265;
      var ch = P ? H * 0.235 : H * 0.375;
      var mach = u * 0.5;
      var b = u * 2.4;
      var hang = P ? 3 : 2;
      var GW = cw * cot + mach * (cot - 1);
      var GH = ch * hang + mach * (hang - 1);
      var X0 = W / 2 - GW / 2;
      var Y0 = H / 2 - GH / 2;
      var a = S.hien(lt, dur);
      var kieu = s.slots[0].index % 3;
      bongDo(ctx, R, X0 - b, Y0 - b, GW + b * 2, GH + b * 2, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfc0a2';
      ctx.fillRect(X0, Y0, GW, GH);
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var x = X0 + c * (cw + mach);
        var y = Y0 + r * (ch + mach);
        // ảnh hiện cùng lúc gạch bắt đầu lật (không hiện sớm trước khi gạch lật)
        var tre = 0.35 + (c + r) * 0.28;
        var k = K.easeInOut((lt - tre) / 0.75);
        var ai = a * (k > 0 ? 1 : 0);
        S.anh(ctx, R, slot, function (g) { g.rect(x, y, cw, ch); }, x, y, cw, ch, lt, dur, ai);
        S.vien(ctx, R, function (g) { g.rect(x, y, cw, ch); }, ai * K.smooth(k * 2 - 0.6), 0.4);
        gachLat(ctx, R, x, y, cw, ch, k, (kieu + c + r) % 3, a);
      });
      var d = diem(R, GW, GH, b, kieu);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(d, X0 - b, Y0 - b);
      ctx.restore();
      // đầu sóng: dải sáng ấm lướt chéo theo nhịp lật
      var song = (lt - 0.35) / ((cot + hang - 1) * 0.28 + 0.75);
      if (song > 0 && song < 1) {
        nang(ctx, X0 - b, Y0 - b, GW + b * 2, GH + b * 2, song * 3.2 - 0.6 + 0.3, 3.2, a * 1.2 * Math.sin(song * PI), function (g) { g.rect(X0 - b, Y0 - b, GW + b * 2, GH + b * 2); });
      }
    }
  };

  /** Một cánh song sắt hoa ở (x, y), rộng `w` (đã co phối cảnh), cao `h`: khung + song dọc + vòng hoa giữa + móc xoắn. */
  function canhSat(ctx, R, x, y, w, h, alpha, mo) {
    if (alpha <= 0.01 || w < 2) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#203a3a';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.strokeRect(x, y, w, h);
    // khi mở hẳn: lót mảng gỗ sơn ngọc nhạt sau song (cánh nằm trên tường, không che ảnh)
    if (mo > 0.6) {
      ctx.fillStyle = 'rgba(70, 130, 124, ' + (0.85 * (mo - 0.6) / 0.4).toFixed(3) + ')';
      ctx.fillRect(x, y, w, h);
    }
    var n = Math.max(2, Math.round(5 * w / (w + u * 6)) + 1);
    ctx.lineWidth = Math.max(1, u * 0.18);
    for (var i = 1; i < n; i++) {
      var xx = x + w * i / n;
      ctx.beginPath();
      ctx.moveTo(xx, y);
      ctx.lineTo(xx, y + h);
      ctx.stroke();
    }
    // vòng hoa: hai elip (bị ép theo bề ngang cánh) ở 1/4 và 3/4 chiều cao — tránh vùng mặt khi cánh còn khép
    [0.18, 0.82].forEach(function (f) {
      var cy = y + h * f;
      ctx.beginPath();
      ctx.ellipse(x + w / 2, cy, w * 0.36, h * 0.07, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + w / 2, cy, w * 0.16, h * 0.032, 0, 0, TAU);
      ctx.stroke();
    });
    ctx.lineWidth = Math.max(1, u * 0.24);
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.5);
    ctx.lineTo(x + w, y + h * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  /** Bông lớn ở giữa (bốn ¼ góc ghép lại): đĩa ngọc, vòng kem, 8 cánh đỏ gạch + 4 cánh mù tạt, xoay góc `quay`. */
  function bongGiua(ctx, R, cx, cy, r, kieu, quay, alpha) {
    if (alpha <= 0.01) return;
    var M = BO[kieu];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(' + NAU_BONG + ', .2)';
    ctx.beginPath(); ctx.arc(R.u * 0.3, R.u * 0.45, r * 1.04, 0, TAU); ctx.fill();
    ctx.fillStyle = M[0];
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f3ead6';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU); ctx.fill();
    ctx.rotate(quay);
    ctx.fillStyle = M[1];
    ctx.beginPath();
    for (var k = 0; k < 8; k++) canh(ctx, k / 8 * TAU, r * 0.72, r * 0.16);
    ctx.fill();
    ctx.fillStyle = M[2];
    ctx.beginPath();
    for (k = 0; k < 8; k++) canh(ctx, (k + 0.5) / 8 * TAU, r * 0.42, r * 0.1);
    ctx.fill();
    ctx.fillStyle = M[0];
    ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /**
   * Lỗ ô gió bốn thuỳ trong viên cạnh `sz` ở tâm (0, 0): ô vuông giữa cạnh 2d + bốn nửa hình tròn bán kính d đắp lên bốn
   * cạnh (đường bao liền một nét → viền + bóng thành lỗ không bị nét thừa bên trong).
   */
  function loGio(sz) {
    var d = sz * 0.2;
    return function (g) {
      g.moveTo(d, -d);
      g.arc(d, 0, d, -PI / 2, PI / 2);
      g.arc(0, d, d, 0, PI);
      g.arc(-d, 0, d, PI / 2, PI * 1.5);
      g.arc(0, -d, d, PI, PI * 2);
      g.closePath();
    };
  }

  /**
   * Lát ô (cx, cy, w × h) bằng viên gạch hoa cạnh min(w, h): một viên giữa + phần viên kề hai đầu cạnh dài (như sàn lát
   * tiếp ra), cắt gọn trong ô. `c` = hệ số co ngang khi đang lật (1 = phẳng).
   */
  function latO(ctx, R, cx, cy, w, h, c, kieu) {
    var t = Math.min(w, h);
    var sp = gach(R, t, kieu);
    var n = Math.ceil((Math.max(w, h) / t - 1) / 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w * c / 2, cy - h / 2, w * c, h);
    ctx.clip();
    for (var i = -n; i <= n; i++) {
      if (w >= h) ctx.drawImage(sp, cx + (i * t - t / 2) * c, cy - t / 2, t * c, t);
      else ctx.drawImage(sp, cx - t * c / 2, cy + i * t - t / 2, t * c, t);
    }
    ctx.restore();
  }

  /** Một viên ô gió xi măng ở (cx, cy) cạnh `sz`: gờ nổi, lỗ bốn thuỳ là ảnh, bốn góc chạm hình giọt. */
  function oGio(ctx, R, slot, cx, cy, sz, lt, dur, tre, kieu) {
    var a = S.hien(lt, dur, tre);
    if (a <= 0.01) return;
    var u = R.u;
    var e = vao(lt, tre);
    var k = 1.05 - 0.05 * e;
    var M = BO[kieu];
    var vien = sz * 0.07;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    bongDo(ctx, R, -sz / 2, -sz / 2, sz, sz, a);
    // khối xi măng: kem, viền mép, góc vát sáng/tối
    ctx.save();
    ctx.globalAlpha = a;
    var gx = ctx.createLinearGradient(-sz / 2, -sz / 2, sz / 2, sz / 2);
    gx.addColorStop(0, '#f6eedd');
    gx.addColorStop(1, '#dccdb0');
    ctx.fillStyle = gx;
    ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    ctx.strokeStyle = M[0];
    ctx.lineWidth = Math.max(1.5, u * 0.22);
    ctx.strokeRect(-sz / 2 + vien * 0.45, -sz / 2 + vien * 0.45, sz - vien * 0.9, sz - vien * 0.9);
    // bốn góc: giọt nước chĩa vào tâm (màu nhấn)
    ctx.fillStyle = M[1];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) {
      ctx.save();
      ctx.translate(p[0] * sz * 0.37, p[1] * sz * 0.37);
      ctx.rotate(Math.atan2(-p[1], -p[0]));
      ctx.beginPath();
      ctx.moveTo(sz * 0.05, 0);
      ctx.quadraticCurveTo(-sz * 0.02, sz * 0.045, -sz * 0.04, 0);
      ctx.quadraticCurveTo(-sz * 0.02, -sz * 0.045, sz * 0.05, 0);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
    // ảnh trong lỗ gió
    var hop = sz * 0.8;
    S.anh(ctx, R, slot, loGio(sz), -hop / 2, -hop / 2, hop, hop, lt, dur, a);
    // thành lỗ: bóng trong mép trên trái (độ dày khối) + nét viền
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    loGio(sz)(ctx);
    ctx.clip();
    ctx.translate(u * 0.5, u * 0.6);
    ctx.lineWidth = u * 1.1;
    ctx.strokeStyle = 'rgba(60, 44, 28, .28)';
    ctx.beginPath();
    loGio(sz)(ctx);
    ctx.stroke();
    ctx.restore();
    S.vien(ctx, R, loGio(sz), a, 0.5);
    nang(ctx, -sz / 2, -sz / 2, sz, sz, lt + tre * 3, 6, a * 0.8, function (g) { g.rect(-sz / 2, -sz / 2, sz, sz); });
    ctx.restore();
  }

  S.dinh('gach-bong', {
    effect: 'gach-bong',
    sang: true,
    mau: [NGOC, NAU_BONG, KEM],
    nen: ['#f3ead8', '#efe6d4', '#e8dcc4'],
    layouts: LAYOUTS,
    theme: {
      ink: '#1f2a2c',
      inkSoft: '#3d4c4e',
      accent: '#2f7d78',
      accentDeep: '#b4513a',
      line: '47, 125, 120',
      metal: [[0, '#2f7d78'], [0.42, '#1f3f40'], [0.7, '#2f7d78'], [1, '#1f5552']],
      shine: '255, 250, 235',
      textGlow: 'rgba(246, 240, 228, .95)',
      textHalo: 'rgba(246, 240, 228, .92)',
      paper: '#f8f2e4',
      paperStroke: 'rgba(47, 125, 120, .3)',
      printRadius: 0.2,
      blank: '#e8dcc4',
      blankLine: '47, 125, 120',
      blankText: '31, 42, 44',
      blankLabel: '61, 76, 78',
      shadow: 'rgba(70, 48, 28, .4)',
      shadowAlpha: 0.45,
      portraitShadowAlpha: 0.45,
      mark: 'diamond',
      portrait: 'arch',
      vignette: '240, 232, 214',
      wash: '246, 240, 228'
    }
  });
})(window);
