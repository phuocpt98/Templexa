/*
 * Mẫu cưới "Kính Màu Thánh Đường" (kinh-mau) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: lòng THÁNH ĐƯỜNG tối (đá sẫm ánh mận), KÍNH MÀU sắc ngọc — hồng ngọc, lam ngọc, lục bảo, hổ phách — rực lên
 * vì nắng xuyên qua từ phía sau; chữ trắng ngà, tên Island Moments (template.css).
 *
 * Nền:
 *   - Ô CỬA SỔ HOA HỒNG (rose window) tròn lớn đặt GIỮA khung, đối xứng xoay 12. Ba vành kính lồng nhau, ngăn bằng
 *     vành ĐÁ chạm:
 *       vành TRONG (0 → 0,62 R)  — kính MỜ DỊU, tối: đĩa tâm + 12 nan đá + 12 cánh nhọn nhỏ. Đây là chỗ khối chữ nằm.
 *       vành GIỮA (0,62 → 0,85)  — 12 CÁNH NHỌN lớn (vòm Gothic) chia ô bằng chì, xen 12 ô tròn ở kẽ cánh. Rực nhất.
 *       vành NGOÀI (0,85 → 0,97) — 24 ô tròn trên nền ô quạt nhỏ.
 *     Mỗi ô kính tự có độ sáng riêng + một quầng sáng lệch tâm (sáng không đều như kính thổi thật) + vân kính phủ
 *     'overlay' + đường chì đen có ánh. Khung ngang: R = 0,68 h (cửa sổ tràn quá mép trên/dưới — như đang đứng ngước
 *     nhìn); khung dọc: R = 0,37 h (tràn quá hai mép bên).
 *   - Hai bên (ngang) / bốn góc (dọc): CỬA SỔ VÒM NHỌN Gothic cao, kính ô trám + huy chương tròn, khung đá.
 *   - TIA NẮNG xiên từ trên trái chiếu xuống, mang sắc kính (dải màu dọc tia), bụi lơ lửng trôi trong tia; tia bị
 *     khoét mềm ở giữa khung để chữ sạch.
 *   - Kính THỞ SÁNG chậm: quầng loá (bloom) cộng sáng phập phồng cỡ chu kỳ 7,5 s + hai tấm "bóng mây" mờ trôi rất chậm
 *     làm từng vùng kính tối/sáng không đều.
 *
 * CHUYỂN CẢNH = KÍNH VẠN HOA (nhịp gốc 1,4 s, hiển thị chậm 1,5 lần):
 *   0,06 → 0,6   ÁNH SÁNG TRÀN: từng ô kính bừng sáng lần lượt theo đường XOẮN ỐC hai nhánh từ tâm ra vành ngoài; ngay
 *                sau vệt sáng, ô kính đã mang BỘ MÀU MỚI (mặt nạ tròn loang từ tâm). Tia nắng cũ tắt dần.
 *   0,12 → 1,35  CỬA SỔ XOAY: ba vành quay NGƯỢC CHIỀU nhau (trong +60°, giữa −90°, ngoài +90°) — bội của 30° nên
 *                khi khớp lại ô nào cũng về đúng hàng lối.
 *   0,2 → 1,15   NHÂN BẢN VẠN HOA: các bản soi gương của vành giữa + ngoài phóng to dần, xoay ngược, phủ kín cả màn
 *                (cộng 'screen'); một bản thu nhỏ xoáy vào lòng cửa sổ rồi tan trước 0,9.
 *   0,7 → 1,75   TIA SÁNG MỚI mang sắc bộ màu mới bừng xuống rồi lắng về mức thường. Giữa màn đã TỐI DỊU từ ~0,9.
 *   Ba bộ màu xoay vòng: hồng ngọc–vàng / lam ngọc–lục bảo / hồng–tím.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Không Math.random trong draw.
 * ⚠️ Góc xoay của mỗi vành = (số mốc ĐÃ XONG × góc mỗi lần) + tổng phần đang chạy của các mốc còn chạy. Nhờ thế hai mốc
 *    sát nhau cộng dồn góc liền mạch, và lúc mốc rời danh sách `hoat` góc không nhảy (đã đủ bội 30°). Vì kính có độ sáng
 *    ngẫu nhiên từng ô (không đối xứng tuyệt đối) nên PHẢI giữ góc tích luỹ thật, không được đặt lại về 0.
 * ⚠️ Mọi thứ đổi bộ màu (nền đá + cửa sổ bên, quầng loá, tia nắng) đều xâu chuỗi trọng số theo thứ tự mốc; cửa sổ
 *    hoa hồng vẽ bộ màu của mốc gần nhất đã loang xong, rồi phủ mặt nạ loang của các mốc sau.
 * ⚠️ Lớp CSS .stage::before (ellipse tối giữa màn) đè lên canvas — chuyển cảnh KHÔNG phủ mảng sáng đục qua giữa màn;
 *    bản vạn hoa thu nhỏ vào giữa là kính màu đậm, cộng 'screen', tan trước khi chữ mới hiện.
 * ⚠️ Lớp kính vẽ sẵn ở layout (3 bộ màu × 3 vành); vành to → hạ độ phân giải sprite (ks) để nhẹ máy.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;           // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc) — hằng số giờ dưới đây viết theo nhịp gốc
  var TRANS = 1.75;         // mọi thứ của một mốc về trạng thái cuối trong chừng ấy giây (nhịp gốc)
  var SECT = TAU / 12;

  /* Ba vành: bán kính (theo R), số 30° quay mỗi lần đổi cảnh (dấu = chiều), khung giờ quay [tu, den] */
  var VONG = [
    { r0: 0, r1: 0.62, quay: 2, tu: 0.12, den: 0.95 },
    { r0: 0.62, r1: 0.85, quay: -3, tu: 0.15, den: 1.2 },
    { r0: 0.85, r1: 0.97, quay: 3, tu: 0.2, den: 1.35 }
  ];

  /* Ba bộ màu kính. m = vai màu: 0 chính, 1 phụ, 2 điểm, 3 hổ phách/vàng, 4 ngọc lục, 5 sẫm (nền) */
  var BO = [
    { ten: 'hồng ngọc – vàng', m: [[182, 16, 40], [232, 146, 24], [30, 56, 160], [246, 188, 64], [18, 122, 80], [80, 12, 36]] },
    { ten: 'lam ngọc – lục bảo', m: [[22, 64, 184], [14, 146, 112], [178, 22, 52], [236, 176, 56], [34, 150, 186], [12, 20, 74]] },
    { ten: 'hồng – tím', m: [[204, 34, 116], [108, 42, 176], [64, 66, 188], [246, 186, 104], [22, 132, 142], [54, 14, 74]] }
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

  function cl(v) {
    return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
  }

  function rgb(c, k) {
    return 'rgb(' + cl(c[0] * k) + ', ' + cl(c[1] * k) + ', ' + cl(c[2] * k) + ')';
  }

  function tron(c, d, k) {
    return [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k, c[2] + (d[2] - c[2]) * k];
  }

  function rgba(c, a) {
    return 'rgba(' + cl(c[0]) + ', ' + cl(c[1]) + ', ' + cl(c[2]) + ', ' + a.toFixed(3) + ')';
  }

  /** Chuông mềm: lên trong [a, b], xuống trong [c, d]. */
  function chuong(q, a, b, c, d) {
    return E.smooth((q - a) / (b - a)) * E.smooth((d - q) / (d - c));
  }

  /* ── Hình học (đơn vị R, gốc ở tâm cửa sổ) ──────────────────────────────────────────────────────────────── */

  function quatQuat(r0, r1, a0, a1) {
    var pts = [];
    var n = Math.max(3, Math.ceil((a1 - a0) / (TAU / 160)));
    var k;
    for (k = 0; k <= n; k++) pts.push([Math.cos(a0 + (a1 - a0) * k / n) * r1, Math.sin(a0 + (a1 - a0) * k / n) * r1]);
    if (r0 > 0.001) {
      for (k = n; k >= 0; k--) pts.push([Math.cos(a0 + (a1 - a0) * k / n) * r0, Math.sin(a0 + (a1 - a0) * k / n) * r0]);
    } else {
      pts.push([0, 0]);
    }
    return pts;
  }

  function tronO(r, a, rr) {
    var cx = Math.cos(a) * r;
    var cy = Math.sin(a) * r;
    var pts = [];
    for (var k = 0; k < 28; k++) pts.push([cx + Math.cos(k / 28 * TAU) * rr, cy + Math.sin(k / 28 * TAU) * rr]);
    return pts;
  }

  function quay(loc, a) {
    var c = Math.cos(a);
    var s = Math.sin(a);
    return loc.map(function (p) {
      return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
    });
  }

  /* Cánh nhọn kiểu vòm Gothic theo trục x cục bộ: chân ở x = goc, thân thẳng tới x0, rồi vòm đều cạnh (bán kính 2·bw)
     nhọn ở x0 + √3·bw. Nửa (-) dùng tâm (x0, +bw), nửa (+) dùng tâm (x0, −bw). */
  function vomAm(x0, bw, tu, den) {
    var pts = [];
    var n = 10;
    for (var k = 0; k <= n; k++) {
      var th = -Math.PI / 2 + (Math.PI / 3) * (tu + (den - tu) * k / n);
      pts.push([x0 + 2 * bw * Math.cos(th), bw + 2 * bw * Math.sin(th)]);
    }
    return pts;
  }

  function vomDuong(x0, bw, tu, den) {
    var pts = [];
    var n = 10;
    for (var k = 0; k <= n; k++) {
      var th = Math.PI / 2 - (Math.PI / 3) * (tu + (den - tu) * k / n);
      pts.push([x0 + 2 * bw * Math.cos(th), -bw + 2 * bw * Math.sin(th)]);
    }
    return pts;
  }

  function vienCanh(goc, x0, bw) {
    // (goc,-bw) → (x0,-bw) → vòm (-) lên đỉnh → vòm (+) xuống (x0,+bw) → (goc,+bw)
    var pts = [[goc, -bw]].concat(vomAm(x0, bw, 0, 1));
    var duong = vomDuong(x0, bw, 0, 1).reverse();
    return pts.concat(duong, [[goc, bw]]);
  }

  /** Các ô của một cánh: hai dải thân (chia đôi dọc), hai nửa vòm, một ô tròn trong vòm. */
  function oCanh(goc, giua, x0, bw) {
    var dinh = x0 + Math.sqrt(3) * bw;
    var am = [[x0, 0], [x0, -bw]].concat(vomAm(x0, bw, 0, 1));
    var duong = [[x0, 0], [x0, bw]].concat(vomDuong(x0, bw, 0, 1));
    return {
      than1: [[[goc, -bw], [giua, -bw], [giua, 0], [goc, 0]], [[goc, 0], [giua, 0], [giua, bw], [goc, bw]]],
      than2: [[[giua, -bw], [x0, -bw], [x0, 0], [giua, 0]], [[giua, 0], [x0, 0], [x0, bw], [giua, bw]]],
      vom: [am, duong],
      tron: [x0 + (dinh - x0) * 0.42, bw * 0.38]
    };
  }

  /* ── Dựng danh sách ô kính của cửa sổ hoa hồng ─────────────────────────────────────────────────────────── */

  function dungHoaHong(rand) {
    var lop = [[], [], []];
    var da = [[], [], []];   // đường đá chạm (không chì) gắn theo vành — xoay cùng vành
    var k;
    var j;
    function them(L, pts, vai, sang) {
      lop[L].push({ pts: pts, vai: vai, bri: (sang || 1) * (0.78 + rand() * 0.42), lx: rand(), ly: rand() });
    }
    var UP = -Math.PI / 2;

    // vành TRONG
    them(0, tronO(0, 0, 0.055), 3);
    for (k = 0; k < 12; k++) them(0, quatQuat(0.055, 0.13, UP + k * SECT, UP + (k + 1) * SECT), k % 2 ? 1 : 0);
    for (k = 0; k < 24; k++) {
      var a0 = UP + k * SECT / 2;
      var a1 = a0 + SECT / 2;
      them(0, quatQuat(0.13, 0.245, a0, a1), k % 2 ? 5 : 2);
      them(0, quatQuat(0.245, 0.36, a0, a1), k % 2 ? 2 : 5);
      them(0, quatQuat(0.36, 0.49, a0, a1), k % 2 ? 4 : 5);
      them(0, quatQuat(0.49, 0.62, a0, a1), k % 2 ? 5 : 0);
    }
    for (k = 0; k < 12; k++) {
      var ac = UP + k * SECT + SECT / 2;
      var cc = oCanh(0.38, 0.44, 0.49, 0.045);
      for (j = 0; j < 2; j++) them(0, quay(cc.than1[j], ac), 3);
      for (j = 0; j < 2; j++) them(0, quay(cc.than2[j], ac), 0);
      for (j = 0; j < 2; j++) them(0, quay(cc.vom[j], ac), 1);
      da[0].push({ pts: quay(vienCanh(0.38, 0.49, 0.045), ac), w: 0.012, kin: true });
      // nan đá
      da[0].push({ pts: [[Math.cos(ac - SECT / 2) * 0.13, Math.sin(ac - SECT / 2) * 0.13], [Math.cos(ac - SECT / 2) * 0.62, Math.sin(ac - SECT / 2) * 0.62]], w: 0.014 });
    }

    // vành GIỮA
    for (k = 0; k < 24; k++) {
      var b0 = UP + k * SECT / 2;
      them(1, quatQuat(0.62, 0.85, b0, b0 + SECT / 2), k % 2 ? 5 : 2, 0.9);
    }
    for (k = 0; k < 12; k++) {
      var ap = UP + k * SECT;
      var cp = oCanh(0.64, 0.675, 0.71, 0.07);
      var chan = k % 2 === 0;
      for (j = 0; j < 2; j++) them(1, quay(cp.than1[j], ap), 3, 1.05);
      for (j = 0; j < 2; j++) them(1, quay(cp.than2[j], ap), chan ? 1 : 0, 1.05);
      for (j = 0; j < 2; j++) them(1, quay(cp.vom[j], ap), chan ? 0 : 2, 1.1);
      them(1, tronO(cp.tron[0], ap, 0.026), chan ? 4 : 3, 1.1);
      da[1].push({ pts: quay(vienCanh(0.64, 0.71, 0.07), ap), w: 0.02, kin: true });
      // ô tròn ở kẽ cánh
      var as = ap + SECT / 2;
      them(1, tronO(0.795, as, 0.032), 4, 1.05);
      them(1, tronO(0.795, as, 0.013), 3, 1.15);
      da[1].push({ pts: tronO(0.795, as, 0.032), w: 0.012, kin: true });
    }

    // vành NGOÀI
    for (k = 0; k < 48; k++) {
      var c0 = UP + k * TAU / 48;
      them(2, quatQuat(0.85, 0.97, c0, c0 + TAU / 48), k % 2 ? 5 : 2, 0.95);
    }
    for (k = 0; k < 24; k++) {
      var ar = UP + k * TAU / 24 + TAU / 48;
      them(2, tronO(0.91, ar, 0.046), k % 2 ? 1 : 0, 1.05);
      them(2, tronO(0.91, ar, 0.018), 3, 1.15);
      da[2].push({ pts: tronO(0.91, ar, 0.046), w: 0.012, kin: true });
    }
    return { lop: lop, da: da };
  }

  function lamDuong(pts, k, kin) {
    var p = new Path2D();
    p.moveTo(pts[0][0] * k, pts[0][1] * k);
    for (var i = 1; i < pts.length; i++) p.lineTo(pts[i][0] * k, pts[i][1] * k);
    if (kin !== false) p.closePath();
    return p;
  }

  /** Gắn Path2D (đơn vị px, gốc tâm cửa sổ) + tâm/cỡ/thứ tự xoắn ốc cho mỗi ô. */
  function chotO(o, R) {
    o.path = lamDuong(o.pts, R);
    var sx = 0;
    var sy = 0;
    for (var i = 0; i < o.pts.length; i++) {
      sx += o.pts[i][0];
      sy += o.pts[i][1];
    }
    sx /= o.pts.length;
    sy /= o.pts.length;
    var rr = 0;
    for (i = 0; i < o.pts.length; i++) rr = Math.max(rr, Math.hypot(o.pts[i][0] - sx, o.pts[i][1] - sy));
    o.cx = sx * R;
    o.cy = sy * R;
    o.rr = Math.max(rr * R, 2);
    var rn = Math.hypot(sx, sy);
    var th = Math.atan2(sy, sx);
    th = (th + Math.PI / 2 + TAU) % TAU;
    // xoắn ốc hai nhánh từ tâm ra: chủ yếu theo bán kính, nhánh quét theo góc
    var nhanh = th / TAU * 2 - rn * 1.6;
    nhanh -= Math.floor(nhanh);
    o.ord = Math.min(1, Math.max(0, 0.8 * rn / 0.97 + 0.2 * nhanh));
    o.tc = 0.06 + o.ord * 0.5;
  }

  /** Tô một ô kính: màu nền theo độ sáng riêng, rồi quầng sáng lệch tâm (sáng không đều, mép tối). */
  function toO(g, o, bo, mo) {
    var c = bo.m[o.vai];
    var k = o.bri * (mo || 1);
    g.fillStyle = rgb(c, k);
    g.fill(o.path);
    var hx = o.cx + (o.lx - 0.5) * o.rr * 0.9;
    var hy = o.cy + (o.ly - 0.5) * o.rr * 0.9;
    var gr = g.createRadialGradient(hx, hy, 0, hx, hy, o.rr * 1.35);
    var lit = tron(c, [255, 246, 226], 0.5);
    gr.addColorStop(0, rgba(lit, 0.5 * Math.min(1, k)));
    gr.addColorStop(0.42, rgba(lit, 0.1));
    gr.addColorStop(0.75, 'rgba(0, 0, 0, 0.12)');
    gr.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
    g.fillStyle = gr;
    g.fill(o.path);
  }

  function veChi(g, paths, w) {
    g.lineJoin = 'round';
    g.strokeStyle = '#0c0907';
    g.lineWidth = w;
    paths.forEach(function (p) { g.stroke(p); });
    g.strokeStyle = 'rgba(150, 132, 112, 0.2)';
    g.lineWidth = w * 0.3;
    paths.forEach(function (p) { g.stroke(p); });
  }

  /** Đá chạm: viền tối dày → thân đá → gờ sáng mảnh. */
  function veDa(g, p, w) {
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = '#070505';
    g.lineWidth = w * 1.35;
    g.stroke(p);
    g.strokeStyle = '#2f2823';
    g.lineWidth = w;
    g.stroke(p);
    g.strokeStyle = 'rgba(214, 192, 160, 0.16)';
    g.lineWidth = w * 0.28;
    g.stroke(p);
  }

  /** Vân kính: xám trung tính (overlay 0.5 = không đổi), vệt kéo dài + hạt bọt. */
  function dungVan() {
    var N = 160;
    var c = E.makeCanvas(N, N);
    var g = c.getContext('2d');
    var img = g.createImageData(N, N);
    var d = img.data;
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var v = 0.5 + (fbm(x / N * 3, y / N * 11, 5) - 0.5) * 0.9 + (fbm(x / N * 9, y / N * 9, 11) - 0.5) * 0.35 +
          (E.hash2(x * 7 + 3, y * 13 + 1) - 0.5) * 0.12;
        var p = (y * N + x) * 4;
        d[p] = d[p + 1] = d[p + 2] = cl(v * 255);
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Sprite một vành kính của cửa sổ, một bộ màu. Cỡ sprite theo ks (≤ 1). */
  function veVanh(j, hh, bo, R, ks, van) {
    var V = VONG[j];
    var ro = V.r1 + 0.012;
    var S = Math.ceil(2 * ro * R * ks) + 4;
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.setTransform(ks, 0, 0, ks, S / 2, S / 2);
    var band = new Path2D();
    band.arc(0, 0, ro * R, 0, TAU);
    if (V.r0 > 0) {
      band.moveTo((V.r0 - 0.012) * R, 0);
      band.arc(0, 0, (V.r0 - 0.012) * R, 0, TAU, true);
    }
    g.save();
    g.clip(band);
    g.fillStyle = '#0c0907';
    g.fill(band);
    var oo = hh.lop[j];
    for (var i = 0; i < oo.length; i++) toO(g, oo[i], bo);
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha = 0.6;
    g.drawImage(van, -ro * R, -ro * R, ro * R * 2, ro * R * 2);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    veChi(g, oo.map(function (o) { return o.path; }), Math.max(1.2, R * 0.0075));
    hh.da[j].forEach(function (d) { veDa(g, d.path, d.w * R); });
    if (j === 0) {
      // vành trong = kính mờ dịu: hạ sáng mạnh ở tâm, nhẹ dần ra mép (chỗ khối chữ)
      var dim = g.createRadialGradient(0, 0, 0, 0, 0, V.r1 * R);
      dim.addColorStop(0, 'rgba(8, 5, 14, 0.84)');
      dim.addColorStop(0.55, 'rgba(8, 5, 14, 0.78)');
      dim.addColorStop(0.85, 'rgba(8, 5, 14, 0.62)');
      dim.addColorStop(1, 'rgba(8, 5, 14, 0.5)');
      g.fillStyle = dim;
      g.fill(band);
    }
    g.restore();
    return c;
  }

  /** Vành đá tĩnh (không xoay): gờ giữa các vành + khung ngoài chạm + bóng đổ vào mép kính. */
  function veVienDa(R, ks) {
    var ro = 1.1;
    var S = Math.ceil(2 * ro * R * ks) + 4;
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.setTransform(ks, 0, 0, ks, S / 2, S / 2);
    function vong(r) {
      var p = new Path2D();
      p.arc(0, 0, r * R, 0, TAU);
      return p;
    }
    // bóng đổ vào mép kính ngoài
    var bong = g.createRadialGradient(0, 0, 0.9 * R, 0, 0, 0.97 * R);
    bong.addColorStop(0, 'rgba(0, 0, 0, 0)');
    bong.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
    g.fillStyle = bong;
    g.beginPath();
    g.arc(0, 0, 0.97 * R, 0, TAU);
    g.arc(0, 0, 0.9 * R, 0, TAU, true);
    g.fill();
    // khung ngoài
    var kh = g.createRadialGradient(0, 0, 0.962 * R, 0, 0, 1.065 * R);
    kh.addColorStop(0, '#060404');
    kh.addColorStop(0.12, '#2a231f');
    kh.addColorStop(0.3, '#3d342d');
    kh.addColorStop(0.45, '#1c1714');
    kh.addColorStop(0.62, '#352d27');
    kh.addColorStop(0.86, '#221c18');
    kh.addColorStop(1, 'rgba(10, 7, 8, 0)');
    g.fillStyle = kh;
    g.beginPath();
    g.arc(0, 0, 1.065 * R, 0, TAU);
    g.arc(0, 0, 0.962 * R, 0, TAU, true);
    g.fill();
    g.strokeStyle = 'rgba(220, 196, 160, 0.14)';
    g.lineWidth = Math.max(1, R * 0.004);
    g.stroke(vong(0.985));
    g.stroke(vong(1.028));
    // núm chạm trên khung
    for (var k = 0; k < 36; k++) {
      var a = k / 36 * TAU;
      var x = Math.cos(a) * 1.007 * R;
      var y = Math.sin(a) * 1.007 * R;
      var nr = R * 0.011;
      var ng = g.createRadialGradient(x - nr * 0.3, y - nr * 0.3, 0, x, y, nr);
      ng.addColorStop(0, '#5a4d42');
      ng.addColorStop(1, '#14100e');
      g.fillStyle = ng;
      g.beginPath();
      g.arc(x, y, nr, 0, TAU);
      g.fill();
    }
    veDa(g, vong(0.13), R * 0.02);
    veDa(g, vong(0.62), R * 0.03);
    veDa(g, vong(0.85), R * 0.028);
    return c;
  }

  /* ── Cửa sổ vòm nhọn hai bên ───────────────────────────────────────────────────────────────────────────── */

  function vienVom(L) {
    var x = L.x;
    var wd = L.wd;
    var ys = L.top + wd * 0.866;
    var pts = [[x - wd / 2, L.bot], [x - wd / 2, ys]];
    var k;
    for (k = 0; k <= 12; k++) {
      var th = Math.PI + (Math.PI / 3) * k / 12;
      pts.push([x + wd / 2 + wd * Math.cos(th), ys + wd * Math.sin(th)]);
    }
    for (k = 0; k <= 12; k++) {
      var th2 = -Math.PI / 3 + (Math.PI / 3) * k / 12;
      pts.push([x - wd / 2 + wd * Math.cos(th2), ys + wd * Math.sin(th2)]);
    }
    pts.push([x + wd / 2, L.bot]);
    return pts;
  }

  function dungVom(L, rand) {
    var o = [];
    var x = L.x;
    var wd = L.wd;
    var hw = wd / 4;
    var hh = wd * 0.34;
    var ys = L.top + wd * 0.866;
    var j;
    var i;
    for (j = 0; L.top - hh + j * hh < L.bot + hh; j++) {
      var cy = L.top - hh + j * hh;
      for (i = -3; i <= 3; i++) {
        var cx = x + i * 2 * hw + (j % 2) * hw;
        var r = rand();
        o.push({ pts: [[cx, cy - hh], [cx + hw, cy], [cx, cy + hh], [cx - hw, cy]], vai: r < 0.5 ? 0 : r < 0.78 ? 2 : r < 0.9 ? 1 : 4,
          bri: 0.72 + rand() * 0.4, lx: rand(), ly: rand() });
      }
    }
    for (var m = 0; ys + wd * 0.3 + m * wd * 1.25 + wd * 0.38 < L.bot; m++) {
      var my = ys + wd * 0.3 + m * wd * 1.25;
      var rr = wd * 0.36;
      for (i = 0; i < 4; i++) {
        var a0 = i * TAU / 4 + TAU / 8;
        var pts = [[x, my]];
        for (var k = 0; k <= 8; k++) pts.push([x + Math.cos(a0 + k / 8 * TAU / 4) * rr, my + Math.sin(a0 + k / 8 * TAU / 4) * rr]);
        o.push({ pts: pts, vai: (i + m) % 2 ? 4 : 1, bri: 0.85 + rand() * 0.3, lx: rand(), ly: rand() });
      }
      var tp = [];
      for (k = 0; k < 20; k++) tp.push([x + Math.cos(k / 20 * TAU) * wd * 0.13, my + Math.sin(k / 20 * TAU) * wd * 0.13]);
      o.push({ pts: tp, vai: 3, bri: 1, lx: rand(), ly: rand() });
    }
    o.forEach(function (c) {
      c.path = lamDuong(c.pts, 1);
      var sx = 0;
      var sy = 0;
      c.pts.forEach(function (p) { sx += p[0]; sy += p[1]; });
      c.cx = sx / c.pts.length;
      c.cy = sy / c.pts.length;
      c.rr = wd * 0.3;
    });
    L.o = o;
    L.vien = lamDuong(vienVom(L), 1);
  }

  /* ── Nền tĩnh một bộ màu: tường đá + quầng hắt + cửa sổ vòm ───────────────────────────────────────────── */

  function veNen(s, bo, van) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var bg = g.createRadialGradient(s.cx, s.cy, 0, s.cx, s.cy, Math.max(w, h) * 0.75);
    bg.addColorStop(0, '#1c1220');
    bg.addColorStop(0.6, '#110a14');
    bg.addColorStop(1, '#06040a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    // mạch đá rất mờ
    var hang = Math.max(8, s.u * 4.2);
    g.fillStyle = 'rgba(255, 226, 190, 0.022)';
    for (var y = 0, r = 0; y < h; y += hang, r++) {
      g.fillRect(0, y, w, Math.max(1, s.u * 0.08));
      for (var x = (r % 2) * hang; x < w; x += hang * 2.2) g.fillRect(x, y, Math.max(1, s.u * 0.08), hang);
    }
    // quầng màu kính hắt lên tường quanh cửa sổ
    var m0 = bo.m[0];
    var q = g.createRadialGradient(s.cx, s.cy, s.R * 0.9, s.cx, s.cy, s.R * 1.75);
    q.addColorStop(0, rgba(tron(m0, [255, 220, 170], 0.25), 0.3));
    q.addColorStop(0.4, rgba(m0, 0.1));
    q.addColorStop(1, rgba(m0, 0));
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    s.vom.forEach(function (L) {
      // quầng sau vòm
      g.save();
      g.translate(L.x, (L.top + L.bot) / 2);
      g.scale(1, (L.bot - L.top) / (L.wd * 2.4));
      var qv = g.createRadialGradient(0, 0, 0, 0, 0, L.wd * 1.6);
      qv.addColorStop(0, rgba(bo.m[2], 0.2));
      qv.addColorStop(1, rgba(bo.m[2], 0));
      g.fillStyle = qv;
      g.fillRect(-L.wd * 2, -L.wd * 2, L.wd * 4, L.wd * 4);
      g.restore();
      g.save();
      g.clip(L.vien);
      g.fillStyle = '#0c0907';
      g.fill(L.vien);
      for (var i = 0; i < L.o.length; i++) toO(g, L.o[i], bo, 0.92);
      g.globalCompositeOperation = 'overlay';
      g.globalAlpha = 0.55;
      g.drawImage(van, L.x - L.wd, L.top, L.wd * 2, L.bot - L.top);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      veChi(g, L.o.map(function (o) { return o.path; }), Math.max(1, L.wd * 0.035));
      // dải viền màu sát khung
      g.strokeStyle = rgb(bo.m[5], 1.4);
      g.lineWidth = L.wd * 0.16;
      g.stroke(L.vien);
      g.restore();
      veDa(g, L.vien, L.wd * 0.13);
    });
    return c;
  }

  /* ── Tia nắng (nửa độ phân giải, đã khoét giữa khung) ─────────────────────────────────────────────────── */

  function veTia(s, bo, nhom) {
    var k2 = 0.5;
    var W = Math.ceil(s.w * k2);
    var H = Math.ceil(s.h * k2);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var tam = E.makeCanvas(W, H);
    var tg = tam.getContext('2d');
    s.tia.forEach(function (T, bi) {
      if (T.nhom !== nhom) return;
      tg.setTransform(1, 0, 0, 1, 0, 0);
      tg.globalCompositeOperation = 'source-over';
      tg.clearRect(0, 0, W, H);
      tg.setTransform(k2, 0, 0, k2, 0, 0);
      tg.translate(T.x0, T.y0);
      tg.rotate(-s.phi);
      var w0 = T.wb;
      var w1 = T.wb * 1.6;
      var mau = [bo.m[[0, 3, 2][bi % 3]], bo.m[[3, 1, 0][bi % 3]], bo.m[[2, 0, 4][bi % 3]]].map(function (m) {
        return tron(m, [255, 238, 214], 0.38);
      });
      var gx = tg.createLinearGradient(-w1, 0, w1, 0);
      gx.addColorStop(0, rgba(mau[0], 0));
      gx.addColorStop(0.25, rgba(mau[0], 0.3));
      gx.addColorStop(0.5, rgba(mau[1], 0.4));
      gx.addColorStop(0.75, rgba(mau[2], 0.3));
      gx.addColorStop(1, rgba(mau[2], 0));
      tg.fillStyle = gx;
      tg.beginPath();
      tg.moveTo(-w0, 0);
      tg.lineTo(w0, 0);
      tg.lineTo(w1, T.L);
      tg.lineTo(-w1, T.L);
      tg.closePath();
      tg.fill();
      tg.globalCompositeOperation = 'destination-in';
      var gy = tg.createLinearGradient(0, 0, 0, T.L);
      gy.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
      gy.addColorStop(0.18, 'rgba(0, 0, 0, 1)');
      gy.addColorStop(0.6, 'rgba(0, 0, 0, 0.7)');
      gy.addColorStop(1, 'rgba(0, 0, 0, 0)');
      tg.fillStyle = gy;
      tg.fillRect(-w1 * 1.2, 0, w1 * 2.4, T.L);
      g.globalCompositeOperation = 'lighter';
      g.drawImage(tam, 0, 0);
      // vệt màu hắt xuống chân tường (chỉ chỗ không có cửa sổ)
      var py = s.h * 0.95;
      var px = T.x0 + (py - T.y0) * Math.tan(s.phi);
      if (px > -s.w * 0.05 && px < s.w * 1.05 && Math.hypot(px - s.cx, py - s.cy) > s.R * 1.08) {
        for (var k = 0; k < 6; k++) {
          var ox = px + (E.hash2(bi, k) - 0.5) * T.wb * 3;
          var oy = py + (E.hash2(bi + 9, k) - 0.5) * s.h * 0.04;
          var rr = T.wb * (0.5 + E.hash2(bi + 3, k) * 0.7);
          g.save();
          g.setTransform(k2, 0, 0, k2 * 0.4, 0, 0);
          var qg = g.createRadialGradient(ox, oy / 0.4, 0, ox, oy / 0.4, rr);
          var mm = bo.m[[0, 2, 3, 1, 4, 0][k]];
          qg.addColorStop(0, rgba(mm, 0.32));
          qg.addColorStop(1, rgba(mm, 0));
          g.fillStyle = qg;
          g.fillRect(ox - rr, oy / 0.4 - rr, rr * 2, rr * 2);
          g.restore();
        }
      }
    });
    // khoét giữa khung cho chữ
    g.globalCompositeOperation = 'destination-out';
    g.save();
    g.setTransform(k2, 0, 0, k2, 0, 0);
    g.translate(s.cx, s.cy);
    g.scale(s.ex, s.ey);
    var kh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    kh.addColorStop(0, 'rgba(0, 0, 0, 1)');
    kh.addColorStop(0.55, 'rgba(0, 0, 0, 0.92)');
    kh.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = kh;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    return c;
  }

  /** Giữ chữ sạch: 0 ở giữa khung → 1 ở ngoài ellipse (cùng hình mặt nạ khoét tia). */
  function ngoaiGiua(s, x, y) {
    var dx = (x - s.cx) / s.ex;
    var dy = (y - s.cy) / s.ey;
    return E.smooth((Math.sqrt(dx * dx + dy * dy) - 0.55) / 0.45);
  }

  /** Tấm "bóng mây" mờ — kính sáng không đều, trôi rất chậm. */
  function veBong(s, seed) {
    var mw = s.portrait ? 14 : 24;
    var mh = s.portrait ? 24 : 14;
    var c = E.makeCanvas(mw, mh);
    var g = c.getContext('2d');
    var img = g.createImageData(mw, mh);
    for (var y = 0; y < mh; y++) {
      for (var x = 0; x < mw; x++) {
        var v = fbm(x * 0.32, y * 0.32, seed);
        var a = E.smooth((v - 0.42) / 0.3);
        var p = (y * mw + x) * 4;
        img.data[p] = 4;
        img.data[p + 1] = 2;
        img.data[p + 2] = 8;
        img.data[p + 3] = cl(a * 150);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  E.define('kinh-mau', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      var j;
      var k;
      s.cx = w / 2;
      s.cy = h / 2;
      s.R = s.portrait ? h * 0.37 : h * 0.68;
      var R = s.R;
      s.ks = Math.min(1, 560 / R);
      s.ex = s.portrait ? w * 0.52 : w * 0.36;
      s.ey = s.portrait ? h * 0.3 : h * 0.4;

      var hh = dungHoaHong(rand);
      for (j = 0; j < 3; j++) {
        hh.lop[j].forEach(function (o) { chotO(o, R); });
        hh.da[j].forEach(function (d) { d.path = lamDuong(d.pts, R, d.kin); });
      }
      s.hh = hh;

      // cửa sổ vòm nhọn
      if (s.portrait) {
        s.vom = [
          { x: w * 0.085, wd: w * 0.12, top: h * 0.012, bot: h * 0.3 },
          { x: w * 0.915, wd: w * 0.12, top: h * 0.012, bot: h * 0.3 },
          { x: w * 0.085, wd: w * 0.12, top: h * 0.72, bot: h * 1.02 },
          { x: w * 0.915, wd: w * 0.12, top: h * 0.72, bot: h * 1.02 }
        ];
      } else {
        s.vom = [
          { x: w * 0.052, wd: w * 0.058, top: h * 0.06, bot: h * 1.02 },
          { x: w * 0.948, wd: w * 0.058, top: h * 0.06, bot: h * 1.02 }
        ];
      }
      s.vom.forEach(function (L) { dungVom(L, rand); });

      // tia nắng: chéo từ trên trái xuống
      s.phi = s.portrait ? 0.3 : 0.5;
      var dsTia = s.portrait
        ? [[-0.12, 0.08], [0.03, 0.05], [0.7, 0.05], [0.86, 0.07]]
        : [[-0.1, 0.05], [0.0, 0.034], [0.085, 0.03], [0.7, 0.03], [0.8, 0.045]];
      s.tia = dsTia.map(function (d, bi) {
        var y0 = -h * 0.05;
        return { x0: d[0] * w, y0: y0, wb: d[1] * w, L: (h * 1.15) / Math.cos(s.phi), nhom: bi % 2 };
      });

      var van = dungVan();
      s.lop = [];
      s.nen = [];
      s.tiaAnh = [];
      s.loa = [];
      var GS = Math.max(16, Math.ceil(2 * R / 6));
      var nho = E.makeCanvas(Math.ceil(GS / 4), Math.ceil(GS / 4));
      var gn = nho.getContext('2d');
      for (k = 0; k < BO.length; k++) {
        var L3 = [];
        for (j = 0; j < 3; j++) L3.push(veVanh(j, hh, BO[k], R, s.ks, van));
        s.lop.push(L3);
        s.nen.push(veNen(s, BO[k], van));
        s.tiaAnh.push([veTia(s, BO[k], 0), veTia(s, BO[k], 1)]);
        // quầng loá: thu nhỏ hai nấc rồi phóng lên → nhoè mềm
        gn.clearRect(0, 0, nho.width, nho.height);
        for (j = 0; j < 3; j++) gn.drawImage(L3[j], nho.width * (1 - L3[j].width / L3[2].width) / 2, nho.height * (1 - L3[j].width / L3[2].width) / 2,
          nho.width * L3[j].width / L3[2].width, nho.height * L3[j].width / L3[2].width);
        var lo = E.makeCanvas(GS, GS);
        lo.getContext('2d').drawImage(nho, 0, 0, GS, GS);
        s.loa.push(lo);
      }
      s.vienDa = veVienDa(R, s.ks);
      var T = Math.ceil(2 * 0.99 * R) + 4;
      s.tam = E.makeCanvas(T, T);
      s.bong = [veBong(s, 31), veBong(s, 57)];
      s.chop = E.glow(Math.max(4, R * 0.07), [[0, 'rgba(255, 240, 210, 0.9)'], [0.4, 'rgba(255, 210, 150, 0.25)'], [1, 'rgba(255, 200, 140, 0)']]);
      s.bui = E.glow(Math.max(3, s.u * 0.45), [[0, 'rgba(255, 244, 222, 1)'], [0.35, 'rgba(255, 226, 186, 0.35)'], [1, 'rgba(255, 220, 170, 0)']]);

      var nBui = Math.round(90 * (0.55 + s.density * 0.75));
      var bui = [];
      for (i = 0; i < nBui; i++) {
        bui.push({ b: Math.floor(rand() * s.tia.length), s0: rand(), v: 0.006 + rand() * 0.014, lat: (rand() - 0.5) * 1.6,
          sz: 0.4 + Math.pow(rand(), 2) * 1.1, pha: rand() * TAU, sp: 0.6 + rand() * 1.4 });
      }
      s.dsBui = bui;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var R = s.R;
      var cx = s.cx;
      var cy = s.cy;
      var i;
      var j;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var no = Math.min(1, s.burst);
      var NB = BO.length;

      /* ── Mốc còn chạy ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < TRANS) {
          dau = i;
          break;
        }
      }
      var xong = goc + dau;
      var hoat = [];
      for (i = dau; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        hoat.push({ q: q0, den: (goc + i + 1) % NB, rf: (q0 - 0.08) / 0.5 });
      }

      /* ── Góc ba vành: phần đã xong (bội 30°) + phần đang quay ── */
      var ang = [0, 0, 0];
      for (j = 0; j < 3; j++) {
        var V = VONG[j];
        ang[j] = ((xong * V.quay) % 12) * SECT;
        for (i = 0; i < hoat.length; i++) ang[j] += V.quay * SECT * E.smooth((hoat[i].q - V.tu) / (V.den - V.tu));
      }

      /* ── Trọng số bộ màu cho thứ cộng sáng (quầng loá, tia) — xâu chuỗi theo thứ tự mốc ── */
      function trongSo(tu, dai) {
        var ws = [0, 0, 0];
        ws[xong % NB] = 1;
        for (var a = 0; a < hoat.length; a++) {
          var f = E.smooth((hoat[a].q - tu) / dai);
          for (var b = 0; b < NB; b++) ws[b] *= 1 - f;
          ws[hoat[a].den] += f;
        }
        return ws;
      }

      /* ── Nền đá + cửa sổ vòm ── */
      var nGoc = xong % NB;
      var nTu = 0;
      for (i = 0; i < hoat.length; i++) {
        if (hoat[i].q >= 0.9) {
          nGoc = hoat[i].den;
          nTu = i + 1;
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.nen[nGoc], 0, 0);
      for (i = nTu; i < hoat.length; i++) {
        var fn = E.smooth((hoat[i].q - 0.3) / 0.6);
        if (fn <= 0) continue;
        ctx.globalAlpha = fn;
        ctx.drawImage(s.nen[hoat[i].den], 0, 0);
      }
      ctx.globalAlpha = 1;

      /* ── Cửa sổ hoa hồng ── */
      function veHoa(g, bo, ox, oy) {
        for (var a = 0; a < 3; a++) {
          var L = s.lop[bo][a];
          var dd = L.width / s.ks;
          g.save();
          g.translate(ox, oy);
          g.rotate(ang[a]);
          g.drawImage(L, -dd / 2, -dd / 2, dd, dd);
          g.restore();
        }
      }
      var hGoc = xong % NB;
      var hTu = 0;
      for (i = 0; i < hoat.length; i++) {
        if (hoat[i].rf >= 1.1) {
          hGoc = hoat[i].den;
          hTu = i + 1;
        }
      }
      veHoa(ctx, hGoc, cx, cy);
      var tam = s.tam;
      var tg = tam.getContext('2d');
      for (i = hTu; i < hoat.length; i++) {
        var rf = hoat[i].rf;
        if (rf + 0.08 <= 0) continue;
        var T2 = tam.width / 2;
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.globalCompositeOperation = 'source-over';
        tg.clearRect(0, 0, tam.width, tam.height);
        veHoa(tg, hoat[i].den, T2, T2);
        tg.globalCompositeOperation = 'destination-in';
        var Rg = R * 1.1;
        var mg = tg.createRadialGradient(T2, T2, 0, T2, T2, Rg);
        var s0 = Math.min(1, Math.max(0, (rf - 0.08) * R / Rg));
        var s1 = Math.min(1, Math.max(s0 + 0.001, (rf + 0.08) * R / Rg));
        mg.addColorStop(0, 'rgba(0, 0, 0, ' + (s0 > 0 ? 1 : E.smooth((rf + 0.08) / 0.16)).toFixed(3) + ')');
        if (s0 > 0) mg.addColorStop(s0, 'rgba(0, 0, 0, 1)');
        mg.addColorStop(Math.min(1, s1), 'rgba(0, 0, 0, 0)');
        tg.fillStyle = mg;
        tg.fillRect(0, 0, tam.width, tam.height);
        tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(tam, cx - T2, cy - T2);
      }

      /* ── Ánh sáng tràn từng ô theo xoắn ốc ── */
      if (hoat.length && no > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var Rc = s.chop.width / 2;
        for (j = 0; j < 3; j++) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.translate(cx, cy);
          ctx.rotate(ang[j]);
          var oo = s.hh.lop[j];
          for (var o = 0; o < oo.length; o++) {
            var ce = oo[o];
            var m = 0;
            var boF = 0;
            for (i = 0; i < hoat.length; i++) {
              var dq = hoat[i].q - ce.tc;
              var fl = dq < 0 ? Math.exp(-(dq / 0.075) * (dq / 0.075)) : Math.exp(-dq / 0.22);
              if (fl > m) {
                m = fl;
                boF = hoat[i].den;
              }
            }
            m *= no * (j ? 1 : 0.7);
            if (m < 0.02) continue;
            ctx.globalAlpha = 1;
            // ánh sáng MANG SẮC ô kính (bộ màu mới) — trắng thuần cộng lên kính tối sẽ thành xám đục dưới lớp CSS
            ctx.fillStyle = rgba(tron(BO[boF].m[ce.vai], [255, 236, 200], 0.35), m * 0.62);
            ctx.fill(ce.path);
            ctx.globalAlpha = m * 0.34;
            var rc = Rc * Math.min(1.6, 0.5 + ce.rr / (R * 0.05));
            ctx.drawImage(s.chop, ce.cx - rc, ce.cy - rc, rc * 2, rc * 2);
          }
        }
        ctx.restore();
      }

      /* ── Vành đá tĩnh ── */
      var vd = s.vienDa.width / s.ks;
      ctx.drawImage(s.vienDa, cx - vd / 2, cy - vd / 2, vd, vd);

      /* ── Bóng mây trôi chậm: kính sáng tối không đều ── */
      for (i = 0; i < 2; i++) {
        var bb = s.bong[i];
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * TAU / (i ? 11 : 9) + i * 2.1);
        var dx = Math.sin(t * 0.05 + i * 1.7) * w * 0.06;
        var dy = Math.cos(t * 0.04 + i * 2.3) * h * 0.05;
        ctx.drawImage(bb, -w * 0.1 + dx, -h * 0.1 + dy, w * 1.2, h * 1.2);
      }
      ctx.globalAlpha = 1;

      /* ── Quầng loá cộng sáng: thở chậm + bừng khi ánh sáng tràn ── */
      var tho = 0.19; // hằng: nhịp thở do hai tấm bóng mây + phập phồng cỡ quầng loá (xem ⚠️ dưới)
      var bung = 0;
      for (i = 0; i < hoat.length; i++) bung += chuong(hoat[i].q, 0.08, 0.38, 0.7, 1.1);
      var wl = trongSo(0.2, 0.45);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      /* ⚠️ Chỉ đổi globalAlpha của một lớp phủ rộng → mỗi vài khung cả cửa sổ nhích 1 mức màu cùng lúc = khung "nhọn"
         (bài STRICT bắt). Cho quầng TRÔI liên tục (xoay chậm + phập phồng cỡ) để khung nào cũng đổi một chút. */
      ctx.rotate(ang[1] + t * 0.03);
      var GD = R * (2.1 + 0.05 * Math.sin(t * TAU / 7.5 + 1.2));
      for (i = 0; i < NB; i++) {
        var al = wl[i] * (tho + Math.min(1, bung) * 0.32 * no);
        if (al < 0.005) continue;
        ctx.globalAlpha = Math.min(1, al);
        ctx.drawImage(s.loa[i], -GD / 2, -GD / 2, GD, GD);
      }
      ctx.restore();

      /* ── Nhân bản vạn hoa ── */
      if (no > 0) {
        for (i = 0; i < hoat.length; i++) {
          var q = hoat[i].q;
          var Ka = chuong(q, 0.2, 0.48, 0.75, 1.15) * no;
          var Ki = chuong(q, 0.18, 0.4, 0.58, 0.88) * no;
          if (Ka < 0.005 && Ki < 0.005) continue;
          var tien = E.smooth((q - 0.15) / 1.0);
          var bo2 = hoat[i].den;
          var ban = [
            { sc: 1 + 1.05 * tien, a: -SECT * 2 * tien, guong: true, al: 0.6 * Ka, lop: [1, 2] },
            { sc: 1.9 + 1.25 * tien, a: SECT * 1.5 * tien, guong: false, al: 0.42 * Ka, lop: [1, 2] },
            { sc: 0.66 - 0.2 * E.smooth((q - 0.15) / 0.75), a: SECT * 2 * tien, guong: true, al: 0.5 * Ki, lop: [1] }
          ];
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          for (var bi = 0; bi < ban.length; bi++) {
            var B = ban[bi];
            if (B.al < 0.005) continue;
            ctx.globalAlpha = Math.min(1, B.al);
            for (var li = 0; li < B.lop.length; li++) {
              var Lp = s.lop[bo2][B.lop[li]];
              var dl = Lp.width / s.ks * B.sc;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.translate(cx, cy);
              ctx.rotate(ang[B.lop[li]] * (B.guong ? -1 : 1) + B.a);
              if (B.guong) ctx.scale(-1, 1);
              ctx.drawImage(Lp, -dl / 2, -dl / 2, dl, dl);
            }
          }
          ctx.restore();
        }
      }

      /* ── Tia nắng: tắt dần khi ánh sáng tràn, bừng lại với sắc mới ── */
      var giam = 1;
      var them = 0;
      for (i = 0; i < hoat.length; i++) {
        giam *= 1 - 0.9 * chuong(hoat[i].q, 0.05, 0.35, 0.75, 1.0);
        them += 1.1 * E.smooth((hoat[i].q - 0.7) / 0.3) * E.smooth((TRANS - hoat[i].q) / 0.55) * no;
      }
      var tiaK = giam * (1 + them);
      var wt = trongSo(0.4, 0.3);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < NB; i++) {
        if (wt[i] < 0.005) continue;
        for (j = 0; j < 2; j++) {
          var thoTia = j ? 0.6 + 0.4 * Math.sin(t * 0.37 + 2) : 0.6 + 0.4 * Math.sin(t * 0.45);
          var at = wt[i] * tiaK * thoTia;
          if (at < 0.005) continue;
          ctx.globalAlpha = Math.min(1, at);
          ctx.drawImage(s.tiaAnh[i][j], 0, 0, w, h);
        }
      }

      // bụi lơ lửng trong tia
      var Rb = s.bui.width / 2;
      var sp = Math.sin(s.phi);
      var cp = Math.cos(s.phi);
      for (i = 0; i < s.dsBui.length; i++) {
        var d = s.dsBui[i];
        var T = s.tia[d.b];
        var sa = d.s0 + t * d.v;
        sa -= Math.floor(sa);
        var lat = (d.lat + 0.18 * Math.sin(t * 0.5 + d.pha)) * T.wb * (1 + 0.6 * sa);
        var x = T.x0 + sp * sa * T.L + cp * lat;
        var y = T.y0 + cp * sa * T.L - sp * lat;
        var rb = Rb * d.sz;
        if (x < -rb || x > w + rb || y < -rb || y > h + rb) continue;
        var ab = Math.sin(Math.PI * sa) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * d.sp + d.pha))) * ngoaiGiua(s, x, y) * Math.min(1.6, tiaK);
        if (ab < 0.002) continue;
        ctx.globalAlpha = Math.min(1, ab * 0.8);
        ctx.drawImage(s.bui, x - rb, y - rb, rb * 2, rb * 2);
      }
      ctx.restore();

      /* ── Nệm tối nhẹ sau chữ + tối bốn góc ── */
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(10, 6, 16, 0.3)');
      nem.addColorStop(0.6, 'rgba(10, 6, 16, 0.12)');
      nem.addColorStop(1, 'rgba(10, 6, 16, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.42, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(4, 2, 8, 0)');
      vig.addColorStop(1, 'rgba(4, 2, 8, 0.5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
