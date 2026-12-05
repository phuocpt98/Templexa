/*
 * Mẫu cưới "Cẩm Thạch Vân Vàng" (cam-thach) — đợt 4.
 *
 * Tông: sang trọng hiện đại — mặt đá cẩm thạch ĐEN bóng (Nero Marquina, ánh xanh rêu thẫm) chạy vân VÀNG KIM, vân
 * trắng khói mảnh và vết nứt li ti; chữ trắng ngà nằm trên vùng giữa đá thưa vân, tối.
 *
 * NỀN: ba phiến đá dựng sẵn trong layout (xoay vòng theo cảnh):
 *   0 · đen vân vàng   1 · xanh ngọc lục bảo vân vàng   2 · hồng rượu vang vân vàng-bạc
 *   Vân sinh bằng nhiễu fbm có biến dạng miền (domain warping): vân = ĐƯỜNG ĐỒNG MỨC của trường nhiễu đã uốn. Bề dày
 *   vân tính theo KHOẢNG CÁCH ĐIỂM ẢNH tới đường đồng mức (|n − L| / |∇n|), nên nét sắc ở mọi độ phân giải dù trường
 *   nhiễu chỉ tính ở nửa độ phân giải. Ba phiến dùng chung một trường nhiễu nhưng lật khác nhau (thường / lật ngang /
 *   lật dọc) + bảng màu riêng — nhờ vậy dựng một lần, rẻ gấp ba.
 *   Vân dày ở bốn góc / hai bên, giữa màn vân thưa và tối cho chữ.
 *   Chuyển động lúc yên (tính thẳng từ t): ánh kim TRƯỢT dọc vân vàng (lớp vân vàng riêng × dải sáng chạy chéo),
 *   vệt bóng phản chiếu mềm trượt chậm qua mặt đá, điểm loé trên vân vàng, bụi vàng li ti trôi.
 *
 * CHUYỂN CẢNH = "SƠN LỎNG CUỘN CHẢY" (fluid art / acrylic pour): từ 1–3 điểm ở mép khung, dòng sơn lỏng màu của
 * phiến mới đổ xuống, lan toả thành các VÒNG SƠN đồng tâm (tối · trung · nhấn · vàng kim · trắng khói) bị kéo dãn,
 * xoắn cuộn, có TẾ BÀO (cells) trôi theo dòng; mép trước là một môi VÀNG LỎNG lấp lánh. Các dòng gặp nhau tạo đường
 * nối như tranh đổ sơn thật. Dòng chảy quét kín màn (≈0.72 nhịp gốc), chậm dần rồi LẮNG LẠI ĐÔNG CỨNG thành phiến cẩm
 * thạch mới — lắng từ GIỮA ra GÓC (giữa sạch trước ~0.92), vân vàng của phiến mới loé sáng một nhịp theo sóng lắng.
 *   Cách làm: sơn lỏng tính ở ⅓ độ phân giải vào ImageData mỗi khung (khoảng cách / góc / sin(kθ) tới từng điểm đổ,
 *   nhiễu uốn, khoảng cách tới tâm đều dựng sẵn trong layout — mỗi điểm ảnh mỗi khung chỉ còn vài phép nhân + 1 sin).
 *   Cùng vòng lặp ghi thêm MẶT NẠ "đã lắng"; phiến mới (độ phân giải đầy đủ, kèm ánh kim + loé vàng) được cắt bằng
 *   mặt nạ đó (destination-in) rồi mới phủ lớp sơn còn lỏng lên trên.
 *   Mốc sát nhau: vẽ CHỒNG theo thứ tự như hoang-hon-sao — phiến trước mốc đang chạy sớm nhất → kết quả mốc 1 → mốc 2.
 *   Một mốc rời danh sách "đang chạy" chỉ khi mặt nạ lắng đã = 1 khắp màn và loé vàng đã tắt → không nhảy hình.
 *
 * Nhịp: viết theo nhịp GỐC 1.4 s, khai cham 1.5 (effect-2d dời mốc). Gốc: phủ kín màn 0.72, giữa lắng 0.62 → 0.92,
 * góc lắng xong 1.3, loé vàng đỉnh 1.0 (σ 0.14), hết hẳn 1.5.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Không Math.random trong draw.
 * ⚠️ .stage::before (template.css) phủ ellipse TỐI giữa màn lên trên canvas → sơn lỏng giữ tông đậm, dải trắng
 *    mảnh và mờ, giữa màn còn bị hạ sáng thêm khi sơn đi qua, để không thành mảng xám bẩn.
 * ⚠️ Lắng phải bắt đầu SAU khi điểm đó đã bị sơn phủ: thời điểm lắng ở góc (1.0) > lúc phủ kín (0.72).
 * ⚠️ Ánh kim, điểm loé thuộc về TỪNG phiến: lúc chuyển cảnh, điểm loé của phiến cũ lặng dần khi sơn tràn tới, của
 *    phiến mới hiện dần sau khi lắng — trọng số nhân dồn qua các mốc nên mốc sát nhau cũng liền mạch.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var FS = 3;              // sơn lỏng tính ở 1/FS độ phân giải
  var T_PHU = 0.72;        // (nhịp gốc) dòng sơn phủ kín màn
  var LANG0 = 0.62;        // giữa màn bắt đầu lắng
  var LANG_GOC = 0.38;     // góc bắt đầu lắng muộn hơn giữa chừng này
  var LANG_W = 0.3;        // mỗi điểm lắng trong chừng này
  var LOE = 1.0;           // đỉnh loé vân vàng của phiến mới
  var LOE_S = 0.14;
  var LANG_XONG = LANG0 + LANG_GOC + LANG_W; // = 1.3: mọi điểm đã lắng hẳn
  var HET = 1.5;           // mốc thôi là "đang chạy"
  var VONG = 15;           // số vòng sơn trên một đường chéo khung

  /* Bảng màu ba phiến: nền tối, nền sâu (mây đá), quầng ấm quanh vân vàng, vân trắng, vàng sẫm, vàng sáng,
     + màu sơn: [tối, trung, nhấn] */
  var PHIEN = [
    { nen0: [5, 7, 6], nen1: [22, 30, 26], quang: [46, 36, 16], trang: [214, 216, 206], vang0: [168, 116, 38], vang1: [255, 220, 140],
      son: [[8, 11, 10], [34, 44, 38], [70, 78, 68]] },
    { nen0: [2, 20, 15], nen1: [12, 66, 50], quang: [40, 44, 16], trang: [196, 226, 210], vang0: [172, 124, 40], vang1: [255, 222, 146],
      son: [[3, 26, 20], [10, 70, 54], [24, 120, 92]] },
    { nen0: [22, 4, 10], nen1: [78, 18, 36], quang: [60, 30, 18], trang: [222, 214, 224], vang0: [176, 124, 52], vang1: [255, 226, 168],
      son: [[30, 6, 14], [92, 24, 42], [172, 84, 88]] }
  ];
  var BIEN = [[0, 0], [1, 0], [0, 1]]; // lật ngang / lật dọc cho từng phiến

  /* Điểm đổ sơn (toạ độ 0..1 theo khung) — ba kiểu, xoay vòng theo cảnh */
  var DO_NGANG = [
    [[0.1, 0.12]],
    [[0.92, 0.1], [0.12, 0.9]],
    [[0.5, -0.04], [0.02, 0.72], [0.98, 0.78]]
  ];
  var DO_DOC = [
    [[0.18, 0.06]],
    [[0.9, 0.08], [0.1, 0.92]],
    [[0.5, -0.02], [0.02, 0.6], [0.98, 0.66]]
  ];

  /* ── nhiễu giá trị nhanh (bảng hoán vị dựng từ s.rand) ── */
  var PERM = new Uint8Array(512);
  var VAL = new Float32Array(256);

  function seedNoise(rand) {
    var i;
    var p = [];
    for (i = 0; i < 256; i++) {
      p.push(i);
      VAL[i] = rand();
    }
    for (i = 255; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (i = 0; i < 512; i++) PERM[i] = p[i & 255];
  }

  function vn(x, y) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    xi &= 255;
    yi &= 255;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = VAL[PERM[PERM[xi] + yi]];
    var b = VAL[PERM[PERM[xi + 1] + yi]];
    var c = VAL[PERM[PERM[xi] + yi + 1]];
    var d = VAL[PERM[PERM[xi + 1] + yi + 1]];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  /** fbm xoay mỗi quãng tám (bớt vết lưới). */
  function fbm(x, y, oct) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < oct; o++) {
      v += vn(x, y) * amp;
      tong += amp;
      var nx = 1.6 * x + 1.2 * y + 17.3;
      y = -1.2 * x + 1.6 * y + 9.1;
      x = nx;
      amp *= 0.5;
    }
    return v / tong;
  }

  function sm(a, b, x) {
    var k = (x - a) / (b - a);
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return k * k * (3 - 2 * k);
  }

  function bump(f, c, w) {
    var k = (f - c) / w;
    k = 1 - k * k;
    return k > 0 ? k * k : 0;
  }

  function rgb(c, a) {
    return 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + a + ')';
  }

  /** Độ "xa giữa" theo ellipse vùng chữ: < ~0.8 là trong vùng chữ. */
  function xaGiua(x, y, portrait) {
    var ex = (x - 0.5) / (portrait ? 0.5 : 0.36);
    var ey = (y - 0.5) / (portrait ? 0.24 : 0.31);
    return Math.sqrt(ex * ex + ey * ey);
  }

  /* ── Trường nhiễu vân đá (nửa độ phân giải): giá trị + độ lớn gradient của 3 trường + mây đá ── */
  function buildFields(W, H) {
    var FW = Math.ceil(W / 2) + 2;
    var FH = Math.ceil(H / 2) + 2;
    var N = FW * FH;
    var f = {
      FW: FW, FH: FH,
      n1: new Float32Array(N), n2: new Float32Array(N), n3: new Float32Array(N), cl: new Float32Array(N),
      g1: new Float32Array(N), g2: new Float32Array(N), g3: new Float32Array(N)
    };
    var sc = 3.4 / Math.min(W, H) * 2;     // ~3.4 đơn vị nhiễu trên cạnh ngắn
    var ca = Math.cos(0.55);
    var sa = Math.sin(0.55);
    for (var j = 0; j < FH; j++) {
      for (var i = 0; i < FW; i++) {
        // xoay + kéo dãn → vân chảy chéo, dài
        var X = (i - FW / 2) * sc;
        var Y = (j - FH / 2) * sc;
        var a = (X * ca + Y * sa) * 0.62 + 40;
        var b = (-X * sa + Y * ca) * 1.15 + 40;
        var qx = fbm(a * 0.7, b * 0.7, 3);
        var qy = fbm(a * 0.7 + 5.2, b * 0.7 + 1.3, 3);
        var k = j * FW + i;
        f.cl[k] = qx;
        f.n1[k] = fbm(a + 2.6 * qx, b + 2.6 * qy, 5);
        f.n2[k] = fbm(a * 1.25 + 3.2 * qy + 8.1, b * 1.25 + 3.2 * qx + 2.7, 5);
        f.n3[k] = fbm(a * 3.1 + 1.6 * qx + 3.3, b * 3.1 + 1.6 * qy + 6.6, 4);
      }
    }
    [['n1', 'g1'], ['n2', 'g2'], ['n3', 'g3']].forEach(function (p) {
      var n = f[p[0]];
      var g = f[p[1]];
      for (var y = 0; y < FH; y++) {
        for (var x = 0; x < FW; x++) {
          var x0 = x > 0 ? x - 1 : x;
          var x1 = x < FW - 1 ? x + 1 : x;
          var y0 = y > 0 ? y - 1 : y;
          var y1 = y < FH - 1 ? y + 1 : y;
          var dx = (n[y * FW + x1] - n[y * FW + x0]) / (x1 - x0);
          var dy = (n[y1 * FW + x] - n[y0 * FW + x]) / (y1 - y0);
          g[y * FW + x] = Math.sqrt(dx * dx + dy * dy) + 1e-5;
        }
      }
      var tb = 0;
      for (var q = 0; q < g.length; q++) tb += g[q];
      f[p[1] + 'tb'] = tb / g.length;
    });
    return f;
  }

  /** Dựng một phiến đá đầy đủ độ phân giải + lớp vân vàng riêng (cho ánh kim / loé) + điểm loé trên vân vàng. */
  function buildSlab(W, H, F, P, bien, portrait, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    var cv = E.makeCanvas(W, H);
    var gv = cv.getContext('2d');
    var imv = gv.createImageData(W, H);
    var dv = imv.data;
    var FW = F.FW;
    var ung = [];
    // gradient sàn: chỗ trường nhiễu phẳng (đỉnh / đáy) không mọc vân béo khép vòng
    var gs1 = F.g1tb * 0.7;
    var gs2 = F.g2tb * 0.6;
    var n1 = F.n1, n2 = F.n2, n3 = F.n3, cl = F.cl, g1 = F.g1, g2 = F.g2, g3 = F.g3;

    for (var y = 0; y < H; y++) {
      var sy = bien[1] ? H - 1 - y : y;
      var fy = sy * 0.5;
      var y0 = Math.floor(fy);
      var ty = fy - y0;
      var yv = y / H;
      for (var x = 0; x < W; x++) {
        var sx = bien[0] ? W - 1 - x : x;
        var fx = sx * 0.5;
        var x0 = Math.floor(fx);
        var tx = fx - x0;
        var k00 = y0 * FW + x0;
        var k10 = k00 + 1;
        var k01 = k00 + FW;
        var k11 = k01 + 1;
        var w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        var N1 = n1[k00] * w00 + n1[k10] * w10 + n1[k01] * w01 + n1[k11] * w11;
        var N2 = n2[k00] * w00 + n2[k10] * w10 + n2[k01] * w01 + n2[k11] * w11;
        var N3 = n3[k00] * w00 + n3[k10] * w10 + n3[k01] * w01 + n3[k11] * w11;
        var CL = cl[k00] * w00 + cl[k10] * w10 + cl[k01] * w01 + cl[k11] * w11;
        var G1 = g1[k00] * w00 + g1[k10] * w10 + g1[k01] * w01 + g1[k11] * w11;
        var G2 = g2[k00] * w00 + g2[k10] * w10 + g2[k01] * w01 + g2[k11] * w11;
        var G3 = g3[k00] * w00 + g3[k10] * w10 + g3[k01] * w01 + g3[k11] * w11;

        // vân dày ở góc / hai bên, giữa thưa
        var xg = xaGiua(x / W, yv, portrait);
        var day = 0.1 + 0.9 * sm(0.7, 1.45, xg);

        // vân vàng chính: khoảng cách (điểm ảnh đầy đủ) tới đường đồng mức n1 = 0.5; bề dày đổi theo mây đá
        var d1 = 2 * Math.abs(N1 - 0.5) / Math.max(G1, gs1);
        var wg = 0.9 + 2.6 * sm(0.35, 0.7, CL);
        var vg = Math.exp(-(d1 / wg) * (d1 / wg));
        var haloV = Math.exp(-(d1 / (wg * 6)) * (d1 / (wg * 6)));
        // vân vàng phụ mảnh, chỉ hiện từng đoạn
        var d1b = 2 * Math.abs(N1 - 0.37) / Math.max(G1, gs1);
        var vg2 = Math.exp(-(d1b / 0.7) * (d1b / 0.7)) * sm(0.48, 0.62, CL) * 0.75;
        var vang = Math.min(1, (vg + vg2) * day);
        // vân trắng khói: lõi mảnh + khói loang
        var d2 = 2 * Math.abs(N2 - 0.5) / Math.max(G2, gs2);
        var gate2 = 0.12 + 0.88 * sm(0.42, 0.62, N3) * sm(0.35, 0.6, CL);
        var trang = (Math.exp(-(d2 / 0.8) * (d2 / 0.8)) * 0.5 + Math.exp(-(d2 / 9) * (d2 / 9)) * 0.16) * gate2 * day;
        // vết nứt rất mảnh
        var d3 = 2 * Math.abs(N3 - 0.5) / G3;
        var nut = Math.exp(-(d3 / 0.55) * (d3 / 0.55)) * 0.12 * sm(0.5, 0.7, N2) * day;
        trang = Math.min(1, trang + nut);

        // nền đá: hai sắc theo mây, giữa tối hơn; quầng ấm quanh vân vàng
        var m = sm(0.3, 0.75, CL) * (0.55 + 0.45 * sm(0.25, 0.75, N2));
        var toi = 0.62 + 0.38 * sm(0.4, 1.3, xg);
        var r = (P.nen0[0] + (P.nen1[0] - P.nen0[0]) * m) * toi + P.quang[0] * haloV * day * 0.6;
        var gg = (P.nen0[1] + (P.nen1[1] - P.nen0[1]) * m) * toi + P.quang[1] * haloV * day * 0.6;
        var b = (P.nen0[2] + (P.nen1[2] - P.nen0[2]) * m) * toi + P.quang[2] * haloV * day * 0.6;
        r += (P.trang[0] - r) * trang;
        gg += (P.trang[1] - gg) * trang;
        b += (P.trang[2] - b) * trang;
        // màu vàng đổi dọc vân (sẫm ↔ sáng), lõi sáng hơn
        var sang = sm(0.3, 0.7, N2) * 0.7 + vg * 0.3;
        var vr = P.vang0[0] + (P.vang1[0] - P.vang0[0]) * sang;
        var vgc = P.vang0[1] + (P.vang1[1] - P.vang0[1]) * sang;
        var vb = P.vang0[2] + (P.vang1[2] - P.vang0[2]) * sang;
        r += (vr - r) * vang;
        gg += (vgc - gg) * vang;
        b += (vb - b) * vang;
        // hạt đá li ti (chống vệt bậc màu)
        var hh = ((x * 73856093) ^ (y * 19349663)) & 1023;
        var nz = (hh / 1023 - 0.5) * 4;
        var p = (y * W + x) * 4;
        d[p] = r + nz;
        d[p + 1] = gg + nz;
        d[p + 2] = b + nz;
        d[p + 3] = 255;
        dv[p] = vr;
        dv[p + 1] = vgc;
        dv[p + 2] = vb;
        dv[p + 3] = vang * 255;
        // ứng viên điểm loé: lõi vân vàng, ngoài vùng chữ
        if (vg > 0.85 && day > 0.75 && (hh & 63) === 0) ung.push([x, y]);
      }
    }
    g.putImageData(img, 0, 0);
    gv.putImageData(imv, 0, 0);
    // bóng mặt đá: một quầng phản chiếu rộng, rất nhẹ, góc trên trái
    g.globalCompositeOperation = 'lighter';
    var lg = g.createLinearGradient(0, 0, W * 0.6, H);
    lg.addColorStop(0, 'rgba(255, 250, 235, .05)');
    lg.addColorStop(0.45, 'rgba(255, 250, 235, .012)');
    lg.addColorStop(1, 'rgba(255, 250, 235, 0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';

    var loe = [];
    for (var i = 0; i < 40 && ung.length; i++) {
      var id = Math.floor(rand() * ung.length);
      var q = ung.splice(id, 1)[0];
      loe.push({ x: q[0], y: q[1], pha: rand() * TAU, sp: 0.35 + rand() * 0.6, r: 0.5 + rand() * 0.7 });
    }
    return { nen: c, vang: cv, loe: loe };
  }

  function buildFlare(R) {
    R = Math.max(3, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 252, 236, 1)');
    q.addColorStop(0.12, 'rgba(255, 220, 140, .6)');
    q.addColorStop(0.4, 'rgba(240, 180, 80, .14)');
    q.addColorStop(1, 'rgba(240, 180, 80, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (dd) {
      var lg = g.createLinearGradient(R - dd[0] * R, R - dd[1] * R, R + dd[0] * R, R + dd[1] * R);
      lg.addColorStop(0, 'rgba(255, 240, 200, 0)');
      lg.addColorStop(0.5, 'rgba(255, 244, 214, .8)');
      lg.addColorStop(1, 'rgba(255, 240, 200, 0)');
      g.fillStyle = lg;
      g.fillRect(R - dd[0] * R - dd[1] * R * 0.035, R - dd[1] * R - dd[0] * R * 0.035,
        dd[0] * R * 2 + dd[1] * R * 0.07, dd[1] * R * 2 + dd[0] * R * 0.07);
    });
    return c;
  }

  /** Ô tế bào (cells) 64×64 lặp: mỗi ô giữ tỉ lệ khoảng cách / bán kính tới tế bào gần nhất. */
  function buildCells(rand) {
    var T = 64;
    var a = new Float32Array(T * T);
    for (var i = 0; i < a.length; i++) a[i] = 9;
    for (var n = 0; n < 7; n++) {
      var cx = rand() * T;
      var cy = rand() * T;
      var r = 4 + rand() * 6;
      for (var y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) {
        for (var x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
          var dr = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r;
          var k = (((y % T) + T) % T) * T + (((x % T) + T) % T);
          if (dr < a[k]) a[k] = dr;
        }
      }
    }
    return a;
  }

  /** Dựng sẵn cho sơn lỏng (⅓ độ phân giải): toạ độ cực tới từng điểm đổ, nhiễu uốn, khoảng cách tới giữa. */
  function buildPour(s) {
    var LW = Math.ceil(s.w / FS);
    var LH = Math.ceil(s.h / FS);
    var N = LW * LH;
    var hyp = Math.sqrt(LW * LW + LH * LH);
    var nw = new Float32Array(N);
    var n2 = new Float32Array(N);
    var dc = new Float32Array(N);
    var xg = new Float32Array(N);
    var sc = 4 / Math.min(LW, LH);
    var i, j, k;
    for (j = 0; j < LH; j++) {
      for (i = 0; i < LW; i++) {
        k = j * LW + i;
        nw[k] = fbm(i * sc + 11.1, j * sc + 3.7, 4) - 0.5;
        n2[k] = fbm(i * sc * 1.7 + 51.3, j * sc * 1.7 + 23.9, 3) - 0.5;
        var ux = i / LW - 0.5;
        var uy = j / LH - 0.5;
        dc[k] = Math.min(1, Math.sqrt(ux * ux + uy * uy) / 0.707);
        xg[k] = Math.min(1.5, xaGiua(i / LW, j / LH, s.portrait));
      }
    }
    var kieu = (s.portrait ? DO_DOC : DO_NGANG).map(function (ds) {
      var diem = ds.map(function (p) {
        var px = p[0] * LW;
        var py = p[1] * LH;
        var r = new Float32Array(N);
        var th = new Float32Array(N);
        var s5 = new Float32Array(N);
        var c5 = new Float32Array(N);
        for (var jj = 0; jj < LH; jj++) {
          for (var ii = 0; ii < LW; ii++) {
            var kk = jj * LW + ii;
            var dx = ii - px;
            var dy = jj - py;
            r[kk] = Math.sqrt(dx * dx + dy * dy) / hyp;
            var a = Math.atan2(dy, dx);
            th[kk] = a;
            s5[kk] = Math.sin(5 * a);
            c5[kk] = Math.cos(5 * a);
          }
        }
        return { x: p[0], y: p[1], r: r, th: th, s5: s5, c5: c5, pha: s.rand() * TAU };
      });
      // bán kính cần để phủ kín khung (lấy xa nhất trong các "gần nhất")
      var can = 0;
      for (var q = 0; q < N; q++) {
        var mn = 9;
        for (var m = 0; m < diem.length; m++) mn = Math.min(mn, diem[m].r[q]);
        if (mn > can) can = mn;
      }
      return { diem: diem, R: can * 1.1 + 0.08 };
    });
    var cvs = E.makeCanvas(LW, LH);
    var cvm = E.makeCanvas(LW, LH);
    var gs = cvs.getContext('2d');
    var gm = cvm.getContext('2d');
    s.son = {
      LW: LW, LH: LH, hyp: hyp, nw: nw, n2: n2, dc: dc, xg: xg, kieu: kieu,
      cvs: cvs, cvm: cvm, gs: gs, gm: gm, ims: gs.createImageData(LW, LH), imm: gm.createImageData(LW, LH)
    };
  }

  /** Bán kính dòng sơn (theo phần đường chéo) ở q giây nhịp gốc sau mốc. */
  function banKinh(R, q) {
    var x = Math.max(0, Math.min(1, q / T_PHU));
    return R * x * x * (3 - 2 * x) * (0.35 + 0.65 * x) / (0.35 + 0.65);
  }

  /** Vẽ sơn lỏng của một mốc vào s.son.cvs (màu, alpha = còn lỏng) và s.son.cvm (alpha = đã lắng). */
  function veSon(s, q, kieu, P, cells) {
    var S = s.son;
    var LW = S.LW;
    var N = LW * S.LH;
    var ds = kieu.diem;
    var nd = ds.length;
    var Rq = banKinh(kieu.R, q);
    var vien = 0.004;
    var chay = 1.6 * (1 - Math.exp(-q / 0.55));         // vòng sơn trôi ra ngoài rồi chậm dần, đông lại
    var xoan = 0.9 * (1 - Math.exp(-q / 0.7));
    var lc = Math.cos(q * 2.2);
    var ls = Math.sin(q * 2.2);
    var sd = S.ims.data;
    var md = S.imm.data;
    var c0 = P.son[0], c1 = P.son[1], c2 = P.son[2], cw = P.trang, cg = P.vang1, cg0 = P.vang0;
    var nw = S.nw, n2 = S.n2, dc = S.dc, xg = S.xg;
    var bo = Math.min(1, s.burst);
    for (var k = 0; k < N; k++) {
      var p4 = k * 4;
      // điểm đổ thống trị: rw nhỏ nhất (các dòng gặp nhau thành đường nối)
      var best = 9;
      var bi = 0;
      var w0 = nw[k] * 0.09;
      for (var m = 0; m < nd; m++) {
        var D = ds[m];
        var rk = D.r[k];
        var rw = rk + w0 + 0.02 * (D.s5[k] * lc + D.c5[k] * ls) * (rk < 0.16 ? rk / 0.16 : 1);
        if (rw < best) {
          best = rw;
          bi = m;
        }
      }
      var e = Rq - best;
      if (e <= 0) {
        sd[p4 + 3] = 0;
        md[p4 + 3] = 0;
        continue;
      }
      var cov = e >= vien ? 1 : e / vien;
      var lang = sm(0, 1, (q - LANG0 - LANG_GOC * dc[k]) / LANG_W);
      var DB = ds[bi];
      // pha vòng sơn: đồng tâm, kéo dãn theo nhiễu, xoắn theo góc
      var P2 = best * VONG * (1 + 0.12 * n2[k]) - chay * 3 + xoan * (best < 0.18 ? best / 0.18 : 1) * Math.sin(DB.th[k] * 2 + best * 6 - q * 2.4 + DB.pha) + n2[k] * 0.5;
      var f = P2 - Math.floor(P2);
      // dải màu trong một vòng
      var a1 = sm(0.36, 0.46, f) * (1 - sm(0.86, 0.96, f));
      var r = c0[0] + (c1[0] - c0[0]) * a1;
      var g = c0[1] + (c1[1] - c0[1]) * a1;
      var b = c0[2] + (c1[2] - c0[2]) * a1;
      var a2 = bump(f, 0.64, 0.07);
      r += (c2[0] - r) * a2;
      g += (c2[1] - g) * a2;
      b += (c2[2] - b) * a2;
      // tế bào trôi theo vòng sơn, chỉ ở dải sáng
      var cu = Math.floor(P2 * 9) & 63;
      var cvv = Math.floor((DB.th[k] / TAU + 0.5) * 128 + n2[k] * 12) & 63;
      var dr = cells[cvv * 64 + cu];
      if (dr < 1.25 && a1 > 0.2) {
        var trong = dr < 0.85 ? 1 : 1 - (dr - 0.85) / 0.15;
        trong = trong < 0 ? 0 : trong;
        r += (c0[0] - r) * trong * 0.85 * a1;
        g += (c0[1] - g) * trong * 0.85 * a1;
        b += (c0[2] - b) * trong * 0.85 * a1;
      }
      var aw = bump(f, 0.73, 0.055) * 0.5;
      r += (cw[0] - r) * aw;
      g += (cw[1] - g) * aw;
      b += (cw[2] - b) * aw;
      var vang = bump(f, 0.55, 0.04) + bump(f, 0.8, 0.05) * 0.8;
      if (dr < 1.25 && dr > 0.8) vang += bump(dr, 1.0, 0.2) * a1 * 0.9;    // viền vàng quanh tế bào
      // môi vàng lỏng ở mép trước dòng
      var moi = e < 0.03 ? (1 - e / 0.03) : 0;
      vang = Math.min(1, vang + moi * moi * 1.1 * bo);
      r += (cg0[0] + (cg[0] - cg0[0]) * vang - r) * vang;
      g += (cg0[1] + (cg[1] - cg0[1]) * vang - g) * vang;
      b += (cg0[2] + (cg[2] - cg0[2]) * vang - b) * vang;
      // giữa màn hạ sáng (lớp CSS tối phủ lên + chữ sắp hiện)
      var h = 0.55 + 0.45 * sm(0.45, 1.1, xg[k]);
      sd[p4] = r * h;
      sd[p4 + 1] = g * h;
      sd[p4 + 2] = b * h;
      sd[p4 + 3] = cov * (1 - lang) * 255;
      md[p4 + 3] = cov * lang * 255;
    }
    S.gs.putImageData(S.ims, 0, 0);
    S.gm.putImageData(S.imm, 0, 0);
  }

  /** Lớp ánh kim trượt dọc vân vàng của một phiến → vào canvas tạm s.kim (alpha nhân a). */
  function anhKim(s, ph, t) {
    var g = s.kim.getContext('2d');
    var w = s.w;
    var h = s.h;
    g.globalCompositeOperation = 'copy';
    g.drawImage(ph.vang, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    // dải sáng chạy chéo, lặp chu kỳ; lấy mẫu hàm dải ở các nấc cố định → không bao giờ bật/tắt ở mép
    var lg = g.createLinearGradient(0, 0, w * 0.75, h);
    var BAN = [[0, 0.85], [0.41, 0.6], [0.7, 0.75]];
    for (var o = 0; o <= 32; o++) {
      var x = o / 32;
      var a = 0.1;
      for (var i = 0; i < BAN.length; i++) {
        var c = ((t / 8.5 + BAN[i][0]) % 1) * 1.4 - 0.2;
        var dd = (x - c) / 0.07;
        a += BAN[i][1] * Math.exp(-dd * dd);
      }
      lg.addColorStop(x, 'rgba(0, 0, 0, ' + Math.min(1, a).toFixed(3) + ')');
    }
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    return s.kim;
  }

  E.define('cam-thach', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var W = Math.round(s.w);
      var H = Math.round(s.h);
      var rand = s.rand;
      var i;
      seedNoise(rand);
      var F = buildFields(W, H);
      s.phien = PHIEN.map(function (P, k) {
        return buildSlab(W, H, F, P, BIEN[k], s.portrait, rand);
      });
      s.tam = E.makeCanvas(W, H);
      s.kim = E.makeCanvas(W, H);
      s.flare = buildFlare(s.u * 2.4);
      s.hatVang = buildFlare(s.u * 0.9);
      s.cells = buildCells(rand);
      buildPour(s);
      // bụi vàng li ti
      var day = 0.55 + s.density * 0.75;
      var bui = [];
      for (i = 0; i < Math.round(120 * day); i++) {
        bui.push({ x: rand(), y: rand(), vx: (rand() - 0.5) * 0.006, vy: -0.004 - rand() * 0.008, pha: rand() * TAU,
          sp: 0.6 + rand() * 1.6, r: 0.08 + Math.pow(rand(), 2) * 0.2, to: rand() < 0.12 });
      }
      s.bui = bui;
      // sao lấp lánh trên môi sơn vàng (vị trí dọc mép theo góc)
      var moi = [];
      for (i = 0; i < Math.round(90 * day); i++) moi.push({ g: rand(), lech: rand(), pha: rand() * TAU, sp: 5 + rand() * 8, to: rand() });
      s.moiHat = moi;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i, k;
      var cx = w / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bo = Math.min(1, s.burst);
      var S = s.son;

      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < HET) {
          dau = i;
          break;
        }
      }
      var phNen = s.phien[(goc + dau) % 3];

      /* ── Nền: phiến trước mốc sớm nhất còn chạy + ánh kim trượt ── */
      ctx.drawImage(phNen.nen, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85;
      ctx.drawImage(anhKim(s, phNen, t), 0, 0);
      ctx.restore();

      // trọng số điểm loé từng phiến (nhân dồn qua các mốc → liền mạch khi mốc sát nhau)
      var loeList = [{ ph: phNen, wt: 1 }];
      var dang = [];
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var tat = 1 - sm(0.08, 0.55, q);
        for (k = 0; k < loeList.length; k++) loeList[k].wt *= tat;
        var gi = goc + i + 1;
        var ph = s.phien[gi % 3];
        var P = PHIEN[gi % 3];
        var kieu = S.kieu[(goc + i) % 3];
        loeList.push({ ph: ph, wt: sm(1.0, 1.45, q) });

        // sau LANG_XONG mặt nạ lắng = 1 khắp màn, sơn lỏng = 0 → bỏ hẳn phần tính ImageData (đỡ máy khi mốc sát nhau)
        var conLong = q < LANG_XONG;
        if (conLong) veSon(s, q, kieu, P, s.cells);
        // phiến mới (kèm ánh kim + loé vàng) cắt theo mặt nạ "đã lắng"
        var tg = s.tam.getContext('2d');
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(ph.nen, 0, 0);
        tg.globalCompositeOperation = 'lighter';
        tg.globalAlpha = 0.85;
        tg.drawImage(anhKim(s, ph, t), 0, 0);
        var loe = Math.exp(-((q - LOE) / LOE_S) * ((q - LOE) / LOE_S)) * bo;
        if (loe > 0.004) {
          tg.globalAlpha = Math.min(1, loe * 1.1);
          tg.drawImage(ph.vang, 0, 0);
          tg.globalAlpha = Math.min(1, loe * 0.55);
          tg.drawImage(ph.vang, 0, 0);
        }
        tg.globalAlpha = 1;
        if (conLong) {
          tg.globalCompositeOperation = 'destination-in';
          tg.imageSmoothingEnabled = true;
          tg.drawImage(S.cvm, 0, 0, w, h);
        }
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);
        // sơn còn lỏng phủ lên trên
        if (conLong) {
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(S.cvs, 0, 0, w, h);
        }
        dang.push({ q: q, kieu: kieu });
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      /* ── vệt bóng phản chiếu mềm trượt chậm qua mặt đá ── */
      var pb = (t / 16) % 1;
      var bx = -w * 0.6 + pb * w * 2.2;
      ctx.save();
      ctx.translate(bx, h * 0.5);
      ctx.rotate(-0.5);
      var sg = ctx.createLinearGradient(-w * 0.22, 0, w * 0.22, 0);
      sg.addColorStop(0, 'rgba(255, 246, 228, 0)');
      sg.addColorStop(0.5, 'rgba(255, 246, 228, .045)');
      sg.addColorStop(1, 'rgba(255, 246, 228, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-w * 0.22, -(w + h), w * 0.44, (w + h) * 2);
      ctx.restore();

      /* ── điểm loé trên vân vàng ── */
      var Rf = s.flare.width / 2;
      for (k = 0; k < loeList.length; k++) {
        var L = loeList[k];
        if (L.wt < 0.01) continue;
        for (i = 0; i < L.ph.loe.length; i++) {
          var st = L.ph.loe[i];
          var nh = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp + st.pha), 6);
          var a = nh * L.wt;
          if (a < 0.02) continue;
          var R = Rf * st.r * (0.5 + 0.6 * nh);
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(s.flare, st.x - R, st.y - R, R * 2, R * 2);
        }
      }

      /* ── chuyển cảnh: giọt sơn vàng ở điểm đổ + kim tuyến lấp lánh trên môi sơn ── */
      var Rh = s.hatVang.width / 2;
      var diag = Math.sqrt(w * w + h * h);
      for (k = 0; k < dang.length; k++) {
        var Dg = dang[k];
        var q2 = Dg.q;
        var dd = Dg.kieu.diem;
        var Rq = banKinh(Dg.kieu.R, q2);
        var bao = sm(0, 0.12, q2) * (1 - sm(0.55, 0.85, q2)) * bo;
        if (bao < 0.01) continue;
        // giọt đổ: quầng vàng sáng bùng ở điểm đổ rồi dịu
        var gt = sm(0, 0.15, q2) * (1 - sm(0.2, 0.55, q2)) * bo;
        for (i = 0; i < dd.length; i++) {
          if (gt < 0.01) break;
          var gx = dd[i].x * w;
          var gy = dd[i].y * h;
          var gr = Rf * (1.6 + q2 * 8);
          ctx.globalAlpha = Math.min(1, gt * 0.9);
          ctx.drawImage(s.flare, gx - gr, gy - gr, gr * 2, gr * 2);
        }
        // kim tuyến dọc mép trước
        for (i = 0; i < s.moiHat.length; i++) {
          var mh = s.moiHat[i];
          var Dp = dd[Math.floor(mh.g * dd.length) % dd.length];
          var ang = mh.g * dd.length * TAU + Dp.pha;
          var rr = (Rq - 0.004 - mh.lech * 0.02) * diag;
          var x = Dp.x * w + Math.cos(ang) * rr;
          var y = Dp.y * h + Math.sin(ang) * rr;
          if (x < -u || x > w + u || y < -u || y > h + u) continue;
          // chỉ vẽ nếu đây đúng là mép (không nằm trong dòng của điểm đổ khác)
          var trongKhac = false;
          for (var m = 0; m < dd.length; m++) {
            if (dd[m] === Dp) continue;
            var ex = x / diag - dd[m].x * w / diag;
            var ey = y / diag - dd[m].y * h / diag;
            if (Math.sqrt(ex * ex + ey * ey) < Rq - 0.01) trongKhac = true;
          }
          if (trongKhac) continue;
          var lap = 0.5 + 0.5 * Math.sin(q2 * mh.sp + mh.pha);
          var al = bao * (0.3 + 0.7 * lap * lap);
          // trong vùng chữ thì dịu
          al *= 0.4 + 0.6 * sm(0.5, 1.0, xaGiua(x / w, y / h, s.portrait));
          if (al < 0.02) continue;
          ctx.globalAlpha = Math.min(1, al);
          var hr = Rh * (0.5 + mh.to * 0.9) * (0.6 + 0.5 * lap);
          ctx.drawImage(s.hatVang, x - hr, y - hr, hr * 2, hr * 2);
        }
      }

      /* ── bụi vàng li ti trôi ── */
      ctx.fillStyle = 'rgba(255, 214, 140, 1)';
      for (i = 0; i < s.bui.length; i++) {
        var bu = s.bui[i];
        var px = (((bu.x + bu.vx * t) % 1) + 1) % 1;
        var py = (((bu.y + bu.vy * t) % 1) + 1) % 1;
        var lp = 0.5 + 0.5 * Math.sin(t * bu.sp + bu.pha);
        var ab = (0.15 + 0.6 * lp * lp) * (0.35 + 0.65 * sm(0.55, 1.1, xaGiua(px, py, s.portrait)));
        // mờ dần ở mép trên/dưới khi quấn vòng
        ab *= sm(0, 0.05, py) * sm(0, 0.05, 1 - py) * sm(0, 0.03, px) * sm(0, 0.03, 1 - px);
        if (ab < 0.02) continue;
        ctx.globalAlpha = ab;
        if (bu.to) {
          var br = Rh * (0.5 + 0.4 * lp);
          ctx.drawImage(s.hatVang, px * w - br, py * h - br, br * 2, br * 2);
        } else {
          var r0 = Math.max(0.6, u * bu.r);
          ctx.fillRect(px * w - r0, py * h - r0, r0 * 2, r0 * 2);
        }
      }
      ctx.restore();

      /* ── nệm tối nhẹ sau chữ + tối bốn góc ── */
      ctx.save();
      ctx.translate(cx, h * 0.5);
      ctx.scale(s.portrait ? 1 : 1.5, s.portrait ? 1.4 : 1);
      var Rn = Math.min(w, h) * (s.portrait ? 0.42 : 0.4);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, Rn);
      nem.addColorStop(0, 'rgba(4, 4, 4, .3)');
      nem.addColorStop(0.6, 'rgba(4, 4, 4, .12)');
      nem.addColorStop(1, 'rgba(4, 4, 4, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-Rn, -Rn, Rn * 2, Rn * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.45, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(2, 2, 2, 0)');
      vig.addColorStop(1, 'rgba(2, 2, 2, .38)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
