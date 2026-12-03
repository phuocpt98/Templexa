/*
 * Mẫu slide ảnh cưới "Tranh Đông Hồ" (dong-ho) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (giấy điệp ngà ánh xà cừ, tranh đám cưới chuột / gà và hoa / cá chép và sen, viền hoa văn son) + chuyển cảnh (khuôn
 * gỗ thị ép xuống in lớp son rồi ba khuôn khung in vàng → xanh → nét đen) là effect của màn thông tin.
 *
 * Mẫu NỀN SÁNG (`sang: true`): viền là nét đen than kiểu khắc gỗ + bóng nâu mờ. Màu tranh dân gian: ĐỎ SON, VÀNG HOÈ,
 * XANH LÁ, CHÀM, ĐEN THAN. Bảy bố cục lấy TRANH DÂN GIAN + IN MỘC BẢN làm ý chính; khung nào có dải hoa văn thì dải ấy
 * được "in" đúng thứ tự như tranh thật: lớp son → lớp vàng → nét đen.
 *   to-tranh   1 ảnh  ảnh là một bức tranh giấy điệp có dải viền hoa văn son + con dấu; tên đôi trên ô chữ bên dưới
 *   khuon-go   1 ảnh  khuôn gỗ thị hạ xuống ép lên tờ giấy, nhấc lên bay đi để lại ảnh vừa in
 *   doi-tranh  2 ảnh  đôi tranh treo: hai cuộn tranh có trục gỗ trên dưới, dây treo vào đinh, đung đưa khẽ
 *   giay-do    3 ảnh  ba mảnh giấy dó xé mép (sợi giấy lởm chởm), ảnh in trên giấy, dấu son góc
 *   tu-binh    4 ảnh  bộ tranh tứ bình Xuân · Hạ · Thu · Đông, mỗi bức một màu viền, ô chữ tên mùa ở chân
 *   hoa-van    5 ảnh  năm ô tròn viền cánh hoa son / vàng xen kẽ (khổ ngang 3 trên 2 dưới, khổ dọc 2-1-2)
 *   cho-tranh  6 ảnh  chợ tranh ngày Tết: tranh kẹp trên các dây căng võng, lắc lư theo gió
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Ảnh luôn drawCover trong khung chữ nhật / tròn cố định; tranh đung đưa = xoay CẢ tranh (góc < 1,5°) quanh chỗ treo.
 * ⚠️ Mép giấy dó xé sinh từ hash của slot.index (không Math.random) → mỗi khung hình giống hệt, video khớp màn chiếu.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var DEN_RGB = '43, 29, 20';
  var NAU_RGB = '96, 56, 28';
  var HOE_RGB = '226, 169, 58';
  var SON = '#b8322a';
  var HOE = '#e2a93a';
  var LA = '#3c7a4c';
  var CHAM = '#2f4a7a';
  var DEN = '#2b1d14';
  var GIAY = '#f4ead2';

  /* ───────────── nét in mộc bản ───────────── */

  /** Ba lớp màu của một dải hoa văn hiện lần lượt (son → vàng → đen), giống in tranh thật. */
  function lop(lt, dur, tre) {
    return [S.hien(lt, dur, tre), S.hien(lt, dur, tre + 0.35), S.hien(lt, dur, tre + 0.7)];
  }

  /** Mặt giấy điệp: nền ngà + vệt óng xà cừ chéo trôi chậm. */
  function giay(ctx, R, veHinh, x, y, w, h, alpha, lt) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    veHinh(ctx);
    ctx.fillStyle = GIAY;
    ctx.fill();
    var k = (lt * 0.05) % 1.4 - 0.2;
    var gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gr.addColorStop(Math.max(0, Math.min(1, k)), 'rgba(255, 236, 246, .55)');
    gr.addColorStop(Math.max(0, Math.min(1, k + 0.12)), 'rgba(226, 246, 240, .45)');
    gr.addColorStop(Math.max(0, Math.min(1, k + 0.24)), 'rgba(255, 255, 255, 0)');
    gr.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Dải viền hoa văn tranh Đông Hồ quanh hình chữ nhật (x, y, w, h), bề dày `d`: dải son, chuỗi thoi vàng hoè giữa dải,
   * bốn góc ô xanh lá có hoa vàng, hai nét đen khắc gỗ ở hai mép. `a` = [độ hiện lớp son, lớp vàng, lớp đen].
   */
  function vienHoaVan(ctx, R, x, y, w, h, d, a, mauDai) {
    var u = R.u;
    ctx.save();
    if (a[0] > 0.01) {
      ctx.globalAlpha = a[0];
      ctx.fillStyle = mauDai || SON;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.rect(x + d, y + d, w - d * 2, h - d * 2);
      ctx.fill('evenodd');
      ctx.fillStyle = LA;
      [[x, y], [x + w - d, y], [x, y + h - d], [x + w - d, y + h - d]].forEach(function (c) {
        ctx.fillRect(c[0], c[1], d, d);
      });
    }
    if (a[1] > 0.01) {
      ctx.globalAlpha = a[1];
      ctx.fillStyle = HOE;
      ctx.beginPath();
      var r = d * 0.3;
      var buoc = d * 1.25;
      // chuỗi thoi dọc bốn cạnh (không vào ô góc)
      [[x + d, y + d / 2, w - d * 2, 0], [x + d, y + h - d / 2, w - d * 2, 0], [x + d / 2, y + d, h - d * 2, 1], [x + w - d / 2, y + d, h - d * 2, 1]].forEach(function (c) {
        var n = Math.max(1, Math.floor(c[2] / buoc));
        var b = c[2] / n;
        for (var i = 0; i < n; i++) {
          var px = c[3] ? c[0] : c[0] + b * (i + 0.5);
          var py = c[3] ? c[1] + b * (i + 0.5) : c[1];
          ctx.moveTo(px, py - r);
          ctx.lineTo(px + r * 0.75, py);
          ctx.lineTo(px, py + r);
          ctx.lineTo(px - r * 0.75, py);
          ctx.closePath();
        }
      });
      // hoa vàng bốn cánh ở ô góc
      [[x + d / 2, y + d / 2], [x + w - d / 2, y + d / 2], [x + d / 2, y + h - d / 2], [x + w - d / 2, y + h - d / 2]].forEach(function (c) {
        for (var j = 0; j < 4; j++) {
          var g = j * PI / 2 + PI / 4;
          ctx.moveTo(c[0] + Math.cos(g) * d * 0.32 + d * 0.13, c[1] + Math.sin(g) * d * 0.32);
          ctx.arc(c[0] + Math.cos(g) * d * 0.32, c[1] + Math.sin(g) * d * 0.32, d * 0.13, 0, TAU);
        }
      });
      ctx.fill();
    }
    if (a[2] > 0.01) {
      ctx.globalAlpha = a[2];
      ctx.strokeStyle = DEN;
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      ctx.strokeRect(x, y, w, h);
      ctx.strokeRect(x + d, y + d, w - d * 2, h - d * 2);
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.beginPath();
      [[x, y], [x + w - d, y], [x, y + h - d], [x + w - d, y + h - d]].forEach(function (c) {
        ctx.rect(c[0], c[1], d, d);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Con dấu son vuông (khắc chìm): nền son, khung trắng ngà, hoa văn chữ triện cách điệu bằng nét ngang dọc. */
  function conDau(ctx, R, x, y, s, alpha, seed) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.translate(x, y);
    ctx.rotate((K.hash(seed) - 0.5) * 0.12);
    ctx.fillStyle = '#c0362c';
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = 'rgba(250, 238, 214, .92)';
    ctx.lineWidth = Math.max(1, s * 0.06);
    ctx.strokeRect(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76);
    ctx.beginPath();
    // "chữ triện": nét gãy khúc sinh từ hash, đối xứng trái phải
    for (var i = 0; i < 4; i++) {
      var yy = -s * 0.24 + i * s * 0.16;
      var dx = s * (0.08 + K.hash(seed + i) * 0.16);
      ctx.moveTo(-dx, yy);
      ctx.lineTo(dx, yy);
      if (i % 2) {
        ctx.moveTo(-dx, yy);
        ctx.lineTo(-dx, yy + s * 0.16);
        ctx.moveTo(dx, yy - s * 0.16);
        ctx.lineTo(dx, yy);
      }
    }
    ctx.moveTo(0, -s * 0.3);
    ctx.lineTo(0, s * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  /** Nét khắc đen bao một hình (dày hơn chỉ vẽ tay — đúng kiểu nét mộc bản). */
  function netDen(ctx, R, veHinh, alpha, day) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    veHinh(ctx);
    ctx.strokeStyle = DEN;
    ctx.lineWidth = Math.max(1.5, R.u * (day || 0.3));
    ctx.stroke();
    ctx.restore();
  }

  function chuNhat(x, y, w, h) {
    return function (g) { g.rect(x, y, w, h); };
  }

  /** Ô chữ: giấy ngà viền son kép, thoi vàng hai đầu; chữ nâu mực (dùng cho tên đôi và tên mùa). */
  function oChu(ctx, R, x, y, w, h, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(246, 236, 214, .97)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = SON;
    ctx.lineWidth = Math.max(1.5, u * 0.32);
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.strokeRect(x - w / 2 + u * 0.55, y - h / 2 + u * 0.55, w - u * 1.1, h - u * 1.1);
    ctx.fillStyle = HOE;
    ctx.strokeStyle = DEN;
    ctx.lineWidth = Math.max(1, u * 0.1);
    [x - w / 2, x + w / 2].forEach(function (cx) {
      ctx.beginPath();
      ctx.moveTo(cx, y - u * 1.1);
      ctx.lineTo(cx + u * 0.75, y);
      ctx.lineTo(cx, y + u * 1.1);
      ctx.lineTo(cx - u * 0.75, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Tên đôi trên ô chữ giấy (nền tranh nhiều hình, chữ cần nệm). */
  function tenO(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    oChu(ctx, R, x, y, Math.min(cap.width, R.W * 0.82) + u * 7, cap.height + u * 1.8, en);
    S.ten(ctx, R, x, y, lt, dur, tre);
  }

  /** Chữ nâu mực nhỏ (tên mùa tứ bình) — vẽ thẳng fillText, ít chữ nên rẻ. */
  function chuNho(ctx, R, text, x, y, co, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = DEN;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + Math.round(co) + 'px ' + R.fonts.body;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /** Mép giấy dó xé: đa giác lởm chởm quanh hộp (x, y, w, h), răng `buoc`, biên độ `bien`; sinh từ hash `seed`. */
  function mepXe(x, y, w, h, buoc, bien, seed) {
    var p = [];
    function canh(x0, y0, x1, y1, k) {
      var L = Math.hypot(x1 - x0, y1 - y0);
      var n = Math.max(2, Math.round(L / buoc));
      var nx = (y1 - y0) / L;
      var ny = -(x1 - x0) / L;
      for (var i = 0; i < n; i++) {
        var f = i / n;
        var j = (K.hash(seed + k * 101 + i * 1.37) - 0.5) * 2 * bien;
        p.push(x0 + (x1 - x0) * f + nx * j, y0 + (y1 - y0) * f + ny * j);
      }
    }
    canh(x, y, x + w, y, 1);
    canh(x + w, y, x + w, y + h, 2);
    canh(x + w, y + h, x, y + h, 3);
    canh(x, y + h, x, y, 4);
    return p;
  }

  /** Bóng giấy mềm dưới một hình (nền sáng: bóng nâu mờ lệch xuống). */
  function bong(ctx, R, veHinh, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha * 0.16;
    ctx.fillStyle = 'rgb(' + NAU_RGB + ')';
    for (var i = 1; i <= 2; i++) {
      ctx.save();
      ctx.translate(u * 0.3 * i, u * 0.6 * i);
      ctx.beginPath();
      veHinh(ctx);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /** Trục gỗ cuộn tranh: thanh nâu bo tròn + hai núm đầu trục. */
  function trucGo(ctx, R, cx, y, dai, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var r = u * 0.75;
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(0, y - r, 0, y + r);
    gr.addColorStop(0, '#a8703c');
    gr.addColorStop(0.45, '#6e4220');
    gr.addColorStop(1, '#3c2410');
    ctx.fillStyle = gr;
    ctx.fillRect(cx - dai / 2, y - r, dai, r * 2);
    ctx.strokeStyle = DEN;
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.strokeRect(cx - dai / 2, y - r, dai, r * 2);
    ctx.fillStyle = SON;
    [cx - dai / 2 - r * 0.9, cx + dai / 2 + r * 0.9].forEach(function (nx) {
      ctx.beginPath();
      ctx.ellipse(nx, y, r * 1.0, r * 1.25, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* TỜ TRANH: ảnh là bức tranh giấy điệp có dải hoa văn son in từng lớp, dấu son góc dưới; tên đôi trên ô chữ. */
    'to-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var h = P ? W * 0.84 * 1.28 : H * 0.72;
      var w = P ? W * 0.84 : h * 1.4;
      var x = W / 2 - w / 2;
      var y = (P ? H * 0.1 : H * 0.055) - (1 - K.easeOut((lt - 0.2) / 1.1)) * u * 2;
      var d = u * 2.2;
      var m = u * 1.1;                                                 // giấy chừa giữa dải viền và ảnh
      var a = S.hien(lt, dur);
      var L = lop(lt, dur, 0.1);
      var khung = chuNhat(x, y, w, h);
      bong(ctx, R, khung, a);
      giay(ctx, R, khung, x, y, w, h, a, lt);
      var ax = x + d + m;
      var ay = y + d + m;
      var aw = w - (d + m) * 2;
      var ah = h - (d + m) * 2;
      S.anh(ctx, R, s.slots[0], chuNhat(ax, ay, aw, ah), ax, ay, aw, ah, lt, dur, a);
      netDen(ctx, R, chuNhat(ax, ay, aw, ah), L[2], 0.22);
      vienHoaVan(ctx, R, x, y, w, h, d, L);
      conDau(ctx, R, ax + aw - u * 3, ay + ah - u * 3, u * 3.4, L[0], s.slots[0].index);
      tenO(ctx, R, W / 2, P ? H * 0.81 : H * 0.895, lt, dur, 1.4);
    },

    /* KHUÔN GỖ: tờ giấy trắng chờ sẵn; khuôn gỗ thị hạ xuống ép (nảy nhẹ), nhấc lên bay chéo đi — ảnh vừa in hiện ra. */
    'khuon-go': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var h = P ? W * 0.8 * 1.3 : H * 0.74;
      var w = P ? W * 0.8 : h * 1.36;
      var x = W / 2 - w / 2;
      var y = H / 2 - h / 2;
      var m = u * 2.4;
      var a = S.hien(lt, dur);
      var khung = chuNhat(x, y, w, h);
      bong(ctx, R, khung, a);
      giay(ctx, R, khung, x, y, w, h, a, lt);
      var ax = x + m;
      var ay = y + m;
      var aw = w - m * 2;
      var ah = h - m * 2;
      // các mốc: hạ 0,3 → 1,05 · ép tới 1,3 · nhấc + bay 1,3 → 2,1
      var EP = 1.05;
      var in_ = K.easeOut((lt - EP - 0.05) / 0.5);                         // mực vừa in thấm ra
      var aAnh = Math.min(a, in_);
      S.anh(ctx, R, s.slots[0], chuNhat(ax, ay, aw, ah), ax, ay, aw, ah, lt, dur, aAnh);
      if (aAnh > 0.01 && in_ < 1) {
        // mực ướt: phủ son mờ tan dần
        ctx.save();
        ctx.globalAlpha = aAnh * (1 - in_) * 0.35;
        ctx.fillStyle = SON;
        ctx.fillRect(ax, ay, aw, ah);
        ctx.restore();
      }
      netDen(ctx, R, chuNhat(ax, ay, aw, ah), aAnh, 0.3);
      ctx.save();
      ctx.globalAlpha = aAnh;
      ctx.strokeStyle = SON;
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.strokeRect(x + m * 0.45, y + m * 0.45, w - m * 0.9, h - m * 0.9);
      ctx.restore();
      conDau(ctx, R, ax + u * 3, ay + ah - u * 3, u * 3.2, Math.min(a, K.easeOut((lt - 2.2) / 0.4)), s.slots[0].index + 4);
      // khuôn gỗ
      var ha = K.easeInOut((lt - 0.3) / (EP - 0.3));
      var bay = K.easeIn((lt - 1.3) / 0.8);
      if (bay >= 1 || a <= 0.01) return;
      var nay = lt > EP && lt < 1.3 ? Math.sin((lt - EP) / 0.25 * PI) * 0.012 : 0;
      var sc = 1 + (1 - ha) * 0.25 - nay + bay * 0.08;
      var bx = W / 2 + bay * W * 0.7;
      var by = H / 2 - (1 - ha) * H * 0.75 - bay * H * 0.6;
      var bw = w + u * 2;
      var bh = h + u * 2;
      // bóng khuôn: càng gần giấy càng đậm và sắc
      var gan = ha * (1 - bay);
      ctx.save();
      ctx.globalAlpha = a * 0.35 * gan;
      ctx.fillStyle = 'rgb(' + NAU_RGB + ')';
      var lech = u * (0.6 + (1 - gan) * 4);
      ctx.fillRect(bx - bw * sc / 2 + lech, by - bh * sc / 2 + lech * 1.6, bw * sc, bh * sc);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(bx, by);
      ctx.rotate(bay * 0.25);
      ctx.scale(sc, sc);
      var gr = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
      gr.addColorStop(0, '#a8743e');
      gr.addColorStop(0.5, '#8a5a30');
      gr.addColorStop(1, '#6a4222');
      ctx.fillStyle = gr;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      // vân gỗ thị: các đường lượn ngang
      ctx.strokeStyle = 'rgba(60, 34, 14, .35)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      for (var i = 1; i < 14; i++) {
        var yy = -bh / 2 + bh * i / 14;
        ctx.moveTo(-bw / 2, yy);
        for (var k = 1; k <= 10; k++) ctx.lineTo(-bw / 2 + bw * k / 10, yy + Math.sin(k * 0.9 + i * 1.7) * u * 0.6);
      }
      ctx.stroke();
      // gờ mép + vệt son dính quanh mép (khuôn vừa phết màu)
      ctx.strokeStyle = 'rgba(184, 50, 42, .75)';
      ctx.lineWidth = u * 0.8;
      ctx.strokeRect(-bw / 2 + u * 0.4, -bh / 2 + u * 0.4, bw - u * 0.8, bh - u * 0.8);
      ctx.strokeStyle = DEN;
      ctx.lineWidth = Math.max(1.5, u * 0.3);
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      // tay cầm: thanh gỗ ngang có bóng
      var tw = bw * 0.36;
      var th = u * 3;
      ctx.fillStyle = 'rgba(40, 22, 8, .35)';
      ctx.fillRect(-tw / 2 + u * 0.5, -th / 2 + u * 0.9, tw, th);
      var gt = ctx.createLinearGradient(0, -th / 2, 0, th / 2);
      gt.addColorStop(0, '#c08a50');
      gt.addColorStop(1, '#6a4222');
      ctx.fillStyle = gt;
      ctx.fillRect(-tw / 2, -th / 2, tw, th);
      ctx.strokeRect(-tw / 2, -th / 2, tw, th);
      ctx.restore();
    },

    /* ĐÔI TRANH: hai cuộn tranh treo trên đinh, trục gỗ trên dưới, đung đưa khẽ lệch pha. */
    'doi-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.38 : W * 0.27;
      var h = P ? H * 0.56 : H * 0.7;
      var o = P ? [[0.27, 0.21], [0.73, 0.21]] : [[0.32, 0.17], [0.68, 0.17]];   // [cx, mép trên tranh (phần H)]
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.2;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = o[i][0] * W;
        var y = o[i][1] * H;
        var dinh = y - (P ? H * 0.09 : H * 0.11);
        var goc = Math.sin(lt * 0.9 + i * 2.2) * 0.012 + (1 - K.easeOut((lt - 0.2 - tre) / 1.4)) * (i ? -0.05 : 0.05);
        ctx.save();
        ctx.translate(cx, dinh);
        ctx.rotate(goc);
        ctx.translate(-cx, -dinh);
        // dây treo chữ V
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = SON;
        ctx.lineWidth = Math.max(1, u * 0.2);
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.38, y - u * 0.8);
        ctx.lineTo(cx, dinh);
        ctx.lineTo(cx + w * 0.38, y - u * 0.8);
        ctx.stroke();
        ctx.fillStyle = DEN;
        ctx.beginPath();
        ctx.arc(cx, dinh, u * 0.55, 0, TAU);
        ctx.fill();
        ctx.restore();
        var x = cx - w / 2;
        var khung = chuNhat(x, y, w, h);
        bong(ctx, R, khung, a);
        // bồi giấy: viền lá + chỉ son
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = i ? CHAM : LA;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
        var d = u * 1.2;
        giay(ctx, R, chuNhat(x + d, y + d, w - d * 2, h - d * 2), x, y, w, h, a, lt + i * 3);
        var m = u * 2.2;
        var ax = x + m;
        var ay = y + m * 1.6;
        var aw = w - m * 2;
        var ah = h - m * 3.2;
        S.anh(ctx, R, slot, chuNhat(ax, ay, aw, ah), ax, ay, aw, ah, lt, dur, a);
        netDen(ctx, R, chuNhat(ax, ay, aw, ah), a, 0.22);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = SON;
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.strokeRect(x + d + u * 0.4, y + d + u * 0.4, w - (d + u * 0.4) * 2, h - (d + u * 0.4) * 2);
        ctx.restore();
        conDau(ctx, R, ax + aw - u * 2.4, ay + ah - u * 2.4, u * 2.6, a, slot.index * 3);
        trucGo(ctx, R, cx, y, w + u * 0.6, a);
        trucGo(ctx, R, cx, y + h, w + u * 0.6, a);
        ctx.restore();
      });
    },

    /* GIẤY DÓ: ba mảnh giấy dó xé mép lởm chởm, ảnh in trên giấy (mép ảnh cũng hơi sờn), dấu son góc. */
    'giay-do': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.265, 0.82, 0.36, -0.015], [0.26, 0.72, 0.43, 0.3, 0.02], [0.74, 0.72, 0.43, 0.3, -0.022]]    // [cx, cy, w (W), h (H), góc]
        : [[0.185, 0.5, 0.27, 0.64, -0.03], [0.5, 0.49, 0.28, 0.7, 0.012], [0.815, 0.5, 0.27, 0.64, 0.028]];
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.18;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var c = o[i];
        var w = c[2] * W;
        var h = c[3] * H;
        var cx = c[0] * W;
        var cy = c[1] * H + (1 - K.easeOut((lt - 0.2 - tre) / 1.1)) * u * 3;
        var seed = slot.index * 17 + 3;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c[4] + Math.sin(lt * 0.5 + i * 2) * 0.004);
        var pN = mepXe(-w / 2, -h / 2, w, h, u * 0.9, u * 0.45, seed);
        var m = u * 2;
        var aw = w - m * 2;
        var ah = h - m * 2.6;
        var pA = mepXe(-aw / 2, -h / 2 + m, aw, ah, u * 1.4, u * 0.18, seed + 50);
        bong(ctx, R, S.daGiac(pN), a);
        giay(ctx, R, S.daGiac(pN), -w / 2, -h / 2, w, h, a, lt + i * 2);
        // sợi giấy dó: vài nét mảnh ngả nâu
        ctx.save();
        ctx.globalAlpha = a * 0.35;
        ctx.strokeStyle = 'rgb(' + NAU_RGB + ')';
        ctx.lineWidth = Math.max(1, u * 0.06);
        ctx.beginPath();
        for (var f = 0; f < 10; f++) {
          var fx = (K.hash(seed + f * 2.1) - 0.5) * w * 0.9;
          var fy = (K.hash(seed + f * 3.3) - 0.5) * h * 0.9;
          var fg = K.hash(seed + f * 4.7) * PI;
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo(fx + Math.cos(fg) * u * 1.5, fy + Math.sin(fg) * u * 1.5 + u * 0.4, fx + Math.cos(fg) * u * 3, fy + Math.sin(fg) * u * 3);
        }
        ctx.stroke();
        ctx.restore();
        S.anh(ctx, R, slot, S.daGiac(pA), -aw / 2, -h / 2 + m, aw, ah, lt, dur, a);
        S.vien(ctx, R, S.daGiac(pN), a * 0.5, 0.25);
        conDau(ctx, R, aw / 2 - u * 2.2, h / 2 - m * 0.55 - u * 0.4, u * 2.2, a, seed);
        ctx.restore();
      });
    },

    /* TỨ BÌNH: bốn bức tranh đứng Xuân · Hạ · Thu · Đông (khổ dọc 2×2), viền mỗi bức một màu, ô tên mùa ở chân bức. */
    'tu-binh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var MUA = ['Xuân', 'Hạ', 'Thu', 'Đông'];
      var MAU = [LA, SON, HOE, CHAM];
      var w = P ? W * 0.42 : W * 0.2;
      var h = P ? H * 0.42 : H * 0.8;
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.15;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var cx = P ? W * (i % 2 ? 0.735 : 0.265) : W * (0.155 + i * 0.23);
        var y = P ? H * (i < 2 ? 0.06 : 0.52) : H * 0.1;
        y -= (1 - K.easeOut((lt - 0.2 - tre) / 1.1)) * u * 2.5;
        var x = cx - w / 2;
        var d = u * 1.4;
        var nhan = u * (P ? 4.6 : 4.2);                                   // dải chân bức chứa tên mùa
        var L = lop(lt, dur, tre);
        var khung = chuNhat(x, y, w, h);
        bong(ctx, R, khung, a);
        giay(ctx, R, khung, x, y, w, h, a, lt + i);
        var m = u * 0.9;
        var ax = x + d + m;
        var ay = y + d + m;
        var aw = w - (d + m) * 2;
        var ah = h - (d + m) * 2 - nhan;
        S.anh(ctx, R, slot, chuNhat(ax, ay, aw, ah), ax, ay, aw, ah, lt, dur, a);
        netDen(ctx, R, chuNhat(ax, ay, aw, ah), L[2], 0.2);
        vienHoaVan(ctx, R, x, y, w, h, d, L, MAU[i]);
        // ô tên mùa: chữ trên nền giấy, hai bông hoa nhỏ hai bên
        var ny = ay + ah + nhan / 2 + u * 0.15;
        chuNho(ctx, R, MUA[i], cx, ny, u * (P ? 2.4 : 2.1), L[2]);
        ctx.save();
        ctx.globalAlpha = L[0];
        ctx.fillStyle = MAU[i];
        [-1, 1].forEach(function (sg) {
          var hx = cx + sg * w * 0.3;
          for (var j = 0; j < 5; j++) {
            var g = j / 5 * TAU - PI / 2;
            ctx.beginPath();
            ctx.arc(hx + Math.cos(g) * u * 0.5, ny + Math.sin(g) * u * 0.5, u * 0.36, 0, TAU);
            ctx.fill();
          }
        });
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = L[1];
        ctx.fillStyle = HOE;
        [-1, 1].forEach(function (sg) {
          ctx.beginPath();
          ctx.arc(cx + sg * w * 0.3, ny, u * 0.3, 0, TAU);
          ctx.fill();
        });
        ctx.restore();
      });
    },

    /* HOA VĂN: năm ô tròn, vành cánh hoa son / vàng xen kẽ, viền lá trong; khổ ngang 3 trên 2 dưới, khổ dọc 2-1-2. */
    'hoa-van': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.255, 0.19], [0.745, 0.19], [0.5, 0.5], [0.255, 0.81], [0.745, 0.81]]
        : [[0.2, 0.3], [0.5, 0.3], [0.8, 0.3], [0.35, 0.72], [0.65, 0.72]];
      var r = P ? W * 0.17 : H * 0.165;
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var L = lop(lt, dur, tre);
        var cx = o[i][0] * W;
        var cy = o[i][1] * H + Math.sin(lt * 0.7 + i * 1.6) * u * 0.25;
        var v = K.easeOut((lt - 0.2 - tre) / 1.1);
        var sc = 0.92 + 0.08 * v;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        // vành cánh hoa: n cánh nhọn, son / vàng xen kẽ, nét đen
        var n = 16;
        var r1 = r + u * 1.0;
        var r2 = r + u * 2.9;
        var canh = function (g, j) {
          var g0 = j / n * TAU + lt * 0.03;
          var hw = PI / n;
          g.moveTo(Math.cos(g0 - hw) * r1, Math.sin(g0 - hw) * r1);
          g.quadraticCurveTo(Math.cos(g0 - hw * 0.6) * r2, Math.sin(g0 - hw * 0.6) * r2, Math.cos(g0) * (r2 + u * 0.3), Math.sin(g0) * (r2 + u * 0.3));
          g.quadraticCurveTo(Math.cos(g0 + hw * 0.6) * r2, Math.sin(g0 + hw * 0.6) * r2, Math.cos(g0 + hw) * r1, Math.sin(g0 + hw) * r1);
          g.closePath();
        };
        S.quang(ctx, R, 0, u * 0.6, r2 * 2.2, a * 0.6);
        [[0, SON, L[0]], [1, HOE, L[1]]].forEach(function (q) {
          if (q[2] <= 0.01) return;
          ctx.save();
          ctx.globalAlpha = q[2];
          ctx.fillStyle = q[1];
          ctx.beginPath();
          for (var j = q[0]; j < n; j += 2) canh(ctx, j);
          ctx.fill();
          ctx.restore();
        });
        // nền giấy trong vành + vòng lá
        giay(ctx, R, function (g) { g.arc(0, 0, r1, 0, TAU); }, -r1, -r1, r1 * 2, r1 * 2, a, lt + i);
        ctx.save();
        ctx.globalAlpha = L[0];
        ctx.strokeStyle = LA;
        ctx.lineWidth = u * 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, r + u * 0.45, 0, TAU);
        ctx.stroke();
        ctx.restore();
        S.anh(ctx, R, slot, S.tron(0, 0, r), -r, -r, r * 2, r * 2, lt, dur, a);
        if (L[2] > 0.01) {
          ctx.save();
          ctx.globalAlpha = L[2];
          ctx.strokeStyle = DEN;
          ctx.lineWidth = Math.max(1, u * 0.14);
          ctx.beginPath();
          for (var j = 0; j < n; j++) canh(ctx, j);
          ctx.stroke();
          ctx.lineWidth = Math.max(1.5, u * 0.22);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, TAU);
          ctx.moveTo(r1, 0);
          ctx.arc(0, 0, r1, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      });
    },

    /* CHỢ TRANH: tranh kẹp trên các dây căng võng (khổ ngang 2 dây × 3, khổ dọc 3 dây × 2), lắc lư theo gió. */
    'cho-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var day = P ? [0.075, 0.395, 0.715] : [0.085, 0.535];               // độ cao hai đầu dây (phần H)
      var moi = P ? 2 : 3;
      var w = P ? W * 0.4 : W * 0.255;
      var h = P ? H * 0.245 : H * 0.37;
      var vong = P ? H * 0.025 : H * 0.04;                               // độ võng giữa dây
      var aD = S.hien(lt, dur);
      day.forEach(function (dy, k) {
        if (aD <= 0.01) return;
        var y0 = dy * H;
        // dây gai căng hai đầu, võng parabol
        ctx.save();
        ctx.globalAlpha = aD;
        ctx.strokeStyle = '#7a5a36';
        ctx.lineWidth = Math.max(1.5, u * 0.22);
        ctx.beginPath();
        ctx.moveTo(W * 0.015, y0);
        ctx.quadraticCurveTo(W / 2, y0 + vong * 2, W * 0.985, y0);
        ctx.stroke();
        ctx.restore();
        for (var j = 0; j < moi; j++) {
          var i = k * moi + j;
          var slot = s.slots[i];
          if (!slot) continue;
          var tre = 0.15 + i * 0.1;
          var a = S.hien(lt, dur, tre);
          if (a <= 0.01) continue;
          var cx = P ? W * (j ? 0.73 : 0.27) : W * (0.2 + j * 0.3);
          var f = (cx - W * 0.015) / (W * 0.97);
          var yd = y0 + vong * 4 * f * (1 - f);                          // điểm trên dây ở cx
          var goc = Math.sin(lt * 1.1 + i * 1.7) * 0.016 + (1 - K.easeOut((lt - 0.1 - tre) / 1.3)) * 0.08 * (i % 2 ? 1 : -1);
          ctx.save();
          ctx.translate(cx, yd);
          ctx.rotate(goc);
          var y = u * 0.6;
          var x = -w / 2;
          var d = u * 1.1;
          var khung = chuNhat(x, y, w, h);
          bong(ctx, R, khung, a);
          giay(ctx, R, khung, x, y, w, h, a, lt + i);
          var ax = x + d * 1.8;
          var ay = y + d * 1.8;
          var aw = w - d * 3.6;
          var ah = h - d * 3.6;
          S.anh(ctx, R, slot, chuNhat(ax, ay, aw, ah), ax, ay, aw, ah, lt, dur, a);
          netDen(ctx, R, chuNhat(ax, ay, aw, ah), a, 0.2);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.strokeStyle = [SON, LA, CHAM][i % 3];
          ctx.lineWidth = d * 0.8;
          ctx.strokeRect(x + d * 0.6, y + d * 0.6, w - d * 1.2, h - d * 1.2);
          ctx.restore();
          netDen(ctx, R, khung, a, 0.16);
          // hai kẹp tre giữ mép trên
          ctx.save();
          ctx.globalAlpha = a;
          [-w * 0.32, w * 0.32].forEach(function (kx) {
            ctx.fillStyle = '#c9a060';
            ctx.strokeStyle = DEN;
            ctx.lineWidth = Math.max(1, u * 0.1);
            ctx.fillRect(kx - u * 0.45, -u * 1.2, u * 0.9, u * 3.4);
            ctx.strokeRect(kx - u * 0.45, -u * 1.2, u * 0.9, u * 3.4);
            ctx.beginPath();
            ctx.moveTo(kx - u * 0.45, u * 0.5);
            ctx.lineTo(kx + u * 0.45, u * 0.5);
            ctx.stroke();
          });
          ctx.restore();
          ctx.restore();
        }
      });
    }
  };

  S.dinh('dong-ho', {
    effect: 'dong-ho',
    sang: true,
    mau: [DEN_RGB, NAU_RGB, HOE_RGB],
    nen: ['#f6ecd6', '#f1e5ca', '#eadcbc'],
    layouts: LAYOUTS,
    theme: {
      ink: '#2b1d14',
      inkSoft: '#5a3a26',
      accent: '#b8322a',
      accentDeep: '#8c2018',
      line: '184, 50, 42',
      metal: [[0, '#b8322a'], [0.45, '#7a1e16'], [0.75, '#b8322a'], [1, '#8c2018']],
      shine: '255, 236, 200',
      textGlow: 'rgba(246, 236, 214, .95)',
      textHalo: 'rgba(246, 236, 214, .92)',
      paper: '#f6ecd6',
      paperStroke: 'rgba(43, 29, 20, .3)',
      printRadius: 0,
      blank: '#ece0c4',
      blankLine: '184, 50, 42',
      blankText: '90, 58, 38',
      blankLabel: '90, 58, 38',
      shadow: 'rgba(80, 50, 24, .4)',
      shadowAlpha: 0.45,
      portraitShadowAlpha: 0.45,
      mark: 'diamond',
      portrait: 'arch',
      vignette: '236, 222, 192',
      wash: '244, 234, 210'
    }
  });
})(window);
