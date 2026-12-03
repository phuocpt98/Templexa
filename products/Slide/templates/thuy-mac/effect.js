/*
 * Mẫu cưới "Thuỷ Mặc Sơn Thuỷ" (thuy-mac) — đợt 10 mẫu 2026-10-27. Mô tả khách thấy: "Tranh thuỷ mặc trên giấy dó:
 * núi mờ sương, mặt trời son; đổi cảnh, mực loang."
 *
 * Tông: mẫu NỀN SÁNG duy nhất — giấy dó NGÀ có thớ sợi, núi MỰC TÀU đậm nhạt, mặt trời và ấn triện SON ĐỎ (#b8332a).
 * Chữ (template.css) là mực nâu đen #2a2420 → nệm sau chữ là màu GIẤY SÁNG rgba(246, 240, 226, …), không phải nệm tối.
 *
 * Nền (dựng sẵn trong layout, mỗi bố cục một canvas): giấy dó (loang màu fbm + thớ sợi mảnh + chấm xơ) → mặt trời son
 * tròn nhạt → các lớp núi xa / giữa / gần vẽ từng điểm ảnh: sống núi lởm chởm theo fbm, mép nhoè, sát sống đậm rồi nhạt
 * dần, vân "thuân" dọc + nét vân trong thân núi, chân núi tan vào sương; lớp xa xanh xám nhạt, lớp gần mực đậm + chấm
 * rêu dọc sống núi → chi tiết riêng của bố cục → vài nét sóng nước nhạt → ấn triện son ở góc. Chừa giữa cho chữ.
 * BA BỐ CỤC KHÁC HẲN NHAU, xoay vòng theo cảnh (2026-10-28, user: "3 bức gần giống nhau"): (0) núi hai bên + mặt trời
 * + thuyền nan; (1) vách đá cao một bên có thác nước mảnh (nước chảy động) + cành thông gân guốc chìa từ góc trên +
 * mặt trời phía đối diện; (2) gò đảo trong sương có chùa ba tầng + đàn hạc trắng mào son + mặt trời thấp. Khổ dọc lật
 * vách / chùa sang bên kia, núi ở chân khung + dải trên.
 * Vẽ mỗi khung: sương trắng trôi ngang chậm (sprite liền mép, các dải ngược chiều), đàn nhạn mực bay ngang dải trên theo
 * chu kỳ (chung mọi bố cục); thuyền nan / nước thác chảy là đồ ĐỘNG RIÊNG của bố cục → veDong() vẽ cắt theo đúng vùng
 * bố cục đó đang chiếm (cả lúc mực đang loang), không bật tắt cái rụp.
 *
 * CHUYỂN CẢNH = GIỌT MỰC LOANG (2026-10-28, user: "tôi muốn có các giọt mực nhỏ vào và loang ra để chuyển sang bức
 * tranh khác"; thay cho cuộn tranh): 4–5 giọt mực rơi xuống giấy so le nhau (chạm giấy ở 0,2 → 0,7 s, một giọt gần
 * giữa khung), mỗi giọt là hình giọt sẫm rơi xuống + bóng mờ đậm dần ở chỗ sắp chạm, chạm thì bắn vài giọt vệ tinh và
 * một vòng gợn; rồi nở thành vết mực mép tơi xơ. Mực đi qua tới đâu lộ BỨC TRANH MỚI tới đó, rồi nhạt dần như thấm vào
 * giấy; các vết nhập vào nhau tới khi cả khung là tranh mới.
 * Cách làm: mỗi "kiểu rơi" (KIEU kiểu dựng sẵn, chọn theo số thứ tự cảnh) có bản đồ THỜI ĐIỂM MỰC TỚI A(x, y) — giây —
 * ở lưới thấp (xem buildKieu). Mỗi khung một vòng lặp trên lưới nhỏ ra HAI mặt nạ: (1) chỗ đã lộ tranh mới
 * (mép mềm SOFT giây) — phủ lên canvas phụ bằng destination-in như hoang-hon-sao; (2) độ đậm mực theo TUỔI mực
 * (q − A): viền đậm VIEN + thân nhạt dần THAN, nhân vân hạt, nhân hệ số thấm về 0 ở HET.
 * NHỊP CHẬM (user 2026-10-28 "chuyển cảnh nhanh quá"): DROP = 2,1 → chữ mới hiện ~1,5 s sau mốc. Giữa khung có mực
 * ~0,4–1,3 s, tới ~1,45 s đã là giấy sạch của tranh mới (thân mực tuổi 1,1 s chỉ còn ~2 %); cả khung phủ kín trước
 * A_MAX = 2,1 s; mực thấm hết ở HET = 3 s.
 * Mốc sát nhau: vẽ CHỒNG theo thứ tự — bố cục trước mốc sớm nhất còn chạy → bố cục của mốc 1 qua mặt nạ → của mốc 2…
 * Vệt mực mỗi mốc có canvas nhỏ riêng (SO_O ô xoay vòng) nên vẽ được SAU sương/chim — mực luôn nằm trên cùng;
 * giọt đang rơi vẽ trên cả mực.
 * ⚠️ A chặn trần A_MAX < HET − 0,8: điểm mực tới muộn nhất vẫn kịp nhạt trước khi mốc thôi được vẽ, và lúc đó mặt nạ
 *    (1) đã bằng 1 khắp khung → mốc rời danh sách không nhảy hình.
 * ⚠️ Giọt rơi bắt đầu ở tk − ROI ≥ 0 (giọt đầu chạm giấy ở 0,2 s, ROI = 0,2) — không có gì vẽ trước mốc.
 * ⚠️ Giấy, mặt trời, ấn triện nằm TRONG canvas bố cục (không vẽ riêng mỗi khung) — tranh mới lộ ra vẫn liền giấy.
 * ⚠️ Vân thân núi dùng CHUNG một trường nhiễu dựng một lần (TEX) cho mọi lớp/bố cục — tính fbm riêng từng lớp làm
 *    layout chậm cả giây. Sống núi thì tính riêng (mảng 1 chiều, rẻ).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 2.1;       // chuyển cảnh chậm, êm — chữ mới hiện ~1,5 s sau mốc
  var HET = 3;          // mực thấm hết — mốc thôi được vẽ
  var A_MAX = 2.1;      // mực phủ kín khung trước giây này
  var TOC = 0.23;       // bán kính vết loang sau 1 s (phần đường chéo khung)
  var MU = 0.62;        // vết loang nở nhanh rồi chậm: r = TOC · τ^MU
  var ROI = 0.2;        // giọt rơi trong chừng ấy giây trước khi chạm giấy
  var SOFT = 0.05;      // nửa bề dày mép lộ tranh mới (giây)
  var VIEN = 0.07;      // viền mực đậm sát mép (giây tuổi mực)
  var THAN = 0.3;       // thân mực nhạt dần theo tuổi (giây)
  var MUC = [40, 34, 30];
  var SO_O = 4;         // số ô canvas vệt mực (số mốc chồng nhau tối đa vẫn có vệt)
  var KIEU = 4;         // số kiểu rơi dựng sẵn
  var CHIM = 30;        // chu kỳ đàn nhạn (giây); bay qua khung trong 24 s

  /* ── Nhiễu fbm (value noise nhiều tầng) ── */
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

  function fbm(x, y, seed, oct) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    oct = oct || 4;
    for (var o = 0; o < oct; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  function sm(a, b, v) {
    return E.smooth((v - a) / (b - a));
  }

  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  /*
   * Bố cục núi. Mỗi lớp: base = đường chân (phần H, tính từ trên); fade = [trên, dưới] khoảng chân núi tan vào sương
   * (null = chạm đáy khung); peaks = [[x (phần W), cao (phần H), rộng (phần W)], ...]; dam = độ đậm mực; mau = màu;
   * reu = có chấm rêu dọc sống. Lớp xếp từ XA tới GẦN. sun = [x, y, bán kính theo u].
   */
  var XA = [96, 106, 112];
  var GIUA = [62, 62, 64];
  var GAN = [34, 30, 28];
  /*
   * Ba bố cục KHÁC HẲN nhau (user 2026-10-28: "3 bức gần giống nhau, đổi cảnh khó nhận ra"):
   *   0 — núi hai bên, mặt trời son, thuyền nan giữa sông (thuyen);
   *   1 — VÁCH ĐÁ cao một bên có THÁC nước mảnh (thac, lop = chỉ số lớp vách), CÀNH THÔNG gân guốc chìa vào từ một góc
   *       trên (tung), mặt trời ở phía đối diện vách;
   *   2 — gò đảo trong sương ở chân khung có NGÔI CHÙA nhiều tầng (chua), đàn HẠC bay (hac = [x, y, cỡ, hướng]),
   *       mặt trời thấp.
   */
  var BO_NGANG = [
    {
      sun: [0.75, 0.2, 5.4],
      thuyen: 1,
      lop: [
        { base: 0.8, fade: [0.68, 0.84], dam: 0.34, mau: XA, seed: 11, peaks: [[0.13, 0.44, 0.07], [0.24, 0.24, 0.05], [0.5, 0.035, 0.2], [0.8, 0.34, 0.06], [0.9, 0.5, 0.06]] },
        { base: 0.92, fade: [0.83, 0.97], dam: 0.7, mau: GIUA, seed: 23, reu: 1, peaks: [[0.05, 0.56, 0.07], [0.17, 0.3, 0.05], [0.86, 0.3, 0.05], [0.97, 0.52, 0.06]] },
        { base: 1.03, fade: null, dam: 1, mau: GAN, seed: 37, reu: 1, peaks: [[-0.03, 0.62, 0.08], [0.1, 0.34, 0.05], [0.93, 0.36, 0.05], [1.03, 0.42, 0.06]] }
      ]
    },
    {
      sun: [0.88, 0.47, 4.4],
      thac: { x: 0.082, lop: 2, y1: 0.95 },
      tung: { phai: 1 },
      lop: [
        { base: 0.82, fade: [0.7, 0.86], dam: 0.3, mau: XA, seed: 41, peaks: [[0.3, 0.1, 0.07], [0.6, 0.06, 0.1], [0.8, 0.18, 0.06], [0.93, 0.26, 0.05]] },
        { base: 0.93, fade: [0.85, 0.98], dam: 0.6, mau: GIUA, seed: 53, reu: 1, peaks: [[0.24, 0.1, 0.06], [0.84, 0.16, 0.05], [0.97, 0.28, 0.05]] },
        { base: 1.03, fade: null, dam: 1, than: 0.5, mau: GAN, seed: 67, reu: 1, peaks: [[-0.02, 0.84, 0.09], [0.075, 0.74, 0.06], [0.15, 0.42, 0.05], [0.22, 0.14, 0.05]] }
      ]
    },
    {
      sun: [0.85, 0.64, 5.2],
      chua: { x: 0.155, lop: 1 },
      hac: [[0.17, 0.14, 1, 1], [0.26, 0.09, 0.85, 1], [0.32, 0.18, 0.75, 1], [0.4, 0.11, 0.62, 1]],
      lop: [
        { base: 0.8, fade: [0.7, 0.85], dam: 0.28, mau: XA, seed: 71, peaks: [[0.6, 0.09, 0.1], [0.92, 0.16, 0.07], [0.36, 0.05, 0.08]] },
        { base: 0.98, fade: [0.9, 1.01], dam: 0.82, mau: GAN, seed: 83, reu: 1, peaks: [[0.155, 0.19, 0.08], [0.29, 0.08, 0.06], [0.03, 0.12, 0.05]] },
        { base: 1.04, fade: null, dam: 1, mau: GAN, seed: 97, reu: 1, peaks: [[1.02, 0.3, 0.06], [0.93, 0.13, 0.05]] }
      ]
    }
  ];
  /* Khổ dọc: chữ chiếm gần hết bề ngang ở 0,28–0,72 H → núi ở chân khung + dải trên; vách đá / chùa lật sang bên kia. */
  var BO_DOC = [
    {
      sun: [0.66, 0.11, 6.2],
      thuyen: 1,
      lop: [
        { base: 0.25, fade: [0.15, 0.27], dam: 0.3, mau: XA, seed: 13, peaks: [[0.16, 0.12, 0.1], [0.32, 0.07, 0.07], [0.84, 0.14, 0.09]] },
        { base: 0.85, fade: [0.78, 0.89], dam: 0.34, mau: XA, seed: 19, peaks: [[0.2, 0.16, 0.1], [0.75, 0.12, 0.12]] },
        { base: 0.95, fade: [0.89, 0.99], dam: 0.7, mau: GIUA, seed: 29, reu: 1, peaks: [[0.05, 0.22, 0.1], [0.9, 0.18, 0.1]] },
        { base: 1.02, fade: null, dam: 1, mau: GAN, seed: 31, reu: 1, peaks: [[-0.05, 0.28, 0.12], [1.0, 0.16, 0.1]] }
      ]
    },
    {
      sun: [0.3, 0.14, 5.6],
      thac: { x: 0.925, lop: 2, y1: 0.95 },
      tung: { phai: 1 },
      lop: [
        { base: 0.25, fade: [0.15, 0.27], dam: 0.28, mau: XA, seed: 43, peaks: [[0.42, 0.07, 0.09], [0.7, 0.11, 0.08]] },
        { base: 0.92, fade: [0.85, 0.97], dam: 0.5, mau: GIUA, seed: 47, reu: 1, peaks: [[0.12, 0.2, 0.1], [0.4, 0.08, 0.1]] },
        { base: 1.02, fade: null, dam: 1, than: 0.5, mau: GAN, seed: 61, reu: 1, peaks: [[1.03, 0.62, 0.13], [0.94, 0.54, 0.08], [0.84, 0.26, 0.07], [0.72, 0.1, 0.08]] }
      ]
    },
    {
      sun: [0.2, 0.8, 5.4],
      chua: { x: 0.72, lop: 2 },
      hac: [[0.3, 0.1, 1, 1], [0.42, 0.065, 0.85, 1], [0.47, 0.14, 0.75, 1], [0.58, 0.09, 0.62, 1]],
      lop: [
        { base: 0.25, fade: [0.15, 0.27], dam: 0.28, mau: XA, seed: 73, peaks: [[0.86, 0.1, 0.09], [0.66, 0.05, 0.08]] },
        { base: 0.87, fade: [0.8, 0.91], dam: 0.3, mau: XA, seed: 79, peaks: [[0.08, 0.08, 0.1], [0.45, 0.05, 0.1]] },
        { base: 0.97, fade: [0.91, 1.01], dam: 0.82, mau: GAN, seed: 89, reu: 1, peaks: [[0.72, 0.13, 0.11], [0.55, 0.06, 0.07], [0.9, 0.08, 0.07]] },
        { base: 1.04, fade: null, dam: 1, mau: GAN, seed: 101, reu: 1, peaks: [[-0.03, 0.14, 0.08]] }
      ]
    }
  ];

  /* ── Giấy dó: nền ngà loang + thớ sợi + chấm xơ ── */
  function buildPaper(W, H, u, rand, day) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var nen = g.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75);
    nen.addColorStop(0, '#f6f0e2');
    nen.addColorStop(0.6, '#f1e8d4');
    nen.addColorStop(1, '#e7dbc2');
    g.fillStyle = nen;
    g.fillRect(0, 0, W, H);
    // loang màu: chỗ ngả vàng nâu, chỗ trắng hơn (độ phân giải thấp rồi phóng lên cho mềm)
    var PW = Math.max(16, Math.round(W / 6));
    var PH = Math.max(16, Math.round(H / 6));
    var lc = E.makeCanvas(PW, PH);
    var lg = lc.getContext('2d');
    var img = lg.createImageData(PW, PH);
    var d = img.data;
    for (var j = 0; j < PH; j++) {
      for (var i = 0; i < PW; i++) {
        var n = fbm(i / PW * 5 * W / Math.max(W, H), j / PH * 5 * H / Math.max(W, H), 5, 5);
        var p = (j * PW + i) * 4;
        if (n > 0.5) {
          d[p] = 200; d[p + 1] = 178; d[p + 2] = 138;
          d[p + 3] = Math.min(1, (n - 0.5) * 0.55) * 255;
        } else {
          d[p] = 255; d[p + 1] = 253; d[p + 2] = 246;
          d[p + 3] = Math.min(1, (0.5 - n) * 0.8) * 255;
        }
      }
    }
    lg.putImageData(img, 0, 0);
    g.drawImage(lc, 0, 0, W, H);
    // thớ sợi: nét cong mảnh, đa số ngắn, một ít dài; sợi sẫm ít hơn sợi sáng
    var so = Math.round(W * H / 700 * day);
    g.lineCap = 'round';
    for (var k = 0; k < so; k++) {
      var x = rand() * W;
      var y = rand() * H;
      var dai = u * (rand() < 0.08 ? 3 + rand() * 5 : 0.4 + rand() * rand() * 2.6);
      var a = rand() * TAU;
      var cong = (rand() - 0.5) * dai * 0.6;
      var sam = rand() < 0.42;
      g.strokeStyle = sam ? 'rgba(126, 104, 74, ' + (0.05 + rand() * 0.11).toFixed(3) + ')'
        : 'rgba(255, 253, 247, ' + (0.25 + rand() * 0.4).toFixed(3) + ')';
      g.lineWidth = Math.max(0.5, u * (0.03 + rand() * 0.05));
      var ex = x + Math.cos(a) * dai;
      var ey = y + Math.sin(a) * dai;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo((x + ex) / 2 - Math.sin(a) * cong, (y + ey) / 2 + Math.cos(a) * cong, ex, ey);
      g.stroke();
    }
    // chấm xơ / hạt nhỏ trong giấy
    for (k = 0; k < so / 5; k++) {
      g.fillStyle = 'rgba(96, 76, 54, ' + (0.08 + rand() * 0.2).toFixed(3) + ')';
      var r = Math.max(0.4, u * (0.03 + rand() * 0.07));
      g.beginPath();
      g.arc(rand() * W, rand() * H, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  /* Trường nhiễu vân thân núi (dùng chung): [thuân dọc, hạt, nét vân] cho mỗi điểm ảnh của lưới thấp. */
  function buildTex(LW, LH, W, H) {
    var n = LW * LH;
    var a = new Float32Array(n);
    var b = new Float32Array(n);
    var c = new Float32Array(n);
    var asp = W / H;
    for (var j = 0; j < LH; j++) {
      var yf = j / LH;
      for (var i = 0; i < LW; i++) {
        var x = i / LW * asp;
        var p = j * LW + i;
        a[p] = fbm(x * 10, yf * 2.4, 3, 4);
        b[p] = fbm(x * 34, yf * 34, 9, 2);
        c[p] = fbm(x * 4.5, yf * 4.5, 17, 3);
      }
    }
    return { a: a, b: b, c: c };
  }

  /** Một lớp núi (vẽ ở lưới thấp LW×LH rồi phóng lên). Trả mảng sống núi theo cột (phần H) để rải rêu. */
  function veLop(g, W, H, L, LW, LH, TEX, lc) {
    var ridge = new Float32Array(LW);
    var top = LH;
    var i;
    for (i = 0; i < LW; i++) {
      var x = i / (LW - 1);
      var p = 0;
      for (var k = 0; k < L.peaks.length; k++) {
        var pk = L.peaks[k];
        var dd = Math.abs(x - pk[0]) / pk[2];
        p = Math.max(p, pk[1] * Math.exp(-Math.pow(dd, 1.25)));
      }
      // fbm chỉ dao động ~±0,15 quanh 0,5 → hệ số phải lớn mới ra sống núi lởm chởm
      var det = (fbm(x * 6, 0.5, L.seed, 4) - 0.5) * (1.1 * p + 0.04) +
        (fbm(x * 17, 1.5, L.seed + 5, 3) - 0.5) * (0.6 * p + 0.02) +
        (fbm(x * 55, 3.5, L.seed + 3, 2) - 0.5) * (0.2 * p + 0.01);
      ridge[i] = L.base - Math.max(0, p + det);
      top = Math.min(top, ridge[i] * LH);
    }
    var cx = lc.getContext('2d');
    cx.clearRect(0, 0, LW, LH);
    var img = cx.createImageData(LW, LH);
    var d = img.data;
    var mem = L.dam > 0.8 ? 0.8 : L.dam > 0.5 ? 1.2 : 1.8;   // mép nhoè (điểm ảnh lưới thấp): lớp xa nhoè hơn
    var den = L.fade ? Math.min(LH, Math.ceil(L.fade[1] * LH + LH * 0.03)) : LH;
    for (var j = Math.max(0, Math.floor(top - 3)); j < den; j++) {
      var yf = j / LH;
      for (i = 0; i < LW; i++) {
        var dpx = j - ridge[i] * LH;
        if (dpx < -2.5) continue;
        var q = j * LW + i;
        var n1 = TEX.a[q];
        var n2 = TEX.b[q];
        var n3 = TEX.c[q];
        var e = E.smooth((dpx + mem) / (2 * mem));
        var sau = Math.max(0, dpx / LH);
        var gan = Math.exp(-sau / 0.022);
        var gan2 = Math.exp(-sau / 0.09);
        var tex = cl(0.5 + 2.4 * (n1 - 0.5));
        var ink = L.dam * ((L.than || 0.24) + 0.38 * gan2 + 0.75 * gan) * (0.3 + 0.85 * tex) * (0.8 + 0.4 * n2);
        // nét vân trong thân núi (đường đồng mức của nhiễu), chỉ ở phần trên
        var van = Math.exp(-Math.pow((n3 - 0.5) / 0.018, 2)) * Math.exp(-sau / 0.12);
        ink += L.dam * 0.4 * van * (0.5 + n2);
        var f = 1;
        if (L.fade) f = 1 - sm(L.fade[0], L.fade[1], yf + (n1 - 0.5) * 0.08);
        var al = cl(ink * e * f);
        if (al < 0.004) continue;
        var o = q * 4;
        d[o] = L.mau[0];
        d[o + 1] = L.mau[1];
        d[o + 2] = L.mau[2];
        d[o + 3] = al * 255;
      }
    }
    cx.putImageData(img, 0, 0);
    g.drawImage(lc, 0, 0, W, H);
    return ridge;
  }

  /** Ấn triện son: vuông, mép sứt, viền trong và nét chữ khắc trắng (hình ước lệ), vài chỗ mòn. */
  function buildSeal(S, rand) {
    S = Math.max(8, Math.round(S));
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(184, 51, 42, 0.9)';
    var r = S * 0.06;
    g.beginPath();
    g.moveTo(r, 0);
    g.lineTo(S - r, 0);
    g.quadraticCurveTo(S, 0, S, r);
    g.lineTo(S, S - r);
    g.quadraticCurveTo(S, S, S - r, S);
    g.lineTo(r, S);
    g.quadraticCurveTo(0, S, 0, S - r);
    g.lineTo(0, r);
    g.quadraticCurveTo(0, 0, r, 0);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000';
    g.lineWidth = S * 0.045;
    g.strokeRect(S * 0.12, S * 0.12, S * 0.76, S * 0.76);
    // nét khắc: hai cột, mỗi cột một "chữ" gồm vạch ngang dọc
    g.fillStyle = '#000';
    var b = S * 0.055;
    var cot = [[0.22, 0.46], [0.54, 0.78]];
    for (var k = 0; k < 2; k++) {
      var x0 = S * cot[k][0];
      var x1 = S * cot[k][1];
      var xm = (x0 + x1) / 2;
      g.fillRect(x0, S * 0.24, x1 - x0, b);
      g.fillRect(x0 + S * 0.03, S * 0.37, x1 - x0 - S * 0.06, b);
      g.fillRect(xm - b / 2, S * 0.24, b, S * 0.22);
      g.strokeStyle = '#000';
      g.lineWidth = b;
      g.strokeRect(x0 + S * 0.03, S * 0.52, x1 - x0 - S * 0.06, S * 0.12);
      g.fillRect(x0, S * 0.7, x1 - x0, b);
      g.fillRect(k ? x1 - b : x0, S * 0.52, b, S * 0.25);
    }
    // mép sứt + chỗ mòn
    for (k = 0; k < 70; k++) {
      var canh = Math.floor(rand() * 4);
      var tt = rand() * S;
      var px = canh === 0 ? tt : canh === 1 ? S : canh === 2 ? tt : 0;
      var py = canh === 0 ? 0 : canh === 1 ? tt : canh === 2 ? S : tt;
      g.beginPath();
      g.arc(px, py, S * (0.008 + rand() * 0.03), 0, TAU);
      g.fill();
    }
    for (k = 0; k < 40; k++) {
      g.globalAlpha = 0.3 + rand() * 0.5;
      g.beginPath();
      g.arc(rand() * S, rand() * S, S * (0.006 + rand() * 0.016), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  /* ── Chi tiết riêng của từng bố cục (vẽ thẳng vào canvas bố cục) ── */

  /** Cành thông gân guốc chìa vào từ góc trên (phai = góc phải), cụm lá kim hình rẻ quạt. */
  function veTung(g, W, H, u, phai, rand, portrait) {
    var hu = phai ? -1 : 1;
    var x = phai ? W * 1.02 : -W * 0.02;
    var y = H * 0.02;
    var dai = portrait ? W * 0.5 : W * 0.27;
    var SO = 13;
    var ang = 0.42;
    var diem = [[x, y]];
    for (var k = 0; k < SO; k++) {
      ang += (k % 2 ? 1 : -1) * (0.25 + rand() * 0.35) - 0.03;
      ang = Math.max(-0.15, Math.min(0.85, ang));
      x += hu * Math.cos(ang) * dai / SO;
      y += Math.sin(ang) * dai / SO;
      diem.push([x, y]);
    }
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function net(pts, w0, w1) {
      for (var i = 1; i < pts.length; i++) {
        var f = i / (pts.length - 1);
        g.strokeStyle = 'rgba(38, 32, 28, .88)';
        g.lineWidth = Math.max(0.8, w0 + (w1 - w0) * f);
        g.beginPath();
        g.moveTo(pts[i - 1][0], pts[i - 1][1]);
        g.lineTo(pts[i][0], pts[i][1]);
        g.stroke();
        // vệt bút khô dọc thân: nét sáng mảnh lệch tâm
        g.strokeStyle = 'rgba(150, 132, 110, .35)';
        g.lineWidth = Math.max(0.5, (w0 + (w1 - w0) * f) * 0.18);
        g.beginPath();
        g.moveTo(pts[i - 1][0], pts[i - 1][1] - g.lineWidth * 1.5);
        g.lineTo(pts[i][0], pts[i][1] - g.lineWidth * 1.5);
        g.stroke();
      }
    }
    net(diem, u * 1.5, u * 0.35);
    var ngon = [diem[diem.length - 1]];
    // cành con
    [3, 6, 9, 11].forEach(function (i0, j) {
      var p = diem[i0];
      var a = j % 2 ? -0.6 - rand() * 0.4 : 0.9 + rand() * 0.3;
      var pts = [[p[0], p[1]]];
      var cx = p[0];
      var cy = p[1];
      for (var k2 = 0; k2 < 4; k2++) {
        a += (rand() - 0.5) * 0.6;
        cx += hu * Math.cos(a) * dai * 0.045;
        cy += Math.sin(a) * dai * 0.045;
        pts.push([cx, cy]);
      }
      net(pts, u * 0.55, u * 0.22);
      ngon.push(pts[pts.length - 1]);
    });
    ngon.push(diem[5], diem[8]);
    // cụm lá kim: mảng mực nhạt + kim toả rẻ quạt hướng lên
    for (var c = 0; c < ngon.length; c++) {
      var nx = ngon[c][0];
      var ny = ngon[c][1];
      var R = u * (portrait ? 2 : 2.3) * (0.8 + rand() * 0.4);
      g.fillStyle = 'rgba(52, 64, 56, .07)';
      g.beginPath();
      g.ellipse(nx, ny - R * 0.25, R * 1.1, R * 0.55, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(30, 38, 32, .72)';
      g.lineWidth = Math.max(0.6, u * 0.07);
      for (var n = 0; n < 24; n++) {
        var an = -Math.PI + Math.PI * (n + 0.5) / 24 + (rand() - 0.5) * 0.12;
        var L = R * (0.75 + rand() * 0.3) * (0.7 + 0.3 * Math.abs(Math.sin(an)));
        g.beginPath();
        g.moveTo(nx, ny);
        g.lineTo(nx + Math.cos(an) * L, ny + Math.sin(an) * L * 0.62);
        g.stroke();
      }
    }
  }

  /** Thác nước mảnh trên vách: dải giấy sáng đè lên đá mực, mép mềm, chân thác toả sương. Trả vị trí cho lớp chảy. */
  function veThac(g, W, H, u, th, ridge, LW) {
    var x = th.x * W;
    var ci = Math.max(0, Math.min(LW - 1, Math.round(th.x * LW)));
    var y0 = ridge[ci] * H + u * 1.2;
    var y1 = th.y1 * H;
    var ww = u * 0.6;
    var buoc = Math.max(2, Math.round(u * 0.3));
    for (var y = y0; y < y1; y += buoc) {
      var f = (y - y0) / (y1 - y0);
      var lech = (fbm(y / H * 6, 2.5, 141, 3) - 0.5) * u * 1.4;
      var r = ww * (0.6 + f * 0.9);
      var lg = g.createLinearGradient(x + lech - r, 0, x + lech + r, 0);
      var a = Math.min(1, f * 6) * 0.92;
      lg.addColorStop(0, 'rgba(248, 244, 234, 0)');
      lg.addColorStop(0.5, 'rgba(248, 244, 234, ' + a.toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(248, 244, 234, 0)');
      g.fillStyle = lg;
      g.fillRect(x + lech - r, y, r * 2, buoc + 1);
    }
    var sg = g.createRadialGradient(x, y1, 0, x, y1, u * 5);
    sg.addColorStop(0, 'rgba(250, 247, 240, .9)');
    sg.addColorStop(1, 'rgba(250, 247, 240, 0)');
    g.save();
    g.translate(x, y1);
    g.scale(1, 0.4);
    g.translate(-x, -y1);
    g.fillStyle = sg;
    g.fillRect(x - u * 5, y1 - u * 5, u * 10, u * 10);
    g.restore();
    return { x: x, y0: y0, y1: y1, ww: ww };
  }

  /** Chùa ba tầng mái cong trên gò đảo, có chóp và hai bụi cây. */
  function veChua(g, cx, y, u, rand) {
    g.fillStyle = 'rgba(36, 30, 28, .55)';
    for (var b = 0; b < 2; b++) {
      var bx = cx + (b ? 1 : -1) * u * (2.1 + rand() * 0.6);
      for (var k = 0; k < 5; k++) {
        g.beginPath();
        g.ellipse(bx + (rand() - 0.5) * u * 1.2, y - u * (0.3 + rand() * 1.2), u * 0.5, u * 0.36, 0, 0, TAU);
        g.fill();
      }
    }
    for (var i = 0; i < 3; i++) {
      var bw = u * (1.45 - i * 0.28);
      var bh = u * (0.85 - i * 0.1);
      g.fillStyle = 'rgba(40, 33, 30, .9)';
      g.fillRect(cx - bw / 2, y - bh, bw, bh);
      g.fillStyle = 'rgba(200, 180, 150, .5)';
      g.fillRect(cx - bw * 0.12, y - bh * 0.75, bw * 0.24, bh * 0.75);
      y -= bh;
      var rw = u * (3 - i * 0.55);
      var rh = u * 0.6;
      g.fillStyle = 'rgba(30, 26, 24, .94)';
      g.beginPath();
      g.moveTo(cx - rw / 2, y - rh * 0.7);
      g.quadraticCurveTo(cx - rw * 0.4, y + rh * 0.1, cx - rw * 0.28, y);
      g.lineTo(cx + rw * 0.28, y);
      g.quadraticCurveTo(cx + rw * 0.4, y + rh * 0.1, cx + rw / 2, y - rh * 0.7);
      g.quadraticCurveTo(cx + rw * 0.3, y - rh * 0.45, cx + rw * 0.14, y - rh);
      g.lineTo(cx - rw * 0.14, y - rh);
      g.quadraticCurveTo(cx - rw * 0.3, y - rh * 0.45, cx - rw / 2, y - rh * 0.7);
      g.fill();
      y -= rh;
    }
    g.strokeStyle = 'rgba(30, 26, 24, .9)';
    g.lineWidth = Math.max(0.8, u * 0.13);
    g.beginPath();
    g.moveTo(cx, y);
    g.lineTo(cx, y - u * 1.3);
    g.stroke();
    g.fillStyle = 'rgba(30, 26, 24, .9)';
    for (var d = 0; d < 3; d++) {
      g.beginPath();
      g.arc(cx, y - u * (0.35 + d * 0.32), u * (0.2 - d * 0.04), 0, TAU);
      g.fill();
    }
  }

  /** Hạc trắng bay ngang: cổ đen vươn thẳng, chân duỗi sau, cánh nâng có mút cánh đen, mào son. */
  function veHac(g, x, y, s, hu) {
    g.lineCap = 'round';
    // cánh sau (nhạt)
    g.fillStyle = 'rgba(120, 112, 104, .3)';
    g.beginPath();
    g.moveTo(x + hu * 0.6 * s, y - 0.2 * s);
    g.quadraticCurveTo(x + hu * 0.8 * s, y - 1.1 * s, x - hu * 0.3 * s, y - 1.6 * s);
    g.quadraticCurveTo(x + hu * 0.1 * s, y - 0.8 * s, x + hu * 0.05 * s, y - 0.15 * s);
    g.fill();
    // chân
    g.strokeStyle = 'rgba(40, 34, 30, .6)';
    g.lineWidth = Math.max(0.6, s * 0.07);
    g.beginPath();
    g.moveTo(x - hu * 0.8 * s, y + 0.05 * s);
    g.lineTo(x - hu * 2.5 * s, y + 0.22 * s);
    g.stroke();
    // thân
    g.fillStyle = 'rgba(252, 250, 244, .97)';
    g.strokeStyle = 'rgba(40, 34, 30, .55)';
    g.lineWidth = Math.max(0.6, s * 0.06);
    g.beginPath();
    g.ellipse(x, y, s, s * 0.32, hu * -0.05, 0, TAU);
    g.fill();
    g.stroke();
    // đuôi đen
    g.fillStyle = 'rgba(34, 30, 28, .85)';
    g.beginPath();
    g.ellipse(x - hu * 0.85 * s, y + 0.04 * s, s * 0.32, s * 0.14, 0, 0, TAU);
    g.fill();
    // cổ + đầu + mỏ + mào son
    g.strokeStyle = 'rgba(34, 30, 28, .88)';
    g.lineWidth = Math.max(0.8, s * 0.15);
    g.beginPath();
    g.moveTo(x + hu * 0.8 * s, y - 0.05 * s);
    g.lineTo(x + hu * 2.15 * s, y - 0.28 * s);
    g.stroke();
    g.strokeStyle = 'rgba(90, 80, 70, .8)';
    g.lineWidth = Math.max(0.6, s * 0.06);
    g.beginPath();
    g.moveTo(x + hu * 2.3 * s, y - 0.3 * s);
    g.lineTo(x + hu * 2.85 * s, y - 0.33 * s);
    g.stroke();
    g.fillStyle = 'rgba(252, 250, 244, 1)';
    g.beginPath();
    g.ellipse(x + hu * 2.25 * s, y - 0.3 * s, s * 0.17, s * 0.13, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#b8332a';
    g.beginPath();
    g.arc(x + hu * 2.22 * s, y - 0.42 * s, s * 0.08, 0, TAU);
    g.fill();
    // cánh trước: trắng, nâng cao, vuốt nhọn về sau; mút cánh đen
    var ax = x + hu * 0.45 * s;
    var ay = y - 0.2 * s;
    var tx = x - hu * 1.0 * s;
    var ty = y - 1.95 * s;
    g.fillStyle = 'rgba(252, 250, 244, .97)';
    g.strokeStyle = 'rgba(40, 34, 30, .5)';
    g.lineWidth = Math.max(0.6, s * 0.05);
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(x + hu * 0.45 * s, y - 1.3 * s, tx, ty);
    g.quadraticCurveTo(x - hu * 0.35 * s, y - 0.9 * s, x - hu * 0.35 * s, y - 0.15 * s);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(30, 26, 24, .88)';
    g.beginPath();
    g.moveTo(x + hu * 0.05 * s, y - 1.5 * s);
    g.quadraticCurveTo(x - hu * 0.4 * s, y - 1.85 * s, tx, ty);
    g.quadraticCurveTo(x - hu * 0.55 * s, y - 1.35 * s, x - hu * 0.42 * s, y - 1.05 * s);
    g.closePath();
    g.fill();
  }

  /** Thứ chuyển động riêng của một bố cục (thuyền / nước thác chảy), cắt theo vùng bố cục đó đang chiếm. */
  function veDong(ctx, s, t, canh, clip) {
    if (!canh.thuyen && !canh.thac) return;
    var u = s.u;
    ctx.save();
    if (clip) {
      ctx.beginPath();
      ctx.rect(clip[0], clip[1], clip[2], clip[3]);
      ctx.clip();
    }
    if (canh.thuyen) {
      var tb = s.thuyen;
      var bx = s.w * (0.5 + Math.sin(t * 0.045 + 0.6) * (s.portrait ? 0.1 : 0.07));
      var by = s.h * (s.portrait ? 0.875 : 0.885) + Math.sin(t * 1.2) * u * 0.12;
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(t * 0.9 + 1) * 0.022);
      ctx.drawImage(tb.c, -tb.ox, -tb.oy);
    }
    if (canh.thac) {
      // vệt nước chảy xuống: nét mực rất nhạt trôi theo dải thác
      var th = canh.thac;
      var dai = th.y1 - th.y0;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.6, u * 0.09);
      for (var k = 0; k < 9; k++) {
        var f = ((t * 0.32 + k / 9) % 1);
        var y = th.y0 + f * dai;
        var lech = (fbm(y / s.h * 6, 2.5, 141, 3) - 0.5) * u * 1.4 + (E.hash2(k, 5) - 0.5) * th.ww * (0.6 + f);
        ctx.strokeStyle = 'rgba(90, 96, 100, ' + (0.28 * Math.sin(f * Math.PI)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(th.x + lech, y);
        ctx.lineTo(th.x + lech, y + u * (1.2 + f * 1.5));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Một bố cục hoàn chỉnh: giấy + mặt trời + núi + rêu + sóng nước + ấn triện. */
  function buildScene(s, bo, paper, TEX, LW, LH, lc, seal) {
    var W = Math.round(s.w);
    var H = Math.round(s.h);
    var u = s.u;
    var rand = s.rand;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.drawImage(paper, 0, 0);
    // mặt trời son: đĩa tròn phẳng, mép mềm, giấy vẫn ánh qua
    var sx = bo.sun[0] * W;
    var sy = bo.sun[1] * H;
    var R = bo.sun[2] * u;
    var qu = g.createRadialGradient(sx, sy, R * 0.8, sx, sy, R * 2.6);
    qu.addColorStop(0, 'rgba(206, 92, 66, .12)');
    qu.addColorStop(1, 'rgba(206, 92, 66, 0)');
    g.fillStyle = qu;
    g.fillRect(sx - R * 3, sy - R * 3, R * 6, R * 6);
    var mt = g.createRadialGradient(sx - R * 0.2, sy - R * 0.2, 0, sx, sy, R);
    mt.addColorStop(0, 'rgba(196, 60, 42, .7)');
    mt.addColorStop(0.75, 'rgba(188, 52, 40, .64)');
    mt.addColorStop(0.93, 'rgba(184, 50, 40, .42)');
    mt.addColorStop(1, 'rgba(184, 50, 40, 0)');
    g.fillStyle = mt;
    g.beginPath();
    g.arc(sx, sy, R, 0, TAU);
    g.fill();
    // núi: xa → gần
    var songNui = [];
    for (var k = 0; k < bo.lop.length; k++) {
      var L = bo.lop[k];
      var ridge = veLop(g, W, H, L, LW, LH, TEX, lc);
      songNui.push(ridge);
      if (!L.reu) continue;
      // chấm rêu: cụm chấm mực nhỏ dọc sống núi, chỉ ở chỗ núi đủ cao
      var soReu = Math.round(LW * 0.1 * (0.6 + s.density * 0.4));
      for (var m = 0; m < soReu; m++) {
        var ci = Math.floor(rand() * LW);
        var cao = L.base - ridge[ci];
        if (cao < 0.06) continue;
        var bx = (ci + 0.5) / LW * W;
        var by = ridge[ci] * H + u * 0.15;
        var nCum = 3 + Math.floor(rand() * 4);
        for (var n = 0; n < nCum; n++) {
          var rr = u * (0.07 + rand() * 0.11) * (L.dam > 0.8 ? 1 : 0.8);
          g.fillStyle = 'rgba(' + L.mau.join(', ') + ', ' + (0.35 + rand() * 0.45).toFixed(3) + ')';
          g.beginPath();
          g.ellipse(bx + (rand() - 0.5) * u * 1.6, by + rand() * u * 0.7, rr * 1.5, rr, (rand() - 0.5) * 0.6, 0, TAU);
          g.fill();
        }
      }
    }
    // sóng nước: vài nét ngang mảnh, nhạt ở chân khung giữa
    var y0 = s.portrait ? 0.885 : 0.9;
    for (k = 0; k < 14; k++) {
      var yy = (y0 + rand() * 0.08) * H;
      var xx = (0.3 + rand() * 0.4) * W;
      var dai = W * (0.02 + rand() * 0.07);
      g.strokeStyle = 'rgba(70, 64, 60, ' + (0.08 + rand() * 0.1).toFixed(3) + ')';
      g.lineWidth = Math.max(0.6, u * (0.06 + rand() * 0.06));
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(xx - dai / 2, yy);
      g.quadraticCurveTo(xx, yy - u * (0.1 + rand() * 0.25), xx + dai / 2, yy + u * 0.05);
      g.stroke();
    }
    // chi tiết riêng của bố cục
    if (bo.thac) c.thac = veThac(g, W, H, u, bo.thac, songNui[bo.thac.lop], LW);
    if (bo.tung) veTung(g, W, H, u, bo.tung.phai, rand, s.portrait);
    if (bo.chua) {
      var rc = songNui[bo.chua.lop];
      var ci2 = Math.max(0, Math.min(LW - 1, Math.round(bo.chua.x * LW)));
      veChua(g, bo.chua.x * W, rc[ci2] * H + u * 0.8, u * (s.portrait ? 1.35 : 1.45), rand);
    }
    if (bo.hac) {
      for (k = 0; k < bo.hac.length; k++) {
        var hc = bo.hac[k];
        veHac(g, hc[0] * W, hc[1] * H, u * 1.5 * hc[2], hc[3]);
      }
    }
    c.thuyen = !!bo.thuyen;
    // ấn triện son ở góc trên trái
    var sz = seal.width;
    g.drawImage(seal, (s.portrait ? 0.07 : 0.045) * W, (s.portrait ? 0.035 : 0.065) * H, sz, sz);
    return c;
  }

  /** Sương: dải fbm liền mép theo chiều ngang (trộn F(u) với F(u-1)) để trôi lặp không lộ đường nối. */
  function buildMist(W, bandH, seed) {
    var MW = Math.max(16, Math.round(W / 4));
    var MH = Math.max(8, Math.round(bandH / 4));
    var c = E.makeCanvas(MW, MH);
    var g = c.getContext('2d');
    var img = g.createImageData(MW, MH);
    var d = img.data;
    var K = 6 * W / Math.max(1, bandH) / 4;
    for (var j = 0; j < MH; j++) {
      var v = j / (MH - 1);
      var env = Math.exp(-Math.pow((v - 0.5) / 0.24, 2));
      for (var i = 0; i < MW; i++) {
        var uu = i / MW;
        var n = (1 - uu) * fbm(uu * K, v * 2.6, seed, 4) + uu * fbm((uu - 1) * K, v * 2.6, seed, 4);
        var a = cl((n - 0.36) / 0.22) * env;
        var p = (j * MW + i) * 4;
        d[p] = 250;
        d[p + 1] = 247;
        d[p + 2] = 240;
        d[p + 3] = a * 0.95 * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Thuyền nan: thân lưỡi liềm, mui khum, người đội nón lá chống sào, gợn nước dưới thân. */
  function buildBoat(u) {
    var BW = Math.ceil(u * 12);
    var BH = Math.ceil(u * 6);
    var c = E.makeCanvas(BW, BH);
    var g = c.getContext('2d');
    var cx = BW * 0.47;
    var wl = u * 3.9;
    g.lineCap = 'round';
    // gợn nước
    g.strokeStyle = 'rgba(60, 54, 50, .2)';
    g.lineWidth = Math.max(0.6, u * 0.08);
    g.beginPath();
    g.moveTo(cx - 5 * u, wl + 0.8 * u);
    g.quadraticCurveTo(cx, wl + 1.05 * u, cx + 4.8 * u, wl + 0.75 * u);
    g.stroke();
    g.strokeStyle = 'rgba(60, 54, 50, .11)';
    g.beginPath();
    g.moveTo(cx - 3.4 * u, wl + 1.45 * u);
    g.lineTo(cx + 3 * u, wl + 1.4 * u);
    g.stroke();
    // sào
    g.strokeStyle = 'rgba(40, 34, 30, .8)';
    g.lineWidth = Math.max(0.7, u * 0.11);
    g.beginPath();
    g.moveTo(cx + 1.5 * u, wl - 3.3 * u);
    g.lineTo(cx + 4.1 * u, wl + 0.2 * u);
    g.stroke();
    g.strokeStyle = 'rgba(40, 34, 30, .25)';
    g.beginPath();
    g.moveTo(cx + 4.1 * u, wl + 0.2 * u);
    g.lineTo(cx + 4.6 * u, wl + 0.9 * u);
    g.stroke();
    // mui
    g.fillStyle = 'rgba(62, 54, 48, .82)';
    g.beginPath();
    g.moveTo(cx - 2.3 * u, wl - 0.3 * u);
    g.quadraticCurveTo(cx - 0.9 * u, wl - 2.5 * u, cx + 0.6 * u, wl - 0.4 * u);
    g.closePath();
    g.fill();
    // người
    g.fillStyle = 'rgba(36, 30, 28, .92)';
    g.beginPath();
    g.moveTo(cx + 2.05 * u, wl - 0.4 * u);
    g.quadraticCurveTo(cx + 2.2 * u, wl - 1.5 * u, cx + 2.55 * u, wl - 1.75 * u);
    g.lineTo(cx + 2.95 * u, wl - 1.7 * u);
    g.quadraticCurveTo(cx + 3.15 * u, wl - 1.1 * u, cx + 3.05 * u, wl - 0.4 * u);
    g.closePath();
    g.fill();
    // nón lá
    g.fillStyle = 'rgba(52, 44, 38, .9)';
    g.beginPath();
    g.moveTo(cx + 2.72 * u, wl - 2.55 * u);
    g.lineTo(cx + 3.55 * u, wl - 1.72 * u);
    g.quadraticCurveTo(cx + 2.72 * u, wl - 1.6 * u, cx + 1.9 * u, wl - 1.76 * u);
    g.closePath();
    g.fill();
    // thân thuyền
    g.fillStyle = 'rgba(34, 29, 27, .92)';
    g.beginPath();
    g.moveTo(cx - 5 * u, wl - 0.95 * u);
    g.quadraticCurveTo(cx - 1.5 * u, wl - 0.05 * u, cx + 4.7 * u, wl - 0.65 * u);
    g.quadraticCurveTo(cx + 2.8 * u, wl + 0.7 * u, cx - 0.6 * u, wl + 0.55 * u);
    g.quadraticCurveTo(cx - 3.6 * u, wl + 0.35 * u, cx - 5 * u, wl - 0.95 * u);
    g.fill();
    return { c: c, ox: cx, oy: wl };
  }

  /** Một con nhạn mực: hai cánh cong như nét bút; a = độ vỗ cánh (-0,4..1). */
  function veNhan(ctx, x, y, sz, a) {
    var th = sz * 0.13;
    ctx.beginPath();
    ctx.moveTo(x - sz, y - a * sz * 0.32);
    ctx.quadraticCurveTo(x - sz * 0.48, y - a * sz * 0.72, x, y);
    ctx.quadraticCurveTo(x + sz * 0.48, y - a * sz * 0.72, x + sz, y - a * sz * 0.32);
    ctx.quadraticCurveTo(x + sz * 0.5, y - a * sz * 0.46 + th, x, y + th * 1.5);
    ctx.quadraticCurveTo(x - sz * 0.5, y - a * sz * 0.46 + th, x - sz, y - a * sz * 0.32);
    ctx.fill();
  }

  /**
   * Một "kiểu rơi": 4–5 giọt mực (một giọt gần giữa), mỗi giọt [x, y, giây chạm giấy], cộng bản đồ THỜI ĐIỂM MỰC TỚI
   * A(x, y) (giây, tính từ mốc) ở lưới thấp MW×MH: với mỗi giọt k, A_k = t_k + (d_k / TOC)^(1 / MU) với d_k = khoảng
   * cách (phần đường chéo) méo theo fbm (thuỳ loang theo góc, sợi xơ toả tia, vân nhỏ); A = min_k → các vết loang tự
   * nhập vào nhau. Am = như A nhưng KHÔNG có giọt bắn vệ tinh (tuổi mực tính theo vết chính → vệ tinh không thành lỗ
   * sáng khi bị nuốt). Chặn trần A ≤ A_MAX để chắc chắn phủ kín khung trước khi mực thấm hết.
   */
  function buildKieu(MW, MH, w, h, rand, portrait) {
    var n = rand() < 0.4 ? 5 : 4;
    var giot = [];
    var goc0 = rand() * TAU;
    var j;
    for (j = 0; j < n; j++) {
      var tk = 0.2 + j * 0.5 / (n - 1);
      if (j === 1) {
        // giọt giữa khung
        giot.push([0.5 + (rand() - 0.5) * 0.14, 0.5 + (rand() - 0.5) * 0.12, tk]);
      } else {
        var a = goc0 + (j === 0 ? 0 : j - 1) * TAU / (n - 1) + (rand() - 0.5) * 0.5;
        var rx = portrait ? 0.3 : 0.34;
        var ry = portrait ? 0.34 : 0.3;
        giot.push([0.5 + Math.cos(a) * rx * (0.85 + rand() * 0.3), 0.5 + Math.sin(a) * ry * (0.85 + rand() * 0.3), tk]);
      }
    }
    var cheo = Math.hypot(w, h);
    var mn = Math.min(w, h);
    var ve = [];
    for (j = 0; j < n; j++) {
      for (var v = 0; v < 5; v++) {
        var av = rand() * TAU;
        var dv = (0.025 + rand() * 0.05) * cheo;
        ve.push({ x: giot[j][0] * w + Math.cos(av) * dv, y: giot[j][1] * h + Math.sin(av) * dv,
          r: (0.003 + rand() * 0.007) * cheo, t: giot[j][2] + 0.02 + rand() * 0.06 });
      }
    }
    var A = new Float32Array(MW * MH);
    var Am = new Float32Array(MW * MH);
    var max = 0;
    var seed = Math.floor(rand() * 900);
    for (var y = 0; y < MH; y++) {
      for (var x = 0; x < MW; x++) {
        var X = (x + 0.5) / MW * w;
        var Y = (y + 0.5) / MH * h;
        var vet = fbm(X / mn * 5, Y / mn * 5, seed + 9, 4);
        var min = fbm(X / mn * 16, Y / mn * 16, seed + 11, 3);
        var best = 1e9;
        for (j = 0; j < n; j++) {
          var dx = X - giot[j][0] * w;
          var dy = Y - giot[j][1] * h;
          var d = Math.sqrt(dx * dx + dy * dy) / cheo;
          var an = Math.atan2(dy, dx);
          var ca = Math.cos(an);
          var sa = Math.sin(an);
          var thuy = fbm(ca * 1.7 + j * 5, sa * 1.7, seed + j * 3, 3);
          var xo = fbm(ca * 9 + j * 7, sa * 9 + d * 8, seed + 5 + j, 3);
          var dd = d * (1 + (thuy - 0.5) * 0.9) + (vet - 0.5) * 0.035 + (xo - 0.5) * 0.03 * Math.min(1, d * 8) +
            (min - 0.5) * 0.014;
          if (dd < 0) dd = 0;
          var ak = giot[j][2] + Math.pow(dd / TOC, 1 / MU);
          if (ak < best) best = ak;
        }
        var p = y * MW + x;
        Am[p] = best;
        for (j = 0; j < ve.length; j++) {
          var V = ve[j];
          var ds = Math.hypot(X - V.x, Y - V.y);
          if (ds < V.r) best = Math.min(best, V.t + 0.04 * ds / V.r);
        }
        A[p] = best;
        if (Am[p] > max) max = Am[p];
      }
    }
    if (max > A_MAX) {
      // co thời gian loang (không đụng giây chạm giấy) cho kịp phủ kín
      for (p = 0; p < A.length; p++) {
        A[p] = Math.min(A[p], A_MAX * A[p] / max);
        Am[p] = A_MAX * Am[p] / max;
      }
    }
    return { A: A, Am: Am, giot: giot };
  }

  /** Giọt mực đang rơi (tới chỗ chạm giấy ở giây tk) + vòng gợn nhỏ khi chạm. q = giây tính từ mốc. */
  function veGiotRoi(ctx, s, kieu, q, b) {
    var u = s.u;
    for (var j = 0; j < kieu.giot.length; j++) {
      var G = kieu.giot[j];
      var x = G[0] * s.w;
      var y = G[1] * s.h;
      var f = (q - (G[2] - ROI)) / ROI;
      if (f > 0 && f < 1) {
        // bóng mờ dưới chỗ sắp chạm: đậm dần như giọt tới gần giấy
        ctx.globalAlpha = 0.28 * f * f * b;
        ctx.drawImage(s.bongGiot, x - s.bongGiot.width / 2, y - s.bongGiot.height / 2);
        var con = 1 - f * f;
        var gy = y - u * 16 * con;
        var r = u * (0.62 + 0.3 * con);
        ctx.globalAlpha = Math.min(1, f * 4) * b;
        ctx.fillStyle = 'rgba(30, 25, 22, .95)';
        ctx.beginPath();
        // hình giọt: đuôi nhọn phía trên, kéo dài theo tốc độ
        ctx.moveTo(x, gy - r * (1.6 + 1.2 * f));
        ctx.quadraticCurveTo(x + r * 1.05, gy - r * 0.2, x, gy + r);
        ctx.quadraticCurveTo(x - r * 1.05, gy - r * 0.2, x, gy - r * (1.6 + 1.2 * f));
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 250, 240, .55)';
        ctx.beginPath();
        ctx.arc(x - r * 0.3, gy - r * 0.05, r * 0.2, 0, TAU);
        ctx.fill();
      }
      var tu = q - G[2];
      if (tu > 0 && tu < 0.5) {
        // vòng gợn khi chạm giấy
        var e = tu / 0.5;
        ctx.globalAlpha = 0.35 * (1 - e) * (1 - e) * b;
        ctx.strokeStyle = 'rgba(40, 34, 30, 1)';
        ctx.lineWidth = Math.max(0.6, u * 0.12 * (1 - e));
        ctx.beginPath();
        ctx.arc(x, y, u * (1 + e * 6), 0, TAU);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  E.define('thuy-mac', {
    dropDuration: DROP,

    layout: function (s) {
      var W = Math.round(s.w);
      var H = Math.round(s.h);
      var u = s.u;
      var rand = s.rand;
      var day = 0.55 + s.density * 0.75;
      var bo = s.portrait ? BO_DOC : BO_NGANG;

      var paper = buildPaper(W, H, u, rand, day);
      var LW = Math.max(64, Math.round(Math.min(W * 0.5, 820)));
      var LH = Math.max(64, Math.round(LW * H / W));
      var TEX = buildTex(LW, LH, W, H);
      var lc = E.makeCanvas(LW, LH);
      var seal = buildSeal(u * 4.2, rand);
      s.canh = bo.map(function (b) {
        return buildScene(s, b, paper, TEX, LW, LH, lc, seal);
      });

      // kiểu rơi giọt mực (bản đồ thời điểm mực tới) + vân hạt mực dùng chung + mặt nạ / ô vệt mực
      var MW = s.portrait ? 150 : 264;
      var MH = Math.max(8, Math.round(MW * H / W));
      s.MW = MW;
      s.MH = MH;
      s.kieu = [];
      for (var k = 0; k < KIEU; k++) s.kieu.push(buildKieu(MW, MH, s.w, s.h, rand, s.portrait));
      var hat = new Float32Array(MW * MH);
      for (var j = 0; j < MH; j++) {
        for (var i = 0; i < MW; i++) hat[j * MW + i] = 0.62 + 0.62 * fbm(i * 0.22, j * 0.22, 211, 3);
      }
      s.hat = hat;
      s.mask = E.makeCanvas(MW, MH);
      s.maskImg = s.mask.getContext('2d').createImageData(MW, MH);
      s.inkImg = s.mask.getContext('2d').createImageData(MW, MH);
      var dd = s.inkImg.data;
      for (var p = 0; p < MW * MH; p++) {
        dd[p * 4] = MUC[0];
        dd[p * 4 + 1] = MUC[1];
        dd[p * 4 + 2] = MUC[2];
      }
      s.oMuc = [];
      for (k = 0; k < SO_O; k++) s.oMuc.push(E.makeCanvas(MW, MH));
      s.tam = E.makeCanvas(W, H);
      s.bongGiot = E.glow(u * 2.2, [[0, 'rgba(30, 25, 22, .9)'], [0.4, 'rgba(30, 25, 22, .35)'], [1, 'rgba(30, 25, 22, 0)']]);

      // sương: các dải [tâm y (phần H), cao (phần H), tốc độ (u/giây, âm = sang trái), độ đậm]
      var dai = s.portrait
        ? [[0.255, 0.1, 0.5, 0.8], [0.79, 0.09, -0.7, 0.75], [0.93, 0.08, 0.9, 0.6]]
        : [[0.68, 0.14, -0.6, 0.7], [0.85, 0.12, 0.8, 0.8], [0.34, 0.12, 0.35, 0.35]];
      s.suong = dai.map(function (d, k) {
        return { c: buildMist(W, d[1] * H, 300 + k * 13), y: d[0] * H, hh: d[1] * H, v: d[2] * u, a: d[3] };
      });

      s.thuyen = buildBoat(u);
      var nhan = [];
      var soNhan = Math.max(4, Math.round(7 * (0.7 + s.density * 0.3)));
      for (k = 0; k < soNhan; k++) {
        nhan.push({ ox: (rand() - 0.5) * (s.portrait ? 0.3 : 0.16), oy: (rand() - 0.5) * 0.05, sz: u * (0.55 + rand() * 0.5),
          sp: 4.5 + rand() * 2.5, pha: rand() * TAU });
      }
      s.nhan = nhan;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var N = s.canh.length;
      var b = Math.min(1, s.burst);

      /* ── Nền: bố cục trước mốc sớm nhất còn chạy, rồi lần lượt lộ bố cục của từng mốc qua mặt nạ mực loang ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < HET) {
          dau = i;
          break;
        }
      }
      ctx.drawImage(s.canh[(goc + dau) % N], 0, 0);
      veDong(ctx, s, t, s.canh[(goc + dau) % N], null);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      var vet = [];
      var roi = [];
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var ki = (goc + i + 1) % N;
        var moi = s.canh[ki];
        var kieu = s.kieu[(goc + i + 1) % KIEU];
        var A = kieu.A;
        var Am = kieu.Am;
        var tham = (1 - sm(2.1, HET, q)) * b;
        var md = s.maskImg.data;
        var id = s.inkImg.data;
        var Gh = s.hat;
        for (var p = 0, n = A.length; p < n; p++) {
          var age = q - A[p];
          var a1 = age <= -SOFT ? 0 : age >= SOFT ? 1 : E.smooth((age + SOFT) / (2 * SOFT));
          md[p * 4 + 3] = a1 * 255;
          var a2 = 0;
          if (a1 > 0 && tham > 0) {
            // giọt vệ tinh: khi vết chính đã nuốt nó thì tuổi mực tính theo vết chính, không thành lỗ sáng
            var ag = q > Am[p] ? q - Am[p] : age;
            if (ag < 0) ag = 0;
            a2 = a1 * (0.8 * Math.exp(-ag / VIEN) + 0.42 * Math.exp(-ag / THAN)) * Gh[p] * tham;
            if (a2 > 0.96) a2 = 0.96;
          }
          id[p * 4 + 3] = a2 * 255;
        }
        s.mask.getContext('2d').putImageData(s.maskImg, 0, 0);
        // tranh mới + đồ động của nó, rồi cắt theo mặt nạ loang
        var tg = s.tam.getContext('2d');
        tg.globalCompositeOperation = 'copy';
        tg.drawImage(moi, 0, 0);
        tg.globalCompositeOperation = 'source-over';
        veDong(tg, s, t, moi, null);
        tg.globalCompositeOperation = 'destination-in';
        tg.imageSmoothingEnabled = true;
        tg.imageSmoothingQuality = 'high';
        tg.drawImage(s.mask, 0, 0, w, h);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(s.tam, 0, 0);
        if (tham > 0) {
          var o = s.oMuc[(goc + i) % SO_O];
          o.getContext('2d').putImageData(s.inkImg, 0, 0);
          vet.push(o);
        }
        if (q < 1.3) roi.push([kieu, q]);
      }

      /* ── Sương trôi ngang ── */
      for (i = 0; i < s.suong.length; i++) {
        var sg = s.suong[i];
        var ox = ((t * sg.v) % w + w) % w;
        ctx.globalAlpha = sg.a * (0.85 + 0.15 * Math.sin(t * 0.21 + i * 2));
        var yy = sg.y - sg.hh / 2 + Math.sin(t * 0.13 + i) * u * 0.4;
        ctx.drawImage(sg.c, ox - w, yy, w, sg.hh);
        ctx.drawImage(sg.c, ox, yy, w, sg.hh);
      }
      ctx.globalAlpha = 1;

      /* ── Đàn nhạn bay ngang dải trên: mỗi chu kỳ một làn, chiều bay khác; vào ra ngoài khung nên không bật tắt ── */
      var ck = Math.floor(t / CHIM);
      var tau = t - ck * CHIM;
      if (tau < 24) {
        var chieu = E.hash2(ck, 1) < 0.5 ? 1 : -1;
        var pr = tau / 24;
        var cx0 = chieu > 0 ? E.lerp(-0.3, 1.3, pr) : E.lerp(1.3, -0.3, pr);
        var cy0 = s.portrait ? 0.05 + 0.07 * E.hash2(ck, 2) : 0.07 + 0.09 * E.hash2(ck, 2);
        ctx.fillStyle = 'rgba(42, 36, 32, .72)';
        for (i = 0; i < s.nhan.length; i++) {
          var nh = s.nhan[i];
          var x = (cx0 + nh.ox) * w + Math.sin(t * 0.5 + nh.pha) * u * 0.8;
          var y = (cy0 + nh.oy) * h + Math.sin(t * 0.7 + nh.pha * 1.3) * u * 0.5 - pr * u * 2;
          if (x < -u * 3 || x > w + u * 3) continue;
          var vo = Math.sin(t * nh.sp + nh.pha);
          veNhan(ctx, x, y, nh.sz, 0.3 + 0.65 * vo);
        }
      }

      /* ── Vệt mực loang (trên cùng các lớp cảnh) + giọt đang rơi ── */
      for (i = 0; i < vet.length; i++) ctx.drawImage(vet[i], 0, 0, w, h);
      for (i = 0; i < roi.length; i++) veGiotRoi(ctx, s, roi[i][0], roi[i][1], b);

      /* ── Nệm giấy sáng sau chữ + ố nhẹ bốn góc giấy ── */
      var cx = w / 2;
      ctx.save();
      ctx.translate(cx, h * 0.5);
      if (s.portrait) ctx.scale(1, 0.62);
      else ctx.scale(1, 0.72);
      var R = Math.max(w, h) * (s.portrait ? 0.56 : 0.4);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      nem.addColorStop(0, 'rgba(246, 240, 226, .62)');
      nem.addColorStop(0.55, 'rgba(246, 240, 226, .3)');
      nem.addColorStop(1, 'rgba(246, 240, 226, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.42, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(120, 92, 60, 0)');
      vig.addColorStop(1, 'rgba(120, 92, 60, .2)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
