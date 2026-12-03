/*
 * Mẫu cưới "Mùa Lúa Chín" (ruong-lua) — đợt 6 (2026-11-11).
 *
 * Tông: đồng lúa chín VÀNG trải tới chân trời lúc CHẠNG VẠNG — trời chàm tím trên cao, hồng mận giữa, cam vàng sát
 * chân trời; mặt trời lặn lệch hẳn sang một bên, khuất sau luỹ tre làng. Chữ kem vàng (template.css), nền TỐI vừa.
 *
 * NỀN LÚC YÊN (nét nhận dạng):
 *   - Lớp tĩnh dựng một lần trong layout cho từng sắc trời: trời + mây dải ánh hoàng hôn + mặt trời + luỹ tre, hàng cau,
 *     mái tranh (bóng đen) + mặt ruộng (hàng vạn nét thân lúa theo phối cảnh, bờ ruộng) đã nhuộm theo sắc trời.
 *   - Gió nhẹ: vài làn "sóng lúa" chéo lướt qua đồng — là chính các ngọn lúa sáng lên (mặt nạ dải × kết cấu ngọn lúa),
 *     không phải vệt màu phẳng. Bông lúa ở tiền cảnh nghiêng theo đúng làn sóng ấy.
 *   - Tiền cảnh: hai hàng thân lúa (hàng sau tối, hàng trước rõ) cao ở hai mép, thấp ở giữa; bông lúa trĩu hạt vẽ sẵn
 *     thành sprite (hạt thóc có bóng + ánh viền), đung đưa quanh đầu thân.
 *   - Vài cánh cò xa lượn chậm trên cao, vài ngôi sao sớm, bụi phấn lúa lơ lửng.
 *
 * CHUYỂN CẢNH = CƠN GIÓ LỚN (khoảnh khắc tráng lệ): một mặt gió quét từ một phía sang phía kia (lần lẻ trái → phải,
 *   lần chẵn ngược lại). Đi cùng mặt gió:
 *   1. Chín DẢI GIÓ VÀNG phủ cả chiều cao (đường sin cố định trong không gian, thân dải trượt dọc theo mặt gió; đầu
 *      dải CUỘN xoáy ốc như hoạ tiết mây gió, đuôi thon mờ) + ~200 vệt trấu bay quanh các dải;
 *   2. Sóng lúa lớn: một đỉnh sáng rực + 4 gợn theo sau, rãnh tối phía trước, cuộn qua hết đồng;
 *   3. Thân lúa tiền cảnh rạp hẳn theo gió khi mặt gió tới rồi bật lại, dao động tắt dần;
 *   4. Một đàn 16 con cò trắng (thân, cổ chữ S, mỏ vàng, chân duỗi sau, cánh vỗ có lông cánh) bay vút ngang trời —
 *      3 con gần to bay qua giữa màn lúc đỉnh, 5 con tầm giữa, 8 con xa trên cao bay chậm nhất;
 *   5. Sau lưng mặt gió, cả trời + đồng đổi sang sắc mới (cam tím → hồng đào lavender → hổ phách đỏ, xoay vòng).
 *   Nhịp gốc 1.4 s (CHAM 1.5): mặt gió qua giữa màn ở q ≈ 0.53, ra khỏi khung ở q ≈ 0.85; dải gió + trấu tắt hết
 *   trước 1.2 (bao từ 0.88); sắc trời mới phủ kín ở q ≈ 1.25 (mép chéo, khổ dọc rộng hơn), CHUYEN = 1.4;
 *   cò gần ra khỏi khung trước ~0.95, cò xa (trên cao, ngoài vùng chữ) ra hết trước LIFE = 2.4.
 *   Mốc sát nhau: sắc trời xâu chuỗi như hoang-hon-sao (nền gốc → sắc mốc 1 → sắc mốc 2); gió, cò, trấu của mỗi mốc
 *   tự vẽ phần của nó; độ rạp thân lúa CỘNG các mốc.
 *
 * ⚠️ Bẫy:
 *   - Mọi chuyển động tính THẲNG từ `t`; không Math.random trong draw (cò/trấu dùng tham số dựng sẵn + E.hash2).
 *   - Chỉ số mảng ép ((i % N) + N) % N vì t khung đầu có thể hơi âm.
 *   - Dải gió đi qua giữa màn là nét 'lighter' mảnh, không phải mảng sáng đục, nên lớp `.stage::before` không làm
 *     nó xám bẩn. Mép chuyển sắc trời phải RỘNG (khổ dọc 0.24 bề ngang) và chéo — hẹp thì thành vạch dọc rõ.
 *   - Kết cấu sóng lúa + mặt nạ vẽ ở NỬA phân giải (tamSong) rồi phóng lên: mềm hơn và nhẹ máy.
 *   - Cò vẽ bằng path mỗi khung (≤ 20 con) — gradient tạo cho từng con là chấp nhận được; hạt nhiều (trấu) thì gom
 *     thành vài path, không tạo gradient cho từng hạt.
 *   - Dùng làm NỀN slide ảnh: giữa màn lúc yên chỉ là chân trời + đồng xa, không vật sáng/rối.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;
  var LIFE = 2.4;       // mọi thứ gắn với một mốc tắt hẳn trước chừng này (nhịp gốc)
  var CHUYEN = 1.4;     // sắc trời mới phủ xong cả khung (kể cả góc xa nhất của mép chéo, khổ dọc)
  var P0 = -0.35;       // vị trí mặt gió lúc q = 0 (theo bề ngang, 0..1 là trong khung)
  var VG = 1.62;        // tốc độ mặt gió (bề ngang / giây nhịp gốc)

  /* Ba sắc trời: đỉnh, trên, giữa, thấp, chân trời, quầng 'r,g,b', mây tối, mây sáng 'r,g,b', bóng cây 'r,g,b',
     nhuộm đồng gần chân trời 'r,g,b', nhuộm đồng phía gần 'r,g,b' */
  var SAC = [
    ['#1c1236', '#3b1e4f', '#7a2f5e', '#c8566a', '#f59a52', '255, 168, 88', '#4a2550', '255, 150, 110', '36, 16, 34', '255, 172, 96', '74, 30, 40'],
    ['#141838', '#33295a', '#6c3f7c', '#c4688e', '#f6b08e', '255, 190, 160', '#3c2c5e', '255, 178, 172', '30, 20, 46', '255, 190, 166', '54, 32, 72'],
    ['#22142a', '#4a1f38', '#8e3644', '#d2603e', '#f8b24a', '255, 196, 100', '#55233a', '255, 168, 90', '42, 16, 20', '255, 194, 96', '84, 32, 20']
  ];

  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function rgb(str) {
    return str.split(',').map(Number);
  }

  function md(i, n) {
    return ((i % n) + n) % n;
  }

  /* ───────────────────────── Lớp tĩnh ───────────────────────── */

  /** Mặt ruộng trung tính (vàng lúa) + kết cấu ngọn lúa sáng (cho sóng lúa). */
  function buildField(W, H, HZ, u, rand, day) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var FH = H - HZ;
    var sang = E.makeCanvas(Math.ceil(W / 2), Math.ceil(FH / 2));
    var gs = sang.getContext('2d');
    var nen = g.createLinearGradient(0, HZ, 0, H);
    nen.addColorStop(0, '#b88a42');
    nen.addColorStop(0.25, '#946628');
    nen.addColorStop(0.7, '#664014');
    nen.addColorStop(1, '#3a200a');
    g.fillStyle = nen;
    g.fillRect(0, HZ, W, FH);
    // vệt mảng lúa (thửa đậm, thửa nhạt) — fbm kéo dãn ngang theo phối cảnh
    var MW = 160;
    var MH = 60;
    var m = E.makeCanvas(MW, MH);
    var gm = m.getContext('2d');
    var img = gm.createImageData(MW, MH);
    for (var j = 0; j < MH; j++) {
      var dv = j / (MH - 1);
      for (var i = 0; i < MW; i++) {
        var n = fbm(i / MW * 5 / (0.3 + dv), dv * 9, 41);
        var p = (j * MW + i) * 4;
        var k = (n - 0.5) * 2;
        if (k > 0) {
          img.data[p] = 255; img.data[p + 1] = 214; img.data[p + 2] = 120; img.data[p + 3] = Math.min(255, k * 120);
        } else {
          img.data[p] = 50; img.data[p + 1] = 26; img.data[p + 2] = 8; img.data[p + 3] = Math.min(255, -k * 150);
        }
      }
    }
    gm.putImageData(img, 0, 0);
    g.drawImage(m, 0, HZ, W, FH);

    // nét lúa theo phối cảnh: xa nhỏ dày, gần to thưa. Thân mảnh mờ + ngọn bông (vạch ngang ngắn, hơi trĩu)
    var so = Math.round(30000 * day * (W * H) / 921600);
    var TOI = ['rgba(70, 40, 14, .55)', 'rgba(86, 52, 18, .5)', 'rgba(60, 32, 10, .6)'];
    var BONG = ['rgba(196, 146, 64, .7)', 'rgba(214, 164, 76, .65)', 'rgba(176, 124, 50, .7)', 'rgba(232, 188, 98, .6)'];
    gs.scale(0.5, 0.5);
    for (i = 0; i < so; i++) {
      var y = HZ + FH * Math.pow(rand(), 0.8);
      var d = (y - HZ) / FH;
      var x = rand() * W;
      var cao = u * (0.1 + 2.2 * Math.pow(d, 1.6));
      var rong = Math.max(0.7, u * (0.03 + 0.09 * d));
      var l = rand();
      if (d > 0.12 && l < 0.5) {
        g.fillStyle = TOI[(rand() * 3) | 0];
        g.fillRect(x, y - cao, rong, cao);
      }
      var hw = u * (0.12 + 0.75 * Math.pow(d, 1.3)) * (0.7 + rand() * 0.8);
      var hh = Math.max(0.8, hw * 0.32);
      var hy = y - cao;
      g.fillStyle = BONG[(rand() * 4) | 0];
      g.fillRect(x - hw * 0.3, hy, hw, hh);
      if (l > 0.6) {
        g.fillStyle = 'rgba(255, 226, 150, ' + (0.25 + 0.35 * rand()).toFixed(2) + ')';
        g.fillRect(x - hw * 0.25, hy, hw * 0.7, Math.max(0.7, hh * 0.5));
        // ngọn lúa sáng — kết cấu cho sóng lúa (nửa phân giải, phóng lên cho mềm)
        gs.fillStyle = l > 0.85 ? 'rgba(255, 236, 176, 1)' : 'rgba(255, 210, 130, .75)';
        gs.fillRect(x - hw * 0.4, hy - HZ - hh * 0.5, hw * 1.1, hh * 2.2);
      }
    }
    // bờ ruộng ngang (xa) — vạch tối mảnh, mép trên sáng cỏ
    [[0.07, 0.0, 0.62], [0.17, 0.3, 1.0], [0.36, 0.0, 0.48]].forEach(function (b) {
      var by = HZ + FH * b[0];
      var bd = u * (0.12 + 0.5 * b[0]);
      g.fillStyle = 'rgba(48, 30, 12, .55)';
      g.fillRect(W * b[1], by, W * (b[2] - b[1]), bd);
      g.fillStyle = 'rgba(214, 180, 90, .35)';
      g.fillRect(W * b[1], by - 1, W * (b[2] - b[1]), Math.max(1, bd * 0.3));
    });
    // bờ ruộng dọc hội tụ về điểm tụ
    var vx = W * 0.47;
    [-0.9, -0.15, 1.35].forEach(function (bx) {
      g.beginPath();
      g.moveTo(vx - 1, HZ + 1);
      g.lineTo(vx + 1, HZ + 1);
      g.lineTo(W * bx + u * 1.2, H);
      g.lineTo(W * bx - u * 1.2, H);
      g.closePath();
      g.fillStyle = 'rgba(52, 32, 12, .35)';
      g.fill();
    });
    // đáy tối dần (đất dưới gốc lúa tiền cảnh)
    var day2 = g.createLinearGradient(0, H - FH * 0.35, 0, H);
    day2.addColorStop(0, 'rgba(30, 14, 6, 0)');
    day2.addColorStop(1, 'rgba(30, 14, 6, .6)');
    g.fillStyle = day2;
    g.fillRect(0, H - FH * 0.35, W, FH * 0.35);
    return { c: c, sang: sang };
  }

  /** Bóng luỹ tre, hàng cau, mái tranh dọc chân trời (mặt nạ đen). Thấp ở giữa khung (chỗ chữ). */
  function buildTrees(W, H, HZ, u, rand, SX) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
    // bờ cây thấp chạy suốt chân trời
    g.beginPath();
    g.moveTo(0, HZ + 2);
    for (var x = 0; x <= W + 4; x += 4) {
      var giua = Math.abs(x / W - 0.5) < 0.25 ? 0.6 : 1;
      g.lineTo(x, HZ - u * (0.25 + 0.6 * fbm(x / W * 18, 2, 7)) * giua);
    }
    g.lineTo(W, HZ + 2);
    g.closePath();
    g.fill();
    // khóm tre: thân cong toả ra, tán lá lấm tấm
    var khom = [0.03, 0.11, 0.2, 0.31, 0.62, 0.7, 0.78, 0.86, 0.95, SX / W + 0.035];
    khom.forEach(function (kx) {
      var bx = kx * W;
      var giua = Math.abs(kx - 0.5) < 0.24;
      var cao = u * (giua ? 2.0 : 4.2 + rand() * 2.8);
      var so = 9 + ((rand() * 5) | 0);
      // gốc khóm đặc
      g.beginPath();
      g.ellipse(bx, HZ, u * 1.4, cao * 0.07, 0, 0, TAU);
      g.fill();
      for (var k = 0; k < so; k++) {
        var lech = (k / (so - 1) - 0.5) * 2 + (rand() - 0.5) * 0.3;
        var x0 = bx + lech * u * 0.5;
        var cc = cao * (0.8 + rand() * 0.3) * (1 - Math.abs(lech) * 0.2);
        // thân tre vươn cao rồi ngọn cong rủ ra ngoài
        var P = [x0, HZ, x0 + lech * u * 0.2, HZ - cc * 0.75, x0 + lech * cc * 0.45, HZ - cc * 1.1,
          x0 + lech * cc * 0.8 + (lech < 0 ? -1 : 1) * u * 0.6, HZ - cc * (0.78 - Math.abs(lech) * 0.25)];
        g.lineWidth = Math.max(1, u * 0.09);
        g.beginPath();
        g.moveTo(P[0], P[1]);
        g.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]);
        g.stroke();
        // lá tre: vạch mảnh rủ xuống dọc nửa trên của thân
        g.lineWidth = Math.max(1, u * 0.1);
        g.beginPath();
        for (var q = 0; q < 18; q++) {
          var tt = 0.42 + q / 18 * 0.58;
          var a1 = 1 - tt;
          var px = a1 * a1 * a1 * P[0] + 3 * a1 * a1 * tt * P[2] + 3 * a1 * tt * tt * P[4] + tt * tt * tt * P[6];
          var py = a1 * a1 * a1 * P[1] + 3 * a1 * a1 * tt * P[3] + 3 * a1 * tt * tt * P[5] + tt * tt * tt * P[7];
          for (var lf = 0; lf < 2; lf++) {
            var ag = Math.PI / 2 + (lf ? 0.9 : -0.9) + (rand() - 0.5) * 0.8;
            var ld = u * (0.45 + rand() * 0.5);
            g.moveTo(px, py);
            g.quadraticCurveTo(px + Math.cos(ag) * ld * 0.6, py + Math.sin(ag) * ld * 0.3, px + Math.cos(ag) * ld, py + Math.sin(ag) * ld);
          }
        }
        g.stroke();
      }
    });
    // hàng cau: thân mảnh, tàu lá rủ
    [0.16, 0.25, 0.73, 0.9].forEach(function (kx) {
      var bx = kx * W;
      var cao = u * (5.5 + rand() * 2.5);
      var cong = (rand() - 0.5) * u * 1.2;
      var tx = bx + cong;
      var ty = HZ - cao;
      g.lineWidth = Math.max(1, u * 0.16);
      g.beginPath();
      g.moveTo(bx, HZ);
      g.quadraticCurveTo(bx + cong * 0.2, HZ - cao * 0.5, tx, ty);
      g.stroke();
      for (var k = 0; k < 9; k++) {
        var a = -Math.PI / 2 + (k / 8 - 0.5) * 3.4;
        var dai = u * (1.6 + rand() * 0.6);
        var ex = tx + Math.cos(a) * dai;
        var ey = ty + Math.sin(a) * dai * 0.6 + u * 0.9;
        g.lineWidth = Math.max(1, u * 0.12);
        g.beginPath();
        g.moveTo(tx, ty);
        g.quadraticCurveTo(tx + Math.cos(a) * dai * 0.6, ty + Math.sin(a) * dai * 0.6 - u * 0.4, ex, ey);
        g.stroke();
        for (var q2 = 1; q2 < 6; q2++) {
          var f = q2 / 6;
          var lx = tx + (ex - tx) * f;
          var ly = ty + (ey - ty) * f - Math.sin(f * Math.PI) * u * 0.35;
          g.lineWidth = Math.max(1, u * 0.06);
          g.beginPath();
          g.moveTo(lx, ly);
          g.lineTo(lx + Math.cos(a + 0.9) * u * 0.5, ly + u * 0.55);
          g.moveTo(lx, ly);
          g.lineTo(lx + Math.cos(a - 0.9) * u * 0.5, ly + u * 0.55);
          g.stroke();
        }
      }
    });
    // mái tranh nhỏ
    var hx = W * 0.085;
    var hw = u * 3.2;
    g.beginPath();
    g.moveTo(hx - hw * 0.62, HZ - u * 0.9);
    g.lineTo(hx - hw * 0.28, HZ - u * 2.1);
    g.lineTo(hx + hw * 0.32, HZ - u * 2.1);
    g.lineTo(hx + hw * 0.66, HZ - u * 0.9);
    g.closePath();
    g.fill();
    g.fillRect(hx - hw * 0.5, HZ - u * 1.0, hw, u * 1.1);
    return c;
  }

  /** Mây dải chạng vạng (ảnh thấp phân giải, phóng lên cho mềm). */
  function buildClouds(W, HZ, sac, sunX) {
    var MW = 240;
    var MH = Math.max(24, Math.round(MW * HZ / W));
    var c = E.makeCanvas(MW, MH);
    var g = c.getContext('2d');
    var img = g.createImageData(MW, MH);
    var d = img.data;
    var toi = hex(sac[6]);
    var sang = rgb(sac[7]);
    var sx = sunX / W;
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var vung = 0.75 * Math.exp(-Math.pow((v - 0.2) / 0.08, 2)) + Math.exp(-Math.pow((v - 0.44) / 0.1, 2)) +
        0.85 * Math.exp(-Math.pow((v - 0.72) / 0.07, 2)) + 0.5 * Math.exp(-Math.pow((v - 0.88) / 0.04, 2));
      if (vung < 0.03) continue;
      for (var i = 0; i < MW; i++) {
        var uu = i / (MW - 1);
        var n = fbm(uu * 3.2, v * 18, 23);
        var dens = Math.max(0, Math.min(1, (n - 0.47) / 0.2)) * vung;
        if (dens <= 0.01) continue;
        var n2 = fbm(uu * 3.2, (v - 0.025) * 18, 23);
        var day = Math.max(0, Math.min(1, (n2 - n) * 7 + 0.45));        // mép dưới được trời rọi
        var gan = Math.exp(-Math.pow((uu - sx) / 0.28, 2));
        var lit = Math.min(1, day * (0.35 + 0.65 * gan) + v * 0.35);
        var p = (j * MW + i) * 4;
        d[p] = toi[0] + (sang[0] - toi[0]) * lit;
        d[p + 1] = toi[1] + (sang[1] - toi[1]) * lit;
        d[p + 2] = toi[2] + (sang[2] - toi[2]) * lit;
        d[p + 3] = Math.min(1, dens * 0.82) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Nền hoàn chỉnh một sắc trời. */
  function buildSky(s, sac, field, trees) {
    var W = Math.round(s.w);
    var H = Math.round(s.h);
    var HZ = s.HZ;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, HZ);
    troi.addColorStop(0, sac[0]);
    troi.addColorStop(0.35, sac[1]);
    troi.addColorStop(0.66, sac[2]);
    troi.addColorStop(0.88, sac[3]);
    troi.addColorStop(1, sac[4]);
    g.fillStyle = troi;
    g.fillRect(0, 0, W, HZ + 2);
    // quầng chân trời rộng + quầng quanh mặt trời
    g.save();
    g.translate(s.SX, HZ);
    g.scale(1, 0.4);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.75);
    qu.addColorStop(0, 'rgba(' + sac[5] + ', .8)');
    qu.addColorStop(0.3, 'rgba(' + sac[5] + ', .32)');
    qu.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = qu;
    g.fillRect(-W * 2, -W * 2, W * 4, W * 2.01);
    g.restore();
    g.drawImage(buildClouds(W, HZ, sac, s.SX), 0, 0, W, HZ);
    // mặt trời: đĩa vàng nhạt, khuất một phần sau luỹ tre
    var R = s.sunR;
    var dg = g.createRadialGradient(s.SX, s.SY, 0, s.SX, s.SY, R * 6);
    dg.addColorStop(0, 'rgba(255, 240, 200, .9)');
    dg.addColorStop(0.18, 'rgba(' + sac[5] + ', .5)');
    dg.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = dg;
    g.fillRect(s.SX - R * 6, s.SY - R * 6, R * 12, R * 12);
    var dia = g.createRadialGradient(s.SX, s.SY - R * 0.2, 0, s.SX, s.SY, R);
    dia.addColorStop(0, '#fff7dc');
    dia.addColorStop(0.7, '#ffe0a0');
    dia.addColorStop(1, '#ffc274');
    g.fillStyle = dia;
    g.beginPath();
    g.arc(s.SX, s.SY, R, 0, TAU);
    g.fill();
    // luỹ tre (nhuộm theo sắc, viền sáng hơi ấm do ngược sáng)
    var tc = E.makeCanvas(W, H);
    var gt = tc.getContext('2d');
    gt.drawImage(trees, 0, 0);
    gt.globalCompositeOperation = 'source-in';
    var tg = gt.createLinearGradient(0, HZ - s.u * 9, 0, HZ);
    tg.addColorStop(0, 'rgba(' + sac[8] + ', 1)');
    tg.addColorStop(1, 'rgba(' + sac[8] + ', .9)');
    gt.fillStyle = tg;
    gt.fillRect(0, 0, W, H);
    g.drawImage(tc, 0, 0);
    // đồng lúa nhuộm sắc trời
    var fc = E.makeCanvas(W, H);
    var gf = fc.getContext('2d');
    gf.drawImage(field, 0, 0);
    gf.globalCompositeOperation = 'source-atop';
    var nh = gf.createLinearGradient(0, HZ, 0, H);
    nh.addColorStop(0, 'rgba(' + sac[9] + ', .62)');
    nh.addColorStop(0.18, 'rgba(' + sac[9] + ', .2)');
    nh.addColorStop(0.5, 'rgba(' + sac[10] + ', .12)');
    nh.addColorStop(1, 'rgba(' + sac[10] + ', .45)');
    gf.fillStyle = nh;
    gf.fillRect(0, HZ, W, H - HZ);
    // ánh mặt trời rọi lên mặt lúa phía dưới mặt trời
    gf.globalCompositeOperation = 'lighter';
    gf.save();
    gf.translate(s.SX, HZ);
    gf.scale(1, 0.35);
    var ph = gf.createRadialGradient(0, 0, 0, 0, 0, W * 0.4);
    ph.addColorStop(0, 'rgba(' + sac[5] + ', .38)');
    ph.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    gf.fillStyle = ph;
    gf.fillRect(-W, 0, W * 2, W * 0.4);
    gf.restore();
    g.drawImage(fc, 0, 0);
    // chân trời hơi mù (đường nối trời — đồng mềm đi)
    var mu = g.createLinearGradient(0, HZ - s.u * 0.8, 0, HZ + s.u * 1.6);
    mu.addColorStop(0, 'rgba(' + sac[5] + ', 0)');
    mu.addColorStop(0.5, 'rgba(' + sac[5] + ', .28)');
    mu.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = mu;
    g.fillRect(0, HZ - s.u * 0.8, W, s.u * 2.4);
    return c;
  }

  /** Sprite bông lúa trĩu hạt: gốc bông ở (ax, ay), cong sang phải rồi rủ xuống. toi = bản ở hàng sau (tối hơn). */
  function buildPanicle(u, rand, toi) {
    var SH = Math.max(24, Math.ceil(u * 13));
    var SW = Math.ceil(SH * 0.7);
    var c = E.makeCanvas(SW, SH);
    var g = c.getContext('2d');
    var ax = SW * 0.16;
    var ay = SH * 0.06;
    var cx = SW * (0.62 + rand() * 0.15);
    var cy = SH * (-0.04 + rand() * 0.05);
    var ex = SW * (0.7 + rand() * 0.14);
    var ey = SH * (0.86 + rand() * 0.08);
    function diem(t) {
      var a = 1 - t;
      return [a * a * ax + 2 * a * t * cx + t * t * ex, a * a * ay + 2 * a * t * cy + t * t * ey];
    }
    function tiep(t) {
      return [2 * (1 - t) * (cx - ax) + 2 * t * (ex - cx), 2 * (1 - t) * (cy - ay) + 2 * t * (ey - cy)];
    }
    var GL = SH * 0.052;
    function hat(x, y, ang) {
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      g.fillStyle = '#9a6a1e';
      g.beginPath();
      g.ellipse(GL * 0.04, GL * 0.06, GL * 0.52, GL * 0.24, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#dca84a';
      g.beginPath();
      g.ellipse(0, 0, GL * 0.5, GL * 0.21, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255, 238, 180, .85)';
      g.beginPath();
      g.ellipse(GL * 0.05, -GL * 0.07, GL * 0.3, GL * 0.07, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    // cành nhánh
    g.lineCap = 'round';
    var nhanh = [];
    for (var k = 0; k < 7; k++) {
      var t = 0.14 + k / 7 * 0.82;
      var P = diem(t);
      var T = tiep(t);
      var a0 = Math.atan2(T[1], T[0]);
      var ben = k % 2 ? 1 : -1;
      var a = a0 + ben * (0.45 + rand() * 0.25);
      var dai = SH * (0.2 - k * 0.018) * (0.8 + rand() * 0.4);
      nhanh.push([P[0], P[1], a, dai]);
      g.strokeStyle = '#7e5a22';
      g.lineWidth = Math.max(1, SH * 0.008);
      g.beginPath();
      g.moveTo(P[0], P[1]);
      g.quadraticCurveTo(P[0] + Math.cos(a) * dai * 0.5, P[1] + Math.sin(a) * dai * 0.5, P[0] + Math.cos(a + ben * 0.3) * dai + 0, P[1] + Math.sin(a) * dai + dai * 0.25);
      g.stroke();
    }
    // cuống chính
    g.strokeStyle = '#86602a';
    g.lineWidth = Math.max(1, SH * 0.014);
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(cx, cy, ex, ey);
    g.stroke();
    // hạt dọc các nhánh
    nhanh.forEach(function (n) {
      var so = 4 + ((rand() * 2) | 0);
      for (var q = 1; q <= so; q++) {
        var f = q / so;
        var x = n[0] + Math.cos(n[2]) * n[3] * f;
        var y = n[1] + Math.sin(n[2]) * n[3] * f + n[3] * 0.25 * f * f;
        hat(x + (q % 2 ? 1 : -1) * GL * 0.18, y, n[2] + Math.PI * 0.42 + (rand() - 0.5) * 0.5);
      }
    });
    // hạt dọc cuống chính, dày ở phần rủ
    for (var q3 = 0; q3 < 12; q3++) {
      var t3 = 0.3 + q3 / 12 * 0.72;
      var P3 = diem(Math.min(1, t3));
      var T3 = tiep(Math.min(1, t3));
      var a3 = Math.atan2(T3[1], T3[0]);
      hat(P3[0] + (q3 % 2 ? 1 : -1) * GL * 0.3, P3[1], a3 + (q3 % 2 ? 0.35 : -0.35));
    }
    if (toi) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(58, 28, 16, .55)';
      g.fillRect(0, 0, SW, SH);
    }
    return { c: c, ax: ax, ay: ay };
  }

  /* ───────────────────────── Cò trắng ─────────────────────────
     Vẽ trong toạ độ thân: đầu hướng +x, 1 đơn vị = dài thân. ph = pha vỗ cánh. mau = { tren, duoi, vien, chan, alpha } */
  function canh(ctx, sn, cs, mo, fill) {
    // gốc cánh trước / sau, khuỷu, mút cánh; mép sau lệch xuống một chút (nhìn chếch 3/4) để cánh không thành sợi chỉ
    var rx1 = 0.16, ry1 = -0.06;
    var rx2 = -0.2, ry2 = -0.03;
    var wx = 0.06 - 0.04 * Math.abs(sn), wy = -0.07 - 0.5 * sn;
    var tx = -0.44 + 0.08 * cs, ty = -0.07 - 1.02 * sn + 0.06 * cs;
    var dx = 0.05, dy = 0.15 * (1 - Math.abs(sn) * 0.45);
    ctx.beginPath();
    ctx.moveTo(rx1, ry1);
    ctx.quadraticCurveTo(rx1 + 0.02, (ry1 + wy) * 0.5 - 0.05 * sn, wx, wy);
    ctx.quadraticCurveTo(wx - 0.18, wy + (ty - wy) * 0.35 - 0.04, tx, ty);
    // mép sau: 5 lông cánh vát
    for (var k = 1; k <= 5; k++) {
      var f = k / 5;
      var bx = tx + (rx2 - tx) * f;
      var by = ty + (ry2 - ty) * f;
      var bulge = 1 - f * 0.6;
      ctx.quadraticCurveTo(bx - 0.04 * f + dx * bulge * 1.3, by + dy * bulge * 1.2 - (ty - ry2) * 0.07, bx + dx * 0.3 * bulge, by + dy * 0.75 * bulge);
    }
    ctx.lineTo(rx2, ry2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (mo) {
      ctx.lineWidth = 0.012;
      ctx.strokeStyle = mo;
      ctx.stroke();
    }
  }

  function drawCo(ctx, x, y, L, dir, ph, tilt, mau) {
    var sn = Math.sin(ph);
    var cs = Math.cos(ph);
    ctx.save();
    ctx.globalAlpha = mau.alpha;
    ctx.translate(x, y + sn * L * 0.04);
    ctx.scale(dir * L, L);
    ctx.rotate(tilt - sn * 0.03);
    var gt = ctx.createLinearGradient(0, -0.12, 0, 0.12);
    gt.addColorStop(0, mau.tren);
    gt.addColorStop(1, mau.duoi);
    // cánh xa (sau thân): tối hơn
    ctx.save();
    ctx.translate(-0.05, -0.035);
    ctx.scale(0.9, 0.88);
    canh(ctx, sn, cs, null, mau.xa);
    ctx.restore();
    // chân duỗi về sau
    ctx.strokeStyle = mau.chan;
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    ctx.moveTo(-0.36, 0.04);
    ctx.lineTo(-1.0, 0.085);
    ctx.moveTo(-0.34, 0.06);
    ctx.lineTo(-0.97, 0.12);
    ctx.stroke();
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.moveTo(-1.0, 0.085);
    ctx.lineTo(-1.07, 0.07);
    ctx.moveTo(-0.97, 0.12);
    ctx.lineTo(-1.05, 0.125);
    ctx.stroke();
    // thân thon
    ctx.fillStyle = gt;
    ctx.beginPath();
    ctx.moveTo(0.34, -0.05);
    ctx.bezierCurveTo(0.2, -0.13, -0.25, -0.11, -0.5, -0.03);
    ctx.lineTo(-0.6, -0.005);
    ctx.lineTo(-0.5, 0.02);
    ctx.bezierCurveTo(-0.25, 0.1, 0.15, 0.12, 0.34, 0.0);
    ctx.closePath();
    ctx.fill();
    // cổ co chữ S (túi cổ dưới ngực) + đầu
    ctx.beginPath();
    ctx.moveTo(0.28, -0.07);
    ctx.bezierCurveTo(0.36, -0.1, 0.46, -0.1, 0.5, -0.09);
    ctx.bezierCurveTo(0.6, -0.11, 0.65, -0.05, 0.6, -0.01);
    ctx.bezierCurveTo(0.56, 0.03, 0.5, 0.03, 0.47, 0.07);
    ctx.bezierCurveTo(0.44, 0.15, 0.34, 0.14, 0.27, 0.05);
    ctx.closePath();
    ctx.fill();
    // mỏ vàng dài
    ctx.fillStyle = mau.mo;
    ctx.beginPath();
    ctx.moveTo(0.6, -0.075);
    ctx.lineTo(0.88, -0.035);
    ctx.lineTo(0.6, -0.035);
    ctx.closePath();
    ctx.fill();
    if (L > 30) {
      ctx.fillStyle = 'rgba(30, 20, 20, .8)';
      ctx.beginPath();
      ctx.arc(0.565, -0.065, 0.012, 0, TAU);
      ctx.fill();
    }
    // cánh gần
    var gw = ctx.createLinearGradient(0, -0.07 - 0.8 * sn, 0.05, 0.1);
    gw.addColorStop(0, mau.tren);
    gw.addColorStop(1, mau.duoi);
    canh(ctx, sn, cs, mau.vien, gw);
    ctx.restore();
  }

  /* ───────────────────────── define ───────────────────────── */

  E.define('ruong-lua', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      var P = s.portrait;
      s.HZ = Math.round(h * (P ? 0.715 : 0.6));
      s.SX = w * (P ? 0.74 : 0.835);
      s.sunR = u * (P ? 3.0 : 3.2);
      s.SY = s.HZ - s.sunR * 0.35;

      var fld = buildField(W, H, s.HZ, u, rand, day);
      var trees = buildTrees(W, H, s.HZ, u, rand, s.SX);
      s.sang = fld.sang;
      s.troi = SAC.map(function (sac) { return buildSky(s, sac, fld.c, trees); });
      s.tam = E.makeCanvas(W, H);
      s.tamSong = E.makeCanvas(Math.ceil(W / 2), Math.ceil((H - s.HZ) / 2));

      // sprite
      s.bong = [];
      s.bongToi = [];
      for (i = 0; i < 5; i++) s.bong.push(buildPanicle(u, rand, false));
      for (i = 0; i < 4; i++) s.bongToi.push(buildPanicle(u, rand, true));
      s.anhBong = E.glow(Math.max(6, u * 2.2), [[0, 'rgba(255, 214, 130, .55)'], [1, 'rgba(255, 190, 100, 0)']]);
      s.bui = E.glow(Math.max(4, u * 0.6), [[0, 'rgba(255, 246, 210, 1)'], [0.35, 'rgba(255, 210, 130, .45)'], [1, 'rgba(255, 190, 100, 0)']]);
      s.chiTrau = E.glow(Math.max(4, u * 0.9), [[0, 'rgba(255, 240, 190, 1)'], [0.3, 'rgba(255, 200, 110, .5)'], [1, 'rgba(255, 170, 80, 0)']]);
      s.ngoiSao = E.glow(Math.max(4, u * 0.7), [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(255, 236, 220, .5)'], [1, 'rgba(255, 220, 220, 0)']]);

      // thân lúa tiền cảnh: 2 hàng. cao ở hai mép, thấp giữa (tránh vùng chữ)
      function hang(so, sau) {
        var arr = [];
        for (var k = 0; k < so; k++) {
          var fx = -0.04 + 1.08 * (k + rand() * 0.9) / so;
          var mep = Math.min(1, Math.abs(fx - 0.5) / 0.5);
          var cao = P ? h * (0.1 + 0.13 * mep * mep) : h * (0.11 + 0.31 * Math.pow(mep, 2.2));
          cao *= (sau ? 1.08 : 1) * (0.8 + rand() * 0.35);
          arr.push({
            x: fx * w, cao: cao, ph: rand() * TAU, ph2: rand() * TAU, sp: 0.8 + rand() * 0.6,
            bong: (rand() * (sau ? 4 : 5)) | 0, lat: rand() < 0.5 ? -1 : 1, gocNg: (rand() - 0.5) * 0.25,
            la: rand() < 0.75 ? (rand() < 0.5 ? -1 : 1) : 0, laF: 0.25 + rand() * 0.35, laD: 0.4 + rand() * 0.35,
            to: (sau ? 0.75 : 1) * (0.85 + rand() * 0.3)
          });
        }
        return arr;
      }
      s.hangSau = hang(Math.round((P ? 34 : 54) * day), true);
      s.hangTruoc = hang(Math.round((P ? 28 : 44) * day), false);

      // cò xa lúc yên: lượn chậm trên cao, vòng lặp tuần hoàn (chỗ nối nằm ngoài khung)
      s.coXa = [];
      for (i = 0; i < (P ? 3 : 4); i++) {
        s.coXa.push({ y: h * (P ? 0.1 + rand() * 0.12 : 0.07 + rand() * 0.11), v: 0.012 + rand() * 0.012, off: rand(),
          L: u * (1.1 + rand() * 0.7), dir: i % 2 ? -1 : 1, ph: rand() * TAU, fl: 1.6 + rand() * 0.8 });
      }
      // sao sớm trên cao
      s.sao = [];
      for (i = 0; i < 26; i++) {
        var sy = Math.pow(rand(), 1.6) * s.HZ * 0.34;
        var sx = rand() * w;
        s.sao.push({ x: sx, y: sy, pha: rand() * TAU, sp: 0.6 + rand() * 1.4, r: 0.4 + Math.pow(rand(), 2) * 0.9 });
      }
      // bụi phấn lúa lơ lửng trên đồng (tránh giữa khung)
      s.buiL = [];
      var thu = 0;
      while (s.buiL.length < Math.round(46 * day) && thu++ < 3000) {
        var bx = rand();
        var by = (P ? 0.66 : 0.52) + rand() * (P ? 0.32 : 0.46);
        if (Math.abs(bx - 0.5) < (P ? 0.4 : 0.3) && Math.abs(by - 0.5) < (P ? 0.24 : 0.3)) continue;
        s.buiL.push({ x: bx * w, y: by * h, pha: rand() * TAU, sp: 0.4 + rand() * 0.8, r: 0.5 + rand() * 0.8, tr: rand() * TAU });
      }

      // đàn cò của cơn gió: [lớp, dài thân, độ cao, trễ, tốc độ, pha vỗ, nhịp vỗ]
      s.dan = [];
      function co(lop, so, L0, L1, y0, y1, tre0, tre1, v) {
        for (var k = 0; k < so; k++) {
          s.dan.push({ lop: lop, L: u * (L0 + rand() * (L1 - L0)), y: h * (y0 + (y1 - y0) * (k + rand()) / so),
            tre: tre0 + rand() * (tre1 - tre0), v: v * (0.92 + rand() * 0.16), ph: rand() * TAU, nh: 2.2 + rand() * 0.8 - lop * 0.25,
            leo: 0.02 + rand() * 0.05 });
        }
      }
      if (P) {
        co(2, 8, 1.4, 2.2, 0.06, 0.24, 0.12, 0.42, 0.82);
        co(1, 5, 3.4, 4.8, 0.14, 0.3, 0.05, 0.28, 1.18);
        co(0, 3, 7.5, 10, 0.32, 0.6, 0.0, 0.12, 1.9);
      } else {
        co(2, 8, 1.6, 2.4, 0.05, 0.2, 0.12, 0.42, 0.82);
        co(1, 5, 3.6, 5.0, 0.12, 0.28, 0.05, 0.28, 1.18);
        co(0, 3, 7.5, 10, 0.3, 0.52, 0.0, 0.12, 1.9);
      }
      s.dan.sort(function (a, b) { return b.lop - a.lop; });

      // dải gió vàng (9 dòng phủ cả chiều cao) + trấu bám quanh
      s.dong = [];
      for (i = 0; i < 9; i++) {
        var xoan = rand() < 0.6;
        s.dong.push({ y: (0.1 + 0.82 * (i + rand() * 0.8) / 9) * h, A: h * (0.03 + rand() * 0.06), k: 0.8 + rand() * 1.4,
          ph: rand() * TAU, xoan: i % 2 ? 1 : -1, Rc: Math.min(w, h) * (xoan ? 0.045 + rand() * 0.03 : 0.025),
          tre: rand() * 0.12, dam: 0.6 + rand() * 0.4 });
      }
      s.trau = [];
      for (i = 0; i < Math.round(200 * day); i++) {
        s.trau.push({ d: (rand() * 9) | 0, lag: Math.pow(rand(), 1.3) * 0.5, lech: (rand() - 0.5) * h * 0.06,
          cr: u * (0.4 + rand() * 2.4), cw: 4 + rand() * 6, cp: rand() * TAU, to: rand() });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var HZ = s.HZ;
      var i;
      var k;
      var cx = w / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var burst = Math.min(1, s.burst);
      var NS = SAC.length;

      /* ── Nền: sắc trước mốc đang quét sớm nhất, rồi quét sắc của từng mốc ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < CHUYEN) {
          dau = i;
          break;
        }
      }
      ctx.drawImage(s.troi[md(goc + dau, NS)], 0, 0);
      var tg = s.tam.getContext('2d');
      for (i = dau; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        var dr0 = md(goc + i + 1, 2) ? -1 : 1;
        var f0 = P0 + VG * q0 - 0.1;
        var mem = s.portrait ? 0.24 : 0.15;
        if (f0 + mem + 0.4 <= 0) continue;
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(s.troi[md(goc + i + 1, NS)], 0, 0);
        // mép chuyển sắc chéo nhẹ theo hướng gió; miền gradient [-0.5, 1.5] bề ngang để góc khung không bị kẹp
        tg.globalCompositeOperation = 'destination-in';
        var kx = 0.35;
        var nn = 1 + kx * kx;
        var ax0 = dr0 > 0 ? -0.5 * w : 1.5 * w;
        var lg = tg.createLinearGradient(ax0, h / 2, ax0 + dr0 * 2 * w / nn, h / 2 + kx * 2 * w / nn);
        lg.addColorStop(Math.max(0, Math.min(1, (f0 - mem + 0.5) / 2)), 'rgba(0, 0, 0, 1)');
        lg.addColorStop(Math.max(0, Math.min(1, (f0 + mem + 0.5) / 2)), 'rgba(0, 0, 0, 0)');
        tg.fillStyle = lg;
        tg.fillRect(0, 0, w, h);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);
      }

      // các mốc còn sống
      var gio = [];
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= LIFE) continue;
        gio.push({ q: q, dir: md(goc + i + 1, 2) ? -1 : 1, p: P0 + VG * q, env: E.smooth((LIFE - q) / 0.6), g: goc + i + 1 });
      }
      function xTheo(D, p) {
        return D.dir > 0 ? p * w : (1 - p) * w;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // sao sớm
      for (i = 0; i < s.sao.length; i++) {
        var st = s.sao[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var rr = s.ngoiSao.width / 2 * st.r * (0.5 + 0.5 * nh);
        ctx.globalAlpha = 0.25 + 0.55 * nh;
        ctx.drawImage(s.ngoiSao, st.x - rr, st.y - rr, rr * 2, rr * 2);
      }
      // mặt trời thở nhẹ
      var th = 0.5 + 0.5 * Math.sin(t * 0.9);
      var Rg = s.sunR * (3.2 + th * 0.6);
      ctx.globalAlpha = 0.22 + 0.1 * th;
      ctx.drawImage(s.anhBong, s.SX - Rg, s.SY - Rg, Rg * 2, Rg * 2);
      ctx.restore();

      // cò xa lượn
      var mauXa = { tren: 'rgba(250, 236, 226, 1)', duoi: 'rgba(196, 170, 186, 1)', xa: 'rgba(170, 146, 168, 1)', vien: null, chan: 'rgba(60, 40, 50, 1)', mo: '#e0b050', alpha: 0.82 };
      for (i = 0; i < s.coXa.length; i++) {
        var cz = s.coXa[i];
        var vt = md(t * cz.v + cz.off, 1);
        var xx = -0.1 * w + vt * 1.2 * w;
        if (cz.dir < 0) xx = w - xx;
        drawCo(ctx, xx, cz.y + Math.sin(t * 0.3 + cz.ph) * u * 0.6, cz.L, cz.dir, t * cz.fl * 0.9 + cz.ph, -0.04, mauXa);
      }

      /* ── Sóng lúa: mặt nạ dải chéo × kết cấu ngọn lúa sáng (nửa phân giải cho mềm + nhẹ) ── */
      var FH = h - HZ;
      /** Gradient dải chéo trên mặt ruộng: điểm dừng s = (p + 1) / 3 ứng với mặt gió ở p (bề ngang) tại giữa đồng. */
      function dai(g, dir, y0) {
        var kk = 0.85;
        var n2 = 1 + kk * kk;
        var ax = dir > 0 ? -w : 2 * w;
        var ay = y0 + FH / 2;
        return g.createLinearGradient(ax, ay, ax + dir * 3 * w / n2, ay + kk * 3 * w / n2);
      }
      var sgc = s.tamSong.getContext('2d');
      sgc.setTransform(0.5, 0, 0, 0.5, 0, 0);
      sgc.globalCompositeOperation = 'copy';
      // làn gió nhẹ thường trực (trái → phải)
      var lgi = dai(sgc, 1, 0);
      var gon = [];
      for (k = 0; k < 4; k++) gon.push(md(t * 0.03 + k / 4, 1) * 2.4 - 0.7);
      gon.sort(function (a, b) { return a - b; });
      lgi.addColorStop(0, 'rgba(0, 0, 0, 0)');
      for (k = 0; k < gon.length; k++) {
        var pp = (gon[k] + 1) / 3;
        lgi.addColorStop(Math.min(1, Math.max(0, pp - 0.035)), 'rgba(0, 0, 0, 0)');
        lgi.addColorStop(Math.min(1, Math.max(0, pp - 0.006)), 'rgba(0, 0, 0, .42)');
        lgi.addColorStop(Math.min(1, Math.max(0, pp + 0.01)), 'rgba(0, 0, 0, 0)');
      }
      sgc.fillStyle = lgi;
      sgc.fillRect(0, 0, w, FH);
      // sóng lớn của cơn gió: đỉnh rực + 4 gợn theo sau
      sgc.globalCompositeOperation = 'lighter';
      for (k = 0; k < gio.length; k++) {
        var D = gio[k];
        var ev2 = E.smooth(D.q / 0.12) * E.smooth((2.2 - D.q) / 0.8) * burst;
        if (ev2 < 0.01) continue;
        var g2 = dai(sgc, D.dir, 0);
        var prev = 0;
        g2.addColorStop(0, 'rgba(0, 0, 0, 0)');
        for (var j = 4; j >= 0; j--) {
          var r = D.p - j * 0.16;
          var a = ev2 * (j === 0 ? 1 : 0.85 * Math.pow(0.74, j));
          var pr = (r + 1) / 3;
          var s0 = Math.max(prev, pr - 0.03);
          var s1 = Math.max(s0, pr);
          var s2 = Math.max(s1, pr + 0.008);
          if (s2 > 1) break;
          g2.addColorStop(s0, 'rgba(0, 0, 0, 0)');
          g2.addColorStop(s1, 'rgba(0, 0, 0, ' + Math.min(1, a).toFixed(3) + ')');
          g2.addColorStop(s2, 'rgba(0, 0, 0, 0)');
          prev = s2;
        }
        sgc.fillStyle = g2;
        sgc.fillRect(0, 0, w, FH);
      }
      sgc.setTransform(1, 0, 0, 1, 0, 0);
      sgc.globalCompositeOperation = 'source-in';
      sgc.drawImage(s.sang, 0, 0);
      sgc.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.9;
      ctx.drawImage(s.tamSong, 0, 0, s.tamSong.width, s.tamSong.height, 0, HZ, s.tamSong.width * 2, s.tamSong.height * 2);
      ctx.restore();
      // rãnh tối phía trước đỉnh sóng lớn (lúa rạp xuống, khuất sáng)
      for (k = 0; k < gio.length; k++) {
        D = gio[k];
        var ev3 = E.smooth(D.q / 0.12) * E.smooth((1.8 - D.q) / 0.7) * burst;
        if (ev3 < 0.01) continue;
        var rp = (D.p + 1) / 3;
        if (rp - 0.05 >= 1 || rp + 0.02 < 0) continue;
        var g3 = dai(ctx, D.dir, HZ);
        g3.addColorStop(Math.min(1, Math.max(0, rp - 0.05)), 'rgba(40, 18, 8, 0)');
        g3.addColorStop(Math.min(1, Math.max(0, rp - 0.012)), 'rgba(40, 18, 8, ' + (0.34 * ev3).toFixed(3) + ')');
        g3.addColorStop(Math.min(1, Math.max(0, rp - 0.001)), 'rgba(40, 18, 8, 0)');
        ctx.fillStyle = g3;
        ctx.fillRect(0, HZ, w, FH);
      }

      // bụi phấn lúa lơ lửng
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var Rb = s.bui.width / 2;
      for (i = 0; i < s.buiL.length; i++) {
        var b = s.buiL[i];
        var lap = 0.5 + 0.5 * Math.sin(t * b.sp * 2 + b.pha);
        var bx = b.x + Math.sin(t * b.sp * 0.4 + b.tr) * u * 2.2;
        var by = b.y + Math.cos(t * b.sp * 0.33 + b.tr) * u * 1.4;
        ctx.globalAlpha = 0.18 + 0.5 * lap * lap;
        var rb = Rb * b.r * (0.6 + 0.5 * lap);
        ctx.drawImage(s.bui, bx - rb, by - rb, rb * 2, rb * 2);
      }

      /* ── Dải gió vàng cuộn + trấu bay theo mặt gió ──
         Mỗi dải là một đường cố định trong không gian (sóng sin + vòng xoắn theo pa); thân dải trượt dọc đường ấy theo
         mặt gió nên trông như dải lụa vàng uốn lượn: đầu sáng to, đuôi mảnh mờ. */
      function viTri(D, dg, pa, out) {
        out[0] = xTheo(D, pa);
        out[1] = dg.y + Math.sin(pa * dg.k * TAU + dg.ph + D.g * 1.3) * dg.A;
      }
      /** Đầu dải cuộn tròn (xoáy ốc như hoạ tiết mây gió): điểm thứ n (0 = trong cùng .. 14 = đầu dải). */
      function cuon(D, dg, pa, nArr) {
        viTri(D, dg, pa, tmp);
        var hx = tmp[0];
        var hy = tmp[1];
        viTri(D, dg, pa - 0.01, tmp);
        var fx = hx - tmp[0];
        var fy = hy - tmp[1];
        var fl = Math.sqrt(fx * fx + fy * fy) || 1;
        fx /= fl;
        fy /= fl;
        var nx = -fy * dg.xoan;
        var ny = fx * dg.xoan;
        var Rc = dg.Rc;
        var ox = hx + nx * Rc;
        var oy = hy + ny * Rc;
        nArr.length = 0;
        for (var c2 = 14; c2 >= 0; c2--) {
          var ss = c2 / 14;
          var ph3 = ss * 1.75 * Math.PI;
          var rr3 = Rc * (1 - 0.7 * ss);
          nArr.push(ox + rr3 * (-nx * Math.cos(ph3) + fx * Math.sin(ph3)), oy + rr3 * (-ny * Math.cos(ph3) + fy * Math.sin(ph3)));
        }
      }
      var xoanArr = [];
      var tmp = [0, 0];
      var KHUC = [[0, 0.1, 0.5, 0.75], [0.1, 0.26, 0.32, 0.5], [0.26, 0.5, 0.18, 0.26]];
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (k = 0; k < gio.length; k++) {
        D = gio[k];
        var bao = E.smooth(D.q / 0.15) * E.smooth((1.2 - D.q) / 0.32) * burst;
        if (bao < 0.01) continue;
        for (j = 0; j < s.dong.length; j++) {
          var dg = s.dong[j];
          // quầng mềm cả dải, rồi 3 khúc lõi thon dần về đuôi
          for (var kh = -1; kh < KHUC.length; kh++) {
            var l0 = kh < 0 ? 0 : KHUC[kh][0];
            var l1 = kh < 0 ? 0.42 : KHUC[kh][1];
            ctx.beginPath();
            var co1 = false;
            var pHead = D.p - dg.tre;
            if (kh <= 0 && pHead > -0.15 && pHead < 1.15) {
              cuon(D, dg, pHead, xoanArr);
              ctx.moveTo(xoanArr[0], xoanArr[1]);
              for (var xa2 = 2; xa2 < xoanArr.length; xa2 += 2) ctx.lineTo(xoanArr[xa2], xoanArr[xa2 + 1]);
              co1 = true;
            }
            for (var st2 = 0; st2 <= 14; st2++) {
              var pa = D.p - dg.tre - (l0 + (l1 - l0) * st2 / 14);
              if (pa < -0.15 || pa > 1.15) continue;
              viTri(D, dg, pa, tmp);
              if (!co1) { ctx.moveTo(tmp[0], tmp[1]); co1 = true; } else ctx.lineTo(tmp[0], tmp[1]);
            }
            if (!co1) continue;
            if (kh < 0) {
              ctx.globalAlpha = 0.1 * bao * dg.dam;
              ctx.strokeStyle = 'rgba(255, 190, 110, 1)';
              ctx.lineWidth = u * 1.8;
            } else {
              ctx.globalAlpha = KHUC[kh][3] * bao * dg.dam;
              ctx.strokeStyle = 'rgba(255, 222, 156, 1)';
              ctx.lineWidth = Math.max(1, u * KHUC[kh][2]);
            }
            ctx.stroke();
          }
        }
        // trấu: vệt ngắn bám quanh các dải
        ctx.strokeStyle = 'rgba(255, 230, 170, 1)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.globalAlpha = 0.75 * bao;
        ctx.beginPath();
        var loeL = [];
        for (i = 0; i < s.trau.length; i++) {
          var tr = s.trau[i];
          var dg2 = s.dong[tr.d];
          var pa2 = D.p - dg2.tre - tr.lag;
          if (pa2 < -0.05 || pa2 > 1.05) continue;
          viTri(D, dg2, pa2, tmp);
          var cw = D.q * tr.cw + tr.cp;
          var X = tmp[0] + Math.cos(cw) * tr.cr;
          var Y = tmp[1] + tr.lech + Math.sin(cw) * tr.cr;
          var x2 = tmp[0];
          var y2 = tmp[1];
          viTri(D, dg2, pa2 - 0.012, tmp);
          var ddx = x2 - tmp[0];
          var ddy = y2 - tmp[1];
          var ln = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
          var dl = u * (0.5 + tr.to * 1.1) * (1 - tr.lag);
          ctx.moveTo(X, Y);
          ctx.lineTo(X - ddx / ln * dl, Y - ddy / ln * dl);
          if (tr.to > 0.93) loeL.push(X, Y);
        }
        ctx.stroke();
        var Rt = s.chiTrau.width / 2 * 0.7;
        ctx.globalAlpha = 0.8 * bao;
        for (var m = 0; m < loeL.length; m += 2) ctx.drawImage(s.chiTrau, loeL[m] - Rt, loeL[m + 1] - Rt, Rt * 2, Rt * 2);
      }
      ctx.restore();

      /* ── Đàn cò bay vút theo gió ── */
      for (k = 0; k < gio.length; k++) {
        D = gio[k];
        var env = D.env;
        for (i = 0; i < s.dan.length; i++) {
          var c = s.dan[i];
          var qq = D.q - c.tre;
          if (qq <= 0) continue;
          var pb = -0.25 + qq * c.v;
          if (pb > 1.25) continue;
          var hj = E.hash2(D.g, i);
          var Lc = c.L;
          var xb = xTheo(D, pb);
          var yb = c.y + (hj - 0.5) * h * 0.05 - qq * c.leo * h + Math.sin(qq * 2 + c.ph) * u * 0.4;
          var xaa = c.lop / 2;
          var mau = {
            tren: c.lop === 0 ? '#fffaf2' : 'rgba(252, 242, 232, 1)',
            duoi: c.lop === 0 ? '#c9b4bc' : 'rgba(206, 182, 192, 1)',
            xa: c.lop === 0 ? '#b59cae' : 'rgba(180, 156, 174, 1)',
            vien: c.lop === 0 ? 'rgba(255, 196, 140, .7)' : null,
            chan: '#2e2228', mo: '#e8b440',
            alpha: env * (1 - xaa * 0.22)
          };
          if (mau.alpha < 0.01) continue;
          drawCo(ctx, xb, yb, Lc, D.dir, qq * c.nh * TAU + c.ph, -0.06 - c.leo, mau);
        }
      }

      /* ── Thân lúa tiền cảnh ── */
      function lean(x) {
        var pxn = x / w;
        var v = 0;
        for (var a2 = 0; a2 < gon.length; a2++) {
          var dd = (pxn - gon[a2]) / 0.09;
          v += 0.07 * Math.exp(-dd * dd);
        }
        for (var k2 = 0; k2 < gio.length; k2++) {
          var G = gio[k2];
          var pg = G.dir > 0 ? pxn : 1 - pxn;
          var qa = (pg - P0) / VG;
          var tau = G.q - qa;
          if (tau < -0.12) continue;
          var bend = E.smooth((tau + 0.12) / 0.2) * (tau < 0.08 ? 1 : Math.exp(-(tau - 0.08) / 0.5) * Math.cos((tau - 0.08) * 5.5));
          v += G.dir * 0.55 * bend * G.env * burst;
        }
        return v;
      }
      function veHang(arr, sau) {
        var sprites = sau ? s.bongToi : s.bong;
        ctx.lineCap = 'round';
        for (var n = 0; n < arr.length; n++) {
          var S = arr[n];
          var th2 = S.gocNg + 0.05 * Math.sin(t * S.sp + S.ph) + 0.025 * Math.sin(t * S.sp * 2.3 + S.ph2) + lean(S.x) * (sau ? 0.8 : 1);
          var base = h + u;
          var Lh = S.cao;
          var tx = S.x + Lh * Math.sin(th2);
          var ty = base - Lh * Math.cos(th2);
          var mx = S.x + Lh * 0.5 * Math.sin(th2 * 0.4);
          var my = base - Lh * 0.55;
          // lá
          if (S.la) {
            var f = S.laF;
            var lx = S.x + (mx - S.x) * f * 1.6;
            var ly = base + (my - base) * f * 1.6;
            var ld = Lh * S.laD;
            var la = th2 * 1.3 + S.la * 0.55;
            var ex = lx + Math.sin(la) * ld + S.la * ld * 0.25;
            var ey = ly - Math.cos(la) * ld * 0.8 + ld * 0.3;
            var cxl = lx + Math.sin(la) * ld * 0.6;
            var cyl = ly - Math.cos(la) * ld * 0.85;
            var lw = u * 0.32 * S.to;
            ctx.fillStyle = sau ? '#3e2a12' : '#6a5020';
            ctx.beginPath();
            ctx.moveTo(lx - lw, ly);
            ctx.quadraticCurveTo(cxl - lw * 0.6, cyl, ex, ey);
            ctx.quadraticCurveTo(cxl + lw * 0.9, cyl + lw, lx + lw, ly);
            ctx.closePath();
            ctx.fill();
          }
          // thân
          ctx.strokeStyle = sau ? '#3a2610' : '#6e4e1e';
          ctx.lineWidth = Math.max(1, u * 0.2 * S.to);
          ctx.beginPath();
          ctx.moveTo(S.x, base);
          ctx.quadraticCurveTo(mx, my, tx, ty);
          ctx.stroke();
          if (!sau) {
            ctx.strokeStyle = 'rgba(232, 190, 110, .45)';
            ctx.lineWidth = Math.max(1, u * 0.07);
            ctx.beginPath();
            ctx.moveTo(S.x + u * 0.06, base);
            ctx.quadraticCurveTo(mx + u * 0.06, my, tx + u * 0.05, ty);
            ctx.stroke();
          }
          // bông lúa
          var sp = sprites[md(S.bong, sprites.length)];
          var Lp = Math.min(Lh * 0.52, u * 13) * S.to;
          var kk = Lp / sp.c.height;
          var gb = th2 * 1.4 + Math.atan2(tx - mx, my - ty) * 0.3;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(gb);
          ctx.scale(S.lat * kk, kk);
          if (!sau) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.3;
            var ga = s.anhBong;
            ctx.drawImage(ga, sp.c.width * 0.6 - sp.ax - ga.width / 2 * 3, sp.c.height * 0.5 - sp.ay - ga.width / 2 * 3, ga.width * 3, ga.width * 3);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
          }
          ctx.drawImage(sp.c, -sp.ax, -sp.ay);
          ctx.restore();
        }
      }
      veHang(s.hangSau, true);
      veHang(s.hangTruoc, false);

      // ── nệm tối nhẹ sau chữ + tối bốn góc ──
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(22, 10, 14, .3)');
      nem.addColorStop(0.6, 'rgba(22, 10, 14, .12)');
      nem.addColorStop(1, 'rgba(22, 10, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.38, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(10, 5, 10, 0)');
      vig.addColorStop(1, 'rgba(10, 5, 10, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
