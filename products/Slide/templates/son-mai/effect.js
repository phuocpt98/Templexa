/*
 * Mẫu cưới "Sơn Mài Việt" (son-mai) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: TRANH SƠN MÀI Việt Nam — nền đen bóng sâu (lớp sơn có chiều sâu, hơi ánh nâu đỏ), son đỏ, VÀNG LÁ (dát từng
 * lá vuông, có đường nối và vết nhăn), BẠC DÁT, CẨN VỎ TRỨNG trắng ngà (mảnh vỡ li ti, khe nứt đen), nâu cánh gián.
 * Chữ vàng kem, tên Kolker Brush (template.css).
 *
 * Nền (dựng sẵn một lần trong layout, 3 bức xoay vòng theo cảnh):
 *   0. HẠC VÀ TRĂNG: trăng vàng dát lớn, đôi hạc cánh cẩn vỏ trứng đầu son, khóm tre vàng bạc, núi xa ba lớp
 *      (bạc / cánh gián / đen viền vàng), mây cuộn nét vàng, bụi vàng rắc.
 *   1. SEN VÀ CHUỒN CHUỒN: hai khóm sen ở hai góc dưới (lá cánh gián / bạc gân vàng, hoa son + vỏ trứng), cọng vàng,
 *      chuồn chuồn cánh bạc, trăng bạc nhỏ, vệt nước mài vàng.
 *   2. CÁ CHÉP VÀ SÓNG: đôi cá chép son đốm vỏ trứng vảy vàng, sóng vảy (vòng cung vàng bạc) dọc đáy, hai ngọn sóng
 *      cuộn bọt vỏ trứng ở hai góc, mặt trời son viền vàng.
 *   Mọi hình vẽ lên một lớp "lop" rồi MÀI: destination-out một mặt nạ nhiễu + vết xước chéo → chất liệu chỗ đậm chỗ
 *   chìm vào đen như mặt tranh mài thật; thêm quầng mờ (blur, chỉ một lần) cho vàng ánh qua lớp sơn.
 *   Giữa màn để đen bóng sạch cho chữ.
 * Mỗi khung lúc yên: VỆT BÓNG SƠN rộng trượt chéo chậm qua mặt tranh (chu kỳ BONG_CK s) làm vàng / bạc / vỏ trứng bừng
 * lên chỗ nó đi qua (lớp "sang" = chất liệu tô sáng, mặt nạ dải mềm); vài điểm loé trên vàng; bụi vàng lơ lửng hai bên.
 *
 * CHUYỂN CẢNH = "DÁT VÀNG – MÀI SƠN" (khoảnh khắc tráng lệ: hàng trăm lá vàng nhăn lật xoay rơi xuống phủ kín màn
 * thành một tấm vàng dát lấp lánh, rồi một vệt mài sáng bóng gương rộng lướt chéo qua, mài tấm vàng đi để lộ bức sơn
 * mài mới, sót vài mảnh vàng ở góc):
 *   1. 0.28 → ~0.74: lá vàng (lưới phủ kín màn, ~240 lá) bay vào từ trên cao, lắc lư, xoay, LẬT (co ngang theo cos,
 *      mặt sau sẫm, loé kim khi lật nghiêng), đáp êm vào ô của mình; hàng trên đáp trước, chéo theo hướng mài.
 *      Thêm lá bay tự do (không đáp) rơi xuyên màn, tắt trước 1.0.
 *   2. 0.42 → 0.77: tấm vàng kín màn — một gợn sáng chéo chạy qua, lá lấp lánh.
 *   3. MAI0 (0.62) → MAI1 (1.18): VỆT MÀI quét chéo (lần lẻ trái-trên → phải-dưới, lần chẵn ngược lại): dải sáng
 *      bóng gương rộng + vạch xước mài + bụi vàng bắn ra; sau vệt, lá vàng mòn đi (mờ + co), lộ bức mới (vẽ qua mặt
 *      nạ dải, mép mặt nạ nằm dưới lá còn đục). Giữa màn sạch ~0.96. Sau vệt, bức mới còn ướt bóng (lớp sang) tắt dần.
 *   4. Lá ở xa tâm (góc) có phần được GIỮ LẠI làm "vệt vàng sót", co nhỏ, lấp lánh, tắt hẳn trước HET (2.4).
 *   Giờ viết theo nhịp gốc 1.4 s; define khai cham 1.5 → trên màn thật: phủ kín ~1.1 s, giữa sạch ~1.45 s, chữ ~1.5 s.
 * Mốc sát nhau: vẽ chồng theo thứ tự như hoang-hon-sao — nền = bức trước mốc còn chạy sớm nhất, rồi lần lượt từng mốc
 * (bức mới qua mặt nạ → lá → vệt mài). Mốc sau phủ lá lên trên mốc trước, bức của nó chỉ lộ khi vệt mài của nó qua.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`. Không Math.random trong draw.
 * ⚠️ Lá vàng luôn ĐỤC (không nhân s.burst) — không thì lúc đổi bức lộ bức cũ. burst chỉ nhân ánh sáng / bụi / loé.
 * ⚠️ Mẫu tô (pattern) gắn theo gốc canvas: đường viền dựng dưới phép biến đổi cục bộ nhưng phu()/net() đặt lại ma
 *    trận đơn vị trước khi tô, nên lá vàng / vỏ trứng giữ đúng cỡ dù hình to nhỏ.
 * ⚠️ Lúc tấm vàng phủ kín, mảng vàng đi qua giữa màn bị lớp .stage::before (ellipse tối) phủ lên → vàng sẫm, vẫn ấm,
 *    không xám (vàng là màu, không phải xám nhạt). Tấm vàng rời khỏi giữa trước khi chữ hiện.
 * ⚠️ Vệt bóng lúc yên: tắt trong 0.3 s đầu mỗi mốc (envYen); sau HET KHÔNG mờ dần vào (bật một nấc 8-bit cả mảng là
 *    giật) mà đồng hồ vệt đếm lại từ HET, vệt bắt đầu ngoài mép rồi tự trượt vào. Bức nền đổi ngay tại HET.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;

  // ── Mốc chuyển cảnh (giây sau mốc, nhịp gốc) ──
  var MAI0 = 0.62;      // vệt mài bắt đầu
  var MAI1 = 1.18;      // vệt mài ra khỏi màn
  var HET = 2.4;        // mọi thứ của mốc đã tắt (vệt vàng sót tắt trước 2.25)
  var BONG_CK = 12;     // chu kỳ vệt bóng sơn lúc yên (giây, theo t)
  var SO_TRANH = 3;

  var DEN = '#0b0706';
  var VANG_PAL = [[214, 168, 72], [228, 188, 92], [198, 148, 58], [238, 202, 112], [206, 160, 70], [222, 176, 80]];
  var BAC_PAL = [[196, 192, 182], [214, 210, 198], [180, 178, 170], [228, 224, 212], [204, 200, 190]];
  var VO_PAL = [[238, 228, 206], [226, 214, 188], [244, 236, 218], [218, 204, 176], [232, 220, 196]];

  /* ── nhiễu ── */
  function vn(x, y, seed, P) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    function hh(a, b) {
      if (P) {
        a = ((a % P) + P) % P;
        b = ((b % P) + P) % P;
      }
      return E.hash2(a + seed * 1013, b);
    }
    var a = hh(xi, yi);
    var b = hh(xi + 1, yi);
    var c = hh(xi, yi + 1);
    var d = hh(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed, P) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 4; o++) {
      v += vn(x, y, seed + o * 7, P) * amp;
      tong += amp;
      x *= 2;
      y *= 2;
      if (P) P *= 2;
      amp *= 0.5;
    }
    return v / tong;
  }

  function rgb(c, k, a) {
    k = k || 0;
    var r = Math.max(0, Math.min(255, Math.round(c[0] + k)));
    var g = Math.max(0, Math.min(255, Math.round(c[1] + k)));
    var b = Math.max(0, Math.min(255, Math.round(c[2] + k)));
    return a === undefined ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* ── Tô / nét ở hệ toạ độ màn (đặt lại ma trận) để mẫu tô không bị phóng theo hình ── */
  function phu(g, style, alpha) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (alpha !== undefined) g.globalAlpha = alpha;
    g.fillStyle = style;
    g.fill();
    g.restore();
  }

  function net(g, style, px, alpha) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (alpha !== undefined) g.globalAlpha = alpha;
    g.strokeStyle = style;
    g.lineWidth = px;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
  }

  /* ════════════════ Chất liệu (ô lặp) ════════════════ */

  /** Vàng lá / bạc dát: lưới lá vuông, mỗi lá một sắc, vết nhăn sáng-tối, đường nối sẫm. */
  function taoLa(Lp, rand, pal, nhanManh) {
    var n = 4;
    var T = Math.max(8, Math.round(Lp) * n);
    Lp = T / n;
    var c = E.makeCanvas(T, T);
    var g = c.getContext('2d');
    var i, j, k;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        var col = pal[Math.floor(rand() * pal.length)];
        var x0 = i * Lp;
        var y0 = j * Lp;
        g.fillStyle = rgb(col, (rand() - 0.5) * 18);
        g.fillRect(x0, y0, Lp + 1, Lp + 1);
        var lg = g.createLinearGradient(x0, y0, x0 + Lp, y0 + Lp);
        lg.addColorStop(0, 'rgba(255, 244, 210, ' + (0.08 + rand() * 0.1).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(70, 40, 8, ' + (0.08 + rand() * 0.12).toFixed(3) + ')');
        g.fillStyle = lg;
        g.fillRect(x0, y0, Lp, Lp);
        var so = nhanManh ? 9 : 5;
        for (k = 0; k < so; k++) {
          var px = x0 + rand() * Lp;
          var py = y0 + rand() * Lp;
          var gocN = rand() * TAU;
          g.beginPath();
          g.moveTo(px, py);
          for (var st = 0; st < 4; st++) {
            gocN += (rand() - 0.5) * 1.2;
            px += Math.cos(gocN) * Lp * 0.22;
            py += Math.sin(gocN) * Lp * 0.22;
            g.lineTo(px, py);
          }
          var sang = k % 2 === 0;
          g.strokeStyle = sang ? 'rgba(255, 246, 214, ' + (0.25 + rand() * 0.25).toFixed(3) + ')'
            : 'rgba(80, 50, 14, ' + (0.22 + rand() * 0.22).toFixed(3) + ')';
          g.lineWidth = 0.6 + rand() * 0.7;
          g.stroke();
        }
      }
    }
    // đường nối các lá (lá sau chờm lá trước: vạch sẫm + vạch sáng mảnh bên cạnh)
    for (i = 0; i < n; i++) {
      g.fillStyle = 'rgba(70, 44, 12, .45)';
      g.fillRect(i * Lp, 0, 1, T);
      g.fillRect(0, i * Lp, T, 1);
      g.fillStyle = 'rgba(255, 240, 200, .22)';
      g.fillRect(i * Lp + 1, 0, 1, T);
      g.fillRect(0, i * Lp + 1, T, 1);
    }
    // hạt li ti
    for (k = 0; k < T * T / 30; k++) {
      g.fillStyle = rand() < 0.5 ? 'rgba(255, 250, 225, .18)' : 'rgba(60, 36, 10, .18)';
      g.fillRect(Math.floor(rand() * T), Math.floor(rand() * T), 1, 1);
    }
    return c;
  }

  /** Cẩn vỏ trứng: mảnh tứ giác lệch (lưới rung, lặp khít), khe đen; ~40% mảnh nứt đôi. */
  function taoVo(cell, rand) {
    var n = 14;
    var T = Math.max(14, Math.round(cell * n));
    cell = T / n;
    var c = E.makeCanvas(T, T);
    var g = c.getContext('2d');
    g.fillStyle = '#140c07';
    g.fillRect(0, 0, T, T);
    var V = [];
    var i, j;
    for (i = 0; i < n; i++) {
      V.push([]);
      for (j = 0; j < n; j++) V[i].push([(rand() - 0.5) * cell * 0.6, (rand() - 0.5) * cell * 0.6]);
    }
    function dinh(a, b) {
      var v = V[a % n][b % n];
      return [a * cell + v[0], b * cell + v[1]];
    }
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        var P = [dinh(i, j), dinh(i + 1, j), dinh(i + 1, j + 1), dinh(i, j + 1)];
        var cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4;
        var cy = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
        var co = 0.8 + rand() * 0.1;
        var col = rgb(VO_PAL[Math.floor(rand() * VO_PAL.length)], (rand() - 0.5) * 16);
        var nut = rand() < 0.4;
        var t1 = rand();
        var t2 = rand();
        for (var ox = 0; ox >= -T; ox -= T) {
          for (var oy = 0; oy >= -T; oy -= T) {
            g.beginPath();
            for (var k = 0; k < 4; k++) {
              var x = cx + (P[k][0] - cx) * co + ox;
              var y = cy + (P[k][1] - cy) * co + oy;
              if (k) g.lineTo(x, y);
              else g.moveTo(x, y);
            }
            g.closePath();
            g.fillStyle = col;
            g.fill();
            if (nut) {
              g.beginPath();
              g.moveTo(E.lerp(P[0][0], P[1][0], t1) * 0.9 + cx * 0.1 + ox, E.lerp(P[0][1], P[1][1], t1) * 0.9 + cy * 0.1 + oy);
              g.lineTo(E.lerp(P[3][0], P[2][0], t2) * 0.9 + cx * 0.1 + ox, E.lerp(P[3][1], P[2][1], t2) * 0.9 + cy * 0.1 + oy);
              g.strokeStyle = 'rgba(20, 12, 7, .85)';
              g.lineWidth = Math.max(0.7, cell * 0.08);
              g.stroke();
            }
          }
        }
      }
    }
    return c;
  }

  /** Nền một màu có nhiễu nhẹ, lặp khít (son đỏ, nâu cánh gián). */
  function taoMau(T, c0, c1, seed) {
    var c = E.makeCanvas(T, T);
    var g = c.getContext('2d');
    var img = g.createImageData(T, T);
    var d = img.data;
    var P = 4;
    for (var j = 0; j < T; j++) {
      for (var i = 0; i < T; i++) {
        var n = fbm(i / T * P, j / T * P, seed, P);
        var hat = E.hash2(i + seed, j * 7) * 0.12;
        var k = Math.max(0, Math.min(1, (n - 0.3) / 0.45 + hat - 0.06));
        var p = (j * T + i) * 4;
        d[p] = c0[0] + (c1[0] - c0[0]) * k;
        d[p + 1] = c0[1] + (c1[1] - c0[1]) * k;
        d[p + 2] = c0[2] + (c1[2] - c0[2]) * k;
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Nền sơn đen bóng sâu: nhiễu lớn ánh nâu đỏ, sâu ở bốn góc hơi son, ánh phản chiếu mờ góc trên trái. */
  function taoNen(W, H) {
    var lw = Math.ceil(W / 4);
    var lh = Math.ceil(H / 4);
    var nho = E.makeCanvas(lw, lh);
    var gn = nho.getContext('2d');
    var img = gn.createImageData(lw, lh);
    var d = img.data;
    for (var j = 0; j < lh; j++) {
      for (var i = 0; i < lw; i++) {
        var n = fbm(i / lw * 3, j / lw * 3, 5);
        var n2 = fbm(i / lw * 9, j / lw * 9, 13);
        var p = (j * lw + i) * 4;
        d[p] = 8 + 15 * n + 4 * n2;
        d[p + 1] = 5 + 6 * n + 2 * n2;
        d[p + 2] = 4 + 4 * n + 1 * n2;
        d[p + 3] = 255;
      }
    }
    gn.putImageData(img, 0, 0);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.drawImage(nho, 0, 0, W, H);
    var R = Math.max(W, H);
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (P) {
      var q = g.createRadialGradient(P[0], P[1], 0, P[0], P[1], R * 0.55);
      q.addColorStop(0, 'rgba(96, 22, 12, .2)');
      q.addColorStop(1, 'rgba(96, 22, 12, 0)');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
    });
    var lg = g.createLinearGradient(0, 0, W * 0.6, H * 0.8);
    lg.addColorStop(0, 'rgba(255, 236, 210, .045)');
    lg.addColorStop(1, 'rgba(255, 236, 210, 0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Mặt nạ MÀI (alpha = phần chất liệu bị lấp đen lại): mảng nhiễu + vết xước chéo. */
  function taoMai(W, H, rand) {
    var lw = Math.ceil(W / 5);
    var lh = Math.ceil(H / 5);
    var nho = E.makeCanvas(lw, lh);
    var gn = nho.getContext('2d');
    var img = gn.createImageData(lw, lh);
    var d = img.data;
    for (var j = 0; j < lh; j++) {
      for (var i = 0; i < lw; i++) {
        var n = fbm(i / lw * 6, j / lw * 6, 23);
        var a = Math.max(0, Math.min(1, (n - 0.44) / 0.3)) * 0.62;
        var p = (j * lw + i) * 4;
        d[p] = d[p + 1] = d[p + 2] = 0;
        d[p + 3] = a * 255;
      }
    }
    gn.putImageData(img, 0, 0);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.drawImage(nho, 0, 0, W, H);
    var m = Math.min(W, H);
    for (var k = 0; k < 260; k++) {
      var x = rand() * W;
      var y = rand() * H;
      var a2 = -0.42 + (rand() - 0.5) * 0.25;
      var L = m * (0.03 + rand() * 0.14);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a2) * L, y + Math.sin(a2) * L);
      g.strokeStyle = 'rgba(0, 0, 0, ' + (0.15 + rand() * 0.3).toFixed(3) + ')';
      g.lineWidth = 0.6 + rand() * 1.1;
      g.stroke();
    }
    return c;
  }

  /* ════════════════ Hoạ tiết ════════════════ */

  function duongLong(g, len, wid) {
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, wid * 1.25, len, 0);
    g.quadraticCurveTo(len * 0.45, -wid * 1.25, 0, 0);
    g.closePath();
  }

  /** Một chiếc lông: thân vỏ trứng, chóp đen (tip = phần chóp 0..1), viền + gân vàng. */
  function longVu(g, P, k, x, y, a, len, wid, tip) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    duongLong(g, len, wid);
    phu(g, P.vo);
    if (tip > 0) {
      g.save();
      g.clip();
      g.beginPath();
      g.rect(len * (1 - tip), -wid * 3, len * tip + 1, wid * 6);
      phu(g, P.den);
      g.restore();
    }
    duongLong(g, len, wid);
    net(g, P.vang, Math.max(0.9, k * 0.007));
    g.beginPath();
    g.moveTo(len * 0.04, 0);
    g.lineTo(len * 0.9, 0);
    net(g, P.vang, Math.max(0.6, k * 0.0035), 0.8);
    g.restore();
  }

  function diemTrenTay(arm, tt) {
    var a = tt * (arm.length - 1);
    var i = Math.min(arm.length - 2, Math.floor(a));
    var f = a - i;
    return [E.lerp(arm[i][0], arm[i + 1][0], f), E.lerp(arm[i][1], arm[i + 1][1], f)];
  }

  /** Cánh hạc: quạt lông dọc cánh tay (arm), góc lông a0 → a1, rồi lớp lông bao phủ vỏ trứng dọc mép trước. */
  function canhHac(g, P, k, arm, a0, a1, n, dai, phuDay) {
    for (var i = n - 1; i >= 0; i--) {
      var tt = i / (n - 1);
      var r = diemTrenTay(arm, tt);
      longVu(g, P, k, r[0], r[1], E.lerp(a0, a1, tt), dai * E.lerp(0.62, 1, tt), 0.052, E.lerp(0.26, 0.5, tt));
    }
    // lông bao: dải vỏ trứng dọc tay cánh, mép sau răng cưa
    g.beginPath();
    g.moveTo(arm[0][0], arm[0][1]);
    for (var j = 1; j < arm.length; j++) g.lineTo(arm[j][0], arm[j][1]);
    for (var m = 10; m >= 0; m--) {
      var tm = m / 10;
      var q = diemTrenTay(arm, tm);
      var aa = E.lerp(a0, a1, tm);
      var lui = phuDay * (m % 2 ? 0.75 : 1) * (1 - tm * 0.35);
      g.lineTo(q[0] + Math.cos(aa) * lui, q[1] + Math.sin(aa) * lui);
    }
    g.closePath();
    phu(g, P.vo);
    net(g, P.vang, Math.max(0.9, k * 0.007));
  }

  /** Hạc bay (hướng +x), k = chiều dài thân (px). */
  function veHac(g, P, x, y, k, rot, lat) {
    var i;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(lat ? -k : k, k);
    // cánh dưới (sau thân)
    canhHac(g, P, k, [[0.02, 0.05], [-0.06, 0.24], [-0.14, 0.42]], Math.PI - 0.55, Math.PI - 1.15, 7, 0.36, 0.1);
    // chân duỗi sau
    g.beginPath();
    g.moveTo(-0.18, 0.06);
    g.quadraticCurveTo(-0.5, 0.12, -0.88, 0.15);
    g.moveTo(-0.15, 0.08);
    g.quadraticCurveTo(-0.48, 0.17, -0.84, 0.22);
    net(g, P.gian, Math.max(1.2, k * 0.018));
    net(g, P.vang, Math.max(0.6, k * 0.006), 0.8);
    // đuôi đen
    for (i = 0; i < 5; i++) {
      g.save();
      g.translate(-0.26, 0.01);
      g.rotate(Math.PI - 0.3 + i * 0.15);
      duongLong(g, 0.24, 0.045);
      g.restore();
      phu(g, P.den);
      net(g, P.vang, Math.max(0.8, k * 0.006));
    }
    // thân vỏ trứng
    g.beginPath();
    g.ellipse(0, 0, 0.36, 0.125, -0.06, 0, TAU);
    phu(g, P.vo);
    net(g, P.vang, Math.max(1, k * 0.008));
    // cổ đen viền vàng
    g.beginPath();
    g.moveTo(0.22, -0.06);
    g.quadraticCurveTo(0.6, -0.17, 0.93, -0.13);
    net(g, P.vang, Math.max(2, k * 0.078));
    net(g, P.den, Math.max(1.4, k * 0.058));
    // đầu
    g.beginPath();
    g.ellipse(0.955, -0.132, 0.058, 0.044, 0.1, 0, TAU);
    phu(g, P.den);
    net(g, P.vang, Math.max(0.8, k * 0.006));
    g.beginPath();
    g.arc(0.962, -0.162, 0.028, 0, TAU);
    phu(g, P.son);
    g.beginPath();
    g.ellipse(0.928, -0.112, 0.024, 0.012, 0.3, 0, TAU);
    phu(g, P.vo);
    // mỏ
    g.beginPath();
    g.moveTo(1.0, -0.152);
    g.lineTo(1.25, -0.108);
    g.lineTo(1.0, -0.118);
    g.closePath();
    phu(g, P.vang);
    // cánh trên (giơ cao)
    canhHac(g, P, k, [[0.07, -0.07], [-0.03, -0.46], [-0.2, -0.8]], Math.PI - 0.12, Math.PI + 0.72, 9, 0.5, 0.13);
    g.restore();
  }

  /** Trăng dát: đĩa vàng lá (hoặc bạc), vành bạc, quầng mờ. */
  function veTrang(g, P, x, y, r, bac) {
    var q = g.createRadialGradient(x, y, r * 0.9, x, y, r * 1.9);
    q.addColorStop(0, bac ? 'rgba(220, 216, 200, .16)' : 'rgba(240, 190, 90, .2)');
    q.addColorStop(1, 'rgba(240, 190, 90, 0)');
    g.fillStyle = q;
    g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    phu(g, bac ? P.bac : P.vang);
    // sắc tối nhẹ một bên cho đĩa có khối
    var lg = g.createLinearGradient(x - r, y - r, x + r, y + r);
    lg.addColorStop(0, 'rgba(255, 240, 200, .12)');
    lg.addColorStop(1, 'rgba(90, 50, 10, .3)');
    g.fillStyle = lg;
    g.fill();
    g.beginPath();
    g.arc(x, y, r * 1.06, 0, TAU);
    net(g, P.bac, Math.max(1.2, r * 0.025), 0.9);
    g.beginPath();
    g.arc(x, y, r * 1.13, 0, TAU);
    net(g, P.vang, Math.max(0.8, r * 0.01), 0.55);
  }

  /** Mây cuộn nét vàng: vài xoắn ốc nối nhau. */
  function veMay(g, P, x, y, k, lat) {
    g.save();
    g.translate(x, y);
    g.scale(lat ? -k : k, k);
    var xo = [[0, 0, 0.32], [0.48, -0.12, 0.24], [0.88, 0.02, 0.18]];
    for (var i = 0; i < xo.length; i++) {
      var X = xo[i];
      g.beginPath();
      for (var a = 0; a <= TAU * 1.4; a += 0.08) {
        var rr = X[2] * (1 - a / (TAU * 1.9));
        var px = X[0] + Math.cos(a + Math.PI) * rr;
        var py = X[1] + Math.sin(a + Math.PI) * rr;
        if (a === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      net(g, P.vang, Math.max(1.2, k * 0.035));
    }
    g.beginPath();
    g.moveTo(-0.32, 0);
    g.bezierCurveTo(0.1, 0.32, 0.6, 0.3, 1.25, 0.12);
    net(g, P.vang, Math.max(1, k * 0.03));
    g.restore();
  }

  /** Dãy núi: viền nhiễu, tô chất liệu, viền đỉnh vàng mài. cao(x01) = độ cao (px) theo vị trí ngang. */
  function veNui(g, P, W, H, day, cao, seed, mat, vien, mo) {
    g.beginPath();
    g.moveTo(0, H + 2);
    var dinh = [];
    for (var x = 0; x <= W + 4; x += 4) {
      var f = x / W;
      var dinhN = Math.pow(Math.abs(Math.sin(f * Math.PI * (2.2 + seed % 3) + seed)), 2.5);
      var y = day - cao(f) * (0.35 + 0.7 * fbm(f * 6, seed, seed) + 0.55 * dinhN);
      dinh.push([x, y]);
      g.lineTo(x, y);
    }
    g.lineTo(W + 4, H + 2);
    g.closePath();
    phu(g, mat, mo === undefined ? 1 : mo);
    g.beginPath();
    for (var i = 0; i < dinh.length; i++) {
      if (i) g.lineTo(dinh[i][0], dinh[i][1]);
      else g.moveTo(dinh[i][0], dinh[i][1]);
    }
    net(g, vien, Math.max(1.2, H * 0.0026));
  }

  /** Khóm tre: thân vàng có đốt, lá thuôn bạc / vàng. */
  function veTre(g, P, x0, y0, len, ang, day, rand, m) {
    var dx = Math.cos(ang);
    var dy = Math.sin(ang);
    var so = 5 + Math.floor(rand() * 2);
    var cong = (rand() - 0.5) * 0.12;
    var pts = [];
    for (var i = 0; i <= so; i++) {
      var f = i / so;
      var a = ang + cong * f;
      pts.push([x0 + Math.cos(a) * len * f, y0 + Math.sin(a) * len * f]);
    }
    for (i = 0; i < so; i++) {
      g.beginPath();
      g.moveTo(pts[i][0], pts[i][1]);
      g.lineTo(pts[i + 1][0], pts[i + 1][1]);
      net(g, P.vang, day * (1 - i / so * 0.35));
      net(g, 'rgba(90, 50, 10, .35)', day * 0.25 * (1 - i / so * 0.35));
    }
    for (i = 1; i < so; i++) {
      var nx = -dy;
      var ny = dx;
      var dd = day * 0.62;
      g.beginPath();
      g.moveTo(pts[i][0] - nx * dd, pts[i][1] - ny * dd);
      g.lineTo(pts[i][0] + nx * dd, pts[i][1] + ny * dd);
      net(g, DEN, Math.max(1.4, day * 0.2));
      g.beginPath();
      g.moveTo(pts[i][0] - nx * dd - dx * day * 0.25, pts[i][1] - ny * dd - dy * day * 0.25);
      g.lineTo(pts[i][0] + nx * dd - dx * day * 0.25, pts[i][1] + ny * dd - dy * day * 0.25);
      net(g, 'rgba(255, 236, 190, .6)', Math.max(0.8, day * 0.1));
      // lá ở đốt trên
      if (i >= so - 3) {
        var soLa = 2 + Math.floor(rand() * 3);
        for (var j = 0; j < soLa; j++) {
          var al = ang + (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 1.1);
          laTre(g, P, pts[i][0], pts[i][1], al, m * (0.07 + rand() * 0.05), rand() < 0.55 ? P.bac : P.vang);
        }
      }
    }
  }

  function laTre(g, P, x, y, a, L, mat) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(L * 0.3, -L * 0.11, L, L * 0.02);
    g.quadraticCurveTo(L * 0.3, L * 0.1, 0, 0);
    g.closePath();
    phu(g, mat);
    g.beginPath();
    g.moveTo(L * 0.02, 0);
    g.lineTo(L * 0.92, L * 0.015);
    g.restore();
    net(g, 'rgba(40, 20, 6, .7)', Math.max(0.7, L * 0.012));
  }

  function canhHoa(g, len, wid) {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(wid, -len * 0.15, wid * 0.95, -len * 0.7, 0, -len);
    g.bezierCurveTo(-wid * 0.95, -len * 0.7, -wid, -len * 0.15, 0, 0);
    g.closePath();
  }

  /** Hoa sen: gốc (x, y), k = chiều cao hoa, rot nghiêng. */
  function veSen(g, P, x, y, k, rot) {
    var i;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(k, k);
    // cánh sau: son viền vàng
    var sau = [-1.05, -0.55, 0, 0.55, 1.05];
    for (i = 0; i < sau.length; i++) {
      g.save();
      g.rotate(sau[i]);
      canhHoa(g, 0.95 - Math.abs(sau[i]) * 0.12, 0.3);
      g.restore();
      phu(g, P.son);
      net(g, P.vang, Math.max(1, k * 0.012));
    }
    // gương sen
    g.beginPath();
    g.moveTo(-0.17, -0.42);
    g.lineTo(0.17, -0.42);
    g.lineTo(0.11, -0.28);
    g.lineTo(-0.11, -0.28);
    g.closePath();
    phu(g, P.vang);
    // cánh trước: vỏ trứng, chóp ửng son
    var truoc = [-0.78, -0.28, 0.28, 0.78];
    for (i = 0; i < truoc.length; i++) {
      g.save();
      g.rotate(truoc[i]);
      canhHoa(g, 0.78, 0.27);
      g.restore();
      phu(g, P.vo);
      g.save();
      g.rotate(truoc[i]);
      var lg = g.createLinearGradient(0, 0, 0, -0.78);
      lg.addColorStop(0.35, 'rgba(176, 32, 22, 0)');
      lg.addColorStop(1, 'rgba(176, 32, 22, .9)');
      g.fillStyle = lg;
      canhHoa(g, 0.78, 0.27);
      g.fill();
      g.beginPath();
      g.moveTo(0, -0.05);
      g.lineTo(0, -0.62);
      g.restore();
      net(g, P.vang, Math.max(0.6, k * 0.005), 0.7);
      g.save();
      g.rotate(truoc[i]);
      canhHoa(g, 0.78, 0.27);
      g.restore();
      net(g, P.vang, Math.max(1, k * 0.012));
    }
    // đài
    g.beginPath();
    g.ellipse(0, 0.02, 0.2, 0.07, 0, 0, TAU);
    phu(g, P.gian);
    net(g, P.vang, Math.max(1, k * 0.01));
    g.restore();
  }

  /** Nụ sen. */
  function veNu(g, P, x, y, k, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(k, k);
    canhHoa(g, 1, 0.34);
    phu(g, P.son);
    net(g, P.vang, Math.max(1, k * 0.014));
    g.save();
    g.rotate(0.25);
    canhHoa(g, 0.82, 0.22);
    g.restore();
    phu(g, P.vo);
    net(g, P.vang, Math.max(1, k * 0.012));
    g.restore();
  }

  /** Lá sen nhìn chếch (ellipse) gân vàng toả từ rốn lá. */
  function veLaSen(g, P, x, y, rx, ry, rot, mat) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    for (var i = 0; i <= 72; i++) {
      var a = i / 72 * TAU;
      var rr = 1 + 0.035 * Math.sin(a * 9) + 0.025 * Math.sin(a * 5 + 1);
      var px = Math.cos(a) * rx * rr;
      var py = Math.sin(a) * ry * rr;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.closePath();
    g.restore();
    phu(g, mat);
    net(g, P.vang, Math.max(1.4, rx * 0.012));
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    var sh = g.createLinearGradient(0, -ry, 0, ry);
    sh.addColorStop(0, 'rgba(255, 236, 190, .14)');
    sh.addColorStop(1, 'rgba(20, 8, 4, .38)');
    g.fillStyle = sh;
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, TAU);
    g.fill();
    var cx0 = rx * 0.05;
    var cy0 = -ry * 0.12;
    g.beginPath();
    for (i = 0; i < 15; i++) {
      var b = i / 15 * TAU + 0.2;
      g.moveTo(cx0, cy0);
      g.lineTo(Math.cos(b) * rx * 0.94, Math.sin(b) * ry * 0.94);
    }
    g.restore();
    net(g, P.vang, Math.max(0.7, rx * 0.006), 0.85);
  }

  /** Cọng cong vàng. */
  function veCong(g, P, x0, y0, x1, y1, cong, day) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2 + cong, (y0 + y1) / 2, x1, y1);
    net(g, P.vang, day);
    net(g, 'rgba(70, 40, 10, .45)', day * 0.35);
  }

  /** Chuồn chuồn (đầu hướng +x). */
  function veChuon(g, P, x, y, k, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(k, k);
    var canh = [[0.02, -1, 0.55, 0.11, -0.12], [0.02, 1, 0.55, 0.11, 0.12], [-0.1, -1, 0.5, 0.12, 0.18], [-0.1, 1, 0.5, 0.12, -0.18]];
    for (var i = 0; i < canh.length; i++) {
      var C = canh[i];
      g.save();
      g.translate(C[0], 0);
      g.rotate(C[1] * (Math.PI / 2) + C[4]);
      g.beginPath();
      g.ellipse(C[2] / 2, 0, C[2] / 2, C[3] / 2, 0, 0, TAU);
      g.restore();
      phu(g, P.bac, 0.55);
      net(g, P.bac, Math.max(0.8, k * 0.008));
      g.save();
      g.translate(C[0], 0);
      g.rotate(C[1] * (Math.PI / 2) + C[4]);
      g.beginPath();
      g.moveTo(0.02, 0);
      g.lineTo(C[2] * 0.95, 0);
      for (var v = 1; v < 5; v++) {
        g.moveTo(C[2] * v / 5, 0);
        g.lineTo(C[2] * (v / 5 + 0.08), C[3] * 0.4);
        g.moveTo(C[2] * v / 5, 0);
        g.lineTo(C[2] * (v / 5 + 0.08), -C[3] * 0.4);
      }
      g.restore();
      net(g, P.vang, Math.max(0.5, k * 0.004), 0.7);
    }
    // thân
    g.beginPath();
    g.moveTo(0.06, 0);
    g.lineTo(-0.95, 0);
    net(g, P.vang, Math.max(1.5, k * 0.045));
    for (var j = 1; j < 8; j++) {
      g.beginPath();
      g.moveTo(-0.12 - j * 0.11, -0.025);
      g.lineTo(-0.12 - j * 0.11, 0.025);
      net(g, DEN, Math.max(0.6, k * 0.008));
    }
    g.beginPath();
    g.ellipse(0.0, 0, 0.1, 0.05, 0, 0, TAU);
    phu(g, P.son);
    net(g, P.vang, Math.max(0.6, k * 0.006));
    g.beginPath();
    g.arc(0.13, -0.035, 0.04, 0, TAU);
    g.arc(0.13, 0.035, 0.04, 0, TAU);
    phu(g, P.vo);
    g.restore();
  }

  /** Cá chép (đầu hướng +x, dài 1 = k px), uon = độ uốn thân. */
  function veCa(g, P, x, y, k, rot, uon) {
    var i;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(k, k);
    function cot(sv) {
      var hw = sv < 0.28 ? 0.16 * Math.pow(Math.sin(sv / 0.28 * Math.PI / 2), 0.65) : 0.16 * (1 - Math.pow((sv - 0.28) / 0.72, 1.4) * 0.78);
      return [0.5 - sv * 0.85, uon * sv * sv * 0.32, hw];
    }
    // vây đuôi
    var e = cot(1);
    var e2 = cot(0.93);
    var hd = Math.atan2(e[1] - e2[1], e[0] - e2[0]);
    g.save();
    g.translate(e[0], e[1]);
    g.rotate(hd);
    var duoi = [[0.42, -0.3, 0.26, -0.05], [0.42, 0.3, 0.26, 0.05]];
    for (i = 0; i < 2; i++) {
      var D = duoi[i];
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(D[0] * 0.4, D[1] * 0.8, D[0], D[1] * 1.1, D[0] * 1.05, D[1]);
      g.quadraticCurveTo(D[2], D[3] * 2, 0, 0);
      g.closePath();
      phu(g, P.bac, 0.8);
      net(g, P.vang, Math.max(0.8, k * 0.006));
      g.beginPath();
      for (var r = 1; r < 6; r++) {
        g.moveTo(0, 0);
        g.quadraticCurveTo(D[0] * 0.5, D[1] * r / 6 * 0.9, D[0] * (0.7 + r * 0.05), D[1] * (r / 6) * 1.05);
      }
      net(g, P.vang, Math.max(0.5, k * 0.003), 0.8);
    }
    g.restore();
    // vây ngực, vây bụng
    var vay = [[0.28, 1, 0.7], [0.28, -1, -0.7], [0.55, 1, 0.9]];
    for (i = 0; i < vay.length; i++) {
      var c0 = cot(vay[i][0]);
      g.save();
      g.translate(c0[0], c0[1] + c0[2] * vay[i][1] * 0.8);
      g.rotate(Math.PI - vay[i][2] * 0.6);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(0.12, vay[i][1] * 0.18, 0.24, vay[i][1] * 0.14);
      g.quadraticCurveTo(0.14, vay[i][1] * 0.04, 0, 0);
      g.restore();
      phu(g, P.vang, 0.75);
      net(g, P.vang, Math.max(0.6, k * 0.005));
    }
    // thân
    g.beginPath();
    var N = 30;
    for (i = 0; i <= N; i++) {
      var c1 = cot(i / N);
      if (i) g.lineTo(c1[0], c1[1] - c1[2]);
      else g.moveTo(c1[0], c1[1] - c1[2]);
    }
    for (i = N; i >= 0; i--) {
      var c2 = cot(i / N);
      g.lineTo(c2[0], c2[1] + c2[2]);
    }
    g.closePath();
    phu(g, P.son);
    g.save();
    g.clip();
    // đốm vỏ trứng + mảng vàng trên đầu
    var dom = [[0.08, -0.06, 0.11, 0.07], [-0.12, 0.05, 0.09, 0.06], [-0.22, -0.02, 0.06, 0.05]];
    for (i = 0; i < dom.length; i++) {
      var d0 = cot(0.5 - dom[i][0] / 0.85);
      g.beginPath();
      g.ellipse(dom[i][0], d0[1] + dom[i][1], dom[i][2], dom[i][3], 0.3, 0, TAU);
      phu(g, P.vo);
    }
    g.beginPath();
    g.ellipse(0.42, 0, 0.1, 0.13, 0, 0, TAU);
    phu(g, P.vang, 0.85);
    // vảy
    g.beginPath();
    for (var sv = 0.24; sv < 0.95; sv += 0.06) {
      var cc = cot(sv);
      for (var hy = -1; hy <= 1; hy += 0.5) {
        var vx = cc[0];
        var vy = cc[1] + hy * cc[2] * 0.75 + (Math.round(sv / 0.06) % 2) * cc[2] * 0.2;
        g.moveTo(vx - 0.012, vy - 0.035);
        g.quadraticCurveTo(vx - 0.05, vy, vx - 0.012, vy + 0.035);
      }
    }
    net(g, P.vang, Math.max(0.6, k * 0.005), 0.75);
    // bóng bụng
    var sh = g.createLinearGradient(0, -0.16, 0, 0.18);
    sh.addColorStop(0, 'rgba(255, 220, 170, .14)');
    sh.addColorStop(1, 'rgba(30, 6, 4, .35)');
    g.fillStyle = sh;
    g.fillRect(-0.6, -0.4, 1.2, 0.8);
    g.restore();
    // viền thân
    g.beginPath();
    for (i = 0; i <= N; i++) {
      var c3 = cot(i / N);
      if (i) g.lineTo(c3[0], c3[1] - c3[2]);
      else g.moveTo(c3[0], c3[1] - c3[2]);
    }
    for (i = N; i >= 0; i--) {
      var c4 = cot(i / N);
      g.lineTo(c4[0], c4[1] + c4[2]);
    }
    g.closePath();
    net(g, P.vang, Math.max(1, k * 0.008));
    // vây lưng (dải lượn trên lưng)
    g.beginPath();
    for (i = 0; i <= 12; i++) {
      var c5 = cot(0.25 + i / 12 * 0.45);
      var lu = 0.07 * Math.sin(i / 12 * Math.PI);
      if (i) g.lineTo(c5[0], c5[1] - c5[2] - lu);
      else g.moveTo(c5[0], c5[1] - c5[2]);
    }
    net(g, P.vang, Math.max(0.8, k * 0.008));
    // mắt + râu
    g.beginPath();
    g.arc(0.4, -0.06, 0.022, 0, TAU);
    phu(g, DEN);
    net(g, P.vang, Math.max(0.6, k * 0.005));
    g.beginPath();
    g.moveTo(0.49, 0.03);
    g.quadraticCurveTo(0.58, 0.06, 0.6, 0.13);
    g.moveTo(0.49, -0.02);
    g.quadraticCurveTo(0.6, -0.02, 0.64, 0.04);
    net(g, P.vang, Math.max(0.6, k * 0.005));
    g.restore();
  }

  /** Sóng vảy: hàng vòng cung đồng tâm vàng / bạc, hàng dưới chờm hàng trên. y(x01) = mép trên của dải. */
  function veSongVay(g, P, W, H, R, mepTren) {
    var hang = 0;
    for (var y = 0; y < H + R; y += R * 0.5) {
      var lech = (hang % 2) * R;
      for (var x = -R + lech; x < W + R * 2; x += R * 2) {
        if (y < mepTren(x / W)) continue;
        g.beginPath();
        g.arc(x, y, R, Math.PI, TAU);
        g.lineTo(x + R, y + R);
        g.lineTo(x - R, y + R);
        g.closePath();
        phu(g, DEN);
        for (var k = 0; k < 4; k++) {
          g.beginPath();
          g.arc(x, y, R * (0.92 - k * 0.22), Math.PI, TAU);
          net(g, k % 2 ? P.bac : P.vang, Math.max(1, R * 0.075));
        }
      }
      hang++;
    }
  }

  /** Ngọn sóng cuộn ở góc: thân cánh gián kẻ sọc vàng / bạc, đầu cuộn, bọt vỏ trứng. */
  function veSongCuon(g, P, x, y, k, lat, rand) {
    g.save();
    g.translate(x, y);
    g.scale(lat ? -k : k, k);
    function bez(p0, p1, p2, p3, tt) {
      var a = 1 - tt;
      return [a * a * a * p0[0] + 3 * a * a * tt * p1[0] + 3 * a * tt * tt * p2[0] + tt * tt * tt * p3[0],
        a * a * a * p0[1] + 3 * a * a * tt * p1[1] + 3 * a * tt * tt * p2[1] + tt * tt * tt * p3[1]];
    }
    var O = [[0, 0.1], [0.05, -0.6], [0.55, -1.05], [0.95, -0.6]];
    var I = [[0.42, 0.1], [0.38, -0.35], [0.6, -0.6], [0.78, -0.52]];
    var N = 40;
    var i;
    g.beginPath();
    for (i = 0; i <= N; i++) {
      var p = bez(O[0], O[1], O[2], O[3], i / N);
      if (i) g.lineTo(p[0], p[1]);
      else g.moveTo(p[0], p[1]);
    }
    for (i = N; i >= 0; i--) {
      var q = bez(I[0], I[1], I[2], I[3], i / N);
      g.lineTo(q[0], q[1]);
    }
    g.closePath();
    phu(g, P.gian);
    for (var l = 1; l < 7; l++) {
      g.beginPath();
      for (i = 0; i <= N; i++) {
        var a1 = bez(O[0], O[1], O[2], O[3], i / N);
        var b1 = bez(I[0], I[1], I[2], I[3], i / N);
        var px = E.lerp(a1[0], b1[0], l / 7);
        var py = E.lerp(a1[1], b1[1], l / 7);
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      net(g, l % 2 ? P.vang : P.bac, Math.max(1, k * 0.012));
    }
    // viền ngoài
    g.beginPath();
    for (i = 0; i <= N; i++) {
      var o2 = bez(O[0], O[1], O[2], O[3], i / N);
      if (i) g.lineTo(o2[0], o2[1]);
      else g.moveTo(o2[0], o2[1]);
    }
    net(g, P.vang, Math.max(1.4, k * 0.02));
    // đầu cuộn xoắn
    g.beginPath();
    for (var a = 0; a <= TAU * 1.25; a += 0.1) {
      var rr = 0.13 * (1 - a / (TAU * 1.5));
      var xx = 0.86 + Math.cos(a - 0.4) * rr;
      var yy = -0.56 + Math.sin(a - 0.4) * rr;
      if (a === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    net(g, P.vang, Math.max(1.2, k * 0.016));
    // bọt: móng vỏ trứng dọc ngọn
    for (i = 0; i < 16; i++) {
      var tt = 0.45 + i / 16 * 0.55;
      var f = bez(O[0], O[1], O[2], O[3], tt);
      var r = 0.025 + rand() * 0.035;
      g.beginPath();
      g.arc(f[0] + (rand() - 0.3) * 0.06, f[1] - r * 0.6 - rand() * 0.05, r, 0, TAU);
      phu(g, P.vo);
      net(g, P.vang, Math.max(0.6, k * 0.004), 0.8);
    }
    for (i = 0; i < 26; i++) {
      var f2 = bez(O[0], O[1], O[2], O[3], 0.55 + rand() * 0.45);
      g.beginPath();
      g.arc(f2[0] + rand() * 0.25, f2[1] - 0.08 - rand() * 0.25, 0.006 + rand() * 0.014, 0, TAU);
      phu(g, P.vo);
    }
    g.restore();
  }

  /** Rắc bụi vàng quanh một vùng (tâm, bán kính). */
  function racVang(g, cx, cy, R, so, rand) {
    for (var i = 0; i < so; i++) {
      var a = rand() * TAU;
      var r = R * Math.sqrt(rand());
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      var c = VANG_PAL[Math.floor(rand() * VANG_PAL.length)];
      g.fillStyle = rgb(c, 20, (0.3 + rand() * 0.6).toFixed(3));
      var sz = 0.7 + rand() * 1.6;
      g.fillRect(x, y, sz, sz);
    }
  }

  /** Vệt nước: vạch ngang vàng mài, ngắn dài lẫn lộn. */
  function vetNuoc(g, P, x0, x1, y0, y1, so, rand, H) {
    for (var i = 0; i < so; i++) {
      var y = E.lerp(y0, y1, rand());
      var x = E.lerp(x0, x1, rand());
      var L = (x1 - x0) * (0.06 + rand() * 0.2);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + L * 0.5, y - H * 0.004, x + L, y);
      net(g, rand() < 0.6 ? P.vang : P.bac, Math.max(0.8, H * 0.0022), 0.5 + rand() * 0.4);
    }
  }

  /* ════════════════ Ba bức tranh ════════════════ */

  function tranhHac(g, P, W, H, pt, rand) {
    var m = Math.min(W, H);
    var i;
    if (pt) {
      veTrang(g, P, W * 0.78, H * 0.09, H * 0.068, false);
      racVang(g, W * 0.7, H * 0.13, H * 0.2, 500, rand);
      veMay(g, P, W * 0.08, H * 0.235, m * 0.17, false);
      veMay(g, P, W * 0.9, H * 0.2, m * 0.11, true);
      veHac(g, P, W * 0.26, H * 0.15, W * 0.25, -0.3, false);
      veHac(g, P, W * 0.6, H * 0.225, W * 0.14, -0.2, false);
      veNui(g, P, W, H, H * 0.93, function (f) { return H * (0.1 + 0.05 * Math.cos(f * 6)); }, 3, P.bac, P.vang, 0.5);
      veNui(g, P, W, H, H * 0.97, function (f) { return H * (0.09 + 0.05 * Math.abs(f - 0.5)); }, 7, P.gian, P.vang);
      veNui(g, P, W, H, H * 1.01, function (f) { return H * (0.03 + 0.1 * Math.pow(Math.abs(f - 0.5) * 2, 2)); }, 11, DEN, P.vang);
      for (i = 0; i < 4; i++) veTre(g, P, W * (0.02 + i * 0.07), H * 1.01, H * (0.22 + rand() * 0.07), -Math.PI / 2 + 0.08 + (rand() - 0.5) * 0.18, Math.max(3, m * 0.018), rand, m);
      for (i = 0; i < 3; i++) veTre(g, P, W * (0.98 - i * 0.07), H * 1.01, H * (0.16 + rand() * 0.06), -Math.PI / 2 - 0.08 + (rand() - 0.5) * 0.18, Math.max(3, m * 0.016), rand, m);
    } else {
      veTrang(g, P, W * 0.865, H * 0.21, H * 0.15, false);
      racVang(g, W * 0.8, H * 0.2, H * 0.34, 700, rand);
      racVang(g, W * 0.2, H * 0.12, H * 0.3, 300, rand);
      veMay(g, P, W * 0.42, H * 0.1, m * 0.12, false);
      veMay(g, P, W * 0.68, H * 0.33, m * 0.12, true);
      veHac(g, P, W * 0.13, H * 0.3, W * 0.105, -0.3, false);
      veHac(g, P, W * 0.3, H * 0.115, W * 0.07, -0.22, false);
      veNui(g, P, W, H, H * 0.9, function (f) { return H * (0.02 + 0.13 * Math.pow(Math.abs(f - 0.5) * 2, 2.2)); }, 3, P.bac, P.vang, 0.5);
      veNui(g, P, W, H, H * 0.95, function (f) { return H * (0.03 + 0.12 * Math.pow(Math.abs(f - 0.46) * 2, 2)); }, 7, P.gian, P.vang);
      veNui(g, P, W, H, H * 1.01, function (f) { return H * (0.03 + 0.12 * Math.pow(Math.abs(f - 0.5) * 2, 2.2)); }, 11, DEN, P.vang);
      for (i = 0; i < 4; i++) veTre(g, P, W * (0.015 + i * 0.04), H * 1.01, H * (0.5 + rand() * 0.12), -Math.PI / 2 + 0.06 + (rand() - 0.5) * 0.12, Math.max(3, m * 0.017), rand, m);
      for (i = 0; i < 2; i++) veTre(g, P, W * (0.985 - i * 0.04), H * 1.01, H * (0.38 + rand() * 0.08), -Math.PI / 2 - 0.06, Math.max(3, m * 0.015), rand, m);
    }
  }

  function tranhSen(g, P, W, H, pt, rand) {
    var m = Math.min(W, H);
    if (pt) {
      veTrang(g, P, W * 0.22, H * 0.1, H * 0.055, true);
      racVang(g, W * 0.3, H * 0.12, H * 0.16, 360, rand);
      veChuon(g, P, W * 0.66, H * 0.13, W * 0.2, 0.35);
      veChuon(g, P, W * 0.36, H * 0.235, W * 0.14, -0.25);
      vetNuoc(g, P, 0, W, H * 0.9, H * 0.99, 40, rand, H);
      veCong(g, P, W * 0.18, H, W * 0.14, H * 0.8, -W * 0.03, Math.max(2, m * 0.01));
      veCong(g, P, W * 0.42, H, W * 0.36, H * 0.84, W * 0.02, Math.max(2, m * 0.008));
      veCong(g, P, W * 0.8, H, W * 0.82, H * 0.79, W * 0.03, Math.max(2, m * 0.01));
      veLaSen(g, P, W * 0.08, H * 0.93, W * 0.24, H * 0.04, -0.08, P.gian);
      veLaSen(g, P, W * 0.6, H * 0.955, W * 0.26, H * 0.04, 0.05, P.bac);
      veLaSen(g, P, W * 0.95, H * 0.89, W * 0.2, H * 0.035, 0.12, P.gian);
      veSen(g, P, W * 0.14, H * 0.8, W * 0.2, -0.12);
      veNu(g, P, W * 0.36, H * 0.84, W * 0.11, 0.18);
      veSen(g, P, W * 0.82, H * 0.79, W * 0.17, 0.1);
    } else {
      veTrang(g, P, W * 0.075, H * 0.12, H * 0.07, true);
      racVang(g, W * 0.12, H * 0.14, H * 0.22, 380, rand);
      racVang(g, W * 0.86, H * 0.16, H * 0.28, 380, rand);
      veChuon(g, P, W * 0.26, H * 0.12, W * 0.075, 0.25);
      veChuon(g, P, W * 0.8, H * 0.15, W * 0.065, Math.PI + 0.35);
      vetNuoc(g, P, 0, W, H * 0.86, H * 0.99, 50, rand, H);
      veCong(g, P, W * 0.09, H, W * 0.07, H * 0.56, -W * 0.02, Math.max(2, m * 0.01));
      veCong(g, P, W * 0.19, H, W * 0.2, H * 0.68, W * 0.02, Math.max(2, m * 0.008));
      veCong(g, P, W * 0.9, H, W * 0.91, H * 0.6, W * 0.02, Math.max(2, m * 0.01));
      veCong(g, P, W * 0.8, H, W * 0.79, H * 0.72, -W * 0.015, Math.max(2, m * 0.008));
      veLaSen(g, P, W * 0.06, H * 0.82, W * 0.1, H * 0.07, -0.25, P.gian);
      veLaSen(g, P, W * 0.2, H * 0.93, W * 0.14, H * 0.06, 0.05, P.bac);
      veLaSen(g, P, W * 0.95, H * 0.8, W * 0.1, H * 0.065, 0.3, P.bac);
      veLaSen(g, P, W * 0.8, H * 0.94, W * 0.13, H * 0.06, -0.06, P.gian);
      veSen(g, P, W * 0.07, H * 0.56, H * 0.24, -0.1);
      veNu(g, P, W * 0.2, H * 0.68, H * 0.13, 0.15);
      veSen(g, P, W * 0.91, H * 0.6, H * 0.22, 0.12);
      veNu(g, P, W * 0.79, H * 0.72, H * 0.11, -0.2);
    }
  }

  function tranhCa(g, P, W, H, pt, rand) {
    var m = Math.min(W, H);
    function mat(x, y, r) {
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      phu(g, P.son);
      g.beginPath();
      g.arc(x, y, r * 1.08, 0, TAU);
      net(g, P.vang, Math.max(1.2, r * 0.04));
      g.beginPath();
      g.arc(x, y, r * 1.2, 0, TAU);
      net(g, P.vang, Math.max(0.8, r * 0.015), 0.5);
    }
    function gon(x, y, r) {
      for (var k = 1; k <= 3; k++) {
        g.beginPath();
        g.ellipse(x, y, r * k, r * k * 0.32, 0, 0, TAU);
        net(g, k % 2 ? P.vang : P.bac, Math.max(0.8, m * 0.0022), 0.7 - k * 0.12);
      }
    }
    if (pt) {
      mat(W * 0.8, H * 0.09, H * 0.045);
      racVang(g, W * 0.75, H * 0.1, H * 0.14, 300, rand);
      gon(W * 0.3, H * 0.21, W * 0.07);
      gon(W * 0.7, H * 0.25, W * 0.05);
      veCa(g, P, W * 0.3, H * 0.13, W * 0.42, -0.35, 0.5);
      veCa(g, P, W * 0.66, H * 0.22, W * 0.36, Math.PI + 0.28, -0.6);
      veSongVay(g, P, W, H, W * 0.06, function (f) { return H * (0.86 - 0.05 * Math.pow(Math.abs(f - 0.5) * 2, 2)); });
      veSongCuon(g, P, -W * 0.02, H * 0.97, W * 0.42, false, rand);
      veSongCuon(g, P, W * 1.02, H * 0.99, W * 0.36, true, rand);
    } else {
      mat(W * 0.63, H * 0.1, H * 0.065);
      racVang(g, W * 0.6, H * 0.1, H * 0.2, 340, rand);
      gon(W * 0.13, H * 0.22, W * 0.04);
      gon(W * 0.88, H * 0.5, W * 0.035);
      veCa(g, P, W * 0.11, H * 0.36, H * 0.4, -1.05, 0.55);
      veCa(g, P, W * 0.885, H * 0.3, H * 0.34, Math.PI + 0.95, 0.5);
      veSongVay(g, P, W, H, H * 0.055, function (f) { return H * (0.86 - 0.1 * Math.pow(Math.abs(f - 0.5) * 2, 3)); });
      veSongCuon(g, P, -W * 0.01, H * 0.98, H * 0.42, false, rand);
      veSongCuon(g, P, W * 1.01, H * 1.0, H * 0.36, true, rand);
    }
  }

  var VE_TRANH = [tranhHac, tranhSen, tranhCa];

  /** Lá vàng rời cho chuyển cảnh: tứ giác mép xé, vàng lá + nếp nhăn đậm. Trả [mặt trước, mặt sau, mặt loé]. */
  function taoLaRoi(S, rand, vang) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var pts = [];
    var i;
    for (i = 0; i < 16; i++) {
      var f = (i % 4) / 4;
      var canh = Math.floor(i / 4);
      var lui = rand() * S * 0.035;
      var x;
      var y;
      if (canh === 0) { x = f * S; y = lui; }
      else if (canh === 1) { x = S - lui; y = f * S; }
      else if (canh === 2) { x = S - f * S; y = S - lui; }
      else { x = lui; y = S - f * S; }
      pts.push([x, y]);
    }
    g.beginPath();
    for (i = 0; i < pts.length; i++) {
      if (i) g.lineTo(pts[i][0], pts[i][1]);
      else g.moveTo(pts[i][0], pts[i][1]);
    }
    g.closePath();
    g.save();
    g.clip();
    var col = VANG_PAL[Math.floor(rand() * VANG_PAL.length)];
    g.fillStyle = rgb(col, 6);
    g.fillRect(0, 0, S, S);
    g.globalAlpha = 0.45;
    g.drawImage(vang, -rand() * vang.width * 0.5, -rand() * vang.height * 0.5);
    g.globalAlpha = 1;
    // nếp nhăn: mỗi nếp một cặp sáng-tối song song
    for (i = 0; i < 9; i++) {
      var px = rand() * S;
      var py = rand() * S;
      var a = rand() * TAU;
      var L = S * (0.25 + rand() * 0.5);
      var bx = px + Math.cos(a) * L;
      var by = py + Math.sin(a) * L;
      var mx = (px + bx) / 2 + (rand() - 0.5) * S * 0.12;
      var my = (py + by) / 2 + (rand() - 0.5) * S * 0.12;
      var ox = -Math.sin(a) * 1.2;
      var oy = Math.cos(a) * 1.2;
      g.beginPath();
      g.moveTo(px, py);
      g.quadraticCurveTo(mx, my, bx, by);
      g.strokeStyle = 'rgba(255, 238, 190, ' + (0.22 + rand() * 0.2).toFixed(3) + ')';
      g.lineWidth = 0.8 + rand() * 1.2;
      g.stroke();
      g.beginPath();
      g.moveTo(px + ox, py + oy);
      g.quadraticCurveTo(mx + ox, my + oy, bx + ox, by + oy);
      g.strokeStyle = 'rgba(96, 58, 14, ' + (0.3 + rand() * 0.25).toFixed(3) + ')';
      g.lineWidth = 0.8 + rand() * 1;
      g.stroke();
    }
    var lg = g.createLinearGradient(0, 0, S, S);
    lg.addColorStop(0, 'rgba(255, 220, 140, .12)');
    lg.addColorStop(0.5, 'rgba(200, 140, 40, .08)');
    lg.addColorStop(1, 'rgba(110, 60, 8, .32)');
    g.fillStyle = lg;
    g.fillRect(0, 0, S, S);
    g.restore();
    g.beginPath();
    for (i = 0; i < pts.length; i++) {
      if (i) g.lineTo(pts[i][0], pts[i][1]);
      else g.moveTo(pts[i][0], pts[i][1]);
    }
    g.closePath();
    g.strokeStyle = 'rgba(255, 236, 180, .55)';
    g.lineWidth = 1;
    g.stroke();

    function bien(mau) {
      var c2 = E.makeCanvas(S, S);
      var g2 = c2.getContext('2d');
      g2.drawImage(c, 0, 0);
      g2.globalCompositeOperation = 'source-atop';
      g2.fillStyle = mau;
      g2.fillRect(0, 0, S, S);
      return c2;
    }
    var giau = bien('rgba(214, 140, 20, .14)');
    return [giau, bien('rgba(70, 36, 6, .42)'), bien('rgba(255, 250, 228, .55)')];
  }

  function trongVungChu(s, x, y) {
    if (s.portrait) return Math.abs(x - 0.5 * s.w) < 0.44 * s.w && Math.abs(y - 0.5 * s.h) < 0.24 * s.h;
    return Math.abs(x - 0.5 * s.w) < 0.32 * s.w && Math.abs(y - 0.5 * s.h) < 0.3 * s.h;
  }

  /** Hướng vệt mài của mốc thứ n: lẻ trái-trên → phải-dưới, chẵn phải-trên → trái-dưới (dọc đường chéo màn). */
  function huong(s, n) {
    var len = Math.sqrt(s.w * s.w + s.h * s.h);
    var dx = s.w / len * (n % 2 ? 1 : -1);
    var dy = s.h / len;
    return { dx: dx, dy: dy, ax: dx < 0 ? s.w : 0, ay: 0, L: len };
  }

  function quet(q) {
    return -0.12 + 1.42 * E.smooth((q - MAI0) / (MAI1 - MAI0));
  }

  E.define('son-mai', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var j;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;

      // ── chất liệu ──
      var tVang = taoLa(Math.max(14, u * 2.6), rand, VANG_PAL, false);
      var tBac = taoLa(Math.max(14, u * 2.6), rand, BAC_PAL, false);
      var tVo = taoVo(Math.max(5, u * 0.75), rand);
      var tSon = taoMau(128, [112, 18, 12], [170, 34, 22], 31);
      var tGian = taoMau(128, [46, 20, 10], [96, 44, 20], 37);
      var nen = taoNen(W, H);
      var mai = taoMai(W, H, rand);

      // ── ba bức tranh ──
      s.tranh = [];
      s.sang = [];
      s.lap = [];
      var lop = E.makeCanvas(W, H);
      var gl = lop.getContext('2d');
      var P = {
        vang: gl.createPattern(tVang, 'repeat'),
        bac: gl.createPattern(tBac, 'repeat'),
        vo: gl.createPattern(tVo, 'repeat'),
        son: gl.createPattern(tSon, 'repeat'),
        gian: gl.createPattern(tGian, 'repeat'),
        den: DEN
      };
      var HW = Math.max(1, Math.round(W / 2));
      var HH = Math.max(1, Math.round(H / 2));
      for (var k = 0; k < SO_TRANH; k++) {
        gl.setTransform(1, 0, 0, 1, 0, 0);
        gl.globalCompositeOperation = 'source-over';
        gl.globalAlpha = 1;
        gl.clearRect(0, 0, W, H);
        VE_TRANH[k](gl, P, W, H, s.portrait, rand);
        // mài: lấp chất liệu lại chỗ đậm chỗ nhạt
        gl.setTransform(1, 0, 0, 1, 0, 0);
        gl.globalCompositeOperation = 'destination-out';
        gl.drawImage(mai, 0, 0);
        gl.globalCompositeOperation = 'source-over';

        var c = E.makeCanvas(W, H);
        var g = c.getContext('2d');
        g.drawImage(nen, 0, 0);
        // vàng ánh qua lớp sơn: quầng mờ (filter chỉ dùng một lần ở đây)
        g.save();
        g.filter = 'blur(' + Math.max(2, Math.round(u * 0.9)) + 'px)';
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.2;
        g.drawImage(lop, 0, 0);
        g.restore();
        g.drawImage(lop, 0, 0);
        // nước sơn phủ: tối rất nhẹ cho chất liệu chìm vào mặt sơn
        g.fillStyle = 'rgba(16, 6, 4, .08)';
        g.fillRect(0, 0, W, H);
        s.tranh.push(c);

        // lớp tô sáng chất liệu (nửa phân giải) cho vệt bóng sơn
        var sc = E.makeCanvas(HW, HH);
        var gs = sc.getContext('2d');
        gs.drawImage(lop, 0, 0, HW, HH);
        gs.globalCompositeOperation = 'source-atop';
        gs.fillStyle = 'rgba(255, 242, 208, .6)';
        gs.fillRect(0, 0, HW, HH);
        s.sang.push(sc);

        // điểm loé trên vàng (ngoài vùng chữ)
        var anh = gl.getImageData(0, 0, W, H).data;
        var lap = [];
        var thu = 0;
        while (lap.length < (s.portrait ? 22 : 28) && thu++ < 6000) {
          var x = Math.floor(rand() * W);
          var y = Math.floor(rand() * H);
          if (trongVungChu(s, x, y)) continue;
          var p = (y * W + x) * 4;
          if (anh[p + 3] > 200 && anh[p] > 175 && anh[p + 1] > 125 && anh[p + 2] < 140) {
            lap.push({ x: x, y: y, ph: rand() * TAU, sp: 0.7 + rand() * 1.1, r: 0.5 + rand() * 0.7 });
          }
        }
        s.lap.push(lap);
      }
      s.tam = E.makeCanvas(W, H);
      s.tamS = E.makeCanvas(HW, HH);
      s.sao = (function () {
        var R = Math.max(8, Math.round(u * 1.8));
        var c2 = E.makeCanvas(R * 2, R * 2);
        var g2 = c2.getContext('2d');
        var q = g2.createRadialGradient(R, R, 0, R, R, R);
        q.addColorStop(0, 'rgba(255, 252, 235, 1)');
        q.addColorStop(0.12, 'rgba(255, 220, 140, .6)');
        q.addColorStop(0.4, 'rgba(240, 170, 70, .12)');
        q.addColorStop(1, 'rgba(240, 170, 70, 0)');
        g2.fillStyle = q;
        g2.fillRect(0, 0, R * 2, R * 2);
        g2.globalCompositeOperation = 'lighter';
        [[1, 0], [0, 1]].forEach(function (d) {
          var lg = g2.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
          lg.addColorStop(0, 'rgba(255, 240, 200, 0)');
          lg.addColorStop(0.5, 'rgba(255, 246, 220, .9)');
          lg.addColorStop(1, 'rgba(255, 240, 200, 0)');
          g2.fillStyle = lg;
          g2.fillRect(R - d[0] * R - d[1] * R * 0.05, R - d[1] * R - d[0] * R * 0.05,
            d[0] * R * 2 + d[1] * R * 0.1, d[1] * R * 2 + d[0] * R * 0.1);
        });
        return c2;
      })();
      s.bui = E.glow(Math.max(3, u * 0.45), [[0, 'rgba(255, 236, 170, 1)'], [0.35, 'rgba(240, 180, 80, .5)'], [1, 'rgba(240, 180, 80, 0)']]);

      // ── lá vàng chuyển cảnh: lưới phủ kín màn ──
      var L = s.portrait ? w / 11 : w / 20;
      var S = Math.round(L * 1.42);
      s.L = L;
      s.S = S;
      s.laSpr = [];
      for (i = 0; i < 6; i++) s.laSpr.push(taoLaRoi(S, rand, tVang));
      var cols = Math.ceil(w / L) + 1;
      var rows = Math.ceil(h / L) + 1;
      var hu1 = huong(s, 1);
      var hu2 = huong(s, 2);
      var la = [];
      for (j = 0; j < rows; j++) {
        for (i = 0; i < cols; i++) {
          var tx = (i + 0.5) * L - L * 0.5 + (rand() - 0.5) * L * 0.1;
          var ty = (j + 0.5) * L - L * 0.5 + (rand() - 0.5) * L * 0.1;
          var dxc = (tx - w / 2) / (w / 2);
          var dyc = (ty - h / 2) / (h / 2);
          var xa = Math.sqrt(dxc * dxc + dyc * dyc);
          var giu = E.smooth((xa - 1.12) / 0.25) * (rand() < 0.28 ? 1 : 0);
          la.push({
            tx: tx, ty: ty, row: ty / h,
            pr1: ((tx - hu1.ax) * hu1.dx + (ty - hu1.ay) * hu1.dy) / hu1.L,
            pr2: ((tx - hu2.ax) * hu2.dx + (ty - hu2.ay) * hu2.dy) / hu2.L,
            rf: (rand() - 0.5) * 0.14,
            r1: rand(), r2: rand(),
            Df: 0.22 + rand() * 0.08,
            H0: h * (0.22 + rand() * 0.2),
            sway: L * (0.6 + rand() * 1.2) * (rand() < 0.5 ? -1 : 1),
            ph: rand() * TAU,
            spin: (rand() - 0.5) * 3,
            lat: 1 + rand() * 2.5,
            spr: Math.floor(rand() * 6),
            giu: giu * (0.45 + rand() * 0.35)
          });
        }
      }
      s.la = la;
      // lá bay tự do
      var bay = [];
      for (i = 0; i < Math.round(70 * day); i++) {
        bay.push({
          x: rand() * w, t0: rand() * 0.45, vy: h * (1.1 + rand() * 0.7), sz: 0.45 + rand() * 0.45,
          sway: L * (0.8 + rand() * 1.5), f: 4 + rand() * 5, ph: rand() * TAU, spin: (rand() - 0.5) * 6,
          lat: 5 + rand() * 7, spr: Math.floor(rand() * 6), y0: rand() * h * 0.5
        });
      }
      s.bay = bay;
      // bụi vàng bắn ra từ vệt mài
      var tia = [];
      for (i = 0; i < Math.round(170 * day); i++) {
        tia.push({ qs: MAI0 + 0.05 + rand() * (MAI1 - MAI0 - 0.12), p: rand(), v: 0.08 + rand() * 0.3,
          vp: (rand() - 0.5) * 0.25, life: 0.3 + rand() * 0.35, sz: 0.4 + rand() * 0.9 });
      }
      s.tia = tia;
      // vạch xước theo vệt mài
      var xuoc = [];
      for (i = 0; i < 16; i++) xuoc.push({ o: -0.11 * rand(), a: 0.3 + rand() * 0.7, p0: rand() * 0.6, p1: 0.4 + rand() * 0.6 });
      s.xuoc = xuoc;
      // bụi vàng lơ lửng lúc yên (hai bên)
      var lo = [];
      for (i = 0; i < Math.round(30 * day); i++) {
        lo.push({ x: rand(), y: rand(), vx: (rand() - 0.5) * 0.008, vy: -0.004 - rand() * 0.01, ph: rand() * TAU, sp: 0.6 + rand() * 1.4, sz: 0.4 + rand() * 0.8 });
      }
      s.lo = lo;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bur = Math.min(1, s.burst);

      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < HET) {
          dau = i;
          break;
        }
      }
      var nenIdx = (goc + dau) % SO_TRANH;
      ctx.drawImage(s.tranh[nenIdx], 0, 0);

      // ── lúc yên: vệt bóng sơn + điểm loé (tắt khi có chuyển cảnh, bật lại sau HET) ──
      /* Vệt bóng KHÔNG mờ dần vào sau chuyển cảnh (cả mảng sáng bật lên một nấc 8-bit là bài đo giật bắt được) — thay
         vào đó đồng hồ của vệt đếm lại từ HET của mốc gần nhất đã xong: vệt bắt đầu từ NGOÀI mép trái rồi tự trượt vào.
         Trong chuyển cảnh (0.3 → HET) envYen = 0 nên chỗ đồng hồ nhảy không ai thấy. Điểm loé (nhỏ) thì mờ dần vào. */
      var envYen = 1;
      var envLap = 1;
      var nguon = -1;
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 < 0) continue;
        if (q0 < HET) envYen *= E.smooth(1 - q0 / 0.3);
        else {
          nguon = i;
          var bl = E.smooth((q0 - HET) / 1.3);
          envLap *= bl * bl;
        }
      }
      envLap *= envYen;
      var tg;
      if (envYen > 0.001) {
        var since = nguon >= 0 ? (t - drops[nguon] - HET) * CHAM : t;
        var pha = (since % BONG_CK) / BONG_CK;
        var vt = -0.3 + 1.6 * pha;
        var bx0 = 0;
        var by0 = 0;
        var bdx = w;
        var bdy = h * 0.55;
        tg = s.tamS.getContext('2d');
        var HW = s.tamS.width;
        var HH = s.tamS.height;
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(s.sang[nenIdx], 0, 0);
        tg.globalCompositeOperation = 'destination-in';
        var lgB = tg.createLinearGradient(bx0, by0, bdx * HW / w, bdy * HH / h);
        var st0 = Math.max(0, Math.min(1, vt - 0.14));
        var st1 = Math.max(0, Math.min(1, vt));
        var st2 = Math.max(0, Math.min(1, vt + 0.1));
        lgB.addColorStop(st0, 'rgba(0, 0, 0, 0)');
        lgB.addColorStop(st1, 'rgba(0, 0, 0, 1)');
        lgB.addColorStop(st2, 'rgba(0, 0, 0, 0)');
        if (st2 < 1) lgB.addColorStop(1, 'rgba(0, 0, 0, 0)');
        if (st0 > 0) lgB.addColorStop(0, 'rgba(0, 0, 0, 0)');
        tg.fillStyle = lgB;
        tg.fillRect(0, 0, HW, HH);
        tg.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // dải vào / ra khỏi màn thì mờ đi, không hiện cái rụp ở hai đầu chu kỳ
        var vao = E.smooth((vt + 0.15) / 0.2) * E.smooth((1.15 - vt) / 0.2);
        ctx.globalAlpha = 0.62 * envYen * vao;
        ctx.drawImage(s.tamS, 0, 0, w, h);
        // ánh phản chiếu mờ trên mặt sơn đen
        var lgR = ctx.createLinearGradient(0, 0, w, h * 0.55);
        lgR.addColorStop(Math.max(0, Math.min(1, vt - 0.12)), 'rgba(255, 236, 200, 0)');
        lgR.addColorStop(Math.max(0, Math.min(1, vt)), 'rgba(255, 236, 200, .03)');
        lgR.addColorStop(Math.max(0, Math.min(1, vt + 0.08)), 'rgba(255, 236, 200, 0)');
        ctx.globalAlpha = envYen * vao;
        ctx.fillStyle = lgR;
        ctx.fillRect(0, 0, w, h);
        // điểm loé
        var lap = s.lap[nenIdx];
        var Rs = s.sao.width / 2;
        for (i = 0; i < lap.length; i++) {
          var Lp = lap[i];
          var nh = Math.pow(0.5 + 0.5 * Math.sin(t * Lp.sp + Lp.ph), 12);
          var prB = (Lp.x * bdx + Lp.y * bdy) / (bdx * bdx + bdy * bdy);
          var gan = Math.exp(-Math.pow((prB - vt) / 0.06, 2));
          var a = (nh * 0.8 + gan * 0.7) * envLap;
          if (a < 0.02) continue;
          ctx.globalAlpha = Math.min(1, a);
          var rr = Rs * Lp.r * (0.5 + 0.6 * Math.max(nh, gan));
          ctx.drawImage(s.sao, Lp.x - rr, Lp.y - rr, rr * 2, rr * 2);
        }
        ctx.restore();
      }

      // ── chuyển cảnh của từng mốc còn chạy ──
      for (var di = dau; di < drops.length; di++) {
        var q = t - drops[di];
        if (q <= 0) continue;
        this._mot(ctx, s, q, goc + di + 1, bur);
      }

      // ── bụi vàng lơ lửng hai bên ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var Rb = s.bui.width / 2;
      for (i = 0; i < s.lo.length; i++) {
        var B = s.lo[i];
        var x = (((B.x + B.vx * t) % 1.1) + 1.1) % 1.1 - 0.05;
        var y = (((B.y + B.vy * t) % 1.1) + 1.1) % 1.1 - 0.05;
        var X = x * w;
        var Y = y * h;
        var mat = trongVungChu(s, X, Y) ? 0.2 : 1;
        var lp = 0.5 + 0.5 * Math.sin(t * B.sp + B.ph);
        ctx.globalAlpha = (0.15 + 0.45 * lp * lp) * mat;
        var rb = Rb * B.sz;
        ctx.drawImage(s.bui, X - rb, Y - rb, rb * 2, rb * 2);
      }
      ctx.restore();

      // ── nệm tối nhẹ sau chữ + tối bốn góc ──
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * (s.portrait ? 0.32 : 0.36));
      nem.addColorStop(0, 'rgba(8, 4, 4, .28)');
      nem.addColorStop(0.6, 'rgba(8, 4, 4, .1)');
      nem.addColorStop(1, 'rgba(8, 4, 4, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.4, cx, h * 0.5, Math.sqrt(w * w + h * h) * 0.6);
      vig.addColorStop(0, 'rgba(4, 2, 2, 0)');
      vig.addColorStop(1, 'rgba(4, 2, 2, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    },

    /** Một lần "dát vàng – mài sơn" ở q giây (nhịp gốc) sau mốc thứ n. */
    _mot: function (ctx, s, q, n, bur) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var idx = n % SO_TRANH;
      var hu = huong(s, n);
      var chan = n % 2 === 0;
      var f = quet(q);

      // 1. Bức mới lộ sau vệt mài (mép mặt nạ nằm dưới lá còn đục)
      if (f > -0.1) {
        var tg = s.tam.getContext('2d');
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(s.tranh[idx], 0, 0);
        tg.globalCompositeOperation = 'destination-in';
        var lg = tg.createLinearGradient(hu.ax, hu.ay, hu.ax + hu.dx * hu.L, hu.ay + hu.dy * hu.L);
        var a0 = Math.max(0, Math.min(1, f + 0.005));
        var a1 = Math.max(0, Math.min(1, f + 0.045));
        lg.addColorStop(a0, 'rgba(0, 0, 0, 1)');
        lg.addColorStop(a1, 'rgba(0, 0, 0, 0)');
        tg.fillStyle = lg;
        tg.fillRect(0, 0, w, h);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);

        // bức mới còn ướt bóng sau vệt mài
        /* Tắt bằng một "mép khô" trượt theo sau vệt mài (không hạ alpha cả mảng — một nấc 8-bit trên mảng lớn là bài đo
           giật STRICT bắt được). Vùng ướt = giữa mép khô và vệt mài. */
        var kho = -0.45 + 1.9 * E.smooth((q - 0.75) / 1.2);
        var uot = E.smooth((q - MAI0) / 0.15) * bur;
        if (uot > 0.002 && kho < 1) {
          var ts = s.tamS.getContext('2d');
          var HW = s.tamS.width;
          var HH = s.tamS.height;
          ts.globalCompositeOperation = 'copy';
          ts.drawImage(s.sang[idx], 0, 0);
          ts.globalCompositeOperation = 'destination-in';
          var k = HW / w;
          var lg2 = ts.createLinearGradient(hu.ax * k, hu.ay * k, (hu.ax + hu.dx * hu.L) * k, (hu.ay + hu.dy * hu.L) * k);
          var b2 = Math.max(0, Math.min(1, f + 0.01));
          var b1 = Math.max(0, Math.min(b2, f - 0.03));
          var bk1 = Math.max(0, Math.min(b1, kho + 0.18));
          var bk0 = Math.max(0, Math.min(bk1, kho));
          lg2.addColorStop(0, 'rgba(0, 0, 0, 0)');
          lg2.addColorStop(bk0, 'rgba(0, 0, 0, 0)');
          lg2.addColorStop(bk1, 'rgba(0, 0, 0, .55)');
          lg2.addColorStop(b1, 'rgba(0, 0, 0, 1)');
          lg2.addColorStop(b2, 'rgba(0, 0, 0, 0)');
          lg2.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ts.fillStyle = lg2;
          ts.fillRect(0, 0, HW, HH);
          ts.globalCompositeOperation = 'source-over';
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.7 * uot;
          ctx.drawImage(s.tamS, 0, 0, w, h);
          ctx.restore();
        }
      }

      // 2. Lá vàng: bay vào, đáp, lấp lánh, bị mài đi (một phần ở góc được giữ lại)
      var S = s.S;
      var L = s.L;
      var envGiu = E.smooth((2.25 - q) / 0.8);
      var song = q > 0.38 && q < 0.85 ? -0.25 + 1.5 * E.smooth((q - 0.4) / 0.4) : -9;
      ctx.save();
      for (i = 0; i < s.la.length; i++) {
        var A = s.la[i];
        var pr = chan ? A.pr2 : A.pr1;
        var ta = 0.28 + 0.22 * Math.max(0, Math.min(1, A.row)) + 0.16 * Math.max(0, Math.min(1, pr)) + A.r1 * 0.08;
        var p = (q - (ta - A.Df)) / A.Df;
        if (p <= 0) continue;
        var x;
        var y;
        var rot;
        var sx = 1;
        var alpha;
        var loe = 0;
        var sau = false;
        if (p < 1) {
          var e = 1 - Math.pow(1 - p, 2.4);
          var con = 1 - e;
          x = A.tx + A.sway * Math.sin(p * 3.4 + A.ph) * con;
          y = A.ty - A.H0 * con;
          rot = A.rf + A.spin * con * con;
          var lat = A.lat * Math.PI * con;
          var cs = Math.cos(lat);
          sx = Math.max(0.08, Math.abs(cs));
          sau = cs < 0;
          alpha = E.smooth(p / 0.4);
          loe = Math.pow(Math.abs(Math.sin(lat)), 6) * 0.9 * bur;
        } else {
          x = A.tx;
          y = A.ty;
          rot = A.rf;
          alpha = 1;
          // gợn sáng chạy qua tấm vàng + lấp lánh riêng từng lá
          var gs = Math.exp(-Math.pow((pr - song) / 0.09, 2));
          var lp = Math.pow(0.5 + 0.5 * Math.sin(q * 6 + A.ph * 3), 10) * 0.45;
          loe = Math.min(1, gs * 0.75 + lp) * bur;
        }
        // mài
        var mai = E.smooth((f - pr - A.r2 * 0.05) / 0.07);
        var sc = 1;
        if (mai > 0) {
          var giu = A.giu * envGiu;
          alpha *= 1 - mai * (1 - giu);
          sc = 1 - mai * (A.giu > 0 ? 0.5 : 0.2);
          rot += mai * (A.r1 - 0.5) * 1.2;
          if (A.giu > 0) loe = Math.max(loe, Math.pow(0.5 + 0.5 * Math.sin(q * 4.5 + A.ph * 5), 6) * 0.6 * bur * mai);
        }
        if (alpha < 0.01) continue;
        var cr = Math.cos(rot);
        var sr = Math.sin(rot);
        var sz = S * sc;
        ctx.setTransform(cr * sx, sr * sx, -sr, cr, x, y);
        var spr = s.laSpr[A.spr];
        ctx.globalAlpha = alpha;
        ctx.drawImage(sau ? spr[1] : spr[0], -sz / 2, -sz / 2, sz, sz);
        if (loe > 0.02) {
          ctx.globalAlpha = alpha * Math.min(1, loe);
          ctx.drawImage(spr[2], -sz / 2, -sz / 2, sz, sz);
        }
      }
      // lá bay tự do (rơi xuyên màn, tắt trước 1.0)
      var aBay = E.smooth((1.0 - q) / 0.22);
      if (aBay > 0.01) {
        for (i = 0; i < s.bay.length; i++) {
          var Bf = s.bay[i];
          var tb = q - Bf.t0;
          if (tb <= 0) continue;
          var by = -S - Bf.y0 * 0.3 + tb * Bf.vy;
          var bx = Bf.x + Bf.sway * Math.sin(tb * Bf.f + Bf.ph);
          if (by > h + S) continue;
          var lt = tb * Bf.lat + Bf.ph;
          var c2 = Math.cos(lt);
          var r2 = Bf.spin * tb + Bf.ph;
          var cr2 = Math.cos(r2);
          var sr2 = Math.sin(r2);
          var sx2 = Math.max(0.08, Math.abs(c2));
          ctx.setTransform(cr2 * sx2, sr2 * sx2, -sr2, cr2, bx, by);
          var sz2 = S * Bf.sz;
          var sp2 = s.laSpr[Bf.spr];
          var ab = E.smooth(tb / 0.1) * aBay;
          ctx.globalAlpha = ab;
          ctx.drawImage(c2 < 0 ? sp2[1] : sp2[0], -sz2 / 2, -sz2 / 2, sz2, sz2);
          var lb = Math.pow(Math.abs(Math.sin(lt)), 6) * bur;
          if (lb > 0.02) {
            ctx.globalAlpha = ab * lb;
            ctx.drawImage(sp2[2], -sz2 / 2, -sz2 / 2, sz2, sz2);
          }
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.restore();

      // 3. Vệt mài: dải sáng bóng gương rộng + vạch xước + bụi vàng bắn ra
      var bao = E.smooth((q - (MAI0 - 0.04)) / 0.12) * E.smooth((MAI1 + 0.12 - q) / 0.18) * bur;
      if (bao > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(hu.ax + hu.dx * f * hu.L, hu.ay + hu.dy * f * hu.L);
        ctx.rotate(Math.atan2(hu.dy, hu.dx));
        var Lv = hu.L;
        var vg = ctx.createLinearGradient(-Lv * 0.2, 0, Lv * 0.04, 0);
        vg.addColorStop(0, 'rgba(255, 220, 160, 0)');
        vg.addColorStop(0.55, 'rgba(255, 228, 176, ' + (0.16 * bao).toFixed(3) + ')');
        vg.addColorStop(0.8, 'rgba(255, 240, 210, ' + (0.42 * bao).toFixed(3) + ')');
        vg.addColorStop(0.86, 'rgba(255, 250, 236, ' + (0.7 * bao).toFixed(3) + ')');
        vg.addColorStop(0.9, 'rgba(255, 236, 200, ' + (0.28 * bao).toFixed(3) + ')');
        vg.addColorStop(1, 'rgba(255, 220, 160, 0)');
        ctx.fillStyle = vg;
        ctx.fillRect(-Lv * 0.2, -Lv, Lv * 0.24, Lv * 2);
        // vạch xước song song với mép
        for (i = 0; i < s.xuoc.length; i++) {
          var Xc = s.xuoc[i];
          ctx.globalAlpha = 0.22 * bao * Xc.a;
          ctx.fillStyle = 'rgba(255, 244, 220, 1)';
          ctx.fillRect(Xc.o * Lv, -Lv + Xc.p0 * Lv, Math.max(1, u * 0.12), (Xc.p1 - Xc.p0 + 0.4) * Lv);
        }
        ctx.restore();
      }
      if (q > MAI0 && q < MAI1 + 0.8 && bur > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var px = -hu.dy;
        var py = hu.dx;
        var c0 = [[0, 0], [w, 0], [0, h], [w, h]].map(function (Pp) {
          return (Pp[0] - hu.ax) * px + (Pp[1] - hu.ay) * py;
        });
        var pmin = Math.min.apply(null, c0);
        var pmax = Math.max.apply(null, c0);
        var Rb = s.bui.width / 2;
        for (i = 0; i < s.tia.length; i++) {
          var T = s.tia[i];
          var ag = q - T.qs;
          if (ag <= 0 || ag > T.life) continue;
          var fs = quet(T.qs);
          var dl = fs * hu.L + T.v * ag * w;
          var dp = pmin + T.p * (pmax - pmin) + T.vp * ag * w;
          var X = hu.ax + hu.dx * dl + px * dp;
          var Y = hu.ay + hu.dy * dl + py * dp + u * 5 * ag * ag;
          if (X < -u || X > w + u || Y < -u || Y > h + u) continue;
          ctx.globalAlpha = Math.min(1, E.smooth(ag / 0.06) * Math.pow(1 - ag / T.life, 1.5) * bur);
          var rr = Rb * T.sz;
          ctx.drawImage(s.bui, X - rr, Y - rr, rr * 2, rr * 2);
        }
        ctx.restore();
      }
    }
  });
})();
