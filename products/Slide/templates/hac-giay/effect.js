/*
 * Mẫu cưới "Ngàn Hạc Giấy" (hac-giay) — đợt 10 mẫu 2026-10-27. Ngàn con hạc giấy = lời cầu chúc hạnh phúc trăm năm.
 *
 * Tông: trời RẠNG ĐÔNG — chàm tím trên cao → tím mận → hồng đào → vàng nhạt sát chân trời; nắng sớm xiên từ góc dưới
 * bên trái chiếu lên thành những vệt sáng. Hạc giấy màu phấn (trắng ngà, hồng đào, vàng nhạt, xanh bạc hà nhạt).
 * Chữ trắng kem (template.css), phông Gwendolyn.
 *
 * Nền: RÈM HẠC — các dây treo thả thẳng từ mép trên xuống ở hai bên khung, mỗi dây xâu nhiều hạc giấy, giữa hai con có
 * hạt cườm vàng, cuối dây có tua. Dọc mép trên giăng thêm một dải dây ngắn (dài ở hai đầu, ngắn dần vào giữa — như rèm
 * trang trí), chừa trọn khối chữ. Dây đung đưa như con lắc; từng con hạc tự xoay chậm quanh dây.
 * Hạc là HÌNH 3D THẬT dựng bằng 16 mặt tam giác phẳng (thân, cổ, đầu, đuôi nhọn, đôi cánh gấp có nếp giữa), xoay
 * quanh trục đứng rồi chiếu thẳng xuống màn — mặt nào quay về phía nắng thì sáng, mặt khuất thì ngả tím theo trời,
 * nên khi xoay các nếp gấp sáng tối đổi chỗ như giấy thật. Dây hai lớp: lớp xa nhỏ hơn, nhoà theo màu trời.
 * Bụi nắng li ti bay lên chậm, lấp lánh; tránh vùng chữ. Trời có 3 SẮC rạng đông (đào · oải hương · hổ phách),
 * mỗi cảnh một sắc, xoay vòng.
 *
 * CHUYỂN CẢNH = GẤP GIẤY (làm lại 2026-10-28 — user chê bản "đàn hạc bay qua" chưa ấn tượng): cả khung trời của cảnh cũ
 * là MỘT TỜ GIẤY bị gấp origami ngay trên màn:
 *   0 – 0,36 s  gấp lượt 1 (gấp "phong bì"): bốn góc lần lượt lật lên theo nếp chéo nối hai trung điểm cạnh, đáp đúng
 *               tâm khung → còn hình thoi; chỗ góc vừa nhấc lên lộ trời SẮC MỚI của cảnh sau.
 *   0,36 – 0,62 bốn đỉnh hình thoi lại gập vào tâm → còn một ô vuông giấy kem (một nửa khung).
 *   0,6 – 0,8   ô giấy xoay 45° co nhanh về tâm, loé sáng → hoá thành một con HẠC GIẤY lớn.
 *   0,66 – 1,2  hạc vỗ cánh bay vút lên khỏi mép trên, để lại vệt bụi nắng → tâm khung trống hẳn từ ~1,0 s (chữ cảnh
 *               mới hiện ở ~1,0 s).
 * Vạt giấy lật: biến đổi AFFINE "co theo cos(góc gấp) dọc pháp tuyến nếp" — cos < 0 là vạt đã qua 90°, lộ MẶT LƯNG
 * giấy (kem, có thớ sợi mờ). Vạt đang nhấc tối dần (quay khỏi nắng), đổ bóng xuống mặt giấy bên dưới.
 * Hình học tính trong ô VUÔNG ĐƠN VỊ rồi kéo giãn ra khung (w, h): nhờ vậy góc gập đáp đúng tâm ở cả khổ ngang lẫn dọc
 * (phép đối xứng trong ô vuông thành phép affine xiên ngoài màn — mắt vẫn đọc là nếp gấp).
 * Thứ tự gập góc đổi chiều theo cảnh (cảnh lẻ thuận chiều kim đồng hồ, cảnh chẵn ngược), hạc bay chếch theo chiều đó.
 * Cùng lúc: luồng gió từ tờ giấy gấp hắt ra hai bên — rèm hạc bị hất ra ngoài, đung đưa mạnh rồi lặng hẳn trong ~4 s,
 * hạc trên dây xoắn đi rồi quay về.
 *
 * ⚠️ Giấy của mốc i là sắc trời của cảnh TRƯỚC nó, nên một lần gấp phải xong (giấy biến mất, GAP_KHOA) thì lần sau mới
 * được bắt đầu: giờ bắt đầu thật s_i = max(mốc_i, s_{i-1} + GAP_KHOA) — hai mốc sát nhau thì lần gấp sau lùi lại một
 * chút chứ không chồng giấy (chồng là nhảy hình). Gió + hạc bay tính theo s_i.
 * ⚠️ Phần gió của một mốc phải về 0 thật (nhân smooth về 0 trước GIO_HET) — khi mốc rơi khỏi danh sách 8 mốc, phần
 * đóng góp của nó biến mất; nếu chưa về 0 thì dây giật. Cú xoắn của hạc cũng vậy: lệch rồi QUAY VỀ, không cộng dồn.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`. Không cấp phát mảng trong vòng vẽ hạc (dùng mảng dựng sẵn).
 * ⚠️ Hạc vẽ mặt kín (fill) không viền — mép hai mặt kề nhau hở một sợi khử răng cưa trông như nếp gấp, cố ý giữ.
 * ⚠️ Vẽ giấy bằng ctx.transform (không setTransform) để không đè phép biến đổi sẵn có của khung chung.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  // Lượt gấp 1: bốn góc, góc thứ k bắt đầu ở G1_NHIP * k, lật trong G1_DAI giây
  var G1_NHIP = 0.06;
  var G1_DAI = 0.18;
  // Lượt gấp 2: bốn đỉnh hình thoi
  var G2_VAO = 0.36;
  var G2_NHIP = 0.045;
  var G2_DAI = 0.13;
  var CO_VAO = 0.6;       // ô giấy bắt đầu co về tâm
  var CO_DAI = 0.2;       // co trong chừng ấy giây
  var GAP_KHOA = 0.8;     // giấy biến mất hẳn — lần gấp sau được bắt đầu từ đây
  var HAC_VAO = 0.66;     // hạc lớn hiện ra
  var HAC_BAY = 0.72;     // hạc bắt đầu bay lên
  var HAC_HET = 1.6;      // thôi vẽ hạc + vệt
  var GIO_HET = 4;        // gió của một mốc lặng hẳn sau chừng ấy giây (tính từ lúc tới dây)


  // Màu giấy (r, g, b)
  var GIAY = [
    [252, 246, 232],   // trắng ngà
    [250, 200, 182],   // hồng đào
    [250, 230, 168],   // vàng nhạt
    [188, 232, 212],   // xanh bạc hà nhạt
    [246, 192, 210]    // hồng phấn
  ];
  
  /* ── Mô hình hạc giấy 3D (đơn vị = nửa thân; x âm = phía đầu, y lên trên, z = phía cánh) ───────────── */
  var DINH = [
    0, -0.30, 0,          // 0 bụng
    -0.34, 0.02, 0,       // 1 gốc cổ
    0.34, 0.02, 0,        // 2 gốc đuôi
    0, 0.04, 0.17,        // 3 hông +
    0, 0.04, -0.17,       // 4 hông -
    -0.84, 0.76, 0,       // 5 đỉnh cổ
    -1.04, 0.58, 0,       // 6 mỏ
    0.94, 0.72, 0,        // 7 chóp đuôi
    -0.15, 0.05, 0.06,    // 8 chân cổ +
    -0.15, 0.05, -0.06,   // 9 chân cổ -
    0.15, 0.05, 0.06,     // 10 chân đuôi +
    0.15, 0.05, -0.06,    // 11 chân đuôi -
    -0.85, 0.67, 0.03,    // 12 má +
    -0.85, 0.67, -0.03    // 13 má -
    // 14 gốc cánh trước, 15 gốc cánh sau, 16 nếp giữa, 17 đỉnh cánh +, 18 đỉnh cánh - (tính theo nhịp vỗ)
  ];
  var MAT = [
    1, 3, 0, 3, 2, 0, 1, 4, 0, 4, 2, 0,    // bốn mặt bụng
    1, 3, 2, 1, 4, 2,                      // lưng
    8, 1, 5, 9, 1, 5,                      // cổ
    5, 12, 6, 5, 13, 6,                    // đầu
    10, 2, 7, 11, 2, 7,                    // đuôi
    14, 17, 16, 16, 17, 15,                // cánh + (hai nửa quanh nếp)
    14, 18, 16, 16, 18, 15                 // cánh -
  ];
  var SO_MAT = MAT.length / 3;
  var P = new Float32Array(19 * 3);       // đỉnh sau khi xoay
  var MZ = new Float32Array(SO_MAT);      // độ sâu từng mặt
  var MS = new Float32Array(SO_MAT);      // độ sáng từng mặt
  var THU = [];                           // thứ tự vẽ
  for (var mi = 0; mi < SO_MAT; mi++) THU.push(mi);
  // hướng nắng (đã chuẩn hoá): từ trái, hơi dưới, phía trước
  var LX = -0.62;
  var LY = 0.28;
  var LZ = 0.73;

  /**
   * Vẽ một con hạc tại (cx, cy), nửa thân S điểm ảnh.
   * yaw = xoay quanh trục đứng, pitch = cúi/ngửa (nhìn từ trên xuống > 0), roll = nghiêng trong mặt màn,
   * vo = góc cánh (rad, dương = cánh nâng lên), mau = [r,g,b], suong = 0..1 nhoà về màu trời `troi`.
   */
  function veHac(ctx, cx, cy, S, yaw, pitch, roll, vo, mau, suong, troi) {
    var i;
    var cy0 = Math.cos(yaw);
    var sy0 = Math.sin(yaw);
    var cp = Math.cos(pitch);
    var sp = Math.sin(pitch);
    var cr = Math.cos(roll);
    var sr = Math.sin(roll);
    var R = 1.06;
    var cv = Math.cos(vo);
    var sv = Math.sin(vo);
    for (i = 0; i < 19; i++) {
      var x;
      var y;
      var z;
      if (i < 14) {
        x = DINH[i * 3];
        y = DINH[i * 3 + 1];
        z = DINH[i * 3 + 2];
      } else if (i === 14) {
        x = -0.27; y = 0.07; z = 0;
      } else if (i === 15) {
        x = 0.3; y = 0.07; z = 0;
      } else if (i === 16) {
        x = 0.04; y = 0.0; z = 0;
      } else {
        // đỉnh cánh quay quanh sống lưng: vỗ là đổi góc này
        x = 0.1;
        y = 0.07 + R * sv;
        z = (i === 17 ? 1 : -1) * R * cv;
      }
      // xoay quanh trục đứng
      var x1 = x * cy0 + z * sy0;
      var z1 = -x * sy0 + z * cy0;
      // cúi/ngửa
      var y2 = y * cp - z1 * sp;
      var z2 = y * sp + z1 * cp;
      // nghiêng trong mặt màn (toạ độ màn: y hướng xuống)
      var sx = x1 * cr - (-y2) * sr;
      var syy = x1 * sr + (-y2) * cr;
      P[i * 3] = cx + sx * S;
      P[i * 3 + 1] = cy + syy * S;
      P[i * 3 + 2] = z2;
    }
    // ánh sáng + độ sâu từng mặt (pháp tuyến tính trong hệ đã xoay, trước bước nghiêng màn — xấp xỉ đủ dùng)
    for (i = 0; i < SO_MAT; i++) {
      var a = MAT[i * 3] * 3;
      var b = MAT[i * 3 + 1] * 3;
      var c = MAT[i * 3 + 2] * 3;
      var ux = P[b] - P[a];
      var uy = P[b + 1] - P[a + 1];
      var uz = (P[b + 2] - P[a + 2]) * S;
      var vx = P[c] - P[a];
      var vy = P[c + 1] - P[a + 1];
      var vz = (P[c + 2] - P[a + 2]) * S;
      var nx = uy * vz - uz * vy;
      var ny = uz * vx - ux * vz;
      var nz = ux * vy - uy * vx;
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      // y màn hướng xuống → đổi dấu ny khi nhân với hướng nắng (LY dương = từ trên)
      var d = Math.abs((nx * LX - ny * LY + nz * LZ) / nl);
      MS[i] = d;
      MZ[i] = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
    }
    // sắp xếp chèn theo độ sâu (xa vẽ trước)
    for (i = 1; i < SO_MAT; i++) {
      var k = THU[i];
      var j = i - 1;
      while (j >= 0 && MZ[THU[j]] > MZ[k]) {
        THU[j + 1] = THU[j];
        j--;
      }
      THU[j + 1] = k;
    }
    for (var n = 0; n < SO_MAT; n++) {
      var m = THU[n];
      var dd = MS[m];
      var kk = 0.64 + 0.48 * dd;
      var nong = dd * dd * dd * dd;
      // mặt khuất ngả tím theo trời, mặt hứng nắng ấm lên
      var r = mau[0] * kk * (0.84 + 0.16 * dd) + nong * 26;
      var g = mau[1] * kk * (0.78 + 0.22 * dd) + nong * 14;
      var bb = mau[2] * kk * (0.98 + 0.02 * dd) + nong * 2;
      if (suong > 0) {
        r += (troi[0] - r) * suong;
        g += (troi[1] - g) * suong;
        bb += (troi[2] - bb) * suong;
      }
      ctx.fillStyle = 'rgb(' + (r > 255 ? 255 : r | 0) + ',' + (g > 255 ? 255 : g | 0) + ',' + (bb > 255 ? 255 : bb | 0) + ')';
      var i0 = MAT[m * 3] * 3;
      var i1 = MAT[m * 3 + 1] * 3;
      var i2 = MAT[m * 3 + 2] * 3;
      ctx.beginPath();
      ctx.moveTo(P[i0], P[i0 + 1]);
      ctx.lineTo(P[i1], P[i1 + 1]);
      ctx.lineTo(P[i2], P[i2 + 1]);
      ctx.closePath();
      ctx.fill();
    }
  }

  /* ── Nhiễu fbm cho mây sớm ── */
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
    for (var o = 0; o < 5; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /** Màu trời tại độ cao v (0 = đỉnh, 1 = đáy) — dùng cả để vẽ nền lẫn để nhoà hạc lớp xa. */
  var TROI = [
    [0, [22, 18, 58]],
    [0.28, [44, 32, 88]],
    [0.52, [94, 58, 116]],
    [0.7, [166, 92, 126]],
    [0.84, [228, 146, 134]],
    [0.94, [246, 196, 150]],
    [1, [250, 222, 168]]
  ];
  function mauTroi(v) {
    for (var i = 1; i < TROI.length; i++) {
      if (v <= TROI[i][0]) {
        var a = TROI[i - 1];
        var b = TROI[i];
        var f = (v - a[0]) / (b[0] - a[0]);
        return [a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f];
      }
    }
    return TROI[TROI.length - 1][1];
  }

  /** Mây sớm: dải mỏng nằm ngang, hồng đào/ánh vàng ở thấp, tím mận ở cao (dựng ở độ phân giải thấp). */
  function buildMay(NW, NH) {
    var c = E.makeCanvas(NW, NH);
    var g = c.getContext('2d');
    var img = g.createImageData(NW, NH);
    var d = img.data;
    var ar = NW / NH;
    for (var j = 0; j < NH; j++) {
      var v = j / (NH - 1);
      for (var i = 0; i < NW; i++) {
        var u = i / (NW - 1);
        // kéo dãn ngang để mây thành dải
        var n = fbm(u * 2.2 * ar, v * 9, 13);
        var n2 = fbm(u * 6 * ar + 3, v * 20 + 1, 29);
        var dens = Math.max(0, (n * 0.85 + n2 * 0.25 - 0.56) / 0.3);
        // mây chủ yếu ở nửa dưới, thưa ở đỉnh trời
        dens *= 0.25 + 0.75 * E.smooth((v - 0.35) / 0.4);
        if (dens <= 0) continue;
        dens = Math.min(1, dens);
        var p = (j * NW + i) * 4;
        // cao: tím hồng; thấp: đào → vàng ánh
        var k = E.smooth((v - 0.45) / 0.5);
        d[p] = 196 + (255 - 196) * k;
        d[p + 1] = 120 + (200 - 120) * k;
        d[p + 2] = 168 + (150 - 168) * k;
        d[p + 3] = dens * (0.22 + 0.3 * k) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Vệt nắng xiên: các nêm sáng toả từ mặt trời nằm ngoài góc dưới trái, nhoè một lần. */
  function buildTia(W, H, ox, oy, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var D = Math.hypot(W, H) * 1.3;
    var tmp = E.makeCanvas(W, H);
    var gt = tmp.getContext('2d');
    gt.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 11; i++) {
      // góc từ ngang (0) tới lên trên chéo (~ -0.95 rad)
      var goc = -0.08 - i * 0.085 - rand() * 0.04;
      var rong = 0.012 + rand() * 0.028;
      var lg = gt.createRadialGradient(ox, oy, 0, ox, oy, D);
      var a = 0.08 + rand() * 0.1;
      lg.addColorStop(0, 'rgba(255, 226, 180, ' + a.toFixed(3) + ')');
      lg.addColorStop(0.45, 'rgba(255, 200, 170, ' + (a * 0.5).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255, 190, 170, 0)');
      gt.fillStyle = lg;
      gt.beginPath();
      gt.moveTo(ox, oy);
      gt.lineTo(ox + Math.cos(goc - rong) * D, oy + Math.sin(goc - rong) * D);
      gt.lineTo(ox + Math.cos(goc + rong) * D, oy + Math.sin(goc + rong) * D);
      gt.closePath();
      gt.fill();
    }
    g.filter = 'blur(' + Math.round(Math.min(W, H) * 0.012) + 'px)';
    g.drawImage(tmp, 0, 0);
    g.filter = 'none';
    return c;
  }

  /** Hạt cườm vàng (vẽ sẵn): tròn, có điểm loé lệch trái trên. */
  function buildCuom(r) {
    r = Math.max(2, Math.round(r));
    var c = E.makeCanvas(r * 2, r * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(r * 0.7, r * 0.7, 0, r, r, r);
    q.addColorStop(0, '#fff6dc');
    q.addColorStop(0.35, '#f2c27a');
    q.addColorStop(0.85, '#a8664e');
    q.addColorStop(1, 'rgba(120, 70, 70, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(r, r, r, 0, TAU);
    g.fill();
    return c;
  }

  /** Dựng một dây treo: x0 = điểm treo, L = chiều dài, lop 0 xa / 1 gần. */
  function taoDay(s, rand, x0, L, lop, so) {
    var S = s.u * (lop ? 2.7 : 1.95) * (s.portrait ? 1.05 : 1);
    var gian = S * 2.3;
    var hac = [];
    var d = s.h * 0.035 + S * (0.6 + rand() * 1.2);
    var lim = so || 99;
    while (d < L - S * 0.6 && hac.length < lim) {
      hac.push({
        d: d,
        mau: GIAY[Math.floor(rand() * GIAY.length)],
        // góc nhìn ba phần tư (thấy cả cổ, đuôi lẫn cánh) — nhìn thẳng mặt thì hạc chỉ còn một nét ngang
        yaw: (rand() < 0.5 ? 0 : Math.PI) + (rand() < 0.5 ? -1 : 1) * (0.4 + rand() * 0.5),
        ysp: 0.22 + rand() * 0.3,
        yph: rand() * TAU,
        ybien: 0.2 + rand() * 0.25
      });
      d += gian * (0.92 + rand() * 0.2);
    }
    if (!hac.length) {
      hac.push({ d: Math.max(s.h * 0.035, L - S * 0.7), mau: GIAY[Math.floor(rand() * GIAY.length)], yaw: (rand() < 0.5 ? 0.6 : Math.PI - 0.6), ysp: 0.22 + rand() * 0.3, yph: rand() * TAU, ybien: 0.25 });
    }
    var cuoi = hac.length ? hac[hac.length - 1].d + S * 1.1 : L;
    return {
      x0: x0,
      L: cuoi,
      lop: lop,
      S: S,
      hac: hac,
      // con lắc: dây dài thì chậm
      om: 1.05 * Math.sqrt(s.h * 0.6 / Math.max(cuoi, s.h * 0.08)) * (0.85 + rand() * 0.2),
      bien: 0.012 + rand() * 0.012,
      ph: rand() * TAU,
      ph2: rand() * TAU,
      troi: null
    };
  }

  /* ── Ba sắc trời rạng đông (mỗi cảnh một sắc) ── */
  var SAC = [
    TROI,
    [[0, [24, 20, 66]], [0.28, [50, 42, 106]], [0.52, [104, 80, 148]], [0.7, [176, 122, 168]],
      [0.84, [232, 168, 172]], [0.94, [246, 206, 182]], [1, [250, 228, 196]]],
    [[0, [30, 18, 50]], [0.28, [64, 32, 80]], [0.52, [124, 58, 100]], [0.7, [198, 100, 108]],
      [0.84, [238, 152, 120]], [0.94, [248, 198, 138]], [1, [252, 224, 160]]]
  ];

  /** Một lớp trời đầy đủ (dải màu + quầng mặt trời + mây) — dựng sẵn cho từng sắc. */
  function buildNen(W, H, bang, ox, oy, may, portrait) {
    var nen = E.makeCanvas(W, H);
    var g = nen.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, H);
    for (var i = 0; i < bang.length; i++) {
      var m = bang[i][1];
      troi.addColorStop(bang[i][0], 'rgb(' + m[0] + ',' + m[1] + ',' + m[2] + ')');
    }
    g.fillStyle = troi;
    g.fillRect(0, 0, W, H);
    var qmt = g.createRadialGradient(ox, oy, 0, ox, oy, Math.max(W, H) * 0.75);
    qmt.addColorStop(0, 'rgba(255, 220, 176, .62)');
    qmt.addColorStop(0.2, 'rgba(255, 196, 150, .35)');
    qmt.addColorStop(0.55, 'rgba(240, 140, 150, .1)');
    qmt.addColorStop(1, 'rgba(240, 140, 150, 0)');
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = qmt;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(may, 0, 0);
    // nệm tối sau khối chữ + tối bốn góc NƯỚNG SẴN vào trời: mặt trước tờ giấy gấp là chính ảnh này, nên giấy lúc
    // bắt đầu gấp khớp từng điểm ảnh với khung trước (vẽ nệm mỗi khung đè lên giấy kem thì giấy thành xám)
    var cx = W / 2;
    // ⚠️ RẤT NHẸ + RỘNG: template.css (.stage::before) đã có nệm tối riêng sau chữ; nệm nướng đậm (.5) chồng lên đó
    // thành vết bẩn giữa khung lúc chưa có chữ (đầu màn, 0,3–1,1 s sau mỗi mốc) — user báo 2026-10-28.
    var rr = Math.max(W, H) * 0.6;
    g.save();
    g.translate(cx, H * 0.5);
    g.scale(portrait ? 1 : 1.1, portrait ? 0.8 : 0.75);
    var nem = g.createRadialGradient(0, 0, 0, 0, 0, rr);
    nem.addColorStop(0, 'rgba(24, 14, 40, .16)');
    nem.addColorStop(0.4, 'rgba(24, 14, 40, .11)');
    nem.addColorStop(0.75, 'rgba(24, 14, 40, .04)');
    nem.addColorStop(1, 'rgba(24, 14, 40, 0)');
    g.fillStyle = nem;
    g.fillRect(-rr, -rr, rr * 2, rr * 2);
    g.restore();
    var vig = g.createRadialGradient(cx, H / 2, Math.min(W, H) * 0.35, cx, H / 2, Math.max(W, H) * 0.82);
    vig.addColorStop(0, 'rgba(14, 8, 30, 0)');
    vig.addColorStop(1, 'rgba(14, 8, 30, .3)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return nen;
  }

  /** Mặt lưng giấy: kem ấm, lốm đốm hạt + thớ sợi mờ (dựng một lần, nửa độ phân giải). */
  function buildGiay(W, H, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lg = g.createLinearGradient(0, H, W, 0);
    lg.addColorStop(0, '#fbf1de');
    lg.addColorStop(1, '#efe2d0');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    var i;
    for (i = 0; i < W * H / 60; i++) {
      g.fillStyle = rand() < 0.5 ? 'rgba(160, 120, 90, .05)' : 'rgba(255, 255, 255, .12)';
      g.fillRect(rand() * W, rand() * H, 1 + rand(), 1 + rand());
    }
    g.lineCap = 'round';
    for (i = 0; i < 520; i++) {
      var x = rand() * W;
      var y = rand() * H;
      var d = 4 + rand() * 18;
      var a = rand() * TAU;
      g.strokeStyle = rand() < 0.6 ? 'rgba(170, 130, 100, .09)' : 'rgba(255, 252, 244, .25)';
      g.lineWidth = 0.6 + rand() * 0.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.6) * d * 0.5, y + Math.sin(a + 0.6) * d * 0.5, x + Math.cos(a) * d, y + Math.sin(a) * d);
      g.stroke();
    }
    return c;
  }

  /* ── Hình học gấp trong ô vuông đơn vị ──
     Mỗi vạt: tam giác `tg` (đỉnh được lật + hai đầu nếp), nếp qua điểm `a`, pháp tuyến đơn vị `n` hướng VÀO vạt. */
  function vat(p0, p1, p2) {
    var mx = (p1[0] + p2[0]) / 2;
    var my = (p1[1] + p2[1]) / 2;
    var ex = p2[0] - p1[0];
    var ey = p2[1] - p1[1];
    var el = Math.sqrt(ex * ex + ey * ey);
    var px = -ey / el;
    var py = ex / el;
    if (px * (p0[0] - mx) + py * (p0[1] - my) < 0) {
      px = -px;
      py = -py;
    }
    return { tg: [p0, p1, p2], a: p1, n: [px, py] };
  }
  // Lượt 1: bốn góc TL, TR, BR, BL
  var VAT1 = [
    vat([0, 0], [0.5, 0], [0, 0.5]),
    vat([1, 0], [1, 0.5], [0.5, 0]),
    vat([1, 1], [0.5, 1], [1, 0.5]),
    vat([0, 1], [0, 0.5], [0.5, 1])
  ];
  // Lượt 2: bốn đỉnh hình thoi trên, phải, dưới, trái
  var VAT2 = [
    vat([0.5, 0], [0.25, 0.25], [0.75, 0.25]),
    vat([1, 0.5], [0.75, 0.25], [0.75, 0.75]),
    vat([0.5, 1], [0.75, 0.75], [0.25, 0.75]),
    vat([0, 0.5], [0.25, 0.75], [0.25, 0.25])
  ];
  var THU_THUAN = [0, 1, 2, 3];
  var THU_NGUOC = [1, 0, 3, 2];
  var THU2_THUAN = [0, 1, 2, 3];
  var THU2_NGUOC = [0, 3, 2, 1];
  var GOC = [[0, 0], [1, 0], [1, 1], [0, 1]];
  var GIUA = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
  var GIUA2 = [[0.75, 0.25], [0.75, 0.75], [0.25, 0.75], [0.25, 0.25]];
  var TH1 = [0, 0, 0, 0];
  var TH2 = [0, 0, 0, 0];

  /** Góc gấp (0..π) của vạt bắt đầu ở `bd`, dài `dai`, tại giây q. */
  function gocGap(q, bd, dai) {
    return Math.PI * E.smooth((q - bd) / dai);
  }

  /** Áp phép gấp của vạt (co theo cos dọc pháp tuyến, quanh nếp) + kéo giãn ô đơn vị ra khung. dx, dy = dời (điểm ảnh). */
  function apGap(ctx, w, h, v, c, dx, dy) {
    var nx = v.n[0];
    var ny = v.n[1];
    var k = c - 1;
    var m00 = 1 + k * nx * nx;
    var m01 = k * nx * ny;
    var m11 = 1 + k * ny * ny;
    var ax = v.a[0];
    var ay = v.a[1];
    var tx = ax - (m00 * ax + m01 * ay);
    var ty = ay - (m01 * ax + m11 * ay);
    ctx.transform(w * m00, h * m01, w * m01, h * m11, w * tx + dx, h * ty + dy);
  }

  function duongTg(ctx, tg) {
    ctx.beginPath();
    ctx.moveTo(tg[0][0], tg[0][1]);
    ctx.lineTo(tg[1][0], tg[1][1]);
    ctx.lineTo(tg[2][0], tg[2][1]);
    ctx.closePath();
  }

  /** Vẽ một vạt đang lật ở góc th. matTruoc = ảnh mặt trước (canvas cỡ khung) hoặc null (= giấy kem). */
  function veVat(ctx, s, v, th, matTruoc) {
    if (th <= 0.001) return;
    var w = s.w;
    var h = s.h;
    var c = Math.cos(th);
    var sn = Math.sin(th);
    // bóng đổ xuống mặt giấy bên dưới: lệch ra xa nắng (nắng ở góc dưới trái → bóng lệch lên phải)
    if (sn > 0.02) {
      ctx.save();
      apGap(ctx, w, h, v, c, sn * s.u * 2.2, -sn * s.u * 1.4);
      duongTg(ctx, v.tg);
      ctx.fillStyle = 'rgba(30, 14, 36, ' + (0.32 * sn).toFixed(3) + ')';
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    apGap(ctx, w, h, v, c, 0, 0);
    duongTg(ctx, v.tg);
    ctx.clip();
    if (c > 0 && matTruoc) {
      ctx.drawImage(matTruoc, 0, 0, 1, 1);
      // nhấc lên = quay khỏi nắng → tối dần
      ctx.fillStyle = 'rgba(16, 8, 30, ' + (0.6 * sn).toFixed(3) + ')';
    } else {
      ctx.drawImage(s.giay, 0, 0, 1, 1);
      // mặt lưng: dựng đứng thì tối, nằm xuống thì sáng dần
      ctx.fillStyle = 'rgba(70, 40, 60, ' + ((c > 0 ? 0.45 : 0.36) * sn + (c > 0 ? 0 : 0.03)).toFixed(3) + ')';
    }
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
    // mép nếp: một sợi sáng nhẹ
    ctx.save();
    ctx.transform(w, 0, 0, h, 0, 0);
    ctx.beginPath();
    ctx.moveTo(v.tg[1][0], v.tg[1][1]);
    ctx.lineTo(v.tg[2][0], v.tg[2][1]);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 244, 228, ' + (0.5 * sn + (c < 0 ? 0.25 : 0)).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, s.u * 0.08);
    ctx.stroke();
  }

  // chữ X của hình thoi (tâm → bốn đỉnh) — chỗ bốn vạt lượt 1 giáp nhau
  var NEP_THOI = [0.5, 0.5, 0.5, 0, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0, 0.5];

  /** Vẽ cả tờ giấy của một lần gấp ở giây q. giayCu = sắc trời cũ (mặt trước của tờ giấy). */
  function veGiay(ctx, s, q, dir, giayCu) {
    var w = s.w;
    var h = s.h;
    var i;
    var thu = dir > 0 ? THU_THUAN : THU_NGUOC;
    var thu2 = dir > 0 ? THU2_THUAN : THU2_NGUOC;
    for (i = 0; i < 4; i++) {
      TH1[thu[i]] = gocGap(q, i * G1_NHIP, G1_DAI);
      TH2[thu2[i]] = gocGap(q, G2_VAO + i * G2_NHIP, G2_DAI);
    }
    var xong1 = q >= 3 * G1_NHIP + G1_DAI;

    if (q < CO_VAO) {
      ctx.save();
      ctx.transform(w, 0, 0, h, 0, 0);
      ctx.beginPath();
      if (!xong1) {
        // lượt 1: tờ giấy phẳng = khung trừ các góc đã nhấc
        for (i = 0; i < 4; i++) {
          if (TH1[i] <= 0.001) ctx.lineTo(GOC[i][0], GOC[i][1]);
          ctx.lineTo(GIUA[i][0], GIUA[i][1]);
        }
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(giayCu, 0, 0, 1, 1);
      } else {
        // lượt 2: hình thoi (toàn mặt lưng các vạt lượt 1) trừ các đỉnh đã nhấc
        for (i = 0; i < 4; i++) {
          if (TH2[i] <= 0.001) ctx.lineTo(GIUA[i][0], GIUA[i][1]);
          ctx.lineTo(GIUA2[i][0], GIUA2[i][1]);
        }
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(s.giay, 0, 0, 1, 1);
        ctx.fillStyle = 'rgba(90, 50, 60, .04)';
        ctx.fillRect(0, 0, 1, 1);
        // chữ X chỗ bốn vạt lượt 1 giáp nhau — vẽ TRONG vùng cắt, kẻo đỉnh đã gập đi mà nét vẫn thò ra ngoài
        // (đổi về toạ độ điểm ảnh nhưng GIỮ vùng cắt: nét nằm trong save/restore của vùng cắt)
        ctx.scale(1 / w, 1 / h);
        ctx.beginPath();
        for (i = 0; i < NEP_THOI.length; i += 4) {
          ctx.moveTo(NEP_THOI[i] * w, NEP_THOI[i + 1] * h);
          ctx.lineTo(NEP_THOI[i + 2] * w, NEP_THOI[i + 3] * h);
        }
        ctx.strokeStyle = 'rgba(150, 110, 100, .35)';
        ctx.lineWidth = Math.max(1, s.u * 0.07);
        ctx.stroke();
      }
      ctx.restore();
      if (!xong1) {
        // vạt nhấc sau nằm đè vạt nhấc trước
        for (i = 0; i < 4; i++) veVat(ctx, s, VAT1[thu[i]], TH1[thu[i]], giayCu);
      } else {
        for (i = 0; i < 4; i++) veVat(ctx, s, VAT2[thu2[i]], TH2[thu2[i]], null);
      }
      return;
    }

    // co về tâm: ô vuông giấy (đã gập đủ) xoay 45° và thu nhỏ thành hình vuông thật, rồi hoá hạc
    var e = E.clamp01((q - CO_VAO) / CO_DAI);
    var k = 1 - E.smooth(e) * 0.97;
    var a = 1 - E.smooth((e - 0.65) / 0.35);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(dir * Math.PI / 4 * E.smooth(e * 1.2));
    var rx = w * 0.25 * k;
    var ry = h * 0.25 * k + (rx - h * 0.25 * k) * E.smooth(e);
    ctx.beginPath();
    ctx.rect(-rx, -ry, rx * 2, ry * 2);
    ctx.clip();
    ctx.drawImage(s.giay, -rx, -ry, rx * 2, ry * 2);
    ctx.fillStyle = 'rgba(90, 50, 60, ' + (0.04 + 0.16 * e).toFixed(3) + ')';
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    ctx.beginPath();
    ctx.moveTo(-rx, -ry);
    ctx.lineTo(rx, ry);
    ctx.moveTo(rx, -ry);
    ctx.lineTo(-rx, ry);
    ctx.moveTo(0, -ry);
    ctx.lineTo(0, ry);
    ctx.moveTo(-rx, 0);
    ctx.lineTo(rx, 0);
    ctx.strokeStyle = 'rgba(150, 110, 100, .35)';
    ctx.lineWidth = Math.max(1, s.u * 0.07);
    ctx.stroke();
    ctx.restore();
  }

  /** Vị trí hạc lớn tại giây q của lần gấp: out = [x, y]. */
  function viTriHac(s, q, dir, out) {
    var f = Math.max(0, q - HAC_BAY) / 0.45;
    out[0] = s.w / 2 + dir * s.w * 0.1 * f * f;
    out[1] = s.h / 2 - s.h * 0.8 * Math.pow(f, 1.6);
  }

  /** Phần gió của một lần gấp lên dây ở x: [góc lệch (đơn vị 1), xoắn (đơn vị 1)]. Gió hắt từ tâm ra hai bên. */
  function gio(s, x, q, dir, out) {
    var lech = (x - s.w / 2) / (s.w * 0.3);
    lech = lech < -1 ? -1 : lech > 1 ? 1 : lech;
    var qd = q - (0.12 + 0.3 * Math.abs(x - s.w / 2) / (s.w / 2));
    if (qd <= 0 || qd >= GIO_HET) {
      out[0] = 0;
      out[1] = 0;
      return;
    }
    var huong = lech * 0.8 + dir * 0.35;
    var het = E.smooth((GIO_HET - qd) / 1.3);
    var vao = E.smooth(qd / 0.2);
    out[0] = huong * Math.sin(qd * 3.3) * Math.exp(-qd / 0.85) * vao * het;
    out[1] = huong * (qd / 0.6) * Math.exp(1 - qd / 0.6) * het;
  }

  var TMP = [0, 0];
  var GIO = [0, 0];

  E.define('hac-giay', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var W = Math.round(w);
      var H = Math.round(h);
      var i;
      var day = 0.55 + s.density * 0.75;

      // ── Nền: ba sắc trời rạng đông (mây sớm dùng chung) + vệt nắng xiên + mặt lưng giấy ──
      var ox = -w * 0.06;
      var oy = h * (s.portrait ? 0.9 : 0.96);
      s.mt = { x: ox, y: oy };
      var NW = 220;
      var NH = Math.max(40, Math.round(NW * h / w));
      var may = buildMay(NW, NH);
      var nhoe = E.makeCanvas(W, H);
      var gn = nhoe.getContext('2d');
      gn.filter = 'blur(' + Math.round(Math.min(W, H) * 0.008) + 'px)';
      gn.drawImage(may, 0, 0, W, H);
      gn.filter = 'none';
      s.nen = [];
      for (i = 0; i < SAC.length; i++) s.nen.push(buildNen(W, H, SAC[i], ox, oy, nhoe, s.portrait));
      s.tia = buildTia(W, H, ox, oy, rand);
      s.giay = buildGiay(Math.max(2, Math.round(W / 2)), Math.max(2, Math.round(H / 2)), rand);

      // ── Sprite ──
      s.bui = E.glow(Math.max(4, Math.round(s.u * 1.1)), [[0, 'rgba(255, 250, 236, 1)'], [0.3, 'rgba(255, 220, 180, .4)'], [1, 'rgba(255, 210, 170, 0)']]);
      s.loe = E.glow(Math.max(16, Math.round(s.u * 16)), [[0, 'rgba(255, 244, 222, .8)'], [0.2, 'rgba(255, 210, 180, .35)'], [0.55, 'rgba(255, 170, 170, .08)'], [1, 'rgba(255, 170, 170, 0)']]);
      s.cuom = buildCuom(s.u * 0.42);

      // ── Rèm hạc ──
      var day0 = [];
      var k;
      if (s.portrait) {
        var xs = [0.04, 0.1];
        for (k = 0; k < xs.length; k++) {
          var lopP = k === 1 ? 0 : 1;
          day0.push(taoDay(s, rand, w * xs[k], h * (0.72 + rand() * 0.22), lopP));
          day0.push(taoDay(s, rand, w * (1 - xs[k]), h * (0.72 + rand() * 0.22), lopP));
        }
        // diềm trên: dây ngắn, dài ở hai đầu, ngắn dần vào giữa; đáy hạc phải trên 0.27h
        for (k = 0; k < 8; k++) {
          var xt = 0.17 + k * 0.0943;
          var lech = Math.abs(xt - 0.5) / 0.34;
          day0.push(taoDay(s, rand, w * xt, h * (0.075 + 0.115 * lech * lech), k % 2, 3));
        }
      } else {
        var xl = [0.032, 0.088, 0.142];
        for (k = 0; k < xl.length; k++) {
          var lopL = k % 2 ? 0 : 1;
          day0.push(taoDay(s, rand, w * xl[k], h * (0.6 + rand() * 0.32), lopL));
          day0.push(taoDay(s, rand, w * (1 - xl[k]), h * (0.6 + rand() * 0.32), lopL));
        }
        for (k = 0; k < 9; k++) {
          var xt2 = 0.225 + k * 0.06875;
          var lech2 = Math.abs(xt2 - 0.5) / 0.285;
          day0.push(taoDay(s, rand, w * xt2, h * (0.07 + 0.1 * lech2 * lech2), k % 2, 2));
        }
      }
      day0.sort(function (a, b) { return a.lop - b.lop; });
      for (i = 0; i < day0.length; i++) {
        var dy = day0[i];
        for (k = 0; k < dy.hac.length; k++) dy.hac[k].troi = mauTroi(Math.min(1, dy.hac[k].d / h));
      }
      s.day = day0;

      // ── Bụi nắng bay ──
      var bui = [];
      var soBui = Math.round(70 * day);
      for (i = 0; i < soBui; i++) {
        bui.push({
          x: rand(), y: rand(),
          vx: (rand() - 0.3) * 0.006, vy: 0.008 + rand() * 0.014,
          dd: 0.4 + rand() * 1.2, sp: 0.3 + rand() * 0.5,
          ph: rand() * TAU, lsp: 1 + rand() * 2.5,
          r: 0.35 + Math.pow(rand(), 2) * 0.8
        });
      }
      s.buiBay = bui;
      s.troiGiua = mauTroi(0.45);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var cx = w / 2;
      var cy = h / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var gone = ev && ev.dropsGone ? ev.dropsGone : 0;
      var manh = Math.min(1, s.burst);
      var NS = s.nen.length;

      // giờ bắt đầu thật của từng lần gấp (xâu chuỗi: lần sau đợi giấy lần trước biến mất)
      var gap = [];
      var truoc = -1e9;
      var nen = s.nen[gone % NS];
      for (i = 0; i < drops.length; i++) {
        var sb = Math.max(drops[i], truoc + GAP_KHOA);
        truoc = sb;
        var idx = gone + i + 1;
        var q = t - sb;
        gap.push({ q: q, dir: idx % 2 ? 1 : -1, cu: s.nen[(idx - 1) % NS] });
        if (q >= 0) nen = s.nen[idx % NS];
      }

      // ── trời của cảnh hiện tại (sắc mới nằm dưới tờ giấy đang gấp) ──
      ctx.drawImage(nen, 0, 0);

      // ── tờ giấy đang gấp (mặt trước = trời sắc cũ; rèm hạc vẽ sau nên vẫn treo trước giấy) ──
      for (i = 0; i < gap.length; i++) {
        if (gap[i].q >= 0 && gap[i].q < CO_VAO + CO_DAI) veGiay(ctx, s, gap[i].q, gap[i].dir, gap[i].cu);
      }

      // ── vệt nắng xiên: thở chậm, lắc nhẹ quanh mặt trời ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.62 + 0.18 * Math.sin(t * 0.37);
      ctx.translate(s.mt.x, s.mt.y);
      ctx.rotate(Math.sin(t * 0.11) * 0.018);
      ctx.translate(-s.mt.x, -s.mt.y);
      ctx.drawImage(s.tia, 0, 0);
      ctx.restore();

      // ── bụi nắng (bị gió hắt ra hai bên) ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var Rb = s.bui.width / 2;
      var mx = w * 1.1;
      var my = h * 1.1;
      for (i = 0; i < s.buiBay.length; i++) {
        var b = s.buiBay[i];
        var px = ((b.x * w + t * b.vx * w + Math.sin(t * b.sp + b.ph) * u * b.dd * 2) % mx + mx) % mx - w * 0.05;
        var py = ((b.y * h - t * b.vy * h) % my + my) % my - h * 0.05;
        var day = 0;
        for (k = 0; k < gap.length; k++) {
          var qq = gap[k].q - 0.3;
          if (qq > 0 && qq < 4) day += (qq / 0.6) * Math.exp(1 - qq / 0.6) * E.smooth((4 - qq) / 1.2);
        }
        px += (px - cx) / (w / 2) * day * u * 6 * manh;
        var ex = (px - cx) / (w * (s.portrait ? 0.46 : 0.33));
        var ey = (py - cy) / (h * (s.portrait ? 0.25 : 0.31));
        var ne = E.smooth((ex * ex + ey * ey - 0.7) / 0.6);
        if (ne < 0.02) continue;
        var nh = 0.5 + 0.5 * Math.sin(t * b.lsp + b.ph * 3);
        ctx.globalAlpha = ne * (0.2 + 0.6 * nh * nh);
        var r = Rb * b.r * (0.7 + 0.4 * nh);
        ctx.drawImage(s.bui, px - r, py - r, r * 2, r * 2);
      }
      ctx.restore();

      // ── rèm hạc ──
      var Rc = s.cuom.width / 2;
      for (i = 0; i < s.day.length; i++) {
        var dy = s.day[i];
        var th = dy.bien * Math.sin(t * dy.om + dy.ph) + dy.bien * 0.35 * Math.sin(t * dy.om * 2.3 + dy.ph2);
        var xoan = 0;
        for (k = 0; k < gap.length; k++) {
          if (gap[k].q <= 0) continue;
          gio(s, dy.x0, gap[k].q, gap[k].dir, GIO);
          th += GIO[0] * 0.16 * manh * Math.sqrt(s.h * 0.5 / dy.L);
          xoan += GIO[1] * 2.4 * manh;
        }
        var sn = Math.sin(th);
        var cs = Math.cos(th);
        var y0 = -u;
        var cong = u * 0.5 * Math.sin(t * dy.om * 1.7 + dy.ph2);
        ctx.strokeStyle = dy.lop ? 'rgba(255, 236, 214, .5)' : 'rgba(236, 206, 214, .32)';
        ctx.lineWidth = Math.max(1, u * (dy.lop ? 0.1 : 0.07));
        ctx.beginPath();
        ctx.moveTo(dy.x0, y0);
        for (k = 1; k <= 6; k++) {
          var dd = dy.L * k / 6;
          var f = dd / dy.L;
          ctx.lineTo(dy.x0 + dd * sn + cong * f * f, y0 + dd * cs);
        }
        ctx.stroke();
        var xe = dy.x0 + dy.L * sn + cong;
        var ye = y0 + dy.L * cs;
        ctx.strokeStyle = dy.lop ? 'rgba(246, 206, 150, .7)' : 'rgba(220, 180, 160, .45)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.beginPath();
        for (k = -2; k <= 2; k++) {
          ctx.moveTo(xe, ye);
          ctx.lineTo(xe + k * u * 0.14 + sn * u * 1.4, ye + u * 1.4 * cs);
        }
        ctx.stroke();
        var rc = Rc * (dy.lop ? 1 : 0.75);
        ctx.globalAlpha = dy.lop ? 1 : 0.7;
        ctx.drawImage(s.cuom, xe - rc, ye - rc, rc * 2, rc * 2);
        for (k = 0; k < dy.hac.length; k++) {
          var hk = dy.hac[k];
          var fk = hk.d / dy.L;
          var hx = dy.x0 + hk.d * sn + cong * fk * fk;
          var hy = y0 + hk.d * cs;
          var dc = hk.d - dy.S * 1.25;
          if (dc > 0) {
            var fc = dc / dy.L;
            ctx.globalAlpha = dy.lop ? 1 : 0.7;
            ctx.drawImage(s.cuom, dy.x0 + dc * sn + cong * fc * fc - rc, y0 + dc * cs - rc, rc * 2, rc * 2);
          }
          ctx.globalAlpha = 1;
          var yaw = hk.yaw + hk.ybien * Math.sin(t * hk.ysp + hk.yph) + xoan * (0.7 + 0.6 * fk);
          veHac(ctx, hx, hy, dy.S, yaw, 0.42, th * 1.4, 0.16, hk.mau, dy.lop ? 0.06 : 0.3, hk.troi);
        }
      }
      ctx.globalAlpha = 1;

      // ── tối nhẹ bốn góc phủ lên rèm hạc (phần nặng đã nướng trong trời) ──
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.4, cx, cy, Math.max(w, h) * 0.82);
      vig.addColorStop(0, 'rgba(14, 8, 30, 0)');
      vig.addColorStop(1, 'rgba(14, 8, 30, .22)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // ── hạc lớn thành hình từ tờ giấy rồi bay vút lên (vẽ sau cùng để hạc sáng rõ; tâm trống từ ~1 s) ──
      for (i = 0; i < gap.length; i++) {
        var g = gap[i];
        var q2 = g.q;
        if (q2 < CO_VAO || q2 > HAC_HET) continue;
        // loé sáng lúc giấy hoá hạc
        var loe = Math.exp(-Math.pow((q2 - 0.74) / 0.09, 2)) * manh;
        if (loe > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = loe * 0.9;
          var Rl = s.loe.width / 2 * (0.6 + 0.6 * loe);
          ctx.drawImage(s.loe, cx - Rl, cy - Rl, Rl * 2, Rl * 2);
          ctx.restore();
        }
        if (q2 < HAC_VAO) continue;
        // vệt bụi nắng sau hạc
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (k = 1; k <= 16; k++) {
          var tuoi = k * 0.04;
          if (q2 - tuoi < HAC_BAY) break;
          viTriHac(s, q2 - tuoi, g.dir, TMP);
          var hs1 = E.hash2(k, i + 3);
          var hs2 = E.hash2(k, 57);
          var bx = TMP[0] + (hs1 - 0.5) * u * 3 * (1 + tuoi * 4);
          var by = TMP[1] + u * 1.5 + tuoi * tuoi * u * 10 + (hs2 - 0.5) * u * 2;
          var nh2 = 0.5 + 0.5 * Math.sin(q2 * (9 + hs2 * 8) + hs1 * 20);
          ctx.globalAlpha = manh * (1 - k / 17) * (0.4 + 0.6 * nh2) * E.smooth((HAC_HET - q2) / 0.3);
          var r2 = Rb * (0.5 + hs2 * 0.6);
          ctx.drawImage(s.bui, bx - r2, by - r2, r2 * 2, r2 * 2);
        }
        ctx.restore();
        viTriHac(s, q2, g.dir, TMP);
        if (TMP[1] < -u * 12) continue;
        var lon = E.smooth((q2 - HAC_VAO) / 0.12);
        var S = u * (s.portrait ? 8 : 7) * (0.35 + 0.65 * lon) * (0.4 + 0.6 * manh);
        var vo = 0.2 + 0.85 * Math.sin((q2 - HAC_VAO) * 15);
        var yawF = g.dir > 0 ? Math.PI + 0.75 : -0.75;
        // ngóc đầu theo hướng bay lên
        var roll = -g.dir * (0.1 + 0.3 * E.smooth((q2 - HAC_BAY) / 0.2));
        ctx.globalAlpha = lon;
        veHac(ctx, TMP[0], TMP[1], S, yawF, 0.3, roll, vo, GIAY[0], 0, s.troiGiua);
        ctx.globalAlpha = 1;
      }
    }
  });
})();
