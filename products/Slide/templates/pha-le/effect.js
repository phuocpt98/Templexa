/*
 * Mẫu cưới "Kim Cương Pha Lê" (pha-le) — đợt 10 mẫu lấp lánh 2026-10-27.
 *
 * Tông: nền TÍM THAN sâu, ánh BẠC LILAC; chữ trắng bạc, phông Pinyon Script (template.css).
 *
 * Nền: tím than có quầng tím/chàm mờ (màu đậm, KHÔNG dùng bảng gần trắng — thành khói xám), bụi bạc, vài VỆT TÁN SẮC
 * cầu vồng mảnh mờ "hắt" lên nền. Những VIÊN KIM CƯƠNG giác cắt lơ lửng trôi chậm và xoay — dựng thật bằng khối 3D
 * nhỏ (vòng đỉnh nối vòng đỉnh), mỗi mặt giác tô sáng tối theo pháp tuyến SAU KHI XOAY nên lúc viên lật, bóng từng mặt
 * đổi theo góc. Ba kiểu: kim cương tròn nhìn nghiêng (brilliant), giọt lệ (briolette), bát giác bậc (step cut) nhìn
 * gần chính diện. Mặt nào phản xạ thẳng vào mắt → loé TIA SÁNG BỐN CÁNH ở tâm mặt đó.
 *
 * CHUYỂN CẢNH = KIM CƯƠNG KHỔNG LỒ (user 2026-10-28 chê bản "lăng kính + quạt cầu vồng" chưa ấn tượng, bản cũ lưu ở
 * scratchpad phale/effect_lang_kinh.js):
 *   0 → GOM (0,5 s)  mọi viên trôi bay theo đường cong (so le) về GIỮA khung, nhỏ dần rồi tan vào một VIÊN KIM CƯƠNG
 *                    KHỔNG LỒ đang hiện ra — to hơn khối chữ, cùng bộ dựng mặt giác 3D.
 *   0,5 → 0,8 s      viên khổng lồ XOAY NHANH quanh trục đứng (bóng mặt giác nhấp nháy như đá thật), bắt sáng một tia
 *                    bốn cánh lớn ở vương miện.
 *   NO (0,85 s)      NỔ: chớp trắng, CHÙM TIA CẦU VỒNG pastel toả tròn (cộng sáng) phóng ra ngoài khung + mảnh pha lê
 *                    tán sắc bay vượt mép; bụi bạc bị sóng đẩy ra rồi trôi về. Giữa khung sạch ~1,3 s (chữ mới hiện
 *                    ~1,0 s), tia tắt hết ~2 s.
 *   NO → ~2,5 s      các viên "mới" trôi từ NGOÀI MÉP vào lại đúng chỗ trôi của mình (hướng = từ tâm khung qua chỗ đó).
 * Vị trí mỗi viên = chỗ trôi, rồi lần lượt qua phép biến đổi của từng mốc còn chạy (xâu chuỗi như chom-sao).
 * ⚠️ Viên đổi chỗ "nhảy" (tâm → ngoài mép ở NO) chỉ được làm khi nó đang TÀNG HÌNH hoặc NGOÀI KHUNG.
 * ⚠️ Hai mốc sát nhau (mốc sau tới trước NO của mốc trước): mốc trước KHÔNG đưa đá về (cờ `ve` — chỉ phụ thuộc giờ các
 *    mốc, không phụ thuộc t), đá ẩn ở chỗ trôi; mốc sau gom tiếp từ đó rồi đưa về. Pha "về" đặt alpha = 1 và KHÔNG cộng
 *    dồn độ xoay của mốc trước — để lúc mốc trước rời danh sách (TL) không có gì nhảy.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Không Math.random trong draw.
 * ⚠️ Khối 3D lồi nên chỉ cần LOẠI MẶT KHUẤT (pháp tuyến z ≤ 0), không cần sắp xếp mặt.
 * ⚠️ Độ bừng/env nào cũng phải liền mạch hai phía mốc thời gian (bản cũ từng giật vì rẽ nhánh `q > X ? a : b` nhảy bậc).
 * ⚠️ Tia sáng bốn cánh gắn với TỪNG mặt bắt sáng (độ mạnh liên tục), không chọn "mặt sáng nhất" — đổi mặt là tia nhảy.
 * ⚠️ Chùm tia nổ dựng sẵn MỘT LẦN (ImageData 1/4 độ phân giải rồi phóng lên cho mềm), tâm chùm RỖNG để giữa khung
 *    sạch nhanh khi chùm phóng to.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var TL = 2.9;          // một lần chuyển cảnh kéo dài chừng ấy giây (mọi thứ của mốc về 0 trước đây)
  var GOM = 0.5;         // đá bay về tâm xong
  var NO = 0.85;         // viên khổng lồ nổ
  var VE = 1.3;          // đá mới trôi từ ngoài mép vào trong chừng ấy giây
  var PASTEL = [[255, 150, 172], [255, 192, 142], [255, 236, 160], [168, 240, 190], [150, 222, 252], [166, 182, 255], [210, 164, 255]];
  var DEN = norm([-0.5, -0.72, 0.6]);   // đèn chính (trên trái, trước mặt)
  var DEN2 = norm([0.62, -0.25, 0.75]); // đèn phụ cho "lửa" tán sắc

  function norm(v) {
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  /* ── Khối kim cương: danh sách vòng dọc trục y; vòng nối vòng thành mặt giác ──────────────────────────
     vòng = { y, r, n, off (0 hoặc .5 bước góc), cap (mặt phẳng đậy), sz (ép trục z) }; r = 0 → một đỉnh nhọn. */
  function dungKhoi(vong, sz) {
    var V = [];
    var idx = [];
    var i;
    var k;
    vong.forEach(function (R) {
      var ds = [];
      if (R.r === 0) {
        ds.push(V.length);
        V.push([0, R.y, 0]);
      } else {
        for (k = 0; k < R.n; k++) {
          var a = (k + R.off) * TAU / R.n;
          ds.push(V.length);
          V.push([Math.cos(a) * R.r, R.y, Math.sin(a) * R.r * (sz || 1)]);
        }
      }
      idx.push(ds);
    });
    var F = [];
    function mat(ds) {
      F.push(ds);
    }
    if (vong[0].cap) mat(idx[0].slice());
    for (i = 0; i + 1 < vong.length; i++) {
      var A = idx[i];
      var B = idx[i + 1];
      var n;
      if (B.length === 1) {
        for (k = 0; k < A.length; k++) mat([A[k], A[(k + 1) % A.length], B[0]]);
      } else if (A.length === 1) {
        for (k = 0; k < B.length; k++) mat([A[0], B[k], B[(k + 1) % B.length]]);
      } else if (vong[i].off === vong[i + 1].off) {
        n = A.length;
        for (k = 0; k < n; k++) mat([A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]]);
      } else {
        n = A.length;
        var sh = vong[i + 1].off < vong[i].off ? 1 : 0;
        for (k = 0; k < n; k++) {
          mat([A[k], A[(k + 1) % n], B[(k + sh) % n]]);
          mat([B[(k + sh) % n], B[(k + sh + 1) % n], A[(k + 1) % n]]);
        }
      }
    }
    var last = vong.length - 1;
    if (vong[last].cap && idx[last].length > 1) mat(idx[last].slice());
    // pháp tuyến hướng RA NGOÀI (so với tâm khối) + số băm riêng từng mặt
    var tam = [0, 0, 0];
    V.forEach(function (p) {
      tam[0] += p[0] / V.length;
      tam[1] += p[1] / V.length;
      tam[2] += p[2] / V.length;
    });
    var mats = F.map(function (ds, j) {
      var p0 = V[ds[0]];
      var p1 = V[ds[1]];
      var p2 = V[ds[2]];
      var u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      var v = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      var nn = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
      var c = [0, 0, 0];
      ds.forEach(function (d) {
        c[0] += V[d][0] / ds.length;
        c[1] += V[d][1] / ds.length;
        c[2] += V[d][2] / ds.length;
      });
      if (nn[0] * (c[0] - tam[0]) + nn[1] * (c[1] - tam[1]) + nn[2] * (c[2] - tam[2]) < 0) nn = [-nn[0], -nn[1], -nn[2]];
      return { ds: ds, n: nn, h: E.hash2(j * 7 + 3, ds.length * 13 + V.length), c: Math.floor(E.hash2(j, 91) * PASTEL.length) };
    });
    return { V: V, F: mats };
  }

  var KHOI = {
    // kim cương tròn (brilliant) nhìn nghiêng: mặt bàn → vương miện → đai → đáy nhọn
    tron: dungKhoi([
      { y: -0.4, r: 0.55, n: 10, off: 0, cap: 1 },
      { y: -0.09, r: 1, n: 10, off: 0.5 },
      { y: -0.01, r: 1, n: 10, off: 0.5 },
      { y: 0.44, r: 0.47, n: 10, off: 0 },
      { y: 0.95, r: 0 }
    ]),
    // giọt lệ (briolette): hai đầu nhọn, phình dưới, mặt tam giác so le
    giot: dungKhoi([
      { y: -1.05, r: 0 },
      { y: -0.62, r: 0.3, n: 8, off: 0 },
      { y: -0.12, r: 0.55, n: 8, off: 0.5 },
      { y: 0.36, r: 0.63, n: 8, off: 0 },
      { y: 0.76, r: 0.44, n: 8, off: 0.5 },
      { y: 1.02, r: 0 }
    ]),
    // bát giác cắt bậc (step cut): các bậc cùng pha → mặt hình thang đồng tâm
    batgiac: dungKhoi([
      { y: -0.34, r: 0.6, n: 8, off: 0.5, cap: 1 },
      { y: -0.2, r: 0.82, n: 8, off: 0.5 },
      { y: -0.06, r: 1, n: 8, off: 0.5 },
      { y: 0.04, r: 1, n: 8, off: 0.5 },
      { y: 0.3, r: 0.7, n: 8, off: 0.5 },
      { y: 0.5, r: 0.38, n: 8, off: 0.5 },
      { y: 0.64, r: 0 }
    ], 0.8)
  };

  /** Ma trận xoay M = Rz(roll)·Rx(tilt)·Ry(spin) (3×3, hàng). */
  function maTran(spin, tilt, roll) {
    var cy = Math.cos(spin);
    var sy = Math.sin(spin);
    var cx = Math.cos(tilt);
    var sx = Math.sin(tilt);
    var cz = Math.cos(roll);
    var sz = Math.sin(roll);
    // Rx·Ry
    var a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]];
    return [
      [cz * a[0][0] - sz * a[1][0], cz * a[0][1] - sz * a[1][1], cz * a[0][2] - sz * a[1][2]],
      [sz * a[0][0] + cz * a[1][0], sz * a[0][1] + cz * a[1][1], sz * a[0][2] + cz * a[1][2]],
      a[2]
    ];
  }

  var PX = new Float64Array(64);
  var PY = new Float64Array(64);

  function mau(v) {
    return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
  }

  /**
   * Vẽ một viên đá. sang = độ loé (0..1, do quạt chạm hoặc tia đâm vào). Trả về chỗ + độ mạnh của mặt bắt sáng nhất
   * (để vẽ tia bốn cánh sau, ở lớp cộng sáng).
   */
  function veDa(ctx, K, x, y, R, spin, tilt, roll, sang, alpha, ra, lon) {
    var M = maTran(spin, tilt, roll);
    var V = K.V;
    var i;
    for (i = 0; i < V.length; i++) {
      var p = V[i];
      PX[i] = x + R * (M[0][0] * p[0] + M[0][1] * p[1] + M[0][2] * p[2]);
      PY[i] = y + R * (M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2]);
    }
    ctx.globalAlpha = alpha;
    var vien = [];
    for (i = 0; i < K.F.length; i++) {
      var f = K.F[i];
      var n = f.n;
      var nx = M[0][0] * n[0] + M[0][1] * n[1] + M[0][2] * n[2];
      var ny = M[1][0] * n[0] + M[1][1] * n[1] + M[1][2] * n[2];
      var nz = M[2][0] * n[0] + M[2][1] * n[1] + M[2][2] * n[2];
      if (nz <= 0.01) continue;
      var nl = nx * DEN[0] + ny * DEN[1] + nz * DEN[2];
      var diff = nl > 0 ? nl : 0;
      var len = Math.max(0, -ny);
      var rz = 2 * nl * nz - DEN[2];
      var spec = rz > 0 ? Math.pow(rz, 26) : 0;
      // phản xạ bên trong: mỗi mặt bừng/tắt theo góc xoay — thứ làm kim cương "sống" khi lật
      var trong = 0.5 + 0.5 * Math.sin(f.h * 40 + spin * 2.3 + tilt * 4.1);
      trong = trong * trong * trong * trong;
      var b = 0.04 + 0.22 * diff + (lon ? 0.08 : 0.18) * len + 0.6 * trong * (0.35 + 0.65 * nz) + sang * 0.45;
      if (b > 1) b = 1;
      var r;
      var g;
      var bl;
      if (b < 0.5) {
        var k1 = b / 0.5;
        r = 28 + (112 - 28) * k1;
        g = 20 + (98 - 20) * k1;
        bl = 62 + (190 - 62) * k1;
      } else {
        var k2 = (b - 0.5) / 0.5;
        r = 112 + (238 - 112) * k2;
        g = 98 + (234 - 98) * k2;
        bl = 190 + (255 - 190) * k2;
      }
      var l2 = nx * DEN2[0] + ny * DEN2[1] + nz * DEN2[2];
      var lua = l2 > 0 ? Math.pow(l2, 7) * 0.55 + sang * 0.3 * f.h : sang * 0.3 * f.h;
      // viên khổng lồ: mặt nào phản xạ trong bừng lên thì ngả màu tán sắc ("lửa" kim cương) — nhìn to mới thấy
      if (lon) lua += trong * lon.lua;
      var pc = PASTEL[f.c];
      var trang = spec * (lon ? 150 : 230);
      r += pc[0] * lua * 0.5 + trang;
      g += pc[1] * lua * 0.5 + trang;
      bl += pc[2] * lua * 0.5 + trang;
      ctx.fillStyle = 'rgb(' + mau(r) + ',' + mau(g) + ',' + mau(bl) + ')';
      ctx.beginPath();
      var ds = f.ds;
      var cxm = 0;
      var cym = 0;
      for (var j = 0; j < ds.length; j++) {
        if (j) ctx.lineTo(PX[ds[j]], PY[ds[j]]);
        else ctx.moveTo(PX[ds[j]], PY[ds[j]]);
        cxm += PX[ds[j]];
        cym += PY[ds[j]];
      }
      ctx.closePath();
      ctx.fill();
      vien.push(ds);
      var manh = spec * (0.4 + 0.6 * nz);
      // mỗi mặt bắt sáng tự có tia riêng, độ mạnh liên tục theo góc — KHÔNG chọn "mặt sáng nhất" (đổi mặt là tia nhảy chỗ)
      if (ra && manh > 0.2) ra.push({ x: cxm / ds.length, y: cym / ds.length, m: E.smooth((manh - 0.2) / 0.6), R: R });
    }
    // viền sáng các cạnh giác: gom một đường, vẽ một lần
    ctx.beginPath();
    for (i = 0; i < vien.length; i++) {
      var d2 = vien[i];
      ctx.moveTo(PX[d2[0]], PY[d2[0]]);
      for (var q = 1; q < d2.length; q++) ctx.lineTo(PX[d2[q]], PY[d2[q]]);
      ctx.closePath();
    }
    ctx.lineWidth = lon ? Math.min(lon.lw, R * 0.022) : Math.max(0.6, R * 0.022);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(238, 232, 255, ' + (0.26 + 0.45 * sang).toFixed(3) + ')';
    ctx.stroke();
    return ra;
  }

  /** Tia sáng bốn cánh: lõi trắng + quầng lilac + hai cánh dài + hai cánh chéo ngắn. */
  function buildSao(R) {
    R = Math.max(4, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R * 0.5);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.16, 'rgba(236, 226, 255, .6)');
    q.addColorStop(0.5, 'rgba(200, 180, 255, .14)');
    q.addColorStop(1, 'rgba(200, 180, 255, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    function canh(goc, dai, day, a) {
      g.save();
      g.translate(R, R);
      g.rotate(goc);
      var lg = g.createLinearGradient(-dai, 0, dai, 0);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 252, 255, ' + a + ')');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(-dai, 0);
      g.quadraticCurveTo(0, -day, dai, 0);
      g.quadraticCurveTo(0, day, -dai, 0);
      g.fill();
      g.restore();
    }
    canh(0, R, R * 0.07, 0.95);
    canh(Math.PI / 2, R, R * 0.07, 0.95);
    canh(Math.PI / 4, R * 0.42, R * 0.04, 0.5);
    canh(-Math.PI / 4, R * 0.42, R * 0.04, 0.5);
    return c;
  }

  /** Màu pastel VÒNG (p 0..1 quay hết bảng rồi về đỏ) — cho chùm tia toả tròn. */
  function pastelVong(p) {
    var n = PASTEL.length;
    var x = (p - Math.floor(p)) * n;
    var i = Math.floor(x) % n;
    var k = x - Math.floor(x);
    var a = PASTEL[i];
    var b = PASTEL[(i + 1) % n];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }

  /** Chùm tia cầu vồng toả tròn (bán kính Rr), tâm rỗng. Dựng ở 1/4 độ phân giải → phóng lên cho mềm. */
  function buildChum(Rr) {
    var S = 4;
    var N = Math.ceil(2 * Rr / S);
    var c = E.makeCanvas(N, N);
    var g = c.getContext('2d');
    var img = g.createImageData(N, N);
    var d = img.data;
    var R4 = N / 2;
    for (var j = 0; j < N; j++) {
      for (var i = 0; i < N; i++) {
        var dx = i - R4 + 0.5;
        var dy = j - R4 + 0.5;
        var r = Math.sqrt(dx * dx + dy * dy) / R4;
        if (r >= 1) continue;
        var a = Math.atan2(dy, dx);
        // tần số NGUYÊN → tia liền mạch qua ±π
        var c1 = 0.5 + 0.5 * Math.cos(a * 17 + 0.7);
        var c2 = 0.5 + 0.5 * Math.cos(a * 29 + 2.1);
        var c3 = 0.5 + 0.5 * Math.cos(a * 7 + 4.0);
        var v = 0.6 * Math.pow(c1, 16) + 0.45 * Math.pow(c2, 26) + 0.22 * Math.pow(c3, 5) + 0.07;
        var tam = E.smooth((r - 0.06) / 0.22);
        var duoi = Math.pow(1 - r, 1.4);
        var cl = pastelVong(a / TAU + 0.5 + r * 0.12);
        var trang = Math.exp(-r / 0.18) * 0.6;
        var p = (j * N + i) * 4;
        d[p] = cl[0] + (255 - cl[0]) * trang;
        d[p + 1] = cl[1] + (255 - cl[1]) * trang;
        d[p + 2] = cl[2] + (255 - cl[2]) * trang;
        d[p + 3] = Math.min(1, v * tam * duoi * 1.5) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Vệt tán sắc mảnh trên nền: dải cầu vồng ngang bề rộng, mờ hai đầu theo bề dài. */
  function buildVet(L, D) {
    var c = E.makeCanvas(L, D);
    var g = c.getContext('2d');
    var lg = g.createLinearGradient(0, 0, 0, D);
    lg.addColorStop(0, 'rgba(255, 150, 172, 0)');
    for (var i = 0; i < PASTEL.length; i++) {
      var p = PASTEL[i];
      lg.addColorStop(0.12 + 0.76 * i / (PASTEL.length - 1), 'rgba(' + p[0] + ', ' + p[1] + ', ' + p[2] + ', 1)');
    }
    lg.addColorStop(1, 'rgba(210, 164, 255, 0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, L, D);
    g.globalCompositeOperation = 'destination-in';
    var ld = g.createLinearGradient(0, 0, L, 0);
    ld.addColorStop(0, 'rgba(0, 0, 0, 0)');
    ld.addColorStop(0.35, 'rgba(0, 0, 0, 1)');
    ld.addColorStop(0.6, 'rgba(0, 0, 0, .8)');
    ld.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = ld;
    g.fillRect(0, 0, L, D);
    return c;
  }

  /** Khối chữ (để né) — nới thêm m điểm ảnh. */
  function trongChu(s, x, y, m) {
    var ax = s.portrait ? 0.42 : 0.3;
    var ay = s.portrait ? 0.22 : 0.28;
    return Math.abs(x - s.w / 2) < ax * s.w + m && Math.abs(y - s.h / 2) < ay * s.h + m;
  }

  /**
   * Biến đổi vị trí một viên theo mốc D (B = trạng thái trước mốc này: x, y, a alpha, sc cỡ, sp độ xoay thêm, fl loé).
   * Bay về tâm theo đường cong Bézier bậc 2 (so le d.st), mờ dần ở cuối; sau NO trôi từ ngoài mép về chỗ B.
   */
  function apDung(d, B, D, cx, cy) {
    var q = D.q;
    if (q < NO || !D.ve) {
      var k = Math.max(0, Math.min(1, (q - d.st) / (GOM - d.st)));
      if (!D.ve && k >= 1) return { x: B.x, y: B.y, a: 0, sc: B.sc, sp: B.sp, fl: B.fl }; // ẩn chờ mốc sau đưa về
      var e = E.smooth(k);
      var mx = (B.x + cx) / 2;
      var my = (B.y + cy) / 2;
      var kx = mx - (cy - B.y) * d.cong;
      var ky = my + (cx - B.x) * d.cong;
      var a1 = (1 - e) * (1 - e);
      var b1 = 2 * (1 - e) * e;
      var c1 = e * e;
      return {
        x: a1 * B.x + b1 * kx + c1 * cx, y: a1 * B.y + b1 * ky + c1 * cy,
        a: B.a * (1 - E.smooth((k - 0.55) / 0.45)), sc: B.sc * (1 - 0.45 * e),
        sp: B.sp + 6 * e * d.dir, fl: Math.max(B.fl, 0.75 * Math.sin(Math.PI * k))
      };
    }
    var r = Math.max(0, Math.min(1, (q - NO - d.st2) / VE));
    var er = 1 - (1 - r) * (1 - r) * (1 - r);
    // alpha = 1 và độ xoay thêm KHÔNG cộng B.sp: mốc trước có thể đang giấu viên — mốc này đưa về, và lúc mốc trước
    // rời danh sách (TL) không có gì nhảy. (Lúc đổi nhánh ở NO viên đang tàng hình / ngoài khung.)
    return { x: B.x + d.ox * (1 - er), y: B.y + d.oy * (1 - er), a: 1, sc: B.sc, sp: 5 * (1 - er) * d.dir, fl: B.fl };
  }

  E.define('pha-le', {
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

      /* ── Lớp nền tĩnh ── */
      var bg = E.makeCanvas(W, H);
      var g = bg.getContext('2d');
      var lg = g.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, '#0c0922');
      lg.addColorStop(0.5, '#161036');
      lg.addColorStop(1, '#08061a');
      g.fillStyle = lg;
      g.fillRect(0, 0, W, H);
      // quầng tím / chàm / hồng lilac — màu ĐẬM, không xám
      [[0.12, 0.16, 0.62, '118, 72, 206', 0.34], [0.9, 0.84, 0.6, '64, 70, 196', 0.3], [0.86, 0.12, 0.42, '168, 92, 196', 0.2],
        [0.1, 0.9, 0.45, '96, 60, 178', 0.24], [0.5, 0.5, 0.5, '74, 52, 150', 0.22]].forEach(function (q) {
        var R = Math.max(W, H) * q[2];
        var rg = g.createRadialGradient(q[0] * W, q[1] * H, 0, q[0] * W, q[1] * H, R);
        rg.addColorStop(0, 'rgba(' + q[3] + ', ' + q[4] + ')');
        rg.addColorStop(0.5, 'rgba(' + q[3] + ', ' + (q[4] * 0.35).toFixed(3) + ')');
        rg.addColorStop(1, 'rgba(' + q[3] + ', 0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, W, H);
      });
      // bokeh lilac to, rất mờ (đá ở xa ngoài tiêu cự)
      g.globalCompositeOperation = 'lighter';
      for (i = 0; i < 16; i++) {
        var bx = rand() * W;
        var by = rand() * H;
        if (trongChu(s, bx, by, 0)) continue;
        var br = u * (2 + rand() * 5);
        var bk = g.createRadialGradient(bx, by, 0, bx, by, br);
        var ba = 0.02 + rand() * 0.025;
        bk.addColorStop(0, 'rgba(206, 190, 255, ' + ba.toFixed(3) + ')');
        bk.addColorStop(0.6, 'rgba(206, 190, 255, ' + (ba * 1.2).toFixed(3) + ')');
        bk.addColorStop(1, 'rgba(206, 190, 255, 0)');
        g.fillStyle = bk;
        g.beginPath();
        g.arc(bx, by, br, 0, TAU);
        g.fill();
      }
      // bụi bạc tĩnh
      for (i = 0; i < Math.round(1100 * day); i++) {
        var m = Math.pow(rand(), 3);
        g.fillStyle = 'rgba(' + (rand() < 0.3 ? '222, 210, 255' : '242, 240, 255') + ', ' + (0.06 + m * 0.6).toFixed(3) + ')';
        var dz = m > 0.7 ? 2 : 1;
        g.fillRect(Math.floor(rand() * W), Math.floor(rand() * H), dz, dz);
      }
      g.globalCompositeOperation = 'source-over';
      s.bg = bg;

      /* ── Vệt tán sắc mảnh trên nền (né khối chữ) ── */
      var vet = [];
      var thu = 0;
      while (vet.length < (s.portrait ? 6 : 7) && thu++ < 500) {
        var vx = rand() * w;
        var vy = rand() * h;
        if (trongChu(s, vx, vy, u * 6)) continue;
        var vl = Math.round(u * (22 + rand() * 22));
        vet.push({ x: vx, y: vy, c: buildVet(vl, Math.max(6, Math.round(u * (1.6 + rand() * 1.6)))), goc: (rand() - 0.5) * 1.6 + (rand() < 0.5 ? 0 : Math.PI),
          pha: rand() * TAU, sp: 0.18 + rand() * 0.3, a: 0.07 + rand() * 0.06 });
      }
      s.vet = vet;

      /* ── Kim cương trôi: né khối chữ, không chồng nhau ── */
      var da = [];
      var kieu = ['tron', 'tron', 'giot', 'batgiac'];
      var muon = Math.round((s.portrait ? 12 : 13) * Math.min(1.4, day));
      thu = 0;
      while (da.length < muon && thu++ < 4000) {
        var R = u * (2 + 3.8 * Math.pow(rand(), 1.5));
        var x = rand() * w;
        var y = rand() * h;
        var trot = u * 1.8;
        if (trongChu(s, x, y, R + trot)) continue;
        if (x < R * 0.6 || x > w - R * 0.6 || y < R * 0.8 || y > h - R * 0.8) continue;
        var vuong = false;
        for (i = 0; i < da.length && !vuong; i++) {
          if (Math.hypot(x - da[i].x, y - da[i].y) < (R + da[i].R) * 1.25 + u) vuong = true;
        }
        if (vuong) continue;
        var kk = kieu[Math.floor(rand() * kieu.length)];
        da.push({
          x: x, y: y, R: kk === 'giot' ? R * 0.9 : R, K: KHOI[kk], kieu: kk,
          ax: trot * (0.4 + rand() * 0.6), ay: trot * (0.4 + rand() * 0.6), w1: 0.05 + rand() * 0.08, w2: 0.07 + rand() * 0.09,
          p1: rand() * TAU, p2: rand() * TAU,
          spin0: rand() * TAU, spinV: (0.22 + rand() * 0.3) * (rand() < 0.5 ? -1 : 1),
          tilt0: kk === 'batgiac' ? -1.15 - rand() * 0.25 : -0.22 - rand() * 0.25,
          lat: 0.12 + rand() * 0.2, latV: 0.25 + rand() * 0.3, latP: rand() * TAU,
          roll0: kk === 'batgiac' ? rand() * TAU : (rand() - 0.5) * 0.5, rollA: 0.08 + rand() * 0.1,
          sang: 0.75 + 0.25 * Math.min(1, R / (u * 4))
        });
      }
      s.da = da;

      /* ── Thêm thông số chuyển cảnh cho từng viên ── */
      for (i = 0; i < da.length; i++) {
        var dv = da[i];
        dv.st = 0.18 * rand();                       // so le lúc rời chỗ
        dv.st2 = 0.42 * rand();                      // so le lúc trôi về
        dv.cong = (rand() < 0.5 ? -1 : 1) * (0.25 + rand() * 0.25); // độ cong đường bay
        dv.dir = rand() < 0.5 ? -1 : 1;
        // hướng trôi về: từ tâm khung qua chỗ của viên → điểm xuất phát nằm NGOÀI mép theo hướng đó
        var hx = dv.x - w / 2;
        var hy = dv.y - h / 2;
        var hl = Math.hypot(hx, hy) || 1;
        hx /= hl;
        hy /= hl;
        var tx = hx > 0.001 ? (w - dv.x) / hx : hx < -0.001 ? -dv.x / hx : 1e9;
        var ty = hy > 0.001 ? (h - dv.y) / hy : hy < -0.001 ? -dv.y / hy : 1e9;
        var ra = Math.min(tx, ty) + dv.R * 4 + u * 4;
        dv.ox = hx * ra;
        dv.oy = hy * ra;
      }

      /* ── Bụi bạc lấp lánh ── */
      var bui = [];
      for (i = 0; i < Math.round(170 * day); i++) {
        var ux = rand() * w;
        var uy = rand() * h;
        bui.push({ x: ux, y: uy, ax: u * (0.5 + rand() * 2), w1: 0.04 + rand() * 0.1, p: rand() * TAU, sp: 0.6 + rand() * 1.8,
          r: 0.4 + rand() * 0.8, giua: trongChu(s, ux, uy, 0) ? 0.35 : 1, day: 0.5 + rand() });
      }
      s.bui = bui;

      /* ── Mảnh pha lê văng ra lúc nổ ── */
      var manh = [];
      var diag = Math.hypot(w, h);
      for (i = 0; i < Math.round(54 * Math.min(1.4, day)); i++) {
        manh.push({
          a: rand() * TAU, r0: 0.15 + rand() * 0.45, D: diag * (0.45 + rand() * 0.45), sz: u * (0.6 + Math.pow(rand(), 2) * 2.2),
          q0: rand() * TAU, qv: (rand() - 0.5) * 16, c: PASTEL[Math.floor(rand() * PASTEL.length)],
          d1: 0.55 + rand() * 0.45, d2: 0.55 + rand() * 0.45, g1: 1.9 + rand() * 0.6, g2: 4.0 + rand() * 0.6, tre: rand() * 0.08
        });
      }
      s.manh = manh;

      s.sao = buildSao(u * 3.2);
      s.hao = E.glow(Math.max(8, Math.round(u * 2)), [[0, 'rgba(196, 176, 255, .55)'], [0.45, 'rgba(150, 120, 230, .16)'], [1, 'rgba(120, 90, 210, 0)']]);
      s.loe = E.glow(Math.max(16, Math.round(u * 6)), [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(246, 240, 255, .7)'], [0.5, 'rgba(206, 186, 255, .22)'], [1, 'rgba(180, 150, 255, 0)']]);
      s.hatBui = E.glow(Math.max(3, Math.round(u * 0.45)), [[0, 'rgba(255, 255, 255, 1)'], [0.3, 'rgba(236, 228, 255, .45)'], [1, 'rgba(220, 210, 255, 0)']]);
      s.chum = buildChum(diag * 0.62);
      s.RG = s.portrait ? w * 0.44 : Math.min(w * 0.31, h * 0.5);  // bán kính viên khổng lồ — rộng hơn khối chữ
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var j;
      var drops = ev && ev.drops ? ev.drops : [];
      var gone = ev.dropsGone || 0;
      var burst = Math.min(1, s.burst);
      var cx = w / 2;
      var cy = h / 2;
      var RG = s.RG;
      var cyG = cy - RG * 0.27;  // khối "tron" lệch xuống (y −0,4…0,95) → dời lên cho cân giữa khung

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.bg, 0, 0);

      // các mốc còn chạy; `ve` = mốc này tự đưa đá về (mốc kế tiếp không tới trước lúc nổ)
      var dang = [];
      var tiaMax = 0;
      var songTong = 0;
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= TL) continue;
        var D = {
          q: q, gi: gone + i + 1,
          ve: !(i + 1 < drops.length && drops[i + 1] < drops[i] + NO),
          tia: E.smooth((q - NO + 0.02) / 0.08) * (1 - E.smooth((q - NO - 0.2) / 0.9)) * burst,
          song: E.smooth((q - NO) / 0.4) * (1 - E.smooth((q - NO - 0.6) / 1.2)) * burst
        };
        if (D.tia > tiaMax) tiaMax = D.tia;
        songTong += D.song;
        dang.push(D);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      /* ── vệt tán sắc trên nền: thở chậm, bừng lên lúc nổ ── */
      for (i = 0; i < s.vet.length; i++) {
        var vt = s.vet[i];
        var th = 0.55 + 0.45 * Math.sin(t * vt.sp + vt.pha);
        ctx.globalAlpha = Math.min(1, vt.a * th * (1 + 2.5 * tiaMax));
        ctx.save();
        ctx.translate(vt.x + Math.sin(t * 0.07 + vt.pha) * u * 1.5, vt.y);
        ctx.rotate(vt.goc + Math.sin(t * 0.05 + vt.pha) * 0.05);
        ctx.drawImage(vt.c, -vt.c.width / 2, -vt.c.height / 2);
        ctx.restore();
      }

      /* ── bụi bạc: lấp lánh; sóng nổ đẩy ra rồi trôi về ── */
      var Rb = s.hatBui.width / 2;
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var bx = b.x + Math.sin(t * b.w1 + b.p) * b.ax;
        var by = b.y + Math.cos(t * b.w1 * 0.8 + b.p) * b.ax * 0.6;
        var lap = 0.5 + 0.5 * Math.sin(t * b.sp + b.p * 3);
        lap = lap * lap;
        if (songTong > 0.001) {
          var ddx = bx - cx;
          var ddy = by - cy;
          var dl = Math.hypot(ddx, ddy) || 1;
          var dz = u * 9 * b.day * songTong;
          bx += ddx / dl * dz;
          by += ddy / dl * dz;
        }
        ctx.globalAlpha = Math.min(1, (0.1 + 0.5 * lap) * b.giua * (1 + tiaMax));
        var rr = Rb * b.r * (0.7 + 0.5 * lap);
        ctx.drawImage(s.hatBui, bx - rr, by - rr, rr * 2, rr * 2);
      }

      /* ── vị trí từng viên: chỗ trôi → lần lượt qua từng mốc ── */
      var vi = [];
      for (i = 0; i < s.da.length; i++) {
        var d = s.da[i];
        var B = { x: d.x + Math.sin(t * d.w1 + d.p1) * d.ax, y: d.y + Math.sin(t * d.w2 + d.p2) * d.ay, a: 1, sc: 1, sp: 0, fl: 0 };
        for (j = 0; j < dang.length; j++) B = apDung(d, B, dang[j], cx, cy);
        vi.push(B);
        if (B.a < 0.01) continue;
        var Rh = d.R * B.sc * (1.5 + B.fl * 1.4);
        ctx.globalAlpha = Math.min(1, (0.16 + 0.6 * B.fl) * d.sang * B.a);
        ctx.drawImage(s.hao, B.x - Rh, B.y - Rh, Rh * 2, Rh * 2);
      }
      ctx.restore();

      /* ── kim cương trôi (đục, source-over) ── */
      var glint = [];
      for (i = 0; i < s.da.length; i++) {
        var dd = s.da[i];
        var p = vi[i];
        if (p.a < 0.01) continue;
        var spin = (dd.kieu === 'batgiac' ? dd.spin0 * 0.1 + Math.sin(t * dd.latV * 0.7 + dd.latP) * 0.5 : dd.spin0 + dd.spinV * t) + p.sp;
        var tilt = dd.tilt0 + Math.sin(t * dd.latV + dd.latP) * dd.lat;
        var roll = dd.roll0 + Math.sin(t * dd.latV * 0.6 + dd.latP * 2) * dd.rollA;
        var n0 = glint.length;
        veDa(ctx, dd.K, p.x, p.y, dd.R * p.sc, spin, tilt, roll, p.fl, 0.93 * p.a, glint);
        for (j = n0; j < glint.length; j++) glint[j].m *= p.a;
        if (p.fl > 0.02) glint.push({ x: p.x, y: p.y, m: p.fl * 0.8 * p.a, R: dd.R * p.sc });
      }

      /* ── viên khổng lồ của từng mốc ── */
      var lon = [];
      for (i = 0; i < dang.length; i++) {
        var G = dang[i];
        var qg = G.q;
        var aG = E.smooth((qg - 0.1) / 0.3) * (1 - E.smooth((qg - NO + 0.02) / 0.12));
        if (aG < 0.005) continue;
        var scG = (0.35 + 0.65 * E.smooth((qg - 0.1) / 0.45)) * (1 + 0.14 * E.smooth((qg - 0.74) / 0.12));
        var spG = G.gi * 1.3 + 2.2 * qg + 6.5 * qg * qg;     // tăng tốc dần — mặt giác nhấp nháy
        var sang = 0.05 + 0.4 * E.smooth((qg - 0.6) / 0.25);
        var gl2 = [];
        veDa(ctx, KHOI.tron, cx, cyG, RG * scG, spG, -0.34 + 0.06 * Math.sin(qg * 3), 0.05 * Math.sin(G.gi * 2.1), sang, 0.96 * aG, gl2, { lw: Math.max(1, u * 0.18), lua: 1.1 });
        lon.push({ G: G, a: aG, sc: scG, gl: gl2 });
      }
      ctx.globalAlpha = 1;

      /* ── cộng sáng: tia bốn cánh, chớp nổ, chùm tia, mảnh pha lê ── */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var Rs0 = s.sao.width / 2;
      for (i = 0; i < glint.length; i++) {
        var gl = glint[i];
        if (gl.m < 0.02) continue;
        var rs = Rs0 * (gl.R / (u * 3.2)) * (0.45 + 0.9 * gl.m);
        ctx.globalAlpha = Math.min(1, gl.m);
        ctx.drawImage(s.sao, gl.x - rs, gl.y - rs, rs * 2, rs * 2);
      }
      for (i = 0; i < lon.length; i++) {
        var L = lon[i];
        var RL = RG * L.sc;
        // ánh mặt giác của viên khổng lồ — tia cỡ vừa, không phóng theo RG
        for (j = 0; j < L.gl.length; j++) {
          var gk = L.gl[j];
          var rk = u * 2.6 * (0.5 + gk.m);
          ctx.globalAlpha = Math.min(1, gk.m * L.a * 0.8);
          ctx.drawImage(s.sao, gk.x - rk, gk.y - rk, rk * 2, rk * 2);
        }
        // quầng lilac quanh viên
        ctx.globalAlpha = L.a * 0.35;
        ctx.drawImage(s.hao, cx - RL * 1.5, cyG + RL * 0.27 - RL * 1.5, RL * 3, RL * 3);
        // tia bốn cánh LỚN ở vương miện lúc viên bắt sáng
        var flare = E.smooth((L.G.q - 0.48) / 0.14) * (1 - E.smooth((L.G.q - 0.8) / 0.1));
        if (flare > 0.005) {
          var rf = RL * 0.95 * (0.6 + 0.4 * flare);
          ctx.globalAlpha = flare * 0.85 * burst;
          ctx.drawImage(s.sao, cx - RL * 0.3 - rf, cyG - RL * 0.36 - rf, rf * 2, rf * 2);
        }
      }
      for (i = 0; i < dang.length; i++) {
        var X = dang[i];
        var qx = X.q - NO;
        // chớp trắng lúc nổ
        var chop = E.smooth((qx + 0.05) / 0.06) * Math.exp(-Math.max(0, qx) / 0.16) * burst;
        if (chop > 0.005) {
          var rc = RG * (1.1 + 1.4 * E.smooth((qx + 0.05) / 0.3));
          ctx.globalAlpha = Math.min(1, chop);
          ctx.drawImage(s.loe, cx - rc, cy - rc, rc * 2, rc * 2);
        }
        // chùm tia cầu vồng toả tròn — phóng to vượt mép, tâm rỗng nên giữa khung sạch nhanh
        if (X.tia > 0.005) {
          var to = 0.22 + 1.45 * (1 - Math.exp(-Math.max(0, qx) / 0.28));
          var C = s.chum;
          ctx.globalAlpha = Math.min(1, X.tia * 0.85);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(X.gi * 0.9 + X.q * 0.12);
          ctx.scale(to, to);
          ctx.drawImage(C, -C.width * 2, -C.height * 2, C.width * 4, C.height * 4);
          ctx.restore();
        }
        // mảnh pha lê tán sắc
        if (qx > -0.01) {
          for (j = 0; j < s.manh.length; j++) {
            var m = s.manh[j];
            var xk = Math.max(0, Math.min(1, (qx - m.tre) / 1.0));
            if (xk <= 0 || xk >= 1) continue;
            var am = E.smooth(xk / 0.04) * (1 - E.smooth((xk - 0.62) / 0.38)) * burst;
            if (am < 0.01) continue;
            var di = RG * m.r0 + m.D * (1 - Math.pow(1 - xk, 2.4));
            var mx = cx + Math.cos(m.a) * di;
            var my = cy + Math.sin(m.a) * di * 0.92;
            var gq = m.q0 + m.qv * qx;
            var sz = m.sz;
            ctx.globalAlpha = am * 0.9;
            ctx.fillStyle = 'rgb(' + m.c[0] + ',' + m.c[1] + ',' + m.c[2] + ')';
            ctx.beginPath();
            ctx.moveTo(mx + Math.cos(gq) * sz, my + Math.sin(gq) * sz);
            ctx.lineTo(mx + Math.cos(gq + m.g1) * sz * m.d1, my + Math.sin(gq + m.g1) * sz * m.d1);
            ctx.lineTo(mx + Math.cos(gq + m.g2) * sz * m.d2, my + Math.sin(gq + m.g2) * sz * m.d2);
            ctx.closePath();
            ctx.fill();
            // lấp loé khi mảnh lật qua đèn
            var lo = Math.pow(0.5 + 0.5 * Math.sin(gq * 1.7), 10);
            if (lo > 0.05) {
              var rl = sz * 1.6 * lo;
              ctx.globalAlpha = am * lo;
              ctx.drawImage(s.sao, mx - rl, my - rl, rl * 2, rl * 2);
            }
          }
        }
      }
      ctx.restore();

      /* ── nệm tối sau chữ + tối bốn góc ── */
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(10, 7, 26, .5)');
      nem.addColorStop(0.6, 'rgba(10, 7, 26, .2)');
      nem.addColorStop(1, 'rgba(10, 7, 26, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.36, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(5, 3, 14, 0)');
      vig.addColorStop(1, 'rgba(5, 3, 14, .48)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
