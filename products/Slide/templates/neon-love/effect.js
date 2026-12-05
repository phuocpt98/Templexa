/*
 * Mẫu cưới "Biển Hiệu Neon" (neon-love) — đợt 4 (20 mẫu) 2026-10-28. Mô tả khách thấy: "Bảng neon hồng xanh trên tường
 * gạch; đổi cảnh, neon chập tắt rồi uốn hình mới."
 * (KHÁC mẫu sinh nhật sn-neon — sàn disco, laser, quả cầu gương. Mẫu này là BIỂN HIỆU NEON TÌNH YÊU treo trên tường gạch.)
 *
 * Tông: tường gạch đỏ sẫm trong đêm; ống neon hồng nóng / xanh cyan / tím / hổ phách / đỏ / xanh lá nhạt; chữ trắng hồng
 * (template.css: --ink #fff4fb, phông tên Tilt Neon).
 *
 * Nền (dựng sẵn trong layout):
 *   - TƯỜNG GẠCH vẽ từng điểm ảnh: viên gạch so le, mỗi viên một sắc đỏ nâu, vân hạt, mép trên bóng ướt, mép dưới tối,
 *     mạch vữa lõm; vệt ướt dọc + đốm loá ướt. Hai bản: `tuongToi` (đêm, chỉ có ánh xung quanh) và `tuongSang` (độ phản
 *     xạ — gạch nhạt bớt sắc để nhận màu đèn).
 *   - ÁNH NEON HẮT LÊN TƯỜNG = sprite loang theo ĐÚNG HÌNH ống (nét dày nhoè, vẽ ở 1/4 độ phân giải) cộng lên canvas đen,
 *     rồi NHÂN (multiply) với `tuongSang`, rồi cộng (lighter) lên tường tối → gạch lộ vân và bắt màu ống, mạch vữa tối.
 *   - BIỂN NEON: mỗi bộ hình (3 bộ, xoay vòng theo cảnh) gồm một KHUNG LỚN (tim lớn viền khung / cửa vòm / khung chữ nhật
 *     bo góc đôi) + 2–4 biển nhỏ (mũi tên thần tình yêu, hai nhẫn lồng, "love" nét liền, tim nhỏ, sao lấp lánh). Mỗi ống:
 *     ống thuỷ tinh tắt (xám mờ + kẹp giá đỡ + đầu điện cực) + ống sáng (4 lớp nét: quầng rộng → lõi màu → lõi trắng hồng)
 *     + bloom (sprite nhoè). Dây điện mảnh từ mép khung tới đầu ống.
 *   - Nhấp nháy HỒI HỘP: mỗi biển thỉnh thoảng (chu kỳ 9–13 s) chập chờn ~0,9 s, độ sâu tối đa ~55 %, mọi thứ là sóng
 *     mượt (≥ 4 khung). Lúc yên các biển "thở" rất nhẹ (±5 %).
 *   - Bụi lơ lửng trôi trong ánh neon + đốm nước đọng lấp lánh trên mặt gạch (nhạt ở giữa màn).
 *
 * CHUYỂN CẢNH = NEON CHẬP – UỐN HÌNH MỚI (giờ viết theo nhịp gốc 1,4 s, effect-2d làm chậm CHAM = 1,5 lần):
 *   0,00–0,30  toàn bộ neon CHẬP CHỜN (sóng 5,5 Hz) rồi tắt dần, một cú bừng lại cuối ở 0,2; tia lửa điện xẹt ở các đầu
 *              điện cực (hạt rơi theo trọng lực + đốm loé mềm), khói nhỏ bốc lên. Ánh hắt trên tường tắt theo.
 *   0,30–0,40  TƯỜNG TỐI ĐEN cả màn — chỉ còn ống thuỷ tinh xám mờ; ống cũ mờ biến đi (0,34–0,56).
 *   0,30–0,46  một TIA ĐIỆN chạy dọc dây từ mép khung vào đầu từng biển mới.
 *   0,38–0,78  KHUNG LỚN mới được VẼ hai đầu cùng lúc (tim: từ mũi tim lên hai bên, gặp nhau ở chỗ lõm); các biển nhỏ vẽ
 *              nối tiếp (0,40 → 0,80), đầu nét sáng chói kéo theo tàn lửa; phần đã vẽ cháy ấm ở 50 %.
 *   0,57–0,80  từng biển nhỏ BẬT SÁNG nối tiếp: nhịp loé (lên trong 0,1 s, tắt dần) + bloom mạnh.
 *   0,78–1,05  KHUNG LỚN bật sáng cuối cùng → QUẦNG MÀU MỚI TRÀN CẢ TƯỜNG (flood) rồi lắng xuống thành ánh hắt thường.
 *   Khoảnh khắc tráng lệ: cả bức tường tối om → điện chạy, tim/vòm/khung neon khổng lồ tự vẽ quanh màn → bùng sáng màu mới
 *   tràn kín tường gạch.
 *   Bộ hình + màu xoay vòng: (0) tim lớn hồng + cyan, (1) cửa vòm tím + hổ phách, (2) khung đôi xanh lá nhạt + đỏ.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`; hạt / tia lửa / thời điểm nhấp nháy lấy từ E.hash2 — không Math.random trong draw.
 * ⚠️ Mỗi "lần hiện" của một bộ hình = một mốc: bật theo qBat = t − mốc của nó, tắt theo qTat = t − mốc KẾ TIẾP. Mốc sát
 *    nhau thì bộ đang vẽ dở cũng chập tắt từ đúng độ sáng nó đang có → không nhảy hình. Bộ hình trước mốc sớm nhất còn
 *    chạy (qBat ≥ XONG) coi là bật hẳn.
 * ⚠️ Ống đang vẽ dở dùng nét vẽ TRỰC TIẾP vào canvas phụ (cùng công thức 4 lớp với sprite ống sáng) rồi mới cộng lên —
 *    nên lúc chuyển từ nét trực tiếp sang sprite (ở thời điểm bật) không lệch sáng.
 * ⚠️ Khối chữ giữa màn: khung lớn chỉ đi sát mép; ánh hắt đi theo HÌNH ống (không phải đốm tròn giữa khung) nên giữa
 *    màn lúc yên vẫn tối. Quầng tràn tường lúc bật khung tắt về mức thường trước ~1,05 (nhịp gốc).
 * ⚠️ Lớp .stage::before (CSS) làm tối giữa màn sẵn → nệm trong effect chỉ nhẹ.
 * ⚠️ Đo giật NGHIÊM (sl-giat) chia cho hai khung kề: sprite TO đổi globalAlpha quá chậm thì làm tròn 8 bit bật cả
 *    mảng cùng một khung → "nhọn". Vì vậy ánh hắt tường không "thở" theo ống, và nền lúc yên luôn có chuyển động đều
 *    (bụi, đốm nước) để khung kề không bao giờ ≈ 0.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var XONG = 1.7;          // sau chừng ấy giây (nhịp gốc) bộ hình mới đã bật hẳn, hết loé
  var TAT_HET = 1.5;       // bộ cũ: sau chừng ấy giây kể từ mốc kế tiếp thì không còn gì để vẽ (khói tan hết)
  var AM = 0.5;            // độ sáng phần ống đã vẽ nhưng chưa bật
  var KHUNG_A = 0.38;      // khung lớn bắt đầu vẽ
  var KHUNG_B = 0.78;      // khung lớn bật sáng
  var NHO_A = 0.4;         // biển nhỏ thứ k bắt đầu vẽ ở NHO_A + k·NHO_CACH, vẽ trong NHO_DAI
  var NHO_CACH = 0.06;
  var NHO_DAI = 0.17;

  /* Ba bộ màu: [màu chính, màu phụ] */
  var MAU = [
    [[255, 58, 172], [70, 228, 255]],    // hồng nóng + cyan
    [[184, 96, 255], [255, 196, 72]],    // tím + hổ phách
    [[255, 46, 84], [70, 255, 150]]      // đỏ + xanh lá nhạt
  ];

  function rgb(c, a) {
    return 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + a + ')';
  }
  function tron(c, k) { // pha về trắng
    return [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
  }
  function clamp(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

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

  /* ── Hình học: đường gấp khúc [[x, y], ...] ─────────────────────────────── */

  function datHinh(pts, cx, cy, sx, sy, rot) {
    var c = Math.cos(rot || 0);
    var s = Math.sin(rot || 0);
    return pts.map(function (p) {
      var x = p[0] * sx;
      var y = p[1] * sy;
      return [cx + x * c - y * s, cy + x * s + y * c];
    });
  }

  /** Đường cong Catmull-Rom qua các điểm điều khiển. */
  function catmull(P, n) {
    var out = [];
    for (var i = 0; i < P.length - 1; i++) {
      var p0 = P[Math.max(0, i - 1)];
      var p1 = P[i];
      var p2 = P[i + 1];
      var p3 = P[Math.min(P.length - 1, i + 2)];
      for (var k = 0; k < n; k++) {
        var t = k / n;
        var t2 = t * t;
        var t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }

  /** Điểm trên tim đơn vị (rộng ±0.94, đỉnh thuỳ ≈ −0.72, mũi +1); chỗ lõm được nâng lên cho nông. */
  function diemTim(t, nang, day) {
    day = day || 0;
    var st = Math.sin(t);
    var x = 16 * st * st * st / 17;
    var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
    if (y < 0.2) y -= nang * Math.exp(-(x / 0.33) * (x / 0.33)) * clamp((0.2 - y) / 0.4);
    if (y > 0) x *= 1 + day * y * (1 - y); // nửa dưới đầy đặn hơn (khung lớn chừa chỗ cho chữ)
    return [x, y];
  }
  /** Hai nửa tim, cùng đi từ MŨI lên chỗ lõm (để vẽ hai đầu cùng lúc). */
  function haiNuaTim(nang, n, day) {
    var phai = [];
    var trai = [];
    for (var i = 0; i <= n; i++) {
      var k = i / n;
      phai.push(diemTim(Math.PI * (1 - k), nang, day));
      trai.push(diemTim(Math.PI * (1 + k), nang, day));
    }
    return [phai, trai];
  }
  /** Tim nhỏ khép kín, bắt đầu ở chỗ lõm. */
  function timKin(n) {
    var o = [];
    for (var i = 0; i <= n; i++) o.push(diemTim(TAU * i / n, 0.12));
    return o;
  }
  function vongTron(cx, cy, r, g0, n) {
    var o = [];
    for (var i = 0; i <= n; i++) {
      var g = g0 + TAU * i / n;
      o.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r]);
    }
    return o;
  }
  /** Sao lấp lánh 4 cánh (cánh lõm). */
  function sao4(n) {
    var o = [];
    for (var i = 0; i <= n; i++) {
      var g = TAU * i / n - Math.PI / 2;
      var r = 0.22 + 0.78 * Math.pow(Math.abs(Math.cos(2 * g)), 3);
      o.push([Math.cos(g) * r, Math.sin(g) * r]);
    }
    return o;
  }
  /** Mũi tên thần tình yêu, trục (−1, 0) → (1, 0). ho = [đầu, cuối] chỗ trục bị che (xuyên qua tim) hoặc null. */
  function muiTen(ho) {
    var ong = [];
    if (ho) {
      ong.push({ p: [[-1, 0], [ho[0], 0]] });
      ong.push({ p: [[ho[1], 0], [0.93, 0]] });
    } else {
      ong.push({ p: [[-1, 0], [0.93, 0]] });
    }
    ong.push({ p: [[0.76, -0.13], [1, 0], [0.76, 0.13]] });
    for (var k = 0; k < 3; k++) {
      var x0 = -0.99 + k * 0.085;
      ong.push({ p: [[x0, -0.12], [x0 + 0.1, 0], [x0, 0.12]], w: 0.8 });
    }
    return ong;
  }
  /** Hai nhẫn lồng nhau + viên kim cương trên nhẫn phải. */
  function haiNhan() {
    return [
      { p: vongTron(-0.3, 0, 0.52, -Math.PI / 2, 72) },
      { p: vongTron(0.3, 0, 0.52, Math.PI / 2, 72) },
      { p: [[0.3, -0.53], [0.17, -0.68], [0.3, -0.86], [0.43, -0.68], [0.3, -0.53]], w: 0.85, phu: 1 }
    ];
  }
  /** "love" viết liền một nét (không cần đọc được — dáng chữ tay). Khung ≈ x −1..1, y −0.75..0.3. */
  function chuLove() {
    var P = [[-1, 0.22], [-0.9, 0.05], [-0.8, -0.45], [-0.78, -0.72], [-0.86, -0.6], [-0.8, 0.0], [-0.7, 0.25],
      [-0.55, 0.12], [-0.45, -0.12], [-0.32, -0.18], [-0.25, 0.05], [-0.38, 0.24], [-0.5, 0.08], [-0.4, -0.15],
      [-0.2, -0.12], [-0.1, -0.2], [-0.02, 0.22], [0.1, -0.05], [0.18, -0.2], [0.22, -0.05], [0.42, -0.08],
      [0.48, -0.22], [0.36, -0.24], [0.3, -0.02], [0.4, 0.22], [0.6, 0.18], [0.74, 0.0], [0.82, -0.22],
      [0.92, -0.32], [1, -0.26]];
    return [{ p: catmull(P, 8) }];
  }

  /** Nửa khung chữ nhật bo góc: từ giữa cạnh dưới, đi (huong = +1: phải; −1: trái) lên giữa cạnh trên. */
  function nuaKhungBo(x0, y0, x1, y1, r, huong) {
    var cx = (x0 + x1) / 2;
    var xs = huong > 0 ? x1 : x0;
    var o = [[cx, y1]];
    function cung(ccx, ccy, g0, g1) {
      for (var i = 1; i <= 10; i++) {
        var g = g0 + (g1 - g0) * i / 10;
        o.push([ccx + Math.cos(g) * r, ccy + Math.sin(g) * r]);
      }
    }
    if (huong > 0) {
      o.push([xs - r, y1]);
      cung(xs - r, y1 - r, Math.PI / 2, 0);
      o.push([xs, y0 + r]);
      cung(xs - r, y0 + r, 0, -Math.PI / 2);
    } else {
      o.push([xs + r, y1]);
      cung(xs + r, y1 - r, Math.PI / 2, Math.PI);
      o.push([xs, y0 + r]);
      cung(xs + r, y0 + r, Math.PI, Math.PI * 1.5);
    }
    o.push([cx, y0]);
    return o;
  }
  /** Nửa cửa vòm: từ đáy (y1, ngoài khung) theo cạnh bên lên tới ys rồi cung elip lên đỉnh giữa (yt). */
  function nuaVom(x0, x1, ys, yt, y1, huong) {
    var cx = (x0 + x1) / 2;
    var rx = (x1 - x0) / 2;
    var xs = huong > 0 ? x1 : x0;
    var o = [[xs, y1], [xs, ys]];
    for (var i = 1; i <= 40; i++) {
      var g = (Math.PI / 2) * i / 40;
      o.push([cx + huong * Math.cos(g) * rx, ys - Math.sin(g) * (ys - yt)]);
    }
    return o;
  }

  /** Bộ hình theo khổ: mỗi bộ = { mau, bien: [{ ong: [{p, c, w}], khung, a, b }] }. */
  function dungBo(w, h, doc) {
    var bo = [];
    var u = doc ? Math.min(w * 0.0145, h * 0.0115) : Math.min(w * 0.01, h * 0.0178);
    function bien(ongs, c, cx, cy, sx, sy, rot) {
      return ongs.map(function (o) {
        return { p: datHinh(o.p, cx, cy, sx, sy, rot), c: o.phu ? 1 - c : c, w: o.w || 1 };
      });
    }
    function tim(c, cx, cy, sc) {
      return [{ p: datHinh(timKin(96), cx, cy, sc, sc, 0), c: c, w: 1 }];
    }
    function sao(c, cx, cy, r) {
      return [{ p: datHinh(sao4(64), cx, cy, r, r, 0), c: c, w: 0.8 }];
    }
    function khungTim(c, cx, cy, sx, sy) {
      var hai = haiNuaTim(0.26, 90, 0.5);
      return [{ p: datHinh(hai[0], cx, cy, sx, sy, 0), c: c, w: 1.25 }, { p: datHinh(hai[1], cx, cy, sx, sy, 0), c: c, w: 1.25 }];
    }
    function khungVom(x0, x1, ys, yt) {
      var d = u * 1.7;
      return [
        { p: nuaVom(x0, x1, ys, yt, h * 1.02, 1), c: 0, w: 1.2 },
        { p: nuaVom(x0, x1, ys, yt, h * 1.02, -1), c: 0, w: 1.2 },
        { p: nuaVom(x0 + d, x1 - d, ys, yt + d, h * 1.02, 1), c: 1, w: 0.65 },
        { p: nuaVom(x0 + d, x1 - d, ys, yt + d, h * 1.02, -1), c: 1, w: 0.65 }
      ];
    }
    function khungBo(mx, my, r, cNgoai) {
      var d = u * 1.7;
      return [
        { p: nuaKhungBo(mx, my, w - mx, h - my, r, 1), c: cNgoai, w: 1.1 },
        { p: nuaKhungBo(mx, my, w - mx, h - my, r, -1), c: cNgoai, w: 1.1 },
        { p: nuaKhungBo(mx + d, my + d, w - mx - d, h - my - d, r * 0.75, 1), c: 1 - cNgoai, w: 0.65 },
        { p: nuaKhungBo(mx + d, my + d, w - mx - d, h - my - d, r * 0.75, -1), c: 1 - cNgoai, w: 0.65 }
      ];
    }
    var dv = Math.min(w, h);

    if (!doc) {
      // (0) TIM LỚN viền khung (hồng) + mũi tên (cyan) góc dưới trái + hai nhẫn (cyan) góc dưới phải + sao giữa hai thuỳ
      bo.push({ mau: 0, bien: [
        { ong: khungTim(0, w * 0.5, h * 0.49, w * 0.47, h * 0.58), khung: true },
        { ong: bien(muiTen(null), 1, w * 0.105, h * 0.855, w * 0.085, w * 0.085, -0.55) },
        { ong: bien(haiNhan(), 1, w * 0.9, h * 0.875, w * 0.062, w * 0.062, 0) },
        { ong: sao(1, w * 0.5, h * 0.06, dv * 0.036) }
      ] });
      // (1) CỬA VÒM tím đôi + hổ phách: nhẫn bên trái, tim tím có mũi tên hổ phách bên phải, "love" dưới, sao trên
      bo.push({ mau: 1, bien: [
        { ong: khungVom(w * 0.035, w * 0.965, h * 0.46, h * 0.045), khung: true },
        { ong: bien(haiNhan(), 1, w * 0.11, h * 0.64, w * 0.06, w * 0.06, 0) },
        { ong: tim(0, w * 0.89, h * 0.63, w * 0.042).concat(bien(muiTen([-0.32, 0.32]), 1, w * 0.89, h * 0.64, w * 0.07, w * 0.07, -0.45)) },
        { ong: bien(chuLove(), 1, w * 0.5, h * 0.885, w * 0.15, h * 0.12, 0) },
        { ong: sao(1, w * 0.5, h * 0.14, dv * 0.04) }
      ] });
      // (2) KHUNG ĐÔI bo góc (xanh lá ngoài, đỏ trong) + mũi tên xanh xuyên tim đỏ trên đỉnh, nhẫn đỏ trái, "love" đỏ dưới
      bo.push({ mau: 2, bien: [
        { ong: khungBo(w * 0.022, h * 0.04, u * 6, 1), khung: true },
        { ong: tim(0, w * 0.5, h * 0.115, w * 0.042).concat(bien(muiTen([-0.2, 0.2]), 1, w * 0.5, h * 0.125, w * 0.23, w * 0.23, 0)) },
        { ong: bien(haiNhan(), 0, w * 0.105, h * 0.56, w * 0.06, w * 0.06, 0) },
        { ong: sao(1, w * 0.9, h * 0.5, dv * 0.05).concat(sao(1, w * 0.875, h * 0.66, dv * 0.025)) },
        { ong: bien(chuLove(), 0, w * 0.5, h * 0.885, w * 0.14, h * 0.11, 0) }
      ] });
    } else {
      // Khổ dọc: chữ chiếm giữa rộng → biển đặt ở dải trên (≤ 0,27 h) và dải dưới (≥ 0,75 h), khung đi sát mép
      bo.push({ mau: 0, bien: [
        { ong: khungBo(w * 0.03, h * 0.018, u * 6, 1), khung: true },
        { ong: tim(0, w * 0.5, h * 0.14, w * 0.24).concat(bien(muiTen([-0.56, 0.62]), 1, w * 0.5, h * 0.155, w * 0.4, w * 0.4, -0.32)) },
        { ong: bien(haiNhan(), 1, w * 0.5, h * 0.87, w * 0.14, w * 0.14, 0) },
        { ong: sao(0, w * 0.2, h * 0.85, dv * 0.05).concat(sao(0, w * 0.8, h * 0.85, dv * 0.05)) }
      ] });
      bo.push({ mau: 1, bien: [
        { ong: khungVom(w * 0.035, w * 0.965, h * 0.3, h * 0.022), khung: true },
        { ong: bien(haiNhan(), 1, w * 0.5, h * 0.185, w * 0.17, w * 0.17, 0) },
        { ong: bien(chuLove(), 1, w * 0.5, h * 0.835, w * 0.33, h * 0.075, 0) },
        { ong: tim(0, w * 0.5, h * 0.915, w * 0.045) }
      ] });
      bo.push({ mau: 2, bien: [
        { ong: khungBo(w * 0.03, h * 0.018, u * 6, 1), khung: true },
        { ong: tim(0, w * 0.5, h * 0.145, w * 0.2).concat(bien(muiTen([-0.47, 0.47]), 1, w * 0.5, h * 0.16, w * 0.42, w * 0.42, 0)) },
        { ong: bien(haiNhan(), 0, w * 0.5, h * 0.87, w * 0.14, w * 0.14, 0) },
        { ong: sao(1, w * 0.19, h * 0.84, dv * 0.045).concat(sao(1, w * 0.81, h * 0.88, dv * 0.04)) }
      ] });
    }

    // Thời điểm vẽ / bật của từng biển, độ dài từng ống, khung bao
    bo.forEach(function (b) {
      var k = 0;
      b.bien.forEach(function (bn) {
        if (bn.khung) {
          bn.a = KHUNG_A;
          bn.b = KHUNG_B;
        } else {
          bn.a = NHO_A + k * NHO_CACH;
          bn.b = bn.a + NHO_DAI;
          k++;
        }
        var x0 = 1e9;
        var y0 = 1e9;
        var x1 = -1e9;
        var y1 = -1e9;
        var tong = 0;
        bn.ong.forEach(function (o) {
          var L = [0];
          for (var i = 1; i < o.p.length; i++) {
            L.push(L[i - 1] + Math.hypot(o.p[i][0] - o.p[i - 1][0], o.p[i][1] - o.p[i - 1][1]));
          }
          o.L = L;
          o.dai = L[L.length - 1];
          tong += bn.khung ? 0 : o.dai;
          o.p.forEach(function (p) {
            x0 = Math.min(x0, p[0]);
            y0 = Math.min(y0, p[1]);
            x1 = Math.max(x1, p[0]);
            y1 = Math.max(y1, p[1]);
          });
        });
        // Khung: mọi ống vẽ CÙNG LÚC (hai đầu chạy song song). Biển nhỏ: ống nối tiếp theo độ dài.
        var acc = 0;
        bn.ong.forEach(function (o) {
          if (bn.khung) {
            o.s0 = 0;
            o.s1 = 1;
          } else {
            o.s0 = acc / tong;
            acc += o.dai;
            o.s1 = acc / tong;
          }
        });
        bn.box = [x0, y0, x1, y1];
      });
    });
    return bo;
  }

  /* ── Vẽ ống ─────────────────────────────────────────────────────────────── */

  /** Lập path của ống tới độ dài `toi` (px); trả điểm cuối. */
  function duongOng(g, o, toi) {
    var p = o.p;
    g.moveTo(p[0][0], p[0][1]);
    if (toi >= o.dai) {
      for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
      return p[p.length - 1];
    }
    var j = 1;
    while (j < p.length && o.L[j] < toi) {
      g.lineTo(p[j][0], p[j][1]);
      j++;
    }
    if (j >= p.length) return p[p.length - 1];
    var k = (toi - o.L[j - 1]) / Math.max(1e-6, o.L[j] - o.L[j - 1]);
    var x = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * k;
    var y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * k;
    g.lineTo(x, y);
    return [x, y];
  }
  function diemOng(o, toi) {
    var p = o.p;
    if (toi <= 0) return p[0];
    if (toi >= o.dai) return p[p.length - 1];
    var lo = 0;
    var hi = p.length - 1;
    while (hi - lo > 1) {
      var m = (lo + hi) >> 1;
      if (o.L[m] < toi) lo = m;
      else hi = m;
    }
    var k = (toi - o.L[lo]) / Math.max(1e-6, o.L[hi] - o.L[lo]);
    return [p[lo][0] + (p[hi][0] - p[lo][0]) * k, p[lo][1] + (p[hi][1] - p[lo][1]) * k];
  }

  /** Bốn lớp nét của ống sáng — dùng chung cho sprite và nét vẽ trực tiếp. */
  function netSang(g, o, toi, mau, u) {
    var c = mau[o.c];
    var tw = o.w;
    var lop = [
      [2.9, rgb(c, 0.1)],
      [1.6, rgb(c, 0.24)],
      [0.82, rgb(c, 0.95)],
      [0.34, rgb(tron(c, 0.6), 1)]
    ];
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    duongOng(g, o, toi);
    for (var i = 0; i < lop.length; i++) {
      g.lineWidth = Math.max(1, lop[i][0] * u * tw);
      g.strokeStyle = lop[i][1];
      g.stroke();
    }
  }

  function veTuong(W, H, u, rand) {
    var toi = E.makeCanvas(W, H);
    var sang = E.makeCanvas(W, H);
    var gt = toi.getContext('2d');
    var gs = sang.getContext('2d');
    var it = gt.createImageData(W, H);
    var is = gs.createImageData(W, H);
    var dt = it.data;
    var ds = is.data;
    var bh = Math.max(8, Math.round(u * 2.25));
    var bw = Math.max(18, Math.round(u * 5.2));
    var mo = Math.max(1, Math.round(u * 0.32));
    var lech = [];
    for (var r = 0; r < Math.ceil(H / bh) + 2; r++) lech.push((r % 2) * bw * 0.5 + (rand() - 0.5) * bw * 0.12);
    // sắc từng viên: đỏ gạch, nâu, thỉnh thoảng tím sẫm / cháy đen
    var gach = [[148, 62, 50], [132, 52, 44], [158, 74, 58], [118, 50, 50], [140, 66, 64], [104, 44, 38]];
    for (var y = 0; y < H; y++) {
      var row = Math.floor(y / bh);
      var yy = y - row * bh;
      var docY = y / H;
      for (var x = 0; x < W; x++) {
        var xo = x + lech[row];
        var col = Math.floor(xo / bw);
        var xx = xo - col * bw;
        var p = (y * W + x) * 4;
        var hat = E.hash2(x, y) - 0.5;
        var r0;
        var g0;
        var b0;
        var uot = vnoise(x / (u * 2.6), y / (u * 30), 3);  // vệt ướt dọc
        var bong = 0;
        if (yy < mo || xx < mo) {
          // mạch vữa lõm
          var mv = 64 + hat * 22;
          r0 = mv * 1.05;
          g0 = mv * 0.98;
          b0 = mv * 0.96;
        } else {
          var hb = E.hash2(col * 7 + 3, row * 13 + 1);
          var cg = gach[Math.floor(hb * gach.length)];
          var nhieu = vnoise(x / (u * 0.9), y / (u * 0.7), 7) - 0.5;
          var k = 1 + nhieu * 0.28 + hat * 0.16 + (E.hash2(col, row + 99) - 0.5) * 0.18;
          // mép trên sáng ướt, mép dưới tối, mép trái hơi tối
          var vt = (yy - mo) / (bh - mo);
          if (vt < 0.16) {
            k *= 1.12;
            bong = (1 - vt / 0.16) * 0.55 * uot;
          }
          if (vt > 0.8) k *= 0.78;
          if ((xx - mo) / (bw - mo) < 0.06) k *= 0.88;
          // cháy sém / rêu tối lốm đốm
          if (E.hash2(col + 500, row) > 0.9) k *= 0.7;
          r0 = cg[0] * k;
          g0 = cg[1] * k;
          b0 = cg[2] * k;
          if (E.hash2(x * 3 + 1, y * 5 + 2) > 0.996) bong += 0.8; // đốm loá ướt
        }
        // bản PHẢN XẠ (nhận màu đèn): nhạt bớt sắc, sáng lên
        var xam = (r0 + g0 + b0) / 3;
        var phx = 1.25 + uot * 0.25;
        ds[p] = Math.min(255, (r0 * 0.6 + xam * 0.4) * phx + bong * 200);
        ds[p + 1] = Math.min(255, (g0 * 0.6 + xam * 0.4) * phx + bong * 200);
        ds[p + 2] = Math.min(255, (b0 * 0.6 + xam * 0.4) * phx + bong * 200);
        ds[p + 3] = 255;
        // bản ĐÊM: tối, hơi tím ánh trời đêm, tối dần xuống chân tường
        var dem = 0.3 * (1.08 - docY * 0.3);
        dt[p] = r0 * dem + 4 + bong * 10;
        dt[p + 1] = g0 * dem * 0.85 + 3 + bong * 9;
        dt[p + 2] = b0 * dem * 1.1 + 8 + bong * 14;
        dt[p + 3] = 255;
      }
    }
    gt.putImageData(it, 0, 0);
    gs.putImageData(is, 0, 0);
    return { toi: toi, sang: sang };
  }

  /** Sprite cho một biển của một bộ: ống sáng, bloom, ánh hắt tường, ống thuỷ tinh tắt. */
  function spriteBien(bn, mau, u, w, h) {
    var pad = u * 4;
    var x0 = Math.max(-pad, bn.box[0] - pad);
    var y0 = Math.max(-pad, bn.box[1] - pad);
    var x1 = Math.min(w + pad, bn.box[2] + pad);
    var y1 = Math.min(h + pad, bn.box[3] + pad);
    bn.sx = Math.floor(x0);
    bn.sy = Math.floor(y0);
    bn.sw = Math.ceil(x1 - x0) + 1;
    bn.sh = Math.ceil(y1 - y0) + 1;

    // ống sáng
    var c = E.makeCanvas(bn.sw, bn.sh);
    var g = c.getContext('2d');
    g.translate(-bn.sx, -bn.sy);
    bn.ong.forEach(function (o) { netSang(g, o, 1e9, mau, u); });
    bn.sang = c;

    // ống thuỷ tinh tắt + kẹp giá đỡ + đầu điện cực
    var t = E.makeCanvas(bn.sw, bn.sh);
    var gt = t.getContext('2d');
    gt.translate(-bn.sx, -bn.sy);
    gt.lineCap = 'round';
    gt.lineJoin = 'round';
    bn.dien = [];
    bn.ong.forEach(function (o) {
      gt.beginPath();
      duongOng(gt, o, 1e9);
      gt.lineWidth = Math.max(1, u * 0.95 * o.w);
      gt.strokeStyle = 'rgba(150, 138, 160, .26)';
      gt.stroke();
      gt.lineWidth = Math.max(1, u * 0.28 * o.w);
      gt.strokeStyle = 'rgba(235, 228, 245, .2)';
      gt.stroke();
      var buoc = u * 7;
      for (var d = buoc * 0.5; d < o.dai; d += buoc) {
        var q = diemOng(o, d);
        gt.fillStyle = 'rgba(30, 26, 34, .85)';
        gt.beginPath();
        gt.arc(q[0], q[1] + u * 0.25, u * 0.32, 0, TAU);
        gt.fill();
        gt.fillStyle = 'rgba(200, 190, 210, .35)';
        gt.fillRect(q[0] - u * 0.12, q[1] + u * 0.05, u * 0.24, u * 0.12);
      }
      [0, o.dai].forEach(function (d2) {
        var q = diemOng(o, d2);
        if (q[0] < 0 || q[0] > w || q[1] < 0 || q[1] > h) return;
        gt.fillStyle = 'rgba(24, 20, 28, .9)';
        gt.beginPath();
        gt.arc(q[0], q[1], u * 0.5 * o.w, 0, TAU);
        gt.fill();
        bn.dien.push(q);
      });
    });
    bn.thuy = t;

    // bloom: nét rộng nhoè ở 1/2 độ phân giải
    var k2 = 0.5;
    var bl = E.makeCanvas(bn.sw * k2, bn.sh * k2);
    var gb = bl.getContext('2d');
    gb.scale(k2, k2);
    gb.translate(-bn.sx, -bn.sy);
    gb.lineCap = 'round';
    gb.lineJoin = 'round';
    bn.ong.forEach(function (o) {
      var cc = mau[o.c];
      gb.beginPath();
      duongOng(gb, o, 1e9);
      gb.shadowColor = rgb(cc, 0.9);
      gb.shadowBlur = u * 3.2 * k2;
      gb.lineWidth = u * 1.4 * o.w;
      gb.strokeStyle = rgb(cc, 0.35);
      gb.stroke();
      gb.shadowBlur = 0;
      gb.lineWidth = u * 5 * o.w;
      gb.strokeStyle = rgb(cc, 0.08);
      gb.stroke();
    });
    bn.bloom = bl;

    // ánh hắt tường: nét rất dày, mờ, theo hình ống (1/4 độ phân giải)
    var k4 = 0.25;
    var pad2 = u * 22;
    bn.hx = Math.floor(bn.box[0] - pad2);
    bn.hy = Math.floor(bn.box[1] - pad2);
    bn.hw = Math.ceil(bn.box[2] - bn.box[0] + pad2 * 2);
    bn.hh = Math.ceil(bn.box[3] - bn.box[1] + pad2 * 2);
    var hc = E.makeCanvas(bn.hw * k4, bn.hh * k4);
    var gh = hc.getContext('2d');
    gh.scale(k4, k4);
    gh.translate(-bn.hx, -bn.hy);
    gh.lineCap = 'round';
    gh.lineJoin = 'round';
    bn.ong.forEach(function (o) {
      var cc = mau[o.c];
      gh.beginPath();
      duongOng(gh, o, 1e9);
      [[34, 0.05], [22, 0.07], [13, 0.1], [6, 0.16]].forEach(function (l) {
        gh.lineWidth = u * l[0];
        gh.strokeStyle = rgb(cc, l[1]);
        gh.stroke();
      });
    });
    bn.hat = hc;

    // tâm biển (để dây điện) — đầu ống đầu tiên
    bn.dau = bn.ong[0].p[0];
  }

  /** Dây điện: từ mép khung gần nhất tới đầu ống đầu tiên (đường võng). */
  function dayDien(bn, w, h, u) {
    var p = bn.dau;
    if (p[0] < 0 || p[0] > w || p[1] < 0 || p[1] > h) return null;
    var cands = [[p[0], -u], [p[0], h + u], [-u, p[1]], [w + u, p[1]]];
    var dd = [p[1], h - p[1], p[0], w - p[0]];
    var m = 0;
    for (var i = 1; i < 4; i++) if (dd[i] < dd[m]) m = i;
    var a = cands[m];
    // lệch đầu dây cho không thẳng tắp
    if (m < 2) a = [a[0] + (p[0] < w / 2 ? -1 : 1) * u * 4, a[1]];
    else a = [a[0], a[1] - u * 4];
    var mx = (a[0] + p[0]) / 2 + (m < 2 ? u * 1.5 : 0);
    var my = (a[1] + p[1]) / 2 + (m < 2 ? 0 : u * 3);
    var pts = [];
    for (var k = 0; k <= 30; k++) {
      var s = k / 30;
      pts.push([(1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * mx + s * s * p[0], (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * my + s * s * p[1]]);
    }
    var o = { p: pts, L: [0] };
    for (var j = 1; j < pts.length; j++) o.L.push(o.L[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
    o.dai = o.L[o.L.length - 1];
    return o;
  }

  /* ── Độ sáng theo thời gian ─────────────────────────────────────────────── */

  /** Bộ cũ chập chờn rồi tắt khi có mốc mới (q = giây kể từ mốc kế tiếp; < 0 = chưa có). */
  function heSoTat(q, ph) {
    if (q < 0) return 1;
    var tat = 1 - E.smooth((q - 0.03) / 0.27);
    var song = 0.5 + 0.5 * Math.cos(TAU * (q * 5.5 + ph));
    var sau = 0.82 * E.smooth(q / 0.07);
    var bung = 0.55 * Math.exp(-Math.pow((q - 0.2 - ph * 0.04) / 0.055, 2));
    return Math.max(0, tat * (1 - sau * song) + bung * (1 - E.smooth((q - 0.22) / 0.12)));
  }

  /** Nhấp nháy hồi hộp lúc yên: mỗi biển một chu kỳ, thỉnh thoảng chập chờn ~0,9 s. */
  function chapChon(t, id) {
    var P = 9 + E.hash2(id, 5) * 4;
    var x = t + E.hash2(id, 9) * P;
    var k = Math.floor(x / P);
    if (E.hash2(id * 31 + k, 17) < 0.35) return 0;
    var te = k * P + 1.5 + E.hash2(id, k) * (P - 3);
    var d = x - te;
    if (d <= 0 || d >= 0.9) return 0;
    var bao = Math.pow(Math.sin(Math.PI * d / 0.9), 2);
    return bao * 0.55 * (0.5 + 0.5 * Math.cos(TAU * d * 4.2));
  }

  E.define('neon-love', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var W = Math.round(w);
      var H = Math.round(h);
      var tg = veTuong(W, H, u, s.rand);
      s.tuongToi = tg.toi;
      s.tuongSang = tg.sang;
      s.tam = E.makeCanvas(W, H);
      s.tamOng = E.makeCanvas(W, H);
      s.bo = dungBo(w, h, s.portrait);
      var id = 0;
      s.bo.forEach(function (b) {
        var mau = MAU[b.mau];
        b.mauRgb = mau;
        b.bien.forEach(function (bn) {
          spriteBien(bn, mau, u, w, h);
          bn.day = dayDien(bn, w, h, u);
          bn.id = id++;
        });
        // dây điện của cả bộ
        var dc = E.makeCanvas(W, H);
        var gd = dc.getContext('2d');
        gd.lineCap = 'round';
        b.bien.forEach(function (bn) {
          if (!bn.day) return;
          gd.beginPath();
          duongOng(gd, bn.day, 1e9);
          gd.lineWidth = Math.max(1, u * 0.22);
          gd.strokeStyle = 'rgba(14, 10, 18, .9)';
          gd.stroke();
          gd.lineWidth = Math.max(1, u * 0.08);
          gd.strokeStyle = 'rgba(150, 130, 160, .22)';
          gd.stroke();
          // hộp biến áp nhỏ ở mép
          var a = bn.day.p[0];
          gd.fillStyle = 'rgba(18, 14, 22, .9)';
          gd.fillRect(a[0] - u * 0.9, a[1] - u * 0.6, u * 1.8, u * 1.2);
        });
        b.day = dc;
        // quầng tràn tường lúc khung bật: elip màu chính rất rộng
        var fc = E.makeCanvas(W / 4, H / 4);
        var gf = fc.getContext('2d');
        var rr = Math.max(W, H) / 4 * 0.75;
        gf.translate(W / 8, H / 8);
        gf.scale(W > H ? 1.3 : 0.75, W > H ? 0.75 : 1.3);
        var qf = gf.createRadialGradient(0, 0, rr * 0.15, 0, 0, rr);
        qf.addColorStop(0, rgb(mau[0], 0.55));
        qf.addColorStop(0.55, rgb(tron(mau[0], 0.1), 0.85));
        qf.addColorStop(0.85, rgb(mau[1], 0.5));
        qf.addColorStop(1, rgb(mau[1], 0.25));
        gf.fillStyle = qf;
        gf.fillRect(-W, -H, W * 2, H * 2);
        b.lu = fc;
      });
      s.dauNet = MAU.map(function (m) {
        return E.glow(Math.max(6, u * 2.4), [[0, 'rgba(255, 255, 255, 1)'], [0.18, rgb(tron(m[0], 0.5), 0.75)], [0.5, rgb(m[0], 0.18)], [1, rgb(m[0], 0)]]);
      });
      s.tiaDien = E.glow(Math.max(5, u * 1.8), [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(190, 220, 255, .7)'], [0.55, 'rgba(120, 160, 255, .15)'], [1, 'rgba(120, 160, 255, 0)']]);
      s.loeLua = E.glow(Math.max(6, u * 3), [[0, 'rgba(255, 250, 230, 1)'], [0.2, 'rgba(255, 210, 140, .55)'], [0.6, 'rgba(255, 160, 90, .12)'], [1, 'rgba(255, 140, 80, 0)']]);
      s.khoi = E.glow(Math.max(6, u * 3), [[0, 'rgba(150, 128, 150, .5)'], [0.5, 'rgba(110, 92, 118, .22)'], [1, 'rgba(90, 76, 100, 0)']]);
      s.soHat = Math.round(10 * (0.55 + s.density * 0.75));
      /* Bụi lơ lửng trong ánh neon + đốm nước đọng lấp lánh trên mặt gạch: chuyển động ĐỀU mỗi khung (nền lúc yên
         không bao giờ đứng im — đo giật nghiêm chia cho khung kề, nền đứng im thì một bậc làm tròn cũng thành "nhọn"). */
      var day = 0.55 + s.density * 0.75;
      var rand = s.rand;
      s.bui = [];
      for (var i = 0; i < Math.round(95 * day); i++) {
        s.bui.push({ x: rand() * w, y: rand() * h, vx: (rand() - 0.5) * u * 3, vy: -(0.6 + rand() * 1.6) * u, lac: rand() * TAU,
          sp: 0.4 + rand() * 0.8, to: 0.5 + rand() * 0.8, a: 0.25 + rand() * 0.45 });
      }
      s.dongNuoc = [];
      for (i = 0; i < Math.round(120 * day); i++) {
        var gx = rand();
        var gy = rand();
        if (Math.abs(gx - 0.5) < (s.portrait ? 0.4 : 0.28) && Math.abs(gy - 0.5) < (s.portrait ? 0.22 : 0.27)) continue;
        s.dongNuoc.push({ x: gx * w, y: gy * h, pha: rand() * TAU, sp: 1.2 + rand() * 2.2, a: 0.3 + rand() * 0.6 });
      }
      s.buiSprite = E.glow(Math.max(3, u * 0.7), [[0, 'rgba(255, 236, 246, .9)'], [0.35, 'rgba(255, 190, 225, .3)'], [1, 'rgba(255, 170, 220, 0)']]);
      s.giotSprite = E.glow(Math.max(3, u * 0.55), [[0, 'rgba(255, 255, 255, 1)'], [0.3, 'rgba(255, 220, 240, .45)'], [1, 'rgba(255, 200, 230, 0)']]);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var j;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var no = Math.min(1, s.burst);
      var n = drops.length;

      /* Các "lần hiện" cần vẽ: bộ trước mốc sớm nhất còn chạy (bật hẳn) + bộ của từng mốc sau đó */
      var dau = -1;
      for (i = n - 1; i >= 0; i--) {
        if (t - drops[i] >= XONG) {
          dau = i;
          break;
        }
      }
      var lan = [];
      for (j = dau; j < n; j++) {
        var qBat = j < 0 ? 1e9 : t - drops[j];
        if (qBat < 0) continue;
        var qTat = j + 1 < n ? t - drops[j + 1] : -1;
        if (qTat > TAT_HET) continue;
        if (j === dau) qBat = 1e9; // đã bật hẳn
        lan.push({ bo: s.bo[(goc + j + 1) % 3], qBat: qBat, qTat: qTat, so: goc + j + 1 });
      }

      /* Độ sáng từng biển của từng lần hiện */
      var luMax = [];
      lan.forEach(function (L) {
        L.muc = L.bo.bien.map(function (bn) {
          var q = L.qBat;
          var tr = q >= 1e8 ? 1 : clamp((q - bn.a) / (bn.b - bn.a));
          var lv;
          var loe = 0;
          if (q >= bn.b) {
            var x = q - bn.b;
            loe = E.smooth(x / 0.1) * Math.exp(-Math.max(0, x - 0.1) / (bn.khung ? 0.18 : 0.13)) * (1 - E.smooth((x - 0.55) / 0.3));
            if (q >= 1e8) loe = 0;
            lv = AM + (1 - AM) * E.smooth(x / 0.18) + loe * (bn.khung ? 1.1 : 0.9) * no;
          } else {
            lv = AM;
          }
          // thở nhẹ + chập chờn hồi hộp (chỉ khi đã bật)
          var bat = q >= 1e8 ? 1 : E.smooth((q - bn.b) / 0.3);
          var tho = 1 + 0.05 * Math.sin(t * (0.9 + bn.id * 0.13) + bn.id * 1.7);
          lv *= 1 - bat * chapChon(t, bn.id + L.bo.mau * 17);
          lv *= heSoTat(L.qTat, E.hash2(bn.id, 3));
          // ⚠️ ánh hắt tường KHÔNG thở theo: sprite to đổi alpha quá chậm thì làm tròn 8 bit bật cả mảng một lúc (giật)
          var lvHat = lv;
          lv *= 1 - bat * (1 - tho);
          var tatKinh = L.qTat < 0 ? 1 : 1 - E.smooth((L.qTat - 0.34) / 0.22);
          return {
            tr: tr,
            lv: lv,
            lvHat: lvHat,
            loe: loe,
            // ống thuỷ tinh hiện sau khi bật (che chỗ tối lúc chập), mờ đi khi uốn hình mới
            kinh: (q >= 1e8 ? 1 : E.smooth((q - bn.b) / 0.25)) * tatKinh,
            ve: tr > 0 && tr < 1 || q < bn.b && tr > 0
          };
        });
        var khungLoe = 0;
        L.bo.bien.forEach(function (bn, k) {
          if (bn.khung) khungLoe = L.muc[k].loe;
        });
        luMax.push(khungLoe);
        // dây điện: hiện trước khi điện chạy, mờ cùng ống cũ
        L.day = (L.qBat >= 1e8 ? 1 : E.smooth((L.qBat - 0.22) / 0.1)) * (L.qTat < 0 ? 1 : 1 - E.smooth((L.qTat - 0.34) / 0.22));
      });

      /* ── 1. Tường đêm ── */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(s.tuongToi, 0, 0);

      /* ── 2. Ánh neon hắt lên tường: cộng ánh theo hình ống lên nền đen → nhân độ phản xạ → cộng lên tường ── */
      var tg = s.tam.getContext('2d');
      tg.globalCompositeOperation = 'source-over';
      tg.globalAlpha = 1;
      tg.fillStyle = '#000';
      tg.fillRect(0, 0, w, h);
      tg.globalCompositeOperation = 'lighter';
      lan.forEach(function (L, li) {
        L.bo.bien.forEach(function (bn, k) {
          var m = L.muc[k];
          var a = Math.min(1.8, m.lvHat * (m.tr >= 1 ? 1 : m.tr)) * (bn.khung ? 0.7 : 0.95);
          while (a > 0.01) {
            tg.globalAlpha = Math.min(1, a);
            tg.drawImage(bn.hat, bn.hx, bn.hy, bn.hw, bn.hh);
            a -= 1;
          }
        });
        if (luMax[li] > 0.01) {
          tg.globalAlpha = Math.min(1, luMax[li] * 0.8 * no);
          tg.drawImage(L.bo.lu, 0, 0, w, h);
        }
      });
      tg.globalAlpha = 1;
      tg.globalCompositeOperation = 'multiply';
      tg.drawImage(s.tuongSang, 0, 0);
      tg.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(s.tam, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      /* ── 3. Dây điện + ống thuỷ tinh ── */
      lan.forEach(function (L) {
        if (L.day > 0.01) {
          ctx.globalAlpha = L.day;
          ctx.drawImage(L.bo.day, 0, 0);
        }
        L.bo.bien.forEach(function (bn, k) {
          var a = L.muc[k].kinh;
          if (a < 0.01) return;
          ctx.globalAlpha = a;
          ctx.drawImage(bn.thuy, bn.sx, bn.sy);
        });
      });
      ctx.globalAlpha = 1;

      /* ── 4. Khói nhỏ ở đầu điện cực lúc chập (vẽ thường, dưới ánh sáng) ── */
      lan.forEach(function (L) {
        if (L.qTat < 0) return;
        L.bo.bien.forEach(function (bn) {
          for (var e = 0; e < bn.dien.length && e < 2; e++) {
            var tb = 0.1 + E.hash2(bn.id * 7 + e, L.so) * 0.18;
            var dt = L.qTat - tb;
            if (dt <= 0 || dt > 1.2) continue;
            var q = bn.dien[e];
            var R = s.khoi.width / 2 * (0.5 + dt * 1.6);
            var a2 = 0.5 * E.smooth(dt / 0.15) * (1 - E.smooth((dt - 0.3) / 0.9)) * no;
            ctx.globalAlpha = a2;
            ctx.drawImage(s.khoi, q[0] - R + dt * u * 1.5, q[1] - R - dt * u * 6, R * 2, R * 2);
          }
        });
      });
      ctx.globalAlpha = 1;

      /* ── 5. Ống sáng + bloom (cộng sáng) ── */
      var to = s.tamOng.getContext('2d');
      ctx.globalCompositeOperation = 'lighter';
      lan.forEach(function (L) {
        var mau = L.bo.mauRgb;
        L.bo.bien.forEach(function (bn, k) {
          var m = L.muc[k];
          if (m.tr <= 0 || m.lv < 0.004) return;
          var a = Math.min(1, m.lv);
          if (m.tr >= 1 && L.qBat >= bn.b) {
            ctx.globalAlpha = a;
            ctx.drawImage(bn.sang, bn.sx, bn.sy);
          } else {
            // đang vẽ dở: nét trực tiếp vào canvas phụ rồi cộng lên
            to.clearRect(bn.sx, bn.sy, bn.sw, bn.sh);
            bn.ong.forEach(function (o) {
              var f = clamp((m.tr - o.s0) / Math.max(1e-6, o.s1 - o.s0));
              if (f <= 0) return;
              netSang(to, o, o.dai * f, mau, u);
            });
            ctx.globalAlpha = a;
            ctx.drawImage(s.tamOng, bn.sx, bn.sy, bn.sw, bn.sh, bn.sx, bn.sy, bn.sw, bn.sh);
          }
          if (m.tr >= 1) {
            var b = m.lv * (bn.khung ? 0.5 : 0.72) + m.loe * (bn.khung ? 0.45 : 0.6) * no;
            while (b > 0.01) {
              ctx.globalAlpha = Math.min(1, b);
              ctx.drawImage(bn.bloom, bn.sx, bn.sy, bn.sw, bn.sh);
              b -= 1;
            }
          }
        });
      });

      /* ── 6. Tia điện chạy dọc dây + đầu nét sáng chói + tàn lửa ── */
      lan.forEach(function (L) {
        if (L.qBat >= 1e8) return;
        var q = L.qBat;
        var dn = s.dauNet[L.bo.mau];
        L.bo.bien.forEach(function (bn, k) {
          var m = L.muc[k];
          var tat = L.qTat < 0 ? 1 : 1 - E.smooth(L.qTat / 0.12);
          // tia điện trên dây: [a − 0,09, a]
          if (bn.day) {
            var x = (q - (bn.a - 0.09)) / 0.09;
            if (x > 0 && x < 1.25) {
              var env = E.smooth(x / 0.35) * (1 - E.smooth((x - 0.9) / 0.35)) * tat;
              var d = bn.day.dai * E.smooth(Math.min(1, x));
              ctx.globalAlpha = env * 0.8;
              ctx.lineCap = 'round';
              ctx.strokeStyle = 'rgba(170, 210, 255, 1)';
              ctx.lineWidth = Math.max(1, u * 0.22);
              ctx.beginPath();
              duongOng(ctx, bn.day, d);
              ctx.stroke();
              var pd = diemOng(bn.day, d);
              var R = s.tiaDien.width / 2;
              ctx.globalAlpha = env;
              ctx.drawImage(s.tiaDien, pd[0] - R, pd[1] - R);
            }
          }
          // đầu nét: theo từng ống đang vẽ
          if (m.tr <= 0 || L.qBat > bn.b + 0.12) return;
          bn.ong.forEach(function (o) {
            var f = clamp((m.tr - o.s0) / Math.max(1e-6, o.s1 - o.s0));
            var env2 = E.smooth(f / 0.06) * (1 - E.smooth((f - 0.9) / 0.1));
            if (f >= 1) env2 = 0;
            // ống cuối cùng của biển: tắt dần trong 0,12 s sau khi bật thay vì cắt ở f = 1
            if (o === bn.ong[bn.ong.length - 1] || bn.khung) {
              env2 = f < 1 ? E.smooth(f / 0.06) : 1 - E.smooth((L.qBat - bn.b) / 0.12);
            }
            env2 *= tat;
            if (env2 < 0.01) return;
            var p = diemOng(o, o.dai * f);
            var R2 = dn.width / 2 * (bn.khung ? 1.25 : 1) * o.w;
            ctx.globalAlpha = env2;
            ctx.drawImage(dn, p[0] - R2, p[1] - R2, R2 * 2, R2 * 2);
          });
          // tàn lửa rơi từ đầu nét (phát mỗi 0,03 s, sống 0,3 s)
          var tuoi = 0.3;
          for (var e = 0; e < 14; e++) {
            var te = Math.floor((q - bn.a) / 0.03 - e) * 0.03 + bn.a;
            if (te < bn.a || te > bn.b) continue;
            var dt = q - te;
            if (dt < 0 || dt > tuoi) continue;
            var trE = clamp((te - bn.a) / (bn.b - bn.a));
            var hs = E.hash2(bn.id * 131 + Math.round(te * 1000), L.so);
            var oi = bn.ong[Math.min(bn.ong.length - 1, Math.floor(hs * bn.ong.length))];
            var fE = clamp((trE - oi.s0) / Math.max(1e-6, oi.s1 - oi.s0));
            if (fE <= 0 || fE >= 1) continue;
            var p0 = diemOng(oi, oi.dai * fE);
            var vx = (E.hash2(bn.id + 7, Math.round(te * 1000)) - 0.5) * u * 14;
            var vy = -E.hash2(bn.id + 9, Math.round(te * 1000)) * u * 8;
            var px = p0[0] + vx * dt;
            var py = p0[1] + vy * dt + u * 45 * dt * dt;
            var aE = (1 - dt / tuoi) * E.smooth(dt / 0.04) * tat;
            ctx.globalAlpha = aE;
            ctx.fillStyle = 'rgba(255, 236, 200, 1)';
            var rE = Math.max(1, u * 0.18);
            ctx.fillRect(px - rE, py - rE, rE * 2, rE * 2);
          }
        });
      });

      /* ── 7. Tia lửa điện ở đầu điện cực lúc chập ── */
      lan.forEach(function (L) {
        if (L.qTat < 0) return;
        L.bo.bien.forEach(function (bn) {
          for (var e = 0; e < bn.dien.length && e < 3; e++) {
            var tb = 0.06 + E.hash2(bn.id * 7 + e, L.so) * 0.22;
            var dt = L.qTat - tb;
            if (dt <= 0 || dt > 0.5) continue;
            var q = bn.dien[e];
            // đốm loé: lên trong 0,06 s, tắt trong ~0,2 s
            var loe = E.smooth(dt / 0.06) * Math.exp(-Math.max(0, dt - 0.06) / 0.07) * no;
            if (loe > 0.01) {
              var R = s.loeLua.width / 2 * (0.7 + loe * 0.5);
              ctx.globalAlpha = Math.min(1, loe);
              ctx.drawImage(s.loeLua, q[0] - R, q[1] - R, R * 2, R * 2);
            }
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(1, u * 0.16);
            for (var k = 0; k < s.soHat; k++) {
              var g = E.hash2(bn.id * 53 + e * 7 + k, L.so) * TAU;
              var v = (6 + E.hash2(k, bn.id * 11 + e) * 16) * u;
              var vx = Math.cos(g) * v;
              var vy = Math.sin(g) * v - u * 4;
              var px = q[0] + vx * dt;
              var py = q[1] + vy * dt + u * 60 * dt * dt;
              var lx = px - vx * 0.025;
              var ly = py - (vy + u * 120 * dt) * 0.025;
              var a = (1 - dt / 0.5) * E.smooth(dt / 0.05) * no;
              if (a < 0.01) continue;
              ctx.globalAlpha = a;
              ctx.strokeStyle = k % 3 ? 'rgba(255, 226, 160, 1)' : 'rgba(255, 255, 240, 1)';
              ctx.beginPath();
              ctx.moveTo(lx, ly);
              ctx.lineTo(px, py);
              ctx.stroke();
            }
          }
        });
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      /* ── 7b. Bụi trôi + đốm nước lấp lánh (cộng sáng, nhạt ở giữa màn) ── */
      ctx.globalCompositeOperation = 'lighter';
      var Rb = s.buiSprite.width / 2;
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var span = h + Rb * 8;
        var by = ((b.y + b.vy * t) % span + span) % span - Rb * 4;
        var spw = w + Rb * 8;
        var bx = ((b.x + b.vx * t + Math.sin(t * b.sp + b.lac) * u * 2) % spw + spw) % spw - Rb * 4;
        var gx2 = Math.abs(bx / w - 0.5) * 2;
        var gy2 = Math.abs(by / h - 0.5) * 2;
        var giua = 0.25 + 0.75 * E.smooth(Math.max(gx2 - 0.4, gy2 - 0.45) / 0.35);
        ctx.globalAlpha = b.a * giua * (0.6 + 0.4 * Math.sin(t * b.sp * 2 + b.lac));
        var rb = Rb * b.to;
        ctx.drawImage(s.buiSprite, bx - rb, by - rb, rb * 2, rb * 2);
      }
      var Rg = s.giotSprite.width / 2;
      for (i = 0; i < s.dongNuoc.length; i++) {
        var gn = s.dongNuoc[i];
        var lap = Math.pow(0.5 + 0.5 * Math.sin(t * gn.sp + gn.pha), 6);
        if (lap < 0.02) continue;
        ctx.globalAlpha = lap * gn.a;
        ctx.drawImage(s.giotSprite, gn.x - Rg, gn.y - Rg);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      /* ── 8. Nệm tối nhẹ sau chữ + tối bốn góc ── */
      var cx = w / 2;
      var cy = h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s.portrait ? 1 : 1.6, s.portrait ? 1.4 : 1);
      var R0 = Math.min(w, h) * 0.45;
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, R0);
      nem.addColorStop(0, 'rgba(8, 4, 14, .3)');
      nem.addColorStop(0.6, 'rgba(8, 4, 14, .12)');
      nem.addColorStop(1, 'rgba(8, 4, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-R0, -R0, R0 * 2, R0 * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.4, cx, cy, Math.max(w, h) * 0.75);
      vig.addColorStop(0, 'rgba(4, 2, 8, 0)');
      vig.addColorStop(1, 'rgba(4, 2, 8, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
