/*
 * Mẫu cưới "Men Lam Kintsugi" (kintsugi) — đợt 4 (20 mẫu) 2026-10-28. Mô tả khách thấy: "Gốm men lam trắng xanh;
 * đổi cảnh, gốm rạn vỡ rồi gắn lại bằng đường vàng."
 *
 * Tông: mẫu NỀN SÁNG — sứ TRẮNG men bóng, hoạ tiết LAM cobalt vẽ tay, đường VÀNG KIM kintsugi. Chữ (template.css) xanh
 * lam đậm #16285a → nệm sau chữ là màu sứ sáng rgba(246, 247, 250, …), không phải nệm tối.
 *
 * Nền (dựng sẵn trong layout — BA "bức sứ" khác nhau, xoay vòng theo cảnh): mặt sứ trắng hơi ngả xanh ở mép → hoạ tiết
 * lam ở hai bên / bốn góc (hoa mẫu đơn nhiều lớp cánh, dây lá cuộn xoắn, mây như ý, sóng vảy cá) vẽ bằng nét viền đậm +
 * lớp men loang (bản nhoè nằm dưới bản sắc + mặt nạ nhiễu cho màu lam đậm nhạt không đều) → viền hoạ tiết ở mép (hồi văn /
 * cánh sen như ý / dải sóng cuộn, mỗi bức một kiểu) → vài đường kintsugi vàng mảnh (đúng những vết nứt của lần vỡ tạo ra
 * bức đó, chỉ ở ngoài vùng chữ). Bức 0: mẫu đơn hai góc chéo + dây lá hai bên + mây trên + sóng dưới; bức 1: dải sóng
 * lớn kín chân + mây kín đỉnh + cành mẫu đơn hai bên; bức 2: bốn huy chương tròn có hoa ở bốn góc + dây lá trên dưới + mây.
 * Vẽ mỗi khung: hai vệt bóng men cong trượt chậm qua mặt sứ; ánh kim chạy dọc các đường vàng (mỗi đường một nhịp).
 *
 * CHUYỂN CẢNH = "VỠ VÀ GẮN VÀNG" — khoảnh khắc tráng lệ: từ một điểm gần giữa màn, vết rạn toả nhanh khắp mặt sứ (tia
 * phóng xạ + vòng đồng tâm, mép răng cưa), cả mặt sứ VỠ thành ~60 mảnh lớn nhấc lên, dạt ra, xoay, LẬT MẶT (lộ cạnh sứ,
 * đổ bóng) trên một lòng VÀNG LỎNG rực đang lộ ra qua các khe; mỗi mảnh lật xong mang hoạ tiết của bức sứ MỚI rồi hạ về
 * chỗ cũ; vàng lỏng bị ép vào mọi khe, chảy dọc từng đường nứt thành mạng kintsugi rực sáng, loé một vòng ánh vàng, rồi
 * dịu xuống thành đường vàng mảnh (rồi chỉ còn vài đường đã nướng sẵn trong bức mới).
 * Nhịp gốc (viết theo DROP = 1.4, effect-2d làm chậm CHAM = 1.5 lần): nứt 0 → NUT = 0.3; mảnh gần tâm nhấc từ ~0.18,
 * mảnh xa nhất hạ xong ~1.05; vàng chảy theo từng khe ngay lúc mảnh hai bên hạ xong (~0.6 → 1.1), loé rồi tắt dần;
 * vùng chữ: mảnh hạ xong ≤ ~0.9, vàng trong vùng chữ tắt hẳn trước 1.0; mạng vàng ngoài vùng chữ mờ hết ở HET = 2.8.
 * Cách vẽ (mỗi khung, mỗi mốc): mặt cũ → mảnh đã hạ (gom một clip, một drawImage mặt mới) → lòng vàng ở chỗ các mảnh
 * đang bay bỏ trống → vết nứt trên mảnh chưa nhấc → từng mảnh đang bay (bóng → cạnh → mặt cũ/mới theo chiều lật → sáng
 * tối theo góc lật → viền) → đường vàng → loé tâm + vụn sứ + quầng vàng.
 * Mốc sát nhau: vẽ CHỒNG theo thứ tự như hoang-hon-sao. Mốc sau lấy ẢNH CHỤP canvas hiện tại (s.tam) làm "mặt cũ" —
 * nên mảnh của mốc sau mang theo nguyên hình đang chuyển động của mốc trước, không nhảy hình.
 * ⚠️ Mặt cũ / mặt mới đổi nhau đúng lúc mảnh LẬT NGHIÊNG HẲN (bề ngang ≈ 0) — không thấy chớp.
 * ⚠️ Vòng ngoài cùng VONG[7] = 1.25·D (D = khoảng cách từ tâm vỡ tới góc xa nhất): lưới mảnh phải phủ kín khung kể cả
 *    khi vòng bị răng cưa thụt vào, không thì chỗ hở cứ giữ mặt cũ rồi nhảy khi mốc kết thúc.
 * ⚠️ Vòng răng cưa là hàm của góc (nội suy tuyến tính trên lưới NJ góc) → hai mảnh kề nhau lấy cùng một đường biên.
 * ⚠️ Đường vàng nướng sẵn trong bức k chính là các vết nứt của kiểu vỡ k (kiểu vỡ đi kèm bức đích) → lúc lớp vàng
 *    phủ tắt dần, đường nướng sẵn nằm ngay dưới — không lệch.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;       // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var NUT = 0.3;        // vết rạn toả hết khung
  var HET = 2.8;        // mạng vàng tạm mờ hết — mốc thôi được vẽ
  var VONG = [0, 0.085, 0.19, 0.32, 0.47, 0.64, 0.84, 1.25]; // bán kính các vòng nứt (phần D)
  var NAN = [5, 7, 9, 11, 13, 15, 17];                       // số tia nứt trong từng dải
  var NJ = 120;         // lưới góc của răng cưa vòng
  var SO_BUC = 3;
  /* Tâm vỡ của 3 kiểu (phần w, h): [ngang, dọc][kiểu] */
  var TAM_VO = [
    [[0.43, 0.45], [0.58, 0.42], [0.5, 0.56]],
    [[0.44, 0.45], [0.57, 0.53], [0.48, 0.58]]
  ];
  var LAM_DAM = '#173483';
  var LAM = '#2b56ad';
  var SU = '#f5f7fa';

  /* ───────────────────────── tiện ích vẽ ───────────────────────── */

  function vungChu(s, x, y) {
    var hx = s.portrait ? 0.42 : 0.3;
    var hy = s.portrait ? 0.22 : 0.28;
    var m = Math.max(Math.abs(x / s.w - 0.5) / hx, Math.abs(y / s.h - 0.5) / hy);
    return 1 - E.smooth((m - 0.85) / 0.4);
  }

  function bez(a, b, c, d, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      var g = 1 - f;
      out.push([
        g * g * g * a[0] + 3 * g * g * f * b[0] + 3 * g * f * f * c[0] + f * f * f * d[0],
        g * g * g * a[1] + 3 * g * g * f * b[1] + 3 * g * f * f * c[1] + f * f * f * d[1]
      ]);
    }
    return out;
  }

  /** Nét cọ: dải tô có bề dày w0 thuôn hai đầu (kieu 'cuoi' = thuôn dần về cuối). */
  function netCo(g, pts, w0, kieu) {
    var n = pts.length;
    var L = [];
    var R = [];
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)];
      var b = pts[Math.min(n - 1, i + 1)];
      var tx = b[0] - a[0];
      var ty = b[1] - a[1];
      var l = Math.hypot(tx, ty) || 1;
      var f = i / (n - 1);
      var ww = kieu === 'cuoi' ? w0 * (1 - 0.92 * f) * Math.min(1, f * 8 + 0.35)
        : w0 * Math.pow(Math.sin(Math.PI * (0.05 + 0.9 * f)), 0.6);
      L.push([pts[i][0] - ty / l * ww / 2, pts[i][1] + tx / l * ww / 2]);
      R.push([pts[i][0] + ty / l * ww / 2, pts[i][1] - tx / l * ww / 2]);
    }
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
    for (i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    g.fill();
  }

  function la(g, x, y, ang, len, wid) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.7, -wid * 0.8, len, 0);
    g.bezierCurveTo(len * 0.7, wid * 0.7, len * 0.25, wid * 0.9, 0, 0);
    g.fillStyle = SU;
    g.fill();
    var gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, 'rgba(20, 48, 132, .9)');
    gr.addColorStop(0.6, 'rgba(40, 82, 170, .62)');
    gr.addColorStop(1, 'rgba(80, 125, 205, .35)');
    g.fillStyle = gr;
    g.fill();
    g.lineWidth = Math.max(0.8, len * 0.035);
    g.strokeStyle = LAM_DAM;
    g.stroke();
    // gân giữa chừa trắng (lối vẽ men lam: gân là nét để trắng)
    g.beginPath();
    g.moveTo(len * 0.06, 0);
    g.quadraticCurveTo(len * 0.5, -wid * 0.18, len * 0.9, 0);
    g.lineWidth = Math.max(0.6, len * 0.028);
    g.strokeStyle = 'rgba(240, 244, 252, .8)';
    g.stroke();
    g.restore();
  }

  function canhHoa(g, a, r0, rL, wa) {
    g.beginPath();
    g.moveTo(Math.cos(a - wa * 0.2) * r0, Math.sin(a - wa * 0.2) * r0);
    var n = 30;
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      var ph = a - wa / 2 + wa * f;
      var rr = rL * (0.78 + 0.22 * Math.sin(f * Math.PI)) * (0.9 + 0.1 * Math.abs(Math.sin(f * Math.PI * 3)));
      g.lineTo(Math.cos(ph) * rr, Math.sin(ph) * rr);
    }
    g.lineTo(Math.cos(a + wa * 0.2) * r0, Math.sin(a + wa * 0.2) * r0);
    g.closePath();
  }

  /** Hoa mẫu đơn: lá quanh, ba lớp cánh viền răng (men đậm ở gốc, nhạt ra mép), nhị giữa. */
  function mauDon(g, x, y, R, rot, rnd) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    var i;
    var nl = 5;
    for (i = 0; i < nl; i++) {
      var al = i * TAU / nl + (rnd() - 0.5) * 0.5;
      la(g, Math.cos(al) * R * 0.55, Math.sin(al) * R * 0.55, al + (rnd() - 0.5) * 0.4, R * (0.85 + rnd() * 0.3), R * 0.34);
    }
    var lop = [[8, 1, 0.1], [7, 0.74, 0.55], [5, 0.48, 1.1]];
    for (var L = 0; L < lop.length; L++) {
      var n = lop[L][0];
      var rL = R * lop[L][1];
      var wa = TAU / n * 1.25;
      for (i = 0; i < n; i++) {
        var a = i * TAU / n + lop[L][2] + (rnd() - 0.5) * 0.25;
        canhHoa(g, a, R * 0.08, rL, wa);
        g.fillStyle = SU;
        g.fill();
        var gr = g.createRadialGradient(0, 0, R * 0.05, 0, 0, rL);
        gr.addColorStop(0, 'rgba(18, 44, 128, .92)');
        gr.addColorStop(0.5, 'rgba(42, 86, 176, .58)');
        gr.addColorStop(1, 'rgba(96, 140, 212, .16)');
        g.fillStyle = gr;
        g.fill();
        g.lineWidth = Math.max(0.8, R * 0.022);
        g.strokeStyle = LAM_DAM;
        g.stroke();
        g.beginPath();
        for (var v = -1; v <= 1; v++) {
          var av = a + v * wa * 0.18;
          g.moveTo(Math.cos(av) * R * 0.12, Math.sin(av) * R * 0.12);
          g.lineTo(Math.cos(av) * rL * 0.7, Math.sin(av) * rL * 0.7);
        }
        g.lineWidth = Math.max(0.5, R * 0.011);
        g.strokeStyle = 'rgba(16, 40, 110, .55)';
        g.stroke();
      }
    }
    g.beginPath();
    g.arc(0, 0, R * 0.15, 0, TAU);
    g.fillStyle = LAM_DAM;
    g.fill();
    g.fillStyle = 'rgba(236, 241, 250, .9)';
    for (i = 0; i < 12; i++) {
      var as = i * TAU / 12;
      g.beginPath();
      g.arc(Math.cos(as) * R * 0.1, Math.sin(as) * R * 0.1, Math.max(0.6, R * 0.022), 0, TAU);
      g.fill();
    }
    g.restore();
  }

  /** Mây như ý: vài cuộn tròn có xoắn ốc bên trong + đuôi mây thuôn. */
  function may(g, x, y, S, rot, lat) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(lat ? -1 : 1, 1);
    g.fillStyle = 'rgba(64, 108, 192, .4)';
    netCo(g, bez([S * 0.2, S * 0.1], [S * 1.2, S * 0.5], [S * 1.9, -S * 0.25], [S * 2.9, S * 0.1], 26), S * 0.36, 'cuoi');
    g.strokeStyle = LAM_DAM;
    g.lineWidth = Math.max(0.7, S * 0.045);
    var dd = bez([S * 0.2, S * 0.28], [S * 1.2, S * 0.62], [S * 1.9, -S * 0.1], [S * 2.7, S * 0.2], 26);
    g.beginPath();
    g.moveTo(dd[0][0], dd[0][1]);
    for (var i = 1; i < dd.length; i++) g.lineTo(dd[i][0], dd[i][1]);
    g.stroke();
    var cuon = [[S * 0.75, -S * 0.35, 0.42], [-S * 0.1, -S * 0.5, 0.55], [S * 0.25, S * 0.1, 0.48], [-S * 0.75, S * 0.05, 0.38]];
    for (var k = 0; k < cuon.length; k++) {
      var cx = cuon[k][0];
      var cy = cuon[k][1];
      var r = cuon[k][2] * S;
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fillStyle = SU;
      g.fill();
      g.fillStyle = 'rgba(70, 118, 200, .32)';
      g.fill();
      g.lineWidth = Math.max(0.8, S * 0.055);
      g.strokeStyle = LAM_DAM;
      g.stroke();
      g.beginPath();
      var n = 40;
      for (var j = 0; j <= n; j++) {
        var th = j / n * TAU * 1.55;
        var rr = r * (0.08 + 0.7 * j / n);
        var px = cx + Math.cos(th + k) * rr;
        var py = cy + Math.sin(th + k) * rr;
        if (j) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.lineWidth = Math.max(0.7, S * 0.045);
      g.strokeStyle = LAM;
      g.stroke();
    }
    g.restore();
  }

  /** Dây lá cuộn: thân cong xoắn ốc vào trong, lá so le, tua cuốn nhỏ, nụ ở đầu. */
  function day(g, x, y, S, rot, lat, rnd) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(lat ? -1 : 1, 1);
    var pts = [];
    var n = 70;
    var TH = TAU * 1.15;
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      var th = f * TH;
      var r = S * (1.25 - 1.0 * Math.pow(f, 0.8));
      pts.push([Math.cos(th - Math.PI) * r + S * 1.25 - S * 1.25 * (1 - f) * 0.9, Math.sin(th - Math.PI) * r * 0.85]);
    }
    g.fillStyle = LAM_DAM;
    netCo(g, pts, S * 0.11, 'cuoi');
    var ben = 1;
    for (i = 3; i < n - 5; i += 4) {
      var p = pts[i];
      var q = pts[i + 1];
      var tg = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var to = 1 - i / n * 0.6;
      la(g, p[0], p[1], tg + ben * (0.8 + rnd() * 0.35), S * 0.42 * to, S * 0.17 * to);
      if (i % 12 === 7) {
        g.beginPath();
        var tx = p[0];
        var ty = p[1];
        for (var j = 0; j <= 16; j++) {
          var a = tg - ben * (0.6 + j / 16 * 4.2);
          var rr = S * 0.16 * to * (1 - j / 20);
          var px = tx + Math.cos(a) * rr + Math.cos(tg - ben * 0.6) * S * 0.12 * to;
          var py = ty + Math.sin(a) * rr + Math.sin(tg - ben * 0.6) * S * 0.12 * to;
          if (j) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
        g.lineWidth = Math.max(0.6, S * 0.022);
        g.strokeStyle = LAM;
        g.stroke();
      }
      ben = -ben;
    }
    var cuoi = pts[n];
    g.beginPath();
    g.arc(cuoi[0], cuoi[1], S * 0.1, 0, TAU);
    g.fillStyle = LAM;
    g.fill();
    g.restore();
  }

  /** Sóng vảy cá (seigaiha): các hàng vảy tròn đồng tâm chồng nhau, hàng gần đè hàng xa. */
  function song(g, x0, x1, y0, A, rows) {
    for (var j = rows - 1; j >= 0; j--) {
      var y = y0 - j * A * 0.52;
      var lech = (j % 2) * A;
      for (var x = x0 - A * 2 + lech; x < x1 + A * 2; x += A * 2) {
        g.beginPath();
        g.arc(x, y, A, 0, TAU);
        g.fillStyle = SU;
        g.fill();
        var vv = [1, 0.8, 0.6, 0.4, 0.2];
        for (var k = 0; k < vv.length; k++) {
          g.beginPath();
          g.arc(x, y, A * vv[k], Math.PI, 0);
          if (k === 1 || k === 3) {
            g.fillStyle = k === 1 ? 'rgba(54, 98, 186, .34)' : 'rgba(54, 98, 186, .24)';
            g.fill();
          }
          g.lineWidth = Math.max(0.7, A * (k ? 0.045 : 0.07));
          g.strokeStyle = LAM_DAM;
          g.stroke();
        }
      }
    }
  }

  /** Huy chương tròn: hai vòng viền, vành chấm, mẫu đơn nhỏ bên trong. */
  function huyChuong(g, x, y, R, rnd) {
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.fillStyle = 'rgba(72, 116, 198, .16)';
    g.fill();
    g.lineWidth = Math.max(1, R * 0.06);
    g.strokeStyle = LAM_DAM;
    g.stroke();
    g.beginPath();
    g.arc(x, y, R * 0.84, 0, TAU);
    g.lineWidth = Math.max(0.7, R * 0.02);
    g.stroke();
    g.fillStyle = LAM;
    for (var i = 0; i < 28; i++) {
      var a = i * TAU / 28;
      g.beginPath();
      g.arc(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92, Math.max(0.6, R * 0.03), 0, TAU);
      g.fill();
    }
    mauDon(g, x, y, R * 0.56, rnd() * TAU, rnd);
  }

  /* Viền mép: vạch đậm ngoài + vạch mảnh trong, dải hoạ tiết ở giữa (0 hồi văn, 1 cánh như ý, 2 sóng cuộn). */
  function vien(g, W, H, U, kieu) {
    var m = U * 1.5;
    var bt = U * 2.7;
    g.strokeStyle = LAM_DAM;
    g.lineWidth = U * 0.45;
    g.strokeRect(m, m, W - 2 * m, H - 2 * m);
    g.lineWidth = U * 0.16;
    g.strokeRect(m + bt, m + bt, W - 2 * (m + bt), H - 2 * (m + bt));
    g.lineWidth = U * 0.1;
    g.strokeRect(m + bt + U * 0.55, m + bt + U * 0.55, W - 2 * (m + bt + U * 0.55), H - 2 * (m + bt + U * 0.55));
    var sides = [
      [m + bt, m, 1, 0, 0, 1, W - 2 * (m + bt)],
      [W - m, m + bt, 0, 1, -1, 0, H - 2 * (m + bt)],
      [W - m - bt, H - m, -1, 0, 0, -1, W - 2 * (m + bt)],
      [m, H - m - bt, 0, -1, 1, 0, H - 2 * (m + bt)]
    ];
    for (var si = 0; si < 4; si++) {
      var sd = sides[si];
      g.save();
      g.transform(sd[2], sd[3], sd[4], sd[5], sd[0], sd[1]);
      var len = sd[6];
      var p = bt * (kieu === 0 ? 1.15 : kieu === 1 ? 1.5 : 1.9);
      var so = Math.max(1, Math.floor(len / p));
      var bu = (len - so * p) / 2;
      g.lineWidth = U * 0.2;
      g.strokeStyle = LAM_DAM;
      g.fillStyle = 'rgba(52, 96, 184, .34)';
      for (var k = 0; k < so; k++) {
        var x0 = bu + k * p;
        g.beginPath();
        if (kieu === 0) {
          // hồi văn
          var a = p * 0.82;
          var c = bt;
          var pts = [[0, 0.85], [0, 0.15], [0.86, 0.15], [0.86, 0.7], [0.3, 0.7], [0.3, 0.42], [0.6, 0.42]];
          for (var q = 0; q < pts.length; q++) {
            var px = x0 + p * 0.09 + pts[q][0] * a;
            var py = pts[q][1] * c;
            if (q) g.lineTo(px, py);
            else g.moveTo(px, py);
          }
          g.stroke();
        } else if (kieu === 1) {
          // cánh như ý: vòm ba thuỳ, tô men nhạt, chấm giữa
          var cx = x0 + p / 2;
          g.moveTo(x0 + p * 0.06, bt * 0.15);
          g.bezierCurveTo(x0 + p * 0.06, bt * 0.75, cx - p * 0.25, bt * 0.6, cx, bt * 0.9);
          g.bezierCurveTo(cx + p * 0.25, bt * 0.6, x0 + p * 0.94, bt * 0.75, x0 + p * 0.94, bt * 0.15);
          g.closePath();
          g.fill();
          g.stroke();
          g.beginPath();
          g.arc(cx, bt * 0.42, bt * 0.11, 0, TAU);
          g.fillStyle = LAM_DAM;
          g.fill();
          g.fillStyle = 'rgba(52, 96, 184, .34)';
        } else {
          // sóng cuộn: nhịp sin + xoắn ở đỉnh
          for (var j = 0; j <= 20; j++) {
            var f = j / 20;
            var xx = x0 + f * p;
            var yy = bt * (0.55 + 0.25 * Math.sin(f * TAU));
            if (j) g.lineTo(xx, yy);
            else g.moveTo(xx, yy);
          }
          g.stroke();
          g.beginPath();
          var ccx = x0 + p * 0.25;
          var ccy = bt * 0.5;
          for (j = 0; j <= 18; j++) {
            var th = -Math.PI / 2 - j / 18 * TAU * 0.9;
            var rr = bt * 0.26 * (1 - j / 24);
            if (j) g.lineTo(ccx + Math.cos(th) * rr, ccy + Math.sin(th) * rr);
            else g.moveTo(ccx + Math.cos(th) * rr, ccy + Math.sin(th) * rr);
          }
          g.stroke();
        }
      }
      g.restore();
    }
    // bốn góc: ô vuông tô men + hoa thị nhỏ
    var gc = [[m, m], [W - m - bt, m], [m, H - m - bt], [W - m - bt, H - m - bt]];
    for (var gi = 0; gi < 4; gi++) {
      var X = gc[gi][0];
      var Y = gc[gi][1];
      g.fillStyle = 'rgba(40, 80, 170, .55)';
      g.fillRect(X, Y, bt, bt);
      g.lineWidth = U * 0.18;
      g.strokeStyle = LAM_DAM;
      g.strokeRect(X, Y, bt, bt);
      g.fillStyle = SU;
      for (var h4 = 0; h4 < 4; h4++) {
        var ah = h4 * TAU / 4 + Math.PI / 4;
        g.beginPath();
        g.arc(X + bt / 2 + Math.cos(ah) * bt * 0.2, Y + bt / 2 + Math.sin(ah) * bt * 0.2, bt * 0.13, 0, TAU);
        g.fill();
      }
      g.fillStyle = LAM_DAM;
      g.beginPath();
      g.arc(X + bt / 2, Y + bt / 2, bt * 0.1, 0, TAU);
      g.fill();
    }
  }

  /* Bố cục hoạ tiết từng bức: [loại, x, y (phần w, h), cỡ (đơn vị u), góc, lật] */
  function boCuc(k, doc) {
    var P = Math.PI;
    if (!doc) {
      if (k === 0) return [
        ['song', 0.25, 0.75, 0.975, 3.4, 4],
        ['day', 0.045, 0.66, 12, -1.35, 0], ['day', 0.955, 0.36, 12, 1.8, 1],
        ['may', 0.3, 0.115, 4, 0, 0], ['may', 0.62, 0.095, 3.4, 0.08, 1], ['may', 0.82, 0.16, 3, -0.1, 0],
        ['hoa', 0.095, 0.21, 10.5, 0.3], ['hoa', 0.905, 0.79, 11.5, 2.1], ['hoa', 0.12, 0.86, 6.5, 1.0],
        ['hoa', 0.87, 0.14, 5.5, 0.6]
      ];
      if (k === 1) return [
        ['may', 0.1, 0.12, 4.4, 0, 0], ['may', 0.36, 0.085, 3.6, 0.05, 1], ['may', 0.63, 0.105, 4, 0, 0], ['may', 0.9, 0.14, 4.2, 0, 1],
        ['day', 0.06, 0.3, 9, 0.5, 0], ['day', 0.94, 0.7, 9, P + 0.5, 0],
        ['hoa', 0.085, 0.53, 9.5, 0.6], ['hoa', 0.915, 0.47, 9.5, 2.4],
        ['song', -0.05, 1.05, 0.995, 4.1, 5]
      ];
      return [
        ['day', 0.31, 0.08, 7, 0.05, 0], ['day', 0.69, 0.08, 7, -0.05, 1],
        ['day', 0.31, 0.92, 7, Math.PI + 0.05, 0], ['day', 0.69, 0.92, 7, Math.PI - 0.05, 1],
        ['may', 0.055, 0.5, 3.4, P / 2, 0], ['may', 0.945, 0.5, 3.4, -P / 2, 0],
        ['huy', 0.09, 0.17, 10], ['huy', 0.91, 0.17, 10], ['huy', 0.09, 0.83, 10], ['huy', 0.91, 0.83, 10],
        ['hoa', 0.5, 0.065, 4.2, 0.2], ['hoa', 0.5, 0.935, 4.2, 1.3]
      ];
    }
    if (k === 0) return [
      ['song', -0.05, 1.05, 0.995, 3, 3],
      ['day', 0.64, 0.085, 10, 0.15, 1], ['day', 0.36, 0.915, 10, P + 0.15, 1],
      ['may', 0.76, 0.21, 3.4, 0, 0], ['may', 0.18, 0.79, 3.2, 0, 1], ['may', 0.5, 0.05, 2.8, 0, 1],
      ['hoa', 0.2, 0.13, 11, 0.4], ['hoa', 0.8, 0.86, 11.5, 2.2], ['hoa', 0.86, 0.06, 5, 0.6]
    ];
    if (k === 1) return [
      ['may', 0.16, 0.07, 3.8, 0, 0], ['may', 0.55, 0.05, 3.2, 0.05, 1], ['may', 0.8, 0.14, 3.8, 0, 1], ['may', 0.32, 0.2, 3, 0, 0],
      ['day', 0.62, 0.79, 9, -0.3, 0], ['day', 0.42, 0.2, 8, Math.PI - 0.2, 1],
      ['song', -0.05, 1.05, 0.997, 4.2, 6],
      ['hoa', 0.16, 0.2, 11.5, 0.6], ['hoa', 0.84, 0.8, 11, 2.4], ['hoa', 0.86, 0.26, 5.5, 1.2], ['hoa', 0.14, 0.82, 5.5, 0.2]
    ];
    return [
      ['huy', 0.2, 0.12, 10], ['huy', 0.8, 0.12, 10], ['huy', 0.2, 0.88, 10], ['huy', 0.8, 0.88, 10],
      ['day', 0.5, 0.2, 7, 0, 0], ['day', 0.5, 0.8, 7, P, 0],
      ['may', 0.5, 0.06, 3, 0, 0], ['may', 0.5, 0.94, 3, P, 0],
      ['hoa', 0.07, 0.5, 3.6, 0], ['hoa', 0.93, 0.5, 3.6, 1]
    ];
  }

  /* ───────────────────────── lưới mảnh vỡ ───────────────────────── */

  function buildVo(s, k) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var rand = s.rand;
    var go = TAM_VO[s.portrait ? 1 : 0][k];
    var ox = go[0] * w;
    var oy = go[1] * h;
    var D = Math.max(Math.hypot(ox, oy), Math.hypot(w - ox, oy), Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy));
    var NR = VONG.length;
    var P1 = [];
    var P2 = [];
    var r;
    for (r = 0; r < NR; r++) {
      P1.push(rand() * TAU);
      P2.push(rand() * TAU);
    }
    function banKinh(rr, th) {
      var x = (th / TAU) * NJ;
      x = ((x % NJ) + NJ) % NJ;
      var i0 = Math.floor(x);
      var f = x - i0;
      var j = E.lerp(E.hash2(k * 977 + rr * 31 + 5, i0), E.hash2(k * 977 + rr * 31 + 5, (i0 + 1) % NJ), f) - 0.5;
      return VONG[rr] * D * (1 + 0.055 * Math.sin(th * 3 + P1[rr]) + 0.035 * Math.sin(th * 5 + P2[rr])) + j * u * 1.8;
    }
    function diem(rr, th) {
      if (rr === 0) return [ox, oy];
      var R = banKinh(rr, th);
      return [ox + Math.cos(th) * R, oy + Math.sin(th) * R];
    }
    function den(p) {
      return NUT * Math.pow(Math.min(1.3, Math.hypot(p[0] - ox, p[1] - oy) / D), 0.85);
    }
    function cung(rr, a, b) {
      var out = [diem(rr, a)];
      var st = TAU / NJ;
      var g;
      if (b > a) {
        for (g = Math.floor(a / st) + 1; g * st < b; g++) out.push(diem(rr, g * st));
      } else {
        for (g = Math.ceil(a / st) - 1; g * st > b; g--) out.push(diem(rr, g * st));
      }
      out.push(diem(rr, b));
      return out;
    }
    function ngoai(pts, bien) {
      var x0 = Infinity;
      var y0 = Infinity;
      var x1 = -Infinity;
      var y1 = -Infinity;
      for (var i = 0; i < pts.length; i++) {
        x0 = Math.min(x0, pts[i][0]);
        x1 = Math.max(x1, pts[i][0]);
        y0 = Math.min(y0, pts[i][1]);
        y1 = Math.max(y1, pts[i][1]);
      }
      return { x0: x0, y0: y0, x1: x1, y1: y1, ra: x1 < -bien || x0 > w + bien || y1 < -bien || y0 > h + bien };
    }
    function phang(pts) {
      var a = [];
      for (var i = 0; i < pts.length; i++) a.push(pts[i][0], pts[i][1]);
      return a;
    }

    // tia nứt từng dải
    var nan = [];
    var b;
    var m;
    for (b = 0; b < NR - 1; b++) {
      var M = NAN[b];
      var off = rand() * TAU;
      var L = [];
      for (m = 0; m < M; m++) {
        var t1 = off + (m + (rand() - 0.5) * 0.5) * TAU / M;
        var t2 = t1 + (rand() - 0.5) * 0.35 * TAU / M;
        var A = diem(b, t1);
        var B = diem(b + 1, t2);
        var pts = [A];
        var n = b > 3 ? 6 : 4;
        var dx = B[0] - A[0];
        var dy = B[1] - A[1];
        var len = Math.hypot(dx, dy) || 1;
        for (var q = 1; q < n; q++) {
          var f = q / n;
          var o = (rand() - 0.5) * len * 0.12;
          pts.push([A[0] + dx * f - dy / len * o, A[1] + dy * f + dx / len * o]);
        }
        pts.push(B);
        var jj = 1 + (rand() - 0.5) * 0.2;
        L.push({ t1: t1, t2: t2, pts: pts, ar: pts.map(function (p) { return den(p) * jj; }) });
      }
      nan.push(L);
    }

    // mảnh
    var cells = [];
    var oCell = [];
    for (b = 0; b < NR - 1; b++) {
      var Mb = NAN[b];
      var hang = [];
      for (m = 0; m < Mb; m++) {
        var s1 = nan[b][m];
        var s2 = nan[b][(m + 1) % Mb];
        var t1b = s2.t1;
        var t2b = s2.t2;
        if (m + 1 === Mb) {
          t1b += TAU;
          t2b += TAU;
        }
        var poly = s1.pts.slice();
        poly = poly.concat(cung(b + 1, s1.t2, t2b).slice(1, -1));
        poly = poly.concat(s2.pts.slice().reverse());
        if (b > 0) poly = poly.concat(cung(b, t1b, s1.t1).slice(1, -1));
        var bb = ngoai(poly, u * 2);
        if (bb.ra) {
          hang.push(null);
          continue;
        }
        var cx = 0;
        var cy = 0;
        for (var pi = 0; pi < poly.length; pi++) {
          cx += poly[pi][0];
          cy += poly[pi][1];
        }
        cx /= poly.length;
        cy /= poly.length;
        var aMax = Math.max(s1.ar[s1.ar.length - 1], s2.ar[s2.ar.length - 1]) + 0.05;
        var dn = Math.min(1, Math.hypot(cx - ox, cy - oy) / D);
        var S0 = 0.1 + aMax * 0.85 + rand() * 0.04;
        var dur = 0.5 + rand() * 0.06 + 0.1 * dn;
        var ddx = cx - ox;
        var ddy = cy - oy;
        var dl = Math.hypot(ddx, ddy) || 1;
        var c = {
          pts: phang(poly), cx: cx, cy: cy, bx: bb.x0 - 2, by: bb.y0 - 2, bw: bb.x1 - bb.x0 + 4, bh: bb.y1 - bb.y0 + 4,
          S: S0, dur: dur, Ld: S0 + dur, ax: rand() * Math.PI, rot: (rand() - 0.5) * 0.34,
          dx: ddx / dl, dy: ddy / dl, lift: 1.4 + rand() * 1.6 + dn * 1.2, cz: vungChu(s, cx, cy), tau: 0, hh: 0
        };
        hang.push(c);
        cells.push(c);
      }
      oCell.push(hang);
    }

    function timO(band, key, ang) {
      var Lb = nan[band];
      var Mm = Lb.length;
      for (var i = 0; i < Mm; i++) {
        var d = ((ang - Lb[i][key]) % TAU + TAU) % TAU;
        var nx = ((Lb[(i + 1) % Mm][key] - Lb[i][key]) % TAU + TAU) % TAU;
        if (Mm === 1 || d < nx) return oCell[band][i];
      }
      return null;
    }

    // đường nứt (cạnh chung giữa hai mảnh)
    var edges = [];
    function themCanh(pts, ar, cA, cB) {
      if (!cA && !cB) return;
      var bb = ngoai(pts, u);
      if (bb.ra) return;
      var Lx = Math.max(cA ? cA.Ld : 0, cB ? cB.Ld : 0);
      var aMin = Math.min.apply(null, ar);
      var gs = ar.map(function (a) { return Lx - 0.07 + (a - aMin) * 1.1; });
      var mid = pts[Math.floor(pts.length / 2)];
      edges.push({ pts: phang(pts), ar: ar, aMin: aMin, gs: gs, L: Lx, A: cA, B: cB, cz: vungChu(s, mid[0], mid[1]), rest: false });
    }
    for (b = 0; b < NR - 1; b++) {
      var Mc = NAN[b];
      for (m = 0; m < Mc; m++) themCanh(nan[b][m].pts, nan[b][m].ar, oCell[b][(m - 1 + Mc) % Mc], oCell[b][m]);
    }
    for (r = 1; r < NR - 1; r++) {
      var dinh = [];
      nan[r - 1].forEach(function (sp) { dinh.push({ a: ((sp.t2 % TAU) + TAU) % TAU, t: sp.ar[sp.ar.length - 1] }); });
      nan[r].forEach(function (sp) { dinh.push({ a: ((sp.t1 % TAU) + TAU) % TAU, t: sp.ar[0] }); });
      dinh.sort(function (x, y) { return x.a - y.a; });
      var cc = NUT * 0.8 / D;
      for (var di = 0; di < dinh.length; di++) {
        var va = dinh[di];
        var vb = dinh[(di + 1) % dinh.length];
        var aa = va.a;
        var ab = vb.a + (di + 1 === dinh.length ? TAU : 0);
        if (ab - aa < 1e-4) continue;
        var cp = cung(r, aa, ab);
        var cum = [0];
        for (var ci = 1; ci < cp.length; ci++) cum.push(cum[ci - 1] + Math.hypot(cp[ci][0] - cp[ci - 1][0], cp[ci][1] - cp[ci - 1][1]));
        var tot = cum[cum.length - 1];
        var ar2 = cum.map(function (sL) { return Math.min(va.t + cc * sL, vb.t + cc * (tot - sL)) + 0.02; });
        var am = (aa + ab) / 2;
        themCanh(cp, ar2, timO(r - 1, 't2', am), timO(r, 't1', am));
      }
    }

    // vài mảnh "đã vá vàng" ở ngoài vùng chữ → đường vàng nướng sẵn trong bức đích
    var vaso = 0;
    var chon = [];
    for (var cI = 0; cI < cells.length; cI++) {
      var ce = cells[cI];
      if (ce.cz > 0.02 || ce.cx < 0 || ce.cx > w || ce.cy < 0 || ce.cy > h) continue;
      if (ce.bw * ce.bh < w * h * 0.05 && rand() < 0.35 && vaso < 4) {
        chon.push(ce);
        vaso++;
      }
    }
    var rest = [];
    edges.forEach(function (e) {
      if (e.cz > 0.3) return;
      if (chon.indexOf(e.A) >= 0 || chon.indexOf(e.B) >= 0) {
        e.rest = true;
        var cum2 = [0];
        for (var i = 2; i < e.pts.length; i += 2) {
          cum2.push(cum2[cum2.length - 1] + Math.hypot(e.pts[i] - e.pts[i - 2], e.pts[i + 1] - e.pts[i - 1]));
        }
        rest.push({ pts: e.pts, cum: cum2 });
      }
    });

    var LdMax = 0;
    var Lmin = Infinity;
    cells.forEach(function (c2) { LdMax = Math.max(LdMax, c2.Ld); });
    edges.forEach(function (e) { Lmin = Math.min(Lmin, e.L); });

    var day2 = 0.55 + s.density * 0.75;
    var vun = [];
    for (var vi = 0; vi < Math.round(26 * day2); vi++) {
      var av = rand() * TAU;
      vun.push({ c: Math.cos(av), s: Math.sin(av), v: 40 + rand() * 70, r: 0.35 + rand() * 0.8, sp: (rand() - 0.5) * 18, ph: rand() * TAU });
    }
    return { ox: ox, oy: oy, D: D, cells: cells, edges: edges, rest: rest, LdMax: LdMax, Lmin: Lmin, vun: vun };
  }

  /* ───────────────────────── các lớp dựng sẵn ───────────────────────── */

  function nhieuNho(W, H, seed, lo, hi) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    for (var j = 0; j < H; j++) {
      for (var i = 0; i < W; i++) {
        var v = (E.hash2(i + seed * 131, j) * 0.6 + E.hash2((i >> 1) + seed * 57, (j >> 1) + 999) * 0.4);
        var p = (j * W + i) * 4;
        img.data[p] = img.data[p + 1] = img.data[p + 2] = 255;
        img.data[p + 3] = Math.round((lo + (hi - lo) * v) * 255);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function buildBuc(s, k, vo) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    // mặt sứ: trắng giữa, ngả xanh men ở mép
    var nen = g.createRadialGradient(w * 0.46, h * 0.42, 0, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
    nen.addColorStop(0, '#fcfdfe');
    nen.addColorStop(0.55, '#f2f5f9');
    nen.addColorStop(1, '#dde5ef');
    g.fillStyle = nen;
    g.fillRect(0, 0, w, h);
    // men loang rất nhẹ (đốm lạnh to)
    g.globalAlpha = 0.18;
    g.globalCompositeOperation = 'multiply';
    var lm = nhieuNho(24, 14, k + 3, 0.0, 1);
    var lmc = E.makeCanvas(24, 14);
    var lg = lmc.getContext('2d');
    lg.fillStyle = '#c9d6ea';
    lg.fillRect(0, 0, 24, 14);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(lm, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(lmc, 0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;

    // hoạ tiết lam vẽ lên lớp riêng
    var mo = E.makeCanvas(w, h);
    var gm = mo.getContext('2d');
    gm.lineCap = 'round';
    gm.lineJoin = 'round';
    var rnd = E.mulberry32(91 + k * 17 + (s.portrait ? 5 : 0));
    var ds = boCuc(k, s.portrait);
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i];
      var x = d[1] * w;
      var y = d[2] * h;
      var S = d[3] * u;
      if (d[0] === 'hoa') mauDon(gm, x, y, S, d[4], rnd);
      else if (d[0] === 'may') may(gm, x, y, S, d[4], d[5]);
      else if (d[0] === 'day') day(gm, x, y, S, d[4], d[5], rnd);
      else if (d[0] === 'huy') huyChuong(gm, x, y, S, rnd);
      else if (d[0] === 'song') song(gm, d[1] * w, d[2] * w, d[3] * h, d[4] * u, d[5]);
    }
    vien(gm, w, h, u, k);
    // lam đậm nhạt không đều như men: nhân mặt nạ nhiễu
    gm.globalCompositeOperation = 'destination-in';
    gm.imageSmoothingEnabled = true;
    gm.drawImage(nhieuNho(Math.ceil(w / 14), Math.ceil(h / 14), 40 + k, 0.62, 1), 0, 0, w, h);
    gm.globalCompositeOperation = 'source-over';
    // men loang: bản nhoè nằm dưới, rồi bản sắc nét (nhoè nhẹ cho mềm)
    g.save();
    g.globalAlpha = 0.42;
    g.filter = 'blur(' + Math.max(1.5, u * 0.55).toFixed(1) + 'px)';
    g.drawImage(mo, 0, 0);
    g.globalAlpha = 0.95;
    g.filter = 'blur(' + Math.max(0.4, u * 0.06).toFixed(2) + 'px)';
    g.drawImage(mo, 0, 0);
    g.restore();

    // đường kintsugi vàng nướng sẵn — đúng các vết nứt của kiểu vỡ k
    g.lineCap = 'round';
    g.lineJoin = 'round';
    var lop = [['rgba(154, 111, 31, .9)', 0.34], ['#d6a94a', 0.2], ['rgba(255, 242, 196, .95)', 0.07]];
    for (var l = 0; l < lop.length; l++) {
      g.beginPath();
      for (var e = 0; e < vo.rest.length; e++) duong(g, vo.rest[e].pts, false);
      g.strokeStyle = lop[l][0];
      g.lineWidth = Math.max(l === 2 ? 0.6 : 1, u * lop[l][1]);
      g.stroke();
    }
    // ánh cửa sổ phản chiếu cố định trên men (góc trên trái) — rất nhẹ
    g.save();
    g.translate(w * 0.16, h * 0.16);
    g.rotate(-0.5);
    g.scale(1, 0.35);
    var ph = g.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * 0.3);
    ph.addColorStop(0, 'rgba(255, 255, 255, .45)');
    ph.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = ph;
    g.fillRect(-w, -w, w * 2, w * 2);
    g.restore();
    return c;
  }

  /** Lòng vàng lỏng lộ ra qua khe vỡ. */
  function buildLo(s) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, '#b07a22');
    lg.addColorStop(0.28, '#f0c862');
    lg.addColorStop(0.46, '#fff0b8');
    lg.addColorStop(0.62, '#e2ad44');
    lg.addColorStop(0.82, '#f6d27a');
    lg.addColorStop(1, '#a8741c');
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    // vân kim loại chảy: nhiễu kéo dãn
    var n1 = E.makeCanvas(48, 27);
    var gn = n1.getContext('2d');
    var img = gn.createImageData(48, 27);
    for (var j = 0; j < 27; j++) {
      for (var i = 0; i < 48; i++) {
        var v = E.hash2(i + 700, j * 3) * 0.7 + E.hash2(i >> 1, j + 400) * 0.3;
        var p = (j * 48 + i) * 4;
        var sang = v > 0.5;
        img.data[p] = sang ? 255 : 120;
        img.data[p + 1] = sang ? 250 : 74;
        img.data[p + 2] = sang ? 220 : 10;
        img.data[p + 3] = Math.round(Math.abs(v - 0.5) * 2 * 120);
      }
    }
    gn.putImageData(img, 0, 0);
    g.save();
    g.filter = 'blur(' + Math.max(2, s.u * 0.8).toFixed(1) + 'px)';
    g.drawImage(n1, 0, 0, w, h);
    g.restore();
    return c;
  }

  /** Vệt bóng men cong: dải trắng mềm uốn cong + một chỉ sáng sắc bên trong. */
  function buildBong(s) {
    var w = s.w;
    var h = s.h;
    var BW = Math.round(Math.max(w, h) * 0.5);
    var BH = Math.round(Math.max(w, h) * 1.2);
    var c = E.makeCanvas(BW, BH);
    var g = c.getContext('2d');
    var R = BH * 0.9;
    g.save();
    g.filter = 'blur(' + Math.round(s.u * 2.2) + 'px)';
    g.beginPath();
    g.arc(BW * 0.5 + R, BH * 0.5, R, Math.PI - 0.62, Math.PI + 0.62);
    g.lineWidth = s.u * 7;
    g.strokeStyle = 'rgba(255, 255, 255, .55)';
    g.stroke();
    g.restore();
    g.save();
    g.filter = 'blur(' + Math.max(1, Math.round(s.u * 0.3)) + 'px)';
    g.beginPath();
    g.arc(BW * 0.5 + R + s.u * 1.8, BH * 0.5, R, Math.PI - 0.5, Math.PI + 0.5);
    g.lineWidth = s.u * 0.8;
    g.strokeStyle = 'rgba(255, 255, 255, .7)';
    g.stroke();
    g.restore();
    return c;
  }

  /* ───────────────────────── vẽ mỗi khung ───────────────────────── */

  function duong(ctx, p, dong) {
    ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    if (dong !== false) ctx.closePath();
  }

  /** Đường gấp khúc hiện tới đâu theo thời điểm tới a[] của từng đỉnh (cả hai chiều). */
  function nuaDuong(ctx, p, a, q) {
    var dang = false;
    for (var i = 0; i < a.length - 1; i++) {
      var a0 = a[i];
      var a1 = a[i + 1];
      var x0 = p[2 * i];
      var y0 = p[2 * i + 1];
      var x1 = p[2 * i + 2];
      var y1 = p[2 * i + 3];
      var lo = Math.min(a0, a1);
      var hi = Math.max(a0, a1);
      if (q <= lo) {
        dang = false;
        continue;
      }
      if (q >= hi) {
        if (!dang) ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        dang = true;
        continue;
      }
      var f = (q - lo) / ((hi - lo) || 1);
      if (a0 <= a1) {
        if (!dang) ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
      } else {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x0 - x1) * f, y1 + (y0 - y1) * f);
      }
      dang = false;
    }
  }

  function bienDoi(ctx, c, tx, ty, ro, sq, sc) {
    ctx.translate(c.cx + tx, c.cy + ty);
    ctx.rotate(ro + c.ax);
    ctx.scale(sq * sc, sc);
    ctx.rotate(-c.ax);
    ctx.translate(-c.cx, -c.cy);
  }

  /** Một lần vỡ-gắn. cu = mặt cũ (veCu: có cần vẽ nó ra không — ảnh chụp canvas thì đã có sẵn). */
  function veMoc(ctx, s, P, q, cu, veCu, moi, b) {
    var u = s.u;
    var i;
    var c;
    if (q >= P.LdMax) {
      ctx.drawImage(moi, 0, 0);
    } else {
      if (veCu) ctx.drawImage(cu, 0, 0);
      var dong = [];
      var co = false;
      ctx.save();
      ctx.beginPath();
      for (i = 0; i < P.cells.length; i++) {
        c = P.cells[i];
        c.tau = (q - c.S) / c.dur;
        if (c.tau >= 1) {
          duong(ctx, c.pts);
          co = true;
        } else if (c.tau > 0) {
          c.hh = Math.sin(Math.PI * E.smooth(c.tau)) * (0.35 + 0.65 * b);
          dong.push(c);
        }
      }
      if (co) {
        ctx.clip();
        ctx.drawImage(moi, 0, 0);
      }
      ctx.restore();

      // lòng vàng ở chỗ các mảnh đang bay bỏ trống
      if (dong.length) {
        ctx.save();
        ctx.beginPath();
        for (i = 0; i < dong.length; i++) duong(ctx, dong[i].pts);
        ctx.clip();
        ctx.drawImage(s.lo, 0, 0);
        ctx.restore();
      }

      // vết rạn trên các mảnh chưa nhấc: quầng men xanh nhạt + lõi sẫm
      if (q < P.LdMax) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (i = 0; i < P.edges.length; i++) {
          var e = P.edges[i];
          var mt = Math.max(e.A ? e.A.tau : -1, e.B ? e.B.tau : -1);
          var fa = 1 - E.smooth(mt / 0.3);
          if (fa < 0.01 || q <= e.aMin) continue;
          ctx.globalAlpha = fa;
          ctx.beginPath();
          nuaDuong(ctx, e.pts, e.ar, q);
          ctx.lineWidth = Math.max(1.5, u * 0.5);
          ctx.strokeStyle = 'rgba(120, 150, 210, .28)';
          ctx.stroke();
          ctx.lineWidth = Math.max(1, u * 0.17);
          ctx.strokeStyle = 'rgba(18, 30, 66, .82)';
          ctx.stroke();
        }
        ctx.restore();
      }

      // mảnh đang bay: thấp vẽ trước, cao vẽ sau
      dong.sort(function (x, y) { return x.hh - y.hh; });
      for (i = 0; i < dong.length; i++) {
        c = dong[i];
        var hh = c.hh;
        var fl = Math.PI * E.smooth(c.tau);
        var cs = Math.cos(fl);
        var sn = Math.sin(fl);
        var sq = Math.max(0.025, Math.abs(cs));
        var tx = c.dx * c.lift * u * hh;
        var ty = c.dy * c.lift * u * hh - u * 0.8 * hh;
        var sc = 1 + 0.07 * hh;
        var ro = c.rot * hh;
        // bóng đổ
        ctx.save();
        bienDoi(ctx, c, tx + u * 1.8 * hh, ty + u * 3 * hh, ro, sq, sc);
        ctx.beginPath();
        duong(ctx, c.pts);
        ctx.fillStyle = 'rgba(46, 36, 30, ' + (0.32 * hh).toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
        // cạnh sứ (thân gốm mộc lộ ra khi mảnh nghiêng)
        var ca = c.ax + ro;
        var ex = Math.cos(ca) * u * 1.4 * sn;
        var ey = Math.sin(ca) * u * 1.4 * sn + u * 0.5 * hh;
        ctx.save();
        bienDoi(ctx, c, tx + ex, ty + ey, ro, sq, sc);
        ctx.beginPath();
        duong(ctx, c.pts);
        ctx.fillStyle = '#cdc6b6';
        ctx.fill();
        ctx.restore();
        // mặt
        ctx.save();
        bienDoi(ctx, c, tx, ty, ro, sq, sc);
        ctx.beginPath();
        duong(ctx, c.pts);
        ctx.clip();
        var anh = cs > 0 ? cu : moi;
        var bx = Math.max(0, c.bx);
        var by = Math.max(0, c.by);
        var bw = Math.min(s.w, c.bx + c.bw) - bx;
        var bh = Math.min(s.h, c.by + c.bh) - by;
        if (bw > 0 && bh > 0) ctx.drawImage(anh, bx, by, bw, bh, bx, by, bw, bh);
        var sh = sn * Math.cos(c.ax - 0.8) * 0.9 + hh * 0.15;
        ctx.fillStyle = sh > 0 ? 'rgba(255, 255, 255, ' + (0.45 * sh).toFixed(3) + ')' : 'rgba(18, 36, 84, ' + (-0.32 * sh).toFixed(3) + ')';
        ctx.fillRect(c.bx, c.by, c.bw, c.bh);
        ctx.lineWidth = u * 0.22;
        ctx.strokeStyle = 'rgba(28, 42, 82, ' + (0.55 * Math.min(1, hh * 3)).toFixed(3) + ')';
        ctx.stroke();
        ctx.restore();
      }
    }

    // vàng lỏng chảy vào khe: loé rồi dịu thành đường mảnh, vùng chữ tắt hẳn trước ~1.0
    if (q > P.Lmin - 0.14 && q < HET) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      var tat = E.smooth((HET - q) / 0.9);
      for (i = 0; i < P.edges.length; i++) {
        var eg = P.edges[i];
        var r0 = q - (eg.L - 0.12);
        if (r0 <= 0) continue;
        var rise = E.smooth(r0 / 0.16);
        var flash = Math.exp(-Math.max(0, q - eg.L) / 0.26);
        var lv = 0.42 * (1 - eg.cz);
        var v = rise * (lv + (1 - lv) * flash) * (1 - eg.cz * E.smooth((q - 0.76) / 0.22)) * tat;
        if (v < 0.01) continue;
        ctx.beginPath();
        nuaDuong(ctx, eg.pts, eg.gs, q);
        ctx.globalAlpha = Math.min(1, v * (0.25 + 0.75 * flash) * (0.4 + 0.6 * b));
        ctx.lineWidth = u * (0.5 + 1.4 * flash);
        ctx.strokeStyle = 'rgba(255, 196, 84, .42)';
        ctx.stroke();
        ctx.globalAlpha = Math.min(1, v);
        ctx.lineWidth = Math.max(1, u * (0.3 + 0.22 * flash));
        ctx.strokeStyle = '#c7962e';
        ctx.stroke();
        ctx.lineWidth = Math.max(0.6, u * (0.1 + 0.08 * flash));
        ctx.strokeStyle = '#fff3c8';
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    // loé ở điểm vỡ
    var lo = E.smooth(q / 0.1) * (1 - E.smooth((q - 0.1) / 0.35)) * b;
    if (lo > 0.005) {
      var Rl = u * (8 + 14 * E.smooth(q / 0.4));
      ctx.globalAlpha = lo;
      ctx.drawImage(s.loe, P.ox - Rl, P.oy - Rl, Rl * 2, Rl * 2);
    }
    // vụn sứ bắn ra
    if (q < 0.75) {
      var av = E.smooth(q / 0.06) * (1 - E.smooth((q - 0.3) / 0.4)) * b;
      if (av > 0.01) {
        for (i = 0; i < P.vun.length; i++) {
          var vn = P.vun[i];
          var dd = vn.v * 0.5 * u * q * (1 - 0.4 * q);
          var px = P.ox + vn.c * dd;
          var py = P.oy + vn.s * dd + 20 * u * q * q;
          var rr = u * vn.r * (0.4 + 0.6 * E.smooth(q / 0.1));
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(vn.ph + vn.sp * q);
          ctx.globalAlpha = av;
          ctx.beginPath();
          ctx.moveTo(-rr, -rr * 0.6);
          ctx.lineTo(rr, -rr * 0.2);
          ctx.lineTo(-rr * 0.2, rr * 0.8);
          ctx.closePath();
          ctx.fillStyle = '#f4f6fa';
          ctx.fill();
          ctx.lineWidth = Math.max(0.6, u * 0.08);
          ctx.strokeStyle = 'rgba(30, 60, 140, .8)';
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    // quầng vàng toả từ điểm vỡ lúc mạng vàng loé (giữa trong suốt — chữ sắp hiện)
    var bl = Math.exp(-Math.pow((q - 0.78) / 0.13, 2)) * b;
    if (bl > 0.01) {
      var qg = ctx.createRadialGradient(P.ox, P.oy, P.D * 0.12, P.ox, P.oy, P.D * 1.05);
      qg.addColorStop(0, 'rgba(255, 214, 120, 0)');
      qg.addColorStop(0.45, 'rgba(255, 206, 110, .32)');
      qg.addColorStop(0.75, 'rgba(255, 220, 150, .14)');
      qg.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.globalAlpha = bl;
      ctx.fillStyle = qg;
      ctx.fillRect(0, 0, s.w, s.h);
    }
    ctx.restore();
  }

  E.define('kintsugi', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      s.vo = [];
      s.buc = [];
      for (var k = 0; k < SO_BUC; k++) s.vo.push(buildVo(s, k));
      for (k = 0; k < SO_BUC; k++) s.buc.push(buildBuc(s, k, s.vo[k]));
      s.lo = buildLo(s);
      s.bong = buildBong(s);
      s.tam = E.makeCanvas(s.w, s.h);
      s.loe = E.glow(Math.max(16, s.u * 6), [[0, 'rgba(255, 255, 250, 1)'], [0.2, 'rgba(255, 240, 200, .8)'], [0.55, 'rgba(255, 214, 140, .3)'], [1, 'rgba(255, 210, 130, 0)']]);
      s.lanh = E.glow(Math.max(6, s.u * 1.6), [[0, 'rgba(255, 253, 240, 1)'], [0.25, 'rgba(255, 232, 160, .7)'], [1, 'rgba(255, 214, 120, 0)']]);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var b = Math.min(1, s.burst);

      /* ── Mặt sứ: bức trước mốc sớm nhất còn chạy, rồi lần lượt từng lần vỡ-gắn ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < HET) {
          dau = i;
          break;
        }
      }
      ctx.drawImage(s.buc[(goc + dau) % SO_BUC], 0, 0);
      var gian = 1;     // ánh kim lúc yên tắt trong lúc vỡ
      var xong = 0;
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 > 1.0) xong++;
        if (q0 > 0 && q0 < HET) gian *= 1 - E.smooth(q0 / 0.15) * E.smooth((1.9 - q0) / 0.4);
      }
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var kk = (goc + i + 1) % SO_BUC;
        var cu = s.buc[(goc + i) % SO_BUC];
        var veCu = false;
        if (i > dau) {
          var tg = s.tam.getContext('2d');
          tg.globalCompositeOperation = 'copy';
          tg.drawImage(ctx.canvas, 0, 0);
          tg.globalCompositeOperation = 'source-over';
          cu = s.tam;
        }
        veMoc(ctx, s, s.vo[kk], q, cu, veCu, s.buc[kk], b);
      }

      /* ── Vệt bóng men cong trượt chậm ── */
      var bong = s.bong;
      var nhip = [[17, 0.1, 0.55], [23, 0.62, 0.4]];
      for (i = 0; i < nhip.length; i++) {
        var p = ((t / nhip[i][0] + nhip[i][1]) % 1 + 1) % 1;
        var a = Math.pow(Math.sin(Math.PI * p), 1.4) * nhip[i][2];
        if (a < 0.01) continue;
        ctx.globalAlpha = a;
        var bx = E.lerp(-bong.width, w, p);
        ctx.drawImage(bong, bx, (h - bong.height) / 2 + (i ? u * 6 : -u * 4));
      }
      ctx.globalAlpha = 1;

      /* ── Ánh kim chạy dọc đường vàng của bức đang yên ── */
      if (gian > 0.01) {
        var vo = s.vo[(goc + xong) % SO_BUC];
        var Rg = s.lanh.width / 2;
        for (i = 0; i < vo.rest.length; i++) {
          var rl = vo.rest[i];
          var chu = 5.5 + 5 * E.hash2(i, 7);
          var ph = ((t / chu + E.hash2(i, 11)) % 1 + 1) % 1;
          if (ph > 0.45) continue;
          var f = ph / 0.45;
          var al = Math.pow(Math.sin(Math.PI * f), 1.3) * gian;
          if (al < 0.02) continue;
          var tot = rl.cum[rl.cum.length - 1];
          var d = E.smooth(f) * tot;
          var j = 1;
          while (j < rl.cum.length - 1 && rl.cum[j] < d) j++;
          var seg = rl.cum[j] - rl.cum[j - 1] || 1;
          var ff = Math.max(0, Math.min(1, (d - rl.cum[j - 1]) / seg));
          var x = E.lerp(rl.pts[2 * j - 2], rl.pts[2 * j], ff);
          var y = E.lerp(rl.pts[2 * j - 1], rl.pts[2 * j + 1], ff);
          ctx.globalAlpha = al;
          ctx.drawImage(s.lanh, x - Rg, y - Rg, Rg * 2, Rg * 2);
        }
        ctx.globalAlpha = 1;
      }

      /* ── Nệm sứ sáng sau chữ + ngả xanh nhẹ bốn góc ── */
      var cx = w / 2;
      ctx.save();
      ctx.translate(cx, h * 0.5);
      ctx.scale(1, s.portrait ? 0.62 : 0.72);
      var R = Math.max(w, h) * (s.portrait ? 0.56 : 0.4);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      nem.addColorStop(0, 'rgba(246, 247, 250, .5)');
      nem.addColorStop(0.55, 'rgba(246, 247, 250, .22)');
      nem.addColorStop(1, 'rgba(246, 247, 250, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.42, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(40, 62, 120, 0)');
      vig.addColorStop(1, 'rgba(40, 62, 120, .16)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
