/*
 * Mẫu cưới "Lâu Đài Cổ Tích" (lau-dai) — đợt 4 (2026-10-28).
 *
 * Tông: CHẠNG VẠNG CỔ TÍCH — trời tím xanh trên cao, hồng đào sát chân trời, sao đầu hôm, trăng tròn mờ; bụi tiên
 * vàng kim. Lâu đài trắng ngà ánh tím, mái nhọn xanh lam / tím, cửa sổ vòm đèn vàng ấm. Chữ trắng kem (nệm CSS 12,8,30).
 *
 * NỀN (dựng một lần trong layout):
 *   - 3 tấm trời (tím hồng / xanh đêm sao / cam hoàng hôn): dải màu + quầng chân trời + mây mỏng ánh hồng + sao + trăng.
 *   - 1 tấm cận cảnh: đồi, lâu đài (tháp tròn cao thấp, mái chóp, tường thành có lỗ châu mai, cổng vòm, cầu thang,
 *     sảnh mái dốc, chòi canh treo), rừng thông hai lớp, dải sương tĩnh. Ngang: lâu đài bên PHẢI, tháp xa bên trái dưới
 *     trăng; dọc: lâu đài ở DƯỚI, đỉnh tháp cao nhất ~0.70h.
 *   - Động: sương trôi ngang (tấm tuần hoàn), sao lớn lấp lánh, bụi tiên lơ lửng, cờ đuôi nheo bay, cửa sổ thỉnh
 *     thoảng đổi sáng (chuyển mềm ~2 s).
 *
 * CHUYỂN CẢNH = "BỤI TIÊN NHIỆM MÀU": một ngôi sao chổi nhỏ vàng kim bay XOẮN ỐC lớn quanh khung (tâm xoắn trôi dần từ
 * giữa màn về đỉnh tháp cao nhất, bán kính co dần) — vẽ một đường cong sáng quấn quanh màn rồi quanh lâu đài, đuôi rải
 * hàng trăm hạt kim tuyến rơi như mưa. Bầu trời đổi sắc NỞ THEO đường bay (mặt nạ là chuỗi đốm mềm dọc quỹ đạo).
 * Đầu sao chạm đỉnh tháp (TCHAM) → loé sao trên chóp, cửa sổ bừng đèn lần lượt từ DƯỚI LÊN, ba chùm pháo hoa pastel nhỏ
 * nổ nhẹ trên đỉnh tháp. Viết theo nhịp gốc 1.4 s, define khai cham = 1.5.
 *   Mốc giờ gốc: sao chổi bay 0 → TBAY (0.95); trời đổi xong ở SONG (1.1); đèn + pháo hoa tới TONG (3.4) là lặng hẳn.
 *   Giữa màn: đuôi + hạt kim tuyến trong vùng chữ mờ về 0 trong 0.75 → 1.0.
 * Hai mốc sát nhau: trời vẽ CHỒNG theo thứ tự (nền gốc → sắc mốc 1 → sắc mốc 2); sao chổi, hạt, pháo hoa mỗi mốc tự
 * vẽ phần mình; độ bừng của cửa sổ lấy MAX qua các mốc.
 *
 * ⚠️ Bẫy:
 *   - Mọi chuyển động tính THẲNG từ t; vị trí dọc quỹ đạo của từng hạt kim tuyến tính sẵn trong layout (theo giờ sinh).
 *   - Cửa sổ sáng vẽ ĐÈ lên tấm cận cảnh → chỉ đặt cửa sổ ở chỗ KHÔNG bị sảnh / tường che (hàm `che`).
 *   - Mặt nạ trời: đốm mới hiện dần (smooth theo tuổi) chứ không bật cả đốm to trong 1 khung (đo giật STRICT bắt).
 *   - Lớp CSS .stage::before phủ elip tối giữa màn → chuyển cảnh không phủ mảng SÁNG lớn qua giữa (chỉ đổi sắc trời tối).
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;
  var TBAY = 0.95;     // sao chổi bay hết quỹ đạo xoắn, chạm đỉnh tháp
  var SONG = 1.1;      // trời đổi sắc xong
  var TONG = 3.4;      // mọi thứ của một mốc lặng về 0
  var DUOI = 0.6;      // tuổi tối đa của đường cong sáng sau đầu sao
  var VDT = 0.01;      // bước lấy mẫu quỹ đạo (giây gốc)
  var SO_KT = 380;     // hạt kim tuyến mỗi lần chuyển cảnh (nhân mật độ)

  /* Ba sắc trời: [đỉnh, giữa, thấp, chân trời, quầng 'r, g, b', mây ánh 'r, g, b', hệ số sao] */
  var SAC = [
    ['#150f3c', '#2e1e62', '#6c3c88', '#e8a2aa', '255, 190, 178', '255, 176, 204', 1],
    ['#060a26', '#0e1b4a', '#23366f', '#5a64a8', '164, 178, 255', '178, 168, 238', 1.7],
    ['#1b1036', '#452152', '#9c4568', '#f4a86a', '255, 194, 128', '255, 168, 132', 0.75]
  ];
  var KT_MAU = ['255, 226, 150', '255, 240, 200', '255, 206, 120', '255, 214, 226', '255, 250, 236'];
  var PHAO_MAU = ['255, 196, 222', '214, 196, 255', '190, 240, 222', '255, 224, 184'];

  /* ── nhiễu giá trị (tuần hoàn theo x khi có chu kỳ P) ── */
  function vnoise(x, y, seed, P) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var x0 = P ? ((xi % P) + P) % P : xi;
    var x1 = P ? (((xi + 1) % P) + P) % P : xi + 1;
    var a = E.hash2(x0 + seed * 1013, yi);
    var b = E.hash2(x1 + seed * 1013, yi);
    var c = E.hash2(x0 + seed * 1013, yi + 1);
    var d = E.hash2(x1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed, P) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7, P) * amp;
      tong += amp;
      x *= 2;
      y *= 2.03;
      if (P) P *= 2;
      amp *= 0.5;
    }
    return v / tong;
  }

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function tron(a, b, k) {
    var A = hex(a);
    var B = hex(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ', ' + Math.round(A[1] + (B[1] - A[1]) * k) + ', ' +
      Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }

  /** 1 ở giữa vùng chữ, 0 ngoài — để hạt / đuôi tránh chữ. */
  function vungChu(s, x, y) {
    var ax = s.portrait ? 0.42 : 0.3;
    var ay = s.portrait ? 0.22 : 0.28;
    var d = Math.max(Math.abs(x / s.w - 0.5) / ax, Math.abs(y / s.h - 0.5) / ay);
    return 1 - E.smooth((d - 0.8) / 0.45);
  }

  /** Đốm loé 4 cánh (vẽ sẵn). */
  function buildFlare(R, mau) {
    R = Math.max(3, Math.round(R) || 3);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(' + mau + ', .6)');
    q.addColorStop(0.4, 'rgba(' + mau + ', .14)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 248, 232, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.045, R - d[1] * R - d[0] * R * 0.045,
        d[0] * R * 2 + d[1] * R * 0.09, d[1] * R * 2 + d[0] * R * 0.09);
    });
    return c;
  }

  /** Ô cửa sổ vòm đang sáng (vẽ sẵn ở cỡ lớn, drawImage co theo từng ô). */
  function buildCuaSang() {
    var W = 40;
    var H = 64;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, '#ffe7a8');
    lg.addColorStop(0.55, '#ffc76a');
    lg.addColorStop(1, '#f39a48');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(0, W / 2);
    g.arc(W / 2, W / 2, W / 2, Math.PI, 0);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    // song cửa chữ thập
    g.fillStyle = 'rgba(120, 60, 40, .55)';
    g.fillRect(W / 2 - 2, 4, 4, H - 4);
    g.fillRect(0, H * 0.55, W, 4);
    return c;
  }

  /* ════════════════ TRỜI ════════════════ */
  function buildSky(s, sac, rand) {
    var W = Math.round(s.w);
    var H = Math.round(s.h);
    var HZ = s.HZ;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, HZ);
    troi.addColorStop(0, sac[0]);
    troi.addColorStop(0.42, sac[1]);
    troi.addColorStop(0.78, sac[2]);
    troi.addColorStop(1, sac[3]);
    g.fillStyle = troi;
    g.fillRect(0, 0, W, H);
    // quầng chân trời (elip dẹt)
    g.save();
    g.translate(W * (s.portrait ? 0.5 : 0.62), HZ);
    g.scale(1, 0.36);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.7);
    qu.addColorStop(0, 'rgba(' + sac[4] + ', .7)');
    qu.addColorStop(0.4, 'rgba(' + sac[4] + ', .24)');
    qu.addColorStop(1, 'rgba(' + sac[4] + ', 0)');
    g.fillStyle = qu;
    g.fillRect(-W * 1.2, -W * 1.2, W * 2.4, W * 2.4);
    g.restore();

    // sao nhỏ: dày trên cao, thưa dần xuống chân trời
    var so = Math.round(2200 * sac[6] * (0.55 + s.density * 0.45));
    for (var i = 0; i < so; i++) {
      var y = Math.pow(rand(), 1.6) * HZ * 0.9;
      var cao = 1 - y / HZ;
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.06 + m * 1.1) * (0.2 + 0.8 * cao));
      g.fillStyle = 'rgba(' + (rand() < 0.25 ? '255, 230, 214' : '248, 246, 255') + ', ' + a.toFixed(3) + ')';
      var sz = m > 0.5 ? 2 : 1;
      g.fillRect(Math.floor(rand() * W), Math.floor(y), sz, sz);
    }

    // mây mỏng kéo dài ngang, mép dưới ánh hồng
    var MW = 220;
    var MH = Math.max(24, Math.round(MW * HZ / W));
    var may = E.makeCanvas(MW, MH);
    var gm = may.getContext('2d');
    var img = gm.createImageData(MW, MH);
    var d = img.data;
    var mt = hex(sac[1]);
    var mq = sac[5].split(',').map(Number);
    var hang = s.portrait ? [[0.2, 0.07], [0.82, 0.08]] : [[0.24, 0.07], [0.62, 0.08], [0.86, 0.05]];
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var vung = 0;
      for (var hh = 0; hh < hang.length; hh++) vung += Math.exp(-Math.pow((v - hang[hh][0]) / hang[hh][1], 2));
      if (vung < 0.03) continue;
      for (var k = 0; k < MW; k++) {
        var uu = k / (MW - 1);
        var n = fbm(uu * 3.4, v * 20, 31 + Math.round(sac[6] * 10));
        var dens = Math.max(0, Math.min(1, (n - 0.48) / 0.2)) * Math.min(1, vung);
        if (dens <= 0) continue;
        // giữa màn mỏng bớt
        var giua = 1 - 0.55 * Math.exp(-Math.pow((uu - 0.5) / 0.25, 2) - Math.pow((v - 0.5) / 0.25, 2));
        var p = (j * MW + k) * 4;
        var anh = 0.35 + 0.5 * Math.max(0, Math.min(1, n - 0.45) / 0.3);
        d[p] = mt[0] + (mq[0] - mt[0]) * anh;
        d[p + 1] = mt[1] + (mq[1] - mt[1]) * anh;
        d[p + 2] = mt[2] + (mq[2] - mt[2]) * anh;
        d[p + 3] = Math.min(1, dens * 0.6 * giua) * 255;
      }
    }
    gm.putImageData(img, 0, 0);
    g.drawImage(may, 0, 0, W, HZ);

    // trăng tròn mờ
    var mx = s.trang[0];
    var my = s.trang[1];
    var mr = s.trang[2];
    var ha = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 6);
    ha.addColorStop(0, 'rgba(255, 236, 226, .3)');
    ha.addColorStop(0.3, 'rgba(' + sac[5] + ', .1)');
    ha.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = ha;
    g.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
    var dia = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    dia.addColorStop(0, '#fffaf2');
    dia.addColorStop(0.7, '#f6ead8');
    dia.addColorStop(1, '#e6d2c8');
    g.fillStyle = dia;
    g.beginPath();
    g.arc(mx, my, mr, 0, TAU);
    g.fill();
    // vết loang mờ trên mặt trăng
    g.save();
    g.beginPath();
    g.arc(mx, my, mr, 0, TAU);
    g.clip();
    var vr = [[-0.3, -0.15, 0.32], [0.25, 0.2, 0.26], [0.05, -0.4, 0.18], [-0.1, 0.35, 0.2], [0.42, -0.2, 0.14]];
    for (i = 0; i < vr.length; i++) {
      var cg = g.createRadialGradient(mx + vr[i][0] * mr, my + vr[i][1] * mr, 0, mx + vr[i][0] * mr, my + vr[i][1] * mr, vr[i][2] * mr);
      cg.addColorStop(0, 'rgba(196, 176, 190, .32)');
      cg.addColorStop(1, 'rgba(196, 176, 190, 0)');
      g.fillStyle = cg;
      g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    }
    g.restore();
    // một sợi mây mảnh vắt ngang trăng
    g.save();
    g.translate(mx, my + mr * 0.35);
    g.scale(1, 0.12);
    var sm = g.createRadialGradient(0, 0, 0, 0, 0, mr * 2.6);
    sm.addColorStop(0, 'rgba(' + sac[5] + ', .32)');
    sm.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = sm;
    g.fillRect(-mr * 3, -mr * 3, mr * 6, mr * 6);
    g.restore();
    return c;
  }

  /* ════════════════ LÂU ĐÀI + ĐỒI + RỪNG ════════════════ */
  /* Lâu đài viết theo "đơn vị lâu đài": x quanh 0, mặt đất 0, cao dương. F = hệ số nén thân tháp (khổ dọc thấp hơn). */
  var THAP_SAU = [
    { x: -27, w: 8, h: 40, r: 17, b: 8, sau: 0.4, mai: 1, co: 1 },
    { x: 17, w: 8.5, h: 47, r: 18, b: 8, sau: 0.4, mai: 0, co: 1 }
  ];
  var THAP_CAO = { x: -1, w: 11, h: 62, r: 27, b: 10, sau: 0.22, mai: 0, co: 1 };
  var THAP_TRUOC = [
    { x: -43, w: 9.5, h: 30, r: 15, b: 0, sau: 0, mai: 0, co: 1 },
    { x: 32, w: 10, h: 35, r: 16, b: 0, sau: 0, mai: 1, co: 1 },
    { x: 47.5, w: 7.5, h: 22, r: 11, b: 0, sau: 0.08, mai: 0, co: 0 }
  ];
  var SANH = { x0: -19, x1: 22, b: 6, h: 30, r: 13 };
  var TUONG = { x0: -40, x1: 42, h: 13 };
  var MAI = [
    ['#93a4ff', '#5868cc', '#3a3896', '#211b5a'],
    ['#b892ee', '#7c5ac8', '#53398f', '#2d1e5c']
  ];
  var MU = '#8f80bc'; // màu sương xa để pha cho tháp phía sau

  function buildCanhGan(s, rand) {
    var W = Math.round(s.w);
    var H = Math.round(s.h);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var L = s.ld;
    var S = L.S;
    var F = L.F;
    function X(v) { return L.ox + v * S; }
    function Y(v) { return L.oy - v * S; }
    var cua = s.cuaSo;
    var cot = s.cotCo;
    var i;

    /* chiều cao vật che (tường, sảnh) tại x — cửa sổ phía sau phải nằm cao hơn */
    function che(x) {
      var m = 0;
      if (x > TUONG.x0 - 1 && x < TUONG.x1 + 1) m = TUONG.h * F + 2.5;
      if (x > SANH.x0 - 1.5 && x < SANH.x1 + 1.5) {
        var top = (SANH.b + SANH.h) * F;
        var giua = Math.min(x - SANH.x0, SANH.x1 - x);
        m = Math.max(m, top + Math.min(SANH.r, giua * SANH.r / 6) + 1.5);
      }
      return m;
    }

    function themCua(ux, uy, cw, ch, sau, rieng) {
      cua.push({ x: X(ux), y: Y(uy + ch), w: cw * S, h: ch * S, uy: uy, sau: sau, rieng: rieng || 0 });
      g.fillStyle = '#1d1534';
      g.beginPath();
      var x0 = X(ux - cw / 2);
      var x1 = X(ux + cw / 2);
      var y0 = Y(uy);
      var r = cw * S / 2;
      g.moveTo(x0, y0);
      g.lineTo(x0, Y(uy + ch) + r);
      g.arc(X(ux), Y(uy + ch) + r, r, Math.PI, 0);
      g.lineTo(x1, y0);
      g.closePath();
      g.fill();
      // bậu cửa sáng
      g.fillStyle = 'rgba(236, 224, 246, .5)';
      g.fillRect(x0 - S * 0.3, y0, (x1 - x0) + S * 0.6, Math.max(1, S * 0.45));
    }

    function veMai(cx, top, w, r, kieu, sau) {
      var m = MAI[kieu];
      var xL = X(cx - w * 0.64);
      var xR = X(cx + w * 0.64);
      var yT = Y(top + r);
      var yB = Y(top);
      var lg = g.createLinearGradient(xL, 0, xR, 0);
      lg.addColorStop(0, tron(m[0], MU, sau));
      lg.addColorStop(0.32, tron(m[1], MU, sau));
      lg.addColorStop(0.68, tron(m[2], MU, sau * 0.8));
      lg.addColorStop(1, tron(m[3], MU, sau * 0.6));
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(xL, yB);
      // sườn hơi lõm — dáng chóp cổ tích
      g.quadraticCurveTo(X(cx - w * 0.2), Y(top + r * 0.32), X(cx), yT);
      g.quadraticCurveTo(X(cx + w * 0.2), Y(top + r * 0.32), xR, yB);
      g.quadraticCurveTo(X(cx), Y(top - 1.2), xL, yB);
      g.fill();
      // vệt ngói dọc mảnh
      g.save();
      g.clip();
      g.strokeStyle = 'rgba(20, 14, 50, .22)';
      g.lineWidth = Math.max(1, S * 0.18);
      for (var k = -3; k <= 3; k++) {
        g.beginPath();
        g.moveTo(X(cx), yT);
        g.lineTo(X(cx + k * w * 0.2), yB + S);
        g.stroke();
      }
      g.restore();
      // chỏm + cột cờ
      g.strokeStyle = '#f2d79a';
      g.lineWidth = Math.max(1, S * 0.32);
      g.beginPath();
      g.moveTo(X(cx), yT);
      g.lineTo(X(cx), yT - S * 4.2);
      g.stroke();
      g.fillStyle = '#ffe2a0';
      g.beginPath();
      g.arc(X(cx), yT - S * 0.9, S * 0.7, 0, TAU);
      g.fill();
      return { x: X(cx), y: yT - S * 4.2 };
    }

    function veThan(cx, b, w, h, sau) {
      var x0 = X(cx - w / 2);
      var x1 = X(cx + w / 2);
      var y0 = Y(b);
      var y1 = Y(b + h);
      var lg = g.createLinearGradient(x0, 0, x1, 0);
      lg.addColorStop(0, tron('#eadff2', MU, sau));
      lg.addColorStop(0.3, tron('#c6b5de', MU, sau));
      lg.addColorStop(0.68, tron('#8d7ab6', MU, sau * 0.7));
      lg.addColorStop(1, tron('#4f4079', MU, sau * 0.5));
      g.fillStyle = lg;
      g.fillRect(x0, y1, x1 - x0, y0 - y1);
      // tối dần xuống chân, ửng hồng trên đỉnh
      var vg = g.createLinearGradient(0, y1, 0, y0);
      vg.addColorStop(0, 'rgba(255, 200, 214, .14)');
      vg.addColorStop(0.5, 'rgba(40, 24, 70, 0)');
      vg.addColorStop(1, 'rgba(34, 20, 64, .5)');
      g.fillStyle = vg;
      g.fillRect(x0, y1, x1 - x0, y0 - y1);
      // mạch đá ngang
      g.fillStyle = 'rgba(40, 26, 74, .1)';
      for (var yy = y0 - S * 2.4; yy > y1; yy -= S * 2.4) g.fillRect(x0, yy, x1 - x0, Math.max(1, S * 0.18));
      // vành gờ đỉnh tháp
      g.fillStyle = tron('#b6a4d4', MU, sau);
      g.fillRect(X(cx - w * 0.58), y1 - S * 0.4, w * 1.16 * S, S * 1.8);
      g.fillStyle = 'rgba(40, 26, 74, .35)';
      for (var k = 0; k < 6; k++) {
        g.fillRect(X(cx - w * 0.5 + (k + 0.3) * w / 6), y1 + S * 1.4, w / 6 * S * 0.4, S * 0.8);
      }
    }

    /** Tháp tròn hoàn chỉnh: thân + mái + cửa sổ; trả cột cờ. */
    function veThap(T, laCao) {
      var b = T.b * F;
      var h = T.h * F;
      veThan(T.x, b, T.w, h, T.sau);
      var dinh = veMai(T.x, b + h + 0.6, T.w, T.r, T.mai, T.sau);
      if (laCao) s.dinhCao = { x: dinh.x, y: Y(b + h + 0.6 + T.r) };
      // cửa sổ: hàng cách đều, bỏ hàng bị che
      var cw = Math.max(1.6, T.w * 0.24);
      var ch = cw * 1.75;
      var buoc = Math.max(ch + 3.2, 8.5 * Math.sqrt(F));
      for (var yy = b + h - ch - 3.5; yy > b + 2; yy -= buoc) {
        if (yy < che(T.x) && T.b > 0) break;
        themCua(T.x, yy, cw, ch, T.sau);
      }
      if (T.co) cot.push({ x: dinh.x, y: dinh.y, S: S, mau: cot.length % 2, sau: T.sau });
    }

    /* ── ĐỒI dưới lâu đài ── */
    var doi = s.portrait
      ? [[-120, -60], [-110, -14], [-80, -6], [-55, -1], [-50, 0], [54, 0], [60, -2], [90, -8], [120, -16], [120, -60]]
      : [[-112, -80], [-92, -40], [-74, -22], [-58, -7], [-50, -1], [-46, 0], [55, 0], [64, -4], [90, -16], [130, -30], [130, -80]];
    var dg = g.createLinearGradient(0, Y(0), 0, H);
    dg.addColorStop(0, '#3c2d66');
    dg.addColorStop(0.35, '#22183f');
    dg.addColorStop(1, '#100a22');
    g.fillStyle = dg;
    g.beginPath();
    g.moveTo(X(doi[0][0]), H + 2);
    for (i = 0; i < doi.length; i++) g.lineTo(X(doi[i][0]), Math.min(H + 2, Y(doi[i][1])));
    g.lineTo(X(doi[doi.length - 1][0]), H + 2);
    g.closePath();
    g.fill();
    // viền đồi ánh trăng
    g.strokeStyle = 'rgba(190, 168, 230, .35)';
    g.lineWidth = Math.max(1, S * 0.35);
    g.beginPath();
    for (i = 1; i < doi.length - 1; i++) {
      if (i === 1) g.moveTo(X(doi[i][0]), Y(doi[i][1]));
      else g.lineTo(X(doi[i][0]), Y(doi[i][1]));
    }
    g.stroke();

    /* ── tháp phía sau, tháp cao nhất, chòi treo ── */
    for (i = 0; i < THAP_SAU.length; i++) veThap(THAP_SAU[i], false);
    veThap(THAP_CAO, true);
    // hai chòi canh treo hai bên tháp cao
    [-1, 1].forEach(function (ben) {
      var bx = THAP_CAO.x + ben * (THAP_CAO.w / 2 + 1.2);
      var bb = (THAP_CAO.b + THAP_CAO.h * 0.62) * F;
      var bw = 3.6;
      var bh = 6.5 * Math.max(0.7, F);
      g.fillStyle = '#7d6aa8';
      g.beginPath();
      g.moveTo(X(bx - bw / 2), Y(bb));
      g.lineTo(X(bx), Y(bb - 3));
      g.lineTo(X(bx + bw / 2), Y(bb));
      g.fill();
      veThan(bx, bb, bw, bh, 0.15);
      veMai(bx, bb + bh + 0.4, bw, 7, 1, 0.15);
    });

    /* ── SẢNH: thân + mái dốc + cửa sổ vòm dài + cửa sổ hoa hồng ── */
    var sb = SANH.b * F;
    var sh = SANH.h * F;
    var sx0 = X(SANH.x0);
    var sx1 = X(SANH.x1);
    var sg = g.createLinearGradient(sx0, 0, sx1, 0);
    sg.addColorStop(0, '#e2d6ee');
    sg.addColorStop(0.5, '#bba9d6');
    sg.addColorStop(1, '#7a68a6');
    g.fillStyle = sg;
    g.fillRect(sx0, Y(sb + sh), sx1 - sx0, Y(sb) - Y(sb + sh));
    var sv = g.createLinearGradient(0, Y(sb + sh), 0, Y(sb));
    sv.addColorStop(0, 'rgba(255, 200, 214, .12)');
    sv.addColorStop(1, 'rgba(34, 20, 64, .45)');
    g.fillStyle = sv;
    g.fillRect(sx0, Y(sb + sh), sx1 - sx0, Y(sb) - Y(sb + sh));
    // mái dốc (hình thang) + đầu hồi giữa
    var mg = g.createLinearGradient(0, Y(sb + sh + SANH.r), 0, Y(sb + sh));
    mg.addColorStop(0, '#6a78d8');
    mg.addColorStop(1, '#2c2670');
    g.fillStyle = mg;
    g.beginPath();
    g.moveTo(X(SANH.x0 - 1.5), Y(sb + sh));
    g.lineTo(X(SANH.x0 + 6), Y(sb + sh + SANH.r));
    g.lineTo(X(SANH.x1 - 6), Y(sb + sh + SANH.r));
    g.lineTo(X(SANH.x1 + 1.5), Y(sb + sh));
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255, 226, 170, .55)';
    g.lineWidth = Math.max(1, S * 0.3);
    g.beginPath();
    g.moveTo(X(SANH.x0 + 6), Y(sb + sh + SANH.r));
    g.lineTo(X(SANH.x1 - 6), Y(sb + sh + SANH.r));
    g.stroke();
    // cửa sổ dài của sảnh (trên mặt tường thành)
    var tren = TUONG.h * F + 2.5;
    var chS = Math.min(9, sh + sb - tren - 3);
    if (chS > 3) {
      for (var kx = SANH.x0 + 5; kx < SANH.x1 - 3; kx += 6.5) themCua(kx, tren, 2.6, chS, 0);
    }

    /* ── TƯỜNG THÀNH + lỗ châu mai + cổng vòm ── */
    var th = TUONG.h * F + 1.5;
    var tx0 = X(TUONG.x0);
    var tx1 = X(TUONG.x1);
    var tg = g.createLinearGradient(0, Y(th), 0, Y(0));
    tg.addColorStop(0, '#d4c4e6');
    tg.addColorStop(0.6, '#9e8bc4');
    tg.addColorStop(1, '#55457f');
    g.fillStyle = tg;
    g.fillRect(tx0, Y(th), tx1 - tx0, Y(0) - Y(th));
    for (var mx = TUONG.x0; mx < TUONG.x1 - 1; mx += 3.4) g.fillRect(X(mx), Y(th + 2.1), 2 * S, 2.2 * S);
    g.fillStyle = 'rgba(40, 26, 74, .12)';
    for (var yy2 = Y(0) - S * 2.2; yy2 > Y(th); yy2 -= S * 2.2) g.fillRect(tx0, yy2, tx1 - tx0, Math.max(1, S * 0.16));
    // cổng vòm
    var gx = -3;
    var gw = 6.5;
    var gh = Math.min(th - 1.5, 9 * Math.max(0.8, F));
    s.cong = { x: X(gx), y: Y(gh * 0.45), r: gw * S };
    g.fillStyle = '#2a1a32';
    g.beginPath();
    g.moveTo(X(gx - gw / 2), Y(0));
    g.lineTo(X(gx - gw / 2), Y(gh - gw / 2));
    g.arc(X(gx), Y(gh - gw / 2), gw / 2 * S, Math.PI, 0);
    g.lineTo(X(gx + gw / 2), Y(0));
    g.closePath();
    g.fill();
    var cg = g.createLinearGradient(0, Y(gh), 0, Y(0));
    cg.addColorStop(0, 'rgba(255, 200, 120, .55)');
    cg.addColorStop(1, 'rgba(255, 160, 80, .85)');
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(X(gx - gw / 2 + 0.8), Y(0));
    g.lineTo(X(gx - gw / 2 + 0.8), Y(gh - gw / 2));
    g.arc(X(gx), Y(gh - gw / 2), (gw / 2 - 0.8) * S, Math.PI, 0);
    g.lineTo(X(gx + gw / 2 - 0.8), Y(0));
    g.closePath();
    g.fill();

    /* ── CẦU THANG từ cổng đổ xuống sườn đồi bên trái ── */
    var bac = 11;
    for (var k = 0; k < bac; k++) {
      var ky = -k * 1.5;
      var kx0 = gx - gw / 2 - 0.5 - k * 2.4;
      var kx1 = gx + gw / 2 + 0.5 - k * 2.4;
      if (Y(ky) > H) break;
      g.fillStyle = '#5c4b86';
      g.fillRect(X(kx0), Y(ky), (kx1 - kx0) * S, 1.5 * S);
      g.fillStyle = 'rgba(214, 198, 238, .75)';
      g.fillRect(X(kx0), Y(ky), (kx1 - kx0) * S, Math.max(1, 0.4 * S));
    }
    g.strokeStyle = 'rgba(220, 204, 240, .6)';
    g.lineWidth = Math.max(1, S * 0.35);
    g.beginPath();
    g.moveTo(X(gx + gw / 2 + 0.5), Y(1.4));
    g.lineTo(X(gx + gw / 2 + 0.5 - (bac - 1) * 2.4), Y(1.4 - (bac - 1) * 1.5));
    g.stroke();

    /* ── tháp phía trước ── */
    for (i = 0; i < THAP_TRUOC.length; i++) veThap(THAP_TRUOC[i], false);

    /* ── tháp xa bên trái (chỉ khổ ngang), dưới trăng ── */
    if (!s.portrait) {
      var fx = W * 0.1;
      var fy = H * 0.775;
      var fs = S * 0.55;
      g.fillStyle = '#2b2150';
      g.beginPath();
      g.moveTo(0, H);
      g.lineTo(0, fy + fs * 6);
      g.quadraticCurveTo(fx - fs * 18, fy - fs * 2, fx, fy);
      g.quadraticCurveTo(fx + fs * 30, fy + fs * 1, W * 0.44, H * 0.9);
      g.lineTo(W * 0.44, H);
      g.closePath();
      g.fill();
      [[-6, 5, 20, 9], [3, 6.5, 30, 12], [11, 4.5, 15, 7]].forEach(function (f, n) {
        var x0 = fx + f[0] * fs - f[1] * fs / 2;
        var lgx = g.createLinearGradient(x0, 0, x0 + f[1] * fs, 0);
        lgx.addColorStop(0, '#8a7ab4');
        lgx.addColorStop(1, '#43376e');
        g.fillStyle = lgx;
        g.fillRect(x0, fy - f[2] * fs, f[1] * fs, f[2] * fs + fs * 2);
        g.fillStyle = n === 1 ? '#5a5aa8' : '#6b4f9e';
        g.beginPath();
        g.moveTo(x0 - fs * 0.6, fy - f[2] * fs);
        g.lineTo(fx + f[0] * fs, fy - (f[2] + f[3]) * fs);
        g.lineTo(x0 + f[1] * fs + fs * 0.6, fy - f[2] * fs);
        g.fill();
        cua.push({ x: fx + f[0] * fs, y: fy - f[2] * fs * 0.62, w: fs * 1.6, h: fs * 2.8, uy: 0, sau: 0.6, rieng: 1 });
        g.fillStyle = '#1d1534';
        g.fillRect(fx + f[0] * fs - fs * 0.8, fy - f[2] * fs * 0.62, fs * 1.6, fs * 2.8);
      });
    }

    /* ── RỪNG THÔNG hai lớp + dải sương tĩnh ── */
    function thong(x, day, cao, mau) {
      var r = cao * 0.36;
      g.fillStyle = mau;
      g.beginPath();
      for (var tg2 = 0; tg2 < 4; tg2++) {
        var y0 = day - cao * (0.12 + tg2 * 0.2);
        var rr = r * (1 - tg2 * 0.2);
        g.moveTo(x - rr, y0);
        g.lineTo(x, y0 - cao * 0.42);
        g.lineTo(x + rr, y0);
      }
      g.fill();
      g.fillRect(x - cao * 0.03, day - cao * 0.14, cao * 0.06, cao * 0.14);
    }
    function hangThong(day, cmin, cmax, mau, buoc, giuaThap) {
      var x = -buoc * rand();
      while (x < W + buoc) {
        var gx2 = Math.abs(x / W - (s.portrait ? 0.5 : 0.45));
        var he = giuaThap ? 0.45 + 0.55 * E.smooth((gx2 - 0.12) / 0.25) : 1;
        thong(x, day + rand() * H * 0.01, (cmin + (cmax - cmin) * rand()) * he, mau);
        x += buoc * (0.5 + rand() * 0.7);
      }
    }
    var su = function (y, cao, a) {
      var sg2 = g.createLinearGradient(0, y - cao, 0, y + cao * 0.4);
      sg2.addColorStop(0, 'rgba(206, 166, 222, 0)');
      sg2.addColorStop(0.7, 'rgba(206, 166, 222, ' + a + ')');
      sg2.addColorStop(1, 'rgba(206, 166, 222, 0)');
      g.fillStyle = sg2;
      g.fillRect(0, y - cao, W, cao * 1.4);
    };
    if (s.portrait) {
      hangThong(H * 0.972, H * 0.018, H * 0.036, '#2e2456', W * 0.03, false);
      g.fillStyle = '#251b48';
      g.fillRect(0, H * 0.97, W, H * 0.03);
      su(H * 0.965, H * 0.035, 0.3);
      hangThong(H * 1.012, H * 0.03, H * 0.055, '#140e2a', W * 0.04, false);
    } else {
      hangThong(H * 0.88, H * 0.06, H * 0.12, '#2e2456', W * 0.022, true);
      var nen = g.createLinearGradient(0, H * 0.86, 0, H);
      nen.addColorStop(0, '#3a2c62');
      nen.addColorStop(1, '#1a1232');
      g.fillStyle = nen;
      g.fillRect(0, H * 0.875, W, H * 0.125);
      su(H * 0.87, H * 0.07, 0.3);
      hangThong(H * 1.0, H * 0.08, H * 0.15, '#140e2a', W * 0.03, true);
    }
    return c;
  }

  /** Dải sương tuần hoàn theo chiều ngang (trôi chậm). */
  function buildSuong(W, Hs) {
    var MW = 256;
    var MH = 40;
    var c = E.makeCanvas(MW, MH);
    var g = c.getContext('2d');
    var img = g.createImageData(MW, MH);
    var d = img.data;
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var vung = Math.sin(v * Math.PI);
      vung *= vung;
      for (var i = 0; i < MW; i++) {
        var n = fbm(i / MW * 6, v * 3, 53, 6);
        var a = Math.max(0, Math.min(1, (n - 0.4) / 0.35)) * vung;
        var p = (j * MW + i) * 4;
        d[p] = 214;
        d[p + 1] = 176;
        d[p + 2] = 228;
        d[p + 3] = a * 120;
      }
    }
    g.putImageData(img, 0, 0);
    var out = E.makeCanvas(W, Hs);
    var go = out.getContext('2d');
    go.imageSmoothingEnabled = true;
    go.drawImage(c, 0, 0, W, Hs);
    return out;
  }

  /* ── quỹ đạo xoắn ốc của sao chổi ── */
  function pOf(q) {
    var x = Math.max(0, Math.min(1, q / TBAY));
    return 0.5 * E.smooth(x) + 0.5 * (1 - (1 - x) * (1 - x));
  }

  function diem(s, p) {
    var D = s.duong;
    var e = E.smooth(Math.pow(p, 1.4)); // tâm xoắn ở lại giữa màn lâu hơn rồi mới trôi về đỉnh tháp
    var cx = D.c0x + (D.tx - D.c0x) * e;
    var cy = D.c0y + (D.ty - D.c0y) * e;
    // thêm bán kính lúc đầu để sao chổi bay VÀO từ ngoài khung
    var r = Math.pow(1 - p, 1.15) + 0.4 * Math.pow(1 - p, 6);
    var th = D.th0 + D.vong * TAU * p;
    return [cx + D.rx * r * Math.cos(th), cy + D.ry * r * Math.sin(th)];
  }

  E.define('lau-dai', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      s.HZ = Math.round(h * (s.portrait ? 0.9 : 0.82));
      s.trang = s.portrait ? [w * 0.24, h * 0.105, u * 5.2] : [w * 0.12, h * 0.18, u * 4.4];
      s.ld = s.portrait
        ? { ox: w * 0.52, oy: h * 0.905, S: w * 0.0062, F: 0.5 }
        : { ox: w * 0.865, oy: h * 0.735, S: h * 0.0052, F: 1 };
      s.cuaSo = [];
      s.cotCo = [];

      s.troi = SAC.map(function (sac) { return buildSky(s, sac, rand); });
      s.gan = buildCanhGan(s, rand);
      s.tam = E.makeCanvas(w, h);
      s.suong = buildSuong(Math.round(w), Math.round(h * (s.portrait ? 0.07 : 0.1)));
      s.suongY = s.portrait ? h * 0.93 : h * 0.79;

      // cửa sổ: độ sáng gốc + nhịp đổi
      var ymin = 1e9;
      var ymax = -1e9;
      for (i = 0; i < s.cuaSo.length; i++) {
        var cs = s.cuaSo[i];
        ymin = Math.min(ymin, cs.y);
        ymax = Math.max(ymax, cs.y + cs.h);
      }
      for (i = 0; i < s.cuaSo.length; i++) {
        var c2 = s.cuaSo[i];
        c2.hn = (ymax - (c2.y + c2.h)) / Math.max(1, ymax - ymin); // 0 dưới cùng .. 1 trên cùng
        c2.goc = rand() < 0.22 ? 0.12 + rand() * 0.15 : 0.55 + rand() * 0.4;
        c2.chu = 9 + rand() * 9;
        c2.lech = rand() * 40;
        c2.sp = 0.2 + rand() * 0.4;
        c2.pha = rand() * TAU;
      }
      s.cuaSang = buildCuaSang();
      s.quangCua = E.glow(Math.max(6, u * 2.6), [[0, 'rgba(255, 196, 110, .55)'], [0.4, 'rgba(255, 170, 90, .18)'], [1, 'rgba(255, 150, 80, 0)']]);
      s.quangLon = E.glow(Math.max(20, u * 16), [[0, 'rgba(255, 206, 140, .4)'], [0.5, 'rgba(255, 170, 120, .12)'], [1, 'rgba(255, 160, 120, 0)']]);

      // sao lớn lấp lánh — tránh giữa màn, ở phần trời
      var lon = [];
      var thu = 0;
      while (lon.length < (s.portrait ? 30 : 40) && thu++ < 3000) {
        var x = rand() * w;
        var y = Math.pow(rand(), 1.3) * s.HZ * 0.8;
        if (vungChu(s, x, y) > 0.2) continue;
        if (Math.hypot(x - s.trang[0], y - s.trang[1]) < s.trang[2] * 3) continue;
        if (!s.portrait && x > w * 0.7 && y > h * 0.25) continue;
        lon.push({ x: x, y: y, pha: rand() * TAU, sp: 0.5 + rand() * 1.3, r: 0.35 + rand() * 0.65, mau: rand() < 0.5 ? 0 : 1 });
      }
      s.lon = lon;
      s.flare = [buildFlare(u * 2.2, '255, 220, 200'), buildFlare(u * 2.2, '220, 210, 255')];
      s.lapLanh = buildFlare(u * 1.5, '255, 214, 140');
      s.dauSao = buildFlare(u * 4.2, '255, 224, 150');
      s.quangDau = E.glow(Math.max(16, u * 11), [[0, 'rgba(255, 220, 150, .5)'], [0.3, 'rgba(255, 190, 130, .16)'], [1, 'rgba(255, 170, 140, 0)']]);
      s.mask = E.glow(128, [[0, 'rgba(255, 255, 255, 1)'], [0.55, 'rgba(255, 255, 255, .85)'], [1, 'rgba(255, 255, 255, 0)']]);
      s.phaoSp = PHAO_MAU.map(function (m) {
        return E.glow(Math.max(4, u * 0.9), [[0, 'rgba(255, 255, 255, 1)'], [0.25, 'rgba(' + m + ', .8)'], [1, 'rgba(' + m + ', 0)']]);
      });

      // bụi tiên lơ lửng (lúc yên): quanh lâu đài, rừng, hai bên — tránh chữ
      var bui = [];
      thu = 0;
      while (bui.length < Math.round(46 * day) && thu++ < 4000) {
        var bx = rand() * w;
        var by = h * (s.portrait ? 0.7 + rand() * 0.28 : 0.4 + rand() * 0.56);
        if (vungChu(s, bx, by) > 0.1) continue;
        bui.push({ x: bx, y: by, pha: rand() * TAU, p2: rand() * TAU, sp: 0.6 + rand() * 0.8, nh: 1.5 + rand() * 3, to: rand() });
      }
      s.bui = bui;

      // quỹ đạo: tâm trôi từ giữa màn về đỉnh tháp cao nhất
      var dc = s.dinhCao;
      s.duong = s.portrait
        ? { c0x: w * 0.5, c0y: h * 0.47, tx: dc.x, ty: dc.y, rx: w * 0.5, ry: h * 0.36, th0: Math.PI * 0.86, vong: -1.6 }
        : { c0x: w * 0.5, c0y: h * 0.5, tx: dc.x, ty: dc.y, rx: w * 0.5, ry: h * 0.47, th0: Math.PI * 0.86, vong: -1.55 };
      var vet = [];
      for (i = 0; i * VDT <= TBAY + 1e-6; i++) vet.push(diem(s, pOf(i * VDT)));
      s.vet = vet;

      // hạt kim tuyến: giờ sinh dọc quỹ đạo → vị trí sinh tính sẵn
      var kt = [];
      var so = Math.round(SO_KT * day);
      for (i = 0; i < so; i++) {
        var b = 0.03 + (i + rand()) / so * (TBAY - 0.03);
        var P = diem(s, pOf(b));
        var P2 = diem(s, pOf(b + 0.01));
        var tx = P2[0] - P[0];
        var ty = P2[1] - P[1];
        var tl = Math.hypot(tx, ty) || 1;
        var lui = 0.4 + rand() * 1.4; // văng ngược hướng bay (u/s chia theo tốc độ)
        kt.push({
          b: b,
          x: P[0] + (rand() - 0.5) * u * 2.4,
          y: P[1] + (rand() - 0.5) * u * 2.4,
          vx: -tx / tl * u * lui * 4 + (rand() - 0.5) * u * 5,
          vy: -ty / tl * u * lui * 4 + (rand() - 0.5) * u * 4,
          g: u * (7 + rand() * 9),
          song: 0.7 + rand() * 1.0,
          mau: Math.floor(rand() * KT_MAU.length),
          to: Math.pow(rand(), 2.4),
          pha: rand() * TAU,
          sp: 9 + rand() * 14
        });
      }
      s.kt = kt;

      // pháo hoa pastel: 3 chùm
      var R = u * (s.portrait ? 6 : 8.5);
      var lechP = s.portrait ? [[0, -4.5], [-5, -1.5], [5, -2.5]] : [[0, -6], [-6.5, -2.5], [6, -3.5]];
      s.phao = [0, 1, 2].map(function (n) {
        var tia = [];
        var soTia = 44;
        for (var k = 0; k < soTia; k++) {
          tia.push({ a: (k + rand() * 0.5) / soTia * TAU, v: 0.4 + rand() * 0.6, mau: (n + (k % 2) * 2) % PHAO_MAU.length, pha: rand() * TAU });
        }
        return { x: dc.x + lechP[n][0] * u, y: dc.y + lechP[n][1] * u, t0: 0.08 + n * 0.22, R: R * (n ? 0.8 : 1), tia: tia };
      });
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var manh = Math.min(1, s.burst);

      /* ── TRỜI: sắc trước mốc đang đổi sớm nhất, rồi trời của từng mốc nở theo đường bay ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < SONG) {
          dau = i;
          break;
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(s.troi[(goc + dau) % SAC.length], 0, 0);
      var RM = Math.max(w, h) * 0.46;
      for (i = dau; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        var tg = s.tam.getContext('2d');
        tg.globalCompositeOperation = 'copy';
        tg.globalAlpha = 1;
        tg.fillStyle = 'rgba(0, 0, 0, 0)';
        tg.fillRect(0, 0, w, h);
        tg.globalCompositeOperation = 'source-over';
        var phu = E.smooth((q0 - 0.4) / 0.65);
        if (phu < 1) {
          for (k = 0; k < s.vet.length; k += 3) {
            var tuoi = q0 - k * VDT;
            if (tuoi <= 0) break;
            tg.globalAlpha = E.smooth(tuoi / 0.22);
            tg.drawImage(s.mask, s.vet[k][0] - RM, s.vet[k][1] - RM, RM * 2, RM * 2);
          }
        }
        if (phu > 0) {
          tg.globalAlpha = phu;
          tg.fillStyle = '#fff';
          tg.fillRect(0, 0, w, h);
        }
        tg.globalAlpha = 1;
        tg.globalCompositeOperation = 'source-in';
        tg.drawImage(s.troi[(goc + i + 1) % SAC.length], 0, 0);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);
      }

      /* ── sao lớn lấp lánh ── */
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.lon.length; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.37 + st.pha * 2), 12);
        var sc = st.r * (0.45 + nh * 0.4 + nhon * 0.55);
        var fl = s.flare[st.mau];
        var R = fl.width / 2 * sc;
        ctx.globalAlpha = Math.min(1, 0.22 + nh * 0.5 + nhon * 0.35);
        ctx.drawImage(fl, st.x - R, st.y - R, R * 2, R * 2);
      }

      /* ── độ bừng đèn của các mốc (để cả cảnh ấm lên) ── */
      var bungTong = 0;
      for (i = 0; i < drops.length; i++) {
        var qb = t - drops[i];
        if (qb <= TBAY - 0.1 || qb >= TONG) continue;
        bungTong = Math.max(bungTong, E.smooth((qb - TBAY + 0.05) / 0.4) * E.smooth((TONG - qb) / 1.4));
      }
      bungTong *= manh;
      if (bungTong > 0.01) {
        // quầng ấm sau lâu đài
        var Q = s.quangLon.width / 2 * (s.portrait ? 1.6 : 1.3);
        ctx.globalAlpha = bungTong * 0.7;
        ctx.drawImage(s.quangLon, s.dinhCao.x - Q, s.ld.oy - Q * 0.7, Q * 2, Q * 2);
      }

      /* ── CẬN CẢNH: đồi + lâu đài + rừng ── */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(s.gan, 0, 0);

      // sương trôi ngang
      var sw = s.suong.width;
      var ox = -((t * u * 0.9) % sw);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(s.suong, ox, s.suongY);
      ctx.drawImage(s.suong, ox + sw, s.suongY);

      /* ── cờ đuôi nheo ── */
      ctx.globalAlpha = 1;
      for (i = 0; i < s.cotCo.length; i++) {
        var co = s.cotCo[i];
        var Sx = co.S;
        var dai = Sx * 8;
        var rong = Sx * 1.9;
        var pha = i * 1.7;
        ctx.fillStyle = co.mau ? '#f0c862' : '#e46d94';
        ctx.beginPath();
        var N = 8;
        var y0 = co.y + Sx * 0.2;
        // mép trên lượn sóng, mép dưới thu hẹp dần về đuôi; cuối là khía chữ V (đuôi nheo)
        for (k = 0; k <= N; k++) {
          var xn = k / N;
          var dy = Math.sin(xn * 4.6 - t * 3.6 + pha) * Sx * 0.9 * xn + Math.sin(t * 1.3 + pha) * Sx * 0.3 * xn;
          if (k === 0) ctx.moveTo(co.x, y0 + dy);
          else ctx.lineTo(co.x + dai * xn, y0 + dy);
        }
        var dyE = Math.sin(4.6 - t * 3.6 + pha) * Sx * 0.9 + Math.sin(t * 1.3 + pha) * Sx * 0.3;
        ctx.lineTo(co.x + dai * 0.86, y0 + dyE + rong * 0.18);
        for (k = N; k >= 0; k--) {
          var xm = k / N;
          var dy2 = Math.sin(xm * 4.6 - t * 3.6 + pha) * Sx * 0.9 * xm + Math.sin(t * 1.3 + pha) * Sx * 0.3 * xm;
          ctx.lineTo(co.x + dai * xm, y0 + dy2 + rong * (1 - xm * 0.65));
        }
        ctx.closePath();
        ctx.globalAlpha = 1 - co.sau * 0.5;
        ctx.fill();
      }

      /* ── cửa sổ: lúc yên đổi sáng mềm; chuyển cảnh bừng từ dưới lên ── */
      var bungCua = [];
      for (i = 0; i < drops.length; i++) {
        var qc = t - drops[i];
        if (qc > TBAY - 0.1 && qc < TONG) bungCua.push(qc);
      }
      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < s.cuaSo.length; i++) {
        var cs = s.cuaSo[i];
        var tc = (t + cs.lech) / cs.chu;
        var kc = Math.floor(tc);
        var fr = tc - kc;
        var v0 = E.hash2(i, kc) < 0.18 ? 0.25 : 1;
        var v1 = E.hash2(i, kc + 1) < 0.18 ? 0.25 : 1;
        var doi = v0 + (v1 - v0) * E.smooth((fr - 0.8) / 0.2);
        var sang = cs.goc * doi * (0.85 + 0.15 * Math.sin(t * cs.sp + cs.pha));
        var bung = 0;
        for (k = 0; k < bungCua.length; k++) {
          var qk = bungCua[k] - TBAY - cs.hn * 0.65;
          bung = Math.max(bung, E.smooth(qk / 0.22) * E.smooth((TONG - bungCua[k]) / 1.4));
        }
        bung *= manh;
        var a = Math.min(1, sang + bung * (1 - sang) + bung * 0.2);
        ctx.globalAlpha = a * (1 - cs.sau * 0.35);
        ctx.drawImage(s.cuaSang, cs.x - cs.w / 2, cs.y, cs.w, cs.h);
        cs.a = a;
        cs.b = bung;
      }
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.cuaSo.length; i++) {
        var c3 = s.cuaSo[i];
        var Rq = s.quangCua.width / 2 * (0.7 + c3.b * 0.9) * (c3.rieng ? 0.6 : 1);
        ctx.globalAlpha = Math.min(1, c3.a * 0.7 + c3.b * 0.4);
        ctx.drawImage(s.quangCua, c3.x - Rq, c3.y + c3.h * 0.5 - Rq, Rq * 2, Rq * 2);
      }
      // ánh cổng
      var Rg = s.cong.r * 1.6;
      ctx.globalAlpha = 0.5 + 0.1 * Math.sin(t * 0.8) + bungTong * 0.4;
      ctx.drawImage(s.quangCua, s.cong.x - Rg, s.cong.y - Rg, Rg * 2, Rg * 2);

      /* ── bụi tiên lơ lửng ── */
      var Rl = s.lapLanh.width / 2;
      for (i = 0; i < s.bui.length; i++) {
        var bd = s.bui[i];
        var bx = bd.x + Math.sin(t * 0.31 * bd.sp + bd.pha) * u * bd.nh;
        var by = bd.y + Math.sin(t * 0.23 * bd.sp + bd.p2) * u * bd.nh * 0.7;
        var nhay = Math.pow(0.5 + 0.5 * Math.sin(t * bd.sp * 1.7 + bd.pha * 3), 3);
        ctx.globalAlpha = 0.18 + 0.7 * nhay;
        var rb = Rl * (0.25 + bd.to * 0.35) * (0.7 + nhay * 0.5);
        ctx.drawImage(s.lapLanh, bx - rb, by - rb, rb * 2, rb * 2);
      }

      /* ══ CHUYỂN CẢNH: sao chổi bụi tiên ══ */
      for (var di = 0; di < drops.length; di++) {
        var q = t - drops[di];
        if (q <= 0 || q >= TONG) continue;
        var sach = E.smooth((q - 0.75) / 0.25); // giữa màn sạch dần

        // đường cong sáng sau đầu sao (lấy theo tuổi)
        if (q < TBAY + DUOI) {
          var kDau = Math.min(s.vet.length - 1, Math.floor(q / VDT));
          var kCuoi = Math.max(0, Math.ceil((q - DUOI) / VDT));
          ctx.lineCap = 'round';
          for (var lop = 0; lop < 3; lop++) {
            var be = [u * 2.6, u * 1.0, u * 0.32][lop];
            var mauL = ['255, 190, 120', '255, 220, 150', '255, 250, 230'][lop];
            var aL = [0.22, 0.4, 0.9][lop];
            ctx.lineWidth = Math.max(1, be);
            for (k = kCuoi; k < kDau; k++) {
              var tuoi2 = q - (k + 1) * VDT;
              var aa = Math.exp(-tuoi2 / (lop === 2 ? 0.13 : 0.22)) * aL * manh;
              var P0 = s.vet[k];
              var P1 = s.vet[k + 1];
              aa *= 1 - vungChu(s, P0[0], P0[1]) * sach;
              if (aa < 0.01) continue;
              ctx.globalAlpha = aa;
              ctx.strokeStyle = 'rgba(' + mauL + ', 1)';
              ctx.beginPath();
              ctx.moveTo(P0[0], P0[1]);
              ctx.lineTo(P1[0], P1[1]);
              ctx.stroke();
            }
          }
        }

        // hạt kim tuyến: sinh dọc quỹ đạo, văng ngược rồi rơi như mưa
        for (k = 0; k < s.kt.length; k++) {
          var kt = s.kt[k];
          var tk = q - kt.b;
          if (tk <= 0 || tk >= kt.song) continue;
          var x = kt.x + kt.vx * tk * Math.exp(-tk * 1.5);
          var y = kt.y + kt.vy * tk * Math.exp(-tk * 1.5) + 0.5 * kt.g * tk * tk;
          var lap = 0.5 + 0.5 * Math.sin(tk * kt.sp + kt.pha);
          var al = Math.pow(1 - tk / kt.song, 1.3) * E.smooth(tk / 0.05) * (0.3 + 0.7 * lap * lap) * manh;
          al *= 1 - vungChu(s, x, y) * sach;
          if (al < 0.02) continue;
          ctx.globalAlpha = Math.min(1, al);
          if (kt.to > 0.5) {
            var rr = Rl * (0.35 + kt.to * 0.6) * (0.6 + 0.6 * lap);
            ctx.drawImage(s.lapLanh, x - rr, y - rr, rr * 2, rr * 2);
          } else {
            var r = Math.max(0.7, u * (0.09 + kt.to * 0.18));
            ctx.fillStyle = 'rgba(' + KT_MAU[kt.mau] + ', 1)';
            ctx.fillRect(x - r, y - r, r * 2, r * 2);
          }
        }

        // đầu sao chổi
        var envDau = E.smooth(q / 0.12) * E.smooth((TBAY + 0.3 - q) / 0.3) * manh;
        if (envDau > 0.01) {
          var H0 = diem(s, pOf(Math.min(q, TBAY)));
          var Rq2 = s.quangDau.width / 2;
          ctx.globalAlpha = envDau * 0.9;
          ctx.drawImage(s.quangDau, H0[0] - Rq2, H0[1] - Rq2, Rq2 * 2, Rq2 * 2);
          var Rd = s.dauSao.width / 2 * (0.8 + 0.12 * Math.sin(q * 30));
          ctx.globalAlpha = envDau;
          ctx.save();
          ctx.translate(H0[0], H0[1]);
          ctx.rotate(q * 2.2);
          ctx.drawImage(s.dauSao, -Rd, -Rd, Rd * 2, Rd * 2);
          ctx.restore();
        }

        // chạm đỉnh tháp: loé sao trên chóp (bật ≥ 0.15 s, tắt 0.5 s)
        var loe = E.smooth((q - TBAY + 0.08) / 0.18) * E.smooth((TBAY + 0.75 - q) / 0.5) * manh;
        if (loe > 0.01) {
          var Rl2 = s.dauSao.width / 2 * (1 + loe * 0.9);
          ctx.globalAlpha = loe;
          ctx.drawImage(s.dauSao, s.dinhCao.x - Rl2, s.dinhCao.y - Rl2, Rl2 * 2, Rl2 * 2);
        }

        // pháo hoa pastel trên đỉnh tháp
        for (var pb = 0; pb < s.phao.length; pb++) {
          var PH = s.phao[pb];
          var ta = q - TBAY - PH.t0;
          if (ta <= 0 || ta > 1.5) continue;
          var mo = 1 - Math.exp(-ta * 3.4);
          var tat = Math.pow(1 - ta / 1.5, 1.6) * E.smooth(ta / 0.1) * manh;
          // chớp nở nhẹ ở tâm
          var chop = E.smooth(ta / 0.12) * E.smooth((0.45 - ta) / 0.3) * 0.5 * manh;
          if (chop > 0.01) {
            var Rc = s.quangDau.width / 2 * 0.55;
            ctx.globalAlpha = chop;
            ctx.drawImage(s.quangDau, PH.x - Rc, PH.y - Rc, Rc * 2, Rc * 2);
          }
          for (k = 0; k < PH.tia.length; k++) {
            var tia = PH.tia[k];
            var rr2 = PH.R * tia.v * mo;
            var px = PH.x + Math.cos(tia.a) * rr2;
            var py = PH.y + Math.sin(tia.a) * rr2 * 0.92 + u * 2.2 * ta * ta;
            var lp = 0.55 + 0.45 * Math.sin(ta * 16 + tia.pha);
            var sp = s.phaoSp[tia.mau];
            var Rs = sp.width / 2 * (0.45 + 0.35 * lp) * (1 - ta * 0.3);
            ctx.globalAlpha = Math.min(1, tat * lp);
            ctx.drawImage(sp, px - Rs, py - Rs, Rs * 2, Rs * 2);
            // vệt tia kéo từ phía trong ra (ngắn dần khi tia chậm lại)
            var keo = 0.35 * Math.exp(-ta * 2.2) + 0.08;
            var px2 = PH.x + Math.cos(tia.a) * rr2 * (1 - keo);
            var py2 = PH.y + Math.sin(tia.a) * rr2 * 0.92 * (1 - keo) + u * 2.2 * ta * ta * 0.85;
            ctx.globalAlpha = Math.min(1, tat * 0.55);
            ctx.strokeStyle = 'rgba(' + PHAO_MAU[tia.mau] + ', 1)';
            ctx.lineWidth = Math.max(1, u * 0.22);
            ctx.beginPath();
            ctx.moveTo(px2, py2);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }
      }

      /* ── nệm nhẹ sau chữ + tối bốn góc ── */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      var cx = w / 2;
      var cy = h / 2;
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(12, 8, 30, .26)');
      nem.addColorStop(0.6, 'rgba(12, 8, 30, .1)');
      nem.addColorStop(1, 'rgba(12, 8, 30, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.36, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(8, 4, 20, 0)');
      vig.addColorStop(1, 'rgba(8, 4, 20, .4)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
