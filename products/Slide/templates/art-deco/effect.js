/*
 * Mẫu cưới "Gatsby Art Deco" (art-deco) — đợt 10 mẫu 2026-10-27, chủ đề tự chọn: tiệc Gatsby thập niên 1920.
 *
 * Tông: ĐEN TUYỀN + VÀNG KIM loại có ánh (không vàng phẳng: mọi nét vẽ bằng một dải gradient chéo nhiều băng
 * tối–sáng–chói nên chạy dọc nét thấy ánh kim đổi sắc). Chữ ngà vàng, phông Alex Brush (template.css).
 *
 * Nền (dựng sẵn một lần trong layout, 3 bản theo 3 sắc vàng):
 *   - nền đen ấm, hoạ tiết VẢY QUẠT (seigaiha) vàng rất mờ, càng vào giữa càng nhạt hẳn;
 *   - KHUNG KÉP góc bậc thang (nét dày + nét mảnh song song), bốn góc có QUẠT TIA một phần tư;
 *   - trên và dưới khối chữ: QUẠT MẶT TRỜI toả tia nằm trong VÒM BẬC (ziggurat kép), ba vạch ngang dài ngắn so le
 *     kết bằng hình thoi; khổ dọc thêm "chóp cao ốc" — năm vạch đứng vươn lên khung;
 *   - khổ ngang: hai CỘT TRỤ hai bên (khung bậc kép, sọc đứng, quạt nhỏ hai đầu, hình thoi giữa); khổ dọc cạnh hẹp nên
 *     chỉ có vạch đứng mảnh chuỗi hình thoi;
 *   - nét có quầng sáng mờ (blur dựng sẵn).
 * Mỗi khung: ÁNH KIM TRƯỢT dọc các nét (mặt nạ nét × một dải sáng chéo chạy theo t), mấy điểm nút hoa văn loé sao
 * chữ thập, KIM TUYẾN li ti rơi chậm — lá kim xoay nên chỉ loé lúc quay mặt ra phía đèn.
 *
 * CHUYỂN CẢNH = MỐNG MẮT VÀNG + NẮNG BÙNG (user 2026-10-28 chê bản "cửa quạt" chưa ấn tượng — bản cũ đã bỏ):
 *   1. MỐNG MẮT: 11 lá vàng góc cạnh (kiểu lá khẩu máy ảnh, mép bậc thang, viền vát sáng, dải sơn mài đen khắc chỉ)
 *      xoay từ ngoài khung vào, khép lại chỉ còn một hình thoi nhỏ ở tâm.
 *   2. NẮNG BÙNG: từ tâm bung chùm tia mặt trời Art Deco (tia dài/ngắn xen kẽ) vút ra tới mép, hai vòng sóng vàng
 *      loang ra, quầng loé; kim tuyến vàng (lá xoay + hình thoi) bắn tung ra, chậm dần rồi rơi lả tả.
 *   3. Mống mắt BẬT MỞ (ease-out gắt) lộ sắc vàng mới (vàng kim → vàng hồng → vàng sâm banh, xoay vòng); khung hoa
 *      văn TỰ VẼ LẠI: từng nét chạy ra từ điểm đầu với đầu bút loé sáng như bút khắc, nét gần tâm vẽ trước, nét xa sau.
 *      Hướng xoay mống mắt đổi chiều mỗi cảnh.
 *   Mốc (giây sau mốc): khép 0 → DONG 0.35 · kín tới MO0 0.5 · bật mở xong MO1 0.75 · tia NANG0 0.38 → tắt NANG1 0.92 ·
 *   đổi sắc DOI 0.42 (đang kín, hình thoi che lỗ giữa) · vẽ lại VE0 0.7 → VE1 1.7, hoà về nền dựng sẵn tới ~1.85 ·
 *   kim tuyến hết ở ~2.45. Chữ cảnh mới hiện ở 0.72 × DROP ≈ 1.01 s — mống mắt đã mở hẳn từ 0.75, tia gần tắt.
 * Cách làm:
 *   - Lá thứ k vẽ trong hệ quay theo pháp tuyến cạnh k của đa giác lỗ (cạnh trong là đường x = a, a = bán kính nội
 *     tiếp). Lá phủ quạt góc của mình + tràn trọn sang quạt kế nên đường cạnh trong kéo dài thành hình chong
 *     chóng. Vẽ k giảm dần (lá k đè lá k+1), rồi vẽ lại lá N−1 xén trong quạt của lá 0 để khép vòng.
 *   - Hoa văn tự vẽ: lúc layout, chạy veHoaVan với một "bút ghi" (GhiNet) thay canvas → ra danh sách nét đa tuyến
 *     (cung đã lấy mẫu, đã nhân phép biến đổi). Lúc vẽ lại: nền trống (đen + vảy) + từng nét vẽ tới độ dài
 *     tiến độ × tổng, hình tô (thoi, bán nguyệt) hiện mờ dần theo tiến độ.
 * ⚠️ Nền + vẽ lại lấy theo mốc MỚI NHẤT đã qua DOI; mốc trước đang vẽ dở thì bị bỏ đúng lúc mống mắt mới kín.
 * ⚠️ Ánh kim trượt + điểm loé dùng mặt nạ nét ĐẦY ĐỦ → phải tắt (mượt) trong lúc vẽ lại, không thì loé ở chỗ chưa vẽ.
 * ⚠️ Lỗ mống mắt lúc kín vẫn lộ một chấm nền — hình thoi ở tâm phải che kín lúc đổi sắc (DOI).
 * ⚠️ GhiNet chỉ hiểu các lệnh veHoaVan đang dùng (save/restore/translate/scale/moveTo/lineTo/arc chiều dương/
 *    closePath/stroke/fill). Thêm lệnh khác (rotate, arc ngược chiều...) vào veHoaVan thì phải dạy GhiNet.
 * ⚠️ CanvasGradient tạo lười trên ctx chính lúc vẽ (cache trong s, s mới mỗi lần đổi cỡ).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var PI = Math.PI;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var SO_LA = 11;       // số lá mống mắt
  var DONG = 0.35;      // mống mắt khép xong
  var MO0 = 0.5;        // bắt đầu bật mở
  var MO1 = 0.75;       // mở hẳn
  var DOI = 0.42;       // đổi sắc nền (đang kín)
  var NANG0 = 0.38;     // tia nắng bắt đầu bung
  var NANG1 = 0.92;     // tia nắng tắt hẳn
  var VE0 = 0.7;        // khung bắt đầu tự vẽ lại
  var VE1 = 1.7;        // vẽ xong
  var HOA = 0.3;        // hoà từ nét vẽ tay sang nền dựng sẵn (có quầng), bắt đầu ở VE1 - 0.15
  var KIM0 = 0.42;      // kim tuyến bắn ra
  var KIM_SONG = 2.03;  // kim tuyến sống chừng ấy giây (hết ở ~2.45)
  var VONG = [10, 17, 26, 37, 50];   // khoảng cách (u) từ cạnh trong lá tới các dải đen khắc chỉ phía ngoài


  /* Ba sắc vàng: tối, giữa, sáng, chói, 'r, g, b' của chói (cho quầng) */
  var SAC = [
    { toi: '#5c3b0f', tam: '#b3842f', sang: '#efcc7c', chop: '#fff3cc', rgb: '255, 226, 160' },
    { toi: '#5a2a1d', tam: '#b87158', sang: '#f2c0a2', chop: '#ffeadf', rgb: '255, 206, 184' },
    { toi: '#4f3c1c', tam: '#b89c5e', sang: '#f0dca6', chop: '#fff8e4', rgb: '252, 232, 190' }
  ];
  var SON_MAI = '#0c0906';

  function hexRgb(c) {
    return parseInt(c.slice(1, 3), 16) + ', ' + parseInt(c.slice(3, 5), 16) + ', ' + parseInt(c.slice(5, 7), 16);
  }

  /** Gradient vàng kim loại chéo cả khung: nhiều băng tối–sáng–chói để nét dài thấy ánh đổi dọc thân. */
  function kimLoai(g, W, H, P) {
    var lg = g.createLinearGradient(0, 0, W * 0.75, H);
    var bang = [P.tam, P.sang, P.chop, P.sang, P.tam, P.sang, P.chop, P.tam, P.sang, P.chop, P.sang, P.tam];
    for (var i = 0; i < bang.length; i++) lg.addColorStop(i / (bang.length - 1), bang[i]);
    return lg;
  }

  /** Khung chữ nhật góc bậc thang (n bậc, mỗi bậc st), vẽ path (chưa stroke). */
  function khungBac(g, x0, y0, x1, y1, st, n) {
    var pts = [[0, n]];
    for (var i = 1; i <= n; i++) {
      pts.push([i, n - i + 1]);
      pts.push([i, n - i]);
    }
    var k;
    g.beginPath();
    for (k = 0; k < pts.length; k++) g[k ? 'lineTo' : 'moveTo'](x0 + pts[k][0] * st, y0 + pts[k][1] * st);
    for (k = pts.length - 1; k >= 0; k--) g.lineTo(x1 - pts[k][0] * st, y0 + pts[k][1] * st);
    for (k = 0; k < pts.length; k++) g.lineTo(x1 - pts[k][0] * st, y1 - pts[k][1] * st);
    for (k = pts.length - 1; k >= 0; k--) g.lineTo(x0 + pts[k][0] * st, y1 - pts[k][1] * st);
    g.closePath();
  }

  function thoi(g, x, y, rx, ry, to) {
    g.beginPath();
    g.moveTo(x, y - ry);
    g.lineTo(x + rx, y);
    g.lineTo(x, y + ry);
    g.lineTo(x - rx, y);
    g.closePath();
    if (to) g.fill();
    else g.stroke();
  }

  function vach(g, x0, y0, x1, y1) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }

  /**
   * Quạt mặt trời trong vòm bậc, trục ở (cx, yB), hướng lên (vẽ hướng xuống bằng cách lật toạ độ bên ngoài).
   * k: hệ số cỡ; rong: nửa bề dài vạch ngang; spire: có chóp cao ốc (khổ dọc) — yTren là mép trong khung.
   */
  function veDinh(g, s, cx, yB, k, rong, spire, yTren, L, nut, lat) {
    var u = s.u;
    var i;
    var K = k * u;
    // ba vạch ngang so le
    g.lineWidth = L[0];
    vach(g, cx - rong, yB, cx + rong, yB);
    g.lineWidth = L[2];
    vach(g, cx - rong * 0.86, yB + u * 0.6, cx + rong * 0.86, yB + u * 0.6);
    vach(g, cx - rong * 0.78, yB - u * 0.6, cx - 13 * K - u * 0.6, yB - u * 0.6);
    vach(g, cx + 13 * K + u * 0.6, yB - u * 0.6, cx + rong * 0.78, yB - u * 0.6);
    thoi(g, cx - rong - u * 0.75, yB, u * 0.75, u * 0.45, true);
    thoi(g, cx + rong + u * 0.75, yB, u * 0.75, u * 0.45, true);
    nut(cx - rong - u * 0.75, yB, 0.8);
    nut(cx + rong + u * 0.75, yB, 0.8);
    // vòm bậc kép
    var bac = [[13, 0, 2], [10.5, 2, 4.3], [8, 4.3, 7.2]];
    [0, 0.6].forEach(function (d) {
      g.lineWidth = d ? L[2] : L[1];
      g.beginPath();
      g.moveTo(cx - 13 * K + d * u, yB);
      for (var b = 0; b < bac.length; b++) {
        g.lineTo(cx - bac[b][0] * K + d * u, yB - bac[b][2] * K + d * u);
        if (b < bac.length - 1) g.lineTo(cx - bac[b + 1][0] * K + d * u, yB - bac[b][2] * K + d * u);
      }
      for (b = bac.length - 1; b >= 0; b--) {
        if (b < bac.length - 1) g.lineTo(cx + bac[b + 1][0] * K - d * u, yB - bac[b][2] * K + d * u);
        g.lineTo(cx + bac[b][0] * K - d * u, yB - bac[b][2] * K + d * u);
      }
      g.lineTo(cx + 13 * K - d * u, yB);
      g.stroke();
    });
    for (i = 0; i < 2; i++) {
      var sx = i ? 1 : -1;
      thoi(g, cx + sx * 13 * K, yB - 2 * K, u * 0.42, u * 0.42, true);
      thoi(g, cx + sx * 10.5 * K, yB - 4.3 * K, u * 0.34, u * 0.34, true);
      nut(cx + sx * 13 * K, yB - 2 * K, 0.6);
      nut(cx + sx * 10.5 * K, yB - 4.3 * K, 0.5);
    }
    // quạt mặt trời
    g.beginPath();
    g.arc(cx, yB, 1.6 * K, PI, TAU);
    g.closePath();
    g.fill();
    nut(cx, yB - 0.8 * K, 1.1);
    g.lineWidth = L[2];
    g.beginPath();
    g.arc(cx, yB, 2.3 * K, PI, TAU);
    g.stroke();
    var soTia = 23;
    for (i = 1; i <= soTia; i++) {
      var a = PI + PI * i / (soTia + 1);
      var dai = i % 2 ? 6.0 : 5.0;
      g.lineWidth = i % 2 ? L[1] : L[2];
      vach(g, cx + Math.cos(a) * 2.9 * K, yB + Math.sin(a) * 2.9 * K, cx + Math.cos(a) * dai * K, yB + Math.sin(a) * dai * K);
    }
    g.lineWidth = L[1];
    g.beginPath();
    g.arc(cx, yB, 6.4 * K, PI, TAU);
    g.stroke();
    g.lineWidth = L[2];
    g.beginPath();
    g.arc(cx, yB, 6.85 * K, PI, TAU);
    g.stroke();
    // đỉnh vòm: hình thoi nhỏ — chỉ khi còn chỗ dưới khung (khổ ngang sát khung thì bỏ, kẻo đè nét khung)
    if (yB - 7.2 * K - u * 1.75 > yTren + u * 0.4) {
      thoi(g, cx, yB - 7.2 * K - u * 0.9, u * 0.5, u * 0.75, true);
      nut(cx, yB - 7.2 * K - u * 0.9, 0.9);
    }
    if (spire) {
      // chóp cao ốc: năm vạch đứng vươn lên, dài ngắn bậc thang, đầu là hình thoi
      var y0 = yB - 7.2 * K - u * 2.2;
      for (i = -2; i <= 2; i++) {
        if (!i) continue;
        var x = cx + i * 1.5 * u;
        var y1 = yTren + u * (1.6 + Math.abs(i) * 2.6);
        g.lineWidth = Math.abs(i) === 1 ? L[1] : L[2];
        vach(g, x, y0 + Math.abs(i) * u * 0.8, x, y1);
        thoi(g, x, y1 - u * 0.6, u * 0.32, u * 0.55, true);
      }
      g.lineWidth = L[1];
      vach(g, cx, y0 + u * 0.4, cx, yTren + u * 3.4);
      thoi(g, cx, yTren + u * 2.2, u * 0.55, u * 1.0, true);
      nut(cx, yTren + u * 2.2, 1);
    }
  }

  /** Cột trụ Art Deco (khổ ngang, hai bên khối chữ). */
  function veTru(g, s, xc, yc, H, hw, yTren, L, nut) {
    var u = s.u;
    g.lineWidth = L[1];
    khungBac(g, xc - hw, yc - H, xc + hw, yc + H, u * 0.9, 2);
    g.stroke();
    g.lineWidth = L[2];
    khungBac(g, xc - hw + u * 0.6, yc - H + u * 0.6, xc + hw - u * 0.6, yc + H - u * 0.6, u * 0.9, 2);
    g.stroke();
    for (var m = -1; m <= 1; m += 2) {
      // quạt nhỏ hai đầu trụ (m = -1 đầu trên, hướng lên; m = 1 đầu dưới, hướng xuống)
      var yq = yc + m * (H - u * 4.4);
      g.lineWidth = L[2];
      vach(g, xc - hw + u * 0.6, yq, xc + hw - u * 0.6, yq);
      g.beginPath();
      g.arc(xc, yq, u * 0.8, m < 0 ? PI : 0, m < 0 ? TAU : PI);
      g.closePath();
      g.fill();
      for (var i = 1; i < 8; i++) {
        var a = (m < 0 ? PI : 0) + PI * i / 8;
        vach(g, xc + Math.cos(a) * u * 1.2, yq + Math.sin(a) * u * 1.2, xc + Math.cos(a) * u * (i % 2 ? 2.8 : 2.3), yq + Math.sin(a) * u * (i % 2 ? 2.8 : 2.3));
      }
      g.beginPath();
      g.arc(xc, yq, u * 3.1, m < 0 ? PI : 0, m < 0 ? TAU : PI);
      g.stroke();
      nut(xc, yq + m * u * 0.4, 0.7);
      // sọc đứng
      var ya = yq + m * u * 1.2;
      var yb = yc + m * u * 2.8;
      g.lineWidth = L[1];
      vach(g, xc, ya, xc, yb);
      g.lineWidth = L[2];
      vach(g, xc - u * 1.25, ya, xc - u * 1.25, yb);
      vach(g, xc + u * 1.25, ya, xc + u * 1.25, yb);
      // vạch nối trụ lên khung
      var yk = m < 0 ? yTren : s.h - yTren;
      vach(g, xc, yc + m * H, xc, yk);
      thoi(g, xc, (yc + m * H + yk) / 2, u * 0.4, u * 0.7, true);
      nut(xc, (yc + m * H + yk) / 2, 0.6);
    }
    g.lineWidth = L[1];
    thoi(g, xc, yc, u * 2.2, u * 2.2, false);
    thoi(g, xc, yc, u * 1.1, u * 1.1, true);
    nut(xc, yc, 1.1);
  }

  /** Toàn bộ nét hoa văn (trong suốt ngoài nét). */
  function veHoaVan(g, s, kim, nut) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var cx = w / 2;
    var L = [Math.max(2, u * 0.26), Math.max(1.3, u * 0.15), Math.max(1, u * 0.085)];
    g.strokeStyle = kim;
    g.fillStyle = kim;
    g.lineJoin = 'miter';
    g.lineCap = 'butt';
    var m = u * 2;
    var m2 = m + u * 0.75;
    g.lineWidth = L[0];
    khungBac(g, m, m, w - m, h - m, u * 0.9, 3);
    g.stroke();
    g.lineWidth = L[2];
    khungBac(g, m2, m2, w - m2, h - m2, u * 0.9, 3);
    g.stroke();
    // quạt tia bốn góc
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (c) {
      g.save();
      g.translate(c[0] > 0 ? m2 : w - m2, c[1] > 0 ? m2 : h - m2);
      g.scale(c[0], c[1]);
      g.lineWidth = L[1];
      g.beginPath();
      g.arc(0, 0, u * 4.2, 0, PI / 2);
      g.stroke();
      g.lineWidth = L[2];
      g.beginPath();
      g.arc(0, 0, u * 5.7, 0, PI / 2);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, u * 6.25, 0, PI / 2);
      g.stroke();
      for (var i = 1; i < 10; i++) {
        var a = PI / 2 * i / 10;
        vach(g, Math.cos(a) * u * 4.2, Math.sin(a) * u * 4.2, Math.cos(a) * u * (i % 2 ? 5.7 : 5.1), Math.sin(a) * u * (i % 2 ? 5.7 : 5.1));
      }
      thoi(g, u * 5.4, u * 5.4, u * 0.45, u * 0.45, true);
      g.restore();
      nut(c[0] > 0 ? m2 + u * 5.4 : w - m2 - u * 5.4, c[1] > 0 ? m2 + u * 5.4 : h - m2 - u * 5.4, 0.7);
    });
    // đỉnh và đế (đế = đỉnh lật dọc)
    var yB = s.portrait ? h * 0.255 : h * 0.2;
    var k = s.portrait ? Math.min(2.2, (w / 2 - m2 - u * 3) / (13 * u)) : 1;
    var rong = s.portrait ? w * 0.4 : w * 0.32;
    for (var lat = 0; lat < 2; lat++) {
      g.save();
      if (lat) {
        g.translate(0, h);
        g.scale(1, -1);
      }
      veDinh(g, s, cx, yB, k, rong, s.portrait, m2, L, lat ? function (x, y, r) { nut(x, h - y, r); } : nut);
      g.restore();
    }
    if (!s.portrait) {
      veTru(g, s, w * 0.105, h / 2, h * 0.235, u * 4.5, m2, L, nut);
      veTru(g, s, w * 0.895, h / 2, h * 0.235, u * 4.5, m2, L, nut);
    } else {
      // cạnh dọc hẹp: vạch đứng mảnh, chuỗi hình thoi
      [m2 + u * 1.4, w - m2 - u * 1.4].forEach(function (x) {
        g.lineWidth = L[2];
        vach(g, x, h * 0.33, x, h * 0.67);
        [0.33, 0.5, 0.67].forEach(function (f) {
          thoi(g, x, h * f, u * 0.4, u * (f === 0.5 ? 1.1 : 0.6), true);
        });
        nut(x, h * 0.5, 0.7);
      });
    }
  }

  /** Hoạ tiết vảy quạt (seigaiha) — chỉ là nét, nền trong suốt; giữa khung nhạt hẳn. */
  function buildVay(s, mau) {
    var w = s.w;
    var h = s.h;
    var r = s.u * 2.4;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.strokeStyle = mau;
    g.lineWidth = Math.max(1, s.u * 0.07);
    var hang = 0;
    for (var y = -r; y < h + r * 2; y += r * 0.5, hang++) {
      for (var x = (hang % 2 ? r : 0) - r * 2; x < w + r * 2; x += r * 2) {
        g.globalCompositeOperation = 'destination-out';
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
        g.globalCompositeOperation = 'source-over';
        for (var q = 1; q <= 3; q++) {
          g.beginPath();
          g.arc(x, y, r * (1 - (q - 1) * 0.3) - g.lineWidth, PI, TAU);
          g.stroke();
        }
      }
    }
    g.globalCompositeOperation = 'destination-out';
    var rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.62);
    rg.addColorStop(0, 'rgba(0, 0, 0, .96)');
    rg.addColorStop(0.45, 'rgba(0, 0, 0, .8)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
    return c;
  }

  /** Một nan quạt: hình quạt hẹp, trục ở (0, HH) của sprite, nằm dọc trục +x. bien = 0 nếp sáng, 1 nếp tối. */

  /** Sao loé chữ thập (quầng + hai vệt sáng). */
  function buildFlare(R, mau) {
    R = Math.max(3, Math.round(R) || 3);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.1, 'rgba(' + mau + ', .7)');
    q.addColorStop(0.35, 'rgba(' + mau + ', .14)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 250, 235, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.035, R - d[1] * R - d[0] * R * 0.035,
        d[0] * R * 2 + d[1] * R * 0.07, d[1] * R * 2 + d[0] * R * 0.07);
    });
    return c;
  }

  /** "Bút ghi": nhận đúng các lệnh veHoaVan dùng, trả về danh sách nét đa tuyến đã nhân phép biến đổi. */
  function GhiNet() {
    this.m = [1, 0, 0, 1, 0, 0];
    this.ngan = [];
    this.cum = [];
    this.sub = null;
    this.duong = [];
    this.lineWidth = 1;
  }
  GhiNet.prototype = {
    diem: function (x, y) {
      var m = this.m;
      return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    },
    save: function () { this.ngan.push([this.m.slice(), this.lineWidth]); },
    restore: function () {
      var v = this.ngan.pop();
      if (v) {
        this.m = v[0];
        this.lineWidth = v[1];
      }
    },
    translate: function (x, y) {
      var m = this.m;
      m[4] += m[0] * x + m[2] * y;
      m[5] += m[1] * x + m[3] * y;
    },
    scale: function (a, b) {
      var m = this.m;
      m[0] *= a;
      m[1] *= a;
      m[2] *= b;
      m[3] *= b;
    },
    beginPath: function () {
      this.cum = [];
      this.sub = null;
    },
    moveTo: function (x, y) {
      this.sub = [this.diem(x, y)];
      this.cum.push(this.sub);
    },
    lineTo: function (x, y) {
      if (!this.sub) this.moveTo(x, y);
      else this.sub.push(this.diem(x, y));
    },
    arc: function (x, y, r, a0, a1) {
      var n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r / 4));
      for (var i = 0; i <= n; i++) {
        var a = a0 + (a1 - a0) * i / n;
        this.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
    },
    closePath: function () {
      if (this.sub && this.sub.length) this.sub.push(this.sub[0].slice());
      this.sub = null;
    },
    stroke: function () { this.ghi(false); },
    fill: function () { this.ghi(true); },
    ghi: function (to) {
      for (var i = 0; i < this.cum.length; i++) {
        var p = this.cum[i];
        if (p.length < 2) continue;
        var tl = [0];
        for (var j = 1; j < p.length; j++) tl.push(tl[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]));
        this.duong.push({ p: p.slice(), tl: tl, L: tl[tl.length - 1], lw: this.lineWidth, to: to });
      }
    }
  };

  /** Vẽ một nét tới độ dài `dai`; trả về toạ độ đầu bút. */
  function veMotPhan(ctx, d, dai) {
    var p = d.p;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (var j = 1; j < p.length; j++) {
      if (d.tl[j] >= dai) {
        var k = (dai - d.tl[j - 1]) / Math.max(1e-6, d.tl[j] - d.tl[j - 1]);
        var x = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * k;
        var y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * k;
        ctx.lineTo(x, y);
        ctx.stroke();
        return [x, y];
      }
      ctx.lineTo(p[j][0], p[j][1]);
    }
    ctx.stroke();
    return p[p.length - 1];
  }

  /** Path một lá mống mắt (hệ quay: pháp tuyến cạnh của lá là +x; cạnh trong x = a). Mép ngoài có 3 bậc. */
  function pathLa(ctx, s, a) {
    var A = PI / SO_LA;
    var Bt = A * 3;               // quạt của lá (±A) + tràn trọn quạt kế (2A)
    var B = s.BIG;
    var u = s.u;
    var dx = Math.cos(Bt);
    var dy = Math.sin(Bt);
    var px = dy;                  // hướng vào thân lá (góc nhỏ hơn)
    var py = -dx;
    var qx = a;
    var qy = a * Math.tan(Bt);
    var bac = [[qx, qy]];
    for (var i = 0; i < 3; i++) {
      qx += dx * u * 2.4;
      qy += dy * u * 2.4;
      bac.push([qx, qy]);
      qx += px * u * 0.85;
      qy += py * u * 0.85;
      bac.push([qx, qy]);
    }
    ctx.beginPath();
    ctx.moveTo(a, -a * Math.tan(A));
    ctx.lineTo(Math.cos(-A) * B, Math.sin(-A) * B);
    ctx.lineTo(qx + dx * B, qy + dy * B);
    for (i = bac.length - 1; i >= 0; i--) ctx.lineTo(bac[i][0], bac[i][1]);
    ctx.closePath();
  }

  function veLa(ctx, s, phi, a, mau, xenLa0) {
    var u = s.u;
    var B = s.BIG;
    var P = SAC[mau];
    ctx.save();
    ctx.rotate(phi);
    if (xenLa0) {
      // chỉ phần lá N−1 đè lên quạt của lá 0 (góc A → 3A trong hệ của lá N−1)
      var A = PI / SO_LA;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(A) * B, Math.sin(A) * B);
      ctx.lineTo(Math.cos(A * 3) * B, Math.sin(A * 3) * B);
      ctx.closePath();
      ctx.clip();
    }
    // bóng đổ của mép lá lên lá bên dưới
    pathLa(ctx, s, a);
    ctx.strokeStyle = 'rgba(0, 0, 0, .5)';
    ctx.lineWidth = u * 1.6;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = s._la[mau];
    ctx.fillRect(a - u, -B, B * 1.2, B * 2);
    ctx.fillStyle = P.chop;
    ctx.fillRect(a, -B, u * 0.32, B * 2);
    ctx.fillStyle = 'rgba(30, 15, 0, .5)';
    ctx.fillRect(a + u * 0.32, -B, u * 0.45, B * 2);
    ctx.fillStyle = SON_MAI;
    ctx.fillRect(a + u * 1.5, -B, u * 2.3, B * 2);
    ctx.fillStyle = P.sang;
    ctx.fillRect(a + u * 2.55, -B, Math.max(1, u * 0.12), B * 2);
    ctx.fillRect(a + u * 4.3, -B, Math.max(1.2, u * 0.16), B * 2);
    ctx.fillStyle = P.tam;
    ctx.fillRect(a + u * 4.85, -B, Math.max(1, u * 0.09), B * 2);
    // các vòng đa giác xa hơn: lúc khép kín ghép thành những vòng chong chóng đồng tâm phủ cả khung
    for (var v = 0; v < VONG.length; v++) {
      var o = a + u * VONG[v];
      ctx.fillStyle = 'rgba(28, 14, 0, .28)';
      ctx.fillRect(o - u * 0.5, -B, u * 0.5, B * 2);
      ctx.fillStyle = SON_MAI;
      ctx.fillRect(o, -B, u * (v % 2 ? 0.9 : 1.6), B * 2);
      ctx.fillStyle = P.sang;
      ctx.fillRect(o - Math.max(1, u * 0.1), -B, Math.max(1, u * 0.1), B * 2);
      ctx.fillRect(o + u * (v % 2 ? 0.9 : 1.6), -B, Math.max(1, u * 0.1), B * 2);
      ctx.fillStyle = 'rgba(255, 244, 214, .16)';
      ctx.fillRect(o + u * (v % 2 ? 1.0 : 1.7), -B, u * 1.2, B * 2);
    }
    ctx.restore();
    ctx.strokeStyle = P.chop;
    ctx.lineWidth = Math.max(1, u * 0.13);
    ctx.stroke();
    ctx.restore();
  }

  E.define('art-deco', {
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

      // ── nét hoa văn: 3 bản theo 3 sắc + mặt nạ sáng cho ánh kim trượt ──
      var nut = [];
      var ghiNut = function (x, y, r) { nut.push({ x: x, y: y, r: r, pha: rand() * TAU, sp: 0.35 + rand() * 0.6 }); };
      var net = SAC.map(function (P, k) {
        var c = E.makeCanvas(W, H);
        var g = c.getContext('2d');
        veHoaVan(g, s, kimLoai(g, W, H, P), k ? function () {} : ghiNut);
        return c;
      });
      s.nut = nut;
      s.netSang = E.makeCanvas(W, H);
      var gs = s.netSang.getContext('2d');
      gs.drawImage(net[0], 0, 0);
      gs.globalCompositeOperation = 'source-in';
      gs.fillStyle = '#fff6dc';
      gs.fillRect(0, 0, W, H);

      // ── danh sách nét để TỰ VẼ LẠI: gần tâm vẽ trước ──
      var ghi = new GhiNet();
      veHoaVan(ghi, s, null, function () {});
      var hd = Math.hypot(w / 2, h / 2);
      s.duong = ghi.duong.filter(function (d) { return d.L > 0.5; });
      s.duong.forEach(function (d) {
        var gx = 0;
        var gy = 0;
        for (var j = 0; j < d.p.length; j++) {
          gx += d.p[j][0];
          gy += d.p[j][1];
        }
        var kc = Math.hypot(gx / d.p.length - w / 2, gy / d.p.length - h / 2) / hd;
        d.bd = Math.min(1, kc) * 0.42 + rand() * 0.03;
      });

      // ── nền trống (đen ấm + vảy quạt) và nền đầy đủ theo từng sắc ──
      s.nenTrong = E.makeCanvas(W, H);
      var gt = s.nenTrong.getContext('2d');
      var bg = gt.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
      bg.addColorStop(0, '#15100a');
      bg.addColorStop(0.55, '#0a0806');
      bg.addColorStop(1, '#030202');
      gt.fillStyle = bg;
      gt.fillRect(0, 0, W, H);
      gt.globalAlpha = 0.22;
      gt.drawImage(buildVay(s, '#b38a4c'), 0, 0);
      gt.globalAlpha = 1;
      s.nen = SAC.map(function (P, k) {
        var c = E.makeCanvas(W, H);
        var g = c.getContext('2d');
        g.drawImage(s.nenTrong, 0, 0);
        g.save();
        g.filter = 'blur(' + Math.max(2, u * 0.55).toFixed(1) + 'px)';
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.5;
        g.drawImage(net[k], 0, 0);
        g.restore();
        g.drawImage(net[k], 0, 0);
        return c;
      });
      s.tam = E.makeCanvas(W, H);

      // ── nệm tối sau chữ + tối bốn góc (gộp một lớp, vẽ sau hạt) ──
      s.phu = E.makeCanvas(W, H);
      var gp = s.phu.getContext('2d');
      gp.save();
      gp.translate(w / 2, h / 2);
      gp.scale(s.portrait ? 1 : 1.25, s.portrait ? 1.15 : 0.82);
      var nem = gp.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * (s.portrait ? 0.3 : 0.36));
      nem.addColorStop(0, 'rgba(5, 3, 2, .58)');
      nem.addColorStop(0.6, 'rgba(5, 3, 2, .26)');
      nem.addColorStop(1, 'rgba(5, 3, 2, 0)');
      gp.fillStyle = nem;
      gp.fillRect(-w, -h, w * 2, h * 2);
      gp.restore();
      var vig = gp.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.56);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(0, 0, 0, .5)');
      gp.fillStyle = vig;
      gp.fillRect(0, 0, W, H);

      // ── mống mắt + nắng bùng ──
      s.HD = hd;
      s.AMAX = hd * 1.03 + u * 2;
      s.AMIN = u * 0.7;
      s.BIG = hd * 3;
      s.quang = E.glow(u * 20, [[0, 'rgba(255, 246, 220, .95)'], [0.2, 'rgba(255, 214, 140, .45)'], [1, 'rgba(240, 180, 90, 0)']]);
      s.loeTo = SAC.map(function (P) { return buildFlare(u * 18, P.rgb); });
      var tia = [];
      for (i = 0; i < 48; i++) tia.push({ dai: i % 2 ? 0.55 + rand() * 0.15 : 0.92 + rand() * 0.25, rong: i % 4 === 0 ? 0.022 : i % 2 ? 0.008 : 0.014 });
      s.tia = tia;
      var bung = [];
      for (i = 0; i < Math.round(130 * day); i++) {
        bung.push({ goc: rand() * TAU, v: 22 + Math.pow(rand(), 0.7) * 95, lf: 2 + rand() * 3, pha: rand() * TAU,
          xoay: 3 + rand() * 6, to: 0.7 + Math.pow(rand(), 2) * 1.8, thoi: rand() < 0.3, nghieng: rand() * PI });
      }
      s.bung = bung;

      // ── điểm loé + kim tuyến ──
      s.loe = SAC.map(function (P) { return buildFlare(u * 2.2, P.rgb); });
      s.mauKim = SAC.map(function (P) { return 'rgb(' + hexRgb(P.sang) + ')'; });
      var hat = [];
      var so = Math.round((s.portrait ? 150 : 170) * day);
      for (i = 0; i < so; i++) {
        hat.push({
          x: rand(), y: rand() * 1.1, sp: 0.012 + rand() * 0.028, lac: 0.4 + rand() * 1.4, lf: 0.3 + rand() * 0.7,
          pha: rand() * TAU, xoay: 1.2 + rand() * 3.2, to: 0.6 + Math.pow(rand(), 2) * 1.6, nghieng: rand() * PI
        });
      }
      s.hat = hat;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var cx = w / 2;
      var cy = h / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var manh = Math.min(1, s.burst);

      // gradient tạo lười trên ctx chính
      if (!s._kim) {
        s._kim = SAC.map(function (P) { return kimLoai(ctx, w, h, P); });
        s._la = SAC.map(function (P) {
          var lg = ctx.createLinearGradient(0, -s.HD, s.HD * 0.7, s.HD);
          [P.tam, P.sang, P.chop, P.sang, P.tam, P.toi, P.tam, P.sang, P.chop, P.sang, P.tam].forEach(function (m, k, a) {
            lg.addColorStop(k / (a.length - 1), m);
          });
          return lg;
        });
        s._tia = SAC.map(function (P) {
          var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, s.HD * 1.2);
          rg.addColorStop(0, 'rgba(255, 252, 238, 1)');
          rg.addColorStop(0.12, 'rgba(' + P.rgb + ', .9)');
          rg.addColorStop(0.5, 'rgba(' + P.rgb + ', .4)');
          rg.addColorStop(1, 'rgba(' + P.rgb + ', 0)');
          return rg;
        });
      }

      /* ── nền theo mốc mới nhất đã qua DOI; đang trong pha vẽ lại thì nền trống + nét vẽ tay ── */
      var moc = -1;
      for (i = 0; i < drops.length; i++) if (t - drops[i] >= DOI) moc = i;
      var cur = (moc < 0 ? goc : goc + moc + 1) % SAC.length;
      var qc = moc < 0 ? 99 : t - drops[moc];
      var an = 0;   // 1 = đang vẽ lại (tắt ánh kim trượt / điểm loé)
      if (qc < VE1 - 0.15 + HOA) {
        an = 1 - E.smooth((qc - (VE1 - 0.15)) / HOA);
        ctx.drawImage(s.nenTrong, 0, 0);
        var P0 = (qc - VE0) / (VE1 - VE0);
        if (P0 > 0) {
          var dsDau = [];
          ctx.save();
          ctx.strokeStyle = s._kim[cur];
          ctx.fillStyle = s._kim[cur];
          ctx.lineJoin = 'miter';
          for (i = 0; i < s.duong.length; i++) {
            var d = s.duong[i];
            var pr = E.smooth((P0 - d.bd) / 0.55);
            if (pr <= 0) continue;
            if (d.to) {
              ctx.globalAlpha = pr;
              ctx.beginPath();
              ctx.moveTo(d.p[0][0], d.p[0][1]);
              for (var j = 1; j < d.p.length; j++) ctx.lineTo(d.p[j][0], d.p[j][1]);
              ctx.fill();
              ctx.globalAlpha = 1;
            } else {
              ctx.lineWidth = d.lw;
              var dau = veMotPhan(ctx, d, pr * d.L);
              // nét ngắn (tia quạt) chạy cùng lúc rất nhiều — đầu bút nhỏ/mờ hơn, kẻo vón thành đám sáng
              if (pr < 1) dsDau.push(dau[0], dau[1], Math.sin(pr * PI) * Math.min(1, d.L / (u * 14)));
            }
          }
          // đầu bút khắc loé sáng
          ctx.globalCompositeOperation = 'lighter';
          var lb = s.loe[cur];
          var Rb = lb.width / 2 * 0.75;
          for (i = 0; i < dsDau.length; i += 3) {
            var kd = dsDau[i + 2];
            if (kd < 0.04) continue;
            ctx.globalAlpha = Math.min(1, 0.25 + kd) * 0.85 * kd;
            var rb = Rb * (0.5 + 0.5 * kd);
            ctx.drawImage(lb, dsDau[i] - rb, dsDau[i + 1] - rb, rb * 2, rb * 2);
          }
          ctx.restore();
        }
        if (an < 1) {
          ctx.globalAlpha = 1 - an;
          ctx.drawImage(s.nen[cur], 0, 0);
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.drawImage(s.nen[cur], 0, 0);
      }

      /* ── ánh kim trượt dọc nét: một dải sáng chéo, mỗi 6.5 s quét một lượt ── */
      var CK = 6.5;
      var f = ((t % CK) / CK) * 1.5 - 0.25;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (an < 0.98) {
        var bd = 0.07;
        var tg = s.tam.getContext('2d');
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(s.netSang, 0, 0);
        tg.globalCompositeOperation = 'destination-in';
        var lg = tg.createLinearGradient((f - bd) * w, (f - bd) * h, (f + bd) * w, (f + bd) * h);
        lg.addColorStop(0, 'rgba(0, 0, 0, 0)');
        lg.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
        lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        tg.fillStyle = lg;
        tg.fillRect(0, 0, w, h);
        tg.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.85 * (1 - an);
        ctx.drawImage(s.tam, 0, 0);

        // điểm nút loé: nhịp riêng thỉnh thoảng loé + loé khi dải ánh kim đi qua
        var d2 = w * w + h * h;
        var fl = s.loe[cur];
        for (i = 0; i < s.nut.length; i++) {
          var nd = s.nut[i];
          var nh = Math.pow(0.5 + 0.5 * Math.sin(t * nd.sp * 1.7 + nd.pha), 12);
          var fp = (nd.x * w + nd.y * h) / d2;
          var qua = Math.exp(-Math.pow((fp - f) / 0.045, 2));
          var a = Math.min(1, nh * 0.85 + qua * 0.9) * (1 - an);
          if (a < 0.02) continue;
          var R = fl.width / 2 * nd.r * (0.45 + 0.6 * a);
          ctx.globalAlpha = a;
          ctx.drawImage(fl, nd.x - R, nd.y - R, R * 2, R * 2);
        }
      }

      // kim tuyến rơi chậm: lá kim xoay, loé lúc quay mặt ra
      var hx = s.portrait ? 0.42 : 0.3;
      var hy = s.portrait ? 0.22 : 0.28;
      var kim = s.loe[cur];
      var Rk = kim.width / 2 * 0.55;
      ctx.fillStyle = s.mauKim[cur];
      for (i = 0; i < s.hat.length; i++) {
        var p = s.hat[i];
        var yy = (p.y + t * p.sp) % 1.1 - 0.05;
        var x = p.x * w + Math.sin(t * p.lf + p.pha) * p.lac * u;
        var y = yy * h;
        var bien = E.smooth(Math.min(yy + 0.05, 1.05 - yy) / 0.08);
        var vung = Math.max(Math.abs(x - cx) / (w * hx), Math.abs(y - cy) / (h * hy));
        var mo = 0.22 + 0.78 * E.smooth((vung - 0.7) / 0.4);
        var mat = Math.abs(Math.cos(t * p.xoay + p.pha));
        var al = bien * mo;
        if (al < 0.02) continue;
        var sz = u * 0.15 * p.to;
        ctx.globalAlpha = al * (0.35 + 0.55 * mat);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.nghieng + t * 0.3);
        ctx.fillRect(-sz * (0.2 + 0.8 * mat), -sz * 0.5, sz * 2 * (0.2 + 0.8 * mat), sz);
        ctx.restore();
        var loe = Math.pow(mat, 14);
        if (loe > 0.05) {
          var rr = Rk * (0.5 + 0.6 * p.to) * loe;
          ctx.globalAlpha = al * loe;
          ctx.drawImage(kim, x - rr, y - rr, rr * 2, rr * 2);
        }
      }
      ctx.restore();

      ctx.drawImage(s.phu, 0, 0);

      /* ── chuyển cảnh của từng mốc: mống mắt → nắng bùng → kim tuyến bắn ── */
      var AMAX = s.AMAX;
      var AMIN = s.AMIN;
      for (var di = 0; di < drops.length; di++) {
        var q = t - drops[di];
        if (q <= 0 || q >= KIM0 + KIM_SONG) continue;
        var gi = goc + di + 1;
        var mau = gi % SAC.length;
        var huong = gi % 2 ? -1 : 1;

        // 1. mống mắt
        if (q < MO1) {
          var kin;      // 0 = mở hẳn, 1 = khép hẳn
          var xoay;
          if (q < DONG) {
            var c1 = E.smooth(q / DONG);
            kin = 1 - Math.pow(1 - c1, 1.6);
            xoay = kin * 1.25;
          } else if (q < MO0) {
            kin = 1;
            xoay = 1.25;
          } else {
            var c2 = (q - MO0) / (MO1 - MO0);
            var mo2 = 1 - Math.pow(1 - c2, 3);   // bật mở: nhanh rồi chậm
            kin = 1 - mo2;
            xoay = 1.25 + mo2 * 0.9;
          }
          if (kin > 0.001) {
            // bán kính lỗ: mở = ngoài khung, khép = chấm nhỏ (nội suy theo log cho mắt thấy khép đều)
            var aR = Math.exp(Math.log(AMAX) + (Math.log(AMIN) - Math.log(AMAX)) * kin);
            var phi0 = xoay + (s.portrait ? PI / 2 : 0);
            ctx.save();
            ctx.translate(cx, cy);
            if (huong < 0) ctx.scale(-1, 1);
            for (var k = SO_LA - 1; k >= 0; k--) veLa(ctx, s, phi0 + k * TAU / SO_LA, aR, mau, false);
            veLa(ctx, s, phi0 + (SO_LA - 1) * TAU / SO_LA, aR, mau, true);
            ctx.restore();
            // hình thoi nhỏ ở tâm che lỗ lúc khép
            var th = E.smooth((u * 5 - aR) / (u * 3));
            if (th > 0.01) {
              var Pm = SAC[mau];
              ctx.save();
              ctx.translate(cx, cy);
              ctx.globalAlpha = th;
              ctx.fillStyle = SON_MAI;
              thoi(ctx, 0, 0, u * 1.7, u * 2.4, true);
              ctx.strokeStyle = Pm.chop;
              ctx.lineWidth = Math.max(1.2, u * 0.2);
              thoi(ctx, 0, 0, u * 1.7, u * 2.4, false);
              ctx.fillStyle = Pm.sang;
              thoi(ctx, 0, 0, u * 0.75, u * 1.1, true);
              ctx.restore();
            }
          }
        }

        // 2. nắng bùng
        if (q > NANG0 && q < NANG1) {
          var tq = q - NANG0;
          var dai = s.HD * 1.15 * (1 - Math.pow(1 - Math.min(1, tq / 0.22), 3));
          var env = E.smooth(tq / 0.14) * E.smooth((NANG1 - q) / 0.32) * (0.55 + 0.45 * manh);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalCompositeOperation = 'lighter';
          ctx.rotate(huong * tq * 0.25);
          ctx.fillStyle = s._tia[mau];
          ctx.globalAlpha = env;
          ctx.beginPath();
          for (i = 0; i < s.tia.length; i++) {
            var tt = s.tia[i];
            var ga = TAU * i / s.tia.length;
            var L = dai * tt.dai;
            ctx.moveTo(Math.cos(ga - tt.rong * 0.15) * u, Math.sin(ga - tt.rong * 0.15) * u);
            ctx.lineTo(Math.cos(ga - tt.rong) * L, Math.sin(ga - tt.rong) * L);
            ctx.lineTo(Math.cos(ga + tt.rong) * L, Math.sin(ga + tt.rong) * L);
            ctx.lineTo(Math.cos(ga + tt.rong * 0.15) * u, Math.sin(ga + tt.rong * 0.15) * u);
            ctx.closePath();
          }
          ctx.fill();
          // hai vòng sóng vàng loang ra
          ctx.strokeStyle = 'rgba(' + SAC[mau].rgb + ', 1)';
          for (var vg = 0; vg < 2; vg++) {
            ctx.globalAlpha = env * (0.55 - vg * 0.2);
            ctx.lineWidth = Math.max(1, u * (0.3 - vg * 0.12));
            ctx.beginPath();
            ctx.arc(0, 0, dai * (0.42 + vg * 0.33), 0, TAU);
            ctx.stroke();
          }
          ctx.rotate(-huong * tq * 0.25);
          var bungLoe = E.smooth((q - NANG0) / 0.12) * Math.exp(-Math.pow((q - 0.5) / 0.09, 2));
          var Rq = s.quang.width / 2 * (0.7 + 0.5 * bungLoe);
          ctx.globalAlpha = env * (0.35 + 0.4 * bungLoe);
          ctx.drawImage(s.quang, -Rq, -Rq, Rq * 2, Rq * 2);
          var lf2 = s.loeTo[mau];
          var Rl = lf2.width / 2 * (0.5 + 0.6 * bungLoe);
          ctx.globalAlpha = Math.min(1, env * (0.3 + bungLoe));
          ctx.drawImage(lf2, -Rl, -Rl, Rl * 2, Rl * 2);
          ctx.restore();
        }

        // 3. kim tuyến bắn ra từ tâm
        var tk = q - KIM0;
        if (tk > 0) {
          var hetK = E.smooth(tk / 0.12) * E.smooth((KIM_SONG - tk) / 0.6);
          if (hetK > 0.01) {
            var keo = 2.3;
            var raDi = (1 - Math.exp(-keo * tk)) / keo;
            var roi = 0.5 * 7 * u * tk * tk;
            var lam = E.smooth((tk - 0.35) / 0.5);   // sau khi chữ hiện: mờ đi ở vùng chữ
            var kb = s.loe[mau];
            var Rkb = kb.width / 2 * 0.6;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = s.mauKim[mau];
            for (i = 0; i < s.bung.length; i++) {
              var b = s.bung[i];
              var bx = cx + Math.cos(b.goc) * b.v * u * raDi + Math.sin(tk * b.lf + b.pha) * u * 0.9 * tk;
              var by = cy + Math.sin(b.goc) * b.v * u * raDi + roi;
              if (bx < -u * 2 || bx > w + u * 2 || by < -u * 2 || by > h + u * 2) continue;
              var vb = Math.max(Math.abs(bx - cx) / (w * hx), Math.abs(by - cy) / (h * hy));
              var mb = 1 - lam * (1 - (0.18 + 0.82 * E.smooth((vb - 0.7) / 0.4)));
              var mt = Math.abs(Math.cos(tk * b.xoay + b.pha));
              var ab = hetK * mb;
              if (ab < 0.02) continue;
              var zb = u * 0.2 * b.to;
              ctx.globalAlpha = ab * (0.45 + 0.55 * mt);
              ctx.save();
              ctx.translate(bx, by);
              ctx.rotate(b.nghieng + tk * b.xoay * 0.4);
              if (b.thoi) {
                ctx.scale(0.25 + 0.75 * mt, 1);
                thoi(ctx, 0, 0, zb * 0.9, zb * 1.5, true);
              } else {
                ctx.fillRect(-zb * (0.2 + 0.8 * mt), -zb * 0.45, zb * 2 * (0.2 + 0.8 * mt), zb * 0.9);
              }
              ctx.restore();
              var lb2 = Math.pow(mt, 10);
              if (lb2 > 0.05) {
                var r2 = Rkb * (0.5 + 0.5 * b.to) * lb2;
                ctx.globalAlpha = ab * lb2;
                ctx.drawImage(kb, bx - r2, by - r2, r2 * 2, r2 * 2);
              }
            }
            ctx.restore();
          }
        }
      }
    }
  });
})();
