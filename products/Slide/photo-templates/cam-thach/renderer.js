/*
 * Mẫu slide ảnh cưới "Cẩm Thạch Vân Vàng" (cam-thach) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (ba phiến cẩm thạch đen / lục bảo / rượu vang chạy vân vàng kim) + chuyển cảnh (sơn lỏng cuộn chảy rồi lắng thành
 * phiến mới) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN TỐI: viền phát quang vàng kim. Bảy bố cục lấy ĐÁ CẨM THẠCH + VÀNG MẠ làm ý chính — ảnh luôn nằm trong một phiến
 * đá đen vân vàng được khoét lỗ, mép lỗ dát chỉ vàng có ánh kim chạy:
 *   phien-da   1 ảnh  ảnh khảm trong một phiến đá lớn viền vàng, bốn góc nạm thoi vàng; tên đôi trên bảng đá bên dưới
 *   oval-vang  1 ảnh  khung oval mạ vàng (vành chuỗi hạt, vỏ sò + cuốn lá trên đỉnh) gắn trên tấm đá
 *   vom-da     2 ảnh  đôi vòm cửa đá cẩm thạch: đá khoá vàng trên đỉnh, đầu cột vàng, bệ đá dưới chân
 *   bat-giac   3 ảnh  ba khung bát giác đá viền vàng, đinh tán vàng ở tám đỉnh (khổ dọc: một trên hai dưới)
 *   so-le      4 ảnh  bốn phiến đá dựng xếp so le, lần lượt trượt vào từ trên / dưới
 *   kham-thoi  5 ảnh  năm ô khảm hình thoi nối nhau thành dải zíc zắc, mạch vàng giữa các ô
 *   gach-vang  6 ảnh  một tấm đá lớn chia sáu ô, mạch vàng chảy dọc các đường cắt rồi ảnh mới hiện
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Vân đá là MỘT tấm 640×640 dựng một lần trong setup (vân vẽ lặp ở 9 ô lân cận → lát liền mạch), mỗi khung chỉ fill
 *    bằng pattern (đặt lại setTransform theo từng phiến để mỗi phiến một mảng vân khác nhau).
 * ⚠️ Mặt đá vẽ bằng fill('evenodd') giữa hình NGOÀI và hình TRONG → hai hàm hình KHÔNG được gọi beginPath (không dùng
 *    K.roundRectPath ở đây — hàm ấy tự beginPath).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '236, 196, 112';
  var HO_PHACH = '196, 138, 52';
  var NGA = '255, 242, 214';
  var NVAN = 640;                                                    // cạnh tấm vân đá dựng sẵn

  /* ───────────── hình (không beginPath) ───────────── */

  function chuNhat(x, y, w, h, r) {
    return function (g) {
      var rr = Math.min(r, w / 2, h / 2);
      g.moveTo(x + rr, y);
      g.arcTo(x + w, y, x + w, y + h, rr);
      g.arcTo(x + w, y + h, x, y + h, rr);
      g.arcTo(x, y + h, x, y, rr);
      g.arcTo(x, y, x + w, y, rr);
      g.closePath();
    };
  }

  /** Vòm cửa: thân chữ nhật, đỉnh bán nguyệt (bán kính = nửa bề ngang). */
  function vom(x, y, w, h) {
    return function (g) {
      g.moveTo(x, y + h);
      g.lineTo(x, y + w / 2);
      g.arc(x + w / 2, y + w / 2, w / 2, PI, 0);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  /** Đỉnh bát giác trong hộp (x, y, w, h), góc cắt `c`. */
  function dinhBatGiac(x, y, w, h, c) {
    return [x + c, y, x + w - c, y, x + w, y + c, x + w, y + h - c, x + w - c, y + h, x + c, y + h, x, y + h - c, x, y + c];
  }

  /** Đỉnh hình thoi tâm (cx, cy), nửa đường chéo a (ngang), b (dọc). */
  function dinhThoi(cx, cy, a, b) {
    return [cx, cy - b, cx + a, cy, cx, cy + b, cx - a, cy];
  }

  /* ───────────── vân đá + vàng ───────────── */

  /**
   * Tấm vân cẩm thạch đen (Nero Marquina): nền đen ngả rêu loang mảng, vân trắng khói nhoè + vân vàng kim sắc nét có nhánh.
   * Mỗi đường vân vẽ ở 9 vị trí lệch ±NVAN → tấm lát liền mạch khi dùng làm pattern lặp.
   */
  function dungVanDa() {
    var N = NVAN;
    var c = K.makeCanvas(N, N);
    var g = c.getContext('2d');
    g.fillStyle = '#121513';
    g.fillRect(0, 0, N, N);
    var ox;
    var oy;
    var i;
    // mảng loang đậm nhạt
    for (i = 0; i < 9; i++) {
      var px = K.hash(i * 3.1 + 1) * N;
      var py = K.hash(i * 5.7 + 2) * N;
      var pr = N * (0.18 + K.hash(i * 7.3) * 0.25);
      for (ox = -1; ox <= 1; ox++) {
        for (oy = -1; oy <= 1; oy++) {
          var rg = g.createRadialGradient(px + ox * N, py + oy * N, 0, px + ox * N, py + oy * N, pr);
          rg.addColorStop(0, i % 3 ? 'rgba(34, 40, 36, .55)' : 'rgba(20, 38, 30, .6)');
          rg.addColorStop(1, 'rgba(20, 24, 22, 0)');
          g.fillStyle = rg;
          g.fillRect(px + ox * N - pr, py + oy * N - pr, pr * 2, pr * 2);
        }
      }
    }
    g.lineJoin = 'round';
    g.lineCap = 'round';
    function duong(seed, x0, y0, goc, buoc, so) {
      var p = [x0, y0];
      var a = goc;
      for (var k = 1; k <= so; k++) {
        a += Math.sin(k * 0.37 + seed) * 0.22 + (K.hash(seed + k * 1.3) - 0.5) * 0.45;
        x0 += Math.cos(a) * buoc;
        y0 += Math.sin(a) * buoc;
        p.push(x0, y0);
      }
      return p;
    }
    function ve(p, lop) {
      for (ox = -1; ox <= 1; ox++) {
        for (oy = -1; oy <= 1; oy++) {
          g.beginPath();
          g.moveTo(p[0] + ox * N, p[1] + oy * N);
          for (var k = 2; k < p.length; k += 2) g.lineTo(p[k] + ox * N, p[k + 1] + oy * N);
          lop.forEach(function (l) {
            g.lineWidth = l[0];
            g.strokeStyle = l[1];
            g.stroke();
          });
        }
      }
    }
    var TRANG = [[7, 'rgba(210, 214, 206, .05)'], [2.4, 'rgba(220, 224, 214, .13)'], [0.8, 'rgba(232, 234, 226, .3)']];
    var VANG_L = [[7, 'rgba(230, 180, 90, .09)'], [2.6, 'rgba(214, 168, 80, .6)'], [1, 'rgba(255, 232, 168, .9)']];
    for (i = 0; i < 16; i++) {
      var vang = i < 5;
      var p = duong(i * 9.1, K.hash(i * 2.3 + 0.5) * N, K.hash(i * 4.9 + 0.7) * N, -0.75 + (K.hash(i * 6.1) - 0.5) * 0.9, N / 44, 46);
      ve(p, vang ? VANG_L : TRANG);
      // nhánh rẽ ngắn từ giữa đường vân
      var m = 2 * (8 + Math.floor(K.hash(i * 8.8) * 24));
      var nh = duong(i * 13.7, p[m], p[m + 1], -0.2 + (K.hash(i * 3.9) - 0.5) * 1.6, N / 60, 14);
      ve(nh, vang ? [[1.6, 'rgba(214, 168, 80, .55)'], [0.6, 'rgba(255, 232, 168, .8)']] : TRANG.slice(1));
    }
    return c;
  }

  /** Pattern vân đá, dời theo `seed` để mỗi phiến một mảng vân; cỡ vân theo R.u (giữ nguyên tỉ lệ ở mọi độ phân giải). */
  function vanDa(ctx, R, seed) {
    if (R.patCtx !== ctx) {
      R.patDa = ctx.createPattern(R.daVan, 'repeat');
      R.patCtx = ctx;
    }
    var p = R.patDa;
    if (p.setTransform && root.DOMMatrix) {
      var k = R.u / 19.2;
      p.setTransform(new root.DOMMatrix([k, 0, 0, k, K.hash(seed) * NVAN * k, K.hash(seed + 0.5) * NVAN * k]));
    }
    return p;
  }

  /** Dải vàng mạ: nét nâu sẫm làm đáy → vàng kim gradient (ánh trôi theo lt) → chỉ sáng mảnh. */
  function vangMa(ctx, R, veHinh, box, day, alpha, lt) {
    if (alpha <= 0.01) return;
    var k = ((lt || 0) * 0.06) % 1;
    var gr = ctx.createLinearGradient(box.x - box.w * k, box.y - box.h * k, box.x + box.w * (2 - k), box.y + box.h * (2 - k));
    [[0, '#8c6a2a'], [0.12, '#f6dc96'], [0.22, '#b5862f'], [0.32, '#fff0bd'], [0.42, '#a87b2b'], [0.5, '#e8c676'],
      [0.62, '#f6dc96'], [0.72, '#b5862f'], [0.82, '#fff0bd'], [0.92, '#a87b2b'], [1, '#8c6a2a']].forEach(function (s) {
      gr.addColorStop(s[0], s[1]);
    });
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    veHinh(ctx);
    ctx.lineWidth = day * 1.45;
    ctx.strokeStyle = 'rgba(48, 32, 8, .85)';
    ctx.stroke();
    ctx.lineWidth = day;
    ctx.strokeStyle = gr;
    ctx.stroke();
    ctx.lineWidth = Math.max(1, day * 0.22);
    ctx.strokeStyle = 'rgba(255, 246, 216, .75)';
    ctx.stroke();
    ctx.restore();
  }

  /** Mặt đá giữa hình ngoài và hình trong (evenodd) + bóng đổ + vệt bóng phản chiếu trôi chéo. */
  function matDa(ctx, R, ngoai, trong, box, alpha, lt, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha * 0.6;
    ctx.translate(u * 0.5, u * 1.1);
    ctx.beginPath();
    ngoai(ctx);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ngoai(ctx);
    if (trong) trong(ctx);
    ctx.fillStyle = vanDa(ctx, R, seed);
    ctx.fill('evenodd');
    // vệt bóng: dải sáng mờ chạy chéo qua mặt đá, mỗi phiến lệch pha
    var k = ((lt * 0.07 + K.hash(seed + 3)) % 1.5) - 0.25;
    var gr = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    gr.addColorStop(0, 'rgba(255, 250, 235, 0)');
    gr.addColorStop(Math.max(0, Math.min(1, k - 0.1)), 'rgba(255, 250, 235, 0)');
    gr.addColorStop(Math.max(0, Math.min(1, k)), 'rgba(255, 250, 235, .09)');
    gr.addColorStop(Math.max(0, Math.min(1, k + 0.1)), 'rgba(255, 250, 235, 0)');
    gr.addColorStop(1, 'rgba(255, 250, 235, 0)');
    ctx.fillStyle = gr;
    ctx.fill('evenodd');
    ctx.restore();
  }

  /** Điểm ở phần `k` (0..1) chu vi một đa giác kín [x, y, ...]. */
  function diemChuVi(p, k) {
    var n = p.length / 2;
    var L = 0;
    var i;
    for (i = 0; i < n; i++) L += Math.hypot(p[(i * 2 + 2) % p.length] - p[i * 2], p[(i * 2 + 3) % p.length] - p[i * 2 + 1]);
    var con = L * (k % 1);
    for (i = 0; i < n; i++) {
      var x0 = p[i * 2];
      var y0 = p[i * 2 + 1];
      var x1 = p[(i * 2 + 2) % p.length];
      var y1 = p[(i * 2 + 3) % p.length];
      var d = Math.hypot(x1 - x0, y1 - y0);
      if (con <= d) return [x0 + (x1 - x0) * con / d, y0 + (y1 - y0) * con / d];
      con -= d;
    }
    return [p[0], p[1]];
  }

  /** Hai đốm ánh kim chạy ngược chiều nhau dọc mép vàng (đa giác `p`). */
  function anhKim(ctx, R, p, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 2; i++) {
      var k = (i ? 1 - (lt * 0.07 + K.hash(seed)) % 1 : (lt * 0.09 + K.hash(seed + 1)) % 1);
      var d = diemChuVi(p, k);
      var nh = 0.55 + 0.45 * Math.sin(lt * 2.3 + i * 2 + seed);
      S.hat(ctx, R, d[0], d[1], R.u * (0.7 + 0.4 * nh), alpha * nh, true);
    }
    ctx.restore();
  }

  /** Thoi vàng nhỏ (nạm góc / đinh tán). */
  function thoiVang(ctx, R, x, y, r, alpha) {
    if (alpha <= 0.01) return;
    var gr = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, '#fff0bd');
    gr.addColorStop(0.5, '#d2a24a');
    gr.addColorStop(1, '#7c5a1e');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gr;
    ctx.strokeStyle = 'rgba(48, 32, 8, .9)';
    ctx.lineWidth = Math.max(1, R.u * 0.08);
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.7, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.7, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Một ô đá hoàn chỉnh: bóng → mặt đá (ngoài − trong) → ảnh trong hình trong → quầng phát quang vàng mảnh → chỉ vàng
   * mạ ở mép trong + mép ngoài. `pTrong` (đa giác, tuỳ chọn) để chạy ánh kim.
   */
  function oDa(ctx, R, slot, o, lt, dur, a, seed) {
    if (a <= 0.01) return;
    var u = R.u;
    matDa(ctx, R, o.ngoai, o.trong, o.box, a, lt, seed);
    S.anh(ctx, R, slot, o.trong, o.anh.x, o.anh.y, o.anh.w, o.anh.h, lt, dur, a);
    S.vien(ctx, R, o.trong, a * 0.8, 0.35);
    vangMa(ctx, R, o.trong, o.anh, u * (o.chi || 0.5), a, lt);
    vangMa(ctx, R, o.ngoai, o.box, u * 0.28, a, lt + 3);
    if (o.p) anhKim(ctx, R, o.p, lt, a, seed);
  }

  /** Độ vào (0 → 1) của một phiến, trễ `tre` giây. */
  function vao(lt, tre) {
    return K.easeOut((lt - 0.2 - (tre || 0)) / 1.2);
  }

  /** Tên đôi trên một bảng đá đen viền vàng (nền vân dày, chữ cần nệm). */
  function tenBang(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 7;
    var h = cap.height + u * 1.6;
    var hinh = chuNhat(x - w / 2, y - h / 2, w, h, u * 0.6);
    var box = { x: x - w / 2, y: y - h / 2, w: w, h: h };
    matDa(ctx, R, hinh, null, box, en, lt, 77);
    ctx.save();
    ctx.globalAlpha = en * 0.55;
    ctx.beginPath();
    hinh(ctx);
    ctx.fillStyle = '#060606';
    ctx.fill();
    ctx.restore();
    vangMa(ctx, R, hinh, box, u * 0.32, en, lt);
    vangMa(ctx, R, chuNhat(x - w / 2 + u * 0.7, y - h / 2 + u * 0.7, w - u * 1.4, h - u * 1.4, u * 0.3), box, u * 0.1, en * 0.8, lt);
    thoiVang(ctx, R, x - w / 2, y, u * 0.9, en);
    thoiVang(ctx, R, x + w / 2, y, u * 0.9, en);
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /** Bộ ô chữ nhật: khung ngoài (x, y, w, h), lề đá `m`. */
  function oChuNhat(x, y, w, h, m, r) {
    return {
      ngoai: chuNhat(x, y, w, h, r || 0),
      trong: chuNhat(x + m, y + m, w - m * 2, h - m * 2, 0),
      box: { x: x, y: y, w: w, h: h },
      anh: { x: x + m, y: y + m, w: w - m * 2, h: h - m * 2 },
      p: [x + m, y + m, x + w - m, y + m, x + w - m, y + h - m, x + m, y + h - m]
    };
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* PHIẾN ĐÁ: ảnh khảm trong một phiến đá lớn, chỉ vàng hai mép, bốn góc nạm thoi vàng; tên đôi trên bảng đá phía dưới. */
    'phien-da': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var h = P ? W * 0.84 * 1.3 : H * 0.72;
      var w = P ? W * 0.84 : h * 1.42;
      var x = W / 2 - w / 2;
      var y = (P ? H * 0.1 : H * 0.06) + (1 - vao(lt)) * u * 3;
      var m = u * 2.6;
      var a = S.hien(lt, dur);
      var o = oChuNhat(x, y, w, h, m, u * 0.5);
      S.quang(ctx, R, W / 2, y + h / 2, Math.max(w, h) * 0.95, a * 0.6);
      oDa(ctx, R, s.slots[0], o, lt, dur, a, s.slots[0].index * 5 + 1);
      [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m]].forEach(function (c) {
        thoiVang(ctx, R, c[0], c[1], u * 1.3, a);
      });
      tenBang(ctx, R, W / 2, P ? H * 0.8 : H * 0.89, lt, dur, 1.4);
    },

    /* OVAL VÀNG: khung oval mạ vàng — vành chuỗi hạt, vỏ sò + hai cuốn lá trên đỉnh, nơ lá dưới chân — gắn trên tấm đá. */
    'oval-vang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cx = W / 2;
      var ry = P ? H * 0.29 : H * 0.37;
      var rx = P ? Math.min(W * 0.36, ry * 0.8) : ry * 0.8;
      var cy = (P ? H * 0.5 : H * 0.52) - (1 - vao(lt)) * u * 2;
      var a = S.hien(lt, dur);
      var seed = s.slots[0].index * 5 + 2;
      // tấm đá sau khung
      var pw = rx * 2 + u * (P ? 6 : 9);
      var ph = ry * 2 + u * 6;
      var tam = chuNhat(cx - pw / 2, cy - ph / 2, pw, ph, u * 1.2);
      var tbox = { x: cx - pw / 2, y: cy - ph / 2, w: pw, h: ph };
      matDa(ctx, R, tam, null, tbox, a, lt, seed);
      vangMa(ctx, R, tam, tbox, u * 0.3, a, lt);
      vangMa(ctx, R, chuNhat(cx - pw / 2 + u, cy - ph / 2 + u, pw - u * 2, ph - u * 2, u * 0.6), tbox, u * 0.1, a * 0.7, lt);
      S.quang(ctx, R, cx, cy, ry * 2.1, a * 0.7);
      var trong = function (g) { g.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
      var hop = { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2 };
      S.anh(ctx, R, s.slots[0], trong, hop.x, hop.y, hop.w, hop.h, lt, dur, a);
      S.vien(ctx, R, trong, a * 0.8, 0.4);
      // vành vàng dày + chỉ trong
      var vanh = function (g) { g.ellipse(cx, cy, rx + u * 1.3, ry + u * 1.3, 0, 0, TAU); };
      vangMa(ctx, R, vanh, hop, u * 1.7, a, lt);
      vangMa(ctx, R, trong, hop, u * 0.3, a, lt + 2);
      // chuỗi hạt vàng ngoài vành
      ctx.save();
      ctx.globalAlpha = a;
      var n = Math.round(TAU * Math.sqrt((rx * rx + ry * ry) / 2) / (u * 1.15));
      for (var i = 0; i < n; i++) {
        var g = i / n * TAU;
        var bx = cx + Math.cos(g) * (rx + u * 2.8);
        var by = cy + Math.sin(g) * (ry + u * 2.8);
        var gr = ctx.createRadialGradient(bx - u * 0.15, by - u * 0.15, 0, bx, by, u * 0.42);
        gr.addColorStop(0, '#fff3c8');
        gr.addColorStop(0.6, '#c99a42');
        gr.addColorStop(1, '#6e4f18');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(bx, by, u * 0.4, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // đỉnh: vỏ sò quạt + hai cuốn lá; chân: nơ lá
      var top = cy - ry - u * 3.2;
      var la = function (g, sx, y0, dai, quay) {
        g.moveTo(cx + sx * u * 1.2, y0);
        g.bezierCurveTo(cx + sx * dai * 0.5, y0 - quay * u * 2.6, cx + sx * dai, y0 - quay * u * 0.4, cx + sx * dai * 0.82, y0 + quay * u * 1.2);
        g.bezierCurveTo(cx + sx * dai * 0.7, y0 + quay * u * 1.8, cx + sx * dai * 0.55, y0 + quay * u * 0.8, cx + sx * dai * 0.66, y0 + quay * u * 0.2);
      };
      var cuon = function (g) {
        la(g, -1, top + u * 1.2, u * 9, 1);
        la(g, 1, top + u * 1.2, u * 9, 1);
      };
      var cbox = { x: cx - u * 9, y: top - u * 3, w: u * 18, h: u * 5 };
      vangMa(ctx, R, cuon, cbox, u * 0.6, a, lt);
      var vo = function (g) {
        for (var j = 0; j <= 8; j++) {
          var gg = PI + j / 8 * PI;
          g.moveTo(cx, top + u * 1.4);
          g.lineTo(cx + Math.cos(gg) * u * 3, top + u * 1.4 + Math.sin(gg) * u * 3.4);
        }
        g.moveTo(cx - u * 3, top + u * 1.4);
        g.arc(cx, top + u * 1.4, u * 3, PI, 0);
      };
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(cx - u * 3, top + u * 1.4);
      ctx.arc(cx, top + u * 1.4, u * 3, PI, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(40, 28, 8, .9)';
      ctx.fill();
      ctx.restore();
      vangMa(ctx, R, vo, cbox, u * 0.42, a, lt + 1);
      var bot = cy + ry + u * 3.2;
      var no = function (g) {
        la(g, -1, bot, u * 5.5, -1);
        la(g, 1, bot, u * 5.5, -1);
      };
      vangMa(ctx, R, no, cbox, u * 0.5, a, lt);
      thoiVang(ctx, R, cx, bot, u * 1.2, a);
      S.saoVien(ctx, R, cx, cy, rx + u * 2.8, ry + u * 2.8, lt, seed, a, 5);
    },

    /* VÒM ĐÁ: đôi vòm cửa đá cẩm thạch — đá khoá vàng trên đỉnh, đầu cột vàng ở chỗ chân vòm, bệ đá dưới chân. */
    'vom-da': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var m = u * 2.3;
      var w = P ? W * 0.6 : W * 0.27;
      var h = P ? H * 0.33 : H * 0.7;
      var o = P ? [[0.44, 0.075], [0.56, 0.525]] : [[0.31, 0.1], [0.69, 0.1]];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.2;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = o[i][0] * W - w / 2;
        var y = o[i][1] * H + (1 - vao(lt, tre)) * u * 3;
        var seed = slot.index * 5 + 3;
        // bệ đá
        var bh = m * 1.6;
        var be = chuNhat(x - m * 1.7, y + h + m * 0.6, w + m * 3.4, bh, u * 0.2);
        var bbox = { x: x - m * 1.7, y: y + h + m * 0.6, w: w + m * 3.4, h: bh };
        matDa(ctx, R, be, null, bbox, a, lt, seed + 9);
        vangMa(ctx, R, be, bbox, u * 0.26, a, lt);
        var ob = { ngoai: vom(x - m, y - m, w + m * 2, h + m * 1.6), trong: vom(x, y, w, h), box: { x: x - m, y: y - m, w: w + m * 2, h: h + m * 1.6 }, anh: { x: x, y: y, w: w, h: h } };
        S.quang(ctx, R, x + w / 2, y + h / 2, h * 0.9, a * 0.5);
        oDa(ctx, R, slot, ob, lt, dur, a, seed);
        // đầu cột: hai đai vàng ở chân vòm
        var yc = y + w / 2;
        [x - m, x + w].forEach(function (xx) {
          var d = chuNhat(xx - u * 0.3, yc - u * 0.8, m + u * 0.6, u * 1.6, u * 0.2);
          vangMa(ctx, R, d, { x: xx, y: yc - u, w: m, h: u * 2 }, u * 0.5, a, lt);
        });
        // đá khoá vàng trên đỉnh
        var kx = x + w / 2;
        var ky = y - m;
        var khoa = function (g) {
          g.moveTo(kx - u * 1.2, ky - u * 0.9);
          g.lineTo(kx + u * 1.2, ky - u * 0.9);
          g.lineTo(kx + u * 0.8, ky + m + u * 0.4);
          g.lineTo(kx - u * 0.8, ky + m + u * 0.4);
          g.closePath();
        };
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        khoa(ctx);
        var gk = ctx.createLinearGradient(kx - u, ky, kx + u, ky + m);
        gk.addColorStop(0, '#fff0bd');
        gk.addColorStop(0.5, '#c8963c');
        gk.addColorStop(1, '#6e4f18');
        ctx.fillStyle = gk;
        ctx.fill();
        ctx.restore();
        vangMa(ctx, R, khoa, { x: kx - u, y: ky, w: u * 2, h: m }, u * 0.16, a, lt);
        S.saoVien(ctx, R, x + w / 2, y + h * 0.45, w * 0.62, h * 0.55, lt, seed, a * 0.8, 3);
      });
    },

    /* BÁT GIÁC: ba khung bát giác đá viền vàng, đinh tán vàng ở tám đỉnh; khổ ngang khung giữa lớn, khổ dọc một trên hai dưới. */
    'bat-giac': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.265, 0.68, 0.4], [0.255, 0.73, 0.38, 0.28], [0.745, 0.73, 0.38, 0.28]]     // [cx, cy, w (phần W), h (phần H)]
        : [[0.5, 0.47, 0.27, 0.68], [0.195, 0.54, 0.205, 0.52], [0.805, 0.54, 0.205, 0.52]];
      var m = u * 1.9;
      s.slots.forEach(function (slot, i) {
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var w = o[i][2] * W;
        var h = o[i][3] * H;
        var x = o[i][0] * W - w / 2;
        var y = o[i][1] * H - h / 2 + Math.sin(lt * 0.6 + i * 2.1) * u * 0.3 + (1 - vao(lt, tre)) * u * 2.5;
        var c = Math.min(w, h) * 0.27;
        var pN = dinhBatGiac(x - m, y - m, w + m * 2, h + m * 2, c + m * 0.41);
        var pT = dinhBatGiac(x, y, w, h, c);
        var ob = { ngoai: S.daGiac(pN), trong: S.daGiac(pT), box: { x: x - m, y: y - m, w: w + m * 2, h: h + m * 2 }, anh: { x: x, y: y, w: w, h: h }, p: pT };
        S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.05, a * 0.55);
        oDa(ctx, R, slot, ob, lt, dur, a, slot.index * 5 + 4);
        for (var j = 0; j < 16; j += 2) {
          ctx.save();
          var gr = ctx.createRadialGradient(pN[j] - u * 0.2, pN[j + 1] - u * 0.2, 0, pN[j], pN[j + 1], u * 0.7);
          gr.addColorStop(0, '#fff3c8');
          gr.addColorStop(0.55, '#c99a42');
          gr.addColorStop(1, '#5e4214');
          ctx.globalAlpha = a;
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(pN[j], pN[j + 1], u * 0.62, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      });
    },

    /* SO LE: bốn phiến đá dựng xếp so le cao thấp, phiến chẵn trượt xuống từ trên, phiến lẻ trượt lên từ dưới. */
    'so-le': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var m = u * 1.7;
      var w = P ? W * 0.42 : W * 0.19;
      var h = P ? H * 0.36 : H * 0.58;
      var o = P
        ? [[0.27, 0.255], [0.73, 0.315], [0.27, 0.685], [0.73, 0.745]]
        : [[0.1475, 0.44], [0.3825, 0.56], [0.6175, 0.44], [0.8525, 0.56]];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.14;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var hg = (P ? (i < 2 ? -1 : 1) : (i % 2 ? 1 : -1));
        var x = o[i][0] * W - w / 2;
        var y = o[i][1] * H - h / 2 + hg * (1 - vao(lt, tre)) * H * 0.08;
        var ob = oChuNhat(x, y, w, h, m, u * 0.3);
        oDa(ctx, R, slot, ob, lt, dur, a, slot.index * 5 + 6);
        // nẹp vàng ở cạnh ngắn phía "neo" (trên với phiến cao, dưới với phiến thấp)
        var ny = (o[i][1] < 0.5 ? y - u * 0.2 : y + h - u * 1);
        var nep = chuNhat(x + w * 0.3, ny, w * 0.4, u * 1.2, u * 0.4);
        vangMa(ctx, R, nep, { x: x + w * 0.3, y: ny, w: w * 0.4, h: u }, u * 0.45, a, lt);
      });
    },

    /* KHẢM THOI: năm ô thoi nối cạnh nhau thành dải zíc zắc (khổ dọc: dải đứng); mép mỗi ô là đá, mạch vàng giữa các ô. */
    'kham-thoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = P ? W * 0.3 : W * 0.155;                                   // nửa đường chéo ngang
      var b0 = P ? H * 0.152 : H * 0.29;                                 // nửa đường chéo dọc
      var m = u * 1.5;
      var k = 1 - m * Math.hypot(a0, b0) / (a0 * b0);                    // co hình thoi để chừa lề đá đều `m`
      var cs = [];
      for (var i = 0; i < 5; i++) {
        cs.push(P
          ? [W / 2 + (i % 2 ? 0.5 : -0.5) * a0, H / 2 + (i - 2) * b0]
          : [W / 2 + (i - 2) * a0, H / 2 + (i % 2 ? 0.5 : -0.5) * b0]);
      }
      s.slots.forEach(function (slot, j) {
        var tre = Math.abs(j - 2) * 0.15;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = vao(lt, tre);
        var sc = 0.9 + 0.1 * v;                                          // nở đều từ tâm ô — ảnh không méo
        var cx = cs[j][0];
        var cy = cs[j][1];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        var pN = dinhThoi(0, 0, a0, b0);
        var pT = dinhThoi(0, 0, a0 * k, b0 * k);
        var ob = { ngoai: S.daGiac(pN), trong: S.daGiac(pT), box: { x: -a0, y: -b0, w: a0 * 2, h: b0 * 2 }, anh: { x: -a0 * k, y: -b0 * k, w: a0 * k * 2, h: b0 * k * 2 }, p: pT, chi: 0.4 };
        oDa(ctx, R, slot, ob, lt, dur, a, slot.index * 5 + 7);
        ctx.restore();
      });
      // mạch vàng chạy theo cả dải (vẽ sau cùng, nối liền các ô)
      var al = S.hien(lt, dur, 0.3);
      var ve = K.easeInOut((lt - 0.9) / 1.4);
      if (al > 0.01 && ve > 0.01) {
        var mach = function (g) {
          cs.forEach(function (c) {
            var p = dinhThoi(c[0], c[1], a0, b0);
            g.moveTo(p[0], p[1]);
            for (var q = 2; q < 8; q += 2) g.lineTo(p[q], p[q + 1]);
            g.closePath();
          });
        };
        vangMa(ctx, R, mach, { x: cs[0][0] - a0, y: cs[0][1] - b0, w: W * 0.8, h: H * 0.8 }, u * 0.4, al * ve, lt);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var q = 0; q < 4; q++) {
          var p0 = cs[q];
          var p1 = cs[q + 1];
          var t = (lt * 0.25 + q * 0.37) % 1;
          // đốm sáng đi dọc cạnh chung của hai ô kề
          var mx = (p0[0] + p1[0]) / 2;
          var my = (p0[1] + p1[1]) / 2;
          var dx = P ? a0 * 0.5 : (p1[0] - p0[0]) * 0.5;
          var dy = P ? (p1[1] - p0[1]) * 0.5 : b0 * 0.5;
          var sg = (q % 2 ? 1 : -1);
          S.hat(ctx, R, mx + (t - 0.5) * 2 * dx * (P ? sg : 1), my + (t - 0.5) * 2 * dy * (P ? 1 : -sg), u * 0.9, al * ve * Math.sin(t * PI), true);
        }
        ctx.restore();
      }
    },

    /* GẠCH VÀNG: một tấm đá lớn chia sáu ô; mạch vàng chảy dọc các đường cắt (từ góc trái trên lan ra), ảnh hiện theo. */
    'gach-vang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var w = P ? W * 0.9 : W * 0.86;
      var h = P ? H * 0.8 : H * 0.84;
      var x0 = W / 2 - w / 2;
      var y0 = H / 2 - h / 2;
      var m = u * 1.9;                                                     // lề đá ngoài + giữa các ô
      var cw = (w - m * (cot + 1)) / cot;
      var ch = (h - m * (hang + 1)) / hang;
      var aT = S.hien(lt, dur);
      var tam = chuNhat(x0, y0, w, h, u * 0.6);
      var tbox = { x: x0, y: y0, w: w, h: h };
      // mặt đá khoét sáu lỗ
      var lo = function (g) {
        for (var r = 0; r < hang; r++) {
          for (var c = 0; c < cot; c++) chuNhat(x0 + m + c * (cw + m), y0 + m + r * (ch + m), cw, ch, 0)(g);
        }
      };
      S.quang(ctx, R, W / 2, H / 2, Math.max(w, h) * 0.95, aT * 0.5);
      matDa(ctx, R, tam, lo, tbox, aT, lt, s.slots[0].index * 5 + 8);
      vangMa(ctx, R, tam, tbox, u * 0.3, aT, lt);
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var tre = (c + r) * 0.18;
        var a = S.hien(lt, dur, tre + 0.2);
        var x = x0 + m + c * (cw + m);
        var y = y0 + m + r * (ch + m);
        var hinh = chuNhat(x, y, cw, ch, 0);
        // lỗ đá chưa có ảnh: lòng tối
        if (a < 1 && aT > 0.01) {
          ctx.save();
          ctx.globalAlpha = aT;
          ctx.fillStyle = 'rgba(6, 7, 6, .85)';
          ctx.fillRect(x, y, cw, ch);
          ctx.restore();
        }
        S.anh(ctx, R, slot, hinh, x, y, cw, ch, lt, dur, a);
        S.vien(ctx, R, hinh, a * 0.7, 0.3);
        // mạch vàng chảy quanh ô: vẽ dần theo chu vi
        var ve = K.easeInOut((lt - 0.3 - tre) / 1.2);
        if (ve > 0.01) {
          var L = (cw + ch) * 2;
          ctx.save();
          ctx.setLineDash([L * ve, L * 2]);
          vangMa(ctx, R, function (g) {
            g.moveTo(x, y);
            g.lineTo(x + cw, y);
            g.lineTo(x + cw, y + ch);
            g.lineTo(x, y + ch);
            g.lineTo(x, y);
          }, { x: x, y: y, w: cw, h: ch }, u * 0.55, aT, lt);
          ctx.restore();
          if (ve < 1) {
            var d = diemChuVi([x, y, x + cw, y, x + cw, y + ch, x, y + ch], ve * 0.999);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            S.hat(ctx, R, d[0], d[1], u * 1.3, aT, true);
            ctx.restore();
          } else {
            anhKim(ctx, R, [x, y, x + cw, y, x + cw, y + ch, x, y + ch], lt, a * 0.8, slot.index);
          }
        }
      });
    }
  };

  S.dinh('cam-thach', {
    effect: 'cam-thach',
    mau: [VANG, HO_PHACH, NGA],
    nen: ['#0b0c0b', '#121512', '#0b0c0b'],
    layouts: LAYOUTS,
    setup: function (R) {
      R.daVan = dungVanDa();
      R.patCtx = null;
    },
    theme: {
      ink: '#fffaf0',
      inkSoft: '#ece0c8',
      accent: '#e8c070',
      accentDeep: '#ffe2a0',
      line: '236, 196, 112',
      metal: [[0, '#fff3d0'], [0.3, '#f0cf84'], [0.6, '#b8883a'], [1, '#fff0c8']],
      shine: '255, 240, 205',
      textGlow: 'rgba(240, 190, 100, .38)',
      textHalo: 'rgba(6, 6, 6, .92)',
      paper: '#141614',
      paperStroke: 'rgba(236, 196, 112, .55)',
      printRadius: 0.3,
      blank: '#1a1c1a',
      blankLine: '236, 196, 112',
      blankText: '255, 244, 220',
      blankLabel: '236, 222, 196',
      shadow: 'rgba(0, 0, 0, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'arch',
      vignette: '4, 5, 4',
      wash: '14, 16, 14'
    }
  });
})(window);
