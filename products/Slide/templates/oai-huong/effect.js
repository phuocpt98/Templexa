/*
 * Mẫu cưới "Đồng Oải Hương" (oai-huong) — user đặt 2026-10-27 (đợt 3, 10 mẫu): chủ đề tự chọn — đồng hoa Provence.
 * 2026-10-28: user chê chuyển cảnh "đợt gió lướt" chưa ấn tượng → thay bằng ĐÀN BƯỚM TÍM (giữ nguyên nền lúc yên).
 *
 * Tông: trời CHẠNG VẠNG — tím than trên cao, tím mận giữa, hồng đào/mơ sát chân trời; vài ngôi sao đầu hôm và một
 * ngôi SAO HÔM sáng ở góc trên. Một phần ba dưới khung là CÁNH ĐỒNG OẢI HƯƠNG: các luống tím chạy về điểm tụ phối cảnh
 * ở giữa chân trời (dẫn mắt về khối chữ). Chân trời có ngôi nhà đá nhỏ sáng một ô cửa vàng giữa mấy cây bách, phía
 * bên kia một cái cây đơn độc. Mép dưới khung là các bụi oải hương cận cảnh (cọng + chùm hoa tím) lay theo gió.
 * Đom đóm vàng ấm bay lượn, nhấp nháy, giữa các luống.
 *
 * Nền: trời + đồng + bóng nhà/cây dựng SẴN một lần cho mỗi sắc (3 canvas). Đồng vẽ từng điểm ảnh (ImageData):
 * toạ độ luống = (x − điểm tụ) / (khoảng luống × độ sâu) → luống gần to thưa, xa nhỏ dày; luống là gò (giữa sáng mép
 * tối), mặt gò lấm tấm nụ hoa (ô băm theo độ sâu), rãnh giữa luống đất tối pha xanh xám lá oải hương.
 * Lớp "ÁNH" (s.anh, chỉ ngọn gò, tím hồng nhạt) vẽ qua mặt nạ thành vài dải gió nhẹ trôi chậm trên đồng.
 * Bụi cận cảnh lay bằng sóng chạy theo t có pha theo vị trí x (gió lướt qua hàng bụi, không lắc đều cả loạt).
 *
 * CHUYỂN CẢNH = ĐÀN BƯỚM TÍM (mỗi mốc ~200 con × mật độ):
 *   0 – 0.4 s   bướm bung khỏi mặt đồng (mỗi con trễ ≤ 0.18 s), vừa bay lên vừa xoáy — quỹ đạo tính trong toạ độ
 *               ELIP quanh giữa khung: bán kính đi từ chỗ cất cánh → bán kính đỉnh (0.15–1.2), góc quay thêm 1.1–6.3 rad (toả đủ vòng).
 *   0.4 – 0.85  đàn phủ kín khung như một tấm màn sống, cuộn xoáy (mốc lẻ xuôi chiều kim đồng hồ, mốc chẵn ngược).
 *   0.7 →       đàn TOẢ RA: bán kính nhân exp(K·mềm(τ − 0.68)) + trôi lên → giữa khung trống trước ~1.1 s (chữ mới
 *               hiện ở ~1.0 s), bướm bay vút qua mép trên / hai bên, hết hẳn trước ~3 s.
 *   Sắc chạng vạng MỚI loang ra theo MÉP TRONG của đàn đang toả (mặt nạ tròn-elip cùng nhịp exp với bướm), mép rất
 *   mềm (0.5 đơn vị elip) để không thành một đĩa màu loang lổ giữa trời. Một nhúm bướm (BUOM_DAU con) bay về đậu lên ngọn bụi oải hương cận cảnh, vỗ cánh chậm, lặng
 *   dần rồi mờ đi trước TONG_DAU giây.
 *   Cánh: một nửa cánh (cánh trước + cánh sau) vẽ sẵn thành sprite cho mỗi màu (tím nhạt, tím đậm, trắng vàng);
 *   bên trái = lật trục x. Vỗ cánh giả 3D bằng bề ngang × |cos φ|. Thân hướng theo vận tốc (sai phân hai thời điểm).
 *   Mốc lẻ/chẵn chỉ đổi chiều xoáy; sắc của mốc i = dropsGone + i + 1. Hai mốc sát nhau: sắc vẽ chồng theo thứ tự
 *   (nền gốc → sắc mốc 1 → sắc mốc 2), bướm mỗi mốc tự bay phần của nó — không nhảy hình.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — không cộng dồn, không Math.random trong draw (biến thể theo mốc: E.hash2).
 * ⚠️ drawImage với bề ngang ÂM không lật hình (trình duyệt chuẩn hoá hình chữ nhật) — cánh trái phải lật bằng
 *    setTransform (đảo dấu cột x của ma trận).
 * ⚠️ Bướm đậu bám ngọn cọng ĐANG lay: lấy toạ độ ngọn từ s.dinh do veBui ghi trong CÙNG khung — vẽ bướm sau bụi.
 * ⚠️ Mặt nạ ánh dùng gradient LẤY MẪU 33 điểm dừng chứ không kẹp điểm dừng vào 0..1 (kẹp → dải đứt ở mép khung).
 * ⚠️ Bướm bay ngang khối chữ chỉ trong lúc chữ cũ đi / chữ mới chưa hiện; sau 0.85 s chúng mờ hẳn trong vùng chữ.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var SKY = 1.7;        // sau chừng ấy giây sắc mới đã phủ kín khung
  var BAY = 3.2;        // bướm bay (không đậu) hết hẳn trước chừng ấy giây
  var TONG_DAU = 8;     // bướm đậu mờ hẳn trước chừng ấy giây
  var K_TOA = 3.4;      // nhịp toả ra của đàn (exp)
  var T_TOA = 0.68;     // đàn bắt đầu toả ở giây này (tính từ lúc con bướm cất cánh)
  var SO_BUOM = 200;    // số bướm mỗi mốc (nhân mật độ)
  var BUOM_DAU = 9;     // số bướm bay về đậu trên hoa
  var MAU_ANH = 33;     // số điểm dừng lấy mẫu của gradient mặt nạ ánh

  /* Ba sắc chạng vạng: [đỉnh trời, giữa, thấp, chân trời, quầng 'r, g, b', sương đồng 'r, g, b'] */
  var SAC = [
    ['#160d33', '#36205e', '#7d4580', '#eea08e', '255, 176, 148', '236, 164, 160'],
    ['#100e33', '#2b2462', '#664c98', '#e29cbc', '246, 186, 222', '214, 160, 214'],
    ['#190d2c', '#43204f', '#9b4d6c', '#f4ad7a', '255, 198, 140', '240, 170, 140']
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

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /**
   * Cánh đồng (ImageData từng điểm ảnh) + lớp ánh ngọn gò. W × FH, y = 0 là chân trời.
   * VX: điểm tụ; S: khoảng cách hai luống ở mép dưới khung.
   */
  function buildField(W, FH, VX, S, u) {
    var dong = E.makeCanvas(W, FH);
    var anh = E.makeCanvas(W, FH);
    var g1 = dong.getContext('2d');
    var g2 = anh.getContext('2d');
    var im1 = g1.createImageData(W, FH);
    var im2 = g2.createImageData(W, FH);
    var d1 = im1.data;
    var d2 = im2.data;
    var NUA = 0.33; // nửa bề rộng gò (theo khoảng luống)
    for (var j = 0; j < FH; j++) {
      var z = (j + 0.5) / FH;                 // 0 chân trời .. 1 mép dưới
      var rowPx = S * z;                      // khoảng luống (điểm ảnh) ở độ sâu này
      var cs = Math.max(1, u * 0.42 * Math.pow(z, 1.1)); // cỡ một nụ hoa
      var cw = Math.max(1, cs * 0.75);
      var ch = Math.max(1, cs * 1.25);
      var suong = Math.pow(1 - z, 3.2) * 0.8;  // sương xa chân trời
      var toi = 1.1 - 0.58 * z * z;              // đất gần chìm trong bóng chạng vạng
      var cy1 = Math.floor(j / ch);
      var cy2 = Math.floor(j / (ch * 0.5));
      for (var i = 0; i < W; i++) {
        var x = i + 0.5;
        var r = (x - VX) / (rowPx + 1e-6);
        var fr = Math.abs(r - Math.round(r));  // 0 = giữa gò, 0.5 = giữa rãnh
        // bề ngang THẬT của luống là khoảng cách VUÔNG GÓC với luống — luống hai bên chạy gần nằm ngang nên mỏng hơn
        // nhiều so với rowPx; tính theo rowPx thì hai bên chân trời gợn vân cung (moiré)
        var rs = r * S;
        var vuong = rowPx * FH / Math.sqrt(FH * FH + rs * rs);
        var mo = clamp01((12 - vuong * NUA * 2) / 9); // luống quá mảnh thì trộn về trung bình (khỏi răng cưa)
        var phu = E.smooth((NUA - fr) * vuong / 1.4 + 0.5);
        var go = Math.sqrt(clamp01(1 - (fr / NUA) * (fr / NUA)));
        phu = phu + (NUA * 2 - phu) * mo;
        go = go + (0.66 - go) * mo;
        // nụ hoa: hai tầng ô băm (ô lệch theo số luống để luống cạnh nhau không lặp mẫu)
        var lu = Math.round(r);
        var n = 0.62 * E.hash2(Math.floor(x / cw) + lu * 7919, cy1) + 0.38 * E.hash2(Math.floor(x / (cw * 0.5)) + 31, cy2 + lu * 131);
        n = n + (0.5 - n) * mo;
        var k = go * (0.5 + 0.5 * n);
        // tím: bóng gò → ngọn gò; nụ sáng nhất ngả tím hồng
        var lr = 52 + (138 - 52) * k;
        var lg = 32 + (98 - 32) * k;
        var lb = 92 + (190 - 92) * k;
        if (n > 0.78 && go > 0.45) {
          var sa = (n - 0.78) / 0.22 * go;
          lr += (206 - lr) * sa * 0.7;
          lg += (168 - lg) * sa * 0.7;
          lb += (240 - lb) * sa * 0.7;
        }
        // rãnh: đất tím than pha xanh xám lá oải hương sát chân gò
        var la = clamp01(1 - (fr - NUA) / 0.1) * 0.6 * (0.5 + 0.5 * n);
        var fr2 = 26 + (50 - 26) * la;
        var fg = 22 + (62 - 22) * la;
        var fb = 34 + (62 - 34) * la;
        var R = fr2 + (lr - fr2) * phu;
        var G = fg + (lg - fg) * phu;
        var B = fb + (lb - fb) * phu;
        R = R * toi + (166 - R * toi) * suong;
        G = G * toi + (116 - G * toi) * suong;
        B = B * toi + (192 - B * toi) * suong;
        var p = (j * W + i) * 4;
        d1[p] = R;
        d1[p + 1] = G;
        d1[p + 2] = B;
        d1[p + 3] = 255;
        d2[p] = 236;
        d2[p + 1] = 200;
        d2[p + 2] = 255;
        d2[p + 3] = 255 * phu * go * (0.35 + 0.65 * n) * (0.45 + 0.55 * z);
      }
    }
    g1.putImageData(im1, 0, 0);
    g2.putImageData(im2, 0, 0);
    return { dong: dong, anh: anh };
  }

  /** Bóng nhà đá + cây bách + cây đơn độc + hàng bụi xa trên chân trời (trong suốt, dùng chung cho 3 sắc). */
  function buildSilhouette(W, H, HZ, u, portrait, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var MAU = 'rgba(24, 14, 40, .96)';
    g.fillStyle = MAU;
    // hàng bụi / cây thấp xa xa chạy dọc chân trời
    g.beginPath();
    g.moveTo(0, HZ + 1);
    for (var x = 0; x <= W; x += 2) {
      var cao = u * (0.25 + 1.3 * Math.pow(fbm(x / W * 22, 1.5, 41), 1.8));
      g.lineTo(x, HZ - cao);
    }
    g.lineTo(W, HZ + 1);
    g.fill();
    // ngôi nhà đá + mấy cây bách (bên trái)
    var nx = W * (portrait ? 0.15 : 0.12);
    var nw = u * 3.4;
    var nh = u * 1.7;
    g.fillRect(nx - nw / 2, HZ - nh, nw, nh + 1);
    g.beginPath();
    g.moveTo(nx - nw / 2 - u * 0.3, HZ - nh);
    g.lineTo(nx - nw * 0.1, HZ - nh - u * 1.2);
    g.lineTo(nx + nw / 2 + u * 0.3, HZ - nh);
    g.fill();
    g.fillRect(nx + nw * 0.18, HZ - nh - u * 1.05, u * 0.4, u * 0.7); // ống khói
    // chái thấp bên cạnh
    g.beginPath();
    g.moveTo(nx + nw / 2, HZ - nh * 0.62);
    g.lineTo(nx + nw / 2 + u * 1.6, HZ - nh * 0.5);
    g.lineTo(nx + nw / 2 + u * 1.6, HZ + 1);
    g.lineTo(nx + nw / 2, HZ + 1);
    g.fill();
    var bach = [[-3.4, 6.2], [-2.5, 4.6], [3.9, 5.2], [-4.3, 3.6]];
    bach.forEach(function (b) {
      var bx = nx + b[0] * u;
      var bh = b[1] * u;
      var bw = u * 0.62;
      g.beginPath();
      g.moveTo(bx, HZ - bh);
      g.bezierCurveTo(bx + bw * 0.9, HZ - bh * 0.62, bx + bw * 0.8, HZ - bh * 0.15, bx + bw * 0.25, HZ + 1);
      g.lineTo(bx - bw * 0.25, HZ + 1);
      g.bezierCurveTo(bx - bw * 0.8, HZ - bh * 0.15, bx - bw * 0.9, HZ - bh * 0.62, bx, HZ - bh);
      g.fill();
    });
    // ô cửa sổ sáng vàng
    var cua = { x: nx - nw * 0.22, y: HZ - nh * 0.62, w: u * 0.5, h: u * 0.62 };
    g.fillStyle = 'rgba(255, 206, 128, 1)';
    g.fillRect(cua.x, cua.y, cua.w, cua.h);
    g.fillStyle = MAU;
    g.fillRect(cua.x + cua.w / 2 - 0.5, cua.y, 1, cua.h);
    // cây đơn độc (bên phải): thân hơi nghiêng + tán là chùm đốm tròn
    var tx = W * (portrait ? 0.83 : 0.86);
    var th = u * (portrait ? 7.5 : 8.5);
    g.fillStyle = MAU;
    g.beginPath();
    g.moveTo(tx - u * 0.35, HZ + 1);
    g.quadraticCurveTo(tx - u * 0.1, HZ - th * 0.3, tx + u * 0.3, HZ - th * 0.55);
    g.lineTo(tx + u * 0.55, HZ - th * 0.52);
    g.quadraticCurveTo(tx + u * 0.2, HZ - th * 0.3, tx + u * 0.35, HZ + 1);
    g.fill();
    for (var k = 0; k < 70; k++) {
      var a = rand() * TAU;
      var rr = Math.sqrt(rand());
      var cx = tx + u * 0.3 + Math.cos(a) * rr * u * 4.4;
      var cy = HZ - th * 0.72 + Math.sin(a) * rr * u * 2.3;
      g.beginPath();
      g.arc(cx, cy, u * (0.45 + rand() * 0.75), 0, TAU);
      g.fill();
    }
    return { c: c, cua: { x: cua.x + cua.w / 2, y: cua.y + cua.h / 2 } };
  }

  /** Một sắc chạng vạng hoàn chỉnh: trời + mây mỏng + sao tĩnh + quầng + bóng chân trời + đồng + sương. */
  function buildScene(W, H, HZ, sac, s) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, HZ);
    troi.addColorStop(0, sac[0]);
    troi.addColorStop(0.4, sac[1]);
    troi.addColorStop(0.78, sac[2]);
    troi.addColorStop(1, sac[3]);
    g.fillStyle = troi;
    g.fillRect(0, 0, W, HZ + 2);
    // sao tĩnh (thưa, nhạt dần xuống chân trời)
    g.globalCompositeOperation = 'lighter';
    g.drawImage(s.saoTinh, 0, 0);
    g.globalCompositeOperation = 'source-over';
    // quầng chân trời: elip dẹt, lệch nhẹ về phía mặt trời vừa lặn
    g.save();
    g.translate(W * 0.42, HZ);
    g.scale(1, 0.3);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) * 0.62);
    qu.addColorStop(0, 'rgba(' + sac[4] + ', .8)');
    qu.addColorStop(0.32, 'rgba(' + sac[4] + ', .3)');
    qu.addColorStop(1, 'rgba(' + sac[4] + ', 0)');
    g.fillStyle = qu;
    g.fillRect(-W * 2, -H * 4, W * 4, H * 4);
    g.restore();
    // dải mây mỏng nằm ngang sát chân trời, mép dưới ánh quầng
    var MW = 220;
    var MH = Math.max(24, Math.round(MW * HZ / W));
    var may = E.makeCanvas(MW, MH);
    var gm = may.getContext('2d');
    var img = gm.createImageData(MW, MH);
    var d = img.data;
    var mt = hex(sac[1]);
    var mq = sac[4].split(',').map(Number);
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var vung = Math.exp(-Math.pow((v - 0.72) / 0.1, 2)) + 0.6 * Math.exp(-Math.pow((v - 0.55) / 0.05, 2));
      if (vung < 0.03) continue;
      for (var i = 0; i < MW; i++) {
        var uu = i / (MW - 1);
        var n = fbm(uu * 3.2, v * 20, 23);
        var dens = clamp01((n - 0.52) / 0.2) * vung;
        if (dens <= 0) continue;
        var p = (j * MW + i) * 4;
        var anh = clamp01((v - 0.5) / 0.32) * 0.75;
        d[p] = mt[0] + (mq[0] - mt[0]) * anh;
        d[p + 1] = mt[1] + (mq[1] - mt[1]) * anh;
        d[p + 2] = mt[2] + (mq[2] - mt[2]) * anh;
        d[p + 3] = Math.min(1, dens * 0.6) * 255;
      }
    }
    gm.putImageData(img, 0, 0);
    g.drawImage(may, 0, 0, W, HZ);
    // đồng + sương sắc trời phủ dải xa
    g.drawImage(s.dong, 0, HZ);
    var FH = H - HZ;
    var su = g.createLinearGradient(0, HZ, 0, HZ + FH * 0.4);
    su.addColorStop(0, 'rgba(' + sac[5] + ', .62)');
    su.addColorStop(0.35, 'rgba(' + sac[5] + ', .16)');
    su.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
    g.fillStyle = su;
    g.fillRect(0, HZ, W, FH * 0.4);
    // bóng nhà / cây trên chân trời
    g.drawImage(s.bong, 0, 0);
    return c;
  }

  function buildStars(W, HZ, rand, so) {
    var c = E.makeCanvas(W, HZ);
    var g = c.getContext('2d');
    for (var i = 0; i < so; i++) {
      var y = Math.pow(rand(), 1.7) * HZ * 0.75;
      var cao = 1 - y / (HZ * 0.75);
      var m = Math.pow(rand(), 4);
      var a = Math.min(1, (0.06 + m * 0.9) * cao);
      g.fillStyle = 'rgba(' + (rand() < 0.3 ? '255, 228, 236' : '246, 242, 255') + ', ' + a.toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(y), 1, 1);
    }
    return c;
  }

  function buildFlare(R, mau) {
    R = Math.max(2, Math.round(R) || 2);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(' + mau + ', .55)');
    q.addColorStop(0.4, 'rgba(' + mau + ', .12)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 246, 250, .8)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.035, R - d[1] * R - d[0] * R * 0.035,
        d[0] * R * 2 + d[1] * R * 0.07, d[1] * R * 2 + d[0] * R * 0.07);
    });
    return c;
  }

  /**
   * Chùm hoa oải hương (đỉnh ở trên): các vòng nụ chồng lên nhau, thưa và to ở dưới, dày và nhỏ dần lên ngọn.
   * pal = [[r,g,b] gốc, [r,g,b] ngọn, [r,g,b] ánh]
   */
  function buildHead(HL, HW, pal, rand) {
    var c = E.makeCanvas(HW, HL);
    var g = c.getContext('2d');
    var cx = HW / 2;
    g.strokeStyle = 'rgba(58, 74, 66, .95)';
    g.lineWidth = Math.max(1, HW * 0.07);
    g.beginPath();
    g.moveTo(cx, HL);
    g.lineTo(cx, HL * 0.06);
    g.stroke();
    var n = 11;
    for (var k = 0; k < n; k++) {
      var p = k / (n - 1);                          // 0 gốc → 1 ngọn
      var yy = HL * (0.93 - 0.84 * Math.pow(p, 0.85));
      var sz = HW * 0.5 * (1 - p * 0.58);
      var col = [0, 1, 2].map(function (q) { return Math.round(pal[0][q] + (pal[1][q] - pal[0][q]) * p); });
      for (var b = -1; b <= 1; b++) {
        var j = 0.85 + rand() * 0.3;
        g.fillStyle = 'rgb(' + Math.round(col[0] * j) + ',' + Math.round(col[1] * j) + ',' + Math.round(col[2] * j) + ')';
        g.beginPath();
        g.ellipse(cx + b * sz * 0.5, yy + (b === 0 ? -sz * 0.25 : 0), sz * 0.42, sz * 0.62, b * 0.35, 0, TAU);
        g.fill();
      }
      // ánh nhỏ phía trên trái mỗi vòng
      g.fillStyle = 'rgba(' + pal[2].join(',') + ', .75)';
      g.beginPath();
      g.ellipse(cx - sz * 0.35, yy - sz * 0.3, sz * 0.18, sz * 0.26, -0.3, 0, TAU);
      g.fill();
    }
    return c;
  }

  /**
   * Nửa đôi cánh bướm (cánh trước + cánh sau) — gốc cánh ở (0, S), cánh xoè sang phải. Canvas S × 2S.
   * pal = [lõi 'r,g,b', giữa, mép]
   */
  function buildWing(S, pal) {
    var c = E.makeCanvas(S, S * 2);
    var g = c.getContext('2d');
    var mau = g.createRadialGradient(0, S, 0, 0, S, S);
    mau.addColorStop(0, 'rgba(' + pal[0] + ', 1)');
    mau.addColorStop(0.5, 'rgba(' + pal[1] + ', .96)');
    mau.addColorStop(0.86, 'rgba(' + pal[2] + ', .92)');
    mau.addColorStop(1, 'rgba(' + pal[2] + ', .8)');
    g.fillStyle = mau;
    g.strokeStyle = 'rgba(255, 244, 255, .7)';
    g.lineWidth = Math.max(0.6, S * 0.035);
    // cánh trước
    g.beginPath();
    g.moveTo(0, S * 0.92);
    g.bezierCurveTo(S * 0.2, S * 0.25, S * 0.72, S * 0.03, S * 0.95, S * 0.2);
    g.bezierCurveTo(S * 1.0, S * 0.52, S * 0.62, S * 0.92, S * 0.04, S * 1.02);
    g.closePath();
    g.fill();
    g.stroke();
    // cánh sau
    g.beginPath();
    g.moveTo(0, S * 1.0);
    g.bezierCurveTo(S * 0.58, S * 0.98, S * 0.86, S * 1.42, S * 0.64, S * 1.7);
    g.bezierCurveTo(S * 0.44, S * 1.94, S * 0.12, S * 1.52, 0, S * 1.14);
    g.closePath();
    g.fill();
    g.stroke();
    // gân mảnh + chấm sáng gần đầu cánh
    g.strokeStyle = 'rgba(' + pal[2] + ', .55)';
    g.lineWidth = Math.max(0.5, S * 0.02);
    g.beginPath();
    g.moveTo(S * 0.03, S * 0.95);
    g.quadraticCurveTo(S * 0.45, S * 0.5, S * 0.86, S * 0.22);
    g.moveTo(S * 0.03, S * 1.06);
    g.quadraticCurveTo(S * 0.42, S * 1.25, S * 0.6, S * 1.62);
    g.stroke();
    g.fillStyle = 'rgba(255, 252, 240, .9)';
    [[0.8, 0.3, 0.05], [0.7, 0.24, 0.035], [0.86, 0.45, 0.03], [0.55, 1.58, 0.04]].forEach(function (d) {
      g.beginPath();
      g.arc(S * d[0], S * d[1], Math.max(0.6, S * d[2]), 0, TAU);
      g.fill();
    });
    return c;
  }

  /** Dốc mềm: ≈ 0 khi x < 0, ≈ x khi x > 0 (đạo hàm liên tục — bướm toả ra không giật). */
  function mem(x) {
    return 0.5 * (x + Math.sqrt(x * x + 0.004));
  }

  /** Mức nằm trong khối chữ (1 trong lõi → 0 ra ngoài 1.3 lần). */
  function vungChu(s, x, y) {
    var k = Math.max(Math.abs(x - s.w / 2) / s.chuX, Math.abs(y - s.h / 2) / s.chuY);
    return E.smooth((1.3 - k) / 0.4);
  }

  E.define('oai-huong', {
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
      var mat = 0.55 + s.density * 0.75;
      var HZ = Math.round(h * (s.portrait ? 0.71 : 0.655));
      s.HZ = HZ;
      s.chuX = w * (s.portrait ? 0.42 : 0.3);
      s.chuY = h * (s.portrait ? 0.22 : 0.28);
      var VX = Math.round(w * 0.5);
      var S = s.portrait ? w * 0.15 : w * 0.105;

      var f = buildField(W, H - HZ, VX, S, u);
      s.dong = f.dong;
      s.anh = f.anh;
      s.saoTinh = buildStars(W, HZ, rand, Math.round(420 * mat));
      var sil = buildSilhouette(W, H, HZ, u * (s.portrait ? 1.35 : 1), s.portrait, rand);
      s.bong = sil.c;
      s.cua = sil.cua;
      s.canh = SAC.map(function (sac) { return buildScene(W, H, HZ, sac, s); });
      s.tam = E.makeCanvas(W, H);
      s.tamAnh = E.makeCanvas(W, H - HZ);

      // sao lấp lánh (ít — trời mới chạng vạng) + một ngôi sao Hôm sáng
      var lon = [];
      var thu = 0;
      while (lon.length < (s.portrait ? 12 : 16) && thu++ < 3000) {
        var x = rand() * w;
        var y = Math.pow(rand(), 1.3) * HZ * 0.62;
        if (vungChu(s, x, y) > 0.05) continue;
        lon.push({ x: x, y: y, pha: rand() * TAU, sp: 0.6 + rand() * 1.3, r: 0.3 + rand() * 0.45 });
      }
      s.lon = lon;
      s.saoHom = { x: w * (s.portrait ? 0.2 : 0.14), y: h * (s.portrait ? 0.14 : 0.17) };
      s.flare = buildFlare(Math.max(10, Math.round(u * 2.4)), '255, 214, 228');
      s.flareHom = buildFlare(Math.max(14, Math.round(u * 4.2)), '255, 226, 196');
      s.anhCua = E.glow(Math.max(6, u * 2.2), [[0, 'rgba(255, 214, 140, .9)'], [0.25, 'rgba(255, 180, 90, .35)'], [1, 'rgba(255, 160, 70, 0)']]);

      // đom đóm: nhà ở trên đồng + sát chân trời, né khối chữ
      var dd = [];
      thu = 0;
      var soDom = Math.round((s.portrait ? 30 : 42) * mat);
      while (dd.length < soDom && thu++ < 5000) {
        var fx = rand() * w;
        var fy = HZ - h * 0.08 + Math.pow(rand(), 0.8) * (h - HZ + h * 0.04);
        if (vungChu(s, fx, fy) > 0.2) continue;
        var sau = clamp01((fy - HZ + h * 0.08) / (h - HZ + h * 0.08));
        dd.push({ x: fx, y: fy, sau: sau, p1: rand() * TAU, p2: rand() * TAU, p3: rand() * TAU, p4: rand() * TAU,
          sp: 0.6 + rand() * 0.8, nhay: 0.7 + rand() * 1.4, ax: u * (1.5 + rand() * 3), ay: u * (0.8 + rand() * 1.6) });
      }
      s.dom = dd;
      s.domSprite = E.glow(Math.max(6, u * 1.5), [[0, 'rgba(255, 252, 220, 1)'], [0.1, 'rgba(255, 236, 140, .95)'],
        [0.3, 'rgba(255, 200, 90, .32)'], [1, 'rgba(255, 170, 60, 0)']]);

      // bụi oải hương cận cảnh: hai lớp (xa nhỏ tối, gần to sáng), mỗi bụi là một chùm cọng xoè
      var HLmax = Math.max(12, Math.ceil(u * (s.portrait ? 6.9 : 5.9)));
      var HWmax = Math.max(4, Math.ceil(HLmax * 0.27));
      s.dau = [
        buildHead(HLmax, HWmax, [[78, 50, 130], [150, 112, 206], [214, 186, 246]], rand),
        buildHead(HLmax, HWmax, [[92, 54, 140], [176, 120, 214], [236, 196, 250]], rand),
        buildHead(HLmax, HWmax, [[50, 34, 92], [104, 76, 158], [160, 136, 206]], rand)
      ];
      function bui(soBui, yGoc, Lmin, Lmax, lop) {
        var ds = [];
        for (var b = 0; b < soBui; b++) {
          var bx = (b + 0.2 + rand() * 0.6) / soBui * (w + u * 6) - u * 3;
          var nc = 5 + Math.floor(rand() * 5);
          var pha = rand() * TAU;
          for (var c = 0; c < nc; c++) {
            var L = (Lmin + rand() * (Lmax - Lmin)) * u;
            ds.push({ x: bx + (rand() - 0.5) * u * 1.2, y: yGoc + rand() * u * 1.2, L: L,
              a0: (rand() - 0.5) * 0.75, pha: pha, pha2: rand() * TAU, flex: L / (Lmax * u) * (0.8 + rand() * 0.4),
              sp: 1.6 + rand() * 1.2, kieu: lop === 0 ? 2 : (rand() < 0.5 ? 0 : 1) });
          }
        }
        return ds;
      }
      var rong = w / u;
      s.lopSau = bui(Math.round(rong / 5.2), h + u * 0.4, s.portrait ? 8 : 6.5, s.portrait ? 12.5 : 10, 0);
      s.lopTruoc = bui(Math.round(rong / 6.5), h + u * 1.8, s.portrait ? 11 : 9, s.portrait ? 17 : 14.5, 1);

      // đàn bướm (thông số gốc; mỗi mốc trộn thêm băm riêng). Mấy con đầu danh sách là bướm bay về đậu.
      s.tamX = w / 2;
      s.tamY = h * 0.47;
      s.RX = w * (s.portrait ? 0.66 : 0.6);
      s.RY = h * (s.portrait ? 0.56 : 0.62);
      var bb = [];
      var soBuom = Math.round(SO_BUOM * mat);
      for (i = 0; i < soBuom; i++) {
        var dauHoa = i < BUOM_DAU;
        bb.push({ x0: 0.02 + rand() * 0.96, y0: 0.08 + Math.pow(rand(), 0.8) * 0.9,
          rp: dauHoa ? 0.35 + rand() * 0.5 : 0.05 + Math.pow(rand(), 0.62) * 1.15,
          quay: 1.1 + rand() * 5.2, tre: rand() * 0.18, toa: 0.8 + rand() * 0.45,
          mau: rand() < 0.22 ? 2 : (rand() < 0.5 ? 0 : 1), to: dauHoa ? 0.8 : 0.45 + Math.pow(rand(), 1.5) * 0.75,
          vo: 15 + rand() * 9, pha: rand() * TAU, pha2: rand() * TAU, dau: dauHoa });
      }
      s.buom = bb;
      var SW = Math.max(6, Math.ceil(u * (s.portrait ? 2.7 : 2.1)));
      s.SW = SW;
      var PAL = [
        ['255, 244, 255', '208, 164, 252', '122, 72, 204'],
        ['236, 214, 255', '150, 98, 232', '72, 38, 150'],
        ['255, 253, 240', '255, 228, 172', '214, 150, 96']
      ];
      s.canhBuom = PAL.map(function (p) { return buildWing(SW, p); });
      s.quangBuom = PAL.map(function (p) {
        return E.glow(Math.max(6, SW * 1.4), [[0, 'rgba(' + p[1] + ', .55)'], [0.4, 'rgba(' + p[1] + ', .18)'], [1, 'rgba(' + p[1] + ', 0)']]);
      });
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var HZ = s.HZ;
      var i;
      var cx = w / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var no = Math.min(1, s.burst);
      var TX = s.tamX;
      var TY = s.tamY;

      /** Bán kính (đơn vị elip) mép sắc mới — cùng nhịp exp với mép trong của đàn bướm đang toả. */
      function banKinh(q) {
        return 0.14 * (Math.exp(K_TOA * mem(q - 0.36)) - 1);
      }

      /* ── Nền: sắc trước mốc đang loang sớm nhất, rồi lần lượt loang sắc của từng mốc còn đang chạy ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < SKY) {
          dau = i;
          break;
        }
      }
      ctx.drawImage(s.canh[(goc + dau) % SAC.length], 0, 0);
      var tg = s.tam.getContext('2d');
            for (i = dau; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        var R0 = banKinh(q0);
        if (R0 < 0.004) continue;
                tg.globalCompositeOperation = 'copy';
        tg.drawImage(s.canh[(goc + i + 1) % SAC.length], 0, 0);
        tg.globalCompositeOperation = 'destination-in';
        tg.setTransform(s.RX, 0, 0, s.RY, TX, TY);
        var rg = tg.createRadialGradient(0, 0, 0, 0, 0, R0);
        // đĩa còn nhỏ thì cũng còn nhạt — không thành một chấm màu đậm giữa trời
        var dac = 'rgba(0, 0, 0, ' + E.smooth(R0 / 0.7).toFixed(3) + ')';
        rg.addColorStop(0, dac);
        rg.addColorStop(clamp01(1 - 0.5 / R0), dac);
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        tg.fillStyle = rg;
        tg.fillRect(-4, -4, 8, 8);
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);
      }

      /* ── Các mốc còn hiệu lực ── */
      var dang = [];
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= TONG_DAU) continue;
        dang.push({ q: q, chieu: (goc + i + 1) % 2 ? 1 : -1, g: goc + i + 1,
          bao: E.smooth(q / 0.08) * no });
      }

      /* ── Ánh gió nhẹ trên mặt đồng ── */
      var ta = s.tamAnh.getContext('2d');
      ta.globalCompositeOperation = 'copy';
      ta.drawImage(s.anh, 0, 0);
      ta.globalCompositeOperation = 'destination-in';
      var mg = ta.createLinearGradient(0, 0, w, 0);
      for (i = 0; i < MAU_ANH; i++) {
        var xn = i / (MAU_ANH - 1);
        var al = 0;
        for (var k = 0; k < 3; k++) {
          var c0 = ((t * 0.035 + k / 3) % 1) * 1.6 - 0.3;
          var dk = (xn - c0) / 0.13;
          al += 0.24 * Math.exp(-dk * dk);
        }
        mg.addColorStop(xn, 'rgba(0, 0, 0, ' + Math.min(1, al).toFixed(3) + ')');
      }
      ta.fillStyle = mg;
      ta.fillRect(0, 0, w, h - HZ);
      ta.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.7;
      ctx.drawImage(s.tamAnh, 0, HZ);

      // ô cửa nhà đá ấm, lập loè rất nhẹ
      ctx.globalAlpha = 0.55 + 0.12 * Math.sin(t * 2.3) + 0.06 * Math.sin(t * 5.7 + 1);
      var Rc = s.anhCua.width / 2;
      ctx.drawImage(s.anhCua, s.cua.x - Rc, s.cua.y - Rc);

      // sao lấp lánh + sao Hôm
      var Rf = s.flare.width / 2;
      for (i = 0; i < s.lon.length; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 2), 12);
        var sc = st.r * (0.5 + nh * 0.4 + nhon * 0.5);
        ctx.globalAlpha = Math.min(1, 0.3 + nh * 0.45 + nhon * 0.35);
        ctx.drawImage(s.flare, st.x - Rf * sc, st.y - Rf * sc, Rf * 2 * sc, Rf * 2 * sc);
      }
      var Rh = s.flareHom.width / 2 * (0.85 + 0.08 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 4.1));
      ctx.globalAlpha = 0.9;
      ctx.drawImage(s.flareHom, s.saoHom.x - Rh, s.saoHom.y - Rh, Rh * 2, Rh * 2);

      /* ── Đom đóm (nửa sau bụi cây, nửa trước) ── */
      var Rd = s.domSprite.width / 2;
      function veDom(chan) {
        for (var n = chan; n < s.dom.length; n += 2) {
          var F = s.dom[n];
          var x = F.x + F.ax * Math.sin(t * 0.31 * F.sp + F.p1) + F.ax * 0.45 * Math.sin(t * 0.73 * F.sp + F.p2);
          var y = F.y + F.ay * Math.sin(t * 0.47 * F.sp + F.p3) + F.ay * 0.4 * Math.sin(t * 1.13 * F.sp + F.p1);
          var nhay = Math.pow(0.5 + 0.5 * Math.sin(t * F.nhay + F.p4), 3);
          var a = (0.12 + 0.88 * nhay) * (1 - 0.85 * vungChu(s, x, y));
          if (a < 0.02) continue;
          var r = Rd * (0.45 + 0.6 * F.sau) * (0.7 + 0.3 * nhay);
          ctx.globalAlpha = a;
          ctx.drawImage(s.domSprite, x - r, y - r, r * 2, r * 2);
        }
      }
      veDom(0);
      ctx.restore();

      /* ── Bụi oải hương cận cảnh (đàn bướm bung lên làm bụi rung nhẹ một nhịp) ── */
      function veBui(ds, beDay, ghi) {
        var hinh = [];
        var rung = 0;
        for (var m = 0; m < dang.length; m++) {
          var D = dang[m];
          rung += D.chieu * 0.22 * D.bao * Math.exp(-D.q / 0.45) * Math.sin(D.q * 11);
        }
        ctx.beginPath();
        for (var n = 0; n < ds.length; n++) {
          var B = ds[n];
          var xn2 = B.x / w;
          var lay = 0.075 * Math.sin(t * 1.15 - xn2 * 5.5 + B.pha) + 0.03 * Math.sin(t * B.sp + B.pha2) +
            0.025 * Math.sin(t * 0.43 - xn2 * 2.2) + rung * (0.6 + 0.4 * Math.sin(B.pha2));
          var a = B.a0 + lay * B.flex;
          var a1 = B.a0 + lay * B.flex * 0.3;
          var cpx = B.x + Math.sin(a1) * B.L * 0.55;
          var cpy = B.y - Math.cos(a1) * B.L * 0.55;
          var tx = cpx + Math.sin(a) * B.L * 0.5;
          var ty = cpy - Math.cos(a) * B.L * 0.5;
          ctx.moveTo(B.x, B.y);
          ctx.quadraticCurveTo(cpx, cpy, tx, ty);
          hinh.push(tx, ty, a, B.L, B.kieu);
        }
        ctx.lineWidth = Math.max(1, u * beDay);
        ctx.strokeStyle = 'rgba(40, 52, 50, 1)';
        ctx.lineCap = 'round';
        ctx.stroke();
        for (n = 0; n < hinh.length; n += 5) {
          var hd = s.dau[hinh[n + 4]];
          var hl = hinh[n + 3] * 0.4;
          var hw = hl * hd.width / hd.height;
          var ca = Math.cos(hinh[n + 2]);
          var sa = Math.sin(hinh[n + 2]);
          ctx.setTransform(ca, sa, -sa, ca, hinh[n], hinh[n + 1]);
          ctx.drawImage(hd, -hw / 2, -hl * 0.12, hw, hl);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (ghi) s.dinh = hinh;
      }
      veBui(s.lopSau, 0.09, false);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      veDom(1);
      ctx.restore();

      veBui(s.lopTruoc, 0.13, true);

      /* ── Đàn bướm ── */
      if (dang.length) veDan();

      /** Chỗ của con bướm B (mốc D) lúc τ = tl giây sau khi nó cất cánh. Trả [x, y, r elip]. */
      function viTri(B, D, j1, j2, tl, n, choDau) {
        var sx = B.x0 * w;
        var sy = HZ + B.y0 * (h - HZ);
        var X0 = (sx - TX) / s.RX;
        var Y0 = (sy - TY) / s.RY;
        var rs = Math.sqrt(X0 * X0 + Y0 * Y0);
        var ths = Math.atan2(Y0, X0);
        var len = E.smooth(tl / 0.5);
        var quay = B.quay + (j1 - 0.5) * 0.8;
        var th = ths + D.chieu * (quay * E.smooth(tl / 0.8) + 0.6 * tl);
        var rp = B.rp * (0.88 + 0.24 * j2);
        var r = (rs + (rp - rs) * len) * Math.exp(K_TOA * B.toa * mem(tl - T_TOA));
        var x = TX + Math.cos(th) * r * s.RX;
        var y = TY + Math.sin(th) * r * s.RY - h * 0.3 * mem(tl - 0.75) + u * 0.7 * Math.sin(tl * 7 + B.pha2);
        if (choDau) {
          // bướm đậu: từ chỗ của nó lúc 0.7 s bay vòng về ngọn một cọng oải hương cận cảnh
          var kd = E.smooth((tl - 0.7) / 1.3);
          if (kd > 0 && s.dinh && s.dinh.length) {
            var P = viTri(B, D, j1, j2, 0.7, n, false);
            var nc = s.dinh.length / 5;
            var ci = Math.floor(E.hash2(D.g * 31 + n, 5) * nc) * 5;
            var ca = Math.cos(s.dinh[ci + 2]);
            var sa = Math.sin(s.dinh[ci + 2]);
            var hl = s.dinh[ci + 3] * 0.4;
            var dx = s.dinh[ci] - sa * hl * 0.22;
            var dy = s.dinh[ci + 1] + ca * hl * 0.22;
            x = P[0] + (dx - P[0]) * kd;
            y = P[1] + (dy - P[1]) * kd - h * 0.12 * Math.sin(Math.PI * kd);
            r = 0.5;
          }
        }
        return [x, y, r];
      }

      function veDan() {
        var SW = s.SW;
        var hien = [];
        for (var di = 0; di < dang.length; di++) {
          var D = dang[di];
          if (D.bao < 0.01) continue;
          var mo = E.smooth((BAY - D.q) / 0.7);
          var moDau = E.smooth((TONG_DAU - D.q) / 1.5);
          var xoaGiua = E.smooth((D.q - 0.82) / 0.25);
          for (var n = 0; n < s.buom.length; n++) {
            var B = s.buom[n];
            if (!B.dau && D.q >= BAY) continue;
            var j1 = E.hash2(D.g * 977 + n, 3);
            var j2 = E.hash2(D.g * 977 + n, 11);
            var tl = D.q - B.tre * (0.7 + 0.6 * j1);
            if (tl <= 0) continue;
            var P = viTri(B, D, j1, j2, tl, n, B.dau);
            var P2 = viTri(B, D, j1, j2, tl + 0.03, n, B.dau);
            var a = E.smooth(tl / 0.14) * D.bao;
            var dauYen = 0;
            if (B.dau) {
              a *= moDau;
              dauYen = E.smooth((tl - 1.85) / 0.4); // đã đậu yên trên hoa
            } else {
              a *= mo * E.smooth((2.1 - P[2]) / 0.4);
              a *= 1 - vungChu(s, P[0], P[1]) * xoaGiua;
            }
            if (a < 0.02) continue;
            if (P[0] < -SW * 2 || P[0] > w + SW * 2 || P[1] < -SW * 3 || P[1] > h + SW * 2) continue;
            var vx = P2[0] - P[0];
            var vy = P2[1] - P[1];
            var huong = Math.atan2(vy, vx) + Math.PI / 2;
            // lúc mới bung khỏi đồng hướng lên trên; đậu yên thì theo cọng (đứng thẳng)
            var bay = E.smooth(tl / 0.25);
            huong = Math.atan2(Math.sin(huong) * bay, Math.cos(huong) * bay + (1 - bay));
            if (dauYen > 0) huong = huong * (1 - dauYen);
            var vo = dauYen > 0 ? (t * (2.4 + B.vo * 0.04) + B.pha) : (t * B.vo + B.pha);
            var mo3d = Math.abs(Math.cos(vo));
            mo3d = dauYen > 0 ? 0.3 + 0.7 * mo3d * (1 - dauYen * 0.4) : 0.14 + 0.86 * mo3d;
            var co = B.to * (0.5 + 0.5 * E.smooth(tl / 0.35)) * (B.dau ? 1 : 0.85 + 0.3 * j2);
            hien.push(P[0], P[1], huong, co, mo3d, a, B.mau);
          }
        }
        if (!hien.length) return;
        // quầng sáng trước (cộng sáng), rồi cánh (phủ thường) — đàn dày không loá trắng
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var m = 0; m < hien.length; m += 7) {
          var qg = s.quangBuom[hien[m + 6]];
          var rq = qg.width / 2 * hien[m + 3] * (0.7 + 0.3 * hien[m + 4]);
          ctx.globalAlpha = hien[m + 5] * 0.55;
          ctx.drawImage(qg, hien[m] - rq, hien[m + 1] - rq, rq * 2, rq * 2);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(40, 22, 54, 1)';
        for (m = 0; m < hien.length; m += 7) {
          var x = hien[m];
          var y = hien[m + 1];
          var ca = Math.cos(hien[m + 2]);
          var sa = Math.sin(hien[m + 2]);
          var kc = SW * hien[m + 3];
          var kw = kc * hien[m + 4];
          var cb = s.canhBuom[hien[m + 6]];
          ctx.globalAlpha = Math.min(1, hien[m + 5]);
          ctx.setTransform(ca, sa, -sa, ca, x, y);
          ctx.drawImage(cb, 0, -kc, kw, kc * 2);
          ctx.setTransform(-ca, -sa, -sa, ca, x, y); // cánh trái: lật trục x
          ctx.drawImage(cb, 0, -kc, kw, kc * 2);
          ctx.setTransform(ca, sa, -sa, ca, x, y);
          ctx.fillRect(-kc * 0.06, -kc * 0.55, kc * 0.12, kc * 1.1);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.restore();
      }

      // ── nệm tối sau chữ + tối bốn góc ──
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(16, 8, 30, .4)');
      nem.addColorStop(0.6, 'rgba(16, 8, 30, .18)');
      nem.addColorStop(1, 'rgba(16, 8, 30, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.36, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(8, 4, 16, 0)');
      vig.addColorStop(1, 'rgba(8, 4, 16, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
